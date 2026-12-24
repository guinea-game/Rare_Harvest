// 업적: 오래 하면 하나씩 채워지는 목표와 보상. 채우면 업적 창에서 직접 받는다.

import type { Reward } from './attendance'

/** 업적 판정에 쓰는 지금 상태. */
export type AchieveCtx = {
  harvests: number
  level: number
  rares: number
  islands: number
  monsters: number
  rank: number
  recipes: number
  medals: number
  decrees: number
  errands: number
  rocks: number
  fish: number
  attendDay: number
}
/** 업적을 채우는 데 세는 횟수 (세이브에 쌓는다). */
export type Stats = { decrees: number; errands: number; rocks: number; fish: number }
export const emptyStats = (): Stats => ({ decrees: 0, errands: 0, rocks: 0, fish: 0 })

type A = { id: string; name: string; desc: string; reward: Reward; of: (c: AchieveCtx) => number; goal: number }
export const ACHIEVEMENTS: A[] = [
  { id: 'harvest_10', name: '새싹 농부', desc: '작물을 10번 거두기', reward: { gold: 100 }, of: (c) => c.harvests, goal: 10 },
  { id: 'harvest_100', name: '부지런한 농부', desc: '작물을 100번 거두기', reward: { gold: 500 }, of: (c) => c.harvests, goal: 100 },
  { id: 'harvest_1000', name: '들판의 주인', desc: '작물을 1000번 거두기', reward: { diamonds: 10 }, of: (c) => c.harvests, goal: 1000 },
  { id: 'rare_1', name: '반짝이는 발견', desc: '희귀 등급 이상을 처음 찾기', reward: { diamonds: 3 }, of: (c) => c.rares, goal: 1 },
  { id: 'level_10', name: '한 걸음씩', desc: 'Lv.10 되기', reward: { gold: 300 }, of: (c) => c.level, goal: 10 },
  { id: 'level_30', name: '노련한 농부', desc: 'Lv.30 되기', reward: { diamonds: 5 }, of: (c) => c.level, goal: 30 },
  { id: 'level_50', name: '전설의 농부', desc: 'Lv.50 되기', reward: { diamonds: 10 }, of: (c) => c.level, goal: 50 },
  { id: 'isles_all', name: '하늘섬 탐험가', desc: '모든 섬으로 가는 길 열기', reward: { diamonds: 15 }, of: (c) => c.islands, goal: 10 },
  { id: 'monster_1', name: '첫 친구', desc: '몬스터 하나를 길들이기', reward: { gold: 300 }, of: (c) => c.monsters, goal: 1 },
  { id: 'monster_all', name: '몬스터 조련사', desc: '몬스터 다섯을 모두 길들이기', reward: { diamonds: 10 }, of: (c) => c.monsters, goal: 5 },
  { id: 'rank_knight', name: '기사 서임', desc: '왕궁에서 기사 작위 받기', reward: { gold: 500 }, of: (c) => c.rank, goal: 1 },
  { id: 'rank_duke', name: '공작 전하', desc: '왕궁에서 공작 작위 받기', reward: { diamonds: 20 }, of: (c) => c.rank, goal: 6 },
  { id: 'recipe_5', name: '맛의 연구가', desc: '레시피 5개 알아내기', reward: { gold: 300 }, of: (c) => c.recipes, goal: 5 },
  { id: 'recipe_all', name: '전설의 레시피북', desc: '레시피 20개 모두 알아내기', reward: { diamonds: 15 }, of: (c) => c.recipes, goal: 20 },
  { id: 'decree_10', name: '왕실의 신임', desc: '왕실 의뢰 10번 채우기', reward: { gold: 1000 }, of: (c) => c.decrees, goal: 10 },
  { id: 'errand_10', name: '마을의 해결사', desc: '광장 사람 부탁 10번 들어주기', reward: { gold: 500 }, of: (c) => c.errands, goal: 10 },
  { id: 'rock_100', name: '돌 깨는 장인', desc: '광산 바위 100개 깨기', reward: { diamonds: 5 }, of: (c) => c.rocks, goal: 100 },
  { id: 'fish_50', name: '어부의 손맛', desc: '통발로 물고기 50마리 잡기', reward: { diamonds: 5 }, of: (c) => c.fish, goal: 50 },
  { id: 'medal_all', name: '훈장 수집가', desc: '훈장 다섯을 모두 받기', reward: { diamonds: 10 }, of: (c) => c.medals, goal: 5 },
  { id: 'attend_7', name: '개근상', desc: '7일 내리 출석하기', reward: { diamonds: 5 }, of: (c) => c.attendDay, goal: 7 },
]
export const achieved = (a: A, c: AchieveCtx) => a.of(c) >= a.goal
/** 다 채웠는데 아직 안 받은 업적 수 (업적 버튼의 점). */
export const readyCount = (c: AchieveCtx, claimed: readonly string[]) => ACHIEVEMENTS.filter((a) => !claimed.includes(a.id) && achieved(a, c)).length
