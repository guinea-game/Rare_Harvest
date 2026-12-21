// 성섬: 광장에서 열기구로 간다. 왕실 의뢰를 채우면 골드와 신임을 받고, 신임이 쌓이면 작위가 오른다.

import type { Grade, ProduceId } from './data'
import type { ArtisanId } from './mill'
import type { OreId } from './mine'

export const CASTLE_LEVEL = 30
export const CASTLE_PRICE = 10000
export const DECREE_SLOTS = 3
/** 의뢰가 게시판에 붙어 있는 날. 지나면 다음 날 아침 새 의뢰로 바뀐다. */
export const DECREE_DAYS = 7

/** 왕실이 바라는 것 하나. produce 는 등급까지 맞아야 한다. */
export type Want = { kind: 'produce'; id: ProduceId; grade: Grade } | { kind: 'ore'; id: OreId } | { kind: 'art'; id: ArtisanId }
export type Need = Want & { n: number }
export type Decree = { id: number; needs: Need[]; gold: number; favor: number; diamonds: number; daysLeft: number }

export const RANKS: { favor: number; title: string; diamonds: number }[] = [
  { favor: 0, title: '평민', diamonds: 0 },
  { favor: 10, title: '기사', diamonds: 3 },
  { favor: 30, title: '남작', diamonds: 5 },
  { favor: 70, title: '자작', diamonds: 8 },
  { favor: 140, title: '백작', diamonds: 12 },
  { favor: 260, title: '후작', diamonds: 16 },
  { favor: 450, title: '공작', diamonds: 25 },
]
export const rankOf = (favor: number) => RANKS.reduce((i, r, k) => (favor >= r.favor ? k : i), 0)

export type CastleState = { open: boolean; decrees: (Decree | null)[]; favor: number }
export const emptyCastle = (): CastleState => ({ open: false, decrees: Array(DECREE_SLOTS).fill(null), favor: 0 })

/** 의뢰 후보: 바라는 것과 그 한 개의 값. */
export type Wish = { need: Want; price: number; n: [number, number] }

const randInt = (lo: number, hi: number, rnd: () => number) => lo + Math.floor(rnd() * (hi - lo + 1))

/** 후보 무더기에서 서로 다른 것 1~3개를 골라 의뢰 하나를 만든다. 값어치의 두 배 남짓을 골드로 준다. */
export function makeDecree(id: number, pools: Wish[][], rnd: () => number = Math.random): Decree | null {
  const live = pools.filter((p) => p.length)
  if (!live.length) return null
  const roll = rnd()
  const k = Math.min(live.length, roll < 0.4 ? 1 : roll < 0.85 ? 2 : 3)
  const picked = [...live].sort(() => rnd() - 0.5).slice(0, k).map((p) => p[Math.floor(rnd() * p.length)])
  let value = 0
  const needs = picked.map((w) => {
    const n = randInt(w.n[0], w.n[1], rnd)
    value += w.price * n
    return { ...w.need, n }
  })
  return {
    id,
    needs,
    gold: Math.round((value * 2.2) / 10) * 10,
    favor: Math.max(1, Math.round(value / 35)),
    diamonds: rnd() < 0.2 ? 1 + (value > 400 ? 1 : 0) : 0,
    daysLeft: DECREE_DAYS,
  }
}
