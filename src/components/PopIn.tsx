import { useEffect, type ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { snap } from '../theme'

/** 아래에서 px 단위로 튀어 오른다. 크기를 바꾸면 px 가 뭉개지므로 위치만 움직인다. */
export default function PopIn({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduce = useReducedMotion()
  const p = useSharedValue(reduce ? 1 : 0)
  useEffect(() => {
    p.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.quad) })
  }, [p])
  const a = useAnimatedStyle(() => ({
    opacity: p.value > 0 ? 1 : 0,
    transform: [{ translateY: snap((1 - p.value) * 24) }],
  }))
  return <Animated.View style={[style, a]}>{children}</Animated.View>
}
