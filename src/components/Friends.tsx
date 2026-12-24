// 광장 사람과 친해지기 창: 마음(♥), 하루 한 번 선물, 열린 이야기 읽기.

import { Image } from 'expo-image'
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { folk, type FolkId } from '../assets'
import type { Want } from '../game/castle'
import { FOLK_LINES } from '../game/folk'
import { FRIENDS, MAX_HEARTS, PERKS, PERK_HEARTS, STORY_HEARTS, STORY_REWARD, giftPoints, heartsOf, storiesOpen, type Gift } from '../game/friends'
import { HYBRID_IDS } from '../game/hybrids'
import { rewardText } from '../game/attendance'
import type { FarmGame } from '../game/useFarmGame'
import { callOf } from '../game/shop'
import { colors } from '../theme'
import { Modal } from './Orchard'
import { YellowButton } from './panels/Panels'
import { needName, needSprite } from './SkyIsles'
import Sprite from './Sprite'
import T from './T'

const W = 32
const H = 48

export function FriendModal({ g, id, line, onClose }: { g: FarmGame; id: FolkId; line?: string; onClose: () => void }) {
  const f = g.extras.friends[id]
  const info = FRIENDS[id]
  const name = FOLK_LINES[id].name
  const hearts = heartsOf(f)
  const gifted = f?.giftDay === g.day
  const open = storiesOpen(f)
  const read = f?.read ?? 0
  const [story, setStory] = useState<number | null>(null)
  const [thanks, setThanks] = useState<string | null>(null)

  const gifts: Gift[] = [...info.loves, ...info.likes, ...HYBRID_IDS.filter((h) => (g.extras.hybrids[h] ?? 0) > 0).map((h): Want => ({ kind: 'hybrid', id: h }))]

  if (story !== null) {
    return (
      <Modal maxWidth={380} onClose={() => setStory(null)}>
        <Portrait id={id} />
        <T bold style={{ fontSize: 16, color: '#5a4024' }}>{name}의 이야기 {story + 1}</T>
        <View style={{ alignSelf: 'stretch', gap: 6 }}>
          {info.stories[story].map((line, i) => (
            <T key={i} style={styles.line}>“{line.replace('{호칭}', callOf(g.extras.profile))}”</T>
          ))}
        </View>
        <View style={{ alignSelf: 'stretch' }}>
          <YellowButton label="돌아가기" onPress={() => setStory(null)} />
        </View>
      </Modal>
    )
  }

  return (
    <Modal maxWidth={400} onClose={onClose}>
      <Portrait id={id} />
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>{name}</T>
      <T style={{ fontSize: 16, color: '#d04870' }} accessibilityLabel={`마음 ${hearts} / ${MAX_HEARTS}`}>
        {'♥'.repeat(hearts)}
        <T style={{ color: '#d8c4b0' }}>{'♥'.repeat(MAX_HEARTS - hearts)}</T>
      </T>
      {line && !thanks && <T style={styles.line}>“{line}”</T>}
      {thanks && <T bold style={{ fontSize: 13, color: '#4f8a2a' }}>{thanks}</T>}

      <View style={styles.box}>
        <T bold style={styles.head}>친해지면 도와줘요</T>
        {PERK_HEARTS.map((h, k) => (
          <View key={h} style={styles.row}>
            <T bold style={{ width: 34, fontSize: 12, color: hearts >= h ? '#d04870' : '#c8b8a0' }}>♥{h}</T>
            <T style={{ flex: 1, fontSize: 12, color: hearts >= h ? colors.text : '#b0a080' }}>{PERKS[id][k]}</T>
            {hearts >= h && <T bold style={{ fontSize: 11, color: '#4f8a2a' }}>받는 중</T>}
          </View>
        ))}
      </View>

      <View style={styles.box}>
        <T bold style={styles.head}>선물하기 {gifted ? '· 오늘은 이미 선물했어요' : '· 하루 한 번'}</T>
        {gifts.map((x) => {
          const have = g.needHave({ ...x, n: 1 })
          const pts = giftPoints(id, x)
          const tag = x.kind === 'hybrid' ? (pts === 5 ? '제일 좋아함' : '교배종') : pts === 3 ? '무척 좋아함' : '좋아함'
          const can = have > 0 && !gifted
          return (
            <View key={`${x.kind}-${x.id}`} style={styles.row}>
              <Sprite name={needSprite({ ...x, n: 1 })} size={24} />
              <View style={{ flex: 1 }}>
                <T bold style={{ fontSize: 12, color: colors.text }}>{needName({ ...x, n: 1 })}</T>
                <T style={{ fontSize: 10, color: pts >= 3 ? '#d04870' : colors.muted }}>{tag} +{pts}</T>
              </View>
              <T style={{ fontSize: 11, color: have ? '#4f8a2a' : '#b0452f' }}>가진 것 {have}</T>
              <Pressable
                disabled={!can}
                onPress={() => {
                  const got = g.giveGift(id, x)
                  if (got) setThanks(got >= 3 ? `${name}이(가) 무척 기뻐해요! (+${got})` : `${name}이(가) 고마워해요. (+${got})`)
                }}
                accessibilityRole="button"
                accessibilityLabel={`${needName({ ...x, n: 1 })} 선물하기`}
                style={({ pressed }) => [styles.give, !can && { opacity: 0.4 }, pressed && { transform: [{ translateY: 2 }] }]}
              >
                <T bold style={{ fontSize: 12, color: '#2c1d0e' }}>주기</T>
              </Pressable>
            </View>
          )
        })}
      </View>

      <View style={styles.box}>
        <T bold style={styles.head}>이야기</T>
        {STORY_HEARTS.map((h, n) => {
          const unlocked = n < open
          const fresh = unlocked && n >= read
          return (
            <View key={h} style={styles.row}>
              <T bold style={{ flex: 1, fontSize: 12, color: unlocked ? colors.text : '#b0a080' }}>
                이야기 {n + 1} {unlocked ? '' : `· ♥ ${h} 에 열려요`}
              </T>
              {fresh && <T style={{ fontSize: 10, color: '#c8902a' }}>선물 {rewardText(STORY_REWARD[n])}</T>}
              {unlocked && (
                <Pressable
                  onPress={() => {
                    if (fresh) g.readFriendStory(id)
                    setStory(n)
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`이야기 ${n + 1} 듣기`}
                  style={({ pressed }) => [styles.give, fresh && { backgroundColor: '#ff9a7a', borderBottomColor: '#c8603a' }, pressed && { transform: [{ translateY: 2 }] }]}
                >
                  <T bold style={{ fontSize: 12, color: '#2c1d0e' }}>{fresh ? '새 이야기' : '다시 듣기'}</T>
                </Pressable>
              )}
            </View>
          )
        })}
      </View>
    </Modal>
  )
}

function Portrait({ id }: { id: FolkId }) {
  return (
    <View style={{ width: W * 2, height: H * 2, overflow: 'hidden' }}>
      <Image source={folk[id]} contentFit="fill" style={{ width: W * 12, height: H * 2, transform: [{ translateX: -8 * W }] }} />
    </View>
  )
}

const styles = StyleSheet.create({
  box: { alignSelf: 'stretch', gap: 4, padding: 6, borderWidth: 2, borderColor: '#e0cca0', backgroundColor: '#fffaf0' },
  head: { fontSize: 12, color: '#a0603a' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 2 },
  give: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 5, backgroundColor: '#ffd35c', borderBottomWidth: 3, borderBottomColor: '#c8902a' },
  line: { fontSize: 13, lineHeight: 20, color: '#5a4024', padding: 8, backgroundColor: '#fff6e0', borderWidth: 2, borderColor: '#e8d4b0' },
})
