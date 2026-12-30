// 농장 편지함: 섬에서 만난 사람이 아침마다 가끔 편지를 보낸다 (♥0 이어도 온다). 안부 · 선물 · 부탁 세 가지.
// 안부는 읽으면 마음 +1, 선물은 그 사람이 좋아하는 것을 나눠 주고, 부탁은 사흘 안에 보내 주면 골드와 마음 +3.
// 글은 인사 + 본문 + 맺음을 따로 골라 잇는다 (글감은 mailText.ts). 사이와 말투에 따라 고르는 글이 다르고, 사람마다 자기 이야기도 있다.

import type { Need, Want } from './castle'
import { FRIENDS, heartsOf, type Friend, type PersonId } from './friends'
import { BOOKS, PERSONAL, VOICE } from './mailText'

export type Mail = {
  id: number
  from: PersonId
  kind: 'hello' | 'gift' | 'ask'
  text: string
  /** 선물: 동봉한 것 (받으면 사라진다). */
  gift?: Need
  /** 부탁: 바라는 것, 갚을 골드, 남은 날. */
  need?: Need
  gold?: number
  daysLeft?: number
  read?: boolean
}

/** 아침마다 편지가 올 확률, 편지함에 쌓이는 최대 수. */
export const MAIL_CHANCE = 0.35
export const MAIL_MAX = 6
export const ASK_DAYS = 3
/** 안부를 읽으면 · 부탁을 들어주면 오르는 마음 점수. */
export const HELLO_POINTS = 1
export const ASK_POINTS = 3

/** 편지로 오갈 수 있는 것: 창고에 넣고 뺄 수 있는 작물 · 광석 · 가공품만 (요리 · 물약은 상해서 안 부친다). */
const mailable = (w: Want) => w.kind === 'produce' || w.kind === 'ore' || w.kind === 'art'

/** 사이: 0 처음 (♥0) · 1 아는 사이 (♥1~2) · 2 친구 (♥3~4) · 3 단짝 (♥5). */
const tierOf = (f?: Friend) => [0, 1, 1, 2, 2, 3][heartsOf(f)]

/** 오늘 편지를 보낼 사람: 섬에서 만난 사람 중에서, 마음이 클수록 자주 보낸다 (♥0 이어도 보낸다). 아무도 없으면 null. */
export function pickSender(people: PersonId[], friends: Partial<Record<PersonId, Friend>>, rnd: () => number): PersonId | null {
  const pool = people.flatMap((id) => Array(heartsOf(friends[id]) + 1).fill(id) as PersonId[])
  return pool.length ? pool[Math.floor(rnd() * pool.length)] : null
}

/** 편지 한 통 만들기. nameOf: 물건 이름, priceOf: 물건 값 (부탁 사례금), season: 새 날의 계절. */
export function makeMail(id: number, from: PersonId, friend: Friend | undefined, season: string, nameOf: (x: Need) => string, priceOf: (w: Want) => number, rnd: () => number, kind?: 'gift', /** 부탁: 지금 내가 구할 수 있는 것만 (없으면 다 된다). */ canGet: (w: Want) => boolean = () => true): Mail {
  const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)]
  const f = FRIENDS[from]
  const book = BOOKS[VOICE[from] ?? 'p']
  const t = tierOf(friend)
  const write = (body: string) => [pick(book.open[t]), body, pick(book.close[t])].join(' ')
  const goods = [...f.loves, ...f.likes].filter(mailable)
  const roll = rnd()
  if (goods.length && (kind === 'gift' || roll < 0.3)) {
    const w = pick(f.likes.filter(mailable).length ? f.likes.filter(mailable) : goods)
    // 친하면 선물이 조금 넉넉하다 (♥0~2 1~2개 · ♥3 이상 2~3개).
    const gift = { ...w, n: 1 + (t >= 2 ? 1 : 0) + Math.floor(rnd() * 2) } as Need
    return { id, from, kind: 'gift', text: write(`${rnd() < 0.35 ? `${pick(PERSONAL[from])} ` : ''}${pick(book.gift[t])}`), gift }
  }
  const askable = goods.filter(canGet)
  if (askable.length && roll < 0.6) {
    const w = pick(askable)
    const need = { ...w, n: 1 + Math.floor(rnd() * 3) } as Need
    const gold = Math.max(20, Math.round((priceOf(w) * need.n * 1.5) / 10) * 10)
    return { id, from, kind: 'ask', text: write(pick(book.ask[t]).replace('{thing}', `${nameOf(need)} ${need.n}개`)), need, gold, daysLeft: ASK_DAYS }
  }
  // 안부: 절반은 그 사람 자기 이야기, 절반은 사이에 맞는 안부. 가끔 계절 한 줄이 앞에 붙는다.
  const main = rnd() < 0.5 ? pick(PERSONAL[from]) : pick(book.hello[t])
  const body = rnd() < 0.4 && book.season[season] ? `${pick(book.season[season])} ${main}` : main
  return { id, from, kind: 'hello', text: write(body) }
}
