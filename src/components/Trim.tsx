import type { ReactNode } from 'react'
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { colors } from '../theme'

type Props = {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
  radius: number
  /** Inner highlight ring (CSS `inset 0 0 0 Npx var(--trim)`). */
  trim?: number
  trimColor?: string
  border?: number
}

/**
 * RN has no inset box-shadows, so the web's "ink border + inner trim ring" frame is
 * drawn as a bordered View with an absolutely positioned inner ring on top.
 */
export default function Trim({ children, style, radius, trim = 2, trimColor = colors.trim, border = 2 }: Props) {
  return (
    <View style={[{ borderRadius: radius, borderWidth: border, borderColor: colors.ink }, style]}>
      {children}
      <View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { borderRadius: Math.max(0, radius - border), borderWidth: trim, borderColor: trimColor }]}
      />
    </View>
  )
}
