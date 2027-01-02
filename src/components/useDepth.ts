import { useState } from 'react'
import { runOnJS, useAnimatedReaction, type SharedValue } from 'react-native-reanimated'

/**
 * 발 높이 (y) 로 앞뒤 순서 (zIndex) 를 정한다. 매 프레임 zIndex 를 바꾸면 화면 배치를 통째로 다시 계산해서 끊기므로,
 * step px 칸을 넘을 때만 한 번씩 바꾼다. init: 처음 값 (그림 px).
 */
export function useDepth(y: Readonly<SharedValue<number>>, init = 135, step = 4) {
  const [z, setZ] = useState(Math.round(init / step) * step)
  useAnimatedReaction(
    () => Math.round(y.value / step) * step,
    (v, prev) => {
      if (v !== prev) runOnJS(setZ)(v)
    },
  )
  return z
}
