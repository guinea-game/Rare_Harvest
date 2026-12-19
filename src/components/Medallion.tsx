import type { ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import Trim from './Trim'

/** 둥근 배지: 잉크 → 금테 → 속. 안의 그림은 테두리 밖으로 조금 넘쳐도 된다. */
export default function Medallion({ size, bg = '#ffe7af', children, style }: {
  size: number
  bg?: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
}) {
  return (
    <Trim corner={2} lip={4} style={[{ width: size, height: size, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }, style]}>
      {children}
    </Trim>
  )
}
