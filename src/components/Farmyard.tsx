import { useEffect } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Image } from 'expo-image'
import Svg, { G, Path, Rect } from 'react-native-svg'
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { colors } from '../theme'
import { skyfarm } from '../assets'
import Sprite from './Sprite'

const WALK_MS = 11000

// CSS @keyframes cross-yard — translate (in % of the walker box) at each keyframe stop.
const STOPS = [0, 0.06, 0.225, 0.39, 0.45, 0.5, 0.56, 0.725, 0.89, 0.95, 1]
const XS = [0, 5, 50, 95, 100, 100, 95, 50, 5, 0, 0]
const YS = [-24, -2, -4, 0, -21, -21, 0, -4, -2, -24, -24]
// 0.45~0.5 구간은 제자리라 여기서 짐을 내려놓고 허리를 굽히는 동작을 끼워 넣는다.
const BEND_FROM = 0.44
const BEND_TO = 0.57

function useLoop(ms: number, reverse: boolean, enabled: boolean, ease = Easing.linear) {
  const v = useSharedValue(0)
  useEffect(() => {
    if (!enabled) return
    v.value = withRepeat(withTiming(1, { duration: ms, easing: ease }), -1, reverse)
    return () => cancelAnimation(v)
  }, [v, ms, reverse, enabled, ease])
  return v
}

/** 탭하면 살짝 통통 튀면서 머리 위로 하트가 떠오르는 반응. */
function useReaction() {
  const bump = useSharedValue(0)
  const pop = useSharedValue(0)
  const poke = () => {
    bump.value = withSequence(withTiming(1, { duration: 80 }), withSpring(0, { damping: 6, stiffness: 160 }))
    pop.value = 0
    pop.value = withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) })
  }
  return { bump, pop, poke }
}

function Heart({ pop, size }: { pop: SharedValue<number>; size: number }) {
  const a = useAnimatedStyle(() => ({
    opacity: interpolate(pop.value, [0, 0.12, 0.8, 1], [0, 1, 1, 0]),
    transform: [
      { translateY: -interpolate(pop.value, [0, 1], [0, size * 1.1]) },
      { scale: interpolate(pop.value, [0, 0.25, 1], [0.3, 1, 0.85]) },
    ],
  }))
  return (
    <Animated.View style={[{ position: 'absolute', left: '50%', top: 0, width: size, height: size, marginLeft: -size / 2 }, a]} pointerEvents="none">
      <Svg viewBox="0 0 32 29" width="100%" height="100%">
        <Path
          d="M16 28C16 28 2 18.5 2 9.5C2 4.8 5.8 1 10.5 1C13 1 15 2.2 16 4.1C17 2.2 19 1 21.5 1C26.2 1 30 4.8 30 9.5C30 18.5 16 28 16 28Z"
          fill="#ff8da1"
          stroke={colors.ink}
          strokeWidth={2}
        />
      </Svg>
    </Animated.View>
  )
}

function Boot({ step, x, lift, delayed }: { step: SharedValue<number>; x: number; lift: number; delayed?: boolean }) {
  // CSS `.boot { translateY(-7px) }` in the 80×100 viewBox → 7% of the walker height.
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: -lift * (delayed ? 1 - step.value : step.value) }] }))
  return (
    <Animated.View style={[{ position: 'absolute', left: `${(x / 80) * 100}%`, top: '78%', width: '17.5%', height: '17%' }, a]}>
      <Svg viewBox="0 0 14 17" width="100%" height="100%">
        <Rect x={1.75} y={1.75} width={10.5} height={13.5} rx={5} fill="#b4744e" stroke="#754e41" strokeWidth={3.5} />
      </Svg>
    </Animated.View>
  )
}

