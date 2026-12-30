import { Image } from 'expo-image'
import { useContext } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated'
import { bridgeIn, deck, farIsleArt, isleArt, rainbowImage, sails, sky, type Island, type Scene } from '../assets'
import { useIsleLook } from './IsleLook'
import { BG_H, BG_W, PX, SIDE_W, SKY_UP, snap } from '../theme'
import { PixelStrip } from './PixelStrip'
import { SeenIsles, SkyWeather } from './seen'
import { useLoop } from './useLoop'
import { DuskSky } from './Dusk'

/** 배경 그림이 놓이는 자리. 밭 한가운데(cx, cy)에 그림 한가운데를 맞추고, 크기는 늘 그대로다. */
export const backdropFrame = (cx: number, cy: number) => ({ position: 'absolute', left: cx - BG_W / 2, top: cy - BG_H / 2, width: BG_W, height: BG_H }) as const

type Isle = keyof typeof isleArt
/** 그림 크기 (원본 px). */
const SIZE: Record<Isle, [number, number]> = { castle: [114, 164], mill: [94, 114], home: [92, 84] }
/** 섬마다 멀리 보이는 작은 섬의 왼쪽 위 자리 (배경 그림 기준 원본 px). */
const FAR: Record<Island, { id: Isle; x: number; y: number; ms: number }[]> = {
  farm: [
    { id: 'castle', x: -30, y: -40, ms: 11000 },
    { id: 'mill', x: 386, y: -18, ms: 8600 },
  ],
  orchard: [
    { id: 'castle', x: -30, y: -40, ms: 11000 },
    { id: 'home', x: 392, y: 6, ms: 8600 },
  ],
  plaza: [
    { id: 'home', x: -4, y: 4, ms: 8600 },
    { id: 'castle', x: 388, y: -44, ms: 11000 },
  ],
  ranch: [
    { id: 'mill', x: -4, y: -18, ms: 8600 },
    { id: 'home', x: 392, y: 6, ms: 9400 },
  ],
  fishery: [
    { id: 'castle', x: -30, y: -40, ms: 11000 },
    { id: 'mill', x: 386, y: -18, ms: 8600 },
  ],
  mine: [
    { id: 'home', x: -4, y: 4, ms: 9400 },
    { id: 'castle', x: 388, y: -44, ms: 11000 },
  ],
  mill: [
    { id: 'castle', x: -30, y: -40, ms: 11000 },
    { id: 'home', x: 392, y: 6, ms: 9400 },
  ],
  castle: [
    { id: 'home', x: -4, y: 4, ms: 9400 },
    { id: 'mill', x: 386, y: -18, ms: 8600 },
  ],
  village: [
    { id: 'castle', x: -30, y: -40, ms: 11000 },
    { id: 'mill', x: 386, y: -18, ms: 8600 },
  ],
  market: [
    { id: 'home', x: -4, y: 4, ms: 9400 },
    { id: 'castle', x: 388, y: -44, ms: 11000 },
  ],
}
/** 섬마다 그림 밖으로 이어지는 다리: 'out' 은 그림 밖 하늘 위, 'in' 은 그림 안쪽까지 새로 덧대는 다리. */
type Links = { left?: 'out' | 'in'; right?: 'out' | 'in' }
const LINKS: Record<Island, Links> = { ranch: { right: 'out' }, orchard: { right: 'out', left: 'in' }, farm: {}, plaza: { left: 'out', right: 'in' }, fishery: { left: 'out', right: 'in' }, mine: { left: 'out', right: 'in' }, mill: { left: 'out' }, castle: {}, village: {}, market: {} }
/** 날개 축이 풍차 그림의 (48, 22) 에 온다. */
const SAILS = { left: (48 - 30) * PX, top: (22 - 30) * PX }

