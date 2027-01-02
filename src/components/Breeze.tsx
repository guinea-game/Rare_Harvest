// 섬 전체가 같은 바람을 탄다: 풀포기 · 작물 · 과수원 나무 끝이 한 바람에 맞춰 한 칸씩 눕고, 구름 그림자가 섬 위를 지나간다.
// 바람은 앱에 하나뿐인 시계(windClock)로 돌아서 섬마다 · 그림마다 박자가 맞는다. x 가 오른쪽일수록 조금 늦게 바람이 닿는다.

import { Image } from 'expo-image'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { Easing, makeMutable, useAnimatedStyle, useReducedMotion, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated'
import { breeze, type Island, type Scene } from '../assets'
import { PX, snap } from '../theme'
import { GRASS_SPOTS } from './grassSpots'
import { useLoop } from './useLoop'

/** 바람 한 바퀴 (센 바람 한 번 + 잠잠). */
const WIND_MS = 9000
let clock: SharedValue<number> | null = null
/** 앱 전체에 하나뿐인 바람 시계 (처음 쓸 때 돈다). */
function windClock() {
  if (!clock) {
    clock = makeMutable(0)
    clock.value = withRepeat(withTiming(1, { duration: WIND_MS, easing: Easing.linear }), -1, false)
  }
  return clock
}

/** 이 자리(섬 그림 x)가 지금 바람에 눕는지 (0 · 1). 바람이 셀 때만, 물결처럼 오른쪽으로 번진다. */
export function lean(t: number, x: number) {
  'worklet'
  const gust = Math.sin(t * Math.PI * 2)
  if (gust <= 0.25) return 0
  const s = Math.sin((t * 12 - x * 0.01) * Math.PI * 2)
  return gust * (0.6 + 0.4 * s) > 0.62 ? 1 : 0
}

/** 바람 시계 (움직임 줄이기면 멈춘 0). */
export function useWind() {
  const still = useReducedMotion()
  const fallback = useLoop(WIND_MS, false)
  return still ? fallback : windClock()
}

/**
 * 윗부분만 바람에 한 칸 눕는 그림: 같은 그림을 두 번 그려 아래는 그대로, 위(split 비율)는 옆으로 민다.
 * x: 섬 그림 기준 자리 (바람이 닿는 때).
 */
export function Sway({ x, w, h, split = 0.55, children }: { x: number; w: number; h: number; split?: number; children: ReactNode }) {
  const t = useWind()
  const top = Math.round(h * split)
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: lean(t.value, x) * PX }] }))
  return (
    <View style={{ width: w, height: h }} pointerEvents="none">
      <View style={{ position: 'absolute', left: 0, top, width: w, height: h - top, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', left: 0, top: -top, width: w, height: h }}>{children}</View>
      </View>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: w, height: top, overflow: 'hidden' }, a]}>
        <View style={{ position: 'absolute', left: 0, top: 0, width: w, height: h }}>{children}</View>
      </Animated.View>
    </View>
  )
}

const TW = 8 * PX
const TH = 7 * PX

function Tuft({ x, y, v, scene }: { x: number; y: number; v: number; scene: 'green' | 'autumn' }) {
  const t = useWind()
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: -(v * 2 + lean(t.value, x)) * TW }] }))
  return (
    <View style={{ position: 'absolute', left: snap((x - 4) * PX), top: snap((y - 7) * PX), width: TW, height: TH, overflow: 'hidden' }}>
      <Animated.View style={[{ width: TW * 4, height: TH }, a]}>
        <Image source={breeze.tuft[scene]} contentFit="fill" style={StyleSheet.absoluteFill} />
      </Animated.View>
    </View>
  )
}

/** 구름 그림자 하나: 섬 위를 왼쪽에서 오른쪽으로 천천히 지난다. */
function Shadow({ y, ms, phase, k }: { y: number; ms: number; phase: number; k: number }) {
  const t = useLoop(ms, !useReducedMotion())
  const w = 64 * PX * k
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: snap(((t.value + phase) % 1) * (LAWN.w + w)) - w } ] }))
  return (
    <Animated.View style={[{ position: 'absolute', top: y * PX }, a]}>
      <Image source={breeze.shadow} contentFit="fill" style={{ width: w, height: 22 * PX * k, opacity: 0.2 }} />
    </Animated.View>
  )
}
/** 그림자가 지나는 섬 윗면 (섬 그림 기준, 둥근 띠로 잘라 하늘에는 안 생긴다). */
const LAWN = { x: 46 * PX, y: 68 * PX, w: 388 * PX, h: 150 * PX }

/** 섬 그림(frame) 안, 앞 그림 바로 위에 깐다: 풀포기와 구름 그림자. 겨울엔 풀포기가 눈에 묻힌다. */
export function Breeze({ island, scene }: { island: Island; scene: Scene; rain?: boolean }) {
  // 한 포기마다 매 프레임 계산이 돈다: 절반만 심는다 (폰에서 끊김을 줄이려고).
  const spots = (GRASS_SPOTS[island] ?? []).filter((_, i) => i % 2 === 0)
  const season = scene === 'winter' ? null : scene === 'autumn' ? 'autumn' : 'green'
  return (
    <>
      {season && spots.map(([x, y, v], i) => <Tuft key={i} x={x} y={y} v={v} scene={season} />)}
    </>
  )
}

/** 구름 그림자: 섬 위 모든 것(밭 · 사람 포함) 위로 지나간다. 섬 그림(frame) 자리에 깐다. 비 오는 날은 하늘이 흐려 없다. */
export function CloudShadows({ frame, rain }: { frame: { left: number; top: number; width: number; height: number }; rain?: boolean }) {
  if (rain) return null
  return (
    <View style={[frame, { position: 'absolute' }]} pointerEvents="none">
      <View style={[styles.lawn, { left: LAWN.x, top: LAWN.y, width: LAWN.w, height: LAWN.h, borderRadius: LAWN.h / 2 }]}>
        <Shadow y={4} ms={84000} phase={0.3} k={1.6} />
        <Shadow y={58} ms={113000} phase={0.75} k={1.2} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  lawn: { position: 'absolute', overflow: 'hidden' },
})
