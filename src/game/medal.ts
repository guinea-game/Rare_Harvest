// 왕궁 납품과 훈장: 성섬에서 노새에 특상품(최상급 이상)을 실어 왕에게 바친다.
// 바칠 때마다 골드와 다이아를 받고, 그동안 쌓은 명성이 넘은 훈장을 모두 받는다. 훈장은 집 안 진열장에 놓이고, 광장 사람들이 더 정중하게 대한다.

import { ALL_GRADES, gradeRank, sellPrice, type Grade, type ProduceId } from './data'

export type MedalId = 'diligence' | 'harvest' | 'golden' | 'skyisle' | 'kingdom'
/** 낮은 것부터. fame: 받을 수 있는 명성, gold · diamonds: 수여할 때 함께 받는 상. */
export const MEDALS: { id: MedalId; name: string; fame: number; gold: number; diamonds: number; desc: string }[] = [
  { id: 'diligence', name: '근면 농부 훈장', fame: 300, gold: 500, diamonds: 3, desc: '하루도 밭을 비우지 않은 농부에게 주는 구리 훈장.' },
  { id: 'harvest', name: '풍년 훈장', fame: 1000, gold: 1500, diamonds: 5, desc: '왕국의 곳간을 채운 농부에게 주는 은 훈장.' },
  { id: 'golden', name: '황금 이삭 훈장', fame: 2500, gold: 4000, diamonds: 10, desc: '이름이 왕궁 연회에까지 오르내리는 농부에게 주는 금 훈장.' },
  { id: 'skyisle', name: '하늘섬 공로 훈장', fame: 6000, gold: 10000, diamonds: 20, desc: '하늘섬 곳곳에 다리를 놓고 살림을 일군 공로를 기리는 훈장.' },
  { id: 'kingdom', name: '왕국 대훈장', fame: 15000, gold: 30000, diamonds: 40, desc: '왕국에서 단 몇 사람만 받은 가장 높은 훈장. 왕이 직접 가슴에 달아 준다.' },
]
export const medalOf = (id: MedalId) => MEDALS.find((m) => m.id === id)!

/** 노새 한 마리가 싣는 개수, 하루에 한 번만 다녀온다. */
export const MULE_LOAD = 6
/** 바칠 수 있는 등급: 최상급 이상. */
export const TRIBUTE_GRADES: Grade[] = ALL_GRADES.filter((g) => gradeRank(g) >= gradeRank(2))
export const isTribute = (grade: Grade) => gradeRank(grade) >= gradeRank(2)
/** 한 개를 바칠 때 받는 다이아 (등급별). */
const GEMS: Partial<Record<Grade, number>> = { 3: 1, 9: 1, 13: 1, 14: 1, 15: 1, 16: 1, 4: 2, 10: 2, 11: 2, 5: 3, 6: 4, 12: 5, 7: 6 }
/** 장터 값의 이만큼을 골드로 준다. */
export const TRIBUTE_RATE = 1.5

export type Load = { crop: ProduceId; grade: Grade; n: number }
export const tributeReward = (load: Load[]) => ({
  gold: Math.round(load.reduce((s, l) => s + sellPrice(l.crop, l.grade) * l.n, 0) * TRIBUTE_RATE),
  diamonds: load.reduce((s, l) => s + (GEMS[l.grade] ?? 0) * l.n, 0),
})
/** 명성 fame 으로 새로 받을 훈장 (가진 것 빼고). */
export const dueMedals = (fame: number, have: MedalId[]) => MEDALS.filter((m) => fame >= m.fame && !have.includes(m.id)).map((m) => m.id)
