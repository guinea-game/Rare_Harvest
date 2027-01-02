// Ported verbatim from the Figma Make web prototype (code/src/App.tsx).

import { HIGH_LORE } from './highLore'
import type { Mood, NpcId } from './npcs'
import { FISH, FISH_IDS, FISH_RARES, type FishId, type FishRareId } from './fishery'
import { FRUITS, FRUIT_IDS, type FruitId } from './orchard'
import { SIGS, type SigProduce, type SigRareId } from './signature'
import { GOODS, GOOD_IDS, GOOD_RARES, type GoodId, type GoodRareId } from './ranch'
import type { DecoId, DogId, SkinId } from './shop'
import type { RecipeId } from './companions'

export type CropId =
  | 'potato'
  | 'wheat'
  | 'turnip'
  | 'carrot'
  | 'pumpkin'
  | 'strawberry'
  | 'corn'
  | 'tomato'
  | 'eggplant'
  | 'sweetpotato'
  | 'watermelon'
  | 'grape'
  /** 출석 21일째에만 받는 씨앗으로 기르는 작물 (상점 · 해금 없음). */
  | 'melon'
  /** Lv.40~80 에 받는 작물. */
  | 'ginseng'
  | 'chili'
  | 'pineapple'
  | 'dragonfruit'
  | 'saffron'
/** 거두는 모든 것: 밭작물, 과수원 과일, 어장 물고기, 목장 산물. 등급 · 창고 · 도감 · 의뢰가 똑같이 다룬다. */
export type ProduceId = CropId | FruitId | FishId | GoodId
export type Tool = 'hoe' | 'water' | 'fertilizer' | 'sickle' | CropId
/** 도감에 기록되는 모든 발견물 (고급 이상 작물 + 마나 송이). 신화·천계·태초는 HighRareId. */
export type RareId =
  | HighRareId
  | SigRareId
  | QuirkId
  | SeasonFruitId
  | FishRareId
  | GoodRareId
  | 'potato_ripe'
  | 'potato_top'
  | 'wheat_ripe'
  | 'wheat_top'
  | 'turnip_ripe'
  | 'turnip_top'
  | 'moon_potato'
  | 'star_wheat'
  | 'dragon_turnip'
  | 'mana_mushroom'
  | 'world_potato'
  | 'heaven_wheat'
  | 'phoenix_turnip'
  | 'carrot_ripe'
  | 'carrot_top'
  | 'fairy_carrot'
  | 'earth_carrot'
  | 'pumpkin_ripe'
  | 'pumpkin_top'
  | 'carriage_pumpkin'
  | 'witch_pumpkin'
  | 'strawberry_ripe'
  | 'strawberry_top'
  | 'heart_strawberry'
  | 'goddess_strawberry'
  | 'corn_ripe'
  | 'corn_top'
  | 'thunder_corn'
  | 'sun_corn'
  | 'tomato_ripe'
  | 'tomato_top'
  | 'sunrise_tomato'
  | 'star_tomato'
  | 'eggplant_ripe'
  | 'eggplant_top'
  | 'night_eggplant'
  | 'abyss_eggplant'
  | 'sweetpotato_ripe'
  | 'sweetpotato_top'
  | 'roast_sweetpotato'
  | 'lava_sweetpotato'
  | 'watermelon_ripe'
  | 'watermelon_top'
  | 'frost_watermelon'
  | 'giant_watermelon'
  | 'grape_ripe'
  | 'grape_top'
  | 'wine_grape'
  | 'millennium_grape'
  | 'melon_ripe'
  | 'melon_top'
  | 'moonlight_melon'
  | 'crown_melon'
  | 'ginseng_ripe'
  | 'ginseng_top'
  | 'wild_ginseng'
  | 'millennium_ginseng'
  | 'chili_ripe'
  | 'chili_top'
  | 'flame_chili'
  | 'dragon_chili'
  | 'pineapple_ripe'
  | 'pineapple_top'
  | 'star_pineapple'
  | 'sun_pineapple'
  | 'dragonfruit_ripe'
  | 'dragonfruit_top'
  | 'azure_dragonfruit'
  | 'golden_dragonfruit'
  | 'saffron_ripe'
  | 'saffron_top'
  | 'frost_saffron'
  | 'golden_saffron'
  | 'cherry_ripe'
  | 'cherry_top'
  | 'sakura_cherry'
  | 'twinstar_cherry'
  | 'peach_ripe'
  | 'peach_top'
  | 'cloud_peach'
  | 'fairy_peach'
  | 'apple_ripe'
  | 'apple_top'
  | 'rainbow_apple'
  | 'eternal_apple'
  | 'mandarin_ripe'
  | 'mandarin_top'
  | 'snow_mandarin'
  | 'sun_mandarin'
  | 'apricot_ripe'
  | 'apricot_top'
  | 'honey_apricot'
  | 'moon_apricot'
  | 'plum_ripe'
  | 'plum_top'
  | 'dew_plum'
  | 'starnight_plum'
  | 'pear_ripe'
  | 'pear_top'
  | 'fullmoon_pear'
  | 'golden_pear'
  | 'persimmon_ripe'
  | 'persimmon_top'
  | 'hongsi_persimmon'
  | 'thousand_persimmon'
  | 'lemon_ripe'
  | 'lemon_top'
  | 'sugar_lemon'
  | 'thunder_lemon'

/**
 * 희귀도. 수확할 때마다 한 단계가 정해진다 (rollGrade).
 * 8~10 은 빨리 자라는 작물에만 나오는 깜짝 등급. 저장 때문에 번호는 뒤에 붙였고, 높낮이 순서는 ALL_GRADES 를 따른다.
 * 0~2는 창고에 쌓여 장터에 팔고, 1 이상은 도감에도 기록된다.
 */
export type Grade = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17
/** 창고에 들어가는 등급 (일반 · 잘익은 · 최상급). */
/** 장터에서 한꺼번에 파는 등급 (일반 · 고급 · 최상급). 손님 의뢰도 이 등급만. */
export type SellGrade = 0 | 1 | 2
export const SELL_GRADES: SellGrade[] = [0, 1, 2]
/** 창고에 쌓이는 모든 등급, 낮은 순. */
export const ALL_GRADES: Grade[] = [0, 1, 8, 2, 13, 14, 15, 16, 3, 17, 9, 4, 10, 5, 6, 7, 11, 12]
/** 등급의 높낮이 (번호가 아니라 이걸로 비교한다). */
export const gradeRank = (grade: Grade) => ALL_GRADES.indexOf(grade)
/** 희귀 발견 연출의 세기: 0 없음 · 1 희귀 · 영웅 · 2 전설 · 환상 · 3 신화 · 4 천계 · 태초 · 럭키 · 히든. */
export const spotLevel = (grade: Grade) => {
  const r = gradeRank(grade)
  return r >= gradeRank(6) ? 4 : r >= gradeRank(5) ? 3 : r >= gradeRank(4) ? 2 : r >= gradeRank(3) ? 1 : 0
}
/** 연출 길이 (밀리초). */
export const SPOT_MS = [0, 2000, 2800, 3600, 4600]
/** 타격감: 작물이 위에서 떨어져 꽂히는 때 (연출 길이의 몫) · 꽂힌 순간 잠깐 멈추는 시간 (히트스톱, ms). */
export const IMPACT_AT = 0.14
export const HITSTOP_MS = [0, 70, 90, 110, 140]
/** 연출이 시작되고 작물이 꽂히기까지 (ms). */
export const impactMs = (lv: number) => Math.round(SPOT_MS[lv] * IMPACT_AT)
/** 합성 성공처럼 뜸 들이지 않을 때: 연출이 시작되고 꽂히기까지 (ms). */
export const INSTANT_MS = 70

export const GRADES: Record<Grade, { label: string; color: string }> = {
  0: { label: '일반', color: '#8a7a62' },
  1: { label: '고급', color: '#5d9a3a' },
  2: { label: '최상급', color: '#d39a1c' },
  3: { label: '희귀', color: '#6b7fd6' },
  4: { label: '전설', color: '#c2457a' },
  5: { label: '신화', color: '#7a4fd8' },
  6: { label: '천계', color: '#2aa6c4' },
  7: { label: '태초', color: '#e07a1f' },
  8: { label: '변종', color: '#2f9c84' },
  9: { label: '영웅', color: '#c4552d' },
  10: { label: '환상', color: '#d75fc0' },
  11: { label: '럭키', color: '#22a35a' },
  12: { label: '히든', color: '#d83a5a' },
  13: { label: '계절', color: '#e8679a' },
  14: { label: '계절', color: '#2b9fd6' },
  15: { label: '계절', color: '#d8641c' },
  16: { label: '계절', color: '#4f8fd0' },
  17: { label: '고유', color: '#b8862a' },
}

/** 깜짝 등급이 나오는 작물: 3일 안에 자라는 것들. 그림은 tools/pixel-art/quirks.py. */
export type QuickCrop = 'turnip' | 'potato' | 'carrot' | 'strawberry'
const QUICK_CROPS: readonly ProduceId[] = ['turnip', 'potato', 'carrot', 'strawberry']
export const isQuick = (crop: ProduceId): crop is QuickCrop => QUICK_CROPS.includes(crop)
const QUIRKS = { 8: 'odd', 9: 'hero', 10: 'dream' } as const
export type QuirkId = `${QuickCrop}_${(typeof QUIRKS)[keyof typeof QUIRKS]}`

/**
 * 전설 위의 세 등급. 작물마다 `${작물}_${tier}` 항목이 자동으로 생기고, 그림은 작물 기본 그림에
 * 등급 연출을 덧씌워 그린다 (tools/pixel-art/pixelize.py 의 tier).
 */
export type HighTier = 'mythic' | 'celestial' | 'primordial'
export const HIGH_TIERS: { tier: HighTier; grade: 5 | 6 | 7; fame: number; name: (crop: string) => string; desc: (crop: string) => string }[] = [
  {
    tier: 'mythic',
    grade: 5,
    fame: 120,
    name: (c) => `성운 ${c}`,
    desc: (c) => `별의 바다에서 떨어진 ${c}. 손에 쥐면 은하수가 흐르는 소리가 난다.`,
  },
  {
    tier: 'celestial',
    grade: 6,
    fame: 250,
    name: (c) => `천계의 ${c}`,
    desc: (c) => `하늘 위 정원에서만 자란다는 ${c}. 천사들이 몰래 내려와 심었다고 한다.`,
  },
  {
    tier: 'primordial',
    grade: 7,
    fame: 500,
    name: (c) => `태초의 ${c}`,
    desc: (c) => `세상이 처음 생길 때 맺힌 단 하나의 ${c}. 모든 ${c}의 시작이다.`,
  },
]
/**
 * 히든 품종: 뽑기로는 나오지 않고, 한 작물을 at 번 거둘 때마다 (at 의 배수마다) 그 작물로 하나씩 받는다.
 * 도감에는 실리지만 도감 보상(모으기 단계 · 칭호)에는 세지 않는다. 그림은 pixelize.py 의 tier.
 * 777 은 행운의 7, 322 는 만든 사람들에게 뜻깊은 수.
 */
