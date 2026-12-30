// 왕국 이야기 창: 지금 장의 이야기 (왕실 사람 초상화와 대사), 부탁받은 물건, 바치기. 지난 장은 다시 읽을 수 있다.

import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { RANKS } from '../game/castle'
import { CHAPTERS, SPEAKER_NAME, type Chapter } from '../game/story'
import { MAIN, TALES, type Line, type Tale } from '../game/tales'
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

/* ---------- 하늘섬 이야기 ---------- */

function TaleLines({ lines }: { lines: Line[] }) {
  return (
    <View style={{ alignSelf: 'stretch', gap: 6 }}>
      {lines.map((l, i) =>
        l.who === 'narr' ? (
          <T key={i} style={styles.narr}>{l.text}</T>
        ) : l.who === 'me' ? (
          <View key={i} style={[styles.say, styles.me]}>
            <View style={{ flex: 1 }}>
              <T bold style={{ fontSize: 11, color: '#4f8a2a' }}>나</T>
              <T style={{ fontSize: 13, lineHeight: 19, color: '#3a4a24' }}>{l.text}</T>
            </View>
          </View>
        ) : (
          <View key={i} style={styles.say}>
            <Sprite name={l.who} size={40} />
            <View style={{ flex: 1 }}>
              <T bold style={{ fontSize: 11, color: '#a0603a' }}>{l.name}</T>
              <T style={{ fontSize: 13, lineHeight: 19, color: '#5a4024' }}>{l.text}</T>
            </View>
          </View>
        ),
      )}
    </View>
  )
}

/** 이야기 창: 큰 줄기 (지금 장 · 지난 장), 열린 섬의 소동극, 성섬이 열렸으면 왕국 이야기로 가는 줄. */
export function TalesModal({ g, onClose, onRoyal }: { g: FarmGame; onClose: () => void; onRoyal: () => void }) {
  const [view, setView] = useState<{ kind: 'main'; i: number } | { kind: 'tale'; id: string } | null>(null)
  const done = g.extras.tales.done
  if (view?.kind === 'main') {
    const b = MAIN[view.i]
    const fresh = g.mainNow === view.i
    return (
      <Modal maxWidth={420} onClose={() => setView(null)}>
        <T bold style={styles.title}>{b.title}</T>
        <TaleLines lines={b.lines} />
        {fresh && <T style={{ fontSize: 11, color: colors.muted }}>읽으면: {b.gold}G · 다이아 {b.diamonds}개</T>}
        <View style={{ alignSelf: 'stretch' }}>
          <YellowButton
            label={fresh ? '다 읽었어요' : '돌아가기'}
            onPress={() => {
              if (fresh) g.readMain()
              setView(null)
            }}
          />
        </View>
      </Modal>
    )
  }
  if (view?.kind === 'tale') {
    const t = TALES.find((x) => x.id === view.id) as Tale
    const finished = done.includes(t.id)
    const ready = t.needs.every((x) => g.needHave(x) >= x.n)
    return (
      <Modal maxWidth={420} onClose={() => setView(null)}>
        <T bold style={styles.title}>{t.title}</T>
        <TaleLines lines={t.lines} />
        {finished ? (
          <T style={styles.after}>{t.after}</T>
        ) : (
          <>
            <View style={styles.box}>
              <T bold style={{ fontSize: 12, color: '#a0603a' }}>부탁받은 것</T>
              {t.needs.map((x) => {
                const have = g.needHave(x)
                return (
                  <View key={`${x.kind}-${x.id}`} style={styles.row}>
                    <Sprite name={needSprite(x)} size={24} />
                    <T bold style={{ flex: 1, fontSize: 13, color: colors.text }}>{needName(x)}</T>
                    <T bold style={{ fontSize: 13, color: have >= x.n ? '#4f8a2a' : '#b0452f' }}>{Math.min(have, x.n)} / {x.n}</T>
                  </View>
                )
              })}
              <T style={{ fontSize: 11, color: colors.muted }}>상: {t.gold}G · 다이아 {t.diamonds}개</T>
            </View>
            <View style={{ alignSelf: 'stretch' }}>
              <YellowButton label={ready ? '건네주기' : '아직 모자라요'} onPress={() => ready && g.finishTale(t.id)} />
            </View>
          </>
        )}
      </Modal>
    )
  }
  const read = g.extras.tales.main
  const next = MAIN[read]
  return (
    <Modal maxWidth={420} onClose={onClose}>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>하늘섬 이야기</T>
      <T style={{ fontSize: 11, color: colors.muted, textAlign: 'center' }}>농사 좀 지으러 왔는데 왜 다들 나한테 이상한 걸 부탁하지?</T>
      <View style={styles.box}>
        <T bold style={{ fontSize: 12, color: '#a0603a' }}>나의 이야기</T>
        {MAIN.slice(0, read).map((b, i) => (
          <Pressable key={i} onPress={() => setView({ kind: 'main', i })} accessibilityRole="button" style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}>
            <T style={{ flex: 1, fontSize: 12, color: colors.text }}>{b.title}</T>
            <T style={{ fontSize: 11, color: '#a0603a' }}>다시 읽기 ›</T>
          </Pressable>
        ))}
        {next && (g.mainNow !== null ? (
          <Pressable onPress={() => setView({ kind: 'main', i: read })} accessibilityRole="button" style={({ pressed }) => [styles.row, styles.newRow, pressed && { opacity: 0.6 }]}>
            <T bold style={{ flex: 1, fontSize: 12, color: '#8a4a2a' }}>{next.title}</T>
            <T bold style={{ fontSize: 11, color: '#d8344a' }}>NEW ›</T>
          </Pressable>
        ) : (
          <T style={{ fontSize: 11, color: colors.muted }}>다음 이야기: {next.hint}</T>
        ))}
      </View>
      <View style={styles.box}>
        <T bold style={{ fontSize: 12, color: '#a0603a' }}>섬 이야기</T>
        {g.talesOpen.length === 0 && <T style={{ fontSize: 11, color: colors.muted }}>다른 섬으로 다리를 놓으면 이웃들이 찾아와요.</T>}
        {g.talesOpen.map((t) => {
          const fin = done.includes(t.id)
          const ready = !fin && t.needs.every((x) => g.needHave(x) >= x.n)
          return (
            <Pressable key={t.id} onPress={() => setView({ kind: 'tale', id: t.id })} accessibilityRole="button" style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}>
              <T style={{ flex: 1, fontSize: 12, color: fin ? colors.muted : colors.text }}>{t.title}</T>
              <T bold style={{ fontSize: 11, color: fin ? colors.muted : ready ? '#4f8a2a' : '#a0603a' }}>{fin ? '해결 ✓' : ready ? '건네줄 수 있어요 ›' : '부탁 보기 ›'}</T>
            </Pressable>
          )
        })}
      </View>
      {g.extras.castle.open && (
        <View style={{ alignSelf: 'stretch' }}>
          <YellowButton label="왕국 이야기 보기" onPress={onRoyal} />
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
  newRow: { backgroundColor: '#fff0d8', paddingHorizontal: 4 },
  me: { backgroundColor: '#eef8e0', borderColor: '#c4dca0' },
})
