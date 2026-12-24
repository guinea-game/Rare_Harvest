// 매일 출석 · 업적 창.

import { Image } from 'expo-image'
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { icons } from '../assets'
import { ACHIEVEMENTS, achieved, type AchieveCtx } from '../game/achievements'
import { ATTEND_REWARDS, canAttend, nextAttendDay, rewardText, type Attendance, type Reward } from '../game/attendance'
import { colors } from '../theme'
import { Modal } from './Orchard'
import { YellowButton } from './panels/Panels'
import T from './T'

function RewardIcon({ r, size = 18 }: { r: Reward; size?: number }) {
  return <Image source={icons[r.diamonds ? 'gem' : 'coin']} contentFit="fill" style={{ width: size, height: size }} />
}

/** 출석: 7칸 도장판. 받으면 오늘 칸에 도장이 찍힌다. */
export function AttendanceModal({ attendance, date, onAttend, onClose }: { attendance: Attendance; date: string; onAttend: () => number | null; onClose: () => void }) {
  const open = canAttend(attendance, date)
  const today = open ? nextAttendDay(attendance, date) : attendance.day
  // 오늘 받기 전에는 어제까지 이어 온 칸이 찍혀 있다.
  const stamped = open ? today - 1 : today
  const [got, setGot] = useState<number | null>(null)
  return (
    <Modal maxWidth={360} onClose={onClose}>
      <Image source={icons.attend} contentFit="fill" style={{ width: 56, height: 56 }} />
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>매일 출석</T>
      <T style={styles.note}>하루 한 번 받을 수 있어요. 하루라도 빠지면 첫째 날부터 다시 시작해요.</T>
      <View style={styles.grid}>
        {ATTEND_REWARDS.map((r, i) => {
          const n = i + 1
          const done = n <= stamped
          const now = n === today && open
          return (
            <View key={n} style={[styles.cell, n === 7 && styles.cellBig, done && styles.cellDone, now && styles.cellNow]}>
              <T bold style={{ fontSize: 10, color: colors.muted }}>{n}일째</T>
              <RewardIcon r={r} size={n === 7 ? 26 : 18} />
              <T bold style={{ fontSize: 11, color: '#5a4024' }}>{r.gold ? `${r.gold}G` : `${r.diamonds}개`}</T>
              {done && <T bold style={styles.stamp}>✓</T>}
            </View>
          )
        })}
      </View>
      {got !== null ? (
        <T bold style={{ fontSize: 13, color: '#4f8a2a' }}>{got}일째 출석 완료! {rewardText(ATTEND_REWARDS[got - 1])}</T>
      ) : !open ? (
        <T bold style={{ fontSize: 13, color: colors.muted }}>오늘은 벌써 받았어요. 내일 또 와요!</T>
      ) : null}
      <View style={{ alignSelf: 'stretch' }}>
        <YellowButton
          label={open && got === null ? `${today}일째 보상 받기` : '닫기'}
          onPress={() => {
            if (open && got === null) setGot(onAttend())
            else onClose()
          }}
        />
      </View>
    </Modal>
  )
}

/** 업적: 받을 수 있는 것 → 진행 중 → 받은 것 순서. */
export function AchievementsModal({ ctx, claimed, onClaim, onClose }: { ctx: AchieveCtx; claimed: string[]; onClaim: (id: string) => boolean; onClose: () => void }) {
  const rank = (id: string, ok: boolean) => (claimed.includes(id) ? 2 : ok ? 0 : 1)
  const list = ACHIEVEMENTS.map((a) => ({ a, ok: achieved(a, ctx) })).sort((x, y) => rank(x.a.id, x.ok) - rank(y.a.id, y.ok))
  return (
    <Modal maxWidth={380} onClose={onClose}>
      <Image source={icons.trophy} contentFit="fill" style={{ width: 56, height: 56 }} />
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>업적</T>
      <T style={styles.note}>{claimed.length} / {ACHIEVEMENTS.length} 달성</T>
      <View style={{ alignSelf: 'stretch', gap: 6 }}>
        {list.map(({ a, ok }) => {
          const have = claimed.includes(a.id)
          const now = Math.min(a.of(ctx), a.goal)
          return (
            <View key={a.id} style={[styles.row, have && { opacity: 0.55 }]}>
              <View style={{ flex: 1, gap: 2 }}>
                <T bold style={{ fontSize: 13, color: '#5a4024' }}>{a.name}</T>
                <T style={{ fontSize: 11, color: colors.muted }}>{a.desc}</T>
                <View style={styles.bar}>
                  <View style={[styles.fill, { width: `${(now / a.goal) * 100}%` }, ok && { backgroundColor: '#5ab84a' }]} />
                </View>
                <T style={{ fontSize: 10, color: colors.muted }}>{now} / {a.goal}</T>
              </View>
              <View style={{ alignItems: 'center', gap: 2, width: 64 }}>
                <RewardIcon r={a.reward} />
                <T bold style={{ fontSize: 11, color: '#5a4024' }}>{a.reward.gold ? `${a.reward.gold}G` : `${a.reward.diamonds}개`}</T>
                {have ? (
                  <T bold style={{ fontSize: 11, color: '#4f8a2a' }}>받음</T>
                ) : ok ? (
                  <Pressable onPress={() => onClaim(a.id)} accessibilityRole="button" accessibilityLabel={`${a.name} 보상 받기`} style={({ pressed }) => [styles.claim, pressed && { transform: [{ translateY: 2 }] }]}>
                    <T bold style={{ fontSize: 12, color: '#2c1d0e' }}>받기</T>
                  </Pressable>
                ) : null}
              </View>
            </View>
          )
        })}
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  note: { fontSize: 12, color: colors.muted, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, alignSelf: 'stretch' },
  cell: { width: 70, height: 72, borderRadius: 6, borderWidth: 2, borderColor: '#d8c098', backgroundColor: '#fff6e0', alignItems: 'center', justifyContent: 'center', gap: 2 },
  cellBig: { width: 146, borderColor: '#c8902a', backgroundColor: '#fff2c8' },
  cellDone: { backgroundColor: '#e8f4d8', borderColor: '#8cc070' },
  cellNow: { borderColor: '#d8503c', borderWidth: 3 },
  stamp: { position: 'absolute', top: 2, right: 5, fontSize: 14, color: '#d8503c' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: 6, backgroundColor: '#fff6e0', borderWidth: 2, borderColor: '#e8d4b0' },
  bar: { height: 6, borderRadius: 3, backgroundColor: '#e8d4b0', overflow: 'hidden' },
  fill: { height: 6, backgroundColor: '#f0c040' },
  claim: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 5, backgroundColor: '#ffd35c', borderBottomWidth: 3, borderBottomColor: '#c8902a' },
})
