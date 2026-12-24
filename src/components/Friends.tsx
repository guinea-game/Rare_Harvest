// 사람(NPC)과 친해지기 창: 마음(♥), 하루 한 번 선물, 친해지면 도와주는 것 (광장 사람만).

import { Image } from 'expo-image'
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { folk, loops } from '../assets'
import type { Want } from '../game/castle'
import { FRIENDS, MAX_HEARTS, PERKS, PERK_HEARTS, giftPoints, heartsOf, type Gift, type PersonId } from '../game/friends'
import { HYBRID_IDS } from '../game/hybrids'
import { workerOf } from '../game/market'
import { isFolk, personName } from '../game/people'
import type { FarmGame } from '../game/useFarmGame'
import { colors } from '../theme'
import { Modal } from './Orchard'
import { needName, needSprite } from './SkyIsles'
import Sprite from './Sprite'
import T from './T'

const W = 32
const H = 48

export function FriendModal({ g, id, line, onClose }: { g: FarmGame; id: PersonId; line?: string; onClose: () => void }) {
  const f = g.extras.friends[id]
  const info = FRIENDS[id]
  const name = personName(id)
  const hearts = heartsOf(f)
  const gifted = f?.giftDay === g.day
  const perks = PERKS[id]
  const [thanks, setThanks] = useState<string | null>(null)

  const gifts: Gift[] = [...info.loves, ...info.likes, ...HYBRID_IDS.filter((h) => (g.extras.hybrids[h] ?? 0) > 0).map((h): Want => ({ kind: 'hybrid', id: h }))]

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

      {perks && (
        <View style={styles.box}>
          <T bold style={styles.head}>친해지면 도와줘요</T>
          {PERK_HEARTS.map((h, k) => (
            <View key={h} style={styles.row}>
              <T bold style={{ width: 34, fontSize: 12, color: hearts >= h ? '#d04870' : '#c8b8a0' }}>♥{h}</T>
              <T style={{ flex: 1, fontSize: 12, color: hearts >= h ? colors.text : '#b0a080' }}>{perks[k]}</T>
              {hearts >= h && <T bold style={{ fontSize: 11, color: '#4f8a2a' }}>받는 중</T>}
            </View>
          ))}
        </View>
      )}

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
    </Modal>
  )
}

function Portrait({ id }: { id: PersonId }) {
  if (id === 'king' || id === 'queen' || id === 'prince') return <Sprite name={`npc_${id}`} size={72} />
  if (id === 'peddler')
    return (
      <View style={{ width: 116, height: 92, overflow: 'hidden' }}>
        <Image source={loops.merchant.source} contentFit="fill" style={{ width: 232, height: 92 }} />
      </View>
    )
  const sheet = isFolk(id) ? id : id === 'gate' ? 'guard' : workerOf(id).folk
  return (
    <View style={{ width: W * 2, height: H * 2, overflow: 'hidden' }}>
      <Image source={folk[sheet]} contentFit="fill" style={{ width: W * 12, height: H * 2, transform: [{ translateX: -8 * W }] }} />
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
