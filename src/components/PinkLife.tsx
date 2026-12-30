// 핑크 리본 마을 테마에서만: 하늘에 떠다니는 하트 · 별 반짝이, 농장을 통통 뛰어다니는 마스코트 몽글이 (오리지널),
// 수확할 때 하트가 팡 터지는 효과, 창 · 버튼을 핑크로 물들이는 UI 색.

import { useEffect, useState, useSyncExternalStore } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated'
import { breeze } from '../assets'
import { sfx } from '../sfx'
import { PX, snap } from '../theme'
import { useLoop } from './useLoop'

/* ---------- UI 색 ---------- */
let pink = false
const listeners = new Set<() => void>()
/** 게임 화면이 테마로 정한다. */
export function setUiPink(v: boolean) {
  if (v === pink) return
  pink = v
  listeners.forEach((l) => l())
}
const sub = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
/** 핑크 테마면 true: 창 · 버튼이 핑크 · 크림으로. */
export const useUiPink = () => useSyncExternalStore(sub, () => pink, () => pink)
/** 핑크 테마 UI 색. */
export const PINK_UI = { paper: '#fff0f6', head: '#ffd0e4', headLine: '#e89ab8', button: '#ffb8d6', buttonPressed: '#ffcde2', buttonTrim: '#ffe4f0', buttonInk: '#a8487a', modal: '#fff4f8' }

/* ---------- 도트 하트 · 별 ---------- */
const HEART = ['.##.##.', '#ab#bb#', '#bbbbb#', '.#bbb#.', '..#b#..', '...#...']
const HEART_C: Record<string, string> = { '#': '#c0406a', a: '#ffffff', b: '#ff86b0' }
export function PixelHeart({ c = HEART_C, k = 1 }: { c?: Record<string, string>; k?: number }) {
  return (
    <View style={{ width: 7 * PX * k, height: 6 * PX * k }}>
      {HEART.map((row, y) => row.split('').map((ch, x) => (ch === '.' ? null : <View key={`${x}-${y}`} style={{ position: 'absolute', left: x * PX * k, top: y * PX * k, width: PX * k, height: PX * k, backgroundColor: c[ch] }} />)))}
    </View>
  )
}
function PixelStar({ color }: { color: string }) {
  return (
    <View style={{ width: 3 * PX, height: 3 * PX }}>
      <View style={{ position: 'absolute', left: PX, top: 0, width: PX, height: 3 * PX, backgroundColor: color }} />
      <View style={{ position: 'absolute', left: 0, top: PX, width: 3 * PX, height: PX, backgroundColor: color }} />
    </View>
  )
}

/* ---------- 하늘 반짝이 ---------- */
const SPARKS = Array.from({ length: 12 }, (_, i) => ({ x: ((i * 0.618 + 0.07) % 1) * 960, y: 40 + ((i * 0.37) % 1) * 140, ms: 9000 + (i % 4) * 2500, phase: (i * 0.29) % 1, heart: i % 3 !== 2 }))
function Spark({ x, y, ms, phase, heart }: (typeof SPARKS)[number]) {
  const t = useLoop(ms, true)
  const a = useAnimatedStyle(() => {
    const u = (t.value + phase) % 1
    return { opacity: Math.sin(u * Math.PI) * (Math.floor(u * 20) % 4 === 0 ? 0.5 : 1), transform: [{ translateX: snap(Math.sin(u * Math.PI * 2) * 8) }, { translateY: snap(-u * 40) }] }
  })
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: x, top: y }, a]}>
      {heart ? <PixelHeart c={{ '#': '#e87aa8', a: '#ffffff', b: '#ffc4dc' }} /> : <PixelStar color="#fff6c0" />}
    </Animated.View>
  )
}
/** 하늘에 하트 · 별 반짝이가 천천히 떠오른다 (배경 그림 좌표). */
export function PinkSparkles() {
  const still = useReducedMotion()
  if (still) return null
  return (
    <>
      {SPARKS.map((s, i) => (
        <Spark key={i} {...s} />
      ))}
    </>
  )
}

