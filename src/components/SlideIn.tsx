import { useEffect, type ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { snap } from '../theme'

/** 섬을 옮길 때 화면이 옆에서 미끄러져 들어온다. skip: 움직임 없이 바로 보인다. */
export default function SlideIn({ from, skip, children }: { from: number; skip?: boolean; children: ReactNode }) {
  const still = useReducedMotion() || skip
  const x = useSharedValue(still ? 0 : from)
  useEffect(() => {
    x.value = withTiming(0, { duration: 420, easing: Easing.out(Easing.cubic) })
  }, [x])
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: snap(x.value) }] }))
  return (
    <Animated.View style={[StyleSheet.absoluteFill, a]} pointerEvents="box-none">
      {children}
    </Animated.View>
  )
}
