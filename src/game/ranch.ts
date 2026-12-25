// 목장섬: 우리에 아기 동물을 들여 열흘 키우면 다 자란다. 다 자란 동물은 하루 한 번 먹이를 주면 다음 날 아침 산물을 내놓는다. 과수원 왼쪽.

import type { Price } from './shop'

export type AnimalId = 'cow' | 'sheep' | 'goat' | 'unicorn' | 'griffin'
export type GoodId = 'milk' | 'wool' | 'goatmilk' | 'mane' | 'feather'

/** level: 이 레벨부터 들일 수 있다. */
export const ANIMALS: Record<AnimalId, { name: string; good: GoodId; price: Price; level: number }> = {
  cow: { name: '젖소', good: 'milk', price: { gold: 600 }, level: 0 },
  sheep: { name: '양', good: 'wool', price: { gold: 500 }, level: 0 },
  goat: { name: '염소', good: 'goatmilk', price: { gold: 450 }, level: 0 },
  unicorn: { name: '유니콘', good: 'mane', price: { diamonds: 30 }, level: 31 },
  griffin: { name: '그리핀', good: 'feather', price: { diamonds: 50 }, level: 36 },
}
export const ANIMAL_IDS = Object.keys(ANIMALS) as AnimalId[]

type Info = { name: string; price: number; animal: AnimalId; ripe: GoodRareId; top: GoodRareId; rare: GoodRareId; legend: GoodRareId }
export const GOODS: Record<GoodId, Info> = {
  milk: { name: '우유', price: 14, animal: 'cow', ripe: 'milk_ripe', top: 'milk_top', rare: 'cloud_milk', legend: 'star_cream' },
  wool: { name: '양털', price: 16, animal: 'sheep', ripe: 'wool_ripe', top: 'wool_top', rare: 'cloud_wool', legend: 'golden_fleece' },
  goatmilk: { name: '염소젖', price: 12, animal: 'goat', ripe: 'goatmilk_ripe', top: 'goatmilk_top', rare: 'herb_cheese', legend: 'ancient_cheese' },
  mane: { name: '유니콘 갈기털', price: 70, animal: 'unicorn', ripe: 'mane_ripe', top: 'mane_top', rare: 'moon_mane', legend: 'dream_mane' },
  feather: { name: '그리핀 깃털', price: 90, animal: 'griffin', ripe: 'feather_ripe', top: 'feather_top', rare: 'storm_feather', legend: 'sun_feather' },
}
export const GOOD_IDS = Object.keys(GOODS) as GoodId[]

type RareInfo = { name: string; grade: 1 | 2 | 3 | 4; fame: number; color: string; desc: string; from: string }
const r = (good: string, grade: 1 | 2 | 3 | 4, name: string, color: string, desc: string): RareInfo => ({
  name,
  grade,
  fame: [0, 2, 5, 25, 60][grade],
  color,
  desc,
  from: `${good} 거두기${grade === 1 ? ' (고급)' : grade === 2 ? ' (최상급)' : grade === 4 ? ' (전설)' : ''}`,
})
export const GOOD_RARES = {
  milk_ripe: r('우유', 1, '진한 우유', '#fff4dc', '병을 흔들면 위에 크림이 동동 뜬다.'),
  milk_top: r('우유', 2, '황금 우유', '#ffe08a', '꿀을 탄 듯 노랗고 달다. 기분 좋은 젖소만 짜 준다.'),
  cloud_milk: r('우유', 3, '구름 우유', '#e8f4ff', '마시면 몸이 살짝 떠오르는 느낌이 든다.'),
  star_cream: r('우유', 4, '별빛 크림', '#fff0a8', '휘저으면 작은 별이 떠오른다. 왕실 디저트에만 쓰인다.'),
  wool_ripe: r('양털', 1, '폭신한 양털', '#fff6ea', '손을 넣으면 손목까지 폭 잠긴다.'),
  wool_top: r('양털', 2, '비단 양털', '#ffe0f0', '비단처럼 매끄럽다. 재봉사들이 다투어 산다.'),
  cloud_wool: r('양털', 3, '구름 양털', '#d8ecff', '하늘섬 구름을 먹고 자란 양에게서만 나온다.'),
  golden_fleece: r('양털', 4, '황금 양모', '#ffcc30', '영웅들이 바다 건너 찾아 헤맸다는 바로 그 양모.'),
  goatmilk_ripe: r('염소젖', 1, '고소한 염소젖', '#fff8e8', '고소한 향이 진하다. 치즈 장인이 눈독 들인다.'),
  goatmilk_top: r('염소젖', 2, '산꽃 염소젖', '#ffe8c8', '산꽃만 뜯어 먹은 염소의 젖. 꽃향기가 난다.'),
  herb_cheese: r('염소젖', 3, '약초 치즈', '#c8e888', '힐러들이 상처에 바르기도 한다. 먹어도 맛있다.'),
  ancient_cheese: r('염소젖', 4, '천년 치즈', '#e8a848', '동굴에서 천 년을 익혔다는 치즈. 한 조각에 금화 한 자루.'),
  mane_ripe: r('갈기털', 1, '윤기 나는 갈기털', '#ffe8f8', '빗질할 때마다 작은 무지개가 생긴다.'),
  mane_top: r('갈기털', 2, '무지개 갈기털', '#ff9ad0', '일곱 빛깔이 한 올에 다 들어 있다.'),
  moon_mane: r('갈기털', 3, '달빛 갈기털', '#c8d0ff', '밤에 꺼내 두면 방 안이 은은하게 밝아진다.'),
  dream_mane: r('갈기털', 4, '꿈결 갈기털', '#d8a8ff', '베개 속에 넣으면 꿈에서 유니콘을 탄다.'),
  feather_ripe: r('깃털', 1, '튼튼한 깃털', '#e8c890', '화살 깃으로 쓰면 바람을 탄다.'),
  feather_top: r('깃털', 2, '황금 깃털', '#ffd23a', '그리핀이 아끼는 사람에게만 떨궈 준다.'),
  storm_feather: r('깃털', 3, '폭풍 깃털', '#8ab4e8', '쥐고 있으면 머리카락이 바람에 날린다.'),
  sun_feather: r('깃털', 4, '태양 깃털', '#ff8a3a', '해가 뜨는 쪽으로 저절로 고개를 돌린다.'),
} satisfies Record<string, RareInfo>
export type GoodRareId = keyof typeof GOOD_RARES

