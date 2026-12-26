// 섬 배경을 고르는 값 (테마 · 철 · 농장 집 단계) 을 섬 화면마다 넘기지 않고 한 곳에서 내려 준다.
import { Image } from 'expo-image'
import { createContext, useContext } from 'react'
import { StyleSheet, type StyleProp, type ImageStyle } from 'react-native'
import { isleLook, isleSeasons, themedNpc, type Island, type Look } from '../assets'
import type { ThemeId } from '../game/theme'

type IsleLookValue = { theme: ThemeId; look: Look; tier: number }
const Ctx = createContext<IsleLookValue>({ theme: 'west', look: 'green', tier: 0 })
export const IsleLookProvider = Ctx.Provider
export const useIsleLook = () => useContext(Ctx)

/** 이 섬의 지금 배경 (낮 · 밤). */
export function useIsleArt(island: Island) {
  const c = useContext(Ctx)
  return isleLook(isleSeasons(island, c.theme, c.tier), c.look)
}

/** 섬 배경 낮 그림 (하늘은 비어 있다). */
export function IsleFront({ island, style, onLoad }: { island: Island; style?: StyleProp<ImageStyle>; onLoad?: () => void }) {
  return <Image source={useIsleArt(island).front} onLoad={onLoad} contentFit="fill" style={style ?? StyleSheet.absoluteFill} />
}

/** NPC 그림을 테마 옷으로: npc('folk_knight', folk.knight). */
export function useNpc() {
  const { theme } = useContext(Ctx)
  return (name: string, base: number) => themedNpc(name, base, theme)
}
