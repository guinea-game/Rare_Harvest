// 과수원섬: 물을 안 줘도 되는 대신 천천히 버는 곳.

import type { Grade, RareId } from './data'

export type FruitId = 'cherry' | 'peach' | 'apple' | 'mandarin' | 'apricot' | 'plum' | 'pear' | 'persimmon' | 'lemon'

/** price: 열매 한 묶음 값. season: 제철 (한 번에 두 묶음이 열린다). */
export const FRUITS: Record<FruitId, { name: string; tree: string; price: number; season: string; ripe: RareId; top: RareId; rare: RareId; legend: RareId }> = {
  cherry: { name: '체리', tree: '체리나무', price: 14, season: '봄', ripe: 'cherry_ripe', top: 'cherry_top', rare: 'sakura_cherry', legend: 'twinstar_cherry' },
  peach: { name: '복숭아', tree: '복숭아나무', price: 16, season: '여름', ripe: 'peach_ripe', top: 'peach_top', rare: 'cloud_peach', legend: 'fairy_peach' },
  apple: { name: '사과', tree: '사과나무', price: 15, season: '가을', ripe: 'apple_ripe', top: 'apple_top', rare: 'rainbow_apple', legend: 'eternal_apple' },
  mandarin: { name: '귤', tree: '귤나무', price: 15, season: '겨울', ripe: 'mandarin_ripe', top: 'mandarin_top', rare: 'snow_mandarin', legend: 'sun_mandarin' },
  apricot: { name: '살구', tree: '살구나무', price: 14, season: '봄', ripe: 'apricot_ripe', top: 'apricot_top', rare: 'honey_apricot', legend: 'moon_apricot' },
  plum: { name: '자두', tree: '자두나무', price: 15, season: '여름', ripe: 'plum_ripe', top: 'plum_top', rare: 'dew_plum', legend: 'starnight_plum' },
  pear: { name: '배', tree: '배나무', price: 17, season: '가을', ripe: 'pear_ripe', top: 'pear_top', rare: 'fullmoon_pear', legend: 'golden_pear' },
  persimmon: { name: '감', tree: '감나무', price: 16, season: '가을', ripe: 'persimmon_ripe', top: 'persimmon_top', rare: 'hongsi_persimmon', legend: 'thousand_persimmon' },
  lemon: { name: '레몬', tree: '레몬나무', price: 16, season: '겨울', ripe: 'lemon_ripe', top: 'lemon_top', rare: 'sugar_lemon', legend: 'thunder_lemon' },
}
export const FRUIT_IDS = Object.keys(FRUITS) as FruitId[]
/**
 * 묘목이 풀리는 레벨: 과수원이 열리는 Lv.16 부터 Lv.92 까지 고르게 하나씩 (뒤 레벨에도 새로 키울 것이 생기게).
 * 사계절이 먼저 한 바퀴 돈 뒤 두 번째 바퀴가 이어진다.
 */
export const FRUIT_LEVEL: Record<FruitId, number> = { cherry: 16, peach: 24, apple: 32, mandarin: 42, apricot: 52, plum: 62, pear: 72, persimmon: 82, lemon: 92 }
/** 이 레벨에 심을 수 있는 묘목 (풀린 순서대로). */
export const fruitsAt = (level: number) => FRUIT_IDS.filter((f) => level >= FRUIT_LEVEL[f]).sort((a, b) => FRUIT_LEVEL[a] - FRUIT_LEVEL[b])
/** 다음에 풀릴 묘목 (없으면 null). */
export const nextFruit = (level: number) => FRUIT_IDS.filter((f) => level < FRUIT_LEVEL[f]).sort((a, b) => FRUIT_LEVEL[a] - FRUIT_LEVEL[b])[0] ?? null

