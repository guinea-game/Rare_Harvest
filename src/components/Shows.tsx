import { useEffect, useState, type RefObject } from 'react'
import { Pressable, StyleSheet, View, type HostInstance } from 'react-native'
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { loops } from '../assets'
import { GRADES, RARES, HITSTOP_MS, IMPACT_AT, INSTANT_MS, SPOT_MS, impactMs, spotLevel, type RareId } from '../game/data'
import Sprite from './Sprite'
import type { Show } from '../game/useFarmGame'
import { PX, snap } from '../theme'
import { Effect, PixelStrip } from './PixelStrip'
import PopIn from './PopIn'
import T from './T'
import Trim from './Trim'

/**
 * 흔들림: key 가 바뀔 때마다 (0 이면 쉼) 섬이 px 단위로 흔들린다. power (1~4) 가 셀수록 크고 오래,
 * 첫 순간엔 화면이 살짝 줌인됐다 돌아온다 (카메라 펀치).
 */
export function useShake(key: number, power = 2) {
  const reduce = useReducedMotion()
  const s = useSharedValue(0)
  const p = useSharedValue(power)
  useEffect(() => {
    if (!key || reduce) return
    p.value = power
    s.value = withSequence(withTiming(1, { duration: 0 }), withTiming(0, { duration: 420 + power * 130, easing: Easing.out(Easing.quad) }))
  }, [key, power, reduce, s, p])
  return useAnimatedStyle(() => {
    const step = Math.floor(s.value * 18)
    const amp = 3 + p.value * 3
    return {
      transform: [
        { translateX: step ? (step % 2 ? 1 : -1) * snap(s.value * amp) : 0 },
        { translateY: step ? (step % 3 ? -1 : 1) * snap(s.value * amp * 0.6) : 0 },
        { scale: 1 + (s.value > 0.85 ? (s.value - 0.85) / 0.15 : 0) * 0.015 * p.value },
      ],
    }
  })
}

/** 버는 돈 단계 (1~4) 마다 쏟아지는 동전 수. */
const COINS_BY = [9, 7, 11, 18, 28]
const COIN = 13 * PX

/** 아래에서 튀어 올라 잠깐 흩어졌다가 재산 칸으로 빨려 들어가는 동전 하나. */
function Coin({ i, n, from, to }: { i: number; n: number; from: { x: number; y: number }; to: { x: number; y: number } }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withDelay(i * Math.max(18, 45 - n), withTiming(1, { duration: 820, easing: Easing.linear }))
  }, [t, i, n])
  const side = (i - (n - 1) / 2) * Math.max(8, 20 - n * 0.4)
  const up = 60 + ((i * 37) % (40 + n * 2))
  const a = useAnimatedStyle(() => {
    const u = t.value
    const burst = Math.min(1, u / 0.4)
    const fly = Math.max(0, (u - 0.4) / 0.6) ** 2
    const bx = from.x + side * burst
    const by = from.y - up * (1 - (1 - burst) ** 2)
    return { opacity: u > 0 && u < 1 ? 1 : 0, transform: [{ translateX: snap(bx + (to.x - bx) * fly) }, { translateY: snap(by + (to.y - by) * fly) }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', left: -COIN / 2, top: -COIN / 2 }, a]}>
      <PixelStrip {...loops.coin} loop phase={(i * 0.3) % 1} />
    </Animated.View>
  )
}

function CoinFlight({ w, h, scale, goldRef, level = 0 }: { w: number; h: number; scale: number; goldRef: RefObject<HostInstance | null>; level?: number }) {
  const [to, setTo] = useState<{ x: number; y: number } | null>(null)
  useEffect(() => {
    goldRef.current?.measureInWindow((x, y, _w, height) => setTo({ x: x / scale + 4, y: (y + height / 2) / scale }))
  }, [goldRef, scale])
  if (!to) return null
  const n = COINS_BY[level] ?? COINS_BY[0]
  return Array.from({ length: n }, (_, i) => <Coin key={i} i={i} n={n} from={{ x: w / 2, y: h * 0.72 }} to={to} />)
}

/** 전설 이상 발견: 화면이 하얗게 번쩍였다 사라지고, 등급 색 반짝이가 화면 가득 흩어져 떨어진다. */
const SPARKLES = 26
function Glory({ w, h, color }: { w: number; h: number; color: string }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withTiming(1, { duration: 1500, easing: Easing.linear })
  }, [t])
  const flash = useAnimatedStyle(() => ({ opacity: t.value < 0.06 ? t.value / 0.06 * 0.7 : Math.max(0, 0.7 - (t.value - 0.06) * 2.2) }))
  return (
    <>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#fffbe8' }, flash]} />
      {Array.from({ length: SPARKLES }, (_, i) => (
        <Sparkle key={i} i={i} t={t} w={w} h={h} color={i % 3 ? color : '#ffffff'} />
      ))}
    </>
  )
}
function Sparkle({ i, t, w, h, color }: { i: number; t: ReturnType<typeof useSharedValue<number>>; w: number; h: number; color: string }) {
  const x = ((i * 0.618) % 1) * w
  const y0 = ((i * 0.37) % 1) * h * 0.6
  const s = (i % 3 === 0 ? 3 : 2) * PX
  const a = useAnimatedStyle(() => {
    const u = Math.max(0, t.value - (i % 7) * 0.03)
    const blink = Math.floor(u * 14 + i) % 2
    return { opacity: u > 0 && u < 0.95 ? (blink ? 1 : 0.4) * (1 - u) : 0, transform: [{ translateX: snap(x + Math.sin(u * 6 + i) * 10) }, { translateY: snap(y0 + u * h * 0.35) }] }
  })
  return <Animated.View style={[{ position: 'absolute', width: s, height: s, backgroundColor: color }, a]} />
}

