// 성섬: 광장에서 열기구로 간다. 왕실 의뢰를 채우면 골드와 신임을 받고, 신임이 쌓이면 작위가 오른다.

import type { Grade, ProduceId } from './data'
import type { ArtisanId } from './mill'
import type { OreId } from './mine'
import type { RecipeId } from './companions'
import type { HybridId } from './hybrids'

export const CASTLE_LEVEL = 30
export const CASTLE_PRICE = 10000
export const DECREE_SLOTS = 3
/** 의뢰가 게시판에 붙어 있는 날. 지나면 다음 날 아침 새 의뢰로 바뀐다. */
export const DECREE_DAYS = 7

/** 왕실이 바라는 것 하나. produce 는 등급까지 맞아야 한다. */
export type Want = { kind: 'produce'; id: ProduceId; grade: Grade } | { kind: 'ore'; id: OreId } | { kind: 'art'; id: ArtisanId } | { kind: 'dish'; id: RecipeId } | { kind: 'potion'; id: RecipeId } | { kind: 'hybrid'; id: HybridId }
export type Need = Want & { n: number }
/** from: 의뢰를 보낸 왕실 사람 (없으면 왕 — 왕실 사람이 생기기 전의 저장). */
export type Decree = { id: number; from?: Royal; needs: Need[]; gold: number; favor: number; diamonds: number; daysLeft: number }

export type Royal = 'king' | 'queen' | 'prince'
/**
 * 의뢰를 보내는 왕실 사람. likes: 먼저 고르는 후보 무더기 (가질 수 있는 게 없으면 아무거나).
 * qty: 개수 배율, gold · favor: 상 배율, gem: 다이아를 줄 확률.
 */
export const ROYALS: Record<Royal, { name: string; likes: PoolId[]; qty: number; gold: number; favor: number; gem: number; asks: string[]; thanks: string }> = {
  king: {
    name: '왕 레오폴트',
    likes: ['crops', 'oresRich', 'fruits', 'artPlain'],
    qty: 1.5,
    gold: 1.4,
    favor: 0.8,
    gem: 0.1,
    asks: ['올해 수확제에 쓸 것이니 정성껏 준비하게.', '창고가 넉넉해야 백성이 편안한 법이지. 넉넉히 부탁하네.', '왕국의 금고를 채울 귀한 것들이 필요하네.'],
    thanks: '훌륭하군! 그대 같은 농부가 있어 왕국이 든든하네.',
  },
  queen: {
    name: '여왕 셀레스트',
    likes: ['cropsHigh', 'artFine', 'gems', 'potions', 'fruits', 'goods'],
    qty: 1,
    gold: 0.9,
    favor: 1.5,
    gem: 0.2,
    asks: ['다과회에 내놓을 것이라 가장 좋은 것으로 부탁해요.', '왕궁 정원 연회에 어울리는 귀한 것을 구해 주겠어요?', '귀빈들께 대접할 것이니 품질이 좋아야 해요.'],
    thanks: '어쩜, 정말 아름다워요. 그대의 솜씨는 궁정에서도 칭찬이 자자할 거예요.',
  },
  prince: {
    name: '왕자 루카',
    likes: ['fish', 'goods', 'artFood', 'potions', 'oresBase'],
    qty: 1,
    gold: 1,
    favor: 1,
    gem: 0.45,
    asks: ['아버지 몰래 모험 도시락을 싸려는데, 좀 도와줄래?', '기사단 친구들이랑 내기를 했거든! 이것 좀 구해 줘!', '비밀 기지를 만들 거야. 재료가 필요해!'],
    thanks: '최고야! 이건 우리 둘만의 비밀이다? 히히.',
  },
}
export const ROYAL_IDS = Object.keys(ROYALS) as Royal[]
/** 의뢰 후보 무더기. */
export type PoolId = 'crops' | 'cropsHigh' | 'fruits' | 'fish' | 'goods' | 'oresBase' | 'oresRich' | 'gems' | 'artPlain' | 'artFood' | 'artFine' | 'potions'

