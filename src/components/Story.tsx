// 왕국 이야기 창: 지금 장의 이야기 (왕실 사람 초상화와 대사), 부탁받은 물건, 바치기. 지난 장은 다시 읽을 수 있다.

import { useEffect, useState } from 'react'
import { Image } from 'expo-image'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { diaryArt } from '../assets'
import { Pressable, StyleSheet, View } from 'react-native'
import { RANKS } from '../game/castle'
import { CHAPTERS, SPEAKER_NAME, type Chapter } from '../game/story'
import { MAIN, TALES, type Line, type Tale } from '../game/tales'
import type { DiaryEntry, Mood } from '../game/diary'
import { useUiPink } from './PinkLife'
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

/** 일기 글: 새로 써지는 장이면 한 글자씩 써지고, 다 쓰면 onDone. */
function Writing({ lines, fresh, onDone }: { lines: string[]; fresh: boolean; onDone: () => void }) {
  const full = lines.join('\n')
  const [n, setN] = useState(fresh ? 0 : full.length)
  useEffect(() => {
    if (!fresh) return
    if (n >= full.length) {
      onDone()
      return
    }
    const id = setTimeout(() => setN((v) => v + 1), full[n] === '\n' ? 220 : 38)
    return () => clearTimeout(id)
  }, [n, fresh, full, onDone])
  const shown = full.slice(0, n).split('\n')
  return (
    <View style={styles.paperLines}>
      {lines.map((_, k) => (
        <T key={k} style={styles.diaryText}>{shown[k] ?? ''}{fresh && k === shown.length - 1 && n < full.length ? '▌' : ''}</T>
      ))}
    </View>
  )
}
/** 새로 그려지는 그림: 위에서부터 크레파스로 칠하듯 드러난다. */
function Drawing({ i, fresh }: { i: number; fresh: boolean }) {
  const t = useSharedValue(fresh ? 0 : 1)
  useEffect(() => {
    if (fresh) t.value = withTiming(1, { duration: 900, easing: Easing.linear })
  }, [t, fresh])
  const cover = useAnimatedStyle(() => ({ height: `${Math.round((1 - t.value) * 10) * 10}%` }))
  return (
    <View style={styles.picFrame}>
      <Image source={diaryArt[i]} contentFit="fill" style={{ width: '100%', aspectRatio: 96 / 60 }} />
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#fffaf0' }, cover]} />
    </View>
  )
}

/* ---------- 일기 꾸밈: 기분 스티커 · 선생님 도장 · 기념일 리본 ---------- */
const FACES: Record<Mood, { c: string; rows: string[] }> = {
  happy: { c: '#ffd23a', rows: ['.#####.', '#fffff#', '#efffe#', '#fffff#', '#efffe#', '#feeef#', '.#####.'] },
  proud: { c: '#ffb04a', rows: ['.#####.', '#fffff#', '#eefee#', '#fffff#', '#efffe#', '#feeef#', '.#####.'] },
  smile: { c: '#ffe08a', rows: ['.#####.', '#fffff#', '#efffe#', '#fffff#', '#fffff#', '#feeef#', '.#####.'] },
  sleepy: { c: '#c8d8ff', rows: ['.#####.', '#fffff#', '#eefee#', '#fffff#', '#ffeff#', '#fffff#', '.#####.'] },
  cry: { c: '#a8d0ff', rows: ['.#####.', '#fffff#', '#efffe#', '#tffft#', '#feeef#', '#efffe#', '.#####.'] },
}
/** 기분 스티커: 7×7 도트 얼굴. k: 한 칸 크기. */
export function MoodFace({ mood, k = 2 }: { mood: Mood; k?: number }) {
  const f = FACES[mood]
  const col: Record<string, string> = { '#': '#8a5a2a', f: f.c, e: '#4a2a2a', t: '#4a9ae0' }
  const u = Math.round(k * 2)
  return (
    <View style={{ width: 7 * u, height: 7 * u }}>
      {f.rows.map((row, y) => row.split('').map((ch, x) => (col[ch] ? <View key={`${x}-${y}`} style={{ position: 'absolute', left: x * u, top: y * u, width: u, height: u, backgroundColor: col[ch] }} /> : null)))}
    </View>
  )
}
/** 선생님 도장: 빨간 테두리 글씨, 살짝 기울어져 찍혀 있다. */
function TeacherStamp({ kind }: { kind: 'good' | 'cheer' }) {
  return (
    <View style={[styles.stamp, kind === 'cheer' && { borderColor: '#5a8ad8' }]}>
      <T bold style={{ fontSize: 11, color: kind === 'good' ? '#d8344a' : '#5a8ad8' }}>{kind === 'good' ? '참 잘했어요' : '내일은 힘내요'}</T>
    </View>
  )
}
function Badges({ badges }: { badges: string[] }) {
  if (!badges.length) return null
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
      {badges.map((b, i) => (
        <View key={i} style={styles.badge}>
          <T bold style={{ fontSize: 10, color: '#ffffff' }}>★ {b}</T>
        </View>
      ))}
    </View>
  )
}
const WEATHER_DOT: Record<string, string> = { 맑음: '#ffc83a', 비: '#4a9ae0', 눈: '#e8f0ff', 무지개: '#e87ab8', 폭풍: '#5a6a9a', 폭염: '#ff7a3a', 안개: '#a8b0b8' }

