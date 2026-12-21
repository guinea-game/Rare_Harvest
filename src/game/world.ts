import type { Island } from '../assets'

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
]

/** 건너갈 수 있는 섬들, 왼쪽부터 (섬을 옮길 때 미끄러져 들어오는 쪽을 정한다). */
export const PLACES: readonly Island[] = ['ranch', 'orchard', 'farm', 'plaza', 'castle', 'fishery', 'mine', 'mill']

export const isPlace = (id: MapIsle): id is Island => (PLACES as readonly string[]).includes(id)
export const isleName = (id: MapIsle) => WORLD.find((w) => w.id === id)?.name ?? id
