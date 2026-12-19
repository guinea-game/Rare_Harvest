import { useRef } from 'react'
import type { GestureResponderEvent } from 'react-native'
import { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { BG_H, snap } from './theme'

/** 섬을 끌 수 있는 최대 거리. 위아래는 배경 그림이 남는 만큼만 움직인다 (양옆은 Backdrop 이 채운다). */
export const MAX_PAN = 40
/** 버튼(밭 칸 · 동물 · 나무)을 누른 채 이만큼 움직이면 누르기 대신 섬을 끈다. */
const SLOP = 8

/** 섬을 잡고 상하좌우로 조금 움직인다. 버튼에 가린 곳을 보려는 것이라 손을 떼도 그 자리에 머문다. */
export function usePan({ h, cy, scale }: { h: number; cy: number; scale: number }) {
  const x = useSharedValue(0)
  const y = useSharedValue(0)
  /** 지금 옮겨진 거리 (설계 단위). */
  const offset = useRef({ x: 0, y: 0 })
  const down = useRef({ x: 0, y: 0 })
  const grab = useRef({ x: 0, y: 0 })

  const room = (v: number) => Math.max(0, Math.min(MAX_PAN, Math.floor(v / 2) * 2))
  const max = { x: MAX_PAN, up: room(BG_H / 2 + cy - h), down: room(BG_H / 2 - cy) }

  const point = (e: GestureResponderEvent) => ({ x: e.nativeEvent.pageX / scale, y: e.nativeEvent.pageY / scale })
  const handlers = {
    onStartShouldSetResponderCapture: (e: GestureResponderEvent) => {
      down.current = point(e)
      return false
    },
    onStartShouldSetResponder: () => true,
    onMoveShouldSetResponder: (e: GestureResponderEvent) => {
      const p = point(e)
      return Math.hypot(p.x - down.current.x, p.y - down.current.y) > SLOP
    },
    onResponderGrant: (e: GestureResponderEvent) => {
      const p = point(e)
      grab.current = { x: p.x - offset.current.x, y: p.y - offset.current.y }
    },
    onResponderMove: (e: GestureResponderEvent) => {
      const p = point(e)
      offset.current = {
        x: snap(Math.max(-max.x, Math.min(max.x, p.x - grab.current.x))),
        y: snap(Math.max(-max.up, Math.min(max.down, p.y - grab.current.y))),
      }
      x.value = offset.current.x
      y.value = offset.current.y
    },
  }
  /** 제자리로. ms 가 0 이면 바로 옮긴다. */
  const reset = (ms: number) => {
    offset.current = { x: 0, y: 0 }
    const t = { duration: ms, easing: Easing.out(Easing.cubic) }
    x.value = withTiming(0, t)
    y.value = withTiming(0, t)
  }
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: snap(x.value) }, { translateY: snap(y.value) }] }))
  return { style, handlers, offset, reset }
}