/** 다리를 놓는 데 필요한 레벨과 값. */
export const ORCHARD_LEVEL = 16
export const ORCHARD_PRICE = 1500
/** 묘목 값. 열매를 다 따면 밑동만 남아서 다시 심어야 한다. */
export const TREE_PRICE = 30
/** 심고 나서 열매가 열릴 때까지 걸리는 날. 하루에 한 단계씩 자란다. */
export const TREE_DAYS = 4
/** 나무 자리: 처음엔 START 칸, 레벨이 오르면 밭 개간처럼 골드를 내고 한 칸씩 늘린다 (최대 TREE_SLOTS). */
export const TREE_SLOTS = 18
export const TREE_START = 4
/** 5번째 자리부터 한 칸씩 늘릴 때 필요한 레벨과 값. */
export const TREE_EXPANSIONS: { level: number; price: number }[] = [
  { level: 18, price: 300 }, { level: 22, price: 450 }, { level: 26, price: 600 }, { level: 30, price: 800 },
  { level: 35, price: 1000 }, { level: 40, price: 1300 }, { level: 46, price: 1600 }, { level: 52, price: 2000 },
  { level: 58, price: 2500 }, { level: 64, price: 3000 }, { level: 71, price: 3600 }, { level: 78, price: 4300 },
  { level: 86, price: 5000 }, { level: 94, price: 6000 },
]
/** 지금 열린 자리 수 다음 칸을 늘리는 조건 (다 열렸으면 null). */
export const treeExpansion = (open: number) => TREE_EXPANSIONS[open - TREE_START] ?? null
/** 열매 한 알을 딸 때, 가지치기 한 번에 드는 기력. */
export const PICK_COST = 1
export const PRUNE_COST = 2
/** 한 번에 맺는 열매 수: 미니 나무 한 그루에 늘 3개. 제철이면 계절 등급이, 가지치기하면 좋은 등급이 더 잘 나온다 (수는 늘지 않는다). */
export const FRUIT_COUNT = 3
export const SEASON_FRUITS = 0
export const PRUNE_FRUITS = 0
/** 가지치기한 나무는 좋은 등급이 이만큼 더 잘 나온다. */
export const PRUNE_BOOST = 1.5
/** 이 나이(일)부터 가지치기를 할 수 있다. */
export const PRUNE_AGE = 2

/**
 * age: 심은 뒤 지난 날 (TREE_DAYS 에서 멈춤). stump: 열매를 다 따고 밑동만 남음. pruned: 가지치기함.
 * grades: 열린 열매마다의 등급 (열릴 때 정해진다). picked: 그중 딴 수. rest: 옛 세이브에만 있는 값.
 */
export type Tree = { fruit: FruitId; age: number; stump?: boolean; pruned?: boolean; grades?: Grade[]; picked?: number; rest?: number }
export const isRipe = (t: Tree) => !t.stump && t.age >= TREE_DAYS
export const growTree = (t: Tree): Tree => (t.stump || t.age >= TREE_DAYS ? t : { ...t, age: t.age + 1 })
export const canPrune = (t: Tree) => !t.stump && !t.pruned && t.age >= PRUNE_AGE && t.age < TREE_DAYS
/** 열릴 열매 수. */
export const fruitTotal = (t: Tree, season: string) => FRUIT_COUNT + (FRUITS[t.fruit].season === season ? SEASON_FRUITS : 0) + (t.pruned ? PRUNE_FRUITS : 0)
/** 열매마다 등급을 따로 정한다. roll(boost) 는 등급 하나를 뽑는다. */
export const ripen = (t: Tree, season: string, roll: (boost: number) => Grade): Tree =>
  isRipe(t) && !t.grades ? { ...t, picked: 0, grades: Array.from({ length: fruitTotal(t, season) }, () => roll(t.pruned ? PRUNE_BOOST : 1)) } : t
/** 나무에 남은 열매. */
export const fruitLeft = (t: Tree) => (isRipe(t) && t.grades ? t.grades.length - (t.picked ?? 0) : 0)

/** 미니 나무에 달려 보이는 큰 열매 세 알의 자리 (12×12px 열매 그림의 왼쪽 위, 나무 그림 원본 px). tools/pixel-art/orchard.py 의 FRUIT_SPOTS 와 같다. */
export const FRUIT_AT: [number, number][] = [[9, 13], [24, 15], [15, 25]]

/** 지금 심겨 있는(밑동이 아닌) 그 과일 나무 수. */
export const bearing = (trees: (Tree | null)[], fruit: FruitId) => trees.filter((t) => t?.fruit === fruit && !t.stump).length
/** 과일 의뢰 기한: 제철이 아니어도 새로 심어 따서 맞출 수 있는 날 + 여유 3일. */
export const fruitOrderDays = (qty: number, trees: number) => Math.ceil(qty / (trees * FRUIT_COUNT)) * TREE_DAYS + 3

/** grass: 새로 늘려서 아직 삽으로 일구지 않은 풀밭 자리 번호 (일궈야 묘목을 심을 수 있다). */
export type OrchardState = { open: boolean; trees: (Tree | null)[]; grass?: number[] }
/** 삽질 한 번에 드는 기력 (풀밭 일구기 · 밑동 파내기). */
export const DIG_COST = 1
/** 삽으로 할 일이 있는 자리: 풀밭이거나 밑동. */
export const needsDig = (o: OrchardState, i: number) => !!o.grass?.includes(i) || !!o.trees[i]?.stump
export const emptyOrchard = (): OrchardState => ({ open: false, trees: Array(TREE_START).fill(null) })