/**
 * 희귀 작물 발견: 등급 세기 (spotLevel 1~4) 만큼 요란하게. 모두 도트 그림 (tools/pixel-art/spotfx.py) 을 정수배로 그린다.
 * 1 희귀: 어두워지는 화면, 도트 빛살 (미리 돌려 둔 칸을 넘겨 돈다), 후광, 떠오르는 작물, 큰 "발견!!" 글씨, 반짝이.
 * 2 전설: + 반대로 도는 가는 빛살, 충격파 고리 셋, 색종이 폭발, 화면 흔들림.
 * 3 신화: + 작물 둘레를 도는 반짝이, 후광 맥박.
 * 4 천계 · 태초 · 럭키 · 히든: + 무지개로 바뀌는 배경, 하늘에서 쏟아지는 반짝이 별, 더 큰 작물 · 글씨.
 */
export const SPOT = {
  rays: require('../../assets/pixel/spot_rays.png'),
  rays2: require('../../assets/pixel/spot_rays2.png'),
  ring: require('../../assets/pixel/spot_ring.png'),
  halo: require('../../assets/pixel/spot_halo.png'),
  twinkle: require('../../assets/pixel/spot_twinkle.png'),
}
const RAINBOW = ['#ff5a5a', '#ffb02e', '#ffe14a', '#5ad85a', '#3ab8ff', '#8a6aff', '#ff6ad8']
const INK = '#2a1426'
/** 합성 성공: 연출이 끝나도 사라지지 않고 머문다. 아무 데나 누르면 닫힌다 (살짝 사라지며). */
function StickySpotlight({ id, w, h, min, count, color, onClose }: { id: RareId; w: number; h: number; min?: number; count?: number; color: string; onClose: () => void }) {
  const [closing, setClosing] = useState(false)
  const out = useSharedValue(1)
  const fadeOut = useAnimatedStyle(() => ({ opacity: out.value }))
  const hint = useSharedValue(0)
  useEffect(() => {
    hint.value = withDelay(900, withTiming(1, { duration: 300 }))
  }, [hint])
  const hintStyle = useAnimatedStyle(() => ({ opacity: hint.value }))
  const close = () => {
    if (closing) return
    setClosing(true)
    out.set(withTiming(0, { duration: 220 }))
    setTimeout(onClose, 230)
  }
  return (
    <Animated.View style={[StyleSheet.absoluteFill, fadeOut]}>
      <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="닫기" style={StyleSheet.absoluteFill}>
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <RareSpotlight id={id} w={w} h={h} min={min} count={count} instant sticky />
          <Glory w={w} h={h} color={color} />
        </View>
      </Pressable>
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, bottom: Math.round(h * 0.06), alignItems: 'center' }, hintStyle]} pointerEvents="none">
        <T bold style={{ fontSize: 13, color: '#fff6da' }}>눌러서 닫기</T>
      </Animated.View>
    </Animated.View>
  )
}
/** min: 이 세기보다 약하게는 안 한다 (합성 성공은 고급이어도 크게). count: 2 면 처음부터 둘이 나란히. instant: 뜸 들이지 않고 바로 꽂힌다. */
function RareSpotlight({ id, w, h, min = 0, count = 1, instant = false, sticky = false }: { id: RareId; w: number; h: number; min?: number; count?: number; instant?: boolean; /** 끝나도 사라지지 않고 머문다 (닫기는 StickySpotlight). */ sticky?: boolean }) {
  const r = RARES[id]
  const color = GRADES[r.grade].color
  const lv = Math.max(min, spotLevel(r.grade))
  const total = SPOT_MS[lv]
  const stop = HITSTOP_MS[lv]
  const I = IMPACT_AT
  const imp = instant ? INSTANT_MS : impactMs(lv)
  const t = useSharedValue(0)
  // 정전기 스파크 박자 (연출이 멈춰 머무는 동안에도 계속 파직거리게).
  const clock = useSharedValue(0)
  useEffect(() => {
    clock.value = withRepeat(withTiming(100, { duration: 100000, easing: Easing.linear }), -1, false)
    return () => cancelAnimation(clock)
  }, [clock])
  useEffect(() => {
    // 떨어지는 동안은 점점 빨리 (가속), 꽂히는 순간 히트스톱으로 멈췄다가 나머지는 고르게.
    t.value = withSequence(
      withTiming(I, { duration: imp, easing: Easing.in(Easing.quad) }),
      withTiming(I, { duration: stop }),
      // 머무는 연출은 사라지기 직전 (0.86) 에서 멈춘다.
      withTiming(sticky ? 0.86 : 1, { duration: Math.max(1, (total - imp - stop) * (sticky ? 0.84 : 1)), easing: Easing.linear }),
    )
  }, [t, total, lv, stop, I, imp, sticky])
  const cx = Math.round(w / 2)
  const cy = Math.round(h * 0.46)
  // 도트 한 칸의 화면 크기 (정수): 빛살 · 고리는 화면에 맞춰, 작물은 등급만큼 크게.
  const dot = Math.max(PX * 2, Math.round((Math.min(w, h) * 0.95) / 80))
  const fx = 80 * dot
  const itemDot = PX * [0, 2, 2, 3, 4][lv]
  const item = 24 * itemDot
  const fade = (v: number) => {
    'worklet'
    return v < 0.06 ? v / 0.06 : v > 0.88 ? Math.max(0, (1 - v) / 0.12) : 1
  }
  const dim = useAnimatedStyle(() => ({ opacity: fade(t.value) * [0, 0.5, 0.6, 0.66, 0.72][lv] }))
  const rainbow = useAnimatedStyle(() => ({ opacity: lv >= 4 ? fade(t.value) * 0.28 : 0, backgroundColor: RAINBOW[Math.floor(t.value * 40) % RAINBOW.length] }))
  // 꽂히는 순간: 화면 전체가 하얗게 (히트스톱 내내), 이어서 등급 색으로 두세 번 번쩍.
  const whiteFlash = useAnimatedStyle(() => ({ opacity: t.value >= I - 0.0005 && t.value < I + 0.03 ? 0.9 : 0 }))
  const colorFlash = useAnimatedStyle(() => ({ opacity: t.value >= I + 0.03 && t.value < I + 0.12 ? (Math.floor(t.value * 50) % 2 ? 0.5 : 0.12) : 0 }))
  // 빛살: 꽂히는 순간 확 펼쳐진다 (도트가 깨지지 않게 크기는 그대로, 보이는 만큼만 넓힌다).
  const open = (k: number) => {
    'worklet'
    return Math.max(0, Math.min(1, (t.value - I) / 0.06)) * fade(t.value) * k
  }
  const rays = useAnimatedStyle(() => ({ opacity: open(0.85) }))
  const rays2 = useAnimatedStyle(() => ({ opacity: lv >= 2 ? open(0.5) : 0 }))
  const halo = useAnimatedStyle(() => ({ opacity: t.value < I ? 0 : fade(t.value) * (lv >= 3 ? (Math.floor(t.value * 16) % 2 ? 1 : 0.7) : 0.85) }))
  // 작물: 제자리에서 커지다가 '쾅' 꽂힌다. 꽂힐 때 납작하게 눌렸다가 튀어 오르고 (도트 단위), 그 뒤 둥실.
  const lift = useAnimatedStyle(() => {
    const step = (v: number) => Math.round(v / itemDot) * itemDot
    const v = t.value
    if (v < I) {
      // 꽂히기 전: 제자리에서 작게 나타나 점점 커진다 (네 단계로 뚝뚝).
      const g = Math.max(1, Math.round((v / I) * 4)) / 4
      return { opacity: v < 0.02 ? 0 : 1, transform: [{ scale: g }] }
    }
    const u = (v - I) / 0.1
    const squash = v < I + 0.0005 ? 1 : u < 1 ? Math.max(0, 1 - u) : 0
    const hop = u < 1 ? -Math.sin(u * Math.PI) * 6 : 0
    const bob = u >= 1 ? Math.sin((v - I - 0.1) * Math.PI * 7) * 3 : 0
    const sx = 1 + squash * 0.3
    const sy = 1 - squash * 0.32
    return {
      opacity: fade(v),
      transform: [{ translateY: step(hop * itemDot + bob * itemDot * 0.5 + (item * (1 - sy)) / 2) }, { scaleX: sx }, { scaleY: sy }],
    }
  })
  // 둘: 처음부터 둘이 나란히 (갈라지지 않는다).
  const split = (dir: number) => {
    'worklet'
    return { transform: [{ translateX: Math.round((dir * item * 0.62) / itemDot) * itemDot }] }
  }
  const splitL = useAnimatedStyle(() => split(-1))
  const splitR = useAnimatedStyle(() => split(1))
  // 꽂힌 뒤 잠깐 화면 속 것들이 덜덜 (도트 단위).
  const jolt = useAnimatedStyle(() => {
    const u = (t.value - I) / 0.08
    const k = u > 0 && u < 1 ? Math.floor(u * 10) : -1
    const a = k < 0 ? 0 : Math.round((1 - u) * (1 + lv)) * dot * 0.5
    return { transform: [{ translateX: k < 0 ? 0 : (k % 2 ? 1 : -1) * a }, { translateY: k < 0 ? 0 : (k % 3 ? -1 : 1) * a * 0.6 }] }
  })
  // 제목: 꽂히는 순간 화면 가득 크게 찍혔다가 쾅 줄어든다.
  const title = useAnimatedStyle(() => {
    const u = (t.value - I) / 0.05
    if (u < 0) return { opacity: 0 }
    const pop = u < 1 ? 2.6 - u * 1.75 : u < 2 ? 0.85 + (u - 1) * 0.3 : 1.15 + (Math.floor(t.value * 12) % 2) * 0.04
    return { opacity: fade(t.value), transform: [{ scale: pop }] }
  })
  const label = useAnimatedStyle(() => ({ opacity: t.value < I + 0.08 ? 0 : fade(t.value), transform: [{ translateY: Math.round(t.value < I + 0.16 ? (I + 0.16 - t.value) * 120 : 0) }] }))
  const titleSize = [0, 32, 40, 46, 54][lv]
  const fxBox = { position: 'absolute', left: cx - fx / 2, top: cy - fx / 2 } as const
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#0a0818' }, dim]} />
      <Animated.View style={[StyleSheet.absoluteFill, rainbow]} />
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: color }, colorFlash]} />
      <Animated.View style={[StyleSheet.absoluteFill, jolt]}>
      <Animated.View style={[fxBox, rays2]}>
        <PixelStrip source={SPOT.rays2} frames={8} fps={14} w={fx / PX} h={fx / PX} loop tint="#ffffff" />
      </Animated.View>
      <Animated.View style={[fxBox, rays]}>
        <PixelStrip source={SPOT.rays} frames={8} fps={9} w={fx / PX} h={fx / PX} loop tint={color} />
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: cx - 20 * dot, top: cy - 20 * dot }, halo]}>
        <PixelStrip source={SPOT.halo} frames={1} fps={1} w={(40 * dot) / PX} h={(40 * dot) / PX} tint={lv >= 4 ? '#ffffff' : '#fff2c0'} />
      </Animated.View>
      {[0, 1, 2].slice(0, lv >= 2 ? 3 : 1).map((k) => <Shock key={k} delay={imp + (k ? stop + total * k * 0.07 : 0)} x={cx - fx / 2} y={cy - fx / 2} size={fx} color={k % 2 ? '#ffffff' : color} />)}
      <Animated.View style={[{ position: 'absolute', left: cx - item / 2, top: cy - item / 2, width: item, height: item }, lift]}>
        {count > 1 ? (
          <>
            <Animated.View style={[StyleSheet.absoluteFill, splitL]}><Sprite name={id} size={item} /></Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, splitR]}><Sprite name={id} size={item} /></Animated.View>
          </>
        ) : (
          <Sprite name={id} size={item} />
        )}
      </Animated.View>
      {instant && Array.from({ length: STATIC_N }, (_, i) => <StaticSpark key={`st${i}`} i={i} t={t} clock={clock} I={I} cx={cx} cy={cy} item={item} dot={itemDot} two={count > 1} />)}
      {Array.from({ length: [0, 18, 40, 48, 64][lv] }, (_, i) => <Confetti key={i} i={i} t={t} start={I} cx={cx} cy={cy} reach={Math.min(w, h) * 0.6} dot={dot} color={lv >= 4 ? RAINBOW[i % RAINBOW.length] : i % 3 ? color : i % 2 ? '#ffffff' : '#ffe14a'} />)}
      {lv >= 3 && Array.from({ length: 10 }, (_, i) => <Orbit key={i} i={i} t={t} cx={cx} cy={cy} r={item * 0.95} dot={dot} color={i % 2 ? color : '#ffffff'} />)}
      {Array.from({ length: [0, 8, 12, 14, 18][lv] }, (_, i) => <Twinkle key={i} i={i} t={t} w={w} h={h} dot={dot} color={i % 2 ? color : '#ffffff'} fall={lv >= 4} />)}
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: Math.round(h * 0.08), alignItems: 'center' }, title]}>
        <Outlined size={titleSize} color={color}>{`${GRADES[r.grade].label} 발견!!`}</Outlined>
      </Animated.View>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#ffffff' }, whiteFlash]} />
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: cy + item / 2 + 14, alignItems: 'center' }, label]}>
        <Trim corner={2} lip={4} style={{ backgroundColor: '#fff8e6', paddingHorizontal: 18, paddingVertical: 6, alignItems: 'center', borderColor: color, borderWidth: PX }}>
          <T bold style={{ fontSize: 21, color: '#3a2416' }}>{count > 1 ? `${r.name} ×${count}` : r.name}</T>
        </Trim>
      </Animated.View>
    </View>
  )
}
/** 합성 성공: 작물 표면에 정전기. 작물과 같은 도트 크기의 짧은 꺾인 스파크 (3~4칸) 가 테두리 여기저기에 파직 생겼다 사라진다.
 * 스파크마다 박자가 달라서 늘 몇 개만 보이고, 켜질 때마다 자리를 옮긴다. 둘이면 반씩 나눠 붙는다. */