/* ---------- 우리 ---------- */

export const RANCH_LEVEL = 24
export const RANCH_PRICE = 3000
export const PEN_SLOTS = 6
export const HAY_PRICE = 3
/** 밀 하나로 만드는 건초. */
export const HAY_PER_WHEAT = 3
/** 산물을 거둘 때 드는 기력. */
export const COLLECT_COST = 2
export const LOVE_MAX = 10

/* ---------- 도축 ---------- */

/** 도축해서 얻는 고기 (젖소 · 양 · 염소만, 유니콘 · 그리핀은 마법 동물이라 안 된다). price: 하나 값. */
export type MeatId = 'beef' | 'mutton' | 'chevon'
export const MEATS: Record<MeatId, { name: string; animal: AnimalId; price: number }> = {
  beef: { name: '소고기', animal: 'cow', price: 600 },
  mutton: { name: '양고기', animal: 'sheep', price: 500 },
  chevon: { name: '염소고기', animal: 'goat', price: 450 },
}
export const MEAT_IDS = Object.keys(MEATS) as MeatId[]
export const emptyMeat = (): Record<MeatId, number> => ({ beef: 0, mutton: 0, chevon: 0 })
export const meatOf = (a: AnimalId) => MEAT_IDS.find((m) => MEATS[m].animal === a) ?? null
/** 얻는 고기 수: 3개, 애정 5마다 하나 더 (최대 5). */
export const meatYield = (love: number) => 3 + Math.floor(Math.min(love, LOVE_MAX) / 5)
/** 이만큼 굶으면 애정이 하루에 하나씩 줄어든다. */
const STARVE_DAYS = 3

/** 아기가 다 자라는 날 수. 다 자라야 산물을 내고 도축할 수 있다. */
export const GROW_DAYS = 10

/** fed: 오늘 먹이를 먹었는지. ready: 거둘 산물이 있는지. love: 애정 (0~10). hungry: 굶은 날. petted: 오늘 쓰다듬었는지.
 * age: 들인 뒤 지난 날 (없으면 예전 저장 — 다 자란 동물). name: 지어 준 이름. */
export type Pen = { animal: AnimalId; fed: boolean; ready: boolean; love: number; hungry: number; petted: boolean; age?: number; name?: string }
export const newPen = (animal: AnimalId): Pen => ({ animal, fed: false, ready: false, love: 0, hungry: 0, petted: false, age: 0 })
export const isGrown = (p: Pen) => p.age === undefined || p.age >= GROW_DAYS
/** 다 자랄 때까지 남은 날. */
export const growLeft = (p: Pen) => (isGrown(p) ? 0 : GROW_DAYS - (p.age ?? 0))
/** 부르는 이름: 지어 준 이름, 없으면 아기 OO / OO. */
export const penName = (p: Pen) => p.name || `${isGrown(p) ? '' : '아기 '}${ANIMALS[p.animal].name}`

/** 하룻밤: 아기는 하루 자라고, 다 자란 동물은 먹었으면 산물을 내놓는다. 굶은 동물은 시무룩해진다. */
export function nightPen(p: Pen): Pen {
  const hungry = p.fed ? 0 : p.hungry + 1
  const age = p.age === undefined ? undefined : Math.min(GROW_DAYS, p.age + 1)
  return { ...p, age, fed: false, petted: false, ready: p.ready || (p.fed && isGrown(p)), hungry, love: hungry >= STARVE_DAYS ? Math.max(0, p.love - 1) : p.love }
}
/** 한 번 거둘 때 나오는 산물 수: 애정 5마다 하나 더 (1 · 2 · 3). */
export const goodCount = (p: Pen) => 1 + Math.floor(Math.min(p.love, LOVE_MAX) / 5)
/** 애정이 높을수록 좋은 등급이 잘 나온다 (1 ~ 1.6배). */
export const loveBoost = (p: Pen) => 1 + (p.love / LOVE_MAX) * 0.6

export type RanchState = { open: boolean; pens: (Pen | null)[]; hay: number }
export const emptyRanch = (): RanchState => ({ open: false, pens: Array(PEN_SLOTS).fill(null), hay: 0 })
