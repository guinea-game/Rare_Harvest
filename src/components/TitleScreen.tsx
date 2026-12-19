import { useEffect, useRef } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import type { CropId } from '../game/data'
import { PX, snap } from '../theme'
import Sprite from './Sprite'
import T from './T'
import Trim from './Trim'
import { useLoop } from './useLoop'

const LEAVE_MS = 420
const CROPS_ON_SIGN: CropId[] = ['turnip', 'carrot', 'potato', 'strawberry', 'wheat']

/** 간판 위에서 차례로 까딱이는 작물. */
function Peek({ name, i }: { name: CropId; i: number }) {
  const t = useLoop(2000, !useReducedMotion())
  const a = useAnimatedStyle(() => {
    const u = (t.value + 1 - i * 0.12) % 1
    return { transform: [{ translateY: u < 0.2 ? -snap(Math.sin((u / 0.2) * Math.PI) * 10) : 0 }] }
  })
  return (
    <Animated.View style={a}>
      <Sprite name={name} />
    </Animated.View>
  )
}

/** 같은 글자를 px 씩 밀어 겹쳐 만든 굵은 외곽선 제목. */
function Logo({ children }: { children: string }) {
  const ring = [-1, 0, 1].flatMap((x) => [-1, 0, 1, 2].map((y) => [x * 3, y * 3]))
  return (
    <View accessibilityRole="header" accessibilityLabel={children}>
      {ring.map(([x, y]) => (
        <T key={`${x},${y}`} bold style={[styles.logo, styles.under, { left: x, top: y, color: '#4a2a2c' }]}>{children}</T>
      ))}
      <T bold style={[styles.logo, styles.under, { left: 0, top: 3, color: '#e8961e' }]}>{children}</T>
      <T bold style={[styles.logo, { color: '#fff2b0' }]}>{children}</T>
    </View>
  )
}

/** 게임을 켜면 나오는 대기 화면. 뒤에는 지금 내 농장이 그대로 보이고, 아무 데나 누르면 간판이 올라가며 게임이 시작된다. */
export default function TitleScreen({ cy, info, onStart }: { cy: number; info?: string; onStart: () => void }) {
  const reduce = useReducedMotion()
  const blink = useLoop(1400, !reduce)
  const leave = useSharedValue(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const start = () => {
    if (timer.current) return
    leave.value = withTiming(1, { duration: LEAVE_MS, easing: Easing.in(Easing.quad) })
    timer.current = setTimeout(onStart, reduce ? 0 : LEAVE_MS)
  }
  const sign = useAnimatedStyle(() => ({ transform: [{ translateY: -snap(leave.value * 340) }] }))
  // 누르면 빠르게 깜박이다 사라진다.
  const prompt = useAnimatedStyle(() => ({ opacity: leave.value > 0 ? (Math.floor(leave.value * 6) % 2 ? 0 : 1) : blink.value < 0.65 ? 1 : 0 }))
  return (
    <Pressable style={StyleSheet.absoluteFill} onPress={start} accessibilityRole="button" accessibilityLabel="터치하여 시작">
      <Animated.View style={[styles.center, { top: cy - 96 }, sign]}>
        <View style={styles.crops}>
          {CROPS_ON_SIGN.map((c, i) => (
            <Peek key={c} name={c} i={i} />
          ))}
        </View>
        <Trim corner={2} lip={6} trim={PX * 2} trimColor="#d9964e" style={styles.sign}>
          <Logo>희귀작물 키우기</Logo>
        </Trim>
      </Animated.View>
      <View style={[styles.center, { top: cy + 78 }]}>
        <Animated.View style={prompt}>
          <Trim trim={0} style={styles.prompt}>
            <T bold style={{ fontSize: 16, color: '#fff6da' }}>터치하여 시작</T>
          </Trim>
        </Animated.View>
        {info && <T bold style={styles.info}>{info}</T>}
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  center: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  crops: { flexDirection: 'row', gap: 14, marginBottom: -10 },
  sign: { paddingHorizontal: 34, paddingTop: 16, paddingBottom: 20, backgroundColor: '#a8683a' },
  logo: { fontSize: 44, lineHeight: 54, letterSpacing: 1 },
  under: { position: 'absolute', width: '100%' },
  prompt: { paddingHorizontal: 20, paddingVertical: 8, backgroundColor: '#4f3827' },
  info: { marginTop: 8, fontSize: 12, color: '#fff0c8', paddingHorizontal: 8, paddingVertical: 2, backgroundColor: 'rgba(58,32,34,0.8)' },
})
