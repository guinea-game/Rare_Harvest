import { useEffect, useMemo, useRef } from 'react'
import { PixelRatio } from 'react-native'
import { Gesture } from 'react-native-gesture-handler'
import { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { BG_H, BG_W, PX, SIDE_W, SKY_UP, snap } from './theme'

/** 원래 크기에서 섬을 좌우로 끌 수 있는 거리. 확대하면 가려진 만큼 더 끌 수 있다. */
const PAN_X = 140
const ZOOM = { min: 0.75, max: 1.7 }
/** 이만큼 움직여야 누르기 대신 섬을 끈다 (설계 단위). */
const SLOP = 8

type View = { x: number; y: number; z: number }
const HOME: View = { x: 0, y: 0, z: 1 }
/** 넓어진 농장을 처음 볼 때의 크기. 앞줄 밭까지 도구 막대 위로 보인다. */
const FARM_ZOOM = 5 / 6
const clamp = (v: number, lo: number, hi: number) => {
  'worklet'
  return Math.max(lo, Math.min(hi, v))
}
/** 섬 위의 네모 [왼쪽, 위, 오른쪽, 아래] (설계 단위, 옮기기 전 자리). */
export type Rect = [number, number, number, number]

/**
 * 섬을 한 손가락으로 끌고 두 손가락으로 확대 · 축소한다. 손을 떼도 그대로 머문다.
 * 화면 위의 점 = (cx, cy) + (x, y) + z × (섬 위의 점 - (cx, cy)).
 * 손가락 처리는 UI 스레드에서 한다 (react-native-gesture-handler): 연출이 많이 돌아도 끊기지 않는다.
 * blocks: 이 안에서 시작한 한 손가락 끌기는 섬을 옮기지 않는다 (드래그 농사 밭).
 */
export function usePan({ w, h, cx, cy, scale, up = 0, down: below = 0, onTap, blocks = [] }: { w: number; h: number; cx: number; cy: number; scale: number; /** 위로 더 올려다볼 수 있는 만큼 (성섬의 높은 성). */ up?: number; /** 아래로 더 내려다볼 수 있는 만큼 (농장 섬 아래쪽 땅). */ down?: number; /** 끌지 않고 톡 누르고 뗐을 때: 누른 섬 위의 점 (설계 단위). 없으면 톡 누르기는 듣지 않는다. */ onTap?: (x: number, y: number) => void; blocks?: Rect[] }) {
  const x = useSharedValue(0)
  const y = useSharedValue(0)
  const z = useSharedValue(1)
  /** 손가락을 댄 때의 자리 · 크기와 집은 점. */
  const start = useSharedValue({ x: 0, y: 0, z: 1, gx: 0, gy: 0, px: 0, py: 0 })
  const blocked = useSharedValue<Rect[]>([])
  useEffect(() => {
    blocked.value = blocks
  }, [blocks, blocked])

  // 손을 떼면 원본 1px 이 기기 px 로 정수가 되는 배율에 맞춘다 — 안 그러면 px 크기가 들쭉날쭉해진다.
  const dot = Math.round(scale * PixelRatio.get() * PX)
  const step = dot < 4 ? dot * 2 : dot
  const zmin = Math.ceil(ZOOM.min * step) / step
  const zmax = Math.floor(ZOOM.max * step) / step

  /** 배경 그림 밖이 보이지 않는 자리로 맞춘다. 위로는 하늘을 조금 더 올려다볼 수 있다. */
  const fit = (vx: number, vy: number, vz: number): View => {
    'worklet'
    const side = Math.max(0, Math.min(PAN_X + Math.max(0, vz - 1) * (w / 2), (BG_W / 2 + SIDE_W - PX) * vz - w / 2))
    const low = Math.ceil((h - cy - (BG_H / 2 + below) * vz) / 2) * 2
    const high = Math.max(low, Math.floor(((BG_H / 2 + SKY_UP * 0.7 + up) * vz - cy) / 2) * 2)
    return { x: clamp(vx, -Math.floor(side / 2) * 2, Math.floor(side / 2) * 2), y: clamp(vy, low, high), z: vz }
  }
  const show = (v: View, ms = 0) => {
    const t = { duration: ms, easing: Easing.out(Easing.cubic) }
    x.value = ms ? withTiming(v.x, t) : v.x
    y.value = ms ? withTiming(v.y, t) : v.y
    z.value = ms ? withTiming(v.z, t) : v.z
  }
  /** 손을 뗐을 때: 크기를 정수 px 배율로, 자리를 2px 칸에 맞춘다. */
  const settle = () => {
    'worklet'
    const next = clamp(Math.round(z.value * step) / step, zmin, zmax)
    const v = fit(snap((x.value * next) / z.value), snap((y.value * next) / z.value), next)
    const t = { duration: 140, easing: Easing.out(Easing.cubic) }
    if (v.x !== x.value) x.value = withTiming(v.x, t)
    if (v.y !== y.value) y.value = withTiming(v.y, t)
    if (v.z !== z.value) z.value = withTiming(v.z, t)
  }

  const gesture = useMemo(() => {
    // 한 손가락 끌기: 손가락을 대고 SLOP 넘게 움직이면 섬을 끈다. 막힌 곳 (드래그 농사 밭) 에서 시작하면 그 손길은 놓아준다.
    const pan = Gesture.Pan()
      .maxPointers(1)
      .manualActivation(true)
      .onTouchesDown((e, state) => {
        const p = e.allTouches[0]
        const px = p.absoluteX / scale
        const py = p.absoluteY / scale
        const wx = cx + (px - cx - x.value) / z.value
        const wy = cy + (py - cy - y.value) / z.value
        if (blocked.value.some(([l, tp, r, b]) => wx >= l && wx <= r && wy >= tp && wy <= b)) {
          state.fail()
          return
        }
        start.value = { x: x.value, y: y.value, z: z.value, gx: 0, gy: 0, px, py }
      })
      .onTouchesMove((e, state) => {
        const p = e.allTouches[0]
        if (Math.hypot(p.absoluteX / scale - start.value.px, p.absoluteY / scale - start.value.py) > SLOP) state.activate()
      })
      .onUpdate((e) => {
        const v = fit(snap(start.value.x + e.translationX / scale), snap(start.value.y + e.translationY / scale), start.value.z)
        x.value = v.x
        y.value = v.y
      })
      .onEnd(() => settle())
    // 두 손가락: 벌리면 확대, 모으면 축소, 손가락 한가운데가 같은 섬 위의 점을 잡고 따라간다 (두 손가락 끌기도 된다).
    const pinch = Gesture.Pinch()
      .onStart((e) => {
        const fx = e.focalX / scale - cx
        const fy = e.focalY / scale - cy
        start.value = { x: x.value, y: y.value, z: z.value, gx: (fx - x.value) / z.value, gy: (fy - y.value) / z.value, px: 0, py: 0 }
      })
      .onUpdate((e) => {
        const nz = clamp(start.value.z * e.scale, zmin, zmax)
        const fx = e.focalX / scale - cx
        const fy = e.focalY / scale - cy
        const v = fit(fx - start.value.gx * nz, fy - start.value.gy * nz, nz)
        x.value = v.x
        y.value = v.y
        z.value = v.z
      })
      .onEnd(() => settle())
    const both = Gesture.Simultaneous(pan, pinch)
    if (!onTap) return both
    // 톡 누르기 (어장 호수): 섬 위의 점으로 바꿔 넘긴다.
    const tap = Gesture.Tap()
      .maxDistance(SLOP * scale)
      .maxDuration(400)
      .onEnd((e, ok) => {
        if (!ok) return
        const px = e.absoluteX / scale
        const py = e.absoluteY / scale
        runOnJS(onTap)(cx + (px - cx - x.value) / z.value, cy + (py - cy - y.value) / z.value)
      })
    return Gesture.Simultaneous(both, tap)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, cx, cy, scale, up, below, zmin, zmax, step, onTap])

  /** 위로 dy 만큼 올려다본 자리로 (성섬에 들어갈 때 성이 보이게). */
  const lift = (dy: number, ms = 0) => show({ x: 0, y: snap(dy), z: 1 }, ms)
  /** 섬을 위로 dy 만큼 올린 자리로 (지금 크기 그대로, 그림 밖은 넘지 않게). 아래쪽 밭을 볼 때. */
  const scrollTo = (dy: number, ms = 0) => show(fit(0, snap(dy), z.value), ms)
  /** 처음 자리와 크기로. */
  const reset = (ms = 0) => show(HOME, ms)
  /** 밭 전체가 보이게. front: 밭 앞줄의 아래 끝 (cy 에서), floor: 그 끝이 닿아도 되는 화면 높이. */
  const showField = (front: number, floor: number, ms = 0) => {
    const nz = clamp(Math.round(FARM_ZOOM * step) / step, zmin, 1)
    show(fit(0, snap(Math.min(0, floor - cy - front * nz)), nz), ms)
  }
  /**
   * 잠깐 크게 들여다보기: 섬 위의 점 (dx, dy: cx, cy 에서 설계 단위) 을 화면 가운데로 끌어와 zoomTo 배로 확대했다가,
   * hold ms 뒤에 원래 보던 자리로 돌아온다. 그 사이 손가락으로 끌면 돌아오지 않고 그 자리에 둔다.
   */
  const peekTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const peek = (dx: number, dy: number, zoomTo: number, hold: number) => {
    clearTimeout(peekTimer.current)
    const back = { x: x.value, y: y.value, z: z.value }
    const nz = Math.round(zoomTo * step) / step
    const v = fit(snap(-dx * nz), snap(-dy * nz), nz)
    show(v, 650)
    peekTimer.current = setTimeout(() => {
      if (Math.abs(x.value - v.x) < 1 && Math.abs(y.value - v.y) < 1 && Math.abs(z.value - v.z) < 0.001) show(back, 800)
    }, hold)
  }
  /** 창 좌표가 가리키는 섬 위의 점 (설계 단위). */
  const locate = (pageX: number, pageY: number) => {
    const px = pageX / scale
    const py = pageY / scale
    return { x: cx + (px - cx - x.value) / z.value, y: cy + (py - cy - y.value) / z.value }
  }
  // 확대는 층 한가운데를 기준으로 일어나므로, (cx, cy) 가 기준이 되게 옮겨 준다.
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value + (1 - z.value) * (cx - w / 2) }, { translateY: y.value + (1 - z.value) * (cy - h / 2) }, { scale: z.value }],
  }))
  return { style, gesture, locate, reset, showField, lift, peek, scrollTo }
}
