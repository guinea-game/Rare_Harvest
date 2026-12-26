// 보상형 광고 자리: 실제 날짜로 하루 몇 번까지 (잠을 반복해 하루를 넘겨도 늘지 않는다).

export type AdPlace = 'stamina' | 'gems' | 'attend'
export const AD_PLACES: Record<AdPlace, { cap: number; label: string }> = {
  stamina: { cap: 2, label: '기력 +50' },
  gems: { cap: 3, label: '다이아 2개' },
  attend: { cap: 1, label: '출석 보상 한 번 더' },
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