/** 그림일기 (하늘섬 이야기): 펼친 일기장 한 장씩 넘겨 본다. 새 장은 그 자리에서 써진다. 이웃 부탁 · 왕국 이야기로도 간다. */
export function TalesModal({ g, onClose, onRoyal }: { g: FarmGame; onClose: () => void; onRoyal: () => void }) {
  const read = g.extras.tales.main
  const fresh = g.mainNow
  const last = fresh !== null ? fresh : Math.max(0, read - 1)
  const [page, setPage] = useState(last)
  const entries = g.extras.diary ?? []
  // 처음 펼치면: 새로 써질 대단원 장이 있으면 그 장, 아니면 가장 최근의 매일 일기.
  const pinkUi = useUiPink()
  const [view, setView] = useState<'diary' | 'daily' | 'calendar' | 'gallery' | 'asks' | { tale: string }>(fresh !== null || entries.length === 0 ? 'diary' : 'daily')
  const [dayPage, setDayPage] = useState(Math.max(0, entries.length - 1))
  const [written, setWritten] = useState(false)
  const done = g.extras.tales.done
  const days = g.extras.tales.days ?? []
  const asksReady = g.talesOpen.filter((t) => !done.includes(t.id) && t.needs.every((x) => g.needHave(x) >= x.n)).length
  const asksOpen = g.talesOpen.filter((t) => !done.includes(t.id)).length

  if (typeof view === 'object') {
    const t = TALES.find((x) => x.id === view.tale) as Tale
    const finished = done.includes(t.id)
    const ready = t.needs.every((x) => g.needHave(x) >= x.n)
    return (
      <Modal maxWidth={420} onClose={() => setView('asks')}>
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
  const tabs = (
    <View style={styles.tabs}>
      {([['daily', '매일 일기'], ['calendar', '달력'], ['gallery', '대단원']] as const).map(([k, label]) => (
        <Pressable key={k} onPress={() => setView(k)} accessibilityRole="tab" style={[styles.tab, (view === k || (k === 'gallery' && view === 'diary')) && styles.tabOn]}>
          <T bold style={{ fontSize: 12, color: '#5a4024' }}>{label}</T>
        </Pressable>
      ))}
    </View>
  )
  const bottom = (
    <View style={{ alignSelf: 'stretch', flexDirection: 'row', gap: 6 }}>
      <View style={{ flex: 1 }}>
        <YellowButton label={`이웃 부탁${asksOpen ? ` (${asksReady ? `${asksReady}개 가능` : asksOpen})` : ''}`} onPress={() => setView('asks')} />
      </View>
      {g.extras.castle.open && (
        <View style={{ flex: 1 }}>
          <YellowButton label="왕국 이야기" onPress={onRoyal} />
        </View>
      )}
    </View>
  )
  if (view === 'daily') {
    const e = entries[dayPage]
    return (
      <Modal maxWidth={400} onClose={onClose}>
        {tabs}
        <View style={[styles.diary, pinkUi && styles.diaryPink]}>
          <View style={styles.rings}>
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <View key={k} style={styles.ring} />
            ))}
          </View>
          {e ? (
            <>
              <View style={[styles.diaryHead, { flexDirection: 'row', alignItems: 'center' }]}>
                <T bold style={[styles.diaryDate, { flex: 1 }]}>{e.kind === 'season' ? `${e.weather} 결산 · Day ${e.day}` : `Day ${e.day} · 날씨: ${e.weather}`}</T>
                {e.mood && <MoodFace mood={e.mood} k={1.5} />}
              </View>
              <Badges badges={e.badges ?? []} />
              <View style={[styles.picFrame, styles.doodles]}>
                {e.doodles.length ? e.doodles.map((d, k) => <Sprite key={k} name={d} size={48} style={{ transform: [{ rotate: `${((k * 37) % 3) * 6 - 6}deg` }] }} />) : <T style={{ fontSize: 28 }}>{e.weather === '비' ? '☔' : e.weather === '눈' ? '⛄' : '☀'}</T>}
              </View>
              <Writing key={`dw${dayPage}`} lines={e.lines} fresh={false} onDone={() => {}} />
              {e.stamp && <TeacherStamp kind={e.stamp} />}
            </>
          ) : (
            <T style={styles.after}>아직 쓴 일기가 없어요. 하루를 마치고 잠들면 오늘 한 일이 일기로 써져요.</T>
          )}
          <View style={styles.pager}>
            <Pressable disabled={dayPage <= 0} onPress={() => setDayPage((p) => p - 1)} hitSlop={8} accessibilityRole="button" accessibilityLabel="앞 날">
              <T bold style={[styles.arrow, dayPage <= 0 && { opacity: 0.25 }]}>◀</T>
            </Pressable>
            <T style={{ fontSize: 11, color: colors.muted }}>{entries.length ? `${dayPage + 1} / ${entries.length}` : ''}</T>
            <Pressable disabled={dayPage >= entries.length - 1} onPress={() => setDayPage((p) => p + 1)} hitSlop={8} accessibilityRole="button" accessibilityLabel="다음 날">
              <T bold style={[styles.arrow, dayPage >= entries.length - 1 && { opacity: 0.25 }]}>▶</T>
            </Pressable>
          </View>
        </View>
        {bottom}
      </Modal>
    )
  }
  if (view === 'calendar') {
    // 이번 계절 (또는 고른 일기의 계절) 28칸 달력: 날씨 점 · 기분 스티커, 누르면 그날 일기.
    const anchor = entries[dayPage]?.day ?? g.day
    const start = Math.floor((anchor - 1) / 28) * 28 + 1
    const byDay = new Map<number, number>()
    entries.forEach((en, k) => en.kind !== 'season' && byDay.set(en.day, k))
    const seasonName = ['봄', '여름', '가을', '겨울'][Math.floor((start - 1) / 28) % 4]
    return (
      <Modal maxWidth={420} onClose={onClose}>
        {tabs}
        <T bold style={{ fontSize: 14, color: '#5a4024' }}>{seasonName} · Day {start} ~ {start + 27}</T>
        <View style={styles.calendar}>
          {Array.from({ length: 28 }, (_, k) => {
            const d = start + k
            const idx = byDay.get(d)
            const en: DiaryEntry | undefined = idx !== undefined ? entries[idx] : undefined
            return (
              <Pressable key={d} disabled={!en} onPress={() => (setDayPage(idx!), setView('daily'))} style={[styles.calCell, d === g.day && styles.calToday]}>
                <T style={{ fontSize: 9, color: colors.muted }}>{d}</T>
                {en?.mood ? <MoodFace mood={en.mood} k={1} /> : <View style={{ height: 14 }} />}
                {en && <View style={{ width: 8, height: 4, backgroundColor: WEATHER_DOT[en.weather] ?? '#ffc83a' }} />}
              </Pressable>
            )
          })}
        </View>
        <View style={styles.pager}>
          <Pressable disabled={start <= 1} onPress={() => { const k = entries.findIndex((en) => en.day >= start - 28); if (k >= 0) setDayPage(k) }} hitSlop={8} accessibilityRole="button" accessibilityLabel="앞 계절">
            <T bold style={[styles.arrow, start <= 1 && { opacity: 0.25 }]}>◀</T>
          </Pressable>
          <Pressable onPress={() => { const k = entries.findIndex((en) => en.day >= start + 28); if (k >= 0) setDayPage(k) }} hitSlop={8} accessibilityRole="button" accessibilityLabel="다음 계절">
            <T bold style={styles.arrow}>▶</T>
          </Pressable>
        </View>
        {bottom}
      </Modal>
    )
  }
  if (view === 'gallery') {
    const total = fresh !== null ? fresh + 1 : read
    return (
      <Modal maxWidth={420} onClose={onClose}>
        {tabs}
        <View style={styles.gallery}>
          {MAIN.map((b, i) => {
            const open = i < total
            return (
              <Pressable key={i} disabled={!open} onPress={() => (setPage(i), setView('diary'))} accessibilityRole="button" style={({ pressed }) => [styles.thumb, pressed && { opacity: 0.6 }]}>
                <View style={[styles.picFrame, !open && { opacity: 0.35 }]}>
                  {open ? <Image source={diaryArt[i]} contentFit="fill" style={{ width: '100%', aspectRatio: 96 / 60 }} /> : <View style={{ width: '100%', aspectRatio: 96 / 60, alignItems: 'center', justifyContent: 'center' }}><T bold style={{ fontSize: 20, color: colors.muted }}>?</T></View>}
                </View>
                <T bold numberOfLines={1} style={{ fontSize: 10, color: open ? '#5a4024' : colors.muted, textAlign: 'center' }}>{open ? b.title : '아직 안 써진 장'}{i === fresh ? ' · NEW' : ''}</T>
              </Pressable>
            )
          })}
        </View>
        {fresh === null && MAIN[read] && <T style={{ fontSize: 10, color: colors.muted, textAlign: 'center' }}>다음 장은… {MAIN[read].hint}</T>}
        {bottom}
      </Modal>
    )
  }
  if (view === 'asks') {
    return (
      <Modal maxWidth={420} onClose={() => setView('diary')}>
        <T bold style={{ fontSize: 17, color: '#5a4024' }}>이웃 부탁</T>
        <View style={styles.box}>
          {g.talesOpen.length === 0 && <T style={{ fontSize: 11, color: colors.muted }}>다른 섬으로 다리를 놓으면 이웃들이 찾아와요.</T>}
          {g.talesOpen.map((t) => {
            const fin = done.includes(t.id)
            const ready = !fin && t.needs.every((x) => g.needHave(x) >= x.n)
            return (
              <Pressable key={t.id} onPress={() => setView({ tale: t.id })} accessibilityRole="button" style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}>
                <T style={{ flex: 1, fontSize: 12, color: fin ? colors.muted : colors.text }}>{t.title}</T>
                <T bold style={{ fontSize: 11, color: fin ? colors.muted : ready ? '#4f8a2a' : '#a0603a' }}>{fin ? '해결 ✓' : ready ? '건네줄 수 있어요 ›' : '부탁 보기 ›'}</T>
              </Pressable>
            )
          })}
        </View>
        <View style={{ alignSelf: 'stretch' }}>
          <YellowButton label="일기장으로" onPress={() => setView('diary')} />
        </View>
      </Modal>
    )
  }

  const b = MAIN[page]
  const isFresh = page === fresh && !written
  const total = fresh !== null ? fresh + 1 : read
  const nextHint = fresh === null ? MAIN[read]?.hint : null
  const dayOf = days[page] ?? (page === fresh ? g.day : null)
  return (
    <Modal maxWidth={400} onClose={onClose}>
      {tabs}
      <View style={[styles.diary, pinkUi && styles.diaryPink]}>
        <View style={styles.rings}>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <View key={k} style={styles.ring} />
          ))}
        </View>
        <View style={styles.diaryHead}>
          <T bold style={styles.diaryDate}>{dayOf ? `Day ${dayOf}` : ''} · 날씨: {b.weather}</T>
          <T bold style={styles.diaryTitle}>제목: {b.title}</T>
        </View>
        <Drawing key={`d${page}`} i={page} fresh={isFresh} />
        <Writing
          key={`w${page}`}
          lines={b.diary}
          fresh={isFresh}
          onDone={() => {
            if (page === fresh && !written) {
              setWritten(true)
              g.readMain()
            }
          }}
        />
        {page === fresh && written && <T bold style={{ fontSize: 11, color: '#4f8a2a', textAlign: 'right' }}>참 잘했어요 · {b.gold}G · 다이아 {b.diamonds}개</T>}
        <View style={styles.pager}>
          <Pressable disabled={page <= 0} onPress={() => setPage((p) => p - 1)} hitSlop={8} accessibilityRole="button" accessibilityLabel="앞 장">
            <T bold style={[styles.arrow, page <= 0 && { opacity: 0.25 }]}>◀</T>
          </Pressable>
          <T style={{ fontSize: 11, color: colors.muted }}>{page + 1} / {total}</T>
          <Pressable disabled={page >= total - 1} onPress={() => setPage((p) => p + 1)} hitSlop={8} accessibilityRole="button" accessibilityLabel="다음 장">
            <T bold style={[styles.arrow, page >= total - 1 && { opacity: 0.25 }]}>▶</T>
          </Pressable>
        </View>
        {nextHint && page === total - 1 && <T style={{ fontSize: 10, color: colors.muted, textAlign: 'center' }}>다음 장은… {nextHint}</T>}
      </View>
      {bottom}
    </Modal>
  )
}

