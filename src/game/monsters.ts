// 길들인 몬스터: 섬마다 한 마리씩 가끔 나타난다. 좋아하는 먹이를 세 번 주면 길들여지고,
// 그다음부터 아침마다 간식(같은 먹이 하나)을 먹고 그 섬의 귀찮은 일을 해 준다. 간식이 없으면 그날은 쉰다.

import type { Island } from '../assets'
import type { Ingredient } from './companions'

export type MonsterId = 'slime' | 'acorn' | 'otter' | 'golem' | 'fluff'
export const MONSTERS: Record<MonsterId, { name: string; island: Island; job: string; food: Ingredient; lines: string[] }> = {
  slime: { name: '꼬마 슬라임', island: 'farm', job: '아침마다 마른 밭 6칸에 물을 줘요.', food: 'turnip', lines: ['말랑말랑~ 물 뿌리는 거 좋아!', '순무 냄새가 나... 꿀꺽.', '오늘도 밭이 촉촉해!'] },
  acorn: { name: '도토리 정령', island: 'orchard', job: '밑동만 남은 자리에 같은 묘목을 다시 심어요. 묘목값은 골드에서 나가요.', food: 'apple', lines: ['나무가 쑥쑥 자라는 소리가 들려요.', '사과 한 알이면 하루 종일 심을 수 있어요!', '밑동은 제가 맡을게요.'] },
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
export const SLIME_WATER = 6
export const GOLEM_CLEAR = 2

/** wild: 오늘 섬에 나와 있다 (길들이기 전). fed: 마지막으로 간식을 먹은 날 (못 먹었으면 그날 쉰다). */
export type Monster = { hearts: number; tamed: boolean; wild: boolean; fed: number }
export const emptyMonsters = (): Record<MonsterId, Monster> =>
  Object.fromEntries(MONSTER_IDS.map((id) => [id, { hearts: 0, tamed: false, wild: false, fed: 0 }])) as Record<MonsterId, Monster>
