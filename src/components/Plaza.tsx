import { Image } from 'expo-image'
import { Pressable, StyleSheet, View } from 'react-native'
import { loops, plazaArt, plazaScenes, type Scene } from '../assets'
import type { SkinId } from '../game/shop'
import { PX } from '../theme'
import { Butterflies, SkyLife } from './Ambience'
import Backdrop, { backdropFrame } from './Backdrop'
import { SKY_TOP, Walker } from './Farmyard'
import { PixelStrip } from './PixelStrip'
import T from './T'

export type PlazaShop = 'shop' | 'tools' | 'auction'

/** 건물 크기와 밑동 자리 (배경 그림 480×270 기준), 간판 자리 (건물 그림 안). tools/pixel-art/plaza.py 의 AT 와 같다. */
const BUILDINGS: { id: PlazaShop; label: string; w: number; h: number; x: number; y: number; sign: [number, number, number, number] }[] = [
  { id: 'auction', label: '경매장', w: 92, h: 66, x: 240, y: 122, sign: [24, 13, 44, 13] },
  { id: 'shop', label: '상점', w: 66, h: 60, x: 144, y: 162, sign: [15, 5, 36, 12] },
  { id: 'tools', label: '도구상점', w: 66, h: 60, x: 336, y: 162, sign: [15, 11, 36, 12] },
]

/** 광장섬: 건물을 누르면 가게 창이 열린다. */
export default function Plaza({ rain, scene, cx, cy, skin, onOpen }: { rain: boolean; scene: Scene; cx: number; cy: number; skin: SkinId; onOpen: (id: PlazaShop) => void }) {
  const frame = backdropFrame(cx, cy)
  const art = plazaArt[scene === 'winter' ? 'winter' : 'plain']
  /** 배경 그림의 (x, y)를 밑동으로 하는 자리. */
  const at = (x: number, y: number, aw: number, ah: number) => ({ position: 'absolute', left: frame.left + (x - aw / 2) * PX, top: frame.top + (y - ah) * PX, width: aw * PX, height: ah * PX }) as const
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: SKY_TOP }]} pointerEvents="box-none">
      <Backdrop source={plazaScenes[scene].back} island="plaza" scene={scene} cx={cx} cy={cy} />
      <View style={frame} pointerEvents="none">
        <SkyLife rain={rain} />
        <Image source={plazaScenes[scene].front} contentFit="fill" style={StyleSheet.absoluteFill} />
      </View>
      <Walker cx={cx} pathY={cy - 45 * PX} skin={skin} />
      {BUILDINGS.map((b) => (
        <Pressable
          key={b.id}
          onPress={() => onOpen(b.id)}
          accessibilityRole="button"
          accessibilityLabel={b.label}
          style={({ pressed }) => [at(b.x, b.y, b.w, b.h), pressed && { transform: [{ translateY: 2 }] }]}
        >
          <Image source={art[b.id]} contentFit="fill" style={StyleSheet.absoluteFill} pointerEvents="none" />
          <View style={[styles.sign, { left: b.sign[0] * PX, top: b.sign[1] * PX, width: b.sign[2] * PX, height: b.sign[3] * PX }]}>
            <T bold numberOfLines={1} style={styles.signText}>{b.label}</T>
          </View>
        </Pressable>
      ))}
      <View style={frame} pointerEvents="none">
        {/* 도구상점 굴뚝. */}
        <PixelStrip {...loops.smoke} loop style={{ position: 'absolute', left: (336 - 33 + 52 - 8) * PX, top: (162 - 60 + 2 - 38) * PX }} />
        {!rain && scene !== 'winter' && <Butterflies />}
      </View>
      <Image source={art.fountain} contentFit="fill" style={at(240, 186, 48, 40)} pointerEvents="none" />
    </View>
  )
}

const styles = StyleSheet.create({
  sign: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  signText: { fontSize: 13, lineHeight: 17, color: '#4a2a2c' },
})