export type HiddenTier = 'lucky' | 'bond'
export const HIDDEN_TIERS: { tier: HiddenTier; grade: 11 | 12; at: number; fame: number; name: (crop: string) => string; desc: (crop: string) => string }[] = [
  {
    tier: 'lucky',
    grade: 11,
    at: 777,
    fame: 77,
    name: (c) => `럭키 세븐 ${c}`,
    desc: (c) => `777번을 거둘 때마다 찾아오는 행운의 ${c}. 쥐고 있으면 일곱 번에 한 번은 좋은 일이 생긴다고 한다.`,
  },
  {
    tier: 'bond',
    grade: 12,
    at: 3220,
    fame: 322,
    name: (c) => `인연의 ${c}`,
    desc: (c) => `3220번을 거둘 때마다 다시 만나는 ${c}. 보이지 않는 붉은 실로 농부와 이어져 있다고 한다.`,
  },
]
export const isHidden = (grade: Grade): grade is 11 | 12 => grade === 11 || grade === 12
export type HighRareId = `${ProduceId}_${HighTier | HiddenTier}`
/**
 * 계절 과일 (희귀도 '계절', 13~16): 과수원 열매가 열릴 때 그 계절 모습으로 바뀌어 열린다.
 * 원래 일반~최상급이 나올 열매만 바뀌고, 제철 과일이면 두 배, 가지치기한 나무면 더 잘 나온다. 그림은 tools/pixel-art/season_fruit.py.
 */
export type SeasonTier = 'spring' | 'summer' | 'autumn' | 'winter'
export type SeasonFruitId = `${FruitId}_${SeasonTier}`
export const SEASON_TIERS: { tier: SeasonTier; grade: 13 | 14 | 15 | 16; season: string }[] = [
  { tier: 'spring', grade: 13, season: '봄' },
  { tier: 'summer', grade: 14, season: '여름' },
  { tier: 'autumn', grade: 15, season: '가을' },
  { tier: 'winter', grade: 16, season: '겨울' },
]
export const isSeasonal = (grade: Grade): grade is 13 | 14 | 15 | 16 => grade >= 13 && grade <= 16
/** 열매 하나가 계절 과일로 바뀔 확률 (제철 아님 · 가지치기 전 · 농부 숙련도가 다 오른 뒤). 최상급(2~4%)보다 드물다. */
export const SEASON_FRUIT_CHANCE = 0.006
/** 과수원 열매 등급: 일반~최상급이 나올 자리에서 가끔 그 계절의 계절 과일로 바꾼다. 제철이면 두 배, 농부 숙련도가 낮으면 덜 나온다. */
export function seasonFruitGrade(base: Grade, inSeason: boolean, season: string, boost: number, r = Math.random(), level = MASTERY_LEVEL): Grade {
  const t = SEASON_TIERS.find((x) => x.season === season)
  if (!t || gradeRank(base) > gradeRank(2)) return base
  return r < SEASON_FRUIT_CHANCE * (inSeason ? 2 : 1) * boost * mastery(level) ? t.grade : base
}
export const isHighRare = (id: string): id is HighRareId => /_(mythic|celestial|primordial|lucky|bond)$/.test(id)

export type Plot = {
  tilled: boolean
  crop: CropId | null
  growth: number
  watered: boolean
  /** 슬라임이 물을 두 번 준 칸: 밤새 두 단계 자란다 (폭염 날 두 번 준 것처럼). */
  soak?: boolean
  harvested?: boolean
  /** 이 칸에서 수확한 횟수 (방해물·황폐화 주기 계산용). */
  cycles?: number
  /** 남은 돌/억센 뿌리 — 괭이로 치워야 다시 심을 수 있다. */
  debris?: 'stone' | 'root'
  /** 황폐해진 땅 — 비료를 뿌려야 다시 심을 수 있다. */
  depleted?: boolean
  /** 별똥별이 떨어진 칸 — 다음 수확은 무조건 고급 이상. */
  star?: boolean
  /** 폭풍에 쓰러진 작물 — 거두면 일반 등급만 나온다. */
  bent?: boolean
  /** 폭염 날 물을 한 번만 준 칸 — 한 번 더 줘야 촉촉해진다. */
  sip?: boolean
  /** 고급 비료를 뿌린 작물: 고급 이상으로 거둔다. */
  rich?: boolean
  /** 소원 분수 축복을 받은 날 심은 작물: 희귀 · 전설 · 신화 중 하나로 거둔다. */
  blessed?: boolean
  /** 소원 '고급 작물 한 번 더' 를 받고 심은 칸: 거둘 때 고급을 하나 더 얹는다. */
  wishRare?: boolean
}

export type LogEntry = {
  id: number
  day: number
  who: string
  text: string
  kind: 'rumor' | 'rare' | 'system'
  /** 손님 소문이면 누가, 어떤 태도로 (표시 이름은 신청 전엔 익명). */
  npc?: NpcId
  mood?: Mood
}

export const CROPS: Record<
  CropId,
  {
    name: string
    days: number
    color: string
    price: number
    ripe: RareId
    top: RareId
    rare: RareId
    legend: RareId
  }
> = {
  potato: {
    name: '감자',
    days: 3,
    color: '#c79a5e',
    price: 8,
    ripe: 'potato_ripe',
    top: 'potato_top',
    rare: 'moon_potato',
    legend: 'world_potato',
  },
  wheat: {
    name: '밀',
    days: 3,
    color: '#e6bf4f',
    price: 6,
    ripe: 'wheat_ripe',
    top: 'wheat_top',
    rare: 'star_wheat',
    legend: 'heaven_wheat',
  },
  turnip: {
    name: '순무',
    days: 2,
    color: '#efe6f2',
    price: 5,
    ripe: 'turnip_ripe',
    top: 'turnip_top',
    rare: 'dragon_turnip',
    legend: 'phoenix_turnip',
  },
  carrot: {
    name: '당근',
    days: 3,
    color: '#ff9b4a',
    price: 7,
    ripe: 'carrot_ripe',
    top: 'carrot_top',
    rare: 'fairy_carrot',
    legend: 'earth_carrot',
  },
  pumpkin: {
    name: '호박',
    days: 5,
    color: '#ffa64a',
    price: 18,
    ripe: 'pumpkin_ripe',
    top: 'pumpkin_top',
    rare: 'carriage_pumpkin',
    legend: 'witch_pumpkin',
  },
  strawberry: {
    name: '딸기',
    days: 3,
    color: '#ff5a6a',
    price: 11,
    ripe: 'strawberry_ripe',
    top: 'strawberry_top',
    rare: 'heart_strawberry',
    legend: 'goddess_strawberry',
  },
  corn: {
    name: '옥수수',
    days: 4,
    color: '#ffd84a',
    price: 13,
    ripe: 'corn_ripe',
    top: 'corn_top',
    rare: 'thunder_corn',
    legend: 'sun_corn',
  },
  tomato: {
    name: '토마토',
    days: 4,
    color: '#ff5b4a',
    price: 15,
    ripe: 'tomato_ripe',
    top: 'tomato_top',
    rare: 'sunrise_tomato',
    legend: 'star_tomato',
  },
  eggplant: {
    name: '가지',
    days: 4,
    color: '#8a5ac8',
    price: 14,
    ripe: 'eggplant_ripe',
    top: 'eggplant_top',
    rare: 'night_eggplant',
    legend: 'abyss_eggplant',
  },
  sweetpotato: {
    name: '고구마',
    days: 5,
    color: '#c0507a',
    price: 17,
    ripe: 'sweetpotato_ripe',
    top: 'sweetpotato_top',
    rare: 'roast_sweetpotato',
    legend: 'lava_sweetpotato',
  },
  watermelon: {
    name: '수박',
    days: 6,
    color: '#6abf4a',
    price: 30,
    ripe: 'watermelon_ripe',
    top: 'watermelon_top',
    rare: 'frost_watermelon',
    legend: 'giant_watermelon',
  },
  grape: {
    name: '포도',
    days: 6,
    color: '#8a5ac8',
    price: 28,
    ripe: 'grape_ripe',
    top: 'grape_top',
    rare: 'wine_grape',
    legend: 'millennium_grape',
  },
  melon: {
    name: '멜론',
    days: 6,
    color: '#9ccc5a',
    price: 60,
    ripe: 'melon_ripe',
    top: 'melon_top',
    rare: 'moonlight_melon',
    legend: 'crown_melon',
  },
  ginseng: {
    name: '인삼',
    days: 6,
    color: '#ecd096',
    price: 70,
    ripe: 'ginseng_ripe',
    top: 'ginseng_top',
    rare: 'wild_ginseng',
    legend: 'millennium_ginseng',
  },
  chili: {
    name: '고추',
    days: 5,
    color: '#ea4a36',
    price: 80,
    ripe: 'chili_ripe',
    top: 'chili_top',
    rare: 'flame_chili',
    legend: 'dragon_chili',
  },
  pineapple: {
    name: '파인애플',
    days: 7,
    color: '#f4c444',
    price: 110,
    ripe: 'pineapple_ripe',
    top: 'pineapple_top',
    rare: 'star_pineapple',
    legend: 'sun_pineapple',
  },
  dragonfruit: {
    name: '용과',
    days: 8,
    color: '#f0508e',
    price: 130,
    ripe: 'dragonfruit_ripe',
    top: 'dragonfruit_top',
    rare: 'azure_dragonfruit',
    legend: 'golden_dragonfruit',
  },
  saffron: {
    name: '사프란',
    days: 9,
    color: '#b48ae8',
    price: 160,
    ripe: 'saffron_ripe',
    top: 'saffron_top',
    rare: 'frost_saffron',
    legend: 'golden_saffron',
  },
}

export const CROP_IDS = Object.keys(CROPS) as CropId[]
export const PRODUCE: Record<ProduceId, { name: string; price: number; ripe: RareId; top: RareId; rare: RareId; legend: RareId }> = { ...CROPS, ...FRUITS, ...FISH, ...GOODS }
export const PRODUCE_IDS: ProduceId[] = [...CROP_IDS, ...FRUIT_IDS, ...FISH_IDS, ...GOOD_IDS]

/* ---------- 레벨 · 작물 해금 ---------- */

/** 농사 행동마다 얻는 경험치. */
export const XP: Record<'hoe' | 'plant' | 'water' | 'fertilizer' | 'harvest', number> = { hoe: 1, plant: 1, water: 1, fertilizer: 1, harvest: 3 }

/** 황폐한 땅 한 칸에 비료를 뿌릴 때 드는 골드. */
export const FERTILIZER_PRICE = 1

/** 밭 칸마다 수확 DEBRIS_EVERY 번째에 돌/뿌리가 남고, DEPLETE_EVERY 번째마다 DEPLETE_CHANCE 확률로 황폐해진다. */
export const DEBRIS_EVERY = 5
export const DEPLETE_EVERY = 4
export const DEPLETE_CHANCE = 0.5
/** 돌/뿌리를 괭이로 치울 때 다이아몬드가 나올 확률. */
export const DIAMOND_CHANCE = 0.1

/** 드래그 농사: Lv.10이 되면 무료로 열려 한 번 쓸 때 DRAG_START 칸, 다이아를 내면 한 칸씩 DRAG_MAX 칸까지. */
export const DRAG_UNLOCK_LEVEL = 10
export const DRAG_START = 2
export const DRAG_MAX = 5
/** 칸 늘리기 비용: 2→3, 3→4, 4→5. */
const DRAG_SLOT_COSTS = [30, 50, 100]
/** 지금 칸 수에서 한 칸 늘리는 데 드는 다이아 (최대면 null). */
export const dragSlotCost = (slots: number) => (slots >= DRAG_MAX ? null : (DRAG_SLOT_COSTS[slots - DRAG_START] ?? null))

/** 레벨 L → L+1 에 필요한 경험치: 20, 35, 50, … */
const xpStep = (level: number) => 20 + (level - 1) * 15

