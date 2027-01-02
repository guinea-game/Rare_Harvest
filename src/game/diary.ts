// 매일 일기: 하루 동안 한 일을 세어 두었다가 잠들 때 그날 일기 한 장을 쓴다 (아이가 쓴 그림일기 말투).
// 날씨 · 심은 것 · 거둔 것 · 물 준 횟수 · 낚은 물고기 · 반짝이는 작물 · 번 돈 · 쓴 돈 · 그날 있었던 일 (축제 · 날씨 · 이벤트 · 몬스터 · 이야기) ·
// 온 편지 · 이야기 나눈 이웃. 기분 스티커 · 기념일 리본. 숫자나 보상 같은 기록 말투는 쓰지 않고, 짧은 문단으로. 계절이 끝나면 결산 한 장, 7일 연속이면 상.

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
  /** 판 횟수 · 읽은 편지 수 (오늘의 할 일). */
  sold: number
  mailRead: number
  /** 그림 칸에 그릴 것 (심은 · 거둔 · 낚은 것). */
  doodles: SpriteName[]
}
export const emptyTally = (): DayTally => ({ planted: {}, harvested: {}, watered: 0, tilled: 0, fish: [], rare: [], spent: 0, mail: [], talked: [], badges: [], sold: 0, mailRead: 0, doodles: [] })

export type Mood = 'happy' | 'proud' | 'smile' | 'sleepy' | 'cry'
export type DiaryStats = { harvest: number; rare: number; fish: number; earned: number; spent: number }
export type DiaryEntry = {
  day: number
  weather: string
  lines: string[]
  doodles: SpriteName[]
  /** 기분 스티커 · 선생님 도장 · 기념일 리본 · 숫자 (계절 결산용). 계절 결산 장은 kind 'season'. */
  mood?: Mood
  /** 아무것도 안 한 날. */
  idle?: boolean
  badges?: string[]
  stats?: DiaryStats
  kind?: 'day' | 'season' | 'main'
  /** 큰 줄기 장이면 그 그림 번호 (diary_0~4). */
  art?: number
}
/** 일기장에 남겨 두는 장 수. */
export const DIARY_MAX = 140
/** 이만큼 연달아 부지런한 날이면 상 (다이아 하나). */
export const STREAK_DAYS = 7

const pick = <T,>(xs: T[], seed: number) => xs[Math.abs(seed) % xs.length]
const sum = (r: Record<string, number>) => Object.values(r).reduce((a, b) => a + b, 0)
/** 받침이 있으면 true (한글이 아니면 숫자 · 영어 끝소리로 대충). */
const batchim = (w: string) => {
  const c = w.trim().slice(-1)
  const code = c.charCodeAt(0)
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 !== 0
  return '013678'.includes(c)
}
/** 조사: josa('감자', '을', '를') → '감자를'. */
const josa = (w: string, a: string, b: string) => `${w}${batchim(w) ? a : b}`
/** '감자 5개, 당근 2개' 처럼 많은 것부터 둘까지 (나머지는 '…도'). */
const things = (r: Record<string, number>, unit: string) => {
  const xs = Object.entries(r).sort((a, b) => b[1] - a[1])
  const head = xs.slice(0, 2).map(([n, k]) => `${n} ${k}${unit}`)
  return xs.length > 2 ? `${head.join(', ')}, 그 밖에 ${xs.length - 2}가지` : head.join('랑 ')
}

/** 그날 기록 한 줄 → 일기 문장 (보상 · 숫자 같은 건 빼고 있었던 일만). 일기에 쓸 일이 아니면 null. */
export function eventLine(who: string, text: string): string | null {
  const map: Record<string, string> = {
    까마귀: '까마귀가 밭에 내려앉아서 한참 쫓아냈다.',
    '황금 나비': '밭 위로 황금빛 나비가 날아다녔다. 좋은 일이 생기려나.',
    별똥별: '별똥별이 떨어지는 걸 봤다. 소원을 빌 틈도 없었다.',
    '떠돌이 상인': '떠돌이 상인이 수레를 끌고 찾아왔다.',
    눈사람: '누가 밭에 눈사람을 세워 놓고 갔다.',
    '황금 물고기': '연못에 황금 물고기가 나타났다.',
    늑대: '늑대가 목장 근처를 어슬렁거려서 마음을 졸였다.',
    '길 잃은 양': '길 잃은 양 한 마리가 찾아왔다.',
    경매장: '경매장에서 작물을 생각보다 비싸게 팔았다.',
    '낚시 대회': '어장에서 낚시 대회가 열렸다.',
  }
  if (map[who]) return map[who]
  if (who === '농사 일지') {
    const bridge = text.match(/(\S+?)(?:으로|로) 다리를 놓았다/)
    if (bridge) return `드디어 ${josa(bridge[1], '으로', '로')} 가는 다리가 생겼다.`
    if (text.includes('연금술 공방 문을 열었다')) return '농장에 연금술 공방을 열었다. 고글 쓴 기술자 아가씨가 반겨 줬다.'
    if (text.includes('개간')) return '밭을 한 칸 더 넓혔다.'
    if (text.includes('나타나기 시작')) return '어디선가 이상한 녀석들이 나타나기 시작했다는 소문을 들었다.'
    return null
  }
  if (who === '하늘섬 이야기' && text.includes('해결')) {
    const t = text.match(/「([^」]+)」/)
    return t ? `이웃 부탁을 하나 해결했다. (${t[1]})` : '이웃 부탁을 하나 해결했다.'
  }
  if (who === '광장' && text.includes('품평회')) return '광장 품평회에 작물을 내 봤다.'
  if (who === '연금술 공방' && text.includes('강아지가 되었다')) return `공방에서 강아지 둘을 합쳤다. ${text.replace(/ \(.*\)$/, '')}`
  if (text.includes('길들여져')) return `${josa(who, '이', '가')} 드디어 마음을 열었다. 이제 같이 산다.`
  if (text.includes('나타났') || text.includes('찾아왔')) return `${josa(who, '이', '가')} 놀러 왔다.`
  return null
}

