import { useEffect } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Image } from 'expo-image'
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'
import { effects, type EffectName } from '../assets'
import { PX } from '../theme'

/** 가로 띠를 한 프레임씩 넘긴다. w · h 는 한 프레임의 원본 px. */
export function PixelStrip({ source, frames, fps, w, h, loop, tint, style }: {
  source: number
  frames: number
  fps: number
  w: number
  h: number
  loop?: boolean
  tint?: string
  style?: StyleProp<ViewStyle>
}) {
  const reduce = useReducedMotion()
  const t = useSharedValue(0)
  useEffect(() => {
    if (reduce) return
    t.value = 0
    const run = withTiming(1, { duration: (frames / fps) * 1000, easing: Easing.linear })
    t.value = loop ? withRepeat(run, -1, false) : run
    return () => cancelAnimation(t)
  }, [t, reduce, frames, fps, loop])
  const width = w * PX
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: -Math.min(frames - 1, Math.floor(t.value * frames)) * width }] }))
  // 움직임 줄이기: 한 번짜리 효과는 아예 그리지 않고, 반복은 첫 프레임에 멈춘다.
  if (reduce && !loop) return null
  return (
    <View pointerEvents="none" style={[{ width, height: h * PX, overflow: 'hidden' }, style]}>
      <Animated.View style={[{ width: width * frames, height: h * PX }, slide]}>
        <Image source={source} contentFit="fill" tintColor={tint} style={{ width: '100%', height: '100%' }} />
      </Animated.View>
    </View>
  )
}

/** 밭 칸 위에서 한 번 터지는 효과. (x, y) 는 효과의 기준점(땅)이 놓일 자리. */
export function Effect({ name, x, y }: { name: EffectName; x: number; y: number }) {
  const { ox, oy, ...strip } = effects[name]
  return <PixelStrip {...strip} style={{ position: 'absolute', left: x - ox * PX, top: y - oy * PX }} />
}
