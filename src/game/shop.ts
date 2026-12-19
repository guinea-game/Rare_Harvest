// 종자 상점 · 도감 보상 · 제철 작물 · 장식 · 동물의 숫자와 규칙.

import type { GameEvent } from './events'
import { FRUITS, emptyOrchard, type OrchardState } from './orchard'
import { CROPS, HIGH_TIERS, PRODUCE, type CropId, type ProduceId, type RareId } from './data'

/* ---------- 종자 상점 ---------- */

/** 씨앗값 = 작물 판매가의 30배. 한 번 사면 계속 심을 수 있다. */
export const seedPrice = (crop: CropId) => CROPS[crop].price * 30

/* ---------- 제철 ---------- */

export const SEASON_CROPS: Record<string, CropId[]> = {
  봄: ['potato', 'strawberry'],
  여름: ['tomato', 'corn', 'eggplant', 'watermelon'],
  가을: ['pumpkin', 'sweetpotato', 'grape'],
  겨울: ['turnip', 'carrot', 'wheat'],
}
/** 제철 작물은 고급 이상이 나올 확률이 이만큼 곱해진다. 제철이 아니어도 손해는 없다. */
export const SEASON_BOOST = 1.5
export const inSeason = (crop: CropId, season: string) => SEASON_CROPS[season].includes(crop)
export const seasonOf = (crop: ProduceId) => (crop in FRUITS ? FRUITS[crop as keyof typeof FRUITS].season : cropSeason(crop as CropId))
const cropSeason = (crop: CropId) => Object.keys(SEASON_CROPS).find((s) => inSeason(crop, s)) ?? ''

/* ---------- 도감 보상 ---------- */

/** 작물 하나의 도감 칸 일곱 개 (고급 → 태초). */
export const bookRow = (crop: ProduceId): RareId[] => {
  const c = PRODUCE[crop]
  return [c.ripe, c.top, c.rare, c.legend, ...HIGH_TIERS.map((t) => `${crop}_${t.tier}` as RareId)]
}

/** 앞에서부터 need 칸을 모두 찾으면 받는다. hint 는 아직 모르는 등급 이름을 흘리지 않게 쓴다. */
export const BOOK_STAGES: { need: number; gold?: number; diamonds?: number; title?: boolean; hint: string; reward: string }[] = [
  { need: 3, gold: 100, hint: '희귀까지 모으면', reward: '100G' },
  { need: 4, diamonds: 3, hint: '전설까지 모으면', reward: '다이아 3개' },
  { need: 7, diamonds: 15, title: true, hint: '모두 모으면', reward: '다이아 15개 · 칭호' },
]
export const cropTitle = (crop: ProduceId) => `${PRODUCE[crop].name}의 대가`

/** 지금 받을 수 있는 보상 단계 (없으면 null). claimed = 이미 받은 단계 수. */
export function claimable(crop: ProduceId, found: Record<RareId, number>, claimed: number) {
  const stage = BOOK_STAGES[claimed]
  return stage && bookRow(crop).slice(0, stage.need).every((id) => found[id] > 0) ? stage : null
}

/* ---------- 장식 ---------- */

export type DecoId = 'deco_fence' | 'deco_flowerbed' | 'deco_scarecrow' | 'deco_lamp' | 'deco_fountain'
export type Price = { gold?: number; diamonds?: number }
export const DECOS: { id: DecoId; name: string; price: Price }[] = [
  { id: 'deco_fence', name: '울타리', price: { gold: 80 } },
  { id: 'deco_flowerbed', name: '꽃밭', price: { gold: 120 } },
  { id: 'deco_scarecrow', name: '허수아비', price: { gold: 200 } },
  { id: 'deco_lamp', name: '등불', price: { diamonds: 3 } },
  { id: 'deco_fountain', name: '분수', price: { diamonds: 5 } },
]
/** 장식 자리 수. 0~2 는 밭 왼쪽, 3~5 는 오른쪽 (위에서 아래로). */
export const DECO_SLOTS = 6

/* ---------- 동물 ---------- */

export const CHICKEN: Price = { gold: 300 }
export const CHICKEN_MAX = 3
/** 닭 한 마리가 달걀 하나를 낳는 데 걸리는 날. */
export const EGG_DAYS = 2
export const EGG_PRICE = 10
export const DOG: Price = { gold: 500 }
/** 강아지가 하룻밤 사이 다이아를 물어 올 확률. */
export const DOG_CHANCE = 0.03

/* ---------- 저장 ---------- */

export type Extras = {
  /** 작물별로 받은 도감 보상 단계 수. */
  bookRewards: Partial<Record<ProduceId, number>>
  /** 사 두고 아직 놓지 않은 장식. */
  decoStock: Partial<Record<DecoId, number>>
  decoSlots: (DecoId | null)[]
  /** 닭마다 마지막 달걀 뒤로 지난 날. */
  chickens: number[]
  dog: boolean
  eggs: number
  orchard: OrchardState
  /** 오늘의 돌발 사건. */
  event: GameEvent | null
}
export const emptyExtras = (): Extras => ({ bookRewards: {}, decoStock: {}, decoSlots: Array(DECO_SLOTS).fill(null), chickens: [], dog: false, eggs: 0, orchard: emptyOrchard(), event: null })
