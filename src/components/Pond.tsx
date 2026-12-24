// 어장 연못: 물결에 반사된 햇빛(윤슬)이 무리지어 모였다 흩어지며 반짝이고, 노을이 들면 하늘빛을 머금어 물빛이 따뜻해진다.

import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'
import Animated, { interpolateColor, useAnimatedStyle, useReducedMotion, type SharedValue } from 'react-native-reanimated'
import { pondWater } from '../assets'
import { PX } from '../theme'
import { useDuskGlow } from './Dusk'
import { useLoop } from './useLoop'

/**
 * 윤슬 무리 (섬 그림 기준 물 위): [가운데 x, y, 가로 반지름, 세로 반지름, 빛 조각 수].
 * 햇빛 띠 쪽에 크고 촘촘한 무리, 그 밖엔 작은 무리. 무리마다 천천히 모였다가 흩어진다.
 * 가장 넓게 퍼지고 흔들려도 물 밖으로 안 나가고, 부두 · 배 · 통발은 피했다.
 */
const CLUSTERS: [number, number, number, number, number][] = [
  [212, 130, 13, 4, 10],
  [214, 147, 12, 4, 8],
  [160, 134, 11, 4, 7],
  [312, 166, 13, 5, 9],
  [340, 168, 10, 4, 7],
  [145, 154, 8, 3, 5],
]
/** 무리 밖 외톨이 빛 (드문드문). */
const STRAYS: [number, number][] = [[323, 133], [333, 145], [188, 165], [242, 177], [270, 182]]

/** 시계 한 바퀴 (ms). 반짝임 · 흔들림 · 모였다 흩어지기는 이 한 바퀴에 정수 번 돌게 해 이음매가 없다. */
const LOOP = 12000

type Spot = { cx: number; cy: number; ox: number; oy: number; band: boolean; i: number; gather: number; gph: number; /** 무리 안 가로 자리 0(왼쪽)~1(오른쪽): 반짝임이 이 순서로 훑고 지나간다. */ sweepAt: number; sph: number; /** 미색 반짝이 (몇 개만). */ cream?: boolean }

/** 물결에 반사된 햇빛 한 조각: 짧은 빛줄기가 켜졌다 꺼지고, 무리 가운데로 모였다 흩어지며 좌우로 흔들린다. */
function Glitter({ s, t, glow }: { s: Spot; t: SharedValue<number>; glow: SharedValue<number> }) {
  const { cx, cy, ox, oy, band, i, gather, gph } = s
  const len = band ? 3 + (i % 2) : 2 + (i % 2)
  const blink = 3 + ((i * 5) % 5) // 한 바퀴에 3~7번 반짝
  const sway = 1 + (i % 2)
  const ph = (i * 0.618) % 1
  const bright = () => {
    'worklet'
    const w = Math.sin(2 * Math.PI * (t.value * blink + ph))
    // 무리가 모였을 때 더 밝다.
    const g = 0.5 + 0.5 * Math.sin(2 * Math.PI * (t.value * gather + gph))
    return Math.min(1, Math.max(0, (w - 0.15 + g * 0.35) / 0.55))
  }
  const move = useAnimatedStyle(() => {
    const spread = spreadOf(t.value, gather, gph)
    const dx = ox * spread + Math.sin(2 * Math.PI * (t.value * sway + ph * 1.7)) * 1.2
    return { transform: [{ translateX: Math.round(dx) * PX }, { translateY: Math.round(oy * spread) * PX }] }
  })
  // 배경의 물빛 대시처럼 반투명 없이 또렷한 픽셀로: 꺼짐 → 짧은 대시 → 긴 대시 → 가운데 흰 점.
  const short = useAnimatedStyle(() => ({ opacity: bright() > 0.15 ? 1 : 0, backgroundColor: interpolateColor(glow.value, [0, 1], ['#c4f7ec', '#ffe0a8']) }))
  const long = useAnimatedStyle(() => ({ opacity: bright() > 0.6 ? 1 : 0, backgroundColor: interpolateColor(glow.value, [0, 1], ['#c4f7ec', '#ffe0a8']) }))
  const peak = useAnimatedStyle(() => ({ opacity: bright() > 0.85 ? 1 : 0, backgroundColor: interpolateColor(glow.value, [0, 1], ['#ffffff', '#fff4d0']) }))
  const px = (dx: number, w: number) => ({ position: 'absolute' as const, left: dx * PX, top: 0, width: w * PX, height: PX })
  const mid = Math.floor(len / 2)
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: (cx - 240 - mid) * PX, top: (cy - 135) * PX }, move]}>
      <Animated.View style={[px(0, len), long]} />
      <Animated.View style={[px(mid - 1, 2), short]} />
      <Animated.View style={[px(mid, 1), peak]} />
    </Animated.View>
  )
}

/** 무리가 모이고 흩어지는 정도 (0.45 모임 ~ 1.15 흩어짐). 빛 조각과 반짝이가 같이 쓴다. */
const spreadOf = (t: number, gather: number, gph: number) => {
  'worklet'
  return 0.45 + 0.7 * (0.5 - 0.5 * Math.sin(2 * Math.PI * (t * gather + gph)))
}

/**
 * 반짝반짝: 무리 안의 + 빛이 저마다 다른 때에 3~6초마다 잠깐(0.5~1초) 피었다가 오므라든다.
 * 훑고 지나가는 순서 없이 여기저기서 따로 깜빡인다 (도감 발견 창 반짝이처럼).
 */