/** 그날 일기: 짧은 문단 두셋. events: 그날 기록 (who · text). */
export function composeDiary(t: DayTally, o: { day: number; rain: boolean; winter: boolean; special: string | null; earned: number; events: { who: string; text: string }[] }): Omit<DiaryEntry, 'day' | 'doodles'> {
  const weather = o.special ?? (o.rain ? (o.winter ? '눈' : '비') : '맑음')
  // 공방 합성은 여러 번이어도 한 줄로 (성공 · 실패 수, 가장 좋은 결과 하나).
  const isBrew = (e: { who: string; text: string }) => e.who === '연금술 공방' && (e.text.includes('개로') || e.text.includes('합성 실패'))
  const brews = o.events.filter(isBrew)
  const wins = brews.filter((e) => e.text.includes('만들었다'))
  const brewLine = brews.length
    ? wins.length
      ? `공방에 작물을 ${brews.length}번 맡겼다. ${(() => {
          const m = wins[wins.length - 1].text.match(/개로 (.+?) \d+개를/)
          return m ? `${josa(m[1], '을', '를')} 얻었다!` : '성공했다!'
        })()}${brews.length > wins.length ? ` (${brews.length - wins.length}번은 펑 하고 실패)` : ''}`
      : `공방에 작물을 ${brews.length}번 맡겼는데 전부 펑 하고 실패했다. 다음엔 꼭…`
    : null
  const happen = [...new Set([...(brewLine ? [brewLine] : []), ...o.events.filter((e) => !isBrew(e)).map((e) => eventLine(e.who, e.text))].filter((x): x is string => !!x))].slice(0, 3)
  const work = sum(t.planted) + sum(t.harvested) + t.watered + t.fish.length + t.rare.length + t.tilled
  const idle = work === 0 && o.earned === 0 && t.spent === 0 && happen.length === 0
  const stats: DiaryStats = { harvest: sum(t.harvested), rare: t.rare.length, fish: t.fish.length, earned: o.earned, spent: t.spent }
  const seed = o.day * 13

  // 첫 문단: 날씨와 아침.
  let first: string
  if (o.special === '무지개') first = '비가 그치더니 무지개가 떴다.'
  else if (o.special === '폭풍') first = '밤새 폭풍이 불어서 밭이 엉망이 됐다.'
  else if (o.special === '폭염') first = '숨이 턱 막히게 더운 날이었다.'
  else if (o.special === '안개') first = '아침부터 안개가 자욱해서 섬 끝이 안 보였다.'
  else if (o.rain) first = o.winter ? pick(['눈이 펑펑 내렸다.', '하루 종일 눈이 소복소복 쌓였다.'], seed) : pick(['하루 종일 비가 왔다.', '빗소리에 잠이 깼다. 비는 저녁까지 그치지 않았다.'], seed)
  else first = pick(['날이 맑았다.', '하늘이 쨍하니 파랬다.', '바람이 선선하고 날이 좋았다.'], seed)

  if (idle) {
    const rest = o.rain ? '밖에 나갈 엄두가 안 나서 하루 종일 집에서 뒹굴었다. 가끔은 이런 날도 있어야지.' : '오늘은 아무것도 안 했다. 그냥 구름 구경만 했다. 나쁘지 않았다.'
    const visit = t.talked.length ? ` ${josa(t.talked[0], '이', '가')} 놀러 와서 한참 수다를 떨다 갔다.` : ''
    return { weather, lines: [`${first} ${rest}${visit}`], mood: 'sleepy', badges: t.badges, stats, kind: 'day' }
  }
  if (t.mail.length) first += ` 아침에 ${josa(t.mail[0].from, '이', '가')} 보낸 편지가 와 있었다. "${t.mail[0].line}"`

  // 둘째 문단: 한 일.
  const did: string[] = []
  const field: string[] = []
  if (t.tilled) field.push(`밭을 ${t.tilled}칸 갈고`)
  if (Object.keys(t.planted).length) field.push(`${josa(things(t.planted, '포기'), '을', '를')} 심었다`)
  else if (field.length) field[field.length - 1] = field[field.length - 1].replace(/고$/, '았다')
  if (field.length) did.push(`${field.join(' ')}.`)
  if (t.watered && !o.rain) did.push(t.watered >= 8 ? `물을 ${t.watered}번이나 줬더니 팔이 뻐근하다.` : '물도 줬다.')
  if (Object.keys(t.harvested).length) did.push(`${josa(things(t.harvested, '개'), '을', '를')} 거뒀다.`)
  if (t.rare.length) did.push(t.rare.length === 1 ? `그런데 그중 하나가 반짝반짝 빛났다. 「${t.rare[0]}」라고 한다. 신기하다.` : `반짝이는 게 ${t.rare.length}개나 나왔다. 「${t.rare[0]}」 같은 것들. 오늘 운이 좋았다.`)
  if (t.fish.length) did.push(t.fish.length === 1 ? `낚시를 가서 ${t.fish[0]}짜리를 낚았다.` : `낚시를 가서 ${t.fish.length}마리를 낚았다. 제일 기억에 남는 건 ${t.fish[0]}.`)
  if (t.talked.length) did.push(`${t.talked.slice(0, 2).join(', ')}와 이야기를 나눴다.`)
  const second = did.join(' ')

  // 셋째 문단: 있었던 일과 돈, 마무리.
  const tail: string[] = [...happen]
  if (o.earned > 0 && t.spent > 0) tail.push(`${o.earned.toLocaleString()}G를 벌고 ${t.spent.toLocaleString()}G를 썼다.`)
  else if (o.earned > 0) tail.push(o.earned >= 1000 ? `오늘 번 돈은 ${o.earned.toLocaleString()}G. 꽤 쏠쏠했다.` : `${o.earned.toLocaleString()}G를 벌었다.`)
  else if (t.spent > 0) tail.push(t.spent >= 1000 ? `${t.spent.toLocaleString()}G나 썼다. 지갑이 가볍다.` : `${t.spent.toLocaleString()}G를 썼다.`)
  const busy = work >= 20
  tail.push(t.rare.length ? pick(['기분 좋게 잠들 수 있을 것 같다.', '내일은 또 뭐가 나올까.'], seed) : busy ? pick(['바쁜 하루였다. 금방 잠들 것 같다.', '몸은 피곤한데 뿌듯하다.'], seed) : pick(['평범하고 괜찮은 하루였다.', '오늘은 여기까지.', '내일은 뭘 해 볼까.'], seed))

  const mood: Mood = t.rare.length ? 'happy' : t.spent > Math.max(1000, o.earned * 2) ? 'cry' : busy || o.earned >= 1500 ? 'proud' : 'smile'
  return { weather, lines: [first, second, tail.join(' ')].filter(Boolean), mood, badges: t.badges, stats, kind: 'day' }
}