const STATIC_N = 26
const SPARK_SHAPES: [number, number][][] = [
  [[0, 0], [1, 1], [0, 2], [1, 3], [0, 4]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 2], [4, 2]],
  [[2, 0], [1, 1], [2, 2], [1, 3], [0, 4], [1, 5]],
  [[0, 1], [1, 0], [2, 1], [3, 0], [4, 1], [5, 0]],
  [[0, 0], [1, 1], [2, 1], [3, 2], [3, 3], [4, 4], [2, 3]],
  [[1, 0], [1, 1], [0, 2], [1, 3], [2, 3], [2, 4]],
]
function StaticSpark({ i, t, clock, I, cx, cy, item, dot: base, two }: { i: number; t: ReturnType<typeof useSharedValue<number>>; clock: ReturnType<typeof useSharedValue<number>>; I: number; cx: number; cy: number; item: number; dot: number; two: boolean }) {
  const shape = SPARK_SHAPES[i % SPARK_SHAPES.length]
  // 셋 중 하나는 두 배 굵은 큰 스파크.
  const dot = base * (i % 3 === 0 ? 2 : 1)
  const a = useAnimatedStyle(() => {
    const v = t.value
    // 스파크마다 다른 빠르기로 켜졌다 꺼짐 (켜질 때마다 새 자리).
    // clock 은 1초에 1 씩 흐른다: 초당 10~17번 자리를 옮긴다.
    const speed = 10 + (i % 5) * 1.8
    const tick = Math.floor(clock.value * speed + i * 1.7)
    // 5초가 지나면 그친다.
    const on = v > I + 0.01 && v < 0.9 && clock.value < 5 && (tick + i) % 2 === 0
    if (!on) return { opacity: 0 }
    const h = Math.sin(tick * 12.9898 + i * 78.233) * 43758.5453
    const ang = (h - Math.floor(h)) * Math.PI * 2
    // 표면에 붙은 것부터 살짝 바깥으로 튀는 것까지.
    const h2 = Math.sin(tick * 4.1414 + i * 19.19) * 24634.6345
    const r = item * (0.34 + (h2 - Math.floor(h2)) * 0.26)
    // 둘이면 짝수는 왼쪽, 홀수는 오른쪽 작물 표면에.
    const side = two ? (i % 2 ? 1 : -1) * item * 0.62 : 0
    const snapTo = (n: number) => Math.round(n / dot) * dot
    return { opacity: 1, transform: [{ translateX: snapTo(cx + side + Math.cos(ang) * r) }, { translateY: snapTo(cy + Math.sin(ang) * r) }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', left: -dot, top: -dot }, a]} pointerEvents="none">
      {shape.map(([x, y], k) => (
        <View key={k} style={{ position: 'absolute', left: x * dot, top: y * dot, width: dot, height: dot, backgroundColor: k % 2 ? '#ffffff' : i % 4 === 1 ? '#fff27a' : '#8ae4ff' }} />
      ))}
    </Animated.View>
  )
}
/** 도트 테두리 글씨: 진한 색 글씨를 사방 (여덟 방향) 으로 한 칸씩 밀어 깔고 그 위에 본 글씨. */
export function Outlined({ size, color, children }: { size: number; color: string; children: string }) {
  const o = Math.max(2, Math.round(size / 14))
  return (
    <View>
      {[[-o, 0], [o, 0], [0, -o], [0, o], [-o, -o], [o, -o], [-o, o], [o, o], [o, o * 2]].map(([dx, dy], i) => (
        // 본 글씨와 같은 폭 (left · right 를 같이 밀어서) 으로 한 줄에 깔아야 줄바꿈이 어긋나지 않는다.
        <T key={i} bold numberOfLines={1} style={{ position: 'absolute', left: dx, right: -dx, top: dy, fontSize: size, color: INK, textAlign: 'center' }}>{children}</T>
      ))}
      <T bold numberOfLines={1} style={{ fontSize: size, color, textAlign: 'center' }}>{children}</T>
    </View>
  )
}
/** 전설 이상: 작물에서 퍼져 나가는 도트 충격파 고리 (delay 뒤에 한 번). */
function Shock({ delay, x, y, size, color }: { delay: number; x: number; y: number; size: number; color: string }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setOn(true), delay)
    return () => clearTimeout(id)
  }, [delay])
  if (!on) return null
  return <PixelStrip source={SPOT.ring} frames={8} fps={16} w={size / PX} h={size / PX} tint={color} style={{ position: 'absolute', left: x, top: y }} />
}
/** 전설 이상: 작물이 내려앉는 순간 사방으로 터지는 도트 색종이 (중력에 떨어지며 팔락인다). */
function Confetti({ i, t, start, cx, cy, reach, dot, color }: { i: number; t: ReturnType<typeof useSharedValue<number>>; start: number; cx: number; cy: number; reach: number; dot: number; color: string }) {
  const ang = (i * 2.399) % (Math.PI * 2)
  const sp = 0.55 + ((i * 0.37) % 1) * 0.6
  const s = (i % 3 === 0 ? 2 : 1) * dot
  const a = useAnimatedStyle(() => {
    const u = (t.value - start) / 0.6
    if (u <= 0 || u >= 1) return { opacity: 0 }
    // 꽂히는 순간 확 튀어 나갔다가 (빠른 시작) 떨어진다.
    const d = (1 - (1 - u) ** 4) * reach * sp
    const flipX = Math.floor(u * 18 + i) % 2
    const grid = (v: number) => Math.round(v / dot) * dot
    return { opacity: 1 - u * 0.7, width: flipX ? s : Math.max(dot, s / 2), transform: [{ translateX: grid(cx + Math.cos(ang) * d) }, { translateY: grid(cy + Math.sin(ang) * d * 0.8 + u * u * reach * 0.9) }] }
  })
  return <Animated.View style={[{ position: 'absolute', height: s, backgroundColor: color }, a]} />
}
/** 신화 이상: 작물 둘레를 도는 도트 반짝이. */
function Orbit({ i, t, cx, cy, r, dot, color }: { i: number; t: ReturnType<typeof useSharedValue<number>>; cx: number; cy: number; r: number; dot: number; color: string }) {
  const a = useAnimatedStyle(() => {
    const ang = (i / 10) * Math.PI * 2 + t.value * Math.PI * 4
    const on = t.value > IMPACT_AT && t.value < 0.9
    const grid = (v: number) => Math.round(v / dot) * dot
    return { opacity: on ? 1 : 0, transform: [{ translateX: grid(cx + Math.cos(ang) * r - 4.5 * dot) }, { translateY: grid(cy + Math.sin(ang) * r * 0.85 - 4.5 * dot) }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, a]}>
      <PixelStrip source={SPOT.twinkle} frames={4} fps={10} w={(9 * dot) / PX} h={(9 * dot) / PX} loop phase={i / 10} tint={color} />
    </Animated.View>
  )
}
/** 반짝이: 화면 여기저기서 번쩍 (최고 등급은 하늘에서 쏟아진다). */
function Twinkle({ i, t, w, h, dot, color, fall }: { i: number; t: ReturnType<typeof useSharedValue<number>>; w: number; h: number; dot: number; color: string; fall: boolean }) {
  const x = ((i * 0.618 + 0.1) % 1) * w
  const y0 = ((i * 0.37 + 0.15) % 1) * h * 0.8
  const a = useAnimatedStyle(() => {
    const u = (t.value - IMPACT_AT - (i % 8) * 0.05) / 0.6
    if (u <= 0 || u >= 1) return { opacity: 0 }
    const grid = (v: number) => Math.round(v / dot) * dot
    return { opacity: 1, transform: [{ translateX: grid(x) }, { translateY: grid(fall ? -40 + u * (h + 80) : y0) }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, a]}>
      <PixelStrip source={SPOT.twinkle} frames={4} fps={8} w={(9 * dot) / PX} h={(9 * dot) / PX} loop phase={(i * 0.27) % 1} tint={fall ? RAINBOW[i % RAINBOW.length] : color} />
    </Animated.View>
  )
}

/** 메뉴 창보다도 위에서 도는 화면 연출. */
/** 보상 받기: 가운데서 충격파와 색종이가 팡 터진다. */
function RewardBurst({ w, h, cy, color, label }: { w: number; h: number; cy: number; color: string; label?: string }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withTiming(1, { duration: 1300, easing: Easing.linear })
  }, [t])
  const dot = Math.max(PX * 2, Math.round((Math.min(w, h) * 0.95) / 80))
  const fx = 64 * dot
  const cx = Math.round(w / 2)
  return (
    <View style={StyleSheet.absoluteFill}>
      <Shock delay={0} x={cx - fx / 2} y={cy - fx / 2} size={fx} color={color} />
      {Array.from({ length: 26 }, (_, i) => <Confetti key={i} i={i} t={t} start={0.01} cx={cx} cy={cy} reach={Math.min(w, h) * 0.45} dot={dot} color={i % 3 ? color : i % 2 ? '#ffffff' : '#ffe14a'} />)}
      {label && <SlamLabel t={t} cy={cy} color={color} label={label} />}
    </View>
  )
}
/** 크게 찍혔다 쾅 줄어드는 글자 (낙찰! · 대물! · 다리 개통!). */
function SlamLabel({ t, cy, color, label }: { t: ReturnType<typeof useSharedValue<number>>; cy: number; color: string; label: string }) {
  const a = useAnimatedStyle(() => {
    const u = t.value / 0.08
    const out = t.value > 0.8 ? (1 - t.value) / 0.2 : 1
    return { opacity: out, transform: [{ scale: u < 1 ? 2.2 - u * 1.3 : t.value < 0.14 ? 0.9 + ((t.value - 0.08) / 0.06) * 0.1 : 1 }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: cy - 30, alignItems: 'center' }, a]}>
      <Outlined size={34} color={color === '#4aa8e0' ? '#9ae0ff' : '#ffd23a'}>{label}</Outlined>
    </Animated.View>
  )
}
/** 레벨 업: 화면이 살짝 번쩍, 'LEVEL UP!' 이 크게 찍혔다 쾅 줄어들고, 금빛 충격파 · 색종이가 터진다. */
function LevelBurst({ level, w, h, cy }: { level: number; w: number; h: number; cy: number }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withTiming(1, { duration: 1600, easing: Easing.linear })
  }, [t])
  const I = 0.075
  const dot = Math.max(PX * 2, Math.round((Math.min(w, h) * 0.95) / 80))
  const fx = 80 * dot
  const cx = Math.round(w / 2)
  const flash = useAnimatedStyle(() => ({ opacity: t.value >= I && t.value < I + 0.04 ? 0.45 : 0 }))
  const title = useAnimatedStyle(() => {
    const u = t.value / I
    const pop = u < 1 ? 2.4 - u * 1.5 : t.value < I + 0.06 ? 0.9 + ((t.value - I) / 0.06) * 0.1 : 1
    const out = t.value > 0.85 ? (1 - t.value) / 0.15 : 1
    return { opacity: out, transform: [{ scale: pop }] }
  })
  const sub = useAnimatedStyle(() => ({ opacity: t.value < I + 0.05 ? 0 : t.value > 0.85 ? (1 - t.value) / 0.15 : 1, transform: [{ translateY: Math.round(t.value < I + 0.15 ? (I + 0.15 - t.value) * 80 : 0) }] }))
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#fff6c8' }, flash]} />
      <Shock delay={120} x={cx - fx / 2} y={cy - fx / 2} size={fx} color="#ffd23a" />
      {Array.from({ length: 30 }, (_, i) => <Confetti key={i} i={i} t={t} start={I} cx={cx} cy={cy} reach={Math.min(w, h) * 0.5} dot={dot} color={RAINBOW[i % RAINBOW.length]} />)}
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: cy - 46, alignItems: 'center' }, title]}>
        <Outlined size={40} color="#ffd23a">LEVEL UP!</Outlined>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: cy + 6, alignItems: 'center' }, sub]}>
        <Trim corner={2} lip={4} style={{ backgroundColor: '#ffdb6c', paddingHorizontal: 16, paddingVertical: 4 }}>
          <T bold style={{ fontSize: 18, color: '#6a3414' }}>Lv.{level}</T>
        </Trim>
      </Animated.View>
    </View>
  )
}

