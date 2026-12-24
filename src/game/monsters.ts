// 길들인 몬스터: 섬마다 한 마리씩 가끔 나타난다. 좋아하는 먹이를 세 번 주면 길들여지고,
// 그다음부터 아침마다 간식(같은 먹이 하나)을 먹고 그 섬의 귀찮은 일을 해 준다. 간식이 없으면 그날은 쉰다.

import type { Island } from '../assets'
import type { Ingredient } from './companions'

export type MonsterId = 'slime' | 'acorn' | 'otter' | 'golem' | 'fluff'
export const MONSTERS: Record<MonsterId, { name: string; island: Island; job: string; food: Ingredient; lines: string[] }> = {
  slime: { name: '꼬마 슬라임', island: 'farm', job: '아침마다 마른 밭 6칸에 물을 줘요.', food: 'turnip', lines: ['말랑말랑~ 물 뿌리는 거 좋아!', '순무 냄새가 나... 꿀꺽.', '오늘도 밭이 촉촉해!'] },
  acorn: { name: '도토리 정령', island: 'orchard', job: '밤마다 가지치기할 때가 된 나무를 전부 대신 쳐 줘요. 6그루를 칠 때마다 사과를 하나 먹어요.', food: 'apple', lines: ['나무가 쑥쑥 자라는 소리가 들려요.', '사과 한 알이면 여러 그루는 거뜬해요!', '가지치기는 제가 맡을게요.'] },
  otter: { name: '수달 도깨비', island: 'fishery', job: '누르면 물고기가 다 찬 통발을 한 번에 걷어 줘요. 6마리를 걷을 때마다 붕어를 하나 먹어요.', food: 'carp', lines: ['퐁당! 통발은 제가 걷어 올게요.', '붕어가 제일 맛있어요. 헤헤.', '물속 일은 맡겨 주세요!'] },
  golem: { name: '돌멩이 골렘', island: 'mine', job: '누르면 바위를 한 번에 2개 깨 줘요. 한 번 깰 때마다 구리 광석을 하나 먹어요.', food: 'ore_copper', lines: ['우... 우직... 돌... 치운다.', '구리... 맛있다.', '광석... 아니면... 내가 치운다.'] },
  fluff: { name: '구름 양', island: 'ranch', job: '누르면 동물들이 내놓은 산물을 한 번에 걷어 줘요. 6개를 걷을 때마다 양털을 하나 먹어요.', food: 'wool', lines: ['폭신폭신~ 다들 배불러요?', '양털을 먹으면 더 폭신해져요.', '건초는 제가 나눠 줄게요!'] },
}
export const MONSTER_IDS = Object.keys(MONSTERS) as MonsterId[]
/** 이 레벨부터 그 섬에 나타나기 시작한다 (섬도 열려 있어야 한다). 이미 길들인 몬스터는 그대로 일한다. */
export const MONSTER_LEVEL: Record<MonsterId, number> = { slime: 11, acorn: 17, otter: 21, fluff: 25, golem: 28 }
export const monsterOn = (island: Island) => MONSTER_IDS.find((m) => MONSTERS[m].island === island)

