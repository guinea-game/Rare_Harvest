import { Image } from 'expo-image'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { interpolate, useAnimatedStyle, useReducedMotion } from 'react-native-reanimated'
import { folk, loops, type FolkId, plazaArt, plazaFesta, plazaLife, plazaScenes, type Scene } from '../assets'
import type { SkinId } from '../game/shop'
import { PX, snap } from '../theme'
import { Butterflies, SkyLife } from './Ambience'
import Backdrop, { backdropFrame } from './Backdrop'
import { Walker } from './Farmyard'
import { PixelStrip } from './PixelStrip'
import T from './T'
import { useLoop } from './useLoop'

const FOLK_W = 16 * PX
const FOLK_H = 24 * PX
/** 광장 사람들: 발 높이 y 에서 x0 ↔ x1 을 오가거나 (ms 한 바퀴), x1 이 없으면 제자리에서 손짓한다. 배경 그림 기준. */
type Person = { id: FolkId; x0: number; x1?: number; y: number; ms: number; phase: number; left?: boolean }
const PEOPLE: Person[] = [
  { id: 'guard', x0: 216, y: 136, ms: 900, phase: 0 },
  { id: 'guard', x0: 264, y: 136, ms: 900, phase: 0.5, left: true },
  { id: 'knight', x0: 194, x1: 286, y: 150, ms: 17000, phase: 0.1 },
  { id: 'merchant', x0: 196, x1: 284, y: 153, ms: 21000, phase: 0.62 },
  { id: 'child', x0: 104, x1: 138, y: 180, ms: 7000, phase: 0.3 },
  { id: 'mage', x0: 340, x1: 376, y: 184, ms: 13000, phase: 0.75 },
  { id: 'smith', x0: 331, y: 169, ms: 700, phase: 0 },
  { id: 'bard', x0: 290, y: 174, ms: 1000, phase: 0.2, left: true },
  { id: 'lady', x0: 198, x1: 282, y: 203, ms: 15000, phase: 0.4 },
]

function Folk({ id, x0, x1, y, ms, phase, left, frame }: Person & { frame: { left: number; top: number } }) {
  const t = useLoop(ms, !useReducedMotion())
  const walks = x1 !== undefined
  const move = useAnimatedStyle(() => {
    const u = (t.value + phase) % 1
    return { transform: [{ translateX: walks ? snap(interpolate(u, [0, 0.4, 0.5, 0.9, 1], [x0, x1, x1, x0, x0]) * PX) : x0 * PX }] }
  })
  const face = useAnimatedStyle(() => ({ transform: [{ scaleX: (walks ? (t.value + phase) % 1 >= 0.5 : left) ? -1 : 1 }] }))
  const step = useAnimatedStyle(() => {
    const u = (t.value + phase) % 1
    const still = !walks || (u > 0.4 && u < 0.5) || u > 0.9
    const f = still ? 4 + (Math.floor(walks ? (u * ms) / 500 : u * 2) % 2) : Math.floor((u * ms) / 160) % 4
    return { transform: [{ translateX: -f * FOLK_W }] }
  })
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: frame.left - FOLK_W / 2, top: frame.top + y * PX - FOLK_H, width: FOLK_W, height: FOLK_H }, move]}>
      <View style={styles.shadow} />
      <Animated.View style={[{ width: FOLK_W, height: FOLK_H, overflow: 'hidden' }, face]}>
        <Animated.View style={[{ width: FOLK_W * 6, height: FOLK_H }, step]}>
          <Image source={folk[id]} contentFit="fill" style={{ width: '100%', height: '100%' }} />
        </Animated.View>
      </Animated.View>
    </Animated.View>
  )
}

export type PlazaShop = 'shop' | 'tools' | 'auction'

/** 건물 크기와 밑변 가운데 자리 (배경 그림 480×270 기준), 간판 자리 (건물 그림 안). tools/pixel-art/plaza.py 의 AT 와 같다. */
const BUILDINGS: { id: PlazaShop; label: string; w: number; h: number; x: number; y: number; sign: [number, number, number, number] }[] = [
  { id: 'auction', label: '경매장', w: 116, h: 100, x: 240, y: 134, sign: [34, 30, 48, 13] },
  { id: 'shop', label: '상점', w: 84, h: 78, x: 142, y: 169, sign: [22, 20, 40, 13] },
  { id: 'tools', label: '도구상점', w: 84, h: 83, x: 338, y: 169, sign: [22, 26, 40, 13] },
]

