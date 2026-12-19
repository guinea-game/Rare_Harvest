import { Image } from 'expo-image'
import { BG_H, BG_W, PX } from '../theme'
import { MAX_PAN } from '../usePan'

/** 배경 그림이 놓이는 자리. 밭 한가운데(cx, cy)에 그림 한가운데를 맞추고, 크기는 늘 그대로다. */
export const backdropFrame = (cx: number, cy: number) => ({ position: 'absolute', left: cx - BG_W / 2, top: cy - BG_H / 2, width: BG_W, height: BG_H }) as const

/** 배경 그림. 화면이 그림보다 넓으면 키우지 않고, 양옆에 뒤집은 그림을 이어 붙여 가장자리를 채운다. */
export default function Backdrop({ source, w, cx, cy, onLoad }: { source: number; w: number; cx: number; cy: number; onLoad?: () => void }) {
  const frame = backdropFrame(cx, cy)
  const wide = w + MAX_PAN * 2 > BG_W
  return (
    <>
      {/* 원본 1px 겹쳐서 이음매에 하늘색 줄이 비치지 않게 한다. */}
      {wide &&
        [PX - BG_W, BG_W - PX].map((dx) => (
          <Image key={dx} source={source} contentFit="fill" style={[frame, { left: frame.left + dx, transform: [{ scaleX: -1 }] }]} pointerEvents="none" />
        ))}
      <Image source={source} onLoad={onLoad} contentFit="fill" style={frame} pointerEvents="none" />
    </>
  )
}
