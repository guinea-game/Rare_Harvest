// 풍차섬: 기계에 재료를 넣어 두면 밤사이 비싼 가공품이 된다. 바람 센 날(폭풍)엔 풍차가 두 배로 돈다. 광산 오른쪽.

import type { FruitId } from './orchard'
import type { ProduceId } from './data'

export type ArtisanId = 'flour' | 'butter' | 'cheese' | 'bread' | 'pie' | 'jam' | 'yarn'
export const ARTISANS: Record<ArtisanId, { name: string; price: number }> = {
  flour: { name: '밀가루', price: 26 },
  butter: { name: '버터', price: 40 },
  cheese: { name: '치즈', price: 58 },
  bread: { name: '빵', price: 60 },
  pie: { name: '호박파이', price: 76 },
  jam: { name: '과일잼', price: 64 },
  yarn: { name: '털실', price: 46 },
}
export const ARTISAN_IDS = Object.keys(ARTISANS) as ArtisanId[]

export type MachineId = 'stone' | 'churn' | 'oven' | 'pot' | 'wheel'
/** price 가 없으면 섬을 열 때부터 있다. */
export const MACHINES: Record<MachineId, { name: string; price?: number }> = {
  stone: { name: '맷돌' },
  churn: { name: '버터 통' },
  oven: { name: '화덕', price: 1500 },
  pot: { name: '잼 솥', price: 1200 },
  wheel: { name: '물레', price: 2000 },
}
export const MACHINE_IDS = Object.keys(MACHINES) as MachineId[]

/** 재료: 창고의 일반 등급 산물, 달걀, 가공품, 또는 아무 과일. */
export type Stuff = ProduceId | 'egg' | ArtisanId | 'fruit'
export type Recipe = { out: ArtisanId; machine: MachineId; needs: { what: Stuff; n: number }[]; nights: number }
export const RECIPES: Recipe[] = [
  { out: 'flour', machine: 'stone', needs: [{ what: 'wheat', n: 3 }], nights: 1 },
  { out: 'butter', machine: 'churn', needs: [{ what: 'milk', n: 2 }], nights: 1 },
  { out: 'cheese', machine: 'churn', needs: [{ what: 'goatmilk', n: 3 }], nights: 2 },
  { out: 'bread', machine: 'oven', needs: [{ what: 'flour', n: 1 }, { what: 'egg', n: 1 }], nights: 1 },
  { out: 'pie', machine: 'oven', needs: [{ what: 'flour', n: 1 }, { what: 'pumpkin', n: 1 }], nights: 1 },
  { out: 'jam', machine: 'pot', needs: [{ what: 'fruit', n: 3 }], nights: 1 },
  { out: 'yarn', machine: 'wheel', needs: [{ what: 'wool', n: 2 }], nights: 1 },
]
export const recipeOf = (out: ArtisanId) => RECIPES.find((r) => r.out === out)!

export const MILL_LEVEL = 33
export const MILL_PRICE = 6000
/** 한 번에 넣을 수 있는 묶음 수. */
export const MILL_BATCH = 5
export const FRUIT_ORDER: FruitId[] = ['cherry', 'apple', 'mandarin', 'peach', 'apricot', 'plum', 'pear', 'persimmon', 'lemon']

/** n: 몇 묶음, left: 남은 밤 (0 이면 다 됐다). */
export type Batch = { out: ArtisanId; n: number; left: number }
export type MillState = { open: boolean; owned: MachineId[]; slots: Partial<Record<MachineId, Batch>>; goods: Record<ArtisanId, number> }
export const emptyMill = (): MillState => ({
  open: false,
  owned: MACHINE_IDS.filter((m) => !MACHINES[m].price),
  slots: {},
  goods: { flour: 0, butter: 0, cheese: 0, bread: 0, pie: 0, jam: 0, yarn: 0 },
})

/** 하룻밤: 기계마다 하루 (폭풍이 분 날은 이틀) 일한다. */
export function nightMill(slots: MillState['slots'], storm: boolean): MillState['slots'] {
  return Object.fromEntries(Object.entries(slots).map(([m, b]) => [m, b && { ...b, left: Math.max(0, b.left - (storm ? 2 : 1)) }]))
}