/** 레벨 L 에 도달하는 데 필요한 누적 경험치. */
export function xpForLevel(level: number) {
  let total = 0
  for (let l = 1; l < level; l++) total += xpStep(l)
  return total
}

export function levelFromXp(xp: number) {
  let level = 1
  while (xp >= xpForLevel(level + 1)) level++
  return level
}

/**
 * 작물 해금: 레벨이 오를 때마다 정해진 작물 하나씩 받는다 (고르기 없음, 상점에서도 팔지 않는다).
 * 받을 차례는 가진 작물(unlocked)로 정한다 — 예전 '골라 받기' 세이브도 빠진 작물부터 이어서 받는다.
 */
export const UNLOCKS: { level: number; options: CropId[] }[] = [
  { level: 3, options: ['wheat'] },
  { level: 5, options: ['turnip'] },
  { level: 7, options: ['carrot'] },
  { level: 9, options: ['pumpkin'] },
  { level: 11, options: ['strawberry'] },
  { level: 13, options: ['corn'] },
  { level: 15, options: ['tomato'] },
  // Lv.15 뒤로는 간격이 5레벨로 벌어진다.
  { level: 20, options: ['eggplant'] },
  { level: 25, options: ['sweetpotato'] },
  { level: 30, options: ['watermelon'] },
  { level: 35, options: ['grape'] },
  { level: 40, options: ['ginseng'] },
  { level: 50, options: ['chili'] },
  { level: 60, options: ['pineapple'] },
  { level: 70, options: ['dragonfruit'] },
  { level: 80, options: ['saffron'] },
]

export const START_CROPS: CropId[] = ['potato']

/* ---------- 밭 개간 ---------- */

export const PLOT_COUNT = 28
/** 두 번째 밭: 이 레벨에 섬 아래쪽 땅과 잠긴 28칸(7×4)이 생긴다. 다이아로 땅을 연 뒤, 칸은 골드로 하나씩 일군다. 칸 번호는 28~55.
 * 나중에 28칸 밭 네 개까지 늘릴 생각이라 칸 번호는 밭마다 28개씩 이어 붙인다. */
export const FIELD2_LEVEL = 100
export const FIELD2_GEMS = 100
/** 두 번째 밭 개간: 첫 번째 밭처럼 앞에서부터 2칸씩 한 단계로 열리고, 칸은 하나씩 산다. n: 이미 일군 칸 수. */
export const field2PlotPrice = (n: number) => 3000 + 500 * Math.floor(n / EXPAND_STEP)
/** 지금 살 수 있는 두 번째 밭 칸들 (아직 잠긴 단계의 칸, 최대 2칸). */
export function nextField2(opened: number[]) {
  for (let t = 0; t < PLOT_COUNT / EXPAND_STEP; t++) {
    const plots = [0, 1].map((k) => PLOT_COUNT + t * EXPAND_STEP + k).filter((i) => !opened.includes(i))
    if (plots.length) return plots
  }
  return []
}
export const FIELD_COUNT = 2
export const TOTAL_PLOTS = PLOT_COUNT * FIELD_COUNT
/** 몇 번째 밭의 칸인지 (0부터). */
export const fieldIndex = (i: number) => Math.floor(i / PLOT_COUNT)
export const field2Plots = () => Array.from({ length: PLOT_COUNT }, (_, i) => PLOT_COUNT + i)
/** 이 레벨부터 밭이 5×3 에서 7×4 로 넓어진다. 16번째 칸을 개간할 수 있는 레벨과 같다. */
export const WIDE_FIELD_LEVEL = 12
/** 처음 열린 밭 (윗줄 왼쪽 5칸, 인덱스 0~4). */
export const START_PLOTS = 5
/** 나머지는 인덱스 순서대로 2칸씩 한 단계로 묶여 함께 표시되고, 구매는 한 칸씩 고른다. */
export const EXPAND_STEP = 2
/** 개간 단계별 필요 레벨과 칸당 비용. 마지막 단계는 한 칸만 남는다. */
export const EXPANSIONS: { level: number; price: number }[] = [
  { level: 2, price: 30 },
  { level: 3, price: 60 },
  { level: 5, price: 100 },
  { level: 7, price: 160 },
  { level: 9, price: 240 },
  { level: WIDE_FIELD_LEVEL, price: 500 },
  { level: 15, price: 800 },
  { level: 18, price: 1200 },
  { level: 20, price: 1600 },
  { level: 22, price: 2000 },
  { level: 24, price: 2500 },
  { level: 26, price: 3000 },
]

/** 밭의 열과 줄. 번호는 윗줄 왼쪽부터 차례로이고, 개간도 이 순서로 열린다. 넓어지면 같은 번호가 새 자리로 옮겨 간다. */
export const fieldOf = (level: number) => (level >= WIDE_FIELD_LEVEL ? { cols: 7, rows: 4 } : { cols: 5, rows: 3 })

export const startOpened = () => Array.from({ length: START_PLOTS }, (_, i) => i)

/** 아직 잠긴 칸이 남아 있는 가장 앞 단계: 그 단계의 정보와 잠긴 칸들. 다 열렸으면 null. */
export function nextExpansion(opened: number[]) {
  for (let t = 0; t < EXPANSIONS.length; t++) {
    const first = START_PLOTS + t * EXPAND_STEP
    const plots = Array.from({ length: EXPAND_STEP }, (_, k) => first + k).filter((i) => i < PLOT_COUNT && !opened.includes(i))
    if (plots.length) return { ...EXPANSIONS[t], plots }
  }
  return null
}

/** 해금 단계에서 고르지 않아 잠겨 있는 작물 (종자 상점 후보). */
/** 다음에 받을 작물 단계: 아직 없는 작물 중 가장 앞 단계. 다 있으면 null. */
export const unlockAt = (unlocked: CropId[]) => UNLOCKS.find((u) => !unlocked.includes(u.options[0])) ?? null

/** 등급마다 값 배수. 일반 → 태초로 한 등급마다 약 3~4배 (합성이 해 볼 만하게). 특수 등급은 비슷한 높이의 등급 사이 값. */
const PRICE_MUL: Record<Grade, number> = { 0: 1, 1: 4, 2: 15, 3: 50, 4: 150, 5: 400, 6: 1000, 7: 2500, 8: 8, 9: 90, 10: 250, 11: 300, 12: 3000, 13: 20, 14: 20, 15: 20, 16: 20, 17: 80 }

export const sellPrice = (crop: ProduceId, grade: Grade) => PRODUCE[crop].price * PRICE_MUL[grade]
/** 마나 송이 판매가. */
export const MANA_PRICE = 40

/** 작물 + 등급에 해당하는 도감 항목. */
export function gradeId(crop: ProduceId, grade: Exclude<Grade, 0>): RareId {
  const c = PRODUCE[crop]
  // 8~10 은 isQuick 작물에서만 나온다.
  if (grade === 17) return `${crop as SigProduce}_sig`
  if (grade === 8 || grade === 9 || grade === 10) return `${crop as QuickCrop}_${QUIRKS[grade]}`
  if (isSeasonal(grade)) return `${crop as FruitId}_${SEASON_TIERS[grade - 13].tier}`
  if (isHidden(grade)) return `${crop}_${HIDDEN_TIERS[grade - 11].tier}`
  if (grade >= 5) return `${crop}_${HIGH_TIERS[grade - 5].tier}`
  return grade === 1 ? c.ripe : grade === 2 ? c.top : grade === 3 ? c.rare : c.legend
}

/** 합성: 같은 등급 3개 → 한 등급 위 1개, 5개 → 2개. 실패하면 3개는 1개, 5개는 2개만 같은 등급으로 돌아온다.
 * 성공 확률은 일반 80% 에서 한 등급마다 10% 씩 낮아져 천계 → 태초 20%. 일반 · 고급 · 최상급 · 희귀 · 전설 · 신화 · 천계만 (특수 등급은 못 합친다). */
export const MERGE_CHANCE: Partial<Record<Grade, number>> = { 0: 0.8, 1: 0.7, 2: 0.6, 3: 0.5, 4: 0.4, 5: 0.3, 6: 0.2 }
/** 합성하면 나오는 등급. 그 작물에 그 등급 그림이 없으면 null. */
export function mergeNext(crop: ProduceId, grade: Grade): Exclude<Grade, 0> | null {
  if (MERGE_CHANCE[grade] === undefined) return null
  const next = (grade + 1) as Exclude<Grade, 0>
  return gradeId(crop, next) in RARES ? next : null
}

export const produceName = (crop: ProduceId, grade: Grade) => (grade === 0 ? PRODUCE[crop].name : RARES[gradeId(crop, grade)].name)

/** 고급 · 최상급 · 희귀 · 그보다 높은 등급이 나오기 시작하는 횟수. 작물마다 그 작물을 거둔 횟수로 따로 센다. 초반에 비싼 작물이 나와 균형이 깨지지 않게 한다. */
const GRADE_FROM = { ripe: 5, top: 10, rare: 30, hero: 50, legend: 100, dream: 150, mythic: 200, celestial: 350, primordial: 500 }

/**
 * 수확 등급 뽑기. 고급 · 최상급 · 희귀는 전체 수확(harvests)이 늘수록 조금씩 오른다.
 * 고급부터 모든 등급은 그 작물을 GRADE_FROM 번 거둔 다음부터 나온다 (처음 몇 번은 늘 일반). 전설 이상은 그 작물을 거둘수록(grown) 오른다.
 * 고급 10%→최대 20% · 최상급 2%→최대 4% · 희귀 0.3%→최대 1.2%, 나머지는 일반.
 */
function gradeChances(harvests: number, grown = 0) {
  /** 풀린 순간 first 에서 시작해 수확할 때마다 step 씩, max 까지 오른다. */
  const after = (from: number, first: number, step: number, max: number) => (grown >= from ? Math.min(max, first + (grown - from) * step) : 0)
  const primordial = after(GRADE_FROM.primordial, 0.0001, 0.000002, 0.0005)
  const celestial = after(GRADE_FROM.celestial, 0.0002, 0.000004, 0.001)
  const mythic = after(GRADE_FROM.mythic, 0.0005, 0.00001, 0.002)
  const legend = after(GRADE_FROM.legend, 0.001, 0.00003, 0.005)
  const rare = grown >= GRADE_FROM.rare ? Math.min(0.012, 0.003 + harvests * 0.00003) : 0
  const top = grown >= GRADE_FROM.top ? Math.min(0.04, 0.02 + harvests * 0.0001) : 0
  const ripe = grown >= GRADE_FROM.ripe ? Math.min(0.2, 0.1 + harvests * 0.0005) : 0
  // 빨리 자라는 작물만: 변종 5%→최대 9% · 영웅 0.25%→최대 1% · 환상 0.08%→최대 0.35%.
  const odd = grown >= GRADE_FROM.ripe ? Math.min(0.09, 0.05 + harvests * 0.0004) : 0
  const hero = after(GRADE_FROM.hero, 0.0025, 0.00005, 0.01)
  const dream = after(GRADE_FROM.dream, 0.0008, 0.00002, 0.0035)
  return { primordial, celestial, mythic, legend, rare, top, ripe, odd, hero, dream }
}

/** 농부 숙련도가 다 오르는 레벨. 여기서부터 등급 확률이 gradeChances 그대로다. */
export const MASTERY_LEVEL = 100
/** 농부 숙련도: Lv.1 에서는 고급 이상 확률이 1/4 이고, 레벨이 오를수록 고르게 늘어 MASTERY_LEVEL 에서 1 이 된다. */
export const mastery = (level: number) => Math.min(1, 0.25 + (0.75 * (Math.max(1, level) - 1)) / (MASTERY_LEVEL - 1))