/** 길들이는 데 필요한 먹이 횟수. */
export const TAME_HEARTS = 3
/** 길들이기 전, 그 섬에 아침마다 나타날 확률. */
export const APPEAR_CHANCE = 0.3
/** 레벨(1~3)마다: 슬라임이 물 주는 칸, 골렘이 치우는 돌, 정령 묘목값 · 수달 지렁이값 비율. */
export const SLIME_WATER = [6, 12, 20]
export const GOLEM_CLEAR = [2, 4, 6]
/** 수달 도깨비: 붕어 하나로 걷을 수 있는 물고기 수 (레벨마다). 누를 때 걷고, 걷은 만큼 먹는다. */
export const OTTER_PER_FISH = [6, 12, 18]
/** 구름 양: 양털 하나로 걷을 수 있는 산물 수 (레벨마다). 누를 때 걷고, 걷은 만큼 먹는다. */
export const FLUFF_PER_WOOL = [6, 12, 18]
/** 도토리 정령: 밤마다 칠 수 있는 나무는 전부 치고, 사과 하나로 칠 수 있는 나무 수가 레벨마다 늘어난다. 매일 간식 대신 이걸로 먹는다. */
export const ACORN_PER_APPLE = [6, 9, 12]
export const MAX_LEVEL = 3
/** 다음 레벨로 올리는 값: [Lv.2, Lv.3]. 골드 + 좋아하는 먹이(일반). Lv.3 은 간식을 이틀에 한 번만 먹는다. */
export const UPGRADES = [
  { gold: 600, food: 5 },
  { gold: 2000, food: 12 },
]
export const levelOf = (m: Monster) => m.level ?? 1
export const isOn = (m: Monster) => m.on !== false
/** 오늘 아침 간식을 먹어야 하는지: Lv.3 은 이틀에 한 번. */
export const needsSnack = (m: Monster, day: number) => levelOf(m) < MAX_LEVEL || day - m.fed >= 2
/** 아침마다 간식을 먹는 몬스터인지 (도토리 정령은 가지치기한 만큼 먹는다). */
export const dailySnack = (id: MonsterId) => id !== 'acorn' && id !== 'otter' && id !== 'fluff' && id !== 'golem'
/** 일한 만큼 먹는 몬스터 (골렘은 누를 때마다 하나씩 먹어서 빠진다). */
export const countsWork = (id: MonsterId) => id === 'acorn' || id === 'otter' || id === 'fluff'
/** 일한 만큼 먹는 몬스터: 간식 하나로 할 수 있는 일의 양 (레벨마다). */
export const perSnack = (id: MonsterId, m: Monster) => (id === 'acorn' ? ACORN_PER_APPLE : id === 'otter' ? OTTER_PER_FISH : FLUFF_PER_WOOL)[levelOf(m) - 1]
export const workDone = (id: MonsterId, m: Monster) => (id === 'acorn' ? m.pruned : id === 'otter' ? m.caught : m.tended) ?? 0

/** 레벨마다 하는 일 (창에 보여 줄 말). */
export const JOBS: Record<MonsterId, string[]> = {
  slime: ['마른 밭 6칸에 물을 줘요.', '마른 밭 12칸에 물을 줘요.', '마른 밭 20칸에 물을 줘요.'],
  acorn: ['가지치기할 나무를 전부 쳐요. (6그루에 사과 하나)', '가지치기할 나무를 전부 쳐요. (9그루에 사과 하나)', '가지치기할 나무를 전부 쳐요. (12그루에 사과 하나)'],
  otter: ['누르면 다 찬 통발을 걷어요. (6마리에 붕어 하나)', '누르면 다 찬 통발을 걷어요. (12마리에 붕어 하나)', '누르면 다 찬 통발을 걷어요. (18마리에 붕어 하나)'],
  golem: ['누르면 바위를 한 번에 2개 깨요. (한 번에 구리 하나)', '누르면 바위를 한 번에 4개 깨요. (한 번에 구리 하나)', '누르면 바위를 한 번에 6개 깨요. (한 번에 구리 하나)'],
  fluff: ['누르면 산물을 한 번에 걷어요. (6개에 양털 하나)', '누르면 산물을 한 번에 걷어요. (12개에 양털 하나)', '누르면 산물을 한 번에 걷어요. (18개에 양털 하나)'],
}

/** wild: 오늘 섬에 나와 있다 (길들이기 전). fed: 마지막으로 간식을 먹은 날 (못 먹었으면 그날 쉰다).
 * level: 1~3 (옛 세이브엔 없다). on: 꺼 두면 일도 안 하고 간식도 안 먹는다. */
export type Monster = { hearts: number; tamed: boolean; wild: boolean; fed: number; level?: number; on?: boolean; /** 도토리 정령: 사과를 먹은 뒤로 친 나무 수. */ pruned?: number; /** 수달 도깨비: 붕어를 먹은 뒤로 걷은 물고기 수. */ caught?: number; /** 구름 양: 양털을 먹은 뒤로 걷은 산물 수. */ tended?: number }
export const emptyMonsters = (): Record<MonsterId, Monster> =>
  Object.fromEntries(MONSTER_IDS.map((id) => [id, { hearts: 0, tamed: false, wild: false, fed: 0 }])) as Record<MonsterId, Monster>