/** 아주 천천히 오르내리는 먼 섬. */
function FarIsle({ id, x, y, ms, scene, time }: (typeof FAR)[Island][number] & { scene: Scene; time: 'day' | 'night' }) {
  const t = useLoop(ms, !useReducedMotion())
  const bob = useAnimatedStyle(() => ({ transform: [{ translateY: snap(Math.sin(t.value * Math.PI * 2) * 2 * PX) }] }))
  const [w, h] = SIZE[id]
  const { theme } = useIsleLook()
  return (
    <Animated.View style={[{ position: 'absolute', left: x * PX, top: y * PX, width: w * PX, height: h * PX }, bob]}>
      <Image source={farIsleArt(theme)[id][scene][time]} contentFit="fill" style={StyleSheet.absoluteFill} />
      {id === 'mill' && theme === 'west' && <PixelStrip {...sails[time]} loop style={[{ position: 'absolute' }, SAILS]} />}
    </Animated.View>
  )
}

/** 섬 뒤의 하늘과 먼 섬들. 하늘 그림보다 높은 곳은 맨 윗줄 색으로 이어 칠해, 작게 줄이거나 화면이 커도 끝이 보이지 않는다. */
export default function Backdrop({ island, scene, night, cx, cy, onLoad, open = {} }: { island: Island; scene: Scene; night?: boolean; cx: number; cy: number; onLoad?: () => void; /** 새로 놓은 다리 (과수원 왼쪽, 광장 · 어장 오른쪽). */ open?: { left?: boolean; right?: boolean } }) {
  const time = night ? 'night' : 'day'
  const kind = scene === 'winter' ? 'winter' : 'plain'
  const bridge = deck[kind][time]
  const links = LINKS[island]
  const seen = useContext(SeenIsles)
  const weather = useContext(SkyWeather)
  const shown = (side: 'left' | 'right') => links[side] === 'out' || (links[side] === 'in' && open[side])
  // 덱 그림은 다리가 왼쪽으로 나가는 모양이다. 오른쪽에 둘 때는 뒤집는다.
  const flip = { transform: [{ scaleX: -1 }] }
  return (
    <View style={backdropFrame(cx, cy)} pointerEvents="none">
      <View style={{ position: 'absolute', left: -BG_W * 2, right: -BG_W * 2, top: -SKY_UP - BG_H * 4, height: BG_H * 4 + PX, backgroundColor: sky[time].top }} />
      <Image source={sky[time].source} onLoad={onLoad} contentFit="fill" style={{ position: 'absolute', left: -SIDE_W, top: -SKY_UP, width: BG_W + SIDE_W * 2, height: BG_H + SKY_UP }} />
      {!night && <DuskSky top={-SKY_UP - BG_H * 4} from={-SKY_UP} horizon={BG_H * 0.5} bottom={BG_H * 1.6} />}
      {/* 무지개: 하늘에만 걸리고 섬 그림 뒤로 넘어간다 (섬 위의 건물 · 작물을 가리지 않는다). */}
      {!night && weather === 'rainbow' && <Image source={rainbowImage} contentFit="fill" style={{ position: 'absolute', left: BG_W / 2 - 120 * PX, top: 2 * PX, width: 240 * PX, height: 72 * PX, opacity: 0.6 }} />}
      {FAR[island].filter((f) => !seen || seen[f.id === 'home' ? 'farm' : f.id]).map((f) => (
        <FarIsle key={f.id} {...f} scene={scene} time={time} />
      ))}
      {shown('left') && <Image source={bridge} contentFit="fill" style={[styles.deck, { left: -SIDE_W }]} />}
      {shown('right') && <Image source={bridge} contentFit="fill" style={[styles.deck, { left: BG_W - PX }, flip]} />}
      {links.left === 'in' && open.left && <Image source={bridgeIn[kind][time]} contentFit="fill" style={[styles.inner, { left: 0 }]} />}
      {links.right === 'in' && open.right && <Image source={bridgeIn[kind][time]} contentFit="fill" style={[styles.inner, { left: BG_W - 61 * PX }, flip]} />}
    </View>
  )
}

const styles = StyleSheet.create({
  deck: { position: 'absolute', top: 106 * PX, width: SIDE_W + PX, height: 46 * PX },
  inner: { position: 'absolute', top: 106 * PX, width: 61 * PX, height: 46 * PX },
})
