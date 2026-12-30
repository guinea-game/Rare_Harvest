// 매일 출석 창.

import { Image } from 'expo-image'
import { useEffect, useState, type ReactNode } from 'react'
import * as Haptics from 'expo-haptics'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { sfx } from '../sfx'
import { Pressable, StyleSheet, View } from 'react-native'
import { icons } from '../assets'
import { ATTEND_REWARDS, STREAK_SEED, canAttend, currentStreak, nextAttendDay, type Attendance, type Reward } from '../game/attendance'
import { CROPS } from '../game/data'
import { colors } from '../theme'
import { Modal } from './Orchard'
import { YellowButton } from './panels/Panels'
import Sprite from './Sprite'
import T from './T'

function RewardIcon({ r, size = 18 }: { r: Reward; size?: number }) {
  return <Image source={icons[r.diamonds ? 'gem' : 'coin']} contentFit="fill" style={{ width: size, height: size }} />
}

/** 출석: 7칸 도장판. 받으면 오늘 칸에 도장이 찍힌다. */
export function AttendanceModal({ attendance, date, onAttend, onClose, extra }: { attendance: Attendance; date: string; onAttend: () => number | null; onClose: () => void; /** 받은 뒤 아래에 (광고 보고 한 번 더). */ extra?: ReactNode }) {
  const open = canAttend(attendance, date)
  const today = open ? nextAttendDay(attendance, date) : attendance.day
  // 오늘 받기 전에는 어제까지 이어 온 칸이 찍혀 있다.
  const stamped = open ? today - 1 : today
  const [got, setGot] = useState<number | null>(null)
  return (
    <Modal maxWidth={360} onClose={onClose}>
      <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="닫기" hitSlop={8} style={styles.close}>
        <View style={styles.closeBox}>
          <T bold style={styles.closeText}>×</T>
        </View>
      </Pressable>
      <Image source={icons.attendSoft} contentFit="fill" style={{ width: 56, height: 56 }} />
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>매일 출석</T>
      <View style={styles.grid}>
        {ATTEND_REWARDS.map((r, i) => {
          const n = i + 1
          const done = n <= stamped
          const now = n === today && open
          return (
            <View key={n} style={[styles.cell, n === 7 && styles.cellBig, (done || (got !== null && n === today)) && styles.cellDone, now && got === null && styles.cellNow]}>
              <T bold style={{ fontSize: 10, color: colors.muted }}>{n}일째</T>
              <RewardIcon r={r} size={n === 7 ? 26 : 18} />
              <T bold style={{ fontSize: 11, color: '#5a4024' }}>{r.gold ? `${r.gold}G` : `${r.diamonds}개`}</T>
              {got !== null && n === today && <Stamp big={n === 7} />}
            </View>
          )
        })}
      </View>
      <SeedStreak streak={currentStreak(attendance, date)} />
      {got === null && !open ? (
        <T bold style={{ fontSize: 13, color: colors.muted }}>오늘은 벌써 받았어요. 내일 또 와요!</T>
      ) : null}
      {(got !== null || !open) && <View style={{ width: GRID_W }}>{extra}</View>}
      {open && got === null && (
        <View style={{ width: GRID_W }}>
          <YellowButton label={`${today}일째 보상 받기`} onPress={() => setGot(onAttend())} />
        </View>
      )}
    </Modal>
  )
}

/** 출석 도장: 크게 떨어져 쾅 찍히고 살짝 기울어 남는다 (7일째는 더 크게). */
function Stamp({ big }: { big: boolean }) {
  const t = useSharedValue(0)
  useEffect(() => {
    sfx('hit')
    Haptics.impactAsync(big ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Medium).catch(() => {})
    t.value = withTiming(1, { duration: 260, easing: Easing.in(Easing.quad) })
  }, [t, big])
  const a = useAnimatedStyle(() => ({ opacity: t.value > 0.05 ? 1 : 0, transform: [{ rotate: '-14deg' }, { scale: (big ? 1.25 : 1) * (2.6 - t.value * 1.6) }] }))
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }, a]}>
      <View style={{ paddingHorizontal: 4, paddingVertical: 1, borderWidth: 2, borderColor: '#d8344a', backgroundColor: 'rgba(255,240,240,0.6)' }}>
        <T bold style={{ fontSize: 11, color: '#d8344a' }}>출석</T>
      </View>
    </Animated.View>
  )
}

/** 21일 연속 출석 씨앗까지 얼마나 남았는지: 멜론 씨앗 그림 + 칸 막대. */
function SeedStreak({ streak }: { streak: number }) {
  const n = streak > 0 && streak % STREAK_SEED.every === 0 ? STREAK_SEED.every : streak % STREAK_SEED.every
  return (
    <View style={[styles.streak, { width: GRID_W }]}>
      <Sprite name={STREAK_SEED.crop} style={{ width: 30, height: 30 }} />
      <View style={{ flex: 1, gap: 3 }}>
        <T bold style={{ fontSize: 11, color: '#5a4024' }}>
          연속 {n}/{STREAK_SEED.every}일 · {CROPS[STREAK_SEED.crop].name} 씨앗 {STREAK_SEED.n}개
        </T>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${(n / STREAK_SEED.every) * 100}%` }]} />
        </View>
      </View>
    </View>
  )
}

/** 보상 칸 한 줄 너비 (작은 칸 4개 + 간격 3개): 아래 버튼도 이 너비에 맞춘다. */
const GRID_W = 70 * 4 + 6 * 3

const styles = StyleSheet.create({
  streak: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 6, borderWidth: 2, borderColor: '#d8c098', backgroundColor: '#fff6e0' },
  track: { height: 6, backgroundColor: '#ecdcb8' },
  fill: { height: 6, backgroundColor: '#d8503c' },
  close: { position: 'absolute', top: 0, right: 0, zIndex: 2 },
  closeBox: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 24, lineHeight: 26, color: colors.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, alignSelf: 'stretch' },
  cell: { width: 70, height: 72, borderRadius: 6, borderWidth: 2, borderColor: '#d8c098', backgroundColor: '#fff6e0', alignItems: 'center', justifyContent: 'center', gap: 2 },
  cellBig: { width: 146, borderColor: '#c8902a', backgroundColor: '#fff2c8' },
  cellDone: { backgroundColor: '#e8f4d8', borderColor: '#8cc070' },
  cellNow: { borderColor: '#d8503c', borderWidth: 3 },
})
