// 보상형 광고 자리. 다이아를 주는 광고만 실제 날짜로 하루 몇 번까지 (테마 판매를 지키려고), 나머지는 무제한.
// 출석 한 번 더는 7일째 다이아가 있어 하루 한 번.

export type AdPlace = 'stamina' | 'gems' | 'attend' | 'harvest' | 'gift'
export const AD_PLACES: Record<AdPlace, { cap: number; label: string }> = {
  stamina: { cap: Infinity, label: '기력 +50' },
  gems: { cap: 3, label: '다이아 2개' },
  attend: { cap: 1, label: '출석 보상 한 번 더' },
  harvest: { cap: Infinity, label: '한 개 더' },
  gift: { cap: Infinity, label: '선물 상자 열기' },
}
export const AD_STAMINA = 50
export const AD_GEMS = 2

/** date: 그날 (YYYY-MM-DD), seen: 자리마다 본 횟수. */
export type AdViews = { date: string | null; seen: Partial<Record<AdPlace, number>> }
export const emptyAdViews = (): AdViews => ({ date: null, seen: {} })
export const adsLeft = (v: AdViews, place: AdPlace, today: string) => AD_PLACES[place].cap - (v.date === today ? (v.seen[place] ?? 0) : 0)
export const countAd = (v: AdViews, place: AdPlace, today: string): AdViews => {
  const seen = v.date === today ? v.seen : {}
  return { date: today, seen: { ...seen, [place]: (seen[place] ?? 0) + 1 } }
}

/** 아침 선물 상자 (하루가 넘어가면 하나): 골드 · 기력 · 다이아 중 하나. */
export type Gift = { kind: 'gold'; n: number } | { kind: 'stamina'; n: number } | { kind: 'gems'; n: number }
export function rollGift(level: number, r = Math.random()): Gift {
  if (r < 0.1) return { kind: 'gems', n: 1 }
  if (r < 0.35) return { kind: 'stamina', n: 40 }
  return { kind: 'gold', n: Math.round((150 + level * 12) * (0.8 + Math.random() * 0.8) / 10) * 10 }
}
