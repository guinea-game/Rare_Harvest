// 광장: 하루 한 번 동전을 던지는 소원 분수.

export const WISH_COST = 10
export type Wish = { kind: 'none' } | { kind: 'gold'; n: number } | { kind: 'stamina'; n: number } | { kind: 'diamond' }

/** 동전을 던진 결과. 절반 가까이는 아무 일도 없다. */
export function rollWish(rnd: () => number = Math.random): Wish {
  const r = rnd()
  if (r < 0.4) return { kind: 'none' }
  if (r < 0.7) return { kind: 'gold', n: 30 }
  if (r < 0.85) return { kind: 'stamina', n: 30 }
  if (r < 0.95) return { kind: 'gold', n: 100 }
  return { kind: 'diamond' }
}
