// 동료 마을섬: 요리사와 포션 연구가가 재료 조합을 연구해 레시피를 알아내고, 아는 레시피로 요리 · 포션을 만든다.
// 방치형이 되지 않게: 연구는 동료마다 하루 한 번 직접 재료를 골라 건네고, 요리는 사흘이면 상한다.
// 기획: docs/plans/companion-village.md

import { GRADES, PRODUCE, gradeRank, type Grade, type ProduceId } from './data'
import { ORES, type OreId } from './mine'

export const VILLAGE_LEVEL = 13
export const VILLAGE_PRICE = 1500
/** 포션 연구가가 마을로 이사 오는 레벨. */
export const ALCHEMIST_LEVEL = 15
/** 한 번에 만드는 묶음 수. */
export const BATCH_MAX = 5
/** 요리가 상하기까지의 날. */
export const DISH_DAYS = 3
/** 기력 물약 한 병이 채우는 기력. */
export const STAMINA_POTION = 40
/** 품질(★)마다 값 배율. 재료 등급 값(고급 2배 · 최상급 5배)보다 남는 게 늘 많도록. */
export const STAR_MUL = [0, 1, 1.8, 3.5] as const
/** 창고에서 바로 팔 때 받는 몫 (도매가). 제값은 시장섬 가게에서 받는다. */
export const WHOLESALE = 0.6

export type PalId = 'cook' | 'alchemist'
export const PALS: Record<PalId, { name: string; job: string; place: string }> = {
  cook: { name: '마르코', job: '요리사', place: '요리사의 주방' },
  alchemist: { name: '리라', job: '포션 연구가', place: '포션 공방' },
}

/* ---------- 재료 ---------- */

export type Ingredient = ProduceId | `ore_${OreId}`
export const isOre = (i: Ingredient): i is `ore_${OreId}` => i.startsWith('ore_')
export const ingName = (i: Ingredient) => (isOre(i) ? ORES[i.slice(4) as OreId].name : PRODUCE[i].name)

export type Tag = 'root' | 'grain' | 'sweet' | 'veg' | 'sea' | 'dairy' | 'mineral' | 'mystic' | 'fiber'
export const TAG_NAME: Record<Tag, string> = {
  root: '뿌리채소',
  grain: '곡물',
  sweet: '단맛',
  veg: '채소',
  sea: '바다 것',
  dairy: '우유',
  mineral: '광물',
  mystic: '신비한 것',
  fiber: '부드러운 털',
}
const T: Partial<Record<Ingredient, Tag[]>> = {
  potato: ['root'], carrot: ['root', 'veg'], turnip: ['root', 'veg'], sweetpotato: ['root', 'sweet'],
  wheat: ['grain'], corn: ['grain', 'veg'],
  tomato: ['veg'], eggplant: ['veg'], pumpkin: ['veg', 'sweet'],
  strawberry: ['sweet'], watermelon: ['sweet'], grape: ['sweet'], melon: ['sweet'],
  ginseng: ['root', 'mystic'], chili: ['veg'], pineapple: ['sweet'], dragonfruit: ['sweet'], saffron: ['mystic'],
  cherry: ['sweet'], peach: ['sweet'], apple: ['sweet'], mandarin: ['sweet'],
  apricot: ['sweet'], plum: ['sweet'], pear: ['sweet'], persimmon: ['sweet'], lemon: ['sweet'],
  carp: ['sea'], trout: ['sea'], salmon: ['sea'], smelt: ['sea'], merfish: ['sea', 'mystic'], seadrake: ['sea', 'mystic'],
  goldfish: ['sea'], catfish: ['sea'], eel: ['sea'], puffer: ['sea'], seahorse: ['sea'], jellyfish: ['sea'], octopus: ['sea'], ray: ['sea'], angler: ['sea'], sunfish: ['sea'], shark: ['sea'], mermaid: ['sea', 'mystic'],
  milk: ['dairy'], goatmilk: ['dairy'], wool: ['fiber'], mane: ['fiber', 'mystic'], feather: ['fiber', 'mystic'],
  ore_copper: ['mineral'], ore_iron: ['mineral'], ore_gold: ['mineral'], ore_gem: ['mineral', 'mystic'],
}
export const tagsOf = (i: Ingredient): Tag[] => T[i] ?? []

/* ---------- 레시피 ---------- */

/** 시장 유행에 쓰는 맛. */
export type Taste = 'warm' | 'sweet' | 'hearty' | 'sea' | 'mystic'
export const TASTE_NAME: Record<Taste, string> = { warm: '따뜻한', sweet: '달콤한', hearty: '든든한', sea: '바다 내음', mystic: '신비한' }

