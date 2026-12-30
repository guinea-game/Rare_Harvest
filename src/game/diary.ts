// 매일 일기: 하루 동안 한 일을 세어 두었다가 잠들 때 그날 일기 한 장을 쓴다 (아이가 쓴 그림일기 말투).
// 날씨 · 심은 것 · 거둔 것 · 물 준 횟수 · 낚은 물고기 · 반짝이는 작물 · 번 돈 · 쓴 돈 · 그날 있었던 일 (축제 · 날씨 · 이벤트 · 몬스터 · 이야기) ·
// 온 편지 · 이야기 나눈 이웃. 기분 스티커 · 선생님 도장 · 기념일 리본. 계절이 끝나면 결산 한 장, 7일 연속이면 상.

import type { SpriteName } from './data'

/** 하루 동안 센 것. */
export type DayTally = {
  planted: Record<string, number>
  harvested: Record<string, number>
  watered: number
  tilled: number
  fish: string[]
  rare: string[]
  spent: number
  /** 오늘 아침에 온 편지 (보낸 사람 · 첫 문장). */
  mail: { from: string; line: string }[]
  /** 이야기 나눈 이웃. */
  talked: string[]
  /** 기념일 리본 (첫 수확 · 레벨 업 · 새 다리 · N일째). */
  badges: string[]
  /** 그림 칸에 그릴 것 (심은 · 거둔 · 낚은 것). */
  doodles: SpriteName[]
}
export const emptyTally = (): DayTally => ({ planted: {}, harvested: {}, watered: 0, tilled: 0, fish: [], rare: [], spent: 0, mail: [], talked: [], badges: [], doodles: [] })

export type Mood = 'happy' | 'proud' | 'smile' | 'sleepy' | 'cry'
export type DiaryStats = { harvest: number; rare: number; fish: number; earned: number; spent: number }
export type DiaryEntry = {
  day: number
  weather: string
  lines: string[]
  doodles: SpriteName[]
  /** 기분 스티커 · 선생님 도장 · 기념일 리본 · 숫자 (계절 결산용). 계절 결산 장은 kind 'season'. */
  mood?: Mood
  stamp?: 'good' | 'cheer' | null
  badges?: string[]
  stats?: DiaryStats
  kind?: 'day' | 'season'
}
/** 일기장에 남겨 두는 장 수. */
export const DIARY_MAX = 140
/** 이만큼 연달아 부지런한 날이면 상 (다이아 하나). */
export const STREAK_DAYS = 7

const list = (r: Record<string, number>) =>
  Object.entries(r)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name, n]) => `${name} ${n}개`)
    .join(', ')
const pick = <T,>(xs: T[], seed: number) => xs[Math.abs(seed) % xs.length]
const sum = (r: Record<string, number>) => Object.values(r).reduce((a, b) => a + b, 0)