export function Shows({ shows, w, h, cx, cy, scale, goldRef, onDismiss }: { shows: Show[]; w: number; h: number; cx: number; cy: number; scale: number; goldRef: RefObject<HostInstance | null>; /** 터치해야 닫히는 연출 (합성 성공) 을 닫을 때. */ onDismiss?: (id: number) => void }) {
  const reduce = useReducedMotion()
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 55 }]} pointerEvents="box-none">
      {shows.map((s) => {
        if (s.kind === 'coins') return reduce ? null : <CoinFlight key={s.id} w={w} h={h} scale={scale} goldRef={goldRef} level={s.level} />
        if (s.kind === 'glory')
          return reduce ? null : (
            s.instant && s.rare ? (
              <StickySpotlight key={s.id} id={s.rare} w={w} h={h} min={s.level} count={s.count} color={s.color ?? '#ffd23a'} onClose={() => onDismiss?.(s.id)} />
            ) : (
              <View key={s.id} style={StyleSheet.absoluteFill} pointerEvents="none">
                {s.rare && <RareSpotlight id={s.rare} w={w} h={h} min={s.level} count={s.count} instant={s.instant} />}
                <Glory w={w} h={h} color={s.color ?? '#ffd23a'} />
              </View>
            )
          )
        if (s.kind === 'reward') return reduce ? null : <RewardBurst key={s.id} w={w} h={h} cy={cy} color={s.color ?? '#ffd23a'} label={s.label} />
        if (s.kind === 'levelUp')
          return (
            <View key={s.id} style={StyleSheet.absoluteFill}>
              <Effect name="levelUp" x={cx} y={cy + 80} />
              {reduce ? (
                <PopIn style={{ position: 'absolute', left: 0, right: 0, top: cy - 34, alignItems: 'center' }}>
                  <Trim corner={2} lip={4} style={{ backgroundColor: '#ffdb6c', paddingHorizontal: 18, paddingVertical: 8 }}>
                    <T bold style={{ fontSize: 20, color: '#6a3414' }}>레벨 업! Lv.{s.level}</T>
                  </Trim>
                </PopIn>
              ) : (
                <LevelBurst level={s.level ?? 0} w={w} h={h} cy={cy} />
              )}
            </View>
          )
        return null
      })}
    </View>
  )
}