/** harvests: 전체 수확 횟수, grown: 이 작물을 거둔 횟수. boost: 고급 이상 모든 등급의 확률에 곱하는 값 (제철 작물). level: 농부 레벨 (숙련도). */
/** 보너스가 최대로 겹쳐도 일반 등급이 나오는 최소 확률. 고급 · 최상급 · 변종만 이 한도로 묶고, 희귀 이상은 보너스를 다 받는다. */
export const NORMAL_FLOOR = 0.5

export function rollGrade(crop: ProduceId, harvests: number, grown: number, r = Math.random(), boost = 1, level = MASTERY_LEVEL): Grade {
  const p = gradeChances(harvests, grown)
  const quick = isQuick(crop)
  const full = boost * mastery(level)
  // 희귀 이상은 full 배 그대로. 고급 · 최상급 · 변종은 일반이 절반은 남을 만큼만 넓힌다.
  const high = (p.primordial + p.celestial + p.mythic + p.legend + p.rare + (quick ? p.dream + p.hero : 0)) * full
  const low = p.top + p.ripe + (quick ? p.odd : 0)
  const lowMul = low > 0 ? Math.max(0, Math.min(full, (1 - NORMAL_FLOOR - high) / low)) : 0
  const slots: [Grade, number][] = [
    [7, p.primordial * full],
    [6, p.celestial * full],
    [5, p.mythic * full],
    [10, quick ? p.dream * full : 0],
    [4, p.legend * full],
    [9, quick ? p.hero * full : 0],
    [3, p.rare * full],
    [2, p.top * lowMul],
    [8, quick ? p.odd * lowMul : 0],
    [1, p.ripe * lowMul],
  ]
  for (const [grade, chance] of slots) {
    if (r < chance) return grade
    r -= chance
  }
  return 0
}

/** 장터 등급(1 고급 · 2 최상급)을 수확 한 번에 뽑을 확률. 0(일반)은 사실상 항상 나오므로 1. */
export function sellGradeChance(grade: SellGrade, harvests: number, level = MASTERY_LEVEL): number {
  if (grade === 0) return 1
  // 의뢰 기한은 이미 풀린 작물 기준으로 잡는다.
  const { top, ripe } = gradeChances(harvests, Infinity)
  return (grade === 1 ? ripe : top) * mastery(level)
}

/**
 * 손님 의뢰 기한. 일반은 금방 모으니 짧게 주고, 확률이 걸린 등급(고급·최상급)은
 * 그 확률대로 qty개를 모으는 데 드는 기대 수확 횟수에 여유(2.2배)를 두고 날짜로 환산한다.
 * harvestsPerDay는 지금 열린 밭 수로 어림잡은 하루 수확 가능 횟수.
 */
export function orderDays(grade: SellGrade, qty: number, harvests: number, harvestsPerDay: number, level = MASTERY_LEVEL): number {
  if (grade === 0) return 6
  const chance = sellGradeChance(grade, harvests, level)
  const days = Math.ceil(((qty / chance) * 2.2) / Math.max(1, harvestsPerDay))
  return Math.min(90, Math.max(10, days))
}

/** 창고: 작물별 · 등급별 개수 (모든 등급). */
export type Inventory = Record<ProduceId, Record<Grade, number>>
export const emptyInventory = (): Inventory =>
  Object.fromEntries(PRODUCE_IDS.map((k) => [k, { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0, 13: 0, 14: 0, 15: 0, 16: 0, 17: 0 }])) as Inventory

type RareInfo = { name: string; grade: Exclude<Grade, 0>; fame: number; color: string; desc: string; from: string }

