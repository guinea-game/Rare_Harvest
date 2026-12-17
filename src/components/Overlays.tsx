import { useEffect } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'
import { RARES, type RareId } from '../game/data'
import { colors } from '../theme'
import { YellowButton } from './panels/Panels'
import PopIn from './PopIn'
import Sprite from './Sprite'
import T from './T'

function Glow({ color }: { color: string }) {
  const reduce = useReducedMotion()
  const p = useSharedValue(0)
  useEffect(() => {
    if (reduce) return
    p.value = withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) }), -1, true)
    return () => cancelAnimation(p)
  }, [p, reduce])
  const a = useAnimatedStyle(() => ({ opacity: 0.55 + p.value * 0.45, transform: [{ scale: 0.92 + p.value * 0.16 }] }))
  return <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: 999, backgroundColor: color }, a]} />
}

/** 희귀 작물 발견 — two-column card so it fits a landscape phone without scrolling. */
export function DiscoveryModal({ id, first, onClose, onRecord }: { id: RareId; first: boolean; onClose: () => void; onRecord: () => void }) {
  const rare = RARES[id]
  return (
    <Pressable style={[StyleSheet.absoluteFill, styles.discoveryBg]} onPress={onClose} accessibilityLabel="닫기">
      <PopIn style={styles.card}>
        <Pressable style={styles.cardInner} onPress={() => {}} accessibilityViewIsModal accessibilityLabel="희귀 작물 발견">
          <View style={styles.left}>
            <T style={styles.kicker}>{first ? '첫 발견' : '희귀 작물'}</T>
            <View style={styles.glowBox}>
              <Glow color={rare.color} />
              <Sprite name={id} style={{ width: 96, height: 96 }} />
            </View>
            <T bold style={styles.name}>{rare.name}</T>
          </View>
          <View style={styles.right}>
            <T bold style={{ fontSize: 14, color: '#5a4024' }}>{first ? '어라? 평소에 키우던 작물과 달라요!' : '희귀 작물 발견!'}</T>
            <T style={styles.desc}>{rare.desc}</T>
            {first && (
              <View style={styles.unlock}>
                <Sprite name="book" style={{ width: 30, height: 30 }} />
                <T bold style={{ fontSize: 13 }}>희귀 작물 도감 해금!</T>
              </View>
            )}
            <View style={styles.fame}>
              <T style={{ fontSize: 12, color: colors.sageText }}>명성 +25 · 소문이 퍼지기 시작합니다</T>
            </View>
            <YellowButton label={first ? '첫 작물 기록하기' : '도감에 기록하기'} onPress={onRecord} />
          </View>
        </Pressable>
      </PopIn>
    </Pressable>
  )
}

export function Toast({ message }: { message: string }) {
  return (
    <View pointerEvents="none" style={styles.toastWrap}>
      <PopIn style={styles.toast}>
        <T style={{ fontSize: 13, color: '#f6e7c0', textAlign: 'center' }}>{message}</T>
      </PopIn>
    </View>
  )
}

const styles = StyleSheet.create({
  discoveryBg: { backgroundColor: 'rgba(11,15,31,0.7)', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 50 },
  card: { width: '100%', maxWidth: 540, maxHeight: '100%' },
  cardInner: {
    flexDirection: 'row',
    gap: 18,
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#694735',
    backgroundColor: '#fff9e9',
    boxShadow: '3px 4px 0 #694735',
  },
  left: { width: 170, alignItems: 'center', justifyContent: 'center' },
  right: { flex: 1, justifyContent: 'center', gap: 10 },
  kicker: { fontSize: 11, letterSpacing: 3, color: colors.muted },
  glowBox: { width: 120, height: 120, marginVertical: 10, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 20, textAlign: 'center' },
  desc: { fontSize: 13, lineHeight: 20, color: '#6b5a3e' },
  unlock: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 8, backgroundColor: '#ffe7a3', paddingVertical: 6 },
  fame: { alignItems: 'center', borderRadius: 8, backgroundColor: colors.sage, paddingVertical: 7 },
  toastWrap: { position: 'absolute', left: 0, right: 0, bottom: '24%', alignItems: 'center', zIndex: 40 },
  toast: {
    maxWidth: '85%',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#0f160d',
    backgroundColor: '#2c2416',
    paddingHorizontal: 16,
    paddingVertical: 8,
    boxShadow: '0 6px 12px rgba(0,0,0,0.3)',
  },
})
