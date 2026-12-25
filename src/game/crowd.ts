// 명성이 오를수록 섬에 사람이 늘어난다. 처음엔 광장 넷만 있고, 명성이 기준을 넘을 때마다 하나둘 온다.
// 떠돌이 상인 · 성문 근위병 · 시장 일꾼 · 마을 동료처럼 하는 일이 있는 사람은 여기서 막지 않는다.

import type { PersonId } from './friends'

/** 이 명성부터 섬에 나온다 (없으면 처음부터). 300 이상은 훈장 단계와 같다. */
export const MEET_AT: Partial<Record<PersonId, number>> = {
  smith: 15,
  fisher: 25,
  bard: 40,
  miner: 60,
  mage: 80,
  knight: 110,
  foreman: 140,
  prince: 170,
  king: 200,
  queen: 230,
  marta: 300,
  shepherd: 300,
  otto: 1000,
  mira: 1000,
  luca: 1000,
  lily: 2500,
  elsa: 2500,
  kong: 6000,
  hanna: 6000,
  ben: 6000,
  pipi: 15000,
  ahmad: 15000,
}
export const met = (id: PersonId, fame: number) => fame >= (MEET_AT[id] ?? 0)
/** 이 명성부터 농장에 놀러 오는 친구가 둘. */
export const TWO_VISITORS_AT = 2500

/** 사는 곳 (새로 왔다는 일지에 쓴다). */
const HOME: Partial<Record<PersonId, string>> = {
  smith: '광장', bard: '광장', mage: '광장', knight: '광장', fisher: '어장', miner: '광산', foreman: '광산', kong: '광산',
  prince: '성섬', king: '성섬', queen: '성섬', elsa: '성섬', ahmad: '성섬', marta: '과수원', shepherd: '목장', otto: '풍차섬',
  mira: '어장', luca: '광장', lily: '광장', pipi: '광장', hanna: '시장섬', ben: '시장섬',
}
export const homeOf = (id: PersonId) => HOME[id] ?? '섬'

/** 명성이 before 에서 after 로 오르며 새로 온 사람들. */
export const newlyMet = (before: number, after: number) =>
  (Object.keys(MEET_AT) as PersonId[]).filter((id) => before < MEET_AT[id]! && MEET_AT[id]! <= after)