const BASE_RARES: Record<Exclude<RareId, HighRareId | SeasonFruitId | SigRareId>, RareInfo> = {
  ...FISH_RARES,
  ...GOOD_RARES,
  cherry_ripe: {
    name: '잘익은 체리',
    grade: 1,
    fame: 2,
    color: '#d81c3c',
    desc: '꼭지까지 탱탱하다. 하나 집으면 어느새 접시가 비어 있다.',
    from: '체리 수확 (고급)',
  },
  cherry_top: {
    name: '보석 체리',
    grade: 2,
    fame: 5,
    color: '#ff6fb0',
    desc: '햇빛에 비추면 속이 비친다. 보석상이 진열장에 올려 둔 적도 있다.',
    from: '체리 수확 (최상급)',
  },
  sakura_cherry: {
    name: '벚꽃 체리',
    grade: 3,
    fame: 25,
    color: '#ffb8d0',
    desc: '베어 물면 벚꽃 향이 퍼진다. 꽃이 진 뒤에도 봄이 남아 있는 체리.',
    from: '체리 수확',
  },
  twinstar_cherry: {
    name: '쌍둥이별 체리',
    grade: 4,
    fame: 60,
    color: '#8ac8ff',
    desc: '한 꼭지에 별 두 개가 열렸다. 나눠 먹은 두 사람은 멀리 있어도 서로를 찾는다고 한다.',
    from: '체리 수확 (전설)',
  },
  peach_ripe: {
    name: '잘익은 복숭아',
    grade: 1,
    fame: 2,
    color: '#ff8f78',
    desc: '손으로 살짝 누르기만 해도 달콤한 물이 배어난다.',
    from: '복숭아 수확 (고급)',
  },
  peach_top: {
    name: '꿀 복숭아',
    grade: 2,
    fame: 5,
    color: '#ffd04a',
    desc: '꿀벌이 꽃인 줄 알고 따라온다. 잼을 만들 때 설탕이 필요 없다.',
    from: '복숭아 수확 (최상급)',
  },
  cloud_peach: {
    name: '구름 복숭아',
    grade: 3,
    fame: 25,
    color: '#ffd0e8',
    desc: '구름처럼 가벼워 묶어 두지 않으면 떠오른다. 하늘섬에서만 열린다.',
    from: '복숭아 수확',
  },
  fairy_peach: {
    name: '선녀 복숭아',
    grade: 4,
    fame: 60,
    color: '#fff0f4',
    desc: '선녀가 떨어뜨린 씨앗에서 자랐다. 한 입이면 백 년 젊어진다는 소문이 있다.',
    from: '복숭아 수확 (전설)',
  },
  apple_ripe: {
    name: '잘익은 사과',
    grade: 1,
    fame: 2,
    color: '#d8282c',
    desc: '아삭 소리가 옆집까지 들린다. 파이 가게가 먼저 예약해 간다.',
    from: '사과 수확 (고급)',
  },
  apple_top: {
    name: '황금 사과',
    grade: 2,
    fame: 5,
    color: '#ffcf3f',
    desc: '껍질이 금빛이다. 왕국 잔칫상 한가운데에 놓이는 사과.',
    from: '사과 수확 (최상급)',
  },
  rainbow_apple: {
    name: '무지개 사과',
    grade: 3,
    fame: 25,
    color: '#9fe08a',
    desc: '베어 물 때마다 맛이 바뀐다. 비가 갠 날 아침에 딴 것이 가장 달다.',
    from: '사과 수확',
  },
  eternal_apple: {
    name: '영원의 사과',
    grade: 4,
    fame: 60,
    color: '#3fc0b0',
    desc: '따고 나서 천 년이 지나도 시들지 않는다. 시간도 이 사과 앞에서는 걸음을 멈춘다.',
    from: '사과 수확 (전설)',
  },
  mandarin_ripe: {
    name: '잘익은 귤',
    grade: 1,
    fame: 2,
    color: '#ff8a14',
    desc: '껍질이 저절로 벗겨진다. 겨울밤 이불 속 단짝.',
    from: '귤 수확 (고급)',
  },
  mandarin_top: {
    name: '노을 귤',
    grade: 2,
    fame: 5,
    color: '#ff6a5a',
    desc: '저녁노을을 머금은 듯 붉다. 한 알만 까도 방 안이 향기로 가득 찬다.',
    from: '귤 수확 (최상급)',
  },
  snow_mandarin: {
    name: '눈꽃 귤',
    grade: 3,
    fame: 25,
    color: '#bfe6f0',
    desc: '속살에 눈 결정이 박혀 있다. 입에 넣으면 사르르 녹는다.',
    from: '귤 수확',
  },
  sun_mandarin: {
    name: '태양 귤',
    grade: 4,
    fame: 60,
    color: '#ffb63a',
    desc: '스스로 빛을 낸다. 한겨울에도 이 귤이 열린 나무 밑은 눈이 쌓이지 않는다.',
    from: '귤 수확 (전설)',
  },
  apricot_ripe: {
    name: '잘익은 살구',
    grade: 1,
    fame: 2,
    color: '#f07a1c',
    desc: '볼이 발그레하게 익었다. 한 입 베면 새콤한 단물이 턱까지 흐른다.',
    from: '살구 수확 (고급)',
  },
  apricot_top: {
    name: '노을 살구',
    grade: 2,
    fame: 5,
    color: '#ffc040',
    desc: '해 질 녘 하늘 빛을 그대로 담았다. 장터에서 노을 한 조각이라고 불린다.',
    from: '살구 수확 (최상급)',
  },
  honey_apricot: {
    name: '꿀 살구',
    grade: 3,
    fame: 25,
    color: '#e8a010',
    desc: '꿀벌들이 나무를 떠나지 않는다. 껍질에 꿀방울이 맺혀 있다.',
    from: '살구 수확',
  },
  moon_apricot: {
    name: '달빛 살구',
    grade: 4,
    fame: 60,
    color: '#fff0b0',
    desc: '보름밤에만 익는다. 어두운 곳에 두면 은은하게 빛난다.',
    from: '살구 수확 (전설)',
  },
  plum_ripe: {
    name: '잘익은 자두',
    grade: 1,
    fame: 2,
    color: '#8a2a6a',
    desc: '껍질에 하얀 분이 곱게 앉았다. 손으로 닦으면 보랏빛이 반짝인다.',
    from: '자두 수확 (고급)',
  },
  plum_top: {
    name: '장밋빛 자두',
    grade: 2,
    fame: 5,
    color: '#ff5a7a',
    desc: '장미처럼 붉게 물들었다. 향을 맡으면 꽃밭에 선 것 같다.',
    from: '자두 수확 (최상급)',
  },
  dew_plum: {
    name: '이슬 자두',
    grade: 3,
    fame: 25,
    color: '#9a7ae0',
    desc: '새벽 이슬이 굴러 내리지 않고 그대로 맺혀 있다. 아침마다 맛이 새로 차오른다.',
    from: '자두 수확',
  },
  starnight_plum: {
    name: '별밤 자두',
    grade: 4,
    fame: 60,
    color: '#3a3a8a',
    desc: '속을 갈라 보면 작은 별이 박혀 있다. 한여름 밤하늘을 닮았다.',
    from: '자두 수확 (전설)',
  },
  pear_ripe: {
    name: '잘익은 배',
    grade: 1,
    fame: 2,
    color: '#c8a030',
    desc: '껍질의 점이 고르게 퍼졌다. 사각 베어 물면 시원한 물이 쏟아진다.',
    from: '배 수확 (고급)',
  },
  pear_top: {
    name: '꿀배',
    grade: 2,
    fame: 5,
    color: '#ffe060',
    desc: '속살이 꿀처럼 투명하다. 감기 걸린 아이에게 달여 주면 금세 낫는다고 한다.',
    from: '배 수확 (최상급)',
  },
  fullmoon_pear: {
    name: '보름달 배',
    grade: 3,
    fame: 25,
    color: '#f4f0dc',
    desc: '동그랗고 하얗게 빛난다. 추석 밤 상에 오르면 달이 하나 더 뜬 것 같다.',
    from: '배 수확',
  },
  golden_pear: {
    name: '황금 배',
    grade: 4,
    fame: 60,
    color: '#ffcf3a',
    desc: '껍질이 금빛으로 반짝인다. 왕실 잔치에서만 깎아 낸다는 귀한 배.',
    from: '배 수확 (전설)',
  },
  persimmon_ripe: {
    name: '잘익은 감',
    grade: 1,
    fame: 2,
    color: '#f0601a',
    desc: '주홍빛이 꽉 찼다. 떫은맛이 빠지고 단맛만 남았다.',
    from: '감 수확 (고급)',
  },
  persimmon_top: {
    name: '단감',
    grade: 2,
    fame: 5,
    color: '#ffb030',
    desc: '아삭하고 달다. 껍질째 먹어도 떫지 않은 귀한 단감.',
    from: '감 수확 (최상급)',
  },
  hongsi_persimmon: {
    name: '홍시',
    grade: 3,
    fame: 25,
    color: '#ff4a2a',
    desc: '말랑하게 익어 숟가락으로 떠먹는다. 서리 내린 아침에 가장 달다.',
    from: '감 수확',
  },
  thousand_persimmon: {
    name: '천년 감',
    grade: 4,
    fame: 60,
    color: '#ffa020',
    desc: '천 년 묵은 감나무에서 딱 하나 열렸다. 까치도 이것만은 남겨 둔다.',
    from: '감 수확 (전설)',
  },
  lemon_ripe: {
    name: '잘익은 레몬',
    grade: 1,
    fame: 2,
    color: '#ffd010',
    desc: '향이 진하다. 손에 쥐기만 해도 졸음이 달아난다.',
    from: '레몬 수확 (고급)',
  },
  lemon_top: {
    name: '라임 레몬',
    grade: 2,
    fame: 5,
    color: '#a8d830',
    desc: '초록빛이 도는 상큼한 레몬. 한 방울이면 요리 맛이 확 산다.',
    from: '레몬 수확 (최상급)',
  },
  sugar_lemon: {
    name: '설탕 레몬',
    grade: 3,
    fame: 25,
    color: '#fff4a0',
    desc: '껍질에 설탕 결정이 맺혀 있다. 시지 않고 사탕처럼 달다.',
    from: '레몬 수확',
  },
  thunder_lemon: {
    name: '번개 레몬',
    grade: 4,
    fame: 60,
    color: '#ffe84a',
    desc: '한 입 깨물면 찌릿하고 번개가 친다. 잠이 확 깬다.',
    from: '레몬 수확 (전설)',
  },
  potato_ripe: {
    name: '잘익은 감자',
    grade: 1,
    fame: 2,
    color: '#e0b878',
    desc: '껍질이 얇고 속이 포슬포슬하다. 주점 감자 수프에 들어가면 손님이 두 그릇씩 시킨다.',
    from: '감자 수확 (고급)',
  },
  potato_top: {
    name: '황금 감자',
    grade: 2,
    fame: 5,
    color: '#ffd35a',
    desc: '햇빛에 비추면 금빛이 돈다. 상인들이 부르는 값이 매번 다르다.',
    from: '감자 수확 (최상급)',
  },
  wheat_ripe: {
    name: '잘익은 밀',
    grade: 1,
    fame: 2,
    color: '#f0cf6a',
    desc: '알이 꽉 차 이삭이 고개를 숙였다. 제빵사가 반가워하는 밀.',
    from: '밀 수확 (고급)',
  },
  wheat_top: {
    name: '은빛 밀',
    grade: 2,
    fame: 5,
    color: '#dfe6ee',
    desc: '달밤에 이삭이 은색으로 반짝인다. 길드 연회용 빵에만 쓰인다.',
    from: '밀 수확 (최상급)',
  },
  turnip_ripe: {
    name: '잘익은 순무',
    grade: 1,
    fame: 2,
    color: '#f3d6f0',
    desc: '단맛이 깊게 들었다. 날로 씹어도 아삭하고 달다.',
    from: '순무 수확 (고급)',
  },
  turnip_top: {
    name: '루비 순무',
    grade: 2,
    fame: 5,
    color: '#ff7a9a',
    desc: '속살이 보석처럼 붉다. 귀족들이 샐러드 장식으로 탐낸다.',
    from: '순무 수확 (최상급)',
  },
  moon_potato: {
    name: '월광 감자',
    grade: 3,
    fame: 25,
    color: '#a9bcff',
    desc: '달빛을 머금어 밤이면 은은히 빛난다. 마법사들이 마나 회복용으로 탐낸다.',
    from: '감자 수확',
  },
  star_wheat: {
    name: '별빛 황금밀',
    grade: 3,
    fame: 25,
    color: '#ffd84a',
    desc: '이 밀로 구운 빵을 먹은 용사는 사흘 밤낮을 지치지 않았다고 한다.',
    from: '밀 수확',
  },
  dragon_turnip: {
    name: '용숨결 순무',
    grade: 3,
    fame: 25,
    color: '#ff6a3d',
    desc: '한 입 베어 물면 입에서 불꽃이 인다. 화염 저항 물약의 핵심 재료.',
    from: '순무 수확',
  },
  mana_mushroom: {
    name: '마나 송이',
    grade: 3,
    fame: 25,
    color: '#7ee8d0',
    desc: '오래 묵은 흙 속에서만 자란다. 힐러들의 치유 주문을 두 배로 증폭시킨다.',
    from: '땅 갈기 중 우연히',
  },
  carrot_ripe: {
    name: '잘익은 당근',
    grade: 1,
    fame: 2,
    color: '#ff7a22',
    desc: '뿌리 끝까지 주홍빛이 꽉 찼다. 마구간 말들이 줄을 선다.',
    from: '당근 수확 (고급)',
  },
  carrot_top: {
    name: '수정 당근',
    grade: 2,
    fame: 5,
    color: '#bfe0ff',
    desc: '투명한 속살 너머로 햇빛이 비친다. 연금술사들의 시약 재료.',
    from: '당근 수확 (최상급)',
  },
  fairy_carrot: {
    name: '요정 당근',
    grade: 3,
    fame: 25,
    color: '#ffb0d4',
    desc: '밤마다 밭에서 날개를 펴고 몰래 산책한다는 소문이 있다.',
    from: '당근 수확',
  },
  earth_carrot: {
    name: '대지의 당근',
    grade: 4,
    fame: 60,
    color: '#d99a48',
    desc: '뽑을 때 땅이 낮게 울렸다. 먹으면 대지의 기운이 온몸에 돈다.',
    from: '당근 수확 (전설)',
  },
  pumpkin_ripe: {
    name: '잘익은 호박',
    grade: 1,
    fame: 2,
    color: '#ff8a26',
    desc: '두드리면 통통 맑은 소리가 난다. 수확제 파이의 단골 재료.',
    from: '호박 수확 (고급)',
  },
  pumpkin_top: {
    name: '별무늬 호박',
    grade: 2,
    fame: 5,
    color: '#ffcf3f',
    desc: '껍질에 별자리 무늬가 새겨져 있다. 점성술사들이 비싸게 사 간다.',
    from: '호박 수확 (최상급)',
  },
  carriage_pumpkin: {
    name: '마차 호박',
    grade: 3,
    fame: 25,
    color: '#ffe2a0',
    desc: '자정이 되면 마차로 변한다고 한다. 바퀴는 이미 달려 있다.',
    from: '호박 수확',
  },
  witch_pumpkin: {
    name: '마녀왕의 호박',
    grade: 4,
    fame: 60,
    color: '#9b6ad6',
    desc: '마녀왕의 모자를 쓰고 태어났다. 속을 파면 별빛 수프가 끓는다.',
    from: '호박 수확 (전설)',
  },
  strawberry_ripe: {
    name: '잘익은 딸기',
    grade: 1,
    fame: 2,
    color: '#e8304a',
    desc: '꼭지까지 붉게 익어 향이 밭 너머까지 퍼진다.',
    from: '딸기 수확 (고급)',
  },
  strawberry_top: {
    name: '보석 딸기',
    grade: 2,
    fame: 5,
    color: '#ff6fb0',
    desc: '보석처럼 깎인 면이 반짝인다. 귀족 연회의 디저트 장식.',
    from: '딸기 수확 (최상급)',
  },
  heart_strawberry: {
    name: '하트 딸기',
    grade: 3,
    fame: 25,
    color: '#ff4f78',
    desc: '반으로 나눠 먹으면 사이가 좋아진다는 전설이 있다.',
    from: '딸기 수확',
  },
  goddess_strawberry: {
    name: '여신의 딸기',
    grade: 4,
    fame: 60,
    color: '#fff0f4',
    desc: '새하얀 과육에 빛이 맺혔다. 신전에 바치는 단 하나의 과일.',
    from: '딸기 수확 (전설)',
  },
  corn_ripe: {
    name: '잘익은 옥수수',
    grade: 1,
    fame: 2,
    color: '#ffbf1a',
    desc: '수염이 갈색으로 마르고 알이 탱글탱글하다.',
    from: '옥수수 수확 (고급)',
  },
  corn_top: {
    name: '무지개 옥수수',
    grade: 2,
    fame: 5,
    color: '#c3a2ff',
    desc: '알마다 색이 다르다. 한 줄씩 맛도 다르다는 소문.',
    from: '옥수수 수확 (최상급)',
  },
  thunder_corn: {
    name: '번개 옥수수',
    grade: 3,
    fame: 25,
    color: '#fff3a0',
    desc: '만지면 찌릿하다. 튀기면 천둥소리를 내며 터진다.',
    from: '옥수수 수확',
  },
  sun_corn: {
    name: '태양 옥수수',
    grade: 4,
    fame: 60,
    color: '#ff9a2a',
    desc: '한낮의 해를 품었다. 겨울밤에도 이 옥수수 곁은 따뜻하다.',
    from: '옥수수 수확 (전설)',
  },
  tomato_ripe: {
    name: '잘익은 토마토',
    grade: 1,
    fame: 2,
    color: '#e8382e',
    desc: '꼭지 아래까지 빨갛게 익었다. 한 입 베면 즙이 팡 터진다.',
    from: '토마토 수확 (고급)',
  },
  tomato_top: {
    name: '홍옥 토마토',
    grade: 2,
    fame: 5,
    color: '#d61f3c',
    desc: '보석처럼 각진 빛이 돈다. 귀족 만찬의 첫 접시에 오른다.',
    from: '토마토 수확 (최상급)',
  },
  sunrise_tomato: {
    name: '해돋이 토마토',
    grade: 3,
    fame: 25,
    color: '#ff7a3d',
    desc: '아침 해를 닮아 위는 붉고 아래는 노랗다. 먹으면 하루 종일 기운이 난다.',
    from: '토마토 수확',
  },
  star_tomato: {
    name: '별똥별 토마토',
    grade: 4,
    fame: 60,
    color: '#5a4ab0',
    desc: '별똥별이 떨어진 밤에만 맺힌다. 껍질 속에 작은 별들이 반짝인다.',
    from: '토마토 수확 (전설)',
  },
  eggplant_ripe: {
    name: '잘익은 가지',
    grade: 1,
    fame: 2,
    color: '#6a3aac',
    desc: '윤기가 자르르 흐른다. 구우면 속이 버터처럼 녹는다.',
    from: '가지 수확 (고급)',
  },
  eggplant_top: {
    name: '자수정 가지',
    grade: 2,
    fame: 5,
    color: '#b07ae0',
    desc: '속이 비칠 듯 맑은 보랏빛. 마법사들이 장식으로 걸어 둔다.',
    from: '가지 수확 (최상급)',
  },
  night_eggplant: {
    name: '밤하늘 가지',
    grade: 3,
    fame: 25,
    color: '#2e2a6a',
    desc: '껍질에 초승달과 별이 떠 있다. 밤에 보면 진짜 하늘 같다.',
    from: '가지 수확',
  },
  abyss_eggplant: {
    name: '심연의 가지',
    grade: 4,
    fame: 60,
    color: '#3a1a4a',
    desc: '끝을 알 수 없는 어둠을 품었다. 어둠 마법사들이 목숨 걸고 찾는다.',
    from: '가지 수확 (전설)',
  },
  sweetpotato_ripe: {
    name: '잘익은 고구마',
    grade: 1,
    fame: 2,
    color: '#a8385f',
    desc: '껍질이 단단하고 속이 꽉 찼다. 찌면 포슬포슬하다.',
    from: '고구마 수확 (고급)',
  },
  sweetpotato_top: {
    name: '꿀 고구마',
    grade: 2,
    fame: 5,
    color: '#ffcf4a',
    desc: '자르면 꿀이 뚝뚝 흐른다. 아이들이 줄을 서는 간식.',
    from: '고구마 수확 (최상급)',
  },
  roast_sweetpotato: {
    name: '군고구마 정령',
    grade: 3,
    fame: 25,
    color: '#7a3a2a',
    desc: '캘 때부터 따끈따끈하다. 겨울밤 모닥불 곁에 나타난다는 정령.',
    from: '고구마 수확',
  },
  lava_sweetpotato: {
    name: '용암 고구마',
    grade: 4,
    fame: 60,
    color: '#4a2a2a',
    desc: '갈라진 틈마다 용암이 흐른다. 화산의 심장이라 불린다.',
    from: '고구마 수확 (전설)',
  },
  watermelon_ripe: {
    name: '잘익은 수박',
    grade: 1,
    fame: 2,
    color: '#4ea83a',
    desc: '두드리면 통통 맑게 울린다. 줄무늬가 선명하다.',
    from: '수박 수확 (고급)',
  },
  watermelon_top: {
    name: '꿀줄 수박',
    grade: 2,
    fame: 5,
    color: '#f2c94a',
    desc: '줄무늬가 꿀빛으로 빛난다. 한 조각이면 여름이 시원하다.',
    from: '수박 수확 (최상급)',
  },
  frost_watermelon: {
    name: '서리 수박',
    grade: 3,
    fame: 25,
    color: '#bfe6f0',
    desc: '한여름에도 차갑다. 얼음 마법을 걸어 둔 것 같다.',
    from: '수박 수확',
  },
  giant_watermelon: {
    name: '거인의 수박',
    grade: 4,
    fame: 60,
    color: '#3e9a2e',
    desc: '거인족이 한 입에 먹던 바로 그 수박. 마을 잔치 하나가 거뜬하다.',
    from: '수박 수확 (전설)',
  },
  grape_ripe: {
    name: '잘익은 포도',
    grade: 1,
    fame: 2,
    color: '#5e3ea8',
    desc: '알이 터질 듯 탱탱하다. 송이째 들면 묵직하다.',
    from: '포도 수확 (고급)',
  },
  grape_top: {
    name: '샤인 포도',
    grade: 2,
    fame: 5,
    color: '#b6e07a',
    desc: '햇빛에 비추면 알마다 반짝인다. 껍질째 먹어도 달다.',
    from: '포도 수확 (최상급)',
  },
  wine_grape: {
    name: '와인 정령 포도',
    grade: 3,
    fame: 25,
    color: '#8a1e3a',
    desc: '송이 끝에서 붉은 방울이 똑 떨어진다. 주점 주인이 눈독 들이는 포도.',
    from: '포도 수확',
  },
  melon_ripe: {
    name: '잘익은 멜론',
    grade: 1,
    fame: 3,
    color: '#7fb84a',
    desc: '그물무늬가 촘촘하게 올라왔다. 꼭지 쪽에서 달콤한 향이 난다.',
    from: '멜론 수확 (고급)',
  },
  melon_top: {
    name: '머스크 멜론',
    grade: 2,
    fame: 8,
    color: '#f0b45a',
    desc: '하루도 빠짐없이 돌본 밭에서만 나는 멜론. 속살이 주황빛으로 녹아내린다.',
    from: '멜론 수확 (최상급)',
  },
  moonlight_melon: {
    name: '달빛 멜론',
    grade: 3,
    fame: 30,
    color: '#cfe4ff',
    desc: '밤마다 달빛을 받아 그물무늬가 은빛으로 빛난다. 새벽에 따야 가장 달다.',
    from: '멜론 수확',
  },
  crown_melon: {
    name: '왕관 멜론',
    grade: 4,
    fame: 70,
    color: '#ffd84a',
    desc: '꼭지에 작은 왕관이 돋은 멜론. 한 해 동안 매일 찾아온 농부에게만 열린다는 이야기가 있다.',
    from: '멜론 수확 (전설)',
  },
  ginseng_ripe: {
    name: '잘여문 인삼',
    grade: 1,
    fame: 4,
    color: '#e0c080',
    desc: '잔뿌리가 고르게 뻗었다. 흙 냄새 사이로 쌉싸름한 향이 올라온다.',
    from: '인삼 수확 (고급)',
  },
  ginseng_top: {
    name: '육년근 인삼',
    grade: 2,
    fame: 10,
    color: '#f6c870',
    desc: '여섯 해를 기다린 듯 굵고 단단하다. 약방 할머니가 두 손으로 받는다.',
    from: '인삼 수확 (최상급)',
  },
  wild_ginseng: {
    name: '산삼',
    grade: 3,
    fame: 33,
    color: '#cfe4a8',
    desc: '밭에서 났는데도 산 냄새가 난다. 잔뿌리 끝에 이끼가 맺혀 있다.',
    from: '인삼 수확',
  },
  millennium_ginseng: {
    name: '천년 산삼',
    grade: 4,
    fame: 74,
    color: '#ffd84a',
    desc: '뿌리마다 금빛이 돈다. 캐는 날 밤 꿈에 하얀 사슴이 나왔다는 이야기가 있다.',
    from: '인삼 수확 (전설)',
  },
  chili_ripe: {
    name: '잘익은 고추',
    grade: 1,
    fame: 5,
    color: '#d8322a',
    desc: '끝까지 빨갛게 물들었다. 한 입만 깨물어도 땀이 난다.',
    from: '고추 수확 (고급)',
  },
  chili_top: {
    name: '태양초',
    grade: 2,
    fame: 12,
    color: '#c0201e',
    desc: '햇볕에 바짝 말린 듯 윤이 난다. 장 담그는 집마다 찾는 고추.',
    from: '고추 수확 (최상급)',
  },
  flame_chili: {
    name: '불꽃 고추',
    grade: 3,
    fame: 36,
    color: '#ff7a2a',
    desc: '꼭지에서 작은 불꽃이 일렁인다. 겨울에 주머니에 넣으면 손이 따뜻하다.',
    from: '고추 수확',
  },
  dragon_chili: {
    name: '용의 고추',
    grade: 4,
    fame: 78,
    color: '#8a1424',
    desc: '검붉은 껍질에 금빛 비늘무늬가 돋았다. 용도 울고 간다는 매운맛.',
    from: '고추 수확 (전설)',
  },
  pineapple_ripe: {
    name: '잘익은 파인애플',
    grade: 1,
    fame: 5,
    color: '#f0b02e',
    desc: '눈마다 노랗게 익었다. 잎을 당기면 쏙 빠진다.',
    from: '파인애플 수확 (고급)',
  },
  pineapple_top: {
    name: '골드 파인애플',
    grade: 2,
    fame: 12,
    color: '#ffd84a',
    desc: '껍질까지 금빛으로 익었다. 자르면 단물이 접시에 고인다.',
    from: '파인애플 수확 (최상급)',
  },
  star_pineapple: {
    name: '별빛 파인애플',
    grade: 3,
    fame: 36,
    color: '#cfe0ff',
    desc: '밤이면 껍질 눈마다 별이 하나씩 켜진다.',
    from: '파인애플 수확',
  },
  sun_pineapple: {
    name: '태양 파인애플',
    grade: 4,
    fame: 78,
    color: '#ffcf2a',
    desc: '둘레로 햇살이 뻗는다. 비 오는 날에도 밭이 환하다.',
    from: '파인애플 수확 (전설)',
  },
  dragonfruit_ripe: {
    name: '잘익은 용과',
    grade: 1,
    fame: 6,
    color: '#e03a7e',
    desc: '비늘 끝까지 초록이 또렷하다. 속은 하얗고 까만 씨가 콕콕 박혔다.',
    from: '용과 수확 (고급)',
  },
  dragonfruit_top: {
    name: '노란 용과',
    grade: 2,
    fame: 14,
    color: '#ffd84a',
    desc: '노랗게 익은 귀한 용과. 꿀처럼 달아 금방 동난다.',
    from: '용과 수확 (최상급)',
  },
  azure_dragonfruit: {
    name: '청룡 용과',
    grade: 3,
    fame: 39,
    color: '#4ab8d8',
    desc: '푸른 껍질에 서늘한 기운이 감돈다. 한여름에도 차갑다.',
    from: '용과 수확',
  },
  golden_dragonfruit: {
    name: '황룡 용과',
    grade: 4,
    fame: 82,
    color: '#ffc82a',
    desc: '비늘마다 금빛이 타오른다. 왕궁 잔칫상에만 오른다는 열매.',
    from: '용과 수확 (전설)',
  },
  saffron_ripe: {
    name: '잘핀 사프란',
    grade: 1,
    fame: 7,
    color: '#a070e0',
    desc: '꽃잎이 활짝 열렸다. 붉은 암술 세 가닥이 곧게 섰다.',
    from: '사프란 수확 (고급)',
  },
  saffron_top: {
    name: '진홍 사프란',
    grade: 2,
    fame: 16,
    color: '#c89cf4',
    desc: '암술이 유난히 붉고 길다. 한 꼬집에 금화 한 닢이라는 향신료.',
    from: '사프란 수확 (최상급)',
  },
  frost_saffron: {
    name: '서리 사프란',
    grade: 3,
    fame: 42,
    color: '#e8f4ff',
    desc: '첫서리를 맞고도 피어났다. 꽃잎이 눈처럼 하얗다.',
    from: '사프란 수확',
  },
  golden_saffron: {
    name: '황금 사프란',
    grade: 4,
    fame: 86,
    color: '#ffd84a',
    desc: '꽃잎까지 금빛으로 핀 사프란. 향이 밭 전체에 퍼진다.',
    from: '사프란 수확 (전설)',
  },
  millennium_grape: {
    name: '천년 포도',
    grade: 4,
    fame: 60,
    color: '#ffe7a0',
    desc: '천 년에 한 번 열린다는 황금빛 포도. 한 알에 천 년의 햇살이 담겼다.',
    from: '포도 수확 (전설)',
  },
  world_potato: {
    name: '세계수 감자',
    grade: 4,
    fame: 60,
    color: '#8fe07a',
    desc: '세계수 뿌리 곁에서만 맺힌다는 감자. 한 알이면 마을 하나가 한 해를 난다.',
    from: '감자 수확 (전설)',
  },
  heaven_wheat: {
    name: '천상의 밀',
    grade: 4,
    fame: 60,
    color: '#fff3a8',
    desc: '이삭마다 작은 빛이 맺혀 있다. 이 밀로 구운 성찬은 신전에만 바쳐진다.',
    from: '밀 수확 (전설)',
  },
  phoenix_turnip: {
    name: '불사조 순무',
    grade: 4,
    fame: 60,
    color: '#ff9a3d',
    desc: '시들어도 재 속에서 다시 싹을 틔운다. 부활 물약의 전설적인 재료.',
    from: '순무 수확 (전설)',
  },
  potato_odd: {
    name: '룬무늬 감자',
    grade: 8,
    fame: 3,
    color: '#5fd8cc',
    desc: '껍질에 아무도 읽지 못하는 옛 글자가 새겨져 있다. 대현자가 한 자루를 통째로 사 갔다.',
    from: '감자 수확 (변종)',
  },
  potato_hero: {
    name: '단단한 감자',
    grade: 9,
    fame: 40,
    color: '#8fa4c4',
    desc: '기사 갑옷만큼 단단한 감자. 삶는 데 꼬박 하루가 걸리지만 그만큼 든든하다.',
    from: '감자 수확 (영웅)',
  },
  potato_dream: {
    name: '용비늘 감자',
    grade: 10,
    fame: 90,
    color: '#45bfa6',
    desc: '용이 낮잠을 자던 자리에서 자랐다. 껍질이 비늘처럼 겹겹이 빛나고 불에도 타지 않는다.',
    from: '감자 수확 (환상)',
  },
  turnip_odd: {
    name: '말랑한 순무',
    grade: 8,
    fame: 3,
    color: '#8be06a',
    desc: '슬라임만큼 말랑한 순무. 떨어뜨리면 통통 튀어서 잡으러 다녀야 한다.',
    from: '순무 수확 (변종)',
  },
  turnip_hero: {
    name: '광맥 순무',
    grade: 9,
    fame: 40,
    color: '#d9a52c',
    desc: '드워프 광산 위에서 자라 금맥이 스며들었다. 썰 때마다 곡괭이 부딪는 소리가 난다.',
    from: '순무 수확 (영웅)',
  },
  turnip_dream: {
    name: '오로라 순무',
    grade: 10,
    fame: 90,
    color: '#7aa4f7',
    desc: '북쪽 끝 하늘의 빛이 땅속까지 스며들었다. 밤이면 색이 천천히 흐른다.',
    from: '순무 수확 (환상)',
  },
  carrot_odd: {
    name: '울부짖는 당근',
    grade: 8,
    fame: 3,
    color: '#a97a58',
    desc: '만드라고라 옆에서 자란 탓에 뽑을 때 비명을 지른다. 맛은 의외로 순하다.',
    from: '당근 수확 (변종)',
  },
  carrot_hero: {
    name: '엘프숲의 당근',
    grade: 9,
    fame: 40,
    color: '#4fae62',
    desc: '엘프의 숲에서 날아온 씨앗이 자랐다. 잎맥이 새겨진 뿌리에서 숲 냄새가 난다.',
    from: '당근 수확 (영웅)',
  },
  carrot_dream: {
    name: '무지개 당근',
    grade: 10,
    fame: 90,
    color: '#f0a8e0',
    desc: '유니콘이 쉬어 간 풀밭에서만 자란다. 한 입마다 다른 색의 맛이 난다.',
    from: '당근 수확 (환상)',
  },
  strawberry_odd: {
    name: '핏빛 딸기',
    grade: 8,
    fame: 3,
    color: '#a3203f',
    desc: '흡혈귀 성의 뜰에서 자라던 품종. 해가 지면 빛깔이 더 짙어진다.',
    from: '딸기 수확 (변종)',
  },
  strawberry_hero: {
    name: '마력 깃든 딸기',
    grade: 9,
    fame: 40,
    color: '#7768e4',
    desc: '마법사의 탑 그늘에서 자랐다. 한 알이면 지팡이 없이도 작은 주문을 쓸 수 있다.',
    from: '딸기 수확 (영웅)',
  },
  strawberry_dream: {
    name: '요정정원의 딸기',
    grade: 10,
    fame: 90,
    color: '#ff9fd0',
    desc: '요정들이 가꾸는 정원에서만 열린다. 꼭지의 꽃은 따도 시들지 않는다.',
    from: '딸기 수확 (환상)',
  },
}

