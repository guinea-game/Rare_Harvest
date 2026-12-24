// 소원 분수 대박 연출: 분수 꼭지에서 금화(대박) · 보석(초대박)이 샘솟아 포물선을 그리며 분수와 그 둘레로 떨어진다.
// 섬 그림체처럼 반투명 없는 픽셀 조각으로 그린다 (금화 4×3, 보석 5×5).

import { useEffect } from 'react'
import { View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated'
import { PX } from '../theme'

export type Burst = { kind: 'gold' | 'diamond'; n: number; id: number }

/** 샘솟기 시작해서 마지막 조각이 내려앉기까지 (초). */
const SPREAD = 1.2
const FLIGHT = 1.9
const FADE = 0.45
const TOTAL = SPREAD + FLIGHT + FADE

/** 픽셀 한 줄씩: [시작 x, 색...]. */
type Rows = readonly (readonly [number, ...string[]])[]
const COIN: Rows = [
  [0, '#fff4b0', '#ffd23c', '#ffd23c', '#e8a020'],
  [0, '#ffd23c', '#ffd23c', '#e8a020', '#e8a020'],
  [0, '#9a6414', '#9a6414', '#9a6414', '#9a6414'],
]
const gem = (hi: string, mid: string, low: string, edge: string): Rows => [
  [2, hi],
  [1, hi, mid, mid],
  [0, hi, mid, mid, low, edge],
  [1, mid, low, edge],
  [2, edge],
]
const GEMS: Rows[] = [
  gem('#e8fcff', '#6ee0fa', '#2a9cdc', '#1c6aa8'), // 다이아
  gem('#ffe4f2', '#ff7ab8', '#d04a8c', '#9a2c64'), // 분홍
  gem('#f2e8ff', '#b48cff', '#7a58d8', '#4e36a0'), // 보라
  gem('#e8ffe4', '#6edc7a', '#2e9a4a', '#1e6a34'), // 초록
]

/** 결과 크기에 따라 샘솟는 조각 수. */
const countOf = (b: Burst) => (b.kind === 'gold' ? (b.n >= 10000 ? 48 : b.n >= 1500 ? 32 : 22) : b.n >= 777 ? 54 : b.n >= 100 ? 34 : 24)

/** 같은 대박이면 늘 같은 모양으로 흩어지게 (조각 번호로 정하는 의사 난수). */
const rand = (i: number, k: number) => {
  const v = Math.sin(i * 91.7 + k * 37.3 + 11.1) * 43758.5453
  return v - Math.floor(v)
}

type Piece = { delay: number; vx: number; up: number; land: number; spin: number; rows: Rows }

function Bit({ p, t, x0, y0 }: { p: Piece; t: SharedValue<number>; x0: number; y0: number }) {
  const style = useAnimatedStyle(() => {
    const u = (t.value - p.delay) / FLIGHT
    if (u <= 0) return { opacity: 0 }
    const k = Math.min(1, u)
    // 위로 솟았다가 (up), 꼭지보다 land 만큼 아래에 내려앉는다.
    const x = p.vx * k
    const y = -p.up * 4 * k * (1 - k) + p.land * k * k
    const fade = u > 1 ? Math.max(0, 1 - ((u - 1) * FLIGHT) / FADE) : 1
    // 떨어지는 동안 빙글빙글 (금화는 옆으로 뒤집히고 보석은 반짝 크기가 바뀐다)
    const turn = Math.abs(Math.cos(k * p.spin)) * 0.75 + 0.25
    return {
      opacity: fade,
      transform: [{ translateX: Math.round(x) * PX }, { translateY: Math.round(y) * PX }, { scaleX: u > 1 ? 1 : turn }],
    }
  })
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: x0 - 2 * PX, top: y0 - 2 * PX, width: 5 * PX, height: 5 * PX }, style]}>
      {p.rows.map(([dx, ...cs], j) => (
        <View key={j} style={{ position: 'absolute', left: dx * PX, top: j * PX, flexDirection: 'row' }}>
          {cs.map((c, i) => (
            <View key={i} style={{ width: PX, height: PX, backgroundColor: c }} />
          ))}
        </View>
      ))}
    </Animated.View>
  )
}

/** x0, y0 = 분수 꼭지 (화면 좌표). burst 가 바뀔 때마다 한 번 샘솟는다. */
export default function WishBurst({ burst, x0, y0 }: { burst: Burst | null; x0: number; y0: number }) {
  const reduce = useReducedMotion()
  const t = useSharedValue(TOTAL)
  useEffect(() => {
    if (!burst) return
    t.value = 0
    t.value = withTiming(TOTAL, { duration: TOTAL * 1000, easing: Easing.linear })
  }, [burst, t])
  if (!burst || reduce) return null
  const n = countOf(burst)
  const pieces: Piece[] = Array.from({ length: n }, (_, i) => ({
    delay: (i / n) * SPREAD + rand(i, 1) * 0.08,
    vx: (rand(i, 2) * 2 - 1) * (30 + rand(i, 3) * 30),
    up: 38 + rand(i, 4) * 40,
    land: 22 + rand(i, 5) * 30,
    spin: 6 + rand(i, 6) * 10,
    rows: burst.kind === 'gold' ? COIN : GEMS[i % GEMS.length],
  }))
  return (
    <View key={burst.id} pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0 }}>
      {pieces.map((p, i) => (
        <Bit key={i} p={p} t={t} x0={x0} y0={y0} />
      ))}
    </View>
  )
}

