// 농장 투자: 지금까지 쓴 골드 (씨앗 · 도구 · 다리 · 상점 · 개간 · 비료 …) 가 쌓일수록 투자 등급이 오르고,
// 등급마다 희귀 이상이 나올 확률이 영구히 오른다. 모든 희귀 배율 (제철 · 행운 작물 · 희귀 기운 · 투자 · 비료) 을 합쳐도 BOOST_CAP 배까지만.

/** 등급마다 필요한 누적 사용 골드와 희귀 이상 확률 증가. */
export const INVEST_TIERS = [
  { gold: 10_000, bonus: 0.05 },
  { gold: 50_000, bonus: 0.1 },
  { gold: 200_000, bonus: 0.18 },
  { gold: 500_000, bonus: 0.27 },
  { gold: 1_000_000, bonus: 0.35 },
] as const
/** 희귀 배율을 다 곱해도 이 배까지. */
export const BOOST_CAP = 5

/** 누적 사용 골드 → 투자 등급 (0 ~ 5). */
export const investTier = (spent: number) => INVEST_TIERS.filter((t) => spent >= t.gold).length
/** 그 등급의 희귀 배율 (1 + 증가). */
export const investMul = (spent: number) => {
  const t = investTier(spent)
  return 1 + (t ? INVEST_TIERS[t - 1].bonus : 0)
}
/** 다음 등급까지: 필요한 골드, 지금 단계 안에서의 진행 (0~1). 최고 등급이면 null. */
export function investNext(spent: number) {
  const t = investTier(spent)
  if (t >= INVEST_TIERS.length) return null
  const from = t ? INVEST_TIERS[t - 1].gold : 0
  const to = INVEST_TIERS[t].gold
  return { left: to - spent, progress: (spent - from) / (to - from), bonus: INVEST_TIERS[t].bonus }
}