const SEASON_FRUITS: Record<SeasonFruitId, RareInfo> = {
  cherry_spring: { name: '꽃잎 체리', grade: 13, fame: 6, color: GRADES[13].color, desc: '꼭지에 벚꽃잎이 내려앉은 채 익었다. 봄바람이 불면 꽃잎이 한 장씩 날아간다.', from: '봄에 체리 수확 (계절)' },
  cherry_summer: { name: '소다 체리', grade: 14, fame: 6, color: GRADES[14].color, desc: '깨물면 톡 하고 탄산이 터진다. 한여름 개울물에 담가 두면 거품이 보글보글 올라온다.', from: '여름에 체리 수확 (계절)' },
  cherry_autumn: { name: '단풍 체리', grade: 15, fame: 6, color: GRADES[15].color, desc: '단풍잎 한 장을 이불처럼 덮고 익었다. 노을 무렵에 따면 더 붉다.', from: '가을에 체리 수확 (계절)' },
  cherry_winter: { name: '셔벗 체리', grade: 16, fame: 6, color: GRADES[16].color, desc: '나무에 달린 채로 사각사각 얼었다. 숟가락으로 떠먹는 체리.', from: '겨울에 체리 수확 (계절)' },
  peach_spring: { name: '꽃잎 복숭아', grade: 13, fame: 6, color: GRADES[13].color, desc: '복사꽃이 지기 전에 열매가 먼저 맺혔다. 껍질에서 꽃향기가 난다.', from: '봄에 복숭아 수확 (계절)' },
  peach_summer: { name: '소다 복숭아', grade: 14, fame: 6, color: GRADES[14].color, desc: '과즙에 작은 기포가 섞여 있다. 마을 아이들이 복숭아 사이다라고 부른다.', from: '여름에 복숭아 수확 (계절)' },
  peach_autumn: { name: '단풍 복숭아', grade: 15, fame: 6, color: GRADES[15].color, desc: '늦게까지 가지에 남아 가을빛으로 물들었다. 속살이 꿀처럼 진하다.', from: '가을에 복숭아 수확 (계절)' },
  peach_winter: { name: '셔벗 복숭아', grade: 16, fame: 6, color: GRADES[16].color, desc: '서리 맞아 하얗게 바랬다. 입에 넣으면 셔벗처럼 사르르 녹는다.', from: '겨울에 복숭아 수확 (계절)' },
  apple_spring: { name: '꽃잎 사과', grade: 13, fame: 6, color: GRADES[13].color, desc: '사과꽃 한 송이가 그대로 붙어 있다. 꽃이 시들지 않는 동안은 썩지도 않는다.', from: '봄에 사과 수확 (계절)' },
  apple_summer: { name: '소다 사과', grade: 14, fame: 6, color: GRADES[14].color, desc: '한 입 베면 시원한 거품이 입안에서 튄다. 소나기 온 다음 날에 잘 열린다.', from: '여름에 사과 수확 (계절)' },
  apple_autumn: { name: '단풍 사과', grade: 15, fame: 6, color: GRADES[15].color, desc: '단풍잎이 꼭지에 붙어 떨어지지 않는다. 가을 잔칫상의 단골손님.', from: '가을에 사과 수확 (계절)' },
  apple_winter: { name: '꽁꽁 언 사과', grade: 16, fame: 6, color: GRADES[16].color, desc: '얼음에 갇힌 채 달려 있었다. 녹이면 갓 딴 것처럼 아삭하다.', from: '겨울에 사과 수확 (계절)' },
  mandarin_spring: { name: '꽃잎 귤', grade: 13, fame: 6, color: GRADES[13].color, desc: '하얀 귤꽃이 지기 전에 열렸다. 까면 꽃향기가 방 안에 번진다.', from: '봄에 귤 수확 (계절)' },
  mandarin_summer: { name: '소다 귤', grade: 14, fame: 6, color: GRADES[14].color, desc: '알맹이마다 탄산이 들어 있다. 한 알 까서 물에 넣으면 귤 소다가 된다.', from: '여름에 귤 수확 (계절)' },
  mandarin_autumn: { name: '단풍 귤', grade: 15, fame: 6, color: GRADES[15].color, desc: '단풍처럼 붉게 익었다. 아직 겨울이 오지 않았는데도 단맛이 꽉 찼다.', from: '가을에 귤 수확 (계절)' },
  mandarin_winter: { name: '꽁꽁 언 귤', grade: 16, fame: 6, color: GRADES[16].color, desc: '눈밭에 두면 돌처럼 단단해진다. 살짝 녹여 먹는 맛에 겨울을 기다린다.', from: '겨울에 귤 수확 (계절)' },
  apricot_spring: { name: '꽃잎 살구', grade: 13, fame: 6, color: GRADES[13].color, desc: '살구꽃 잎을 머리에 얹고 익었다. 봄비가 오면 꽃잎이 더 붉어진다.', from: '봄에 살구 수확 (계절)' },
  apricot_summer: { name: '소다 살구', grade: 14, fame: 6, color: GRADES[14].color, desc: '쪼개면 탄산이 치익 하고 올라온다. 얼음물에 띄우면 살구 에이드.', from: '여름에 살구 수확 (계절)' },
  apricot_autumn: { name: '단풍 살구', grade: 15, fame: 6, color: GRADES[15].color, desc: '붉은 단풍잎을 꼭 끌어안고 있다. 가을볕에 말리면 더 달다.', from: '가을에 살구 수확 (계절)' },
  apricot_winter: { name: '셔벗 살구', grade: 16, fame: 6, color: GRADES[16].color, desc: '사각사각 얼어 숟가락으로 떠먹는다. 혀끝이 새콤하게 시리다.', from: '겨울에 살구 수확 (계절)' },
  plum_spring: { name: '꽃잎 자두', grade: 13, fame: 6, color: GRADES[13].color, desc: '하얀 자두꽃이 꼭지에 남아 있다. 봄 향기와 새콤함이 같이 난다.', from: '봄에 자두 수확 (계절)' },
  plum_summer: { name: '소다 자두', grade: 14, fame: 6, color: GRADES[14].color, desc: '깨물면 보랏빛 거품이 톡톡 튄다. 여름 개울가의 단골 간식.', from: '여름에 자두 수확 (계절)' },
  plum_autumn: { name: '단풍 자두', grade: 15, fame: 6, color: GRADES[15].color, desc: '단풍잎이 이불처럼 덮였다. 서늘한 바람에 단맛이 깊어졌다.', from: '가을에 자두 수확 (계절)' },
  plum_winter: { name: '셔벗 자두', grade: 16, fame: 6, color: GRADES[16].color, desc: '얼어서 분이 서리처럼 하얗다. 입 안에서 천천히 녹는다.', from: '겨울에 자두 수확 (계절)' },
  pear_spring: { name: '꽃잎 배', grade: 13, fame: 6, color: GRADES[13].color, desc: '배꽃 한 송이가 그대로 붙어 있다. 하얀 꽃처럼 속살도 희다.', from: '봄에 배 수확 (계절)' },
  pear_summer: { name: '소다 배', grade: 14, fame: 6, color: GRADES[14].color, desc: '물기가 많아 탄산처럼 톡 쏜다. 갈증이 한 번에 가신다.', from: '여름에 배 수확 (계절)' },
  pear_autumn: { name: '단풍 배', grade: 15, fame: 6, color: GRADES[15].color, desc: '단풍잎을 모자처럼 썼다. 추석 무렵 가장 맛있는 배.', from: '가을에 배 수확 (계절)' },
  pear_winter: { name: '꽁꽁 언 배', grade: 16, fame: 6, color: GRADES[16].color, desc: '얼음 속에 갇힌 배. 녹이면 더 달고 시원하다.', from: '겨울에 배 수확 (계절)' },
  persimmon_spring: { name: '꽃잎 감', grade: 13, fame: 6, color: GRADES[13].color, desc: '작은 감꽃 목걸이를 걸고 열렸다. 아이들이 감꽃을 주워 엮는다.', from: '봄에 감 수확 (계절)' },
  persimmon_summer: { name: '소다 감', grade: 14, fame: 6, color: GRADES[14].color, desc: '말랑한 속에서 탄산이 보글보글 오른다. 여름에 열린 별난 감.', from: '여름에 감 수확 (계절)' },
  persimmon_autumn: { name: '단풍 감', grade: 15, fame: 6, color: GRADES[15].color, desc: '감잎 단풍이 곱게 물들었다. 가을 하늘 아래 주홍빛이 더 진하다.', from: '가을에 감 수확 (계절)' },
  persimmon_winter: { name: '꽁꽁 언 감', grade: 16, fame: 6, color: GRADES[16].color, desc: '홍시가 그대로 얼었다. 아이스 홍시라고 부르며 겨울에 꺼내 먹는다.', from: '겨울에 감 수확 (계절)' },
  lemon_spring: { name: '꽃잎 레몬', grade: 13, fame: 6, color: GRADES[13].color, desc: '레몬꽃 향이 껍질에 배었다. 집 안에 두면 봄 냄새가 난다.', from: '봄에 레몬 수확 (계절)' },
  lemon_summer: { name: '소다 레몬', grade: 14, fame: 6, color: GRADES[14].color, desc: '저절로 레모네이드가 된다. 한 조각만 넣어도 물이 톡 쏜다.', from: '여름에 레몬 수확 (계절)' },
  lemon_autumn: { name: '단풍 레몬', grade: 15, fame: 6, color: GRADES[15].color, desc: '노란 껍질에 붉은 단풍잎이 붙었다. 가을에도 상큼하다.', from: '가을에 레몬 수확 (계절)' },
  lemon_winter: { name: '꽁꽁 언 레몬', grade: 16, fame: 6, color: GRADES[16].color, desc: '얼음 속에서 더 노랗게 빛난다. 갈아서 셔벗을 만든다.', from: '겨울에 레몬 수확 (계절)' },
}

