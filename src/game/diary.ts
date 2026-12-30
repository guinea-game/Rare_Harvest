// 매일 일기: 하루 동안 한 일을 세어 두었다가 잠들 때 그날 일기 한 장을 쓴다 (아이가 쓴 그림일기 말투).
// 날씨 · 심은 것 · 거둔 것 · 물 준 횟수 · 낚은 물고기 · 반짝이는 작물 · 번 돈 · 쓴 돈 · 그날 있었던 큰일 (기록) · 온 편지.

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
  /** 그림 칸에 그릴 것 (심은 · 거둔 · 낚은 것). */
  doodles: SpriteName[]
}
export const emptyTally = (): DayTally => ({ planted: {}, harvested: {}, watered: 0, tilled: 0, fish: [], rare: [], spent: 0, mail: [], doodles: [] })

export type DiaryEntry = { day: number; weather: string; lines: string[]; doodles: SpriteName[] }
/** 일기장에 남겨 두는 날 수. */
export const DIARY_MAX = 120

const list = (r: Record<string, number>) =>
  Object.entries(r)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name, n]) => `${name} ${n}개`)
    .join(', ')
const pick = <T,>(xs: T[], seed: number) => xs[Math.abs(seed) % xs.length]

/** 그날 일기 글. events: 그날 기록 중 큰일 (다리 · 해금 · 의뢰 · 이야기 · 경매 등) 의 문장. */
export function composeDiary(t: DayTally, o: { day: number; rain: boolean; winter: boolean; special: string | null; earned: number; events: string[] }): { weather: string; lines: string[] } {
  const weather = o.special ?? (o.rain ? (o.winter ? '눈' : '비') : '맑음')
  const lines: string[] = []
  const busy = Object.keys(t.planted).length + Object.keys(t.harvested).length + t.watered + t.fish.length + t.rare.length + t.tilled > 0 || o.earned > 0 || t.spent > 0 || o.events.length > 0
  // 날씨 한 줄
  if (o.special === '무지개') lines.push('하늘에 무지개가 떴다. 소원을 빌었다.')
  else if (o.special === '폭풍') lines.push('폭풍이 불었다. 작물들이 다 누워 버렸다.')
  else if (o.special === '폭염') lines.push('너무 더웠다. 땀이 줄줄 났다.')
  else if (o.special === '안개') lines.push('안개가 잔뜩 껴서 앞이 잘 안 보였다.')
  else if (o.rain) lines.push(o.winter ? '하루 종일 눈이 펑펑 왔다.' : '하루 종일 비가 왔다.')
  else lines.push(pick(['날씨가 맑았다.', '해가 쨍쨍했다.', '하늘이 파랗고 구름이 둥실 떠 있었다.'], o.day))
  if (!busy) {
    lines.push(o.rain ? (o.winter ? '눈이 와서 아무것도 안 했다. 창밖만 봤다.' : '비가 와서 아무것도 안 했다. 빗소리를 들으며 뒹굴었다.') : '오늘은 아무것도 안 하고 빈둥거렸다. 그것도 나쁘지 않다.')
    return { weather, lines }
  }
  for (const m of t.mail.slice(0, 1)) lines.push(`${m.from}에게서 편지가 왔다. "${m.line}"`)
  if (t.tilled) lines.push(`밭을 ${t.tilled}칸 갈았다.`)
  if (Object.keys(t.planted).length) lines.push(`${list(t.planted)}을(를) 심었다.`)
  if (t.watered && !o.rain) lines.push(`물을 ${t.watered}번 줬다. 팔이 아프다.`)
  if (Object.keys(t.harvested).length) lines.push(`${list(t.harvested)}을(를) 거뒀다.`)
  for (const r of t.rare.slice(0, 2)) lines.push(`반짝이는 「${r}」이(가) 나왔다! 깜짝 놀랐다.`)
  if (t.fish.length) lines.push(`물고기를 ${t.fish.length}마리 낚았다. ${t.fish.slice(0, 2).join(', ')}${t.fish.length > 2 ? ' 등' : ''}.`)
  for (const e of o.events.slice(0, 3)) lines.push(e)
  if (o.earned > 0) lines.push(`돈을 ${o.earned.toLocaleString()}G 벌었다.${o.earned >= 1000 ? ' 부자가 된 기분이다.' : ''}`)
  if (t.spent > 0) lines.push(`돈을 ${t.spent.toLocaleString()}G 썼다.${t.spent >= 1000 ? ' 지갑이 가벼워졌다.' : ''}`)
  lines.push(pick(['내일도 열심히 해야지.', '피곤하다. 일찍 자야겠다.', '오늘도 수고했다, 나.', '재밌는 하루였다.'], o.day * 7 + lines.length))
  return { weather, lines: lines.slice(0, 8) }
}
