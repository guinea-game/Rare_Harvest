// 날씨: 맑음 · 비 말고 가끔 오는 특별한 날씨. 저마다 농사에 득실이 있다.

/** 비가 오면 폭풍일 수 있고, 맑으면 무지개 · 폭염 · 안개일 수 있다. */
export type Special = 'storm' | 'rainbow' | 'heat' | 'fog'
export const SPECIALS: Special[] = ['storm', 'rainbow', 'heat', 'fog']

export const RAIN_CHANCE = 0.25
/** 비 오는 날 중 폭풍 (겨울 빼고). */
export const STORM_CHANCE = 0.3
/** 비 온 다음 날 맑으면 무지개 (겨울 빼고). */
export const RAINBOW_CHANCE = 0.35
/** 여름 맑은 날 중 폭염. */
export const HEAT_CHANCE = 0.25
export const FOG_CHANCE = 0.12

/** 폭풍이 쓰러뜨리는 다 자란 작물 수. 울타리 장식이 있으면 하나만. */
export const STORM_BENDS = 2
/** 무지개 뜬 날 좋은 등급이 나올 확률 배수. */
export const RAINBOW_BOOST = 1.5
/** 안개 낀 날 그물을 걷으면 판타지 물고기가 섞일 확률. */
export const FOG_MAGIC = 0.15

export const WEATHER_INFO: Record<Special, { name: string; note: string; color: string }> = {
  storm: { name: '폭풍', note: '폭풍이 몰아쳤어요! 쓰러진 작물은 일반 등급만 나와요.', color: '#4a5a8a' },
  rainbow: { name: '무지개', note: '무지개가 떴어요! 오늘 수확은 좋은 등급이 더 잘 나와요.', color: '#c8508a' },
  heat: { name: '폭염', note: '폭염이에요! 물을 두 번 줘야 하지만, 그만큼 쑥쑥 자라요.', color: '#e0702a' },
  fog: { name: '안개', note: '안개가 꼈어요. 오늘 그물을 걷으면 판타지 물고기가 섞이기 쉬워요.', color: '#6a7a8a' },
}

/** 내일 날씨. season: 내일의 계절, rainToday: 오늘 비가 왔는지. */
export function rollWeather(season: string, rainToday: boolean, rnd: () => number = Math.random): { rain: boolean; special: Special | null } {
  if (rnd() < RAIN_CHANCE) return { rain: true, special: season !== '겨울' && rnd() < STORM_CHANCE ? 'storm' : null }
  if (rainToday && season !== '겨울' && rnd() < RAINBOW_CHANCE) return { rain: false, special: 'rainbow' }
  if (season === '여름' && rnd() < HEAT_CHANCE) return { rain: false, special: 'heat' }
  if (rnd() < FOG_CHANCE) return { rain: false, special: 'fog' }
  return { rain: false, special: null }
}
