import { useRef } from 'react'
import { PixelRatio, type GestureResponderEvent } from 'react-native'
import { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { BG_H, BG_W, PX, SIDE_W, SKY_UP, snap } from './theme'

/** 원래 크기에서 섬을 좌우로 끌 수 있는 거리. 확대하면 가려진 만큼 더 끌 수 있다. */
const PAN_X = 140
const ZOOM = { min: 0.75, max: 1.7 }
/** 버튼(밭 칸 · 동물 · 나무)을 누른 채 이만큼 움직이면 누르기 대신 섬을 끈다. */
const SLOP = 8

type View = { x: number; y: number; z: number }
const HOME: View = { x: 0, y: 0, z: 1 }
/** 넓어진 농장을 처음 볼 때의 크기. 앞줄 밭까지 도구 막대 위로 보인다. */
const FARM_ZOOM = 5 / 6
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

/**
 * 섬을 한 손가락으로 끌고 두 손가락으로 확대 · 축소한다. 손을 떼도 그대로 머문다.
 * 화면 위의 점 = (cx, cy) + (x, y) + z × (섬 위의 점 - (cx, cy)).
 */
export function usePan({ w, h, cx, cy, scale, up = 0, down: below = 0, onTap }: { w: number; h: number; cx: number; cy: number; scale: number; /** 위로 더 올려다볼 수 있는 만큼 (성섬의 높은 성). */ up?: number; /** 아래로 더 내려다볼 수 있는 만큼 (농장 섬 아래쪽 땅). */ down?: number; /** 끌지 않고 톡 누르고 뗐을 때: 누른 섬 위의 점 (설계 단위). */ onTap?: (x: number, y: number) => void }) {
  const x = useSharedValue(0)
  const y = useSharedValue(0)
  const z = useSharedValue(1)
  const view = useRef(HOME)
  const down = useRef({ x: 0, y: 0 })
  /** 이번 손길이 톡 누르기인지 (끌거나 두 손가락이면 아니다) · 누른 때. */
  const tap = useRef({ ok: false, at: 0 })
  /** 손가락 수가 바뀔 때마다 새로 잡는다. (x, y): 잡은 섬 위의 점 ((cx, cy) 기준). */
  const grab = useRef({ n: 0, x: 0, y: 0, d: 1, z: 1 })

  // 손을 떼면 원본 1px 이 기기 px 로 정수가 되는 배율에 맞춘다 — 안 그러면 px 크기가 들쭉날쭉해진다.
  const dot = Math.round(scale * PixelRatio.get() * PX)
  const step = dot < 4 ? dot * 2 : dot
  const zoom = { min: Math.ceil(ZOOM.min * step) / step, max: Math.floor(ZOOM.max * step) / step }

  /** 배경 그림 밖이 보이지 않는 자리로 맞춘다. 위로는 하늘을 조금 더 올려다볼 수 있다. */
  const fit = (v: View): View => {
    const side = Math.max(0, Math.min(PAN_X + Math.max(0, v.z - 1) * (w / 2), (BG_W / 2 + SIDE_W - PX) * v.z - w / 2))
    const low = Math.ceil((h - cy - (BG_H / 2 + below) * v.z) / 2) * 2
    const high = Math.max(low, Math.floor(((BG_H / 2 + SKY_UP * 0.7 + up) * v.z - cy) / 2) * 2)
    return { x: clamp(v.x, -Math.floor(side / 2) * 2, Math.floor(side / 2) * 2), y: clamp(v.y, low, high), z: v.z }
  }
  const show = (v: View, ms = 0) => {
    view.current = v
    const t = { duration: ms, easing: Easing.out(Easing.cubic) }
    x.value = ms ? withTiming(v.x, t) : v.x
    y.value = ms ? withTiming(v.y, t) : v.y
    z.value = ms ? withTiming(v.z, t) : v.z
  }

  const point = (p: { pageX: number; pageY: number }) => ({ x: p.pageX / scale, y: p.pageY / scale })
  /** 손가락들의 한가운데((cx, cy) 기준)와 벌어진 거리. */
  const fingers = (e: GestureResponderEvent) => {
    const all = e.nativeEvent.touches.length ? e.nativeEvent.touches : [e.nativeEvent]
    const a = point(all[0])
    const b = all.length > 1 ? point(all[1]) : a
    return { n: Math.min(2, all.length), x: (a.x + b.x) / 2 - cx, y: (a.y + b.y) / 2 - cy, d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) }
  }
  const take = (e: GestureResponderEvent) => {
    const f = fingers(e)
    const v = view.current
    grab.current = { n: f.n, x: (f.x - v.x) / v.z, y: (f.y - v.y) / v.z, d: f.d, z: v.z }
  }
  const settle = () => {
    const v = view.current
    const next = clamp(Math.round(v.z * step) / step, zoom.min, zoom.max)
    const still = fit({ x: snap((v.x * next) / v.z), y: snap((v.y * next) / v.z), z: next })
    if (still.x !== v.x || still.y !== v.y || still.z !== v.z) show(still, 140)
  }
  const pinching = (e: GestureResponderEvent) => e.nativeEvent.touches.length > 1
  const handlers = {
    onStartShouldSetResponderCapture: (e: GestureResponderEvent) => {
      down.current = point(e.nativeEvent)
      return pinching(e)
    },
    onMoveShouldSetResponderCapture: pinching,
    onStartShouldSetResponder: () => true,
    onMoveShouldSetResponder: (e: GestureResponderEvent) => {
      const p = point(e.nativeEvent)
      return Math.hypot(p.x - down.current.x, p.y - down.current.y) > SLOP
    },
    onResponderGrant: (e: GestureResponderEvent) => {
      tap.current = { ok: e.nativeEvent.touches.length <= 1, at: e.nativeEvent.timestamp }
      take(e)
    },
    onResponderMove: (e: GestureResponderEvent) => {
      const p = point(e.nativeEvent)
      if (e.nativeEvent.touches.length > 1 || Math.hypot(p.x - down.current.x, p.y - down.current.y) > SLOP) tap.current.ok = false
      const f = fingers(e)
      if (f.n !== grab.current.n) return take(e)
      const g = grab.current
      const nz = f.n > 1 ? clamp((g.z * f.d) / g.d, zoom.min, zoom.max) : g.z
      const tidy = f.n > 1 ? (v: number) => v : snap
      show(fit({ x: tidy(f.x - g.x * nz), y: tidy(f.y - g.y * nz), z: nz }))
    },
    onResponderRelease: (e: GestureResponderEvent) => {
      settle()
      if (onTap && tap.current.ok && e.nativeEvent.timestamp - tap.current.at < 400) {
        const q = locate(e.nativeEvent.pageX, e.nativeEvent.pageY)
        onTap(q.x, q.y)
      }
    },
    onResponderTerminate: settle,
  }
  /** 위로 dy 만큼 올려다본 자리로 (성섬에 들어갈 때 성이 보이게). */
  const lift = (dy: number, ms = 0) => show({ x: 0, y: snap(dy), z: 1 }, ms)
  /** 섬을 위로 dy 만큼 올린 자리로 (지금 크기 그대로, 그림 밖은 넘지 않게). 아래쪽 밭을 볼 때. */
  const scrollTo = (dy: number, ms = 0) => show(fit({ x: 0, y: snap(dy), z: view.current.z }), ms)
  /** 처음 자리와 크기로. */
  const reset = (ms = 0) => show(HOME, ms)
  /** 밭 전체가 보이게. front: 밭 앞줄의 아래 끝 (cy 에서), floor: 그 끝이 닿아도 되는 화면 높이. */
  const showField = (front: number, floor: number, ms = 0) => {
    const nz = clamp(Math.round(FARM_ZOOM * step) / step, zoom.min, 1)
    show(fit({ x: 0, y: snap(Math.min(0, floor - cy - front * nz)), z: nz }), ms)
  }
  /**
   * 잠깐 크게 들여다보기: 섬 위의 점 (dx, dy: cx, cy 에서 설계 단위) 을 화면 가운데로 끌어와 zoomTo 배로 확대했다가,
   * hold ms 뒤에 원래 보던 자리로 돌아온다. 그 사이 손가락으로 끌면 돌아오지 않고 그 자리에 둔다.
   */
  const peekTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const peek = (dx: number, dy: number, zoomTo: number, hold: number) => {
    clearTimeout(peekTimer.current)
    const back = view.current
    const nz = Math.round(zoomTo * step) / step
    const v = fit({ x: snap(-dx * nz), y: snap(-dy * nz), z: nz })
    show(v, 650)
    peekTimer.current = setTimeout(() => {
      if (view.current === v) show(back, 800)
    }, hold)
  }
  /** 창 좌표가 가리키는 섬 위의 점 (설계 단위). */
  const locate = (pageX: number, pageY: number) => {
    const v = view.current
    const p = point({ pageX, pageY })
    return { x: cx + (p.x - cx - v.x) / v.z, y: cy + (p.y - cy - v.y) / v.z }
  }
  // 확대는 층 한가운데를 기준으로 일어나므로, (cx, cy) 가 기준이 되게 옮겨 준다.
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value + (1 - z.value) * (cx - w / 2) }, { translateY: y.value + (1 - z.value) * (cy - h / 2) }, { scale: z.value }],
  }))
  return { style, handlers, locate, reset, showField, lift, peek, scrollTo }
}
