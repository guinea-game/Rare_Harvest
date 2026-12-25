// 시장섬: 동료 마을에서 만든 요리 · 포션을 가게 세 칸에서 판다. 일꾼을 고용해야 팔리고, 방치하면 멈춘다.
// 손을 대야 하는 것: 진열대 채우기 (칸마다 8개), 값 정하기, 오늘의 유행 맞추기, 금고 걷기, 일꾼 일당 · 휴식, 단골 주문.

import type { FolkId } from '../assets'
import { itemPrice, type RecipeId, type Taste } from './companions'

export const MARKET_LEVEL = 30
export const MARKET_PRICE = 2500
export const SHOP_SLOTS = 3
export const SHELF_MAX = 8
export const CASH_MAX = 600
/** 일꾼이 이만큼 연달아 일하면 하루 쉰다. */
export const WORK_DAYS = 3
/** 일당이 이만큼 밀리면 그만둔다. */
export const UNPAID_QUIT = 2

/** 값: 시세의 배율과, 그 값에서 하루에 팔리는 정도. */
export const PRICES = [
  { mul: 0.8, pace: 1.3, label: '싸게' },
  { mul: 1, pace: 1, label: '보통' },
  { mul: 1.2, pace: 0.7, label: '조금 비싸게' },
  { mul: 1.5, pace: 0.45, label: '비싸게' },
] as const

export type Skill = 'call' | 'cash' | 'talk' | 'trend'
export const SKILL_NAME: Record<Skill, string> = { call: '호객', cash: '계산', talk: '요리 설명', trend: '유행 감각' }
/** 고용할 수 있는 일꾼 (광장 사람 그림을 쓴다). */
export const WORKERS: { id: string; folk: FolkId; name: string; skill: Skill; wage: number; note: string }[] = [
  { id: 'toby', folk: 'child', name: '꼬마 토비', skill: 'call', wage: 30, note: '목청이 커서 손님이 1.5배 몰려요.' },
  { id: 'bram', folk: 'merchant', name: '상인 브람', skill: 'cash', wage: 45, note: '셈이 빨라 금고가 두 배로 넉넉해요.' },
  { id: 'ella', folk: 'lady', name: '귀부인 엘라', skill: 'talk', wage: 50, note: '설명을 잘해서 비싸게 팔아도 덜 망설여요.' },
  { id: 'finn', folk: 'bard', name: '음유시인 핀', skill: 'trend', wage: 40, note: '유행하는 맛이면 노래로 3배까지 팔아요.' },
]
export const workerOf = (id: string) => WORKERS.find((w) => w.id === id)!

export type Shelf = { kind: 'dish' | 'potion'; recipe: RecipeId; star: 1 | 2 | 3; n: number; made?: number }
/** 고용한 일꾼: 맡은 칸, 연달아 일한 날, 밀린 일당. */
export type Hire = { id: string; slot: number; streak: number; resting: boolean; unpaid: number }
export type Regular = { recipe: RecipeId; n: number; gold: number; daysLeft: number }
export type MarketState = { open: boolean; shelves: (Shelf | null)[]; prices: number[]; hires: Hire[]; trend: Taste; cash: number; regular: Regular | null; lastSales: number }
export const emptyMarket = (): MarketState => ({ open: false, shelves: Array(SHOP_SLOTS).fill(null), prices: Array(SHOP_SLOTS).fill(1), hires: [], trend: 'warm', cash: 0, regular: null, lastSales: 0 })

export const cashMax = (hires: Hire[]) => (hires.some((h) => workerOf(h.id).skill === 'cash') ? CASH_MAX * 2 : CASH_MAX)
export const shelfPrice = (s: Shelf, price: number) => Math.round(itemPrice(s.recipe, s.star) * PRICES[price].mul)

/** 하루 장사: 칸마다 일하는 일꾼이 있으면 판다. 금고가 차면 멈춘다. */
/** boost: 축제 날 손님 배수. */
export function sellDay(m: MarketState, taste: (r: RecipeId) => Taste, rnd: () => number = Math.random, boost = 1) {
  const cap = cashMax(m.hires)
  let cash = m.cash
  let sold = 0
  let income = 0
  const shelves = m.shelves.map((s, slot) => {
    const h = m.hires.find((x) => x.slot === slot)
    if (!s || !s.n || !h || h.resting || cash >= cap) return s
    const w = workerOf(h.id)
    const p = PRICES[m.prices[slot]]
    const pace = w.skill === 'talk' ? Math.max(p.pace, 0.9) : p.pace
    const trend = taste(s.recipe) === m.trend ? (w.skill === 'trend' ? 3 : 2) : 1
    const want = Math.round(3 * boost * (w.skill === 'call' ? 1.5 : 1) * pace * trend * (0.8 + rnd() * 0.4))
    const each = shelfPrice(s, m.prices[slot])
    const n = Math.max(0, Math.min(s.n, want, Math.floor((cap - cash) / Math.max(1, each))))
    cash += n * each
    income += n * each
    sold += n
    return { ...s, n: s.n - n }
  })
  return { shelves, cash, sold, income }
}

/** 아침: 일꾼 일당을 치르고 (모자라면 밀린다), 사흘 일한 일꾼은 하루 쉰다. */
export function payDay(hires: Hire[], gold: number) {
  let spent = 0
  const quit: string[] = []
  const next = hires
    .map((h) => {
      const wage = workerOf(h.id).wage
      const paid = gold - spent >= wage
      if (paid) spent += wage
      const resting = !h.resting && h.streak >= WORK_DAYS
      return { ...h, unpaid: paid ? 0 : h.unpaid + 1, resting, streak: resting ? 0 : h.streak + 1 }
    })
    .filter((h) => {
      if (h.unpaid >= UNPAID_QUIT) quit.push(h.id)
      return h.unpaid < UNPAID_QUIT
    })
  return { hires: next, spent, quit }
}