/** rare: 이 재료는 희귀 이상 등급이어야 한다 (특별 레시피). skill: 필요한 숙련도 단계. */
export type Recipe = { id: string; who: PalId; name: string; needs: Ingredient[]; rare?: Ingredient; skill: 1 | 2 | 3; price: number; taste: Taste; desc: string }
const R = (id: string, who: PalId, name: string, needs: Ingredient[], skill: 1 | 2 | 3, price: number, taste: Taste, desc: string, rare?: Ingredient): Recipe => ({ id, who, name, needs, skill, price, taste, desc, rare })

export const RECIPES = [
  R('potato_pie', 'cook', '감자 파이', ['potato', 'wheat'], 1, 45, 'hearty', '바삭한 껍질 속에 포슬포슬한 감자가 가득.'),
  R('carrot_soup', 'cook', '당근 수프', ['carrot', 'potato', 'milk'], 1, 70, 'warm', '추운 아침에 한 그릇이면 기운이 난다.'),
  R('pumpkin_porridge', 'cook', '호박 죽', ['pumpkin', 'milk'], 1, 60, 'warm', '노랗고 달큰한 죽. 아이들이 좋아한다.'),
  R('corn_chowder', 'cook', '옥수수 크림수프', ['corn', 'milk'], 1, 55, 'warm', '옥수수 알이 톡톡 씹힌다.'),
  R('apple_pie', 'cook', '사과 파이', ['apple', 'wheat'], 1, 60, 'sweet', '계피 향이 솔솔 나는 할머니 맛.'),
  R('tomato_pasta', 'cook', '토마토 파스타', ['tomato', 'wheat'], 2, 65, 'hearty', '새콤한 토마토 소스를 듬뿍.'),
  R('eggplant_stirfry', 'cook', '가지 볶음', ['eggplant', 'tomato'], 2, 70, 'hearty', '윤기 나는 가지가 입에서 녹는다.'),
  R('trout_plate', 'cook', '송어구이 정식', ['trout', 'potato'], 2, 75, 'sea', '노릇하게 구운 송어에 감자를 곁들였다.'),
  R('salmon_steak', 'cook', '연어 스테이크', ['salmon', 'tomato'], 2, 85, 'sea', '두툼한 연어를 겉만 바삭하게.'),
  R('strawberry_cake', 'cook', '딸기 케이크', ['strawberry', 'wheat', 'milk'], 2, 95, 'sweet', '생크림 위에 딸기가 왕관처럼.'),
  R('golden_gratin', 'cook', '황금 감자 그라탱', ['potato', 'milk', 'wheat'], 3, 220, 'hearty', '희귀한 감자로만 만드는 황금빛 그라탱.', 'potato'),
  R('rainbow_tart', 'cook', '무지개 과일 타르트', ['apple', 'cherry', 'wheat'], 3, 380, 'sweet', '한 입마다 다른 과일 맛이 난다.', 'apple'),
  R('stamina_potion', 'alchemist', '기력 물약', ['carrot', 'mandarin'], 1, 50, 'mystic', `마시면 기력이 ${STAMINA_POTION} 차오른다.`),
  R('growth_potion', 'alchemist', '성장 물약', ['wheat', 'ore_copper'], 1, 45, 'mystic', '식물들이 좋아하는 초록 물약.'),
  R('sea_potion', 'alchemist', '바다의 물약', ['carp', 'turnip'], 1, 55, 'mystic', '물속에서도 숨이 오래 간다는 소문.'),
  R('shine_potion', 'alchemist', '반짝 물약', ['ore_gold', 'peach'], 2, 110, 'mystic', '바르면 머리카락이 금빛으로 빛난다.'),
  R('love_potion', 'alchemist', '사랑의 물약', ['strawberry', 'cherry', 'goatmilk'], 2, 120, 'mystic', '두 사람이 나눠 마시면... 비밀.'),
  R('brave_potion', 'alchemist', '용기의 물약', ['salmon', 'ore_iron'], 2, 90, 'mystic', '기사들이 시합 전에 꼭 마신다.'),
  R('dream_potion', 'alchemist', '꿈의 물약', ['mane', 'grape'], 3, 180, 'mystic', '마시고 자면 원하는 꿈을 꾼다.'),
  R('star_potion', 'alchemist', '별빛 물약', ['ore_gem', 'grape'], 3, 650, 'mystic', '희귀한 포도로만 우러나는 밤하늘 빛.', 'grape'),
] as const satisfies readonly Recipe[]
export type RecipeId = (typeof RECIPES)[number]['id']
export const recipeOf = (id: RecipeId): Recipe => RECIPES.find((r) => r.id === id)!
export const isDish = (id: RecipeId) => recipeOf(id).who === 'cook'

