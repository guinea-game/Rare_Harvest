// 계절 축제: 계절마다 마지막 날(28일) 광장에서 하루 열린다. 그날 아침은 광장에서 눈을 뜬다.
// 봄 꽃 축제 (품평회) · 여름 불꽃놀이 · 가을 수확제 (납품) · 겨울 눈 축제 (선물 교환).

import type { Need } from './castle'
import type { PersonId } from './friends'
import { gradeRank, type Grade } from './data'

export const SEASON_LEN = 28
/** 며칠 전부터 예고하는지. */
export const NOTICE_DAYS = 3

export type FestivalId = 'flower' | 'fireworks' | 'harvest' | 'snow'
export const FESTIVALS: Record<FestivalId, { name: string; season: string; desc: string; notice: string }> = {
  flower: { name: '봄 꽃 축제', season: '봄', desc: '가장 좋은 작물 하나를 출품해 등수를 겨뤄요. 등급이 높을수록 좋은 상을 받아요.', notice: '가장 좋은 작물 · 과일 · 물고기 · 산물을 하나 준비해 두세요.' },
  fireworks: { name: '여름 불꽃놀이', season: '여름', desc: '오늘 소원 분수 첫 동전은 공짜, 대박도 잘 나와요. 시장섬 가게는 축제 손님으로 두 배 팔려요. 밤에는 불꽃놀이!', notice: '분수 소원이 잘 이뤄지는 날이에요. 시장섬 진열대를 채워 두세요.' },
  harvest: { name: '가을 수확제', season: '가을', desc: '마을 바구니에 광장 사람들이 바라는 것을 채워요. 셋 다 채우면 큰 상을 받아요.', notice: '작물 · 과일 · 물고기 · 산물을 넉넉히 모아 두세요.' },
  snow: { name: '겨울 눈 축제', season: '겨울', desc: '오늘 건넨 선물은 마음이 두 배로 쌓여요. 내일 아침 선물 받은 사람들이 답례를 보내요.', notice: '친한 사람들에게 줄 선물을 준비해 두세요.' },
}
const BY_SEASON = ['flower', 'fireworks', 'harvest', 'snow'] as const

export const dayInSeason = (day: number) => ((day - 1) % SEASON_LEN) + 1
const seasonIdx = (day: number) => Math.floor((day - 1) / SEASON_LEN) % 4
/** 이날 열리는 축제 (없으면 null). */
export const festivalOn = (day: number): FestivalId | null => (dayInSeason(day) === SEASON_LEN ? BY_SEASON[seasonIdx(day)] : null)
/** 이 계절 축제와 남은 날. */
export const nextFestival = (day: number) => ({ id: BY_SEASON[seasonIdx(day)], left: SEASON_LEN - dayInSeason(day) })
export const yearOf = (day: number) => Math.floor((day - 1) / (SEASON_LEN * 4)) + 1

/** 품평회 상: 등수와 상금 · 명성. */
export const PRIZES = [
  { place: 1, gold: 1500, fame: 30 },
  { place: 2, gold: 700, fame: 15 },
  { place: 3, gold: 300, fame: 8 },
  { place: 0, gold: 80, fame: 2 },
] as const
/** 등수: 희귀 이상 1등, 최상급 2등, 고급 3등, 일반은 참가상. */
export const placeOf = (g: Grade) => { const r = gradeRank(g); return r >= gradeRank(3) ? 1 : r >= gradeRank(2) ? 2 : r >= gradeRank(1) ? 3 : 0 }
export const prizeOf = (place: number) => PRIZES.find((p) => p.place === place)!

/** 수확제: 바구니 하나 채울 때 사례 배수 (값 × 수 × 이만큼), 셋 다 채우면 덤. */
export const HARVEST_MUL = 3
export const HARVEST_BONUS = { gold: 1000, fame: 20 }
/** 눈 축제: 선물 마음 배수, 트로피를 받는 선물 수. */
export const SNOW_GIFT_MUL = 2
export const SNOW_TROPHY_GIFTS = 3

/** 오늘 축제의 진행. day: 이 축제가 열린 날 (다른 날이면 새로 시작). */
export type FestivalState = {
  day: number
  /** 품평회: 출품한 것과 등수. */
  entry?: { id: string; grade: Grade; place: number }
  /** 수확제: 바구니 셋 (채웠으면 done). */
  baskets?: (Need & { from: PersonId; done?: boolean })[]
  bonus?: boolean
  /** 눈 축제: 오늘 선물한 사람들. */
  gifted?: PersonId[]
}

/** 진열장에 올리는 트로피. place: 1 금 · 2 은 · 3 동. */
export type Trophy = { festival: FestivalId; year: number; place: 1 | 2 | 3 }
export const trophyName = (t: Trophy) => `${t.year}년 ${FESTIVALS[t.festival].name} ${['', '금', '은', '동'][t.place]}상`
