import { Image, type ImageStyle } from 'expo-image'
import type { StyleProp } from 'react-native'
import { icons, sprites, type IconName } from '../assets'
import type { SpriteName } from '../game/data'

/** 24px 스프라이트. px 가 고르게 보이도록 24 · 48 · 72 · 96 크기로 쓴다. */
export default function Sprite({ name, size = 48, style }: { name: SpriteName; size?: number; style?: StyleProp<ImageStyle> }) {
  return <Image source={sprites[name]} contentFit="contain" style={[{ width: size, height: size }, style]} pointerEvents="none" />
}

/** 작은 아이콘. size 는 원본(12 · 16px, 달은 24px)의 1배나 2배로. */
export function Icon({ name, size, style }: { name: IconName; size: number; style?: StyleProp<ImageStyle> }) {
  return <Image source={icons[name]} contentFit="contain" style={[{ width: size, height: size }, style]} pointerEvents="none" />
}