export type Aura = { kind: 'rare' | 'stamina' | 'bless'; id: number }

/** 결과마다 아우라 색: 바깥 → 가운데 (가운데로 갈수록 밝게 겹쳐 그라데이션이 된다). */
const AURA: Record<Aura['kind'], readonly string[]> = {
  rare: ['#3f9a5a', '#5dc46a', '#8ae07a', '#c4f4a0', '#f0ffd8'], // 고급 작물: 풀빛 초록
  stamina: ['#e0782a', '#f4a03a', '#ffc85a', '#ffe48a', '#fff8d0'], // 기력: 따뜻한 주황빛
  bless: ['#6a48c8', '#9a6cf0', '#d07ae8', '#ffa8d8', '#fff0fa'], // 희귀~신화: 보라에서 분홍으로
}
const AURA_MS = 3200

/** 막대 불꽃처럼 빛 무리 가장자리에서 삐죽삐죽 튀어나오는 빛살 수. */
const RAYS = 22

/** 빛살 하나: 제 박자로 잠깐 튀어나왔다 사라지기를 되풀이한다 (선은 1px, 끝 쪽은 가운데 쪽보다 어둡게). */
function Ray({ i, t, w, h, hi, lo }: { i: number; t: SharedValue<number>; w: number; h: number; hi: string; lo: string }) {
  const a = (i / RAYS) * Math.PI * 2 + rand(i, 7) * 0.5
  const len = (5 + rand(i, 8) * 9) * PX
  // 아우라 시간이 길어져도 튀는 빠르기는 그대로 (1.8초에 5~10번).
  const rate = (5 + rand(i, 9) * 5) * (AURA_MS / 1800)
  const ph = rand(i, 10)
  // 타원 가장자리 조금 안쪽에서 바깥으로 뻗는다.
  const ex = Math.cos(a) * w * 0.4
  const ey = Math.sin(a) * h * 0.4
  const ang = Math.atan2(Math.sin(a) * h, Math.cos(a) * w)
  const style = useAnimatedStyle(() => {
    const f = (t.value * rate + ph) % 1
    const on = f < 0.4 ? Math.sin((Math.PI * f) / 0.4) : 0
    return { opacity: on > 0.05 ? 1 : 0, transform: [{ translateX: ex + Math.cos(ang) * (len / 2) * (0.6 + on) }, { translateY: ey + Math.sin(ang) * (len / 2) * (0.6 + on) }, { rotate: `${ang}rad` }, { scaleX: 0.3 + 0.7 * on }] }
  })
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: w / 2 - len / 2, top: h / 2 - PX / 2, width: len, height: PX, flexDirection: 'row' }, style]}>
      <View style={{ flex: 3, backgroundColor: hi }} />
      <View style={{ flex: 2, backgroundColor: lo }} />
    </Animated.View>
  )
}

/** 분수를 감싸는 둥근 빛 무리가 피어올랐다가 잦아든다. 가장자리에선 빛살이 막대 불꽃처럼 삐죽삐죽 튄다. cx, cy = 분수 가운데 (화면 좌표), w · h = 빛 무리 크기. */
export function WishAura({ aura, cx, cy, w, h }: { aura: Aura | null; cx: number; cy: number; w: number; h: number }) {
  const reduce = useReducedMotion()
  const t = useSharedValue(1)
  useEffect(() => {
    if (!aura) return
    t.value = 0
    t.value = withTiming(1, { duration: AURA_MS, easing: Easing.linear })
  }, [aura, t])
  const style = useAnimatedStyle(() => {
    // 빠르게 피었다가 (0~25%) 천천히 잦아든다. 두 번 숨 쉬듯 일렁인다.
    const k = t.value
    const rise = Math.min(1, k / 0.25)
    const fall = k < 0.25 ? 1 : 1 - (k - 0.25) / 0.75
    const pulse = 1 + 0.06 * Math.sin(k * Math.PI * 4)
    return { opacity: rise * fall * fall, transform: [{ scale: (0.75 + 0.3 * rise) * pulse }] }
  })
  if (!aura || reduce) return null
  const colors = AURA[aura.kind]
  return (
    <Animated.View key={aura.id} pointerEvents="none" style={[{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h }, style]}>
      {colors.map((c, i) => {
        const k = 1 - i / colors.length
        return <View key={i} style={{ position: 'absolute', left: (w * (1 - k)) / 2, top: (h * (1 - k)) / 2, width: w * k, height: h * k, borderRadius: (h * k) / 2, backgroundColor: c, opacity: 0.22 + i * 0.06 }} />
      })}
      {Array.from({ length: RAYS }, (_, i) => (
        <Ray key={`r${i}`} i={i} t={t} w={w} h={h} hi={colors[colors.length - 1]} lo={colors[2]} />
      ))}
    </Animated.View>
  )
}