/** 잠들기 전: 오늘 일기가 빠르게 써지고 (기분 · 도장까지), 다 쓰면 잠깐 뒤 onDone. 누르면 바로 넘어간다. */
export function DiaryWriteOverlay({ entry, onDone }: { entry: DiaryEntry; onDone: () => void }) {
  const full = entry.lines.join('\n')
  const [n, setN] = useState(0)
  const pinkUi = useUiPink()
  useEffect(() => {
    if (n >= full.length) {
      const id = setTimeout(onDone, 1100)
      return () => clearTimeout(id)
    }
    const id = setTimeout(() => setN((v) => Math.min(full.length, v + 2)), full[n] === '\n' ? 120 : 22)
    return () => clearTimeout(id)
  }, [n, full, onDone])
  const shown = full.slice(0, n).split('\n')
  return (
    <Pressable onPress={onDone} accessibilityRole="button" accessibilityLabel="일기 건너뛰기" style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(20,16,40,0.55)', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 70 }]}>
      <View style={[styles.diary, pinkUi && styles.diaryPink, { width: '100%', maxWidth: 380 }]}>
        <View style={styles.rings}>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <View key={k} style={styles.ring} />
          ))}
        </View>
        <View style={[styles.diaryHead, { flexDirection: 'row', alignItems: 'center' }]}>
          <T bold style={[styles.diaryDate, { flex: 1 }]}>오늘의 일기 · Day {entry.day} · 날씨: {entry.weather}</T>
          {entry.mood && n >= full.length && <MoodFace mood={entry.mood} k={1.5} />}
        </View>
        <Badges badges={entry.badges ?? []} />
        <View style={styles.paperLines}>
          {entry.lines.map((_, k) => (
            <T key={k} style={styles.diaryText}>{shown[k] ?? ''}{k === shown.length - 1 && n < full.length ? '▌' : ''}</T>
          ))}
        </View>
        {entry.stamp && n >= full.length && <TeacherStamp kind={entry.stamp} />}
        <T style={{ fontSize: 10, color: colors.muted, textAlign: 'center' }}>누르면 넘어가요</T>
      </View>
    </Pressable>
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
  diary: { alignSelf: 'stretch', gap: 6, padding: 10, paddingTop: 14, backgroundColor: '#fffaf0', borderWidth: 2, borderColor: '#e8d4b0' },
  rings: { position: 'absolute', top: -6, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between' },
  ring: { width: 6, height: 12, backgroundColor: '#c8b090', borderWidth: 1, borderColor: '#8a6a4a' },
  diaryHead: { borderBottomWidth: 2, borderColor: '#f0a0a0', paddingBottom: 4, gap: 2 },
  diaryDate: { fontSize: 11, color: '#8a6a4a' },
  diaryTitle: { fontSize: 15, color: '#5a3a2a' },
  picFrame: { borderWidth: 3, borderColor: '#d8b888', overflow: 'hidden' },
  paperLines: { gap: 0 },
  diaryText: { fontSize: 13, lineHeight: 24, color: '#4a3a5a', borderBottomWidth: 1, borderColor: '#d8e4f0', minHeight: 24 },
  pager: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, marginTop: 2 },
  arrow: { fontSize: 16, color: '#a0603a' },
  tabs: { alignSelf: 'stretch', flexDirection: 'row', gap: 4 },
  diaryPink: { backgroundColor: '#fff0f6', borderColor: '#f4b8d0' },
  stamp: { position: 'absolute', right: 12, bottom: 40, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 2, borderColor: '#d8344a', backgroundColor: 'rgba(255,250,240,0.85)', transform: [{ rotate: '-12deg' }] },
  badge: { paddingHorizontal: 6, paddingVertical: 1, backgroundColor: '#e8706a' },
  calendar: { alignSelf: 'stretch', flexDirection: 'row', flexWrap: 'wrap', gap: 3, justifyContent: 'center' },
  calCell: { width: '13%', aspectRatio: 0.9, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 2, backgroundColor: '#fffaf0', borderWidth: 1, borderColor: '#e8d4b0' },
  calToday: { borderColor: '#e8706a', borderWidth: 2 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 5, backgroundColor: '#f4e6c8', borderWidth: 2, borderColor: '#e0cca0' },
  tabOn: { backgroundColor: '#ffd98a', borderColor: '#c8a050' },
  doodles: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 4, padding: 8, minHeight: 72, backgroundColor: '#fffdf4' },
  gallery: { alignSelf: 'stretch', flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  thumb: { width: '31%', gap: 2 },
  me: { backgroundColor: '#eef8e0', borderColor: '#c4dca0' },
})
