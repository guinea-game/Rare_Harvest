import type { Island } from '../assets'
import { CASTLE_LEVEL } from './castle'
import { FISHERY_LEVEL } from './fishery'
import { MILL_LEVEL } from './mill'
import { MINE_LEVEL } from './mine'
import { ORCHARD_LEVEL } from './orchard'
import { RANCH_LEVEL } from './ranch'
import { VILLAGE_LEVEL } from './companions'
import { MARKET_LEVEL } from './market'
import { MUSH_LEVEL } from './mushroom'

/**
 * 하늘섬 지도에 오르는 섬들.
 * 새 섬을 더할 때: 지도 그림(tools/pixel-art/worldmap.py 의 ISLES)에 섬을 하나 그리고, 아래 WORLD 에 자리와
 * 다리를 놓는 섬(from)을 적는다. 건너갈 수 있게 되면 Island 와 PLACES 에도 넣는다.
 */

/** 지도에만 있는, 멀리 떠 있는 섬 (아직 건너갈 수 없다). 지금은 없다. 새 섬을 미리 보여 줄 때 여기에 이름을 더한다. */
export type FarIsle = never
export type MapIsle = Island | FarIsle

export type WorldIsle = {
  id: MapIsle
  name: string
  /** 지도 바탕(260×140px) 위 섬 한가운데. */
  at: readonly [number, number]
  /** 이 섬으로 다리를 놓는 섬. 지도에 둘 사이 길이 그려진다. 없으면 처음부터 있는 섬이거나 아직 못 가는 섬. */
  from?: Island
}

export const MAP_W = 260
export const MAP_H = 140

export const WORLD: readonly WorldIsle[] = [
  { id: 'ranch', name: '목장', at: [30, 60], from: 'orchard' },
  { id: 'orchard', name: '과수원', at: [68, 84], from: 'farm' },
  { id: 'farm', name: '농장', at: [106, 60] },
  { id: 'plaza', name: '광장', at: [146, 84], from: 'farm' },
  { id: 'fishery', name: '어장', at: [186, 60], from: 'plaza' },
  { id: 'mine', name: '광산', at: [224, 84], from: 'fishery' },
  { id: 'castle', name: '성섬', at: [146, 26], from: 'plaza' },
  { id: 'mill', name: '풍차섬', at: [232, 26], from: 'mine' },
  { id: 'village', name: '동료 마을', at: [82, 26], from: 'farm' },
  { id: 'market', name: '시장섬', at: [110, 106], from: 'plaza' },
  { id: 'mushroom', name: '버섯섬', at: [194, 112], from: 'mine' },
]

/** 건너갈 수 있는 섬들, 왼쪽부터 (섬을 옮길 때 미끄러져 들어오는 쪽을 정한다). */
export const PLACES: readonly Island[] = ['ranch', 'orchard', 'village', 'farm', 'market', 'plaza', 'castle', 'fishery', 'mine', 'mushroom', 'mill']

export const isPlace = (id: MapIsle): id is Island => (PLACES as readonly string[]).includes(id)
export const isleName = (id: MapIsle) => WORLD.find((w) => w.id === id)?.name ?? id

/** 광장으로 가는 다리가 생기는 레벨. 처음엔 농장섬만 보인다. */
export const PLAZA_LEVEL = 3
/** 광장 건물이 문을 여는 레벨. 그 전엔 건물만 보이고 눌러도 들어갈 수 없다. */
export const PLAZA_SHOP_LEVEL = { shop: 3, tools: 5, auction: 7 } as const
/** 이 레벨부터 광장 사람들과 이야기하고 (말 걸기 · 친해지기), 부탁도 받는다. */
export const FOLK_LEVEL = 4
/**
 * 섬이 보이기 시작하는 레벨. 그 전에는 팻말 · 다리 · 지도 · 멀리 보이는 섬 그림이 모두 없다.
 * 보인 뒤에도 다리를 놓아야 하는 섬은 낡은 팻말로 서 있다가 다리를 놓으면 건너갈 수 있다.
 */
export const REVEAL_LEVEL: Record<Island, number> = { farm: 1, plaza: PLAZA_LEVEL, orchard: ORCHARD_LEVEL, fishery: FISHERY_LEVEL, ranch: RANCH_LEVEL, mine: MINE_LEVEL, mill: MILL_LEVEL, castle: CASTLE_LEVEL, village: VILLAGE_LEVEL, market: MARKET_LEVEL, mushroom: MUSH_LEVEL }
/** 지금 보이는 섬. 이미 다리를 놓은 섬은 레벨과 상관없이 보인다. */
export const seenIsles = (level: number, open: Partial<Record<Island, boolean>>) =>
  Object.fromEntries(PLACES.map((id) => [id, level >= REVEAL_LEVEL[id] || !!open[id]])) as Record<Island, boolean>