export const RANKS: { favor: number; title: string; diamonds: number }[] = [
  { favor: 0, title: '평민', diamonds: 0 },
  { favor: 10, title: '기사', diamonds: 3 },
  { favor: 30, title: '남작', diamonds: 5 },
  { favor: 70, title: '자작', diamonds: 8 },
  { favor: 140, title: '백작', diamonds: 12 },
  { favor: 260, title: '후작', diamonds: 16 },
  { favor: 450, title: '공작', diamonds: 25 },
]
/** 작위 단계: 0 평민 · 1 기사 · 2 남작 · 3 자작 · 4 백작 · 5 후작 · 6 공작. 보이는 혜택이 이 단계에서 열린다. */
export const RANK_FLAG = 2
export const RANK_LETTER = 3
export const RANK_CAPE = 4
export const RANK_CARPET = 5
export const RANK_DUKE = 6
export const LETTERS = [
  '여왕께서 그대의 밭 이야기를 즐겨 들으신다네. 작은 정성을 보내네.',
  '왕자님이 그대 농장에 몰래 놀러 가고 싶다고 하셨다네. 비밀이네!',
  '이번 수확제 연회에 그대의 작물이 올랐다네. 모두가 감탄했지.',
  '왕국 기사단이 그대의 빵 덕분에 힘이 난다는군. 고맙네.',
  '왕궁 정원사가 그대 과수원을 본받겠다고 하더군.',
  '왕께서 그대의 이름을 연회에서 세 번이나 부르셨다네.',
]
export const rankOf = (favor: number) => RANKS.reduce((i, r, k) => (favor >= r.favor ? k : i), 0)

/** letter: 자작부터 아침마다 오는 왕실 편지 (읽으면 선물). */
export type Letter = { text: string; gold: number; diamonds: number }
export type CastleState = { open: boolean; decrees: (Decree | null)[]; favor: number; letter?: Letter | null }
export const emptyCastle = (): CastleState => ({ open: false, decrees: Array(DECREE_SLOTS).fill(null), favor: 0 })

/** 의뢰 후보: 바라는 것과 그 한 개의 값. */
export type Wish = { need: Want; price: number; n: [number, number] }

/** 의뢰서마다 정해진 부탁 말 (의뢰 번호로 고른다). */
export const royalAsk = (d: Decree) => ROYALS[d.from ?? 'king'].asks[d.id % ROYALS[d.from ?? 'king'].asks.length]

const randInt = (lo: number, hi: number, rnd: () => number) => lo + Math.floor(rnd() * (hi - lo + 1))

/** 왕실 사람 하나가 좋아하는 무더기에서 서로 다른 것 1~3개를 골라 의뢰 하나를 만든다. 값어치의 세 배 가까이 골드로 준다 (광장 부탁 2.5배보다 후하게). */
export function makeDecree(id: number, all: Partial<Record<PoolId, Wish[]>>, rnd: () => number = Math.random): Decree | null {
  const from = ROYAL_IDS[Math.floor(rnd() * ROYAL_IDS.length)]
  const r = ROYALS[from]
  const liked = r.likes.map((k) => all[k] ?? []).filter((p) => p.length)
  const live = liked.length ? liked : Object.values(all).filter((p): p is Wish[] => Boolean(p?.length))
  if (!live.length) return null
  const roll = rnd()
  const k = Math.min(live.length, roll < 0.4 ? 1 : roll < 0.85 ? 2 : 3)
  const picked = [...live].sort(() => rnd() - 0.5).slice(0, k).map((p) => p[Math.floor(rnd() * p.length)])
  let value = 0
  const needs = picked.map((w) => {
    const n = Math.max(1, Math.round(randInt(w.n[0], w.n[1], rnd) * r.qty))
    value += w.price * n
    return { ...w.need, n }
  })
  return {
    id,
    from,
    needs,
    gold: Math.round((value * 2.8 * r.gold) / 10) * 10,
    favor: Math.max(1, Math.round((value / 35) * r.favor)),
    diamonds: rnd() < r.gem ? 1 + (value > 400 ? 1 : 0) : 0,
    daysLeft: DECREE_DAYS,
  }
}
