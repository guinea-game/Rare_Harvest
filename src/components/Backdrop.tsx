import { Image } from 'expo-image'
import { sidesOf, type Island, type Scene } from '../assets'
import { BG_H, BG_W, PX, SIDE_W } from '../theme'

/** 배경 그림이 놓이는 자리. 밭 한가운데(cx, cy)에 그림 한가운데를 맞추고, 크기는 늘 그대로다. */
export const backdropFrame = (cx: number, cy: number) => ({ position: 'absolute', left: cx - BG_W / 2, top: cy - BG_H / 2, width: BG_W, height: BG_H }) as const

/** 배경 그림. 양옆에 섬 없는 하늘을 덧대어, 화면이 넓거나 섬을 옆으로 끌어도 가장자리가 비지 않는다. */
export default function Backdrop({ source, island, scene, night, cx, cy, onLoad }: { source: number; island: Island; scene: Scene; night?: boolean; cx: number; cy: number; onLoad?: () => void }) {
  const frame = backdropFrame(cx, cy)
  const { left, right, flip } = sidesOf(island, scene, night)
  // 원본 1px 겹쳐서 이음매에 하늘색 줄이 비치지 않게 한다.
  const side = (x: number) => [frame, { left: x, width: SIDE_W }, flip && { transform: [{ scaleX: -1 }] }]
  return (
    <>
      <Image source={left} contentFit="fill" style={side(frame.left - SIDE_W + PX)} pointerEvents="none" />
      <Image source={right} contentFit="fill" style={side(frame.left + BG_W - PX)} pointerEvents="none" />
      <Image source={source} onLoad={onLoad} contentFit="fill" style={frame} pointerEvents="none" />
    </>
  )
}
