// 노을: 기력을 쓸수록 해가 기운다. 하늘은 Backdrop 이 물들이고 (DuskSky), 섬에는 은은한 볕만 비친다 (IslandGlow).

import { useEffect, useSyncExternalStore } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'

let dusk = 0
const duskListeners = new Set<() => void>()
/** 0 아침 ~ 1 해 질 녘. 게임 화면이 기력으로 정한다. */
export function setDusk(v: number) {
  if (Math.abs(v - dusk) < 0.01) return
  dusk = v
  duskListeners.forEach((l) => l())
}
const subscribeDusk = (l: () => void) => {
  duskListeners.add(l)
  return () => duskListeners.delete(l)
}
const getDusk = () => dusk
/** 지금 노을 정도 (0 아침 ~ 1 해 질 녘). */
export const useDusk = () => useSyncExternalStore(subscribeDusk, getDusk, getDusk)
/** 기력의 반을 쓰고 나서부터 노을이 들기 시작해, 다 쓰면 해 질 녘이 된다. */
const glowOf = (d: number) => Math.max(0, Math.min(1, (d - 0.45) / 0.55))

/** 하늘이 위는 보랏빛, 지평선 쪽은 주황으로 천천히 물든다. 하늘 그림 바로 위 (섬보다 뒤) 에 깐다. */
/**
 * 하늘이 위는 보랏빛, 지평선 쪽은 주황으로 천천히 물든다. 하늘 그림 바로 위 (섬보다 뒤) 에 깐다.
 * top ~ from: 한 색 (보라), from ~ horizon: 보라 → 분홍 → 주황, horizon ~ bottom: 주황이 서서히 옅어진다 (끊긴 경계가 없게).
 */
export function DuskSky({ top, from, horizon, bottom }: { top: number; from: number; horizon: number; bottom: number }) {
  const d = useSyncExternalStore(subscribeDusk, getDusk, getDusk)
  const reduce = useReducedMotion()
  const a = useSharedValue(glowOf(d))
  useEffect(() => {
    a.value = withTiming(glowOf(d), { duration: reduce ? 0 : 2400, easing: Easing.inOut(Easing.quad) })
  }, [d, a, reduce])
  const fade = useAnimatedStyle(() => ({ opacity: a.value }))
  const TOP = [110, 70, 150], MID = [240, 110, 120], LOW = [255, 160, 90]
  const mixc = (p: number) => {
    const [c0, c1, t] = p < 0.5 ? [TOP, MID, p / 0.5] : [MID, LOW, (p - 0.5) / 0.5]
    return `rgb(${c0.map((v, i) => Math.round(v + (c1[i] - v) * t)).join(',')})`
  }
  const K = 0.55
  const n = 24
  const fadeN = 16
  const grad = horizon - from
  const tail = bottom - horizon
  // 겹친 반투명 띠가 진한 줄로 보이지 않게:
  // · 물드는 부분은 불투명 띠를 1px 씩 겹쳐 깔고, 투명도(K)는 묶음 전체에 한 번만 준다.
  // · 지평선 아래로 옅어지는 부분은 지평선에서 각 경계까지 내려오는 막을 포개서, 아래로 갈수록 덜 겹치게 한다 (경계마다 막 끝이 하나뿐).
  const want = (j: number) => K * (1 - (j + 1) / (fadeN + 1)) // 옅어지는 부분 j 번째 칸의 목표 진하기
  const veil = Array.from({ length: fadeN }, (_, j) => (j === fadeN - 1 ? want(j) : 1 - (1 - want(j)) / (1 - want(j + 1))))
  const h0 = horizon - top
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: -2000, right: -2000, top, height: bottom - top }, fade]}>
      <View needsOffscreenAlphaCompositing style={{ position: 'absolute', left: 0, right: 0, top: 0, height: h0, opacity: K }}>
        <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: from - top + 1, backgroundColor: mixc(0) }} />
        {Array.from({ length: n }, (_, i) => {
          const y0 = from - top + (i * grad) / n
          const y1 = i === n - 1 ? h0 : from - top + ((i + 1) * grad) / n + 1
          return <View key={i} style={{ position: 'absolute', left: 0, right: 0, top: y0, height: y1 - y0, backgroundColor: mixc(i / (n - 1)) }} />
        })}
      </View>
      {veil.map((op, j) => (
        <View key={`f${j}`} style={{ position: 'absolute', left: 0, right: 0, top: h0, height: ((j + 1) * tail) / fadeN, backgroundColor: mixc(1), opacity: op }} />
      ))}
    </Animated.View>
  )
}

/** 노을빛의 세기 (0 낮 ~ 1 해 질 녘), 2.4초에 걸쳐 바뀐다. 물빛처럼 노을을 따라 물드는 것에 쓴다. */
export function useDuskGlow() {
  const d = useSyncExternalStore(subscribeDusk, getDusk, getDusk)
  const reduce = useReducedMotion()
  const a = useSharedValue(glowOf(d))
  useEffect(() => {
    a.value = withTiming(glowOf(d), { duration: reduce ? 0 : 2400, easing: Easing.inOut(Easing.quad) })
  }, [d, a, reduce])
  return a
}

/** 섬에 비치는 노을빛: 아주 옅은 주황 막 하나 (하늘이 먼저 물들고, 섬은 살짝만). */
export function IslandGlow() {
  const d = useSyncExternalStore(subscribeDusk, getDusk, getDusk)
  const reduce = useReducedMotion()
  const a = useSharedValue(glowOf(d))
  useEffect(() => {
    a.value = withTiming(glowOf(d), { duration: reduce ? 0 : 2400, easing: Easing.inOut(Easing.quad) })
  }, [d, a, reduce])
  const fade = useAnimatedStyle(() => ({ opacity: a.value * 0.14 }))
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#ff8a40' }, fade]} />
}

