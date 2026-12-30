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
/** 슬라임이 한 밭에서 하는 물 주기: 마른 칸 n 개에 물, 그중 soak 개는 물을 두 번 (밤새 두 단계 자란다). */
export type SlimeWork = { n: number; soak: number }
/** 한 밭의 단계: 6 → 12 → 20 → 28칸, 그다음 물을 두 번 주는 칸이 7칸씩 늘어 28칸까지. */
const TRACK: SlimeWork[] = [
  { n: 6, soak: 0 },
  { n: 12, soak: 0 },
  { n: 20, soak: 0 },
  { n: 28, soak: 0 },
  { n: 28, soak: 7 },
  { n: 28, soak: 14 },
  { n: 28, soak: 21 },
  { n: 28, soak: 28 },
]
/** 레벨(1~16)마다 [첫 번째 밭, 두 번째 밭]. Lv.1~8 은 첫 번째 밭, 그걸 다 마친 Lv.9~16 은 두 번째 밭이 같은 순서로 늘어난다. */
export const slimeWork = (lv: number): [SlimeWork, SlimeWork | null] => [TRACK[Math.min(lv, TRACK.length) - 1], lv > TRACK.length ? TRACK[lv - TRACK.length - 1] : null]
export const MAX_LEVEL = TRACK.length * 2
/** 이 레벨부터 간식을 이틀에 한 번만 먹는다. */
export const LAZY_SNACK_LEVEL = 3
/** 이 레벨부터는 두 번째 밭 물 주기 (두 번째 밭 땅을 열어야 올릴 수 있다). */
export const FIELD2_SLIME_LEVEL = TRACK.length + 1
/** 다음 레벨로 올리는 값: [Lv.2 … Lv.16]. 골드 + 좋아하는 먹이 (grade: 0 일반 · 1 고급 · 2 최상급). */
export const UPGRADES: { gold: number; food: number; grade: 0 | 1 | 2 }[] = [
  { gold: 600, food: 5, grade: 0 },
  { gold: 2000, food: 12, grade: 0 },
  { gold: 5000, food: 20, grade: 0 },
  // 물을 두 번 주는 칸을 늘릴 때는 고급, 두 번째 밭은 최상급.
  { gold: 7000, food: 10, grade: 1 },
  { gold: 9000, food: 12, grade: 1 },
  { gold: 12000, food: 14, grade: 1 },
  { gold: 15000, food: 16, grade: 1 },
  { gold: 20000, food: 5, grade: 2 },
  { gold: 25000, food: 8, grade: 2 },
  { gold: 30000, food: 10, grade: 2 },
  { gold: 36000, food: 12, grade: 2 },
  { gold: 42000, food: 14, grade: 2 },
  { gold: 50000, food: 16, grade: 2 },
  { gold: 60000, food: 18, grade: 2 },
  { gold: 70000, food: 20, grade: 2 },
]
export const levelOf = (m: Monster) => m.level ?? 1
export const isOn = (m: Monster) => m.on !== false
/** 오늘 아침 간식을 먹어야 하는지: Lv.3 부터는 이틀에 한 번. */
export const needsSnack = (m: Monster, day: number) => levelOf(m) < LAZY_SNACK_LEVEL || day - m.fed >= 2

const phrase = (w: SlimeWork) => (w.soak ? `${w.n}칸에 물을 주고, 그중 ${w.soak}칸은 두 번 줘요 (밤새 두 단계 자라요)` : `${w.n}칸에 물을 줘요`)
/** 레벨마다 하는 일 (창에 보여 줄 말). */
export const JOBS: Record<MonsterId, string[]> = {
  slime: Array.from({ length: MAX_LEVEL }, (_, k) => {
    const [a, b] = slimeWork(k + 1)
    return b ? `첫 번째 밭 마른 칸 ${phrase(a)}. 두 번째 밭에도 ${phrase(b)}.` : `마른 밭 ${phrase(a)}.`
  }),
}

/** wild: 오늘 섬에 나와 있다 (길들이기 전). fed: 마지막으로 간식을 먹은 날 (못 먹었으면 그날 쉰다).
 * level: 1~16 (옛 세이브엔 없다). on: 꺼 두면 일도 안 하고 간식도 안 먹는다. */
export type Monster = { hearts: number; tamed: boolean; wild: boolean; fed: number; level?: number; on?: boolean; }
export const emptyMonsters = (): Record<MonsterId, Monster> =>
  Object.fromEntries(MONSTER_IDS.map((id) => [id, { hearts: 0, tamed: false, wild: false, fed: 0 }])) as Record<MonsterId, Monster>