function Walker({ w, h }: { w: number; h: number }) {
  const reduce = useReducedMotion()
  const walk = useLoop(WALK_MS, false, !reduce)
  const sway = useLoop(400, true, !reduce, Easing.inOut(Easing.quad))
  const { bump, pop, poke } = useReaction()

  const boxW = w * 0.12
  const boxH = Math.max(28, h * 0.09)
  const farmerW = (boxH * 4) / 5

  const move = useAnimatedStyle(() => {
    const t = walk.value
    const facing = t >= 0.48 && t < 0.98 ? -1 : 1
    return {
      transform: [
        { translateX: (interpolate(t, STOPS, XS) / 100) * boxW },
        { translateY: (interpolate(t, STOPS, YS) / 100) * boxH },
        { scaleX: facing },
      ],
    }
  })
  // 평소엔 한 발 한 발 사뿐히 튀는 걸음, 턴 지점에서는 멈춰서 허리를 숙였다 편다.
  const pose = useAnimatedStyle(() => {
    const t = walk.value
    const bending = t > BEND_FROM && t < BEND_TO
    const hop = interpolate(sway.value, [0, 0.5, 1], [0, boxH * 0.045, 0])
    const sway4 = interpolate(sway.value, [0, 1], [-4, 4])
    const bendRotate = bending ? interpolate(sway.value, [0, 0.5, 1], [10, 24, 10]) : 0
    const bendDip = bending ? interpolate(sway.value, [0, 0.5, 1], [0, boxH * 0.12, 0]) : 0
    const punch = interpolate(bump.value, [0, 1], [1, 1.22])
    return {
      transform: [
        { translateY: bending ? bendDip : -hop },
        { rotate: `${bending ? bendRotate : sway4}deg` },
        { scaleY: bending ? 1 : punch },
        { scaleX: bending ? 1 : 2 - punch },
      ],
    }
  })

  // 걸어다니는 동안 보이는 위치가 이 고정 박스보다 넓게 벗어나므로, 탭 판정은
  // 그 전체 범위를 넉넉히 덮는 투명 레이어로 따로 받고, 실제 그림은 터치를 흘려보낸다.
  return (
    <>
      <Pressable
        onPress={poke}
        hitSlop={12}
        style={{
          position: 'absolute',
          left: w * 0.47 - farmerW * 0.6,
          bottom: h * 0.7 - boxH * 0.4,
          width: boxW + farmerW * 1.2,
          height: boxH * 1.7,
        }}
      />
      <View pointerEvents="none" style={{ position: 'absolute', left: w * 0.47, bottom: h * 0.7, width: boxW, height: boxH }}>
        <Animated.View style={[{ width: farmerW, height: boxH, marginLeft: -farmerW / 2 }, move]}>
          <Animated.View style={[{ flex: 1, transformOrigin: 'bottom' }, pose]}>
            {/* shadow */}
            <View style={{ position: 'absolute', top: '87%', left: '10%', right: '10%', bottom: '-2%', borderRadius: 999, backgroundColor: 'rgba(138,89,60,0.27)' }} />
            <Boot step={sway} x={24} lift={boxH * 0.07} />
            <Boot step={sway} x={43} lift={boxH * 0.07} delayed />
            <Svg viewBox="0 0 80 100" width="100%" height="100%" style={StyleSheet.absoluteFill} stroke="#754e41" strokeWidth={3.5} strokeLinejoin="round">
              <Path fill="#fff8eb" d="M29 53C-1 62 12 89 25 71L54 72C72 90 78 59 52 53Z" />
              <Path fill="#83b8d5" d="M24 55Q15 70 23 84Q40 91 58 83L55 55Z" />
              <Path stroke="#fff2bd" d="M31 69v1m18-1v1" />
            </Svg>
            <Sprite name="farmer" style={{ position: 'absolute', left: 0, right: 0, top: '6%', width: '100%', aspectRatio: 384 / 264 }} />
          </Animated.View>
          <Heart pop={pop} size={boxH * 0.6} />
        </Animated.View>
      </View>
    </>
  )
}

const RAIN_PATH = Array.from({ length: 140 }, (_, i) => `M${(i * 53) % 800} ${((i * 37) % 390) - 120} l-4 12`).join('')

function Rain({ h }: { h: number }) {
  const reduce = useReducedMotion()
  const fall = useLoop(800, false, !reduce)
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: (interpolate(fall.value, [0, 1], [-20, 120]) / 270) * h }] }))
  return (
    <Animated.View style={[StyleSheet.absoluteFill, a]} pointerEvents="none">
      <Svg viewBox="0 0 800 270" width="100%" height="100%" preserveAspectRatio="none">
        <G stroke="#e4eef7" strokeWidth={1.5} opacity={0.65}>
          <Path d={RAIN_PATH} />
        </G>
      </Svg>
    </Animated.View>
  )
}

export default function Farmyard({ rain, w, h }: { rain: boolean; w: number; h: number }) {
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="box-none">
      <Image source={skyfarm} contentFit="fill" style={StyleSheet.absoluteFill} pointerEvents="none" />
      <Walker w={w} h={h} />
      {rain && (
        <>
          {/* brightness(.9) saturate(.75) */}
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(60,70,90,0.18)' }]} pointerEvents="none" />
          <Rain h={h} />
        </>
      )}
    </View>
  )
}
