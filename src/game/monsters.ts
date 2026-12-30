// 길들인 몬스터: 지금은 농장의 꼬마 슬라임 하나만 (다른 섬 몬스터는 뺐다). 가끔 나타난다. 좋아하는 먹이를 세 번 주면 길들여지고,
// 그다음부터 아침마다 간식(같은 먹이 하나)을 먹고 그 섬의 귀찮은 일을 해 준다. 간식이 없으면 그날은 쉰다.

import type { Island } from '../assets'
import type { Ingredient } from './companions'

export type MonsterId = 'slime'
export const MONSTERS: Record<MonsterId, { name: string; island: Island; job: string; food: Ingredient; lines: string[] }> = {
  slime: { name: '꼬마 슬라임', island: 'farm', job: '아침마다 마른 밭 6칸에 물을 줘요.', food: 'turnip', lines: ['말랑말랑~ 물 뿌리는 거 좋아!', '순무 냄새가 나... 꿀꺽.', '오늘도 밭이 촉촉해!'] },
}
export const MONSTER_IDS = Object.keys(MONSTERS) as MonsterId[]
/** 이 레벨부터 그 섬에 나타나기 시작한다 (섬도 열려 있어야 한다). 이미 길들인 몬스터는 그대로 일한다. */
export const MONSTER_LEVEL: Record<MonsterId, number> = { slime: 11 }
export const monsterOn = (island: Island) => MONSTER_IDS.find((m) => MONSTERS[m].island === island)

/** 길들이는 데 필요한 먹이 횟수. */
export const TAME_HEARTS = 3
/** 길들이기 전, 그 섬에 아침마다 나타날 확률. */
export const APPEAR_CHANCE = 0.3
/** 레벨(1~5)마다 슬라임이 물 주는 칸. 큰 밭(7×4)이 28칸. */
export const SLIME_WATER = [6, 12, 20, 24, 28]
export const MAX_LEVEL = 5
/** 이 레벨부터 간식을 이틀에 한 번만 먹는다. */
export const LAZY_SNACK_LEVEL = 3
/** 다음 레벨로 올리는 값: [Lv.2, Lv.3, Lv.4, Lv.5]. 골드 + 좋아하는 먹이(일반). */
export const UPGRADES = [
  { gold: 600, food: 5 },
  { gold: 2000, food: 12 },
  { gold: 5000, food: 20 },
  { gold: 10000, food: 30 },
]
export const levelOf = (m: Monster) => m.level ?? 1
export const isOn = (m: Monster) => m.on !== false
/** 오늘 아침 간식을 먹어야 하는지: Lv.3 부터는 이틀에 한 번. */
export const needsSnack = (m: Monster, day: number) => levelOf(m) < LAZY_SNACK_LEVEL || day - m.fed >= 2

/** 레벨마다 하는 일 (창에 보여 줄 말). */
export const JOBS: Record<MonsterId, string[]> = {
  slime: ['마른 밭 6칸에 물을 줘요.', '마른 밭 12칸에 물을 줘요.', '마른 밭 20칸에 물을 줘요.', '마른 밭 24칸에 물을 줘요.', '마른 밭 28칸에 물을 줘요.'],
}

/** wild: 오늘 섬에 나와 있다 (길들이기 전). fed: 마지막으로 간식을 먹은 날 (못 먹었으면 그날 쉰다).
 * level: 1~5 (옛 세이브엔 없다). on: 꺼 두면 일도 안 하고 간식도 안 먹는다. */
export type Monster = { hearts: number; tamed: boolean; wild: boolean; fed: number; level?: number; on?: boolean; }
export const emptyMonsters = (): Record<MonsterId, Monster> =>
  Object.fromEntries(MONSTER_IDS.map((id) => [id, { hearts: 0, tamed: false, wild: false, fed: 0 }])) as Record<MonsterId, Monster>
