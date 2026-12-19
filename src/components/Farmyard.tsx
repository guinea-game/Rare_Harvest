import { useEffect } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Image } from 'expo-image'
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { farmBackdrop, farmerWalk, rainSheet } from '../assets'
import { PX, snap } from '../theme'
import { Icon } from './Sprite'

/** 배경 원본 480×270px. 밭 한가운데가 (240, 135) 에 오도록 그려져 있다. */
const BG_W = 480 * PX
export const BG_H = 270 * PX
/** 배경 맨 윗줄 색. */
const SKY_TOP = '#4ba3ea'
/** 집 앞 오솔길의 발 높이 (밭 한가운데에서 위로). */
const PATH_UP = 45 * PX
/** 오솔길을 오가는 폭 (한가운데 기준 좌우). */
const WALK_SPAN = 158
const WALK_MS = 22000
const FARMER_W = 16 * PX
const FARMER_H = 22 * PX
const FARMER_FRAMES = 6

function useLoop(ms: number, enabled: boolean) {
  const v = useSharedValue(0)
  useEffect(() => {
    if (!enabled) return
    v.value = withRepeat(withTiming(1, { duration: ms, easing: Easing.linear }), -1, false)
    return () => cancelAnimation(v)
  }, [v, ms, enabled])
  return v
}

/** 탭하면 폴짝 뛰면서 머리 위로 하트가 떠오르는 반응. */
function useReaction() {
  const jump = useSharedValue(0)
  const pop = useSharedValue(0)
  const poke = () => {
    jump.value = withSequence(withTiming(1, { duration: 120, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 160, easing: Easing.in(Easing.quad) }))
    pop.value = 0
    pop.value = withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) })
  }
  return { jump, pop, poke }
}

function Heart({ pop }: { pop: SharedValue<number> }) {
  const a = useAnimatedStyle(() => ({
    opacity: pop.value > 0 && pop.value < 0.95 ? 1 : 0,
    transform: [{ translateY: -snap(pop.value * 22) }],
  }))
  return (
    <Animated.View style={[{ position: 'absolute', left: (FARMER_W - 24) / 2, top: -16 }, a]} pointerEvents="none">
      <Icon name="heart" size={24} />
    </Animated.View>
  )
}

function Walker({ cx, pathY }: { cx: number; pathY: number }) {
  const reduce = useReducedMotion()
  const walk = useLoop(WALK_MS, !reduce)
  const { jump, pop, poke } = useReaction()

  // 오른쪽으로 걷기 → 멈춰서 일하기 → 왼쪽으로 걷기 → 멈춰서 일하기.
  const move = useAnimatedStyle(() => ({
    transform: [
      { translateX: snap(interpolate(walk.value, [0, 0.42, 0.5, 0.92, 1], [-WALK_SPAN, WALK_SPAN, WALK_SPAN, -WALK_SPAN, -WALK_SPAN])) },
      { translateY: -snap(jump.value * 10) },
    ],
  }))
  const face = useAnimatedStyle(() => ({ transform: [{ scaleX: walk.value >= 0.5 ? -1 : 1 }] }))
  const frame = useAnimatedStyle(() => {
    const t = walk.value
    const working = (t > 0.42 && t < 0.5) || t > 0.92
    const tick = Math.floor((t * WALK_MS) / (working ? 280 : 150))
    const f = t === 0 ? 0 : working ? 4 + (tick % 2) : tick % 4
    return { transform: [{ translateX: -f * FARMER_W }] }
  })

  return (
    <Animated.View style={[{ position: 'absolute', left: snap(cx - FARMER_W / 2), top: pathY - FARMER_H, width: FARMER_W, height: FARMER_H }, move]}>
      <Pressable onPress={poke} hitSlop={14} accessibilityLabel="농부" style={StyleSheet.absoluteFill}>
        <View style={styles.shadow} />
        <Animated.View style={[{ width: FARMER_W, height: FARMER_H, overflow: 'hidden' }, face]}>
          <Animated.View style={[{ width: FARMER_W * FARMER_FRAMES, height: FARMER_H }, frame]}>
            <Image source={farmerWalk} contentFit="fill" style={{ width: '100%', height: '100%' }} />
          </Animated.View>
        </Animated.View>
      </Pressable>
      <Heart pop={pop} />
    </Animated.View>
  )
}

/** 위아래로 이어지는 비 두 장을 한 장 높이만큼 내린다. */
function Rain({ left, height }: { left: number; height: number }) {
  const reduce = useReducedMotion()
  const fall = useLoop(900, !reduce)
  const a = useAnimatedStyle(() => {
    const y = snap(fall.value * BG_H)
    return { transform: [{ translateX: -snap(y / 4) }, { translateY: y - BG_H }] }
  })
  const copies = Math.ceil(height / BG_H) + 1
  return (
    <Animated.View style={[{ position: 'absolute', top: 0, left }, a]} pointerEvents="none">
      {Array.from({ length: copies }, (_, i) => (
        <View key={i} style={{ flexDirection: 'row', marginLeft: -i * (BG_H / 4) }}>
          <Image source={rainSheet} contentFit="fill" style={{ width: BG_W, height: BG_H }} />
          <Image source={rainSheet} contentFit="fill" style={{ width: BG_W, height: BG_H }} />
        </View>
      ))}
    </Animated.View>
  )
}

/** (cx, cy): 밭 한가운데. 배경은 여기에 맞춰 놓이고 남는 가장자리는 잘린다. */
export default function Farmyard({ rain, w, h, cx, cy }: { rain: boolean; w: number; h: number; cx: number; cy: number }) {
  // 배경보다 넓은 화면에서는 정수배로 키운다.
  const k = Math.ceil(Math.max(1, w / BG_W) - 0.001)
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden', backgroundColor: SKY_TOP }]} pointerEvents="box-none">
      <Image
        source={farmBackdrop}
        contentFit="fill"
        style={{ position: 'absolute', left: cx - (BG_W * k) / 2, top: cy - (BG_H * k) / 2, width: BG_W * k, height: BG_H * k }}
        pointerEvents="none"
      />
      {k === 1 && <Walker cx={cx} pathY={cy - PATH_UP} />}
      {rain && (
        <>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(48,62,104,0.28)' }]} pointerEvents="none" />
          <Rain left={cx - BG_W / 2} height={h} />
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  shadow: { position: 'absolute', left: 4, right: 4, bottom: -2, height: 4, backgroundColor: 'rgba(74,42,44,0.3)' },
})
