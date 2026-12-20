import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'

/**
 * 창 뒤의 어두운 배경. 창 밖을 누르면 닫힌다.
 * 배경 버튼은 창을 감싸지 않고 뒤에 깐다 — 버튼이 창을 감싸면 빈 곳을 누를 때 그 버튼이 터치를 잡아서, iOS 가 창 안의 스크롤을 막는다.
 */
export default function Dim({ onClose, style, children }: { onClose: () => void; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return (
    <View style={[StyleSheet.absoluteFill, style]}>
      <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="닫기" style={StyleSheet.absoluteFill} />
      {children}
    </View>
  )
}
