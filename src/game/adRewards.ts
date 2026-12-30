// 보상형 광고 자리. 다이아를 주는 광고만 실제 날짜로 하루 몇 번까지 (테마 판매를 지키려고), 나머지는 무제한.
// 출석 한 번 더는 7일째 다이아가 있어 하루 한 번.

export type AdPlace = 'stamina' | 'gems' | 'attend' | 'harvest' | 'gift' | 'grow' | 'rewish' | 'income' | 'market'
  | 'orchard' | 'ranch' | 'rod' | 'rocks' | 'mill' | 'pal' | 'decree' | 'level' | 'fest' | 'auction' | 'weather' | 'crow'
/** 기력 광고: 보면 오늘부터 AD_BOOST_DAYS 일 동안 하루 기력이 AD_STAMINA 더 찬다 (100을 넘어 쌓인다). */
export const AD_STAMINA = 25
export const AD_BOOST_DAYS = 5
export const AD_PLACES: Record<AdPlace, { cap: number; label: string }> = {
  stamina: { cap: Infinity, label: `${AD_BOOST_DAYS}일 동안 기력 +${AD_STAMINA}` },
  gems: { cap: 3, label: '다이아 2개' },
  attend: { cap: 1, label: '출석 보상 한 번 더' },
  harvest: { cap: Infinity, label: '한 개 더' },
  gift: { cap: Infinity, label: '선물 상자 열기' },
  grow: { cap: Infinity, label: '밭 전체 하루치 키우기' },
  rewish: { cap: Infinity, label: '다시 빌기' },
  income: { cap: Infinity, label: '어제 번 골드 2배' },
  market: { cap: Infinity, label: '어제 시장 매출 2배' },
  orchard: { cap: Infinity, label: '과수원 하루치 키우기' },
  ranch: { cap: Infinity, label: '아기 동물 하루치 키우기' },
  rod: { cap: Infinity, label: '기력 없이 낚싯대 5번 던지기' },
  rocks: { cap: Infinity, label: '바위 새로 채우기' },
  mill: { cap: Infinity, label: '기계 하루치 앞당기기' },
  pal: { cap: Infinity, label: '요리 · 포션 바로 완성' },
  decree: { cap: Infinity, label: '왕실 의뢰 바꾸기' },
  level: { cap: Infinity, label: '레벨 업 선물 받기' },
  fest: { cap: Infinity, label: '축제 상품 한 번 더' },
  auction: { cap: Infinity, label: '낙찰가 50% 더' },
  weather: { cap: Infinity, label: '날씨 맑게 개기' },
  crow: { cap: Infinity, label: '까마귀에게서 되찾기' },
}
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

/** 광고 마일리지: 광고를 이만큼 볼 때마다 장식 하나를 선물. */
export const AD_MILEAGE = 10
