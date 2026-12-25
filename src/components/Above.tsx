// 말풍선처럼 늘 맨 위에 보여야 하는 것을 섬의 맨 위 층으로 옮겨 그린다.
// 사람 · 몬스터 · 바위는 섬마다 다른 층에 있어 zIndex 만으로는 다른 층 위로 못 올라간다.

import { createContext, useContext, useEffect, useId, useState, type ComponentProps, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'

type Put = (key: string, node: ReactNode | null) => void
const PutCtx = createContext<Put | null>(null)
const NodesCtx = createContext<[string, ReactNode][]>([])

/** 맨 위 층에 그릴 것들을 모아 둔다. 그리는 쪽(Above)은 Put 만 읽어서, 층이 바뀌어도 다시 그려지지 않는다. */
export function AboveProvider({ children }: { children: ReactNode }) {
  const [nodes, setNodes] = useState<[string, ReactNode][]>([])
  const [put] = useState<Put>(() => (key: string, node: ReactNode | null) =>
    setNodes((prev) => {
      const i = prev.findIndex(([k]) => k === key)
      if (node == null) return i < 0 ? prev : prev.filter(([k]) => k !== key)
      // 이미 있으면 제자리에서 바꾼다 (말풍선끼리 앞뒤가 뒤바뀌지 않게).
      return i < 0 ? [...prev, [key, node]] : prev.map((e, j) => (j === i ? [key, node] : e))
    }),
  )
  return (
    <PutCtx.Provider value={put}>
      <NodesCtx.Provider value={nodes}>{children}</NodesCtx.Provider>
    </PutCtx.Provider>
  )
}

/** 섬 그림과 같은 좌표 공간의 맨 끝(=맨 위)에 둔다. */
export function AboveHost() {
  const nodes = useContext(NodesCtx)
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {nodes.map(([k, n]) => (
        <View key={k} style={StyleSheet.absoluteFill} pointerEvents="none">
          {n}
        </View>
      ))}
    </View>
  )
}

/** children 을 맨 위 층에 그린다. style 은 그 사람과 같은 자리 · 크기 (움직이면 같은 animated style). */
export function Above({ style, children }: { style: ComponentProps<typeof Animated.View>['style']; children: ReactNode }) {
  const put = useContext(PutCtx)
  const key = useId()
  const show = Boolean(children)
  useEffect(() => {
    if (!put) return
    put(key, show ? (
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0 }, style]}>
        {children}
      </Animated.View>
    ) : null)
  }, [put, key, show, style, children])
  useEffect(() => () => put?.(key, null), [put, key])
  // Provider 밖(미리보기 등)에서는 그냥 제자리에 그린다.
  return put ? null : <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0 }, style]}>{children}</Animated.View>
}
