import { Text, type TextProps } from 'react-native'
import { colors, fonts } from '../theme'

/** Game text: Maplestory, fixed size (the whole stage is already scaled to the screen). */
export default function T({ bold, style, ...rest }: TextProps & { bold?: boolean }) {
  return (
    <Text
      allowFontScaling={false}
      {...rest}
      style={[{ fontFamily: bold ? fonts.bold : fonts.light, color: colors.text }, style]}
    />
  )
}