/* ---------- 동료 ---------- */

export type Item = { id: Ingredient; grade: Grade }
/** 연구 결과: 새 레시피, 또는 힌트. */
export type Finding = { recipe?: RecipeId; hints: string[]; items: Item[] }
export type Pal = {
  here: boolean
  mastery: number
  /** 기분 0~5. 4 이상이면 품질이 한 단계 오를 때가 있다. */
  mood: number
  /** 마지막으로 이야기 나눈 날. */
  talked: number
  /** 오늘 맡긴 연구 (밤에 판정). */
  research: Item[] | null
  /** 아침에 알려 줄 연구 결과. */
  finding: Finding | null
  /** 만드는 중 (left 밤 남음, 0 이면 다 됐다). */
  batch: { recipe: RecipeId; n: number; star: 1 | 2 | 3; left: number } | null
}
export const masteryLevel = (m: number): 1 | 2 | 3 => (m >= 18 ? 3 : m >= 6 ? 2 : 1)
export const MASTERY_STEPS = [0, 6, 18] as const

export type Dish = { recipe: RecipeId; star: 1 | 2 | 3; n: number; made: number }
export type VillageState = { open: boolean; cook: Pal; alchemist: Pal; known: RecipeId[]; dishes: Dish[]; potions: { recipe: RecipeId; star: 1 | 2 | 3; n: number }[] }
const newPal = (here: boolean): Pal => ({ here, mastery: 0, mood: 3, talked: 0, research: null, finding: null, batch: null })
export const emptyVillage = (): VillageState => ({ open: false, cook: newPal(true), alchemist: newPal(false), known: [], dishes: [], potions: [] })

/* ---------- 연구 판정 ---------- */

/** 받침이 있으면 첫째, 없으면 둘째 조사. */
const josa = (w: string, a: string, b: string) => {
  const c = w.charCodeAt(w.length - 1) - 0xac00
  return w + (c >= 0 && c <= 11171 && c % 28 !== 0 ? a : b)
}
const RARE = gradeRank(3)
const bestRank = (items: Item[]) => Math.max(...items.map((x) => (isOre(x.id) ? 0 : gradeRank(x.grade))))

/**
 * 하룻밤 연구: 건넨 재료가 아직 모르는 레시피와 꼭 맞으면 그 레시피, 아니면 힌트.
 * 힌트는 겹치는 게 가장 많은 모르는 레시피를 목표로 만든다. 재료 등급이 높을수록 힌트가 많고, 최상급 이상이면 빠진 재료를 콕 집어 준다.
 */
export function judge(who: PalId, items: Item[], known: readonly RecipeId[], mastery: number, rnd: () => number = Math.random): Finding {
  const ids = [...new Set(items.map((x) => x.id))]
  const level = masteryLevel(mastery)
  const mine = RECIPES.filter((r) => r.who === who)
  const exact = mine.find((r) => r.needs.length === ids.length && r.needs.every((n) => ids.includes(n)))
  if (exact) {
    const r: Recipe = exact
    if (known.includes(r.id)) return { hints: [`이건 벌써 아는 ${r.name}이에요. 다른 조합을 해 봐요!`], items }
    if (r.skill > level) return { hints: [`재료는 딱 맞는 것 같은데... 아직 제 솜씨로는 어려워요. (숙련도 ${r.skill}단계 필요)`], items }
    if (r.rare && !items.some((x) => x.id === r.rare && gradeRank(x.grade) >= RARE))
      return { hints: [`거의 다 왔어요! ${josa(ingName(r.rare), '이', '가')} 희귀 등급 이상이면 뭔가 특별한 게 될 것 같아요.`], items }
    return { recipe: r.id as RecipeId, hints: [], items }
  }
  const unknown = mine.filter((r) => !known.includes(r.id as RecipeId))
  if (!unknown.length) return { hints: ['이제 제가 아는 건 다 알아냈어요. 대단해요!'], items }
  const have = new Set(ids.flatMap(tagsOf))
  const score = (r: Recipe) => r.needs.filter((n) => ids.includes(n)).length * 3 + [...new Set(r.needs.flatMap(tagsOf))].filter((t) => have.has(t)).length - (r.skill > level ? 2 : 0)
  const target: Recipe = [...unknown].sort((a, b) => score(b) - score(a) || a.skill - b.skill)[0]
  const want = new Set(target.needs.flatMap(tagsOf))
  const good = ids.filter((i) => target.needs.includes(i))
  const bad = ids.filter((i) => !target.needs.includes(i) && !tagsOf(i).some((t) => want.has(t)))
  const lacking = [...want].filter((t) => !target.needs.filter((n) => ids.includes(n)).some((n) => tagsOf(n).includes(t)) && !ids.some((i) => tagsOf(i).includes(t)))
  const missing = target.needs.filter((n) => !ids.includes(n))
  const hints: string[] = []
  const rank = bestRank(items)
  if (rank >= gradeRank(2) && missing.length) hints.push(`${josa(ingName(missing[Math.floor(rnd() * missing.length)]), '을', '를')} 넣어 보면 어떨까요?`)
  for (const i of good) hints.push(`${josa(ingName(i), '은', '는')} 좋아요.`)
  for (const t of lacking) hints.push(`${josa(TAG_NAME[t], '이', '가')} 하나 더 있으면 좋겠어요.`)
  for (const i of bad) hints.push(`${josa(ingName(i), '은', '는')} 안 어울리는 것 같아요.`)
  if (target.needs.length > ids.length) hints.push('재료가 하나 더 필요할 것 같아요.')
  if (target.needs.length < ids.length) hints.push('재료가 너무 많아요. 하나 빼 볼까요?')
  if (!hints.length) hints.push('음... 이번엔 감이 잘 안 와요.')
  const count = rank >= gradeRank(2) ? 3 : rank >= gradeRank(1) ? 2 : 1
  return { hints: hints.slice(0, count), items }
}

