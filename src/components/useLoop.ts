import { useEffect } from 'react'
import { Easing, cancelAnimation, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'

/** 0 → 1 을 ms 마다 되풀이하는 시계. */
export function useLoop(ms: number, enabled: boolean) {
  const v = useSharedValue(0)
  useEffect(() => {
    if (!enabled) return
    v.value = withRepeat(withTiming(1, { duration: ms, easing: Easing.linear }), -1, false)
    return () => cancelAnimation(v)
  }, [v, ms, enabled])
  return v
}
