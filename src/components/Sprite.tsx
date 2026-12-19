import { Image, type ImageStyle } from 'expo-image'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { icons, loops, sprites, type IconName } from '../assets'
import { GRADES, gradeRank, type Grade, type SpriteName } from '../game/data'
import { PixelStrip } from './PixelStrip'

/** 24px 스프라이트. px 가 고르게 보이도록 24 · 48 · 72 · 96 크기로 쓴다. */
export default function Sprite({ name, size = 48, style }: { name: SpriteName; size?: number; style?: StyleProp<ImageStyle> }) {
  return <Image source={sprites[name]} contentFit="contain" style={[{ width: size, height: size }, style]} pointerEvents="none" />
}

/** 전설 이상이면 등급 색으로 은은하게 빛나는 그림. */
export function GradeSprite({ name, grade, style }: { name: SpriteName; grade?: Grade; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ width: 48, height: 48 }, style]} pointerEvents="none">
      {grade !== undefined && gradeRank(grade) >= gradeRank(4) && <PixelStrip {...loops.aura} loop phase={(name.length * 0.37) % 1} tint={GRADES[grade].color} style={{ position: 'absolute', left: -8, top: -8 }} />}
      <Sprite name={name} />
    </View>
  )
}

/** 작은 아이콘. size 는 원본(12 · 16px, 달은 24px)의 1배나 2배로. */
export function Icon({ name, size, style }: { name: IconName; size: number; style?: StyleProp<ImageStyle> }) {
  return <Image source={icons[name]} contentFit="contain" style={[{ width: size, height: size }, style]} pointerEvents="none" />
}
