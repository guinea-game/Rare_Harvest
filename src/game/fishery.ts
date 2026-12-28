// 어장섬: 통발에 미끼를 넣어 두면 밤이 지나는 동안 물고기가 든다. 광장 오른쪽.

import type { Price } from './shop'

/** 판타지 물고기 둘은 마법 미끼를 넣은 통발에만 든다. */
export type FishId = 'carp' | 'trout' | 'salmon' | 'smelt' | 'merfish' | 'seadrake'

type Info = { name: string; price: number; season: string; ripe: FishRareId; top: FishRareId; rare: FishRareId; legend: FishRareId; magic?: boolean }
/** season: 제철 (한 번에 두 마리가 든다). 판타지 물고기는 제철이 없다. */
export const FISH: Record<FishId, Info> = {
  carp: { name: '붕어', price: 12, season: '봄', ripe: 'carp_ripe', top: 'carp_top', rare: 'sakura_carp', legend: 'dragon_carp' },
  trout: { name: '송어', price: 16, season: '여름', ripe: 'trout_ripe', top: 'trout_top', rare: 'falls_trout', legend: 'moon_trout' },
  salmon: { name: '연어', price: 18, season: '가을', ripe: 'salmon_ripe', top: 'salmon_top', rare: 'maple_salmon', legend: 'gold_salmon' },
  smelt: { name: '빙어', price: 10, season: '겨울', ripe: 'smelt_ripe', top: 'smelt_top', rare: 'aurora_smelt', legend: 'star_smelt' },
  merfish: { name: '비늘 물고기', price: 60, season: '', ripe: 'merfish_ripe', top: 'merfish_top', rare: 'siren_fish', legend: 'mermaid_fish', magic: true },
  seadrake: { name: '바다뱀 새끼', price: 80, season: '', ripe: 'seadrake_ripe', top: 'seadrake_top', rare: 'storm_drake', legend: 'leviathan', magic: true },
}
export const FISH_IDS = Object.keys(FISH) as FishId[]
const MAGIC = FISH_IDS.filter((f) => FISH[f].magic)

type RareInfo = { name: string; grade: 1 | 2 | 3 | 4; fame: number; color: string; desc: string; from: string }
const r = (fish: string, grade: 1 | 2 | 3 | 4, name: string, color: string, desc: string): RareInfo => ({
  name,
  grade,
  fame: [0, 2, 5, 25, 60][grade],
  color,
  desc,
  from: `${fish} 통발${grade === 1 ? ' (고급)' : grade === 2 ? ' (최상급)' : grade === 4 ? ' (전설)' : ''}`,
})
export const FISH_RARES = {
  carp_ripe: r('붕어', 1, '통통한 붕어', '#c89048', '배가 불룩하다. 장터 할머니가 보자마자 웃는다.'),
  carp_top: r('붕어', 2, '금비늘 붕어', '#ffc040', '비늘 하나하나가 금화처럼 반짝인다.'),
  sakura_carp: r('붕어', 3, '벚꽃 붕어', '#ffb0c8', '벚꽃잎이 떨어지는 날에만 수면 가까이 올라온다.'),
  dragon_carp: r('붕어', 4, '용궁 붕어', '#5ad0d8', '용왕의 연못에서 헤엄치다 길을 잃었다. 수염이 살짝 길다.'),
  trout_ripe: r('송어', 1, '통통한 송어', '#d08a6a', '찬물에서 자라 살이 단단하다.'),
  trout_top: r('송어', 2, '무지개 송어', '#ff8ab4', '옆구리에 무지개 띠가 흐른다. 햇빛을 받으면 색이 바뀐다.'),
  falls_trout: r('송어', 3, '폭포 송어', '#7cc8f8', '폭포를 거슬러 오르다 구름 위까지 올라왔다고 한다.'),
  moon_trout: r('송어', 4, '달빛 송어', '#c8d8ff', '보름달 밤에만 통발에 든다. 물에서 꺼내도 은은하게 빛난다.'),
  salmon_ripe: r('연어', 1, '기름진 연어', '#f08a5a', '살이 주홍빛으로 꽉 찼다.'),
  salmon_top: r('연어', 2, '은빛 연어', '#d8e4f0', '은판처럼 매끈하다. 왕궁 요리사가 꼭 찾는 것.'),
  maple_salmon: r('연어', 3, '단풍 연어', '#e8603c', '가을 강을 따라 단풍잎과 함께 내려왔다.'),
  gold_salmon: r('연어', 4, '황금 연어', '#ffd23a', '황금빛 비늘을 단 연어. 한 마리면 마을 잔치를 연다.'),
  smelt_ripe: r('빙어', 1, '투명한 빙어', '#cfe8f8', '속이 훤히 비친다. 얼음 구멍 옆에서 바로 먹는 맛.'),
  smelt_top: r('빙어', 2, '수정 빙어', '#9ce0ff', '얼음 결정처럼 몸이 각져 있다.'),
  aurora_smelt: r('빙어', 3, '오로라 빙어', '#8af0c8', '겨울밤 하늘빛을 몸에 담았다.'),
  star_smelt: r('빙어', 4, '별빛 빙어', '#fff0a0', '떨어진 별 조각을 삼켰다는 빙어. 꼬리 끝이 반짝인다.'),
  merfish_ripe: r('비늘 물고기', 1, '반짝이는 비늘 물고기', '#8ad8e8', '인어가 떨군 비늘을 몸에 붙이고 다닌다.'),
  merfish_top: r('비늘 물고기', 2, '진주 비늘 물고기', '#f4ecff', '비늘마다 작은 진주가 박혀 있다.'),
  siren_fish: r('비늘 물고기', 3, '세이렌의 물고기', '#b48aff', '귀를 대면 노랫소리가 들린다. 오래 듣지 않는 게 좋다.'),
  mermaid_fish: r('비늘 물고기', 4, '인어 공주의 물고기', '#ff9ad0', '인어 공주가 아끼던 물고기. 돌려보내면 소원을 들어준다는 소문이 있다.'),
  seadrake_ripe: r('바다뱀', 1, '건강한 바다뱀 새끼', '#5ab890', '통발 안에서 몸을 똬리 틀고 자고 있었다.'),
  seadrake_top: r('바다뱀', 2, '푸른 비늘 바다뱀', '#3a8ce8', '비늘이 파도처럼 푸르다. 아직 작아서 귀엽다.'),
  storm_drake: r('바다뱀', 3, '폭풍 바다뱀', '#8a9ad8', '숨을 쉴 때마다 작은 번개가 튄다.'),
  leviathan: r('바다뱀', 4, '리바이어던 새끼', '#2c5ab8', '언젠가 바다를 가를 거대한 짐승의 새끼. 지금은 손바닥만 하다.'),
} satisfies Record<string, RareInfo>
export type FishRareId = keyof typeof FISH_RARES

