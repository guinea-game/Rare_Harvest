// 어장 연못: 물 위에 가끔 반짝이는 윤슬, 노을이 들면 하늘빛을 머금어 물빛이 따뜻해진다.

import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'
import Animated, { interpolateColor, useAnimatedStyle, useReducedMotion, type SharedValue } from 'react-native-reanimated'
import { pondWater } from '../assets'
import { PX } from '../theme'
import { useDuskGlow } from './Dusk'
import { useLoop } from './useLoop'

/** 윤슬 자리 (섬 그림 기준 물 위, 부두 · 배 · 통발은 피했다). */
const SHIMMER: [number, number][] = [
  [130, 146], [143, 162], [152, 139], [178, 170], [184, 151], [185, 129], [215, 132], [218, 166], [226, 146],
  [236, 180], [264, 184], [280, 126], [300, 150], [310, 164], [316, 129], [333, 144], [343, 167], [362, 150],
]

/** 한 번 반짝이는 동안 (한 바퀴 중 앞 FLASH 만큼): 점 → 십자 → 가로로 길게 → 십자 → 점. */
const FLASH = 0.14

function Shimmer({ x, y, ms, phase, glow }: { x: number; y: number; ms: number; phase: number; glow: SharedValue<number> }) {
  const t = useLoop(ms, true)
  const stage = (lo: number, hi: number) => {
    'worklet'
    const p = (((t.value + phase) % 1) / FLASH)
    return p >= lo && p < hi ? 1 : 0
  }
  const core = useAnimatedStyle(() => ({ opacity: stage(0, 1), backgroundColor: interpolateColor(glow.value, [0, 1], ['#ffffff', '#fff2c2']) }))
  const arms = useAnimatedStyle(() => ({ opacity: stage(0.2, 0.8), backgroundColor: interpolateColor(glow.value, [0, 1], ['#c4f7ec', '#ffc77e']) }))
  const streak = useAnimatedStyle(() => ({ opacity: stage(0.35, 0.65), backgroundColor: interpolateColor(glow.value, [0, 1], ['#e6fff9', '#ffe0a0']) }))
  // 반짝이는 동안 물결을 타고 옆으로 흘러간다 (한 px 씩 끊어서). 흐르는 쪽은 자리마다 다르다.
  const drift = useAnimatedStyle(() => {
    const turn = Math.floor(t.value + phase)
    const p = Math.min(1, ((t.value + phase) % 1) / FLASH)
    const dir = turn % 2 === 0 ? 1 : -1
    return { transform: [{ translateX: Math.round((p - 0.5) * 4 * dir) * PX }, { translateY: Math.round(Math.sin(p * Math.PI) * -0.6) * PX }] }
  })
  const px = (dx: number, dy: number, w: number, h: number) => ({ position: 'absolute' as const, left: dx * PX, top: dy * PX, width: w * PX, height: h * PX })
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: (x - 240) * PX, top: (y - 135) * PX }, drift]}>
      <Animated.View style={[px(-3, 0, 7, 1), streak]} />
      <Animated.View style={[px(-1, 0, 3, 1), arms]} />
      <Animated.View style={[px(0, -1, 1, 3), arms]} />
      <Animated.View style={[px(0, 0, 1, 1), core]} />
    </Animated.View>
  )
}

/** 어장 섬 그림 바로 위에 깐다 (cx, cy = 섬 그림 가운데). */
export function PondLight({ cx, cy }: { cx: number; cy: number }) {
  const glow = useDuskGlow()
  const reduce = useReducedMotion()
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
      {!reduce && SHIMMER.map(([x, y], i) => <Shimmer key={i} x={x} y={y} ms={3100 + ((i * 1733) % 4200)} phase={(i * 0.37) % 1} glow={glow} />)}
    </View>
  )
}
