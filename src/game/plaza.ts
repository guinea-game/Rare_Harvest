// 광장: 하루 한 번 동전을 던지는 소원 분수.

export const WISH_COST = 10
/** 소원 값: 10G 에서 시작해 10번 빌 때마다 5G 씩 오른다. */
export const wishCost = (count: number) => WISH_COST + 5 * Math.floor(count / 10)
/** 분수 바닥에 동전이 한 단계씩 더 쌓이는 소원 횟수. */
export const COIN_STAGES = [10, 50, 100] as const
/** 지금까지 빈 횟수로 본 동전 단계 (0 = 아직 없음 ~ 3 = 수북). */
export const coinStage = (count: number) => COIN_STAGES.filter((n) => count >= n).length
export type Wish = { kind: 'none' } | { kind: 'gold'; n: number; jackpot?: boolean } | { kind: 'stamina'; n: number } | { kind: 'diamond'; n: number; jackpot?: boolean } | { kind: 'rare' } | { kind: 'bless' }

/** 극악의 확률로 터지는 대박 (확률, 결과). 꽝 몫에서 떼어 온다. 합 약 1.5%. */
export const WISH_JACKPOTS: readonly [number, Wish][] = [
  // 다이아는 처음 정한 확률의 절반 (덜어 낸 몫은 '고급 작물 한 번 더' 로).
  [0.000005, { kind: 'diamond', n: 1000, jackpot: true }], // 20만 분의 1
  [0.00003885, { kind: 'diamond', n: 777, jackpot: true }], // 약 2만 6천 분의 1
  [0.00015, { kind: 'diamond', n: 100, jackpot: true }], // 약 6천 7백 분의 1
  [0.0005, { kind: 'diamond', n: 50, jackpot: true }], // 2천 분의 1
  [0.0005, { kind: 'gold', n: 10000, jackpot: true }], // 2천 분의 1
  [0.003, { kind: 'gold', n: 1500, jackpot: true }], // 약 333 분의 1
  [0.01, { kind: 'gold', n: 500, jackpot: true }], // 백 분의 1
]

/** 다이아 대박 확률을 절반으로 줄이며 덜어 낸 몫 (꽝이 아니라 '고급 작물 한 번 더' 로 간다). */
const RARE_FROM_JACKPOT = 0.000005 + 0.00003885 + 0.00015 + 0.0005

/** 소원 결과의 좋은 정도 (불꽃놀이 날 두 번 굴려 고를 때). */
export const wishRank = (w: Wish) => (w.kind === 'none' ? 0 : 'jackpot' in w && w.jackpot ? 10 + ('n' in w ? Math.log10(w.n) : 0) : w.kind === 'bless' ? 4 : w.kind === 'diamond' ? 3 : w.kind === 'rare' ? 2 : 1)

/** 동전을 던진 결과. 절반쯤은 아무 일도 없고, 아주 드물게 대박이 난다. */
export function rollWish(rnd: () => number = Math.random): Wish {
  let r = rnd()
  for (const [p, w] of WISH_JACKPOTS) {
    if (r < p) return w
    r -= p
  }
  const jack = WISH_JACKPOTS.reduce((a, [p]) => a + p, 0)
  r += jack // 대박 몫을 뺀 나머지는 원래 표 그대로 (꽝이 그만큼 줄어든다)
  // 꽝 52% (대박 몫 제외) · 고급 작물 한 번 더 11% + 다이아 대박에서 덜어 낸 몫 · 내일 심는 작물 희귀~신화 3% · 30G 18% · 기력 10% · 100G 5% · 다이아 1개 1%
  if (r < 0.52 - RARE_FROM_JACKPOT) return { kind: 'none' }
  if (r < 0.63) return { kind: 'rare' }
  if (r < 0.66) return { kind: 'bless' }
  if (r < 0.84) return { kind: 'gold', n: 30 }
  if (r < 0.94) return { kind: 'stamina', n: 30 }
  if (r < 0.99) return { kind: 'gold', n: 100 }
  return { kind: 'diamond', n: 1 }
}
