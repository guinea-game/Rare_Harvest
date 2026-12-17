// Ported verbatim from the Figma Make web prototype (code/src/App.tsx).

import type { Mood, NpcId } from './npcs'

export type CropId = 'potato' | 'wheat' | 'turnip' | 'carrot' | 'pumpkin' | 'strawberry' | 'corn'
export type Tool = 'hoe' | 'water' | 'fertilizer' | 'sickle' | CropId
/** 도감에 기록되는 모든 발견물 (고급 이상 작물 + 마나 송이). */
export type RareId =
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

/**
 * 희귀도 5단계. 수확할 때마다 한 단계가 정해진다 (rollGrade).
 * 0~2는 창고에 쌓여 장터에 팔고, 1 이상은 도감에도 기록된다.
 */
export type Grade = 0 | 1 | 2 | 3 | 4
/** 창고에 들어가는 등급 (일반 · 잘익은 · 최상급). */
export type SellGrade = 0 | 1 | 2
export const SELL_GRADES: SellGrade[] = [0, 1, 2]

export const GRADES: Record<Grade, { label: string; color: string }> = {
  0: { label: '일반', color: '#8a7a62' },
  1: { label: '고급', color: '#5d9a3a' },
  2: { label: '최상급', color: '#d39a1c' },
  3: { label: '희귀', color: '#6b7fd6' },
  4: { label: '전설', color: '#c2457a' },
}

export type Plot = {
  tilled: boolean
  crop: CropId | null
  growth: number
  watered: boolean
  harvested?: boolean
  /** 이 칸에서 수확한 횟수 (방해물·황폐화 주기 계산용). */
  cycles?: number
  /** 남은 돌/억센 뿌리 — 괭이로 치워야 다시 심을 수 있다. */
  debris?: 'stone' | 'root'
  /** 황폐해진 땅 — 비료를 뿌려야 다시 심을 수 있다. */
  depleted?: boolean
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
    days: 4,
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
}

export const CROP_IDS = Object.keys(CROPS) as CropId[]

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
export const DIAMOND_CHANCE = 0.01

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
 * 작물 해금 단계. 초반은 1개 지급, 중반은 2중 1택, 후반은 3중 1택.
 * 고르지 않은 작물은 잠긴 채로 남는다 (나중에 종자 상점에서 열 예정 — lockedLeftovers).
 */
export const UNLOCKS: { level: number; options: CropId[] }[] = [
  { level: 3, options: ['wheat'] },
  { level: 6, options: ['turnip', 'carrot'] },
  { level: 10, options: ['pumpkin', 'strawberry', 'corn'] },
]

export const START_CROPS: CropId[] = ['potato']

/* ---------- 밭 개간 ---------- */

export const PLOT_COUNT = 15
/** 처음 열린 밭 (윗줄 5칸, 인덱스 0~4). */
export const START_PLOTS = 5
/** 나머지는 인덱스 순서대로 2칸씩 한 단계로 묶여 함께 표시되고, 구매는 한 칸씩 고른다. */
export const EXPAND_STEP = 2
/** 개간 단계별 필요 레벨과 칸당 비용. 5단계 × 2칸이면 15칸이 다 열린다. */
export const EXPANSIONS: { level: number; price: number }[] = [
  { level: 2, price: 30 },
  { level: 3, price: 60 },
  { level: 5, price: 100 },
  { level: 7, price: 160 },
  { level: 9, price: 240 },
]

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
export const lockedLeftovers = (unlocked: CropId[], stagesDone: number) =>
  UNLOCKS.slice(0, stagesDone)
    .flatMap((u) => u.options)
    .filter((c) => !unlocked.includes(c))

const PRICE_MUL: Record<SellGrade, number> = { 0: 1, 1: 2, 2: 5 }

export const sellPrice = (crop: CropId, grade: SellGrade) => CROPS[crop].price * PRICE_MUL[grade]

/** 작물 + 등급(1~4)에 해당하는 도감 항목. */
export function gradeId(crop: CropId, grade: Exclude<Grade, 0>): RareId {
  const c = CROPS[crop]
  return grade === 1 ? c.ripe : grade === 2 ? c.top : grade === 3 ? c.rare : c.legend
}

export const produceName = (crop: CropId, grade: SellGrade) => (grade === 0 ? CROPS[crop].name : RARES[gradeId(crop, grade)].name)

/**
 * 수확 등급 뽑기. 누적 수확이 늘수록 조금씩 오른다. 희귀는 3번째 수확부터, 전설은 10번째 수확부터.
 * 고급 1/30(3.3%)→최대 8% · 최상급 1.2%→최대 3% · 희귀 0.5%→최대 2% · 전설 0.1%→최대 0.5%, 나머지는 일반.
 */
export function rollGrade(harvests: number, r = Math.random()): Grade {
  const legend = harvests >= 10 ? Math.min(0.005, 0.001 + harvests * 0.00003) : 0
  const rare = harvests >= 2 ? Math.min(0.02, 0.005 + harvests * 0.0001) : 0
  const top = Math.min(0.03, 0.012 + harvests * 0.0002)
  const ripe = Math.min(0.08, 1 / 30 + harvests * 0.0005)
  if (r < legend) return 4
  if (r < legend + rare) return 3
  if (r < legend + rare + top) return 2
  if (r < legend + rare + top + ripe) return 1
  return 0
}

export type Inventory = Record<CropId, Record<SellGrade, number>>
export const emptyInventory = (): Inventory =>
  Object.fromEntries(CROP_IDS.map((k) => [k, { 0: 0, 1: 0, 2: 0 }])) as Inventory

export const RARES: Record<RareId, { name: string; grade: Exclude<Grade, 0>; fame: number; color: string; desc: string; from: string }> = {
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
}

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
    { who: '음유시인', text: '♪ 검도 지팡이도 없이, 괭이 하나로 왕국을 먹여 살린 이 ♪' },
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
  { id: 'water', label: '물뿌리개', cost: 2 },
  { id: 'fertilizer', label: '비료', cost: 3 },
  { id: 'sickle', label: '낫', cost: 3 },
]

export const MAX_STAMINA = 100
export const SEASONS = ['봄', '여름', '가을', '겨울']

export const empty = (): Plot => ({ tilled: false, crop: null, growth: 0, watered: false })

export function initialPlots(): Plot[] {
  return Array.from({ length: 15 }, empty)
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
  | 'paper'
  | 'stone'
  | 'root'
  | 'diamond'

/** 작물별 새싹 그림. 감자는 원래 새싹(sprout.webp), 나머지는 벡터. */
export const sproutOf = (crop: CropId): SpriteName => (crop === 'potato' ? 'sprout' : `sprout_${crop}`)