/** 그날 일기. events: 그날 기록 중 있었던 일의 문장 (축제 · 이벤트 · 몬스터 · 다리 · 이야기 · 경매 …). */
export function composeDiary(t: DayTally, o: { day: number; rain: boolean; winter: boolean; special: string | null; earned: number; events: string[] }): Omit<DiaryEntry, 'day' | 'doodles'> {
  const weather = o.special ?? (o.rain ? (o.winter ? '눈' : '비') : '맑음')
  const lines: string[] = []
  const work = sum(t.planted) + sum(t.harvested) + t.watered + t.fish.length + t.rare.length + t.tilled
  const busy = work > 0 || o.earned > 0 || t.spent > 0 || o.events.length > 0
  const stats: DiaryStats = { harvest: sum(t.harvested), rare: t.rare.length, fish: t.fish.length, earned: o.earned, spent: t.spent }
  // 날씨 한 줄
  if (o.special === '무지개') lines.push('하늘에 무지개가 떴다. 소원을 빌었다.')
  else if (o.special === '폭풍') lines.push('폭풍이 불었다. 작물들이 다 누워 버렸다.')
  else if (o.special === '폭염') lines.push('너무 더웠다. 땀이 줄줄 났다.')
  else if (o.special === '안개') lines.push('안개가 잔뜩 껴서 앞이 잘 안 보였다.')
  else if (o.rain) lines.push(o.winter ? '하루 종일 눈이 펑펑 왔다.' : '하루 종일 비가 왔다.')
  else lines.push(pick(['날씨가 맑았다.', '해가 쨍쨍했다.', '하늘이 파랗고 구름이 둥실 떠 있었다.'], o.day))
  if (!busy) {
    lines.push(o.rain ? (o.winter ? '눈이 와서 아무것도 안 했다. 창밖만 봤다.' : '비가 와서 아무것도 안 했다. 빗소리를 들으며 뒹굴었다.') : '오늘은 아무것도 안 하고 빈둥거렸다. 그것도 나쁘지 않다.')
    if (t.talked.length) lines.push(`${t.talked[0]}이(가) 놀러 와서 수다를 떨었다.`)
    return { weather, lines, mood: 'sleepy', stamp: 'cheer', badges: t.badges, stats, kind: 'day' }
  }
  for (const m of t.mail.slice(0, 1)) lines.push(`${m.from}에게서 편지가 왔다. "${m.line}"`)
  for (const e of o.events.slice(0, 3)) lines.push(e)
  if (t.tilled) lines.push(`밭을 ${t.tilled}칸 갈았다.`)
  if (Object.keys(t.planted).length) lines.push(`${list(t.planted)}을(를) 심었다.`)
  if (t.watered && !o.rain) lines.push(`물을 ${t.watered}번 줬다. 팔이 아프다.`)
  if (Object.keys(t.harvested).length) lines.push(`${list(t.harvested)}을(를) 거뒀다.`)
  for (const r of t.rare.slice(0, 2)) lines.push(`반짝이는 「${r}」이(가) 나왔다! 깜짝 놀랐다.`)
  if (t.fish.length) lines.push(`물고기를 ${t.fish.length}마리 낚았다. ${t.fish.slice(0, 2).join(', ')}${t.fish.length > 2 ? ' 등' : ''}.`)
  if (t.talked.length) lines.push(`${t.talked.slice(0, 2).join(', ')}와(과) 이야기를 나눴다.`)
  if (o.earned > 0) lines.push(`돈을 ${o.earned.toLocaleString()}G 벌었다.${o.earned >= 1000 ? ' 부자가 된 기분이다.' : ''}`)
  if (t.spent > 0) lines.push(`돈을 ${t.spent.toLocaleString()}G 썼다.${t.spent >= 1000 ? ' 지갑이 가벼워졌다.' : ''}`)
  lines.push(pick(['내일도 열심히 해야지.', '피곤하다. 일찍 자야겠다.', '오늘도 수고했다, 나.', '재밌는 하루였다.'], o.day * 7 + lines.length))
  const mood: Mood = t.rare.length ? 'happy' : t.spent > Math.max(1000, o.earned * 2) ? 'cry' : work >= 25 || o.earned >= 1500 ? 'proud' : 'smile'
  const stamp = work >= 15 || t.rare.length || o.events.length >= 2 ? 'good' : null
  return { weather, lines: lines.slice(0, 9), mood, stamp, badges: t.badges, stats, kind: 'day' }
}

/** 오늘까지 연달아 부지런했던 날 수 (오늘 포함). */
export function streakOf(entries: DiaryEntry[], todayBusy: boolean) {
  if (!todayBusy) return 0
  let n = 1
  for (let i = entries.length - 1; i >= 0; i--) {
    const e = entries[i]
    if (e.kind === 'season') continue
    if (e.stamp === 'cheer') break
    n++
  }
  return n
}

/** 계절 결산 한 장: 그 계절의 매일 일기를 모아 숫자로. */
export function seasonSummary(entries: DiaryEntry[], season: string, day: number): DiaryEntry {
  const days = entries.filter((e) => e.kind !== 'season')
  const s = days.reduce((a, e) => ({ harvest: a.harvest + (e.stats?.harvest ?? 0), rare: a.rare + (e.stats?.rare ?? 0), fish: a.fish + (e.stats?.fish ?? 0), earned: a.earned + (e.stats?.earned ?? 0), spent: a.spent + (e.stats?.spent ?? 0) }), { harvest: 0, rare: 0, fish: 0, earned: 0, spent: 0 })
  const rainy = days.filter((e) => e.weather === '비' || e.weather === '눈').length
  const lazy = days.filter((e) => e.stamp === 'cheer').length
  const good = days.filter((e) => e.stamp === 'good').length
  const lines = [
    `${season}이 끝났다. 이번 ${season} 동안 일기를 ${days.length}장 썼다.`,
    `작물을 ${s.harvest.toLocaleString()}개 거뒀고, 반짝이는 작물은 ${s.rare}개 나왔다.`,
    ...(s.fish ? [`물고기는 ${s.fish}마리 낚았다.`] : []),
    `돈은 ${s.earned.toLocaleString()}G 벌고 ${s.spent.toLocaleString()}G 썼다.`,
    `비 오는 날이 ${rainy}번, 빈둥거린 날이 ${lazy}번, 참 잘했어요 도장은 ${good}개.`,
    s.rare >= 5 ? '반짝이는 계절이었다. 다음 계절도 기대된다.' : lazy > days.length / 2 ? '좀 많이 쉬었다. 다음 계절엔 힘내자.' : '알찬 계절이었다. 다음 계절도 잘 부탁해.',
  ]
  return { day, weather: season, lines, doodles: [], mood: s.rare >= 5 ? 'happy' : 'proud', stamp: good >= days.length / 2 ? 'good' : null, badges: [`${season} 결산`], stats: s, kind: 'season' }
}
