// 왕국 이야기 창: 지금 장의 이야기 (왕실 사람 초상화와 대사), 부탁받은 물건, 바치기. 지난 장은 다시 읽을 수 있다.

import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { RANKS } from '../game/castle'
import { CHAPTERS, SPEAKER_NAME, type Chapter } from '../game/story'
import type { FarmGame } from '../game/useFarmGame'
import { colors } from '../theme'
import { Modal } from './Orchard'
import { YellowButton } from './panels/Panels'
import { needName, needSprite } from './SkyIsles'
import Sprite from './Sprite'
import T from './T'

function Lines({ ch }: { ch: Chapter }) {
  return (
    <View style={{ alignSelf: 'stretch', gap: 6 }}>
      {ch.lines.map((l, i) =>
        l.who === 'narr' ? (
          <T key={i} style={styles.narr}>{l.text}</T>
        ) : (
          <View key={i} style={styles.say}>
            <Sprite name={`npc_${l.who}`} size={40} />
            <View style={{ flex: 1 }}>
              <T bold style={{ fontSize: 11, color: '#a0603a' }}>{SPEAKER_NAME[l.who]}</T>
              <T style={{ fontSize: 13, lineHeight: 19, color: '#5a4024' }}>{l.text}</T>
            </View>
          </View>
        ),
      )}
    </View>
  )
}

export function StoryModal({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const done = g.extras.story
  const now = g.storyNow
  const [past, setPast] = useState<number | null>(null)
  const [justDone, setJustDone] = useState<number | null>(null)

  if (past !== null || justDone !== null) {
    const i = (past ?? justDone)!
    const ch = CHAPTERS[i]
    return (
      <Modal maxWidth={420} onClose={() => (setPast(null), setJustDone(null))}>
        <T bold style={styles.title}>{ch.title}</T>
        {past !== null && <Lines ch={ch} />}
        <T style={styles.after}>{ch.after}</T>
        {justDone !== null && <T bold style={{ fontSize: 13, color: '#4f8a2a' }}>상: {ch.gold}G · 다이아 {ch.diamonds}개</T>}
        <View style={{ alignSelf: 'stretch' }}>
          <YellowButton label="돌아가기" onPress={() => (setPast(null), setJustDone(null))} />
        </View>
      </Modal>
    )
  }

  const ch = now !== null && now >= 0 ? CHAPTERS[now] : null
  const ready = ch ? ch.needs.every((x) => g.needHave(x) >= x.n) : false
  return (
    <Modal maxWidth={420} onClose={onClose}>
      <Sprite name="decree_king" size={48} />
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>왕국 이야기</T>
      {ch ? (
        <>
          <T bold style={styles.title}>{ch.title}</T>
          <Lines ch={ch} />
          <View style={styles.box}>
            <T bold style={{ fontSize: 12, color: '#a0603a' }}>부탁받은 물건</T>
            {ch.needs.map((x) => {
              const have = g.needHave(x)
              return (
                <View key={`${x.kind}-${x.id}`} style={styles.row}>
                  <Sprite name={needSprite(x)} size={24} />
                  <T bold style={{ flex: 1, fontSize: 13, color: colors.text }}>{needName(x)}</T>
                  <T bold style={{ fontSize: 13, color: have >= x.n ? '#4f8a2a' : '#b0452f' }}>{Math.min(have, x.n)} / {x.n}</T>
                </View>
              )
            })}
            <T style={{ fontSize: 11, color: colors.muted }}>상: {ch.gold}G · 다이아 {ch.diamonds}개</T>
          </View>
          <View style={{ alignSelf: 'stretch' }}>
            <YellowButton
              label={ready ? '바치기' : '아직 모자라요'}
              onPress={() => {
                if (ready && g.finishChapter()) setJustDone(now!)
              }}
            />
          </View>
        </>
      ) : now === -1 ? (
        <T style={styles.after}>왕국 이야기를 모두 마쳤어요. 정원은 오늘도 활짝 피어 있어요.</T>
      ) : (
        <T style={styles.after}>다음 장은 「{RANKS[done]?.title}」 작위를 받으면 열려요. 왕실 의뢰를 채워 신임을 쌓아 보세요.</T>
      )}
      {done > 0 && (
        <View style={styles.box}>
          <T bold style={{ fontSize: 12, color: '#a0603a' }}>지난 이야기</T>
          {CHAPTERS.slice(0, done).map((c, i) => (
            <Pressable key={i} onPress={() => setPast(i)} accessibilityRole="button" style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}>
              <T style={{ flex: 1, fontSize: 12, color: colors.text }}>{c.title}</T>
              <T style={{ fontSize: 11, color: '#a0603a' }}>다시 읽기 ›</T>
            </Pressable>
          ))}
        </View>
      )}
    </Modal>
  )
}

const styles = StyleSheet.create({
  title: { fontSize: 15, color: '#8a4a2a' },
  narr: { fontSize: 12, lineHeight: 18, color: colors.muted, fontStyle: 'italic', textAlign: 'center' },
  say: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', padding: 6, backgroundColor: '#fff6e0', borderWidth: 2, borderColor: '#e8d4b0' },
  after: { fontSize: 13, lineHeight: 20, color: '#5a4024', textAlign: 'center', padding: 6 },
  box: { alignSelf: 'stretch', gap: 4, padding: 6, borderWidth: 2, borderColor: '#e0cca0', backgroundColor: '#fffaf0' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 2 },
})
