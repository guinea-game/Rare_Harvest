import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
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
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { skyfarm } from '../assets'
import Sprite from './Sprite'

const WALK_MS = 11000

// CSS @keyframes cross-yard — translate (in % of the walker box) at each keyframe stop.
const STOPS = [0, 0.06, 0.225, 0.39, 0.45, 0.5, 0.56, 0.725, 0.89, 0.95, 1]
const XS = [0, 5, 50, 95, 100, 100, 95, 50, 5, 0, 0]
const YS = [-24, -2, -4, 0, -21, -21, 0, -4, -2, -24, -24]

function useLoop(ms: number, reverse: boolean, enabled: boolean, ease = Easing.linear) {
  const v = useSharedValue(0)
  useEffect(() => {
    if (!enabled) return
    v.value = withRepeat(withTiming(1, { duration: ms, easing: ease }), -1, reverse)
    return () => cancelAnimation(v)
  }, [v, ms, reverse, enabled, ease])
  return v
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
  const waddle = useAnimatedStyle(() => ({ transform: [{ rotate: `${interpolate(sway.value, [0, 1], [-4, 4])}deg` }] }))

  return (
    <View style={{ position: 'absolute', left: w * 0.47, bottom: h * 0.7, width: boxW, height: boxH }}>
      <Animated.View style={[{ width: farmerW, height: boxH, marginLeft: -farmerW / 2 }, move]}>
        <Animated.View style={[{ flex: 1, transformOrigin: 'bottom' }, waddle]}>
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
      </Animated.View>
    </View>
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
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none">
      <Image source={skyfarm} contentFit="fill" style={StyleSheet.absoluteFill} />
      <Walker w={w} h={h} />
      {rain && (
        <>
          {/* brightness(.9) saturate(.75) */}
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(60,70,90,0.18)' }]} />
          <Rain h={h} />
        </>
      )}
    </View>
  )
}