/* ---------- 생산 ---------- */

/** 품질 단계마다 쓰는 재료 등급 (특별 레시피의 희귀 재료는 늘 희귀). */
export const TIER_GRADE: Record<1 | 2 | 3, Grade> = { 1: 0, 2: 1, 3: 2 }
export const tierLabel = (star: 1 | 2 | 3) => `${GRADES[TIER_GRADE[star]].label} 재료`
/** 이 레시피 한 묶음에 쓰는 재료 (등급 포함). */
export const batchItems = (r: Recipe, star: 1 | 2 | 3): Item[] => r.needs.map((id) => ({ id, grade: r.rare === id ? 3 : TIER_GRADE[star] }))
/** 기분이 좋으면 가끔 품질이 한 단계 오른다. */
export const finishStar = (star: 1 | 2 | 3, mood: number, rnd: () => number = Math.random): 1 | 2 | 3 => (mood >= 4 && star < 3 && rnd() < 0.3 ? ((star + 1) as 2 | 3) : star)
export const itemPrice = (id: RecipeId, star: 1 | 2 | 3) => Math.round(recipeOf(id).price * STAR_MUL[star])
export const wholesale = (id: RecipeId, star: 1 | 2 | 3) => Math.round(itemPrice(id, star) * WHOLESALE)
/** 요리를 먹을 수 있는 남은 날 (오늘 포함, 1 이면 오늘 밤 상한다). */
export const freshLeft = (d: Dish, day: number) => DISH_DAYS - (day - d.made)

/* ---------- 말 ---------- */

export const PAL_LINES: Record<PalId, { happy: string[]; plain: string[]; sad: string[] }> = {
  cook: {
    happy: ['오늘은 뭐든 맛있게 만들 수 있을 것 같아요!', '농부님 재료는 향부터 달라요. 히히.', '새 레시피 생각에 잠이 안 와요!'],
    plain: ['재료 두세 개를 골라 주시면 밤새 연구해 볼게요.', '틀려도 괜찮아요. 힌트를 드릴게요!', '요리는 사흘이 지나면 상하니까, 그때그때 만들어요.'],
    sad: ['요즘 좀 쓸쓸했어요... 자주 들러 주세요.', '부엌이 조용하니까 기운이 안 나요.'],
  },
  alchemist: {
    happy: ['오늘은 물약이 예쁜 색으로 우러나요!', '농부님 덕분에 연구가 술술 풀려요.', '별빛 물약... 언젠가 꼭 만들어 보고 싶어요.'],
    plain: ['포션엔 물고기나 광석도 들어가요. 다른 섬 재료를 가져와 주세요.', '포션은 상하지 않으니 넉넉히 만들어 둬도 돼요.', '희귀한 재료일수록 힌트가 또렷하게 보여요.'],
    sad: ['공방에 혼자 있으니 실험이 잘 안 돼요...', '요즘 통 안 오셔서 서운했어요.'],
  },
}
export const palLine = (who: PalId, mood: number, rnd: () => number = Math.random) => {
  const l = PAL_LINES[who]
  const pool = mood >= 4 ? l.happy : mood <= 1 ? l.sad : l.plain
  return pool[Math.floor(rnd() * pool.length)]
}
