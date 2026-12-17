import { Image } from 'expo-image'
import type { StyleProp, ViewStyle, ImageStyle } from 'react-native'
import { View } from 'react-native'
import Svg, { Path, SvgXml } from 'react-native-svg'
import { sprites } from '../assets'
import type { SpriteName } from '../game/data'
import { GRADE_ART, type GradeArtName } from './gradeArt'

const isGradeArt = (name: SpriteName): name is GradeArtName => name in GRADE_ART

type Props = { name: SpriteName; style?: StyleProp<ImageStyle & ViewStyle> }

/** Sticker-style sprite. `seeds` was an SVG in the web build, so it is drawn inline here; grade crops are vectors too. */
export default function Sprite({ name, style }: Props) {
  if (isGradeArt(name)) {
    return (
      <View style={style} pointerEvents="none">
        <SvgXml xml={GRADE_ART[name]} width="100%" height="100%" />
      </View>
    )
  }
  if (name === 'seeds') {
    return (
      <View style={style} pointerEvents="none">
        <Svg viewBox="0 0 100 100" width="100%" height="100%" stroke="#82564e" strokeWidth={4} strokeLinecap="round" fill="#fff4c1">
          <Path fill="#c28369" d="M6 72Q7 55 49 54T94 70C88 90 11 87 6 72Z" />
          <Path d="M15 47Q15 29 34 39Q49 56 34 62Q16 69 15 47ZM50 48Q37 24 64 24Q82 45 50 48ZM56 68Q64 39 84 51Q95 75 56 68Z" />
          <Path d="M24 46l3-2m29-12 5 2m10 26 5-3" strokeWidth={3} />
        </Svg>
      </View>
    )
  }
  return <Image source={sprites[name]} contentFit="contain" style={style} pointerEvents="none" />
}
