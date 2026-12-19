import type { ReactNode } from 'react'
import { StyleSheet, View, type ColorValue, type StyleProp, type ViewStyle } from 'react-native'
import { colors, PX } from '../theme'

/** 모서리를 깎는 계단. [가로로 들어간 px, 세로로 들어간 px] 사각형을 겹치면 계단 모서리가 된다. */
const STEPS = {
  1: [[1, 0], [0, 1]],
  2: [[3, 0], [1, 1], [0, 3]],
} as const
export type Corner = keyof typeof STEPS

function Plate({ inset, corner, color, drop = 0 }: { inset: number; corner: Corner; color: ColorValue; drop?: number }) {
  return STEPS[corner].map(([x, y]) => (
    <View
      key={x}
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: inset + x * PX,
        right: inset + x * PX,
        top: inset + y * PX + drop,
        bottom: inset + y * PX - drop,
        backgroundColor: color,
      }}
    />
  ))
}

type Props = {
  children?: ReactNode
  /** backgroundColor 는 속을 채우는 색으로 쓰인다. */
  style?: StyleProp<ViewStyle>
  /** 1: 한 px 깎은 모서리, 2: 둥근 모서리. */
  corner?: Corner
  /** 잉크 테두리 안쪽의 밝은 테 (px 단위 아님, 설계 단위). 0 이면 없음. */
  trim?: number
  trimColor?: ColorValue
  ink?: ColorValue
  /** 아래로 내려온 두께. */
  lip?: number
  lipColor?: ColorValue
}

/** 픽셀 틀: 두께 → 잉크 테두리 → 밝은 테 → 속. 모두 단색 사각형이라 어떤 크기에서도 px 가 또렷하다. */
export default function Trim({ children, style, corner = 1, trim = PX, trimColor = colors.trim, ink = colors.ink, lip = 0, lipColor = colors.chipShadow }: Props) {
  const { backgroundColor = colors.cream, ...box } = StyleSheet.flatten(style) ?? {}
  return (
    <View style={box}>
      {lip > 0 && <Plate inset={0} corner={corner} color={lipColor} drop={lip} />}
      <Plate inset={0} corner={corner} color={ink} />
      {trim > 0 && <Plate inset={PX} corner={corner} color={trimColor} />}
      <Plate inset={PX + trim} corner={corner} color={backgroundColor} />
      {children}
    </View>
  )
}