export const RARES = {
  ...BASE_RARES,
  ...Object.fromEntries(
    PRODUCE_IDS.flatMap((c) =>
      HIGH_TIERS.map((t) => [
        `${c}_${t.tier}`,
        { name: HIGH_LORE[c]?.[t.tier]?.name ?? t.name(PRODUCE[c].name), grade: t.grade, fame: t.fame, color: GRADES[t.grade].color, desc: HIGH_LORE[c]?.[t.tier]?.desc ?? t.desc(PRODUCE[c].name), from: `${PRODUCE[c].name} 수확 (${GRADES[t.grade].label})` },
      ]),
    ),
  ),
  ...SEASON_FRUITS,
  ...Object.fromEntries(
    (Object.keys(SIGS) as SigProduce[]).map((c) => [
      `${c}_sig`,
      { name: SIGS[c].name, grade: 17, fame: 40, color: GRADES[17].color, desc: SIGS[c].desc, from: `${SIGS[c].from} (고유)` },
    ]),
  ),
  ...Object.fromEntries(
    PRODUCE_IDS.flatMap((c) =>
      HIDDEN_TIERS.map((t) => [
        `${c}_${t.tier}`,
        { name: t.name(PRODUCE[c].name), grade: t.grade, fame: t.fame, color: GRADES[t.grade].color, desc: t.desc(PRODUCE[c].name), from: `${PRODUCE[c].name} ${t.at}번 수확마다 (히든)` },
      ]),
    ),
  ),
} as Record<RareId, RareInfo>