/** 오늘까지 연달아 부지런했던 날 수 (오늘 포함). */
export function streakOf(entries: DiaryEntry[], todayBusy: boolean) {
  if (!todayBusy) return 0
  let n = 1
  for (let i = entries.length - 1; i >= 0; i--) {
    const e = entries[i]
    if (e.kind === 'season') continue
    if (e.idle || e.mood === 'sleepy') break
    n++
  }
  return n
}

/** 계절 결산 한 장: 그 계절의 매일 일기를 모아 숫자로. */
export function seasonSummary(entries: DiaryEntry[], season: string, day: number): DiaryEntry {
  const days = entries.filter((e) => e.kind !== 'season')
  const s = days.reduce((a, e) => ({ harvest: a.harvest + (e.stats?.harvest ?? 0), rare: a.rare + (e.stats?.rare ?? 0), fish: a.fish + (e.stats?.fish ?? 0), earned: a.earned + (e.stats?.earned ?? 0), spent: a.spent + (e.stats?.spent ?? 0) }), { harvest: 0, rare: 0, fish: 0, earned: 0, spent: 0 })
  const rainy = days.filter((e) => e.weather === '비' || e.weather === '눈').length
  const lazy = days.filter((e) => e.idle || e.mood === 'sleepy').length
  const lines = [
    `${season}이 끝났다. 이번 ${season} 동안 일기를 ${days.length}장 썼다.`,
    `작물을 ${s.harvest.toLocaleString()}개 거뒀고, 반짝이는 작물은 ${s.rare}개 나왔다.`,
    ...(s.fish ? [`물고기는 ${s.fish}마리 낚았다.`] : []),
    `돈은 ${s.earned.toLocaleString()}G 벌고 ${s.spent.toLocaleString()}G 썼다.`,
    `비 오는 날이 ${rainy}번, 빈둥거린 날이 ${lazy}번이었다.`,
    s.rare >= 5 ? '반짝이는 계절이었다. 다음 계절도 기대된다.' : lazy > days.length / 2 ? '좀 많이 쉬었다. 다음 계절엔 힘내자.' : '알찬 계절이었다. 다음 계절도 잘 부탁해.',
  ]
  return { day, weather: season, lines, doodles: [], mood: s.rare >= 5 ? 'happy' : 'proud', badges: [`${season} 결산`], stats: s, kind: 'season' }
}
