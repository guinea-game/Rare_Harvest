// 과수원섬: 물을 안 줘도 되는 대신 천천히 버는 곳.

import type { RareId } from './data'

export type FruitId = 'cherry' | 'peach' | 'apple' | 'mandarin'

/** price: 열매 한 묶음 값. season: 제철 (한 번에 두 묶음이 열린다). */
export const FRUITS: Record<FruitId, { name: string; tree: string; price: number; season: string; ripe: RareId; top: RareId; rare: RareId; legend: RareId }> = {
  cherry: { name: '체리', tree: '체리나무', price: 14, season: '봄', ripe: 'cherry_ripe', top: 'cherry_top', rare: 'sakura_cherry', legend: 'twinstar_cherry' },
  peach: { name: '복숭아', tree: '복숭아나무', price: 16, season: '여름', ripe: 'peach_ripe', top: 'peach_top', rare: 'cloud_peach', legend: 'fairy_peach' },
  apple: { name: '사과', tree: '사과나무', price: 15, season: '가을', ripe: 'apple_ripe', top: 'apple_top', rare: 'rainbow_apple', legend: 'eternal_apple' },
  mandarin: { name: '귤', tree: '귤나무', price: 15, season: '겨울', ripe: 'mandarin_ripe', top: 'mandarin_top', rare: 'snow_mandarin', legend: 'sun_mandarin' },
}
export const FRUIT_IDS = Object.keys(FRUITS) as FruitId[]

/** 다리를 놓는 데 필요한 레벨과 값. */
export const ORCHARD_LEVEL = 12
export const ORCHARD_PRICE = 1500
export const TREE_PRICE = 300
/** 심고 나서 다 자랄 때까지, 다 자란 뒤 열매가 열릴 때까지 걸리는 날. */
export const TREE_DAYS = 10
export const FRUIT_DAYS = 4
export const TREE_SLOTS = 6
/** 열매를 딸 때 드는 기력. */
export const PICK_COST = 3

/** age: 심은 뒤 지난 날 (TREE_DAYS 에서 멈춤). rest: 다 자란 뒤 열매를 기다린 날 (FRUIT_DAYS 에서 멈춤). */
export type Tree = { fruit: FruitId; age: number; rest: number }
export const isRipe = (t: Tree) => t.rest >= FRUIT_DAYS
export const growTree = (t: Tree): Tree => (t.age < TREE_DAYS ? { ...t, age: t.age + 1 } : isRipe(t) ? t : { ...t, rest: t.rest + 1 })
export const pickCount = (fruit: FruitId, season: string) => (FRUITS[fruit].season === season ? 2 : 1)

/** 지금 열매를 맺을 수 있는(다 자란) 그 과일 나무 수. */
export const bearing = (trees: (Tree | null)[], fruit: FruitId) => trees.filter((t) => t?.fruit === fruit && t.age >= TREE_DAYS).length
/** 과일 의뢰 기한: 제철이 아니어도 나무에서 새로 따서 맞출 수 있는 날 + 여유 3일. */
export const fruitOrderDays = (qty: number, trees: number) => Math.ceil(qty / trees) * FRUIT_DAYS + 3

export type OrchardState = { open: boolean; trees: (Tree | null)[] }
export const emptyOrchard = (): OrchardState => ({ open: false, trees: Array(TREE_SLOTS).fill(null) })
