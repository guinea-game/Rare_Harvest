// 광산섬: 바위를 두드려 깨면 광석이 나온다. 깬 자리에는 아침마다 새 바위가 솟는다. 어장 오른쪽.

export type OreId = 'copper' | 'iron' | 'gold' | 'gem'
export const ORES: Record<OreId, { name: string; price: number }> = {
  copper: { name: '구리 광석', price: 6 },
  iron: { name: '철광석', price: 10 },
  gold: { name: '금 광석', price: 28 },
  gem: { name: '원석', price: 70 },
}
export const ORE_IDS = Object.keys(ORES) as OreId[]

/** stone: 광석 없는 돌덩이 (가끔 구리가 섞여 있다). */
export type RockKind = 'stone' | OreId
/** hit: 지금까지 두드린 횟수. hp 만큼 두드리면 깨진다. */
export type Rock = { kind: RockKind; hit: number }
export const ROCK_HP: Record<RockKind, number> = { stone: 1, copper: 2, iron: 2, gold: 3, gem: 3 }
/** 깨면 나오는 광석 수 (최소, 최대). */
export const ORE_YIELD: Record<OreId, [number, number]> = { copper: [1, 3], iron: [1, 2], gold: [1, 2], gem: [1, 1] }
const WEIGHTS: [RockKind, number][] = [
  ['stone', 24],
  ['copper', 36],
  ['iron', 22],
  ['gold', 12],
  ['gem', 6],
]

export const MINE_LEVEL = 20
export const MINE_PRICE = 4000
export const ROCK_SLOTS = 8
/** 한 번 두드리는 데 드는 기력. */
export const HIT_COST = 3
/** 돌덩이에 구리가 섞여 있을 확률, 바위를 깰 때 다이아가 나올 확률 (원석 바위는 더 잘). */
export const STONE_COPPER = 0.2
export const MINE_DIAMOND = 0.02
export const GEM_DIAMOND = 0.12

export function rollRock(rnd: () => number = Math.random): Rock {
  let r = rnd() * WEIGHTS.reduce((n, [, w]) => n + w, 0)
  for (const [kind, w] of WEIGHTS) {
    if ((r -= w) < 0) return { kind, hit: 0 }
  }
  return { kind: 'stone', hit: 0 }
}

export type MineState = { open: boolean; rocks: (Rock | null)[]; ores: Record<OreId, number> }
export const emptyMine = (): MineState => ({ open: false, rocks: Array(ROCK_SLOTS).fill(null), ores: { copper: 0, iron: 0, gold: 0, gem: 0 } })

/** 밤사이: 깨진 자리에 새 바위가 솟고, 두드리다 만 바위는 그대로 남는다. */
export const refillRocks = (rocks: (Rock | null)[], rnd: () => number = Math.random) => rocks.map((r) => r ?? rollRock(rnd))
