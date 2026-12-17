import { useEffect, type ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'

/** CSS `.anim-pop`: fade + rise + scale-in over 350ms. */
export default function PopIn({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduce = useReducedMotion()
  const p = useSharedValue(reduce ? 1 : 0)
  useEffect(() => {
    p.value = withTiming(1, { duration: 350, easing: Easing.out(Easing.quad) })
  }, [p])
  const a = useAnimatedStyle(() => ({
    opacity: p.value,
    transform: [{ translateY: (1 - p.value) * 12 }, { scale: 0.96 + p.value * 0.04 }],
  }))
  return <Animated.View style={[style, a]}>{children}</Animated.View>
}
