// 광장 경매장: 좋은 작물을 맡기면 밤마다 값이 오르고, 사흘째 밤이 지나면 마지막 값에 팔린다.

import { sellPrice, type Grade, type ProduceId } from './data'

/** 한꺼번에 맡길 수 있는 개수. */
export const AUCTION_SLOTS = 3
/** 맡긴 뒤 팔릴 때까지 지나는 밤. */
export const AUCTION_NIGHTS = 3
/** 첫 값 = 시세의 70%. 끝까지 두면 평균 1.4배쯤 되지만, 아무도 안 나서면 손해를 본다. */
const START_MUL = 0.7

export type Lot = { id: number; crop: ProduceId; grade: Exclude<Grade, 0>; nights: number; bid: number; bidder: string }

const BIDDERS = ['수염 난 수집가', '왕궁 요리사', '보석 상인', '모자 쓴 신사', '이웃 마을 촌장', '비밀스러운 마법사', '꽃집 할머니', '떠돌이 음유시인']

export const startBid = (crop: ProduceId, grade: Grade) => Math.max(1, Math.round(sellPrice(crop, grade) * START_MUL))

/** 하룻밤: 25% 는 조용하고, 65% 는 누가 조금 더 부르고, 10% 는 경쟁이 붙어 훌쩍 뛴다. */
export function nightBid(lot: Lot): Lot {
  const nights = lot.nights + 1
  const r = Math.random()
  if (r < 0.25) return { ...lot, nights }
  const mul = r < 0.9 ? 1.1 + Math.random() * 0.35 : 1.6 + Math.random() * 0.4
  const others = BIDDERS.filter((b) => b !== lot.bidder)
  return { ...lot, nights, bid: Math.max(lot.bid + 1, Math.round(lot.bid * mul)), bidder: others[Math.floor(Math.random() * others.length)] }
}
