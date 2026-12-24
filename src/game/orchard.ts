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

/** 다리를 놓는 데 필요한 레벨과 값. */
export const ORCHARD_LEVEL = 16
export const ORCHARD_PRICE = 1500
/** 묘목 값. 열매를 다 따면 밑동만 남아서 다시 심어야 한다. */
export const TREE_PRICE = 60
/** 심고 나서 열매가 열릴 때까지 걸리는 날. 하루에 한 단계씩 자란다. */
export const TREE_DAYS = 6
export const TREE_SLOTS = 12
/** 열매 한 알을 딸 때, 가지치기 한 번에 드는 기력. */
export const PICK_COST = 1
export const PRUNE_COST = 2
/** 한 번에 맺는 열매 수. 제철이면 2개, 가지치기했으면 2개 더 열린다. */
export const FRUIT_COUNT = 4
export const SEASON_FRUITS = 2
export const PRUNE_FRUITS = 2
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

/** 열매 그림 한 알(10×10px)을 놓을 자리 (나무 그림 왼쪽 위 기준, 원본 px). 열매 i 는 i 번째 자리에 달린다. 앞의 넷은 수관에 고루 퍼져 있다. tools/pixel-art/orchard.py 가 뽑아 준다. */
export const FRUIT_AT: Record<FruitId, [number, number][]> = {
  cherry: [[9, 15], [28, 14], [14, 23], [33, 23], [18, 11], [5, 23], [24, 21], [19, 29]],
  peach: [[12, 15], [30, 18], [7, 24], [27, 26], [23, 12], [18, 21], [15, 28], [3, 17]],
  apple: [[10, 13], [30, 16], [6, 21], [26, 24], [21, 10], [17, 21], [14, 28], [32, 24]],
  mandarin: [[13, 12], [30, 18], [10, 21], [27, 26], [24, 10], [19, 19], [16, 28], [32, 23]],
  apricot: [[11, 14], [30, 16], [7, 23], [28, 24], [21, 9], [18, 21], [15, 27], [3, 19]],
  plum: [[9, 14], [29, 15], [6, 21], [27, 24], [19, 9], [16, 20], [13, 27], [32, 22]],
  pear: [[12, 11], [27, 12], [9, 21], [27, 23], [20, 5], [18, 18], [15, 26], [31, 19]],
  persimmon: [[9, 13], [29, 13], [5, 21], [29, 22], [20, 9], [17, 19], [13, 27], [33, 19]],
  lemon: [[12, 12], [29, 16], [9, 21], [26, 25], [23, 9], [18, 18], [15, 27], [32, 22]],
}

/** 지금 심겨 있는(밑동이 아닌) 그 과일 나무 수. */
export const bearing = (trees: (Tree | null)[], fruit: FruitId) => trees.filter((t) => t?.fruit === fruit && !t.stump).length
/** 과일 의뢰 기한: 제철이 아니어도 새로 심어 따서 맞출 수 있는 날 + 여유 3일. */
export const fruitOrderDays = (qty: number, trees: number) => Math.ceil(qty / (trees * FRUIT_COUNT)) * TREE_DAYS + 3

export type OrchardState = { open: boolean; trees: (Tree | null)[] }
export const emptyOrchard = (): OrchardState => ({ open: false, trees: Array(TREE_SLOTS).fill(null) })
