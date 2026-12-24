// 광장 경매장: 진열대 셋에 창고의 좋은 작물을 올리고 시작하면, 한 작물씩 손님들이 팻말을 빠르게 들어 값을 부른다.
// 시세와 비교해 마음에 드는 팻말을 누르면 그 값에 팔린다. 한 작물에 부르기는 세 번까지 (끝까지 안 고르면 유찰, 작물은 창고에 그대로).

import type { Grade, ProduceId } from './data'

/** 진열대 수: 한 번에 올려 두고 차례로 경매하는 작물 수. */
export const PEDESTALS = 3
/** 한 작물에 값을 부르게 할 수 있는 횟수. */
export const ROUNDS = 3
/** 한 번 부를 때 들리는 팻말 수. */
export const BIDS_PER_ROUND = 7
/** 팻말 하나가 들려 있는 시간 (ms). 이 사이에 눌러야 그 값에 팔린다. */
export const BID_MS = 1300
/** 손님 자리 수. */
export const SEATS = 4

export type Bid = { seat: number; price: number }

/**
 * 한 번 부를 때 나오는 값들: 경매답게 손님들이 차례로 값을 올려 부른다.
 * 시세의 90% 에서 시작해 (상점보다 많이 싸게 팔리지 않게) 한 번에 4~15% 씩 오르고, 가끔 경쟁이 붙어 20~30% 훌쩍 뛴다 (시세의 1.9배까지).
 * 몇 번 올라갈지는 매번 달라서 (4~BIDS_PER_ROUND 번), 더 기다리다 아무도 안 올리면 그 부르기는 끝난다.
 * 같은 손님이 두 번 연달아 들지 않는다.
 */
export function roundBids(market: number): Bid[] {
  const bids: Bid[] = []
  const n = 4 + Math.floor(Math.random() * (BIDS_PER_ROUND - 3))
  let price = market * 0.9
  for (let i = 0; i < n; i++) {
    if (i > 0) price *= Math.random() < 0.15 ? 1.2 + Math.random() * 0.1 : 1.04 + Math.random() * 0.11
    price = Math.min(price, market * 1.9)
    const prev = bids[i - 1]
    let seat = Math.floor(Math.random() * (SEATS - 1))
    if (prev && seat >= prev.seat) seat++
    bids.push({ seat, price: Math.max(1, Math.round(price), prev ? prev.price + 1 : 1) })
  }
  return bids
}

/** 옛 경매(밤새 맡겨 두기)에 올려 둔 작물. 새 방식에선 쓰지 않고, 남아 있으면 밤에 창고로 돌려준다. */
export type Lot = { id: number; crop: ProduceId; grade: Exclude<Grade, 0>; nights: number; bid: number; bidder: string }
