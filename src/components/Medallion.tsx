import type { ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { colors } from '../theme'

/** Round badge with the web's rings: ink border → gold ring → brown ring → fill. */
export default function Medallion({ size, bg = '#ffe7af', children, style, pad = 0.11 }: {
  size: number
  bg?: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
  pad?: number
}) {
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: colors.ink,
          backgroundColor: '#ffdf86',
          padding: 3,
          boxShadow: '0 3px 0 #55311f, 0 5px 9px rgba(56,34,27,0.26)',
        },
        style,
      ]}
    >
      <View
        style={{
          flex: 1,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: '#ad693f',
          backgroundColor: bg,
          padding: Math.max(0, size * pad - 7),
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </View>
    </View>
  )
}
