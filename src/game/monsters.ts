// 길들인 몬스터: 섬마다 한 마리씩 가끔 나타난다. 좋아하는 먹이를 세 번 주면 길들여지고,
// 그다음부터 아침마다 간식(같은 먹이 하나)을 먹고 그 섬의 귀찮은 일을 해 준다. 간식이 없으면 그날은 쉰다.

import type { Island } from '../assets'
import type { Ingredient } from './companions'

export type MonsterId = 'slime' | 'acorn' | 'otter' | 'golem' | 'fluff'
export const MONSTERS: Record<MonsterId, { name: string; island: Island; job: string; food: Ingredient; lines: string[] }> = {
  slime: { name: '꼬마 슬라임', island: 'farm', job: '아침마다 마른 밭 6칸에 물을 줘요.', food: 'turnip', lines: ['말랑말랑~ 물 뿌리는 거 좋아!', '순무 냄새가 나... 꿀꺽.', '오늘도 밭이 촉촉해!'] },
  acorn: { name: '도토리 정령', island: 'orchard', job: '밤마다 가지치기할 때가 된 나무를 대신 쳐 줘요. 12그루를 칠 때마다 사과를 하나 먹어요.', food: 'apple', lines: ['나무가 쑥쑥 자라는 소리가 들려요.', '사과 한 알이면 열두 그루는 거뜬해요!', '가지치기는 제가 맡을게요.'] },
  otter: { name: '수달 도깨비', island: 'fishery', job: '비어 있는 통발에 전에 넣던 미끼를 다시 넣어요. 지렁이가 떨어지면 사서 넣어요.', food: 'carp', lines: ['퐁당! 미끼는 제가 넣어 둘게요.', '붕어가 제일 맛있어요. 헤헤.', '물속 일은 맡겨 주세요!'] },
  golem: { name: '돌멩이 골렘', island: 'mine', job: '광석 없는 돌덩이를 아침마다 2개 치워요. 그 자리에 새 바위가 솟아요.', food: 'ore_copper', lines: ['우... 우직... 돌... 치운다.', '구리... 맛있다.', '광석... 아니면... 내가 치운다.'] },
  fluff: { name: '구름 양', island: 'ranch', job: '배고픈 동물에게 창고의 건초를 먹여요.', food: 'wool', lines: ['폭신폭신~ 다들 배불러요?', '양털을 먹으면 더 폭신해져요.', '건초는 제가 나눠 줄게요!'] },
}
export const MONSTER_IDS = Object.keys(MONSTERS) as MonsterId[]
export const monsterOn = (island: Island) => MONSTER_IDS.find((m) => MONSTERS[m].island === island)

/** 길들이는 데 필요한 먹이 횟수. */
export const TAME_HEARTS = 3
/** 길들이기 전, 그 섬에 아침마다 나타날 확률. */
export const APPEAR_CHANCE = 0.3
/** 레벨(1~3)마다: 슬라임이 물 주는 칸, 골렘이 치우는 돌, 정령 묘목값 · 수달 지렁이값 비율. */
export const SLIME_WATER = [6, 12, 20]
export const GOLEM_CLEAR = [2, 4, 6]
export const PAY_RATE = [1, 0.5, 0]
/** 도토리 정령: 하룻밤에 칠 수 있는 나무 수, 사과 하나로 칠 수 있는 나무 수 (레벨마다). 매일 간식 대신 이걸로 먹는다. */
export const ACORN_PRUNE = [2, 4, 99]
export const ACORN_PER_APPLE = [12, 12, 24]
/** 구름 양 Lv.2 부터: 건초가 떨어지면 창고의 밀(일반)로 건초를 만든다. */
export const FLUFF_HAY_LEVEL = 2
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
export const dailySnack = (id: MonsterId) => id !== 'acorn'

/** 레벨마다 하는 일 (창에 보여 줄 말). */
export const JOBS: Record<MonsterId, string[]> = {
  slime: ['마른 밭 6칸에 물을 줘요.', '마른 밭 12칸에 물을 줘요.', '마른 밭 20칸에 물을 줘요.'],
  acorn: ['하룻밤에 2그루까지 가지치기해요. (12그루에 사과 하나)', '하룻밤에 4그루까지 가지치기해요. (12그루에 사과 하나)', '가지치기할 나무를 전부 쳐요. (24그루에 사과 하나)'],
  otter: ['빈 통발에 미끼를 다시 넣어요. (지렁이는 사서)', '미끼를 다시 넣어요. 지렁이값 절반만 들어요.', '미끼를 다시 넣어요. 지렁이값이 안 들어요.'],
  golem: ['광석 없는 돌덩이를 2개 치워요.', '돌덩이를 4개 치워요.', '돌덩이를 6개 치워요.'],
  fluff: ['배고픈 동물에게 건초를 먹여요.', '건초를 먹이고, 떨어지면 밀로 건초를 만들어요.', '건초를 먹이고, 떨어지면 밀로 건초를 만들어요.'],
}

/** wild: 오늘 섬에 나와 있다 (길들이기 전). fed: 마지막으로 간식을 먹은 날 (못 먹었으면 그날 쉰다).
 * level: 1~3 (옛 세이브엔 없다). on: 꺼 두면 일도 안 하고 간식도 안 먹는다. */
export type Monster = { hearts: number; tamed: boolean; wild: boolean; fed: number; level?: number; on?: boolean; /** 도토리 정령: 사과를 먹은 뒤로 친 나무 수. */ pruned?: number }
export const emptyMonsters = (): Record<MonsterId, Monster> =>
  Object.fromEntries(MONSTER_IDS.map((id) => [id, { hearts: 0, tamed: false, wild: false, fed: 0 }])) as Record<MonsterId, Monster>