const FESTA = { 봄: 'spring', 여름: 'summer', 가을: 'autumn', 겨울: 'winter' } as const

/** 광장섬: 건물을 누르면 가게 창이 열린다. 분수 앞 장식은 계절마다 바뀐다. */
export default function Plaza({ rain, scene, cx, cy, skin, onOpen, fishery, season, wished, onWish }: {
  rain: boolean
  scene: Scene
  cx: number
  cy: number
  skin: SkinId
  onOpen: (id: PlazaShop) => void
  /** 어장섬으로 다리를 놓았는지. */
  fishery: boolean
  season: string
  /** 오늘 소원 분수에 동전을 던졌는지. */
  wished: boolean
  onWish: () => void
}) {
  const festa = FESTA[season as keyof typeof FESTA] ?? 'spring'
  const frame = backdropFrame(cx, cy)
  const art = plazaArt[scene === 'winter' ? 'winter' : 'plain']
  /** 배경 그림의 (x, y)를 밑동으로 하는 자리. */
  const at = (x: number, y: number, aw: number, ah: number) => ({ position: 'absolute', left: frame.left + (x - aw / 2) * PX, top: frame.top + (y - ah) * PX, width: aw * PX, height: ah * PX }) as const
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Backdrop island="plaza" scene={scene} cx={cx} cy={cy} open={{ right: fishery }} />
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
          {b.id === 'tools' && <PixelStrip {...plazaLife.fire} loop style={{ position: 'absolute', left: 17 * PX, top: 61 * PX }} />}
          <View style={[styles.sign, { left: b.sign[0] * PX, top: b.sign[1] * PX, width: b.sign[2] * PX, height: b.sign[3] * PX }]}>
            <T bold numberOfLines={1} style={styles.signText}>{b.label}</T>
          </View>
        </Pressable>
      ))}
      <View style={frame} pointerEvents="none">
        {/* 도구상점과 상점 굴뚝. */}
        <PixelStrip {...loops.smoke} loop style={{ position: 'absolute', left: 351 * PX, top: 51 * PX }} />
        <PixelStrip {...loops.smoke} loop phase={0.45} style={{ position: 'absolute', left: 156 * PX, top: 55 * PX }} />
        {!rain && scene !== 'winter' && <Butterflies />}
      </View>
      {PEOPLE.filter((p) => p.y < 186).map((p, i) => (
        <Folk key={i} {...p} frame={frame} />
      ))}
      <Image source={art.fountain} contentFit="fill" style={at(240, 186, 64, 48)} pointerEvents="none" />
      <PixelStrip {...plazaLife.water} loop style={at(240, 186, 64, 48)} />
      <Image source={plazaFesta[festa]} contentFit="fill" style={at(240, 208, 56, 28)} pointerEvents="none" />
      <Pressable onPress={onWish} accessibilityRole="button" accessibilityLabel={wished ? '소원 분수, 오늘은 빌었음' : '소원 분수, 동전 던지기'} style={at(240, 184, 56, 40)}>
        {!wished && (
          <View style={[styles.tag, { backgroundColor: '#2c6a94' }]} pointerEvents="none">
            <T bold numberOfLines={1} style={styles.tagText}>소원 10G</T>
          </View>
        )}
      </Pressable>
      {PEOPLE.filter((p) => p.y >= 186).map((p, i) => (
        <Folk key={i} {...p} frame={frame} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  sign: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  shadow: { position: 'absolute', left: 4 * PX, right: 4 * PX, bottom: -PX, height: 2 * PX, backgroundColor: 'rgba(74,42,44,0.25)' },
  signText: { fontSize: 13, lineHeight: 17, color: '#4a2a2c' },
  tag: { position: 'absolute', top: -14, alignSelf: 'center', paddingHorizontal: 4, paddingVertical: 1 },
  tagText: { fontSize: 10, color: '#ffffff' },
})