/* ---------- 하트 터짐 (수확 · 몽글이) ---------- */
function BurstHeart({ k, n, p, x, y }: { k: number; n: number; p: SharedValue<number>; x: number; y: number }) {
  const ang = -Math.PI * (0.1 + (k / Math.max(1, n - 1)) * 0.8)
  const sp = 20 + (k % 3) * 8
  const a = useAnimatedStyle(() => {
    const u = p.value
    return { opacity: u < 0.75 ? 1 : (1 - u) / 0.25, transform: [{ translateX: snap(x + Math.cos(ang) * sp * u) }, { translateY: snap(y + Math.sin(ang) * sp * u + 10 * u * u) }, { scale: u < 0.15 ? 0.4 + u * 4 : 1 }] }
  })
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: -3.5 * PX, top: -3 * PX }, a]}>
      <PixelHeart />
    </Animated.View>
  )
}
/** (x, y) 에서 하트 n 개가 부채꼴로 팡 터졌다 사라진다. */
export function HeartBurst({ x, y, n = 6 }: { x: number; y: number; n?: number }) {
  const p = useSharedValue(0)
  useEffect(() => {
    p.value = withTiming(1, { duration: 750, easing: Easing.out(Easing.quad) })
  }, [p])
  return (
    <>
      {Array.from({ length: n }, (_, k) => (
        <BurstHeart key={k} k={k} n={n} p={p} x={x} y={y} />
      ))}
    </>
  )
}

/* ---------- 마스코트 몽글이 ---------- */
const MONGLE = { source: breeze.mongle, frames: 4, w: 20, h: 22 }
/** 농장 풀밭의 쉼터들 (섬 그림 좌표, 발 자리): 밭을 피해 양옆과 앞쪽 풀밭. */
const SPOTS: [number, number][] = [
  [84, 168],
  [118, 196],
  [170, 204],
  [312, 204],
  [366, 194],
  [398, 164],
]
const at = (cx: number, cy: number, x: number, y: number) => ({ x: cx + (x - 240) * PX, y: cy + (y - 135) * PX })
/** 몽글이: 쉼터 사이를 통통 뛰어 오가고, 쉴 땐 숨쉬듯 움찔. 누르면 하트를 뿜으며 폴짝. */
export function Mongle({ cx, cy }: { cx: number; cy: number }) {
  const still = useReducedMotion()
  const [leg, setLeg] = useState(0)
  const [bursts, setBursts] = useState<number[]>([])
  const p = useSharedValue(0)
  const from = SPOTS[leg % SPOTS.length]
  const to = SPOTS[(leg + 1) % SPOTS.length]
  const HOPS = 5
  useEffect(() => {
    if (still) return
    p.value = 0
    // 쉬다가 (3~6초) 다음 쉼터로 통통.
    const wait = setTimeout(() => {
      p.value = withTiming(1, { duration: HOPS * 420, easing: Easing.linear })
    }, 3000 + ((leg * 1300) % 3000))
    const next = setTimeout(() => setLeg((l) => l + 1), 3000 + ((leg * 1300) % 3000) + HOPS * 420 + 60)
    return () => {
      clearTimeout(wait)
      clearTimeout(next)
    }
  }, [leg, still, p])
  const a0 = at(cx, cy, ...from)
  const a1 = at(cx, cy, ...to)
  const flip = a1.x < a0.x
  const body = useAnimatedStyle(() => {
    const u = p.value
    const hop = (u * HOPS) % 1
    const air = u > 0 && u < 1 ? Math.sin(hop * Math.PI) : 0
    return { transform: [{ translateX: snap(a0.x + (a1.x - a0.x) * u - 10 * PX) }, { translateY: snap(a0.y + (a1.y - a0.y) * u - 22 * PX - air * 8 * PX) }] }
  })
  const pop = () => {
    sfx('pet')
    setBursts((b) => [...b.slice(-2), Date.now()])
  }
  // 뛰는 중이면 뜀 · 착지 칸, 쉴 땐 서기 · 움츠림을 번갈아.
  const t = useLoop(900, !still)
  const frameStyle = useAnimatedStyle(() => {
    const u = p.value
    const moving = u > 0 && u < 1
    const hop = (u * HOPS) % 1
    const f = moving ? (hop < 0.12 ? 1 : hop < 0.85 ? 2 : 3) : t.value < 0.8 ? 0 : 1
    return { transform: [{ translateX: -f * MONGLE.w * PX }] }
  })
  return (
    <>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: MONGLE.w * PX, height: MONGLE.h * PX, zIndex: Math.round((from[1] + to[1]) / 2) }, body]}>
        <Pressable onPress={pop} hitSlop={10} accessibilityRole="button" accessibilityLabel="몽글이" style={{ width: '100%', height: '100%', overflow: 'hidden', transform: [{ scaleX: flip ? -1 : 1 }] }}>
          <Animated.Image source={MONGLE.source} style={[{ width: MONGLE.w * PX * 4, height: MONGLE.h * PX }, frameStyle]} />
        </Pressable>
        {bursts.map((id) => (
          <HeartBurst key={id} x={10 * PX} y={4 * PX} n={7} />
        ))}
      </Animated.View>
    </>
  )
}
