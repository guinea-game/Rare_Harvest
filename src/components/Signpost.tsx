import { walkToScreen } from './farmerGoal'
import { Image } from 'expo-image'
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { signImages } from '../assets'
import { PX } from '../theme'
import T from './T'

const W = 26 * PX
const H = 24 * PX

/** 땅에 선 것(게시판 · 팻말)에 붙는 새 소식 점. */
export function NewsDot({ style }: { style: StyleProp<ViewStyle> }) {
  return <View style={[styles.dot, style]} pointerEvents="none" />
}

/** 다른 섬으로 가는 화살표 팻말. (x, y): 기둥 밑동. old: 아직 다리가 없어 낡은 모습. */
export default function Signpost({ label, x, y, left, old, dot, onPress }: { label: string; x: number; y: number; left?: boolean; old?: boolean; dot?: boolean; onPress: () => void }) {
  return (
    <Pressable
      // 농부가 팻말까지 뛰어간 뒤에 건너간다.
      onPress={() => walkToScreen(x, y, onPress)}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={`${label} 팻말${old ? ', 다리 없음' : ''}${dot ? ', 새 소식' : ''}`}
      style={({ pressed }) => [{ position: 'absolute', left: x - W / 2, top: y - H, width: W, height: H }, pressed && { transform: [{ translateY: 2 }] }]}
    >
      <Image source={old ? signImages.old : signImages.new} contentFit="fill" style={[StyleSheet.absoluteFill, left && { transform: [{ scaleX: -1 }] }]} pointerEvents="none" />
      <T bold numberOfLines={1} style={[styles.label, left ? { left: 10, right: 2 } : { left: 2, right: 10 }, old && { color: '#5c5248' }]}>
        {label}
      </T>
      {dot && <NewsDot style={{ right: 0, top: -2 }} />}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  label: { position: 'absolute', top: 8, textAlign: 'center', fontSize: 11, lineHeight: 15, color: '#4a2a2c' },
  dot: { position: 'absolute', width: 12, height: 12, backgroundColor: '#ff8a3d', borderWidth: 2, borderColor: '#fff6ea' },
})