/* ---------- 양식: 연못 그물 ---------- */
// 연못에 그물을 치고 치어를 풀어 두면, 묵혀 둘수록 물고기가 빨리 늘어나다 상한에서 멈춘다.
// 걷을 때는 그날 기력을 전부 쓴다 (기력이 가득일 때만 걷을 수 있다).

export const FISHERY_LEVEL = 20
export const FISHERY_PRICE = 2000

export type FryId = 'carp' | 'trout' | 'salmon' | 'smelt' | 'magic'
/** 치어: 풀면 그 물고기가 자란다. 마법 치어는 비늘 물고기 · 바다뱀 새끼가 섞여 자란다. */
export const FRY: Record<FryId, { name: string; price: Price; fish: FishId | null }> = {
  carp: { name: '붕어 치어', price: { gold: 40 }, fish: 'carp' },
  trout: { name: '송어 치어', price: { gold: 60 }, fish: 'trout' },
  salmon: { name: '연어 치어', price: { gold: 80 }, fish: 'salmon' },
  smelt: { name: '빙어 치어', price: { gold: 30 }, fish: 'smelt' },
  magic: { name: '마법 치어', price: { diamonds: 3 }, fish: null },
}
export const FRY_IDS = Object.keys(FRY) as FryId[]

/** 처음 푼 치어 수, 하룻밤마다 불어나는 배수, 그물에 들 수 있는 최대 수. 제철 물고기는 더 잘 불어난다. */
export const POND_START = 4
export const POND_GROW = 1.35
export const POND_CAP = 60
export const SEASON_GROW = 1.2

/** days: 치어를 푼 뒤 지난 밤. extra: 수달 도깨비가 더 늘려 준 수. */
export type Pond = { fry: FryId; days: number; extra: number }
const inSeasonFry = (fry: FryId, season: string) => FRY[fry].fish !== null && FISH[FRY[fry].fish!].season === season
/** 지금 그물에 든 물고기 수. */
export const pondCount = (p: Pond, season: string) => Math.min(POND_CAP, Math.round(POND_START * POND_GROW ** p.days * (inSeasonFry(p.fry, season) ? SEASON_GROW : 1)) + p.extra)
export const pondFull = (p: Pond, season: string) => pondCount(p, season) >= POND_CAP

/** 걷은 물고기 한 마리의 종류. 마법 치어면 판타지 물고기, 안개 낀 날은 가끔 판타지 물고기가 섞인다. */
export function pondFish(p: Pond, rnd: () => number = Math.random, magicBonus = 0): FishId {
  const plain = FRY[p.fry].fish
  if (!plain || rnd() < magicBonus) return MAGIC[Math.floor(rnd() * MAGIC.length)]
  return plain
}

/** traps · bait · lastBait: 옛 통발 저장 (쓰지 않음). */
export type FisheryState = { open: boolean; pond?: Pond | null; traps?: unknown[]; bait?: Record<string, number>; lastBait?: unknown[] }
export const emptyFishery = (): FisheryState => ({ open: false, pond: null })

/* ---------- 낚싯대 ---------- */

/** 한 번 던질 때 드는 기력. */
export const ROD_COST = 4
/** 찌가 가라앉기까지 기다리는 시간 (ms). */
export const ROD_WAIT: [number, number] = [1000, 4000]
/** 찌가 가라앉은 뒤 당길 수 있는 시간 (ms): 좋은 등급일수록 짧다 (손맛). */
export const rodWindow = (rank: number) => Math.max(380, 760 - rank * 55)

/** 낚싯대에 무는 물고기: 제철 물고기가 가장 잘 물고, 가끔 다른 철 물고기, 아주 가끔 판타지 물고기 (안개 낀 날 더). */
export function rodFish(season: string, rnd: () => number = Math.random, magicBonus = 0): FishId {
  if (rnd() < 0.04 + magicBonus) return MAGIC[Math.floor(rnd() * MAGIC.length)]
  const plain = FISH_IDS.filter((f) => !FISH[f].magic)
  const ripe = plain.find((f) => FISH[f].season === season)
  if (ripe && rnd() < 0.6) return ripe
  const rest = plain.filter((f) => f !== ripe)
  return rest[Math.floor(rnd() * rest.length)]
}
/** 걸린 뒤 줄다리기: 끌어올리는 데 필요한 연타 수와 버틸 시간 (ms). 좋은 등급일수록 힘이 세다. */
export const fightTaps = (rank: number) => 4 + Math.min(10, rank)
export const fightMs = (rank: number) => 2600 + Math.min(10, rank) * 180