export const emptyFound = (): Record<RareId, number> =>
  Object.fromEntries(Object.keys(RARES).map((k) => [k, 0])) as Record<RareId, number>

export const TIERS = [
  { min: 0, title: '무명의 농부', note: '아무도 당신을 모른다.' },
  { min: 30, title: '마을의 괴짜 농부', note: '주점에서 가끔 이름이 오르내린다.' },
  { min: 90, title: '소문난 농사꾼', note: '모험가들이 일부러 밭을 구경하러 온다.' },
  { min: 200, title: '왕국 공인 명농', note: '왕실 식탁에 당신의 작물이 오른다.' },
  { min: 400, title: '전설의 경작자', note: '음유시인이 당신의 노래를 부른다.' },
]

/** 칭호별 마을 사람들 소문 (거래 손님이 아닌 사람들, 항상 실명). 손님 소문은 npcs.ts. */
export const RUMORS: { who: string; text: string }[][] = [
  [
    { who: '길드 접수원', text: '농부님은... 의뢰 게시판 맨 아래쪽을 보세요.' },
    { who: '마을 아이', text: '저 아저씨 맨날 흙만 파요!' },
  ],
  [
    { who: '떠돌이 상인', text: '언덕 밭 작물, 장터에서 금방 동나던데?' },
    { who: '마을 아이', text: '농부 아저씨네 감자 진짜 맛있어요!' },
  ],
  [
    { who: '길드 접수원', text: '농부님 앞으로 온 납품 의뢰가 쌓이고 있어요!' },
    { who: '견습 모험가', text: '저, 저도 농부로 전직할 수 있을까요?' },
  ],
  [
    { who: '왕실 사자', text: '폐하께서 수확제 만찬의 식재료를 직접 지목하셨소.' },
    { who: '떠돌이 상인', text: '왕도에서도 그 농부 이야기뿐이야.' },
  ],
  [
    { who: '음유시인 테오', text: '♪ 검도 지팡이도 없이, 괭이 하나로 왕국을 먹여 살린 이 ♪' },
    { who: '대현자', text: '세계수의 씨앗을 맡길 자는 그대뿐이다.' },
  ],
]

export const TOOLS: { id: Tool; label: string; cost: number }[] = [
  { id: 'hoe', label: '괭이', cost: 4 },
  { id: 'potato', label: '감자 씨앗', cost: 2 },
  { id: 'wheat', label: '밀 씨앗', cost: 2 },
  { id: 'turnip', label: '순무 씨앗', cost: 2 },
  { id: 'carrot', label: '당근 씨앗', cost: 2 },
  { id: 'pumpkin', label: '호박 씨앗', cost: 2 },
  { id: 'strawberry', label: '딸기 씨앗', cost: 2 },
  { id: 'corn', label: '옥수수 씨앗', cost: 2 },
  { id: 'tomato', label: '토마토 씨앗', cost: 2 },
  { id: 'eggplant', label: '가지 씨앗', cost: 2 },
  { id: 'sweetpotato', label: '고구마 씨앗', cost: 2 },
  { id: 'watermelon', label: '수박 씨앗', cost: 2 },
  { id: 'grape', label: '포도 씨앗', cost: 2 },
  { id: 'melon', label: '멜론 씨앗', cost: 2 },
  { id: 'ginseng', label: '인삼 씨앗', cost: 2 },
  { id: 'chili', label: '고추 씨앗', cost: 2 },
  { id: 'pineapple', label: '파인애플 씨앗', cost: 2 },
  { id: 'dragonfruit', label: '용과 씨앗', cost: 2 },
  { id: 'saffron', label: '사프란 씨앗', cost: 2 },
  { id: 'water', label: '물뿌리개', cost: 2 },
  { id: 'fertilizer', label: '비료', cost: 3 },
  { id: 'sickle', label: '낫', cost: 3 },
]

export const MAX_STAMINA = 100
/** 레벨이 오를수록 최대 기력이 는다: 10레벨마다 +5 (Lv.100 이면 150). */
export const STAMINA_PER_10 = 5
export const maxStamina = (level: number) => MAX_STAMINA + Math.floor(level / 10) * STAMINA_PER_10
export const SEASONS = ['봄', '여름', '가을', '겨울']

export const empty = (): Plot => ({ tilled: false, crop: null, growth: 0, watered: false })

export function initialPlots(): Plot[] {
  return Array.from({ length: TOTAL_PLOTS }, empty)
}

export function tierIndex(fame: number) {
  let idx = 0
  TIERS.forEach((t, i) => fame >= t.min && (idx = i))
  return idx
}

export type SpriteName =
  | Tool
  | RareId
  | 'grass'
  | 'seeds'
  | 'sprout'
  | `sprout_${Exclude<CropId, 'potato'>}`
  | 'farmer'
  | 'bag'
  | 'book'
  | 'scroll'
  | 'stone'
  | 'root'
  | 'diamond'
  | 'shop'
  | 'gavel'
  | 'picker'
  | 'shears'
  | 'shovel'
  | `${'hoe' | 'water' | 'sickle'}_${1 | 2 | 3}`
  | 'egg'
  | FruitId
  | FishId
  | GoodId
  | 'orchard'
  | 'fishery'
  | 'mine'
  | 'map'
  | 'mill'
  | 'castle'
  | 'decree'
  | `decree_${'king' | 'queen' | 'prince'}`
  | `npc_${'king' | 'queen' | 'prince' | 'cook' | 'alchemist'}`
  | `rc_${RecipeId}`
  | `${'pick' | 'rod_tool' | 'basket' | 'pail'}`
  | `${'pick' | 'rod_tool' | 'basket' | 'pail'}_${1 | 2 | 3}`
  | 'fert_plus'
  | `art_${'flour' | 'butter' | 'cheese' | 'bread' | 'pie' | 'jam' | 'yarn'}`
  | `ore_${'copper' | 'iron' | 'gold' | 'gem'}`
  | 'ranch'
  | 'hay'
  | `bait_${'worm' | 'shiny' | 'magic'}`
  | `animal_${'cow' | 'sheep' | 'goat' | 'unicorn' | 'griffin'}`
  | 'chick'
  | `chick_${'brown' | 'gold' | 'rainbow' | 'phoenix'}`
  | `egg_${'brown' | 'gold' | 'rainbow' | 'phoenix'}`
  | 'puppy'
  | `puppy_${Exclude<DogId, 'mutt'>}`
  | `skin_${SkinId}`
  | `skin_f_${SkinId}`
  | `rank_${1 | 2 | 3 | 4 | 5 | 6}`
  | 'rank_flag'
  | 'royal_letter'
  | 'mail_letter'
  | `meat_${'beef' | 'mutton' | 'chevon'}`
  | `ranch_${'hand' | 'tag' | 'knife'}`
  | `trophy_${1 | 2 | 3}`
  | 'sword'
  | 'emblem_ring'
  | `npc_${NpcId | 'anon'}`
  | DecoId

/** 작물별 새싹 그림. 감자는 기본 새싹. */
export const sproutOf = (crop: CropId): SpriteName => (crop === 'potato' ? 'sprout' : `sprout_${crop}`)
