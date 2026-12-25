// 농장 편지함: 친해진 사람(♥1 이상)이 아침마다 가끔 편지를 보낸다. 안부 · 선물 · 부탁 세 가지.
// 안부는 읽으면 마음 +1, 선물은 그 사람이 좋아하는 것을 나눠 주고, 부탁은 사흘 안에 보내 주면 골드와 마음 +3.

import type { Need, Want } from './castle'
import { FRIENDS, heartsOf, type Friend, type PersonId } from './friends'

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

const HELLO = [
  '요즘 어떻게 지내요? 농장 소식이 궁금해서 몇 자 적어요.',
  '오늘 하늘이 참 맑더라고요. 농부님 섬도 맑았으면 좋겠어요.',
  '지난번에 이야기 나눈 게 계속 생각나요. 또 놀러 와요.',
  '바쁘죠? 너무 무리하지 말고, 가끔 쉬어 가요.',
  '별일 없이 잘 지내고 있어요. 농부님도 그렇죠?',
]
const GIFT = ['지난번에 고마웠어요. 작은 걸 같이 보내요.', '마침 넉넉해서 나눠 드려요. 요긴하게 써 주세요.', '농부님 생각이 나서 챙겨 뒀어요.']
// {thing} 은 늘 'N개' 로 끝나서 조사는 가 · 를.
const ASK = ['부탁이 하나 있어요. {thing}가 필요한데, 혹시 있으면 보내 줄 수 있어요?', '{thing}를 구하고 있어요. 사흘 안에 보내 주면 꼭 사례할게요.', '급하게 {thing}가 필요해졌어요. 도와줄 수 있을까요?']

/** 오늘 편지를 보낼 사람: 마음이 클수록 자주 보낸다. 아무도 없으면 null. */
export function pickSender(friends: Partial<Record<PersonId, Friend>>, rnd: () => number): PersonId | null {
  const pool = (Object.keys(friends) as PersonId[]).flatMap((id) => Array(heartsOf(friends[id])).fill(id) as PersonId[])
  return pool.length ? pool[Math.floor(rnd() * pool.length)] : null
}

/** 편지 한 통 만들기. nameOf: 물건 이름, priceOf: 물건 값 (부탁 사례금). */
export function makeMail(id: number, from: PersonId, nameOf: (x: Need) => string, priceOf: (w: Want) => number, rnd: () => number, kind?: 'gift'): Mail {
  const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)]
  const f = FRIENDS[from]
  const goods = [...f.loves, ...f.likes].filter(mailable)
  const roll = rnd()
  if (goods.length && (kind === 'gift' || roll < 0.3)) {
    const w = pick(f.likes.filter(mailable).length ? f.likes.filter(mailable) : goods)
    const gift = { ...w, n: 1 + Math.floor(rnd() * 3) } as Need
    return { id, from, kind: 'gift', text: pick(GIFT), gift }
  }
  if (goods.length && roll < 0.6) {
    const w = pick(goods)
    const need = { ...w, n: 1 + Math.floor(rnd() * 3) } as Need
    const gold = Math.max(50, Math.round((priceOf(w) * need.n * 2.5) / 10) * 10)
    return { id, from, kind: 'ask', text: pick(ASK).replace('{thing}', `${nameOf(need)} ${need.n}개`), need, gold, daysLeft: ASK_DAYS }
  }
  return { id, from, kind: 'hello', text: pick(HELLO) }
}
