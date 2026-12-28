// 농장 편지함 창: 왕실 편지와 섬에서 만난 사람들이 보낸 편지 (안부 · 선물 · 부탁).

import { useEffect } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { Letter } from '../game/castle'
import type { Mail } from '../game/mail'
import { personName } from '../game/people'
import type { FarmGame } from '../game/useFarmGame'
import { colors } from '../theme'
import { Portrait } from './Friends'
import { Modal } from './Orchard'
import { needName, needSprite } from './SkyIsles'
import Sprite from './Sprite'
import T from './T'

function Btn({ label, onPress, soft }: { label: string; onPress: () => void; soft?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.btn, soft && styles.btnSoft, pressed && { transform: [{ translateY: 2 }] }]}>
      <T bold style={{ fontSize: 12, color: soft ? '#7a6446' : '#2c1d0e' }}>{label}</T>
    </Pressable>
  )
}

function RoyalCard({ letter, onRead }: { letter: Letter; onRead: () => void }) {
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Sprite name="royal_letter" size={28} style={{ width: 28, height: 21 }} />
        <T bold style={styles.from}>{letter.from ? `왕실 편지 · ${letter.from}` : '왕실에서 온 편지'}</T>
      </View>
      <T style={styles.text}>“{letter.text}”</T>
      <View style={styles.row}>
        <T bold style={{ flex: 1, fontSize: 12, color: '#5a4024' }}>동봉한 선물: {letter.gold}G{letter.diamonds ? ` · 다이아 ${letter.diamonds}개` : ''}</T>
        <Btn label="받기" onPress={onRead} />
      </View>
    </View>
  )
}

function MailCard({ g, m }: { g: FarmGame; m: Mail }) {
  const have = m.need ? g.needHave(m.need) : 0
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={styles.face}>
          <Portrait id={m.from} k={m.from === 'peddler' ? 0.6 : 1.4} />
        </View>
        <View style={{ flex: 1 }}>
          <T bold style={styles.from}>{personName(m.from)}</T>
          <T style={{ fontSize: 10, color: colors.muted }}>{m.kind === 'gift' ? '선물이 들어 있어요' : m.kind === 'ask' ? `부탁 · ${m.daysLeft}일 남음` : '안부 편지'}</T>
        </View>
      </View>
      <T style={styles.text}>“{m.text}”</T>
      {m.gift && (
        <View style={styles.row}>
          <Sprite name={needSprite(m.gift)} size={24} />
          <T bold style={{ flex: 1, fontSize: 12, color: colors.text }}>{needName(m.gift)} {m.gift.n}개</T>
          <Btn label="받기" onPress={() => g.takeMailGift(m.id)} />
        </View>
      )}
      {m.need && (
        <View style={styles.row}>
          <Sprite name={needSprite(m.need)} size={24} />
          <View style={{ flex: 1 }}>
            <T bold style={{ fontSize: 12, color: colors.text }}>{needName(m.need)} {m.need.n}개</T>
            <T style={{ fontSize: 10, color: have >= m.need.n ? '#4f8a2a' : '#b0452f' }}>가진 것 {have} · 사례 {m.gold}G</T>
          </View>
          <Btn label="보내기" onPress={() => g.answerMail(m.id)} />
          <Btn label="거절" soft onPress={() => g.dropMail(m.id)} />
        </View>
      )}
      {m.kind === 'hello' && (
        <View style={[styles.row, { justifyContent: 'flex-end' }]}>
          <Btn label="다 읽었어요" soft onPress={() => g.dropMail(m.id)} />
        </View>
      )}
    </View>
  )
}

export function MailModal({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const { mail } = g.extras
  const letter = g.extras.castle.letter
  // 창을 열면 안부 편지는 읽은 것으로 친다 (처음 읽을 때 마음 +1).
  const unread = mail.filter((m) => !m.read).map((m) => m.id).join(',')
  const { readMail } = g
  useEffect(() => {
    if (unread) unread.split(',').forEach((id) => readMail(Number(id)))
  }, [unread, readMail])
  return (
    <Modal maxWidth={400} onClose={onClose}>
      <Sprite name="mail_letter" size={48} style={{ width: 48, height: 36 }} />
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>편지함</T>
      {!letter && !mail.length && <T style={styles.text}>편지함이 비었어요. 섬에서 만난 사람들이 가끔 편지를 보내요.</T>}
      <View style={{ alignSelf: 'stretch', gap: 8 }}>
        {letter && <RoyalCard letter={letter} onRead={g.readLetter} />}
        {[...mail].reverse().map((m) => (
          <MailCard key={m.id} g={g} m={m} />
        ))}
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  card: { gap: 6, padding: 8, borderWidth: 2, borderColor: '#e0cca0', backgroundColor: '#fffaf0' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  face: { width: 40, height: 40, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' },
  from: { fontSize: 13, color: '#8a4a2a' },
  text: { fontSize: 13, lineHeight: 19, color: '#5a4024' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  btn: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 5, backgroundColor: '#ffd35c', borderBottomWidth: 3, borderBottomColor: '#c8902a' },
  btnSoft: { backgroundColor: '#efe2c4', borderBottomColor: '#b89a6a' },
})