function Twinkle({ s, t, glow }: { s: Spot; t: SharedValue<number>; glow: SharedValue<number> }) {
  const { cx, cy, ox, oy, gather, gph, sweepAt, sph, cream } = s
  const style = useAnimatedStyle(() => {
    // 하나하나 제멋대로 반짝: 자리마다 한 바퀴에 2~4번, 서로 다른 때에 잠깐 피었다 진다.
    const times = 2 + Math.floor(sweepAt * 2.99)
    const p = (t.value * times + sph) % 1
    const u = p < 0.16 ? Math.sin((Math.PI * p) / 0.16) : 0
    const k = spreadOf(t.value, gather, gph)
    return { opacity: Math.min(1, u * 1.6), transform: [{ translateX: ox * k * PX }, { translateY: oy * k * PX }, { scale: 0.5 + 0.5 * u }] }
  })
  const core = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(glow.value, [0, 1], cream ? ['#fff6d8', '#fffbe8'] : ['#ffffff', '#fffbe8']) }))
  const arm = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(glow.value, [0, 1], cream ? ['#ffe6a6', '#fff0c0'] : ['#f0fffa', '#fff0c0']) }))
  const bar = (dx: number, dy: number, w: number, h: number) => ({ position: 'absolute' as const, left: dx * PX, top: dy * PX, width: w * PX, height: h * PX })
  return (
    <Animated.View pointerEvents="none" style={[bar(cx - 240 - 2, cy - 135 - 2, 5, 5), style]}>
      <Animated.View style={[bar(0, 2, 5, 1), arm]} />
      <Animated.View style={[bar(2, 0, 1, 5), arm]} />
      <Animated.View style={[bar(1, 2, 3, 1), core]} />
      <Animated.View style={[bar(2, 1, 1, 3), core]} />
    </Animated.View>
  )
}

/** 무리마다 반짝이 수: 햇빛이 몰리는 몇 군데만 많고 나머지는 적게 (불규칙하게). CLUSTERS 순서. */
const TWINKLE_N = [24, 5, 4, 19, 8, 3]
/** 무리마다 반짝이 자리 (빛 조각과 어긋나게 돌리고, 자리마다 조금씩 흐트러뜨린다). */
const TWINKLES: Spot[] = CLUSTERS.flatMap(([cx, cy, rx, ry], c) =>
  Array.from({ length: TWINKLE_N[c] }, (_, j) => {
    const n = TWINKLE_N[c]
    const jit = Math.sin(j * 12.9898 + c * 78.233) * 43758.5453
    const r = Math.min(1, Math.sqrt((j + 0.5) / n) * (0.8 + 0.4 * (jit - Math.floor(jit))))
    const th = j * 2.39996 + 1.3 + (jit - Math.floor(jit)) * 0.9
    const ox = r * rx * Math.cos(th)
    return { cx, cy, ox, oy: r * ry * Math.sin(th), band: false, i: j, gather: 1 + (c % 2), gph: (c * 0.29) % 1, sweepAt: (jit - Math.floor(jit)), sph: (j * 0.618 + c * 0.37 + (jit - Math.floor(jit)) * 0.5) % 1, cream: (j * 7 + c * 3) % 5 === 0 }
  }),
)

/** 무리 안 자리: 해바라기 씨처럼 고르게 퍼진 자리를 무리 크기에 맞춘다. 무리마다 모이는 박자가 다르다. */
const SPOTS: Spot[] = [
  ...CLUSTERS.flatMap(([cx, cy, rx, ry, n], c) =>
    Array.from({ length: n }, (_, j) => {
      const r = Math.sqrt((j + 0.5) / n)
      const th = j * 2.39996
      const ox = r * rx * Math.cos(th)
      return { cx, cy, ox, oy: r * ry * Math.sin(th), band: c < 2 || c === 3, i: c * 11 + j, gather: 1 + (c % 2), gph: (c * 0.29) % 1, sweepAt: (ox / rx + 1) / 2, sph: (c * 0.37) % 1 }
    }),
  ),
  ...STRAYS.map(([cx, cy], k) => ({ cx, cy, ox: 0, oy: 0, band: false, i: 90 + k, gather: 1, gph: k * 0.2, sweepAt: 0.5, sph: (k * 0.43 + 0.1) % 1 })),
]

/** 어장 섬 그림 바로 위에 깐다 (cx, cy = 섬 그림 가운데). */
export function PondLight({ cx, cy }: { cx: number; cy: number }) {
  const glow = useDuskGlow()
  const reduce = useReducedMotion()
  const t = useLoop(LOOP, !reduce)
  // 노을빛을 머금은 물: 물 가림판을 복숭앗빛으로 살짝 덮고, 해가 거의 지면 분홍을 조금 더한다 (에메랄드는 남게).
  const warm = useAnimatedStyle(() => ({ opacity: glow.value * 0.18 }))
  const rose = useAnimatedStyle(() => ({ opacity: Math.max(0, glow.value - 0.6) * 0.2 }))
  const img = { position: 'absolute' as const, left: -240 * PX, top: -135 * PX, width: 480 * PX, height: 270 * PX }
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { left: cx, top: cy }]}>
      <Animated.View style={[StyleSheet.absoluteFill, warm]}>
        <Image source={pondWater} tintColor="#f4a070" contentFit="fill" style={img} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, rose]}>
        <Image source={pondWater} tintColor="#ff8aa8" contentFit="fill" style={img} />
      </Animated.View>
      {!reduce && SPOTS.map((sp, i) => <Glitter key={i} s={sp} t={t} glow={glow} />)}
      {!reduce && TWINKLES.map((sp, i) => <Twinkle key={`tw${i}`} s={sp} t={t} glow={glow} />)}
    </View>
  )
}
