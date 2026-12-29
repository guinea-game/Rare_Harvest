// 말풍선처럼 늘 맨 위에 보여야 하는 것을 섬의 맨 위 층으로 옮겨 그린다.
// 사람 · 몬스터 · 바위는 섬마다 다른 층에 있어 zIndex 만으로는 다른 층 위로 못 올라간다.

import { Fragment, createContext, useContext, useEffect, useId, useState, type ComponentProps, type ReactNode } from 'react'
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

/* ---------- 월드 층: 발 위치로 앞뒤를 정하는 한 층 ---------- */
// zIndex 는 같은 부모 안의 형제끼리만 비교된다. 사람 · 몬스터 · 풀밭 생물처럼 다른 층에서 만든 것도
// 섬의 창고 · 나무 · 바위와 같은 부모에 모아야 '발 (밑동) y 가 아래일수록 앞' 이 지켜진다.
// 섬마다 그 섬 물체들과 같은 부모 안에 <WorldHost /> 를 하나 두고, 움직이는 것은 <InWorld> 로 보낸다.
// 각자 zIndex = 발 y (섬 그림 기준) 를 스스로 준다. 말풍선은 이보다 위인 AboveHost 에 그린다.

type WorldApi = { put: Put; host: (on: boolean) => void }
const WorldCtx = createContext<WorldApi | null>(null)
const WorldNodesCtx = createContext<[string, ReactNode][]>([])
/** 월드 층이 몇 개 떠 있는지 (그림이 바뀔 때마다 보내는 쪽이 다시 그려지지 않게 따로 둔다). */
const WorldHostsCtx = createContext(0)

export function WorldProvider({ children }: { children: ReactNode }) {
  const [nodes, setNodes] = useState<[string, ReactNode][]>([])
  const [hosts, setHosts] = useState(0)
  const [api] = useState<WorldApi>(() => ({
    put: (key, node) =>
      setNodes((prev) => {
        const i = prev.findIndex(([k]) => k === key)
        if (node == null) return i < 0 ? prev : prev.filter(([k]) => k !== key)
        return i < 0 ? [...prev, [key, node]] : prev.map((e, j) => (j === i ? [key, node] : e))
      }),
    host: (on) => setHosts((n) => n + (on ? 1 : -1)),
  }))
  return (
    <WorldCtx.Provider value={api}>
      <WorldHostsCtx.Provider value={hosts}>
        <WorldNodesCtx.Provider value={nodes}>{children}</WorldNodesCtx.Provider>
      </WorldHostsCtx.Provider>
    </WorldCtx.Provider>
  )
}

/** 섬 물체들과 같은 부모 안에 둔다. 감싸는 View 없이 그대로 펼쳐 그려서 형제로 정렬된다. */
export function WorldHost() {
  const api = useContext(WorldCtx)
  const nodes = useContext(WorldNodesCtx)
  useEffect(() => {
    api?.host(true)
    return () => api?.host(false)
  }, [api])
  return <>{nodes.map(([k, n]) => <Fragment key={k}>{n}</Fragment>)}</>
}

/** child (zIndex = 발 y 를 가진 한 덩어리) 를 지금 섬의 월드 층에 그린다. 월드 층이 없으면 제자리에. */
export function InWorld({ children }: { children: ReactNode }) {
  const api = useContext(WorldCtx)
  const hosts = useContext(WorldHostsCtx)
  const key = useId()
  const on = Boolean(api && hosts > 0)
  useEffect(() => {
    if (on) api!.put(key, children)
    else api?.put(key, null)
  }, [api, on, key, children])
  useEffect(() => () => api?.put(key, null), [api, key])
  return on ? null : <>{children}</>
}
