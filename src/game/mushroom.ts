// 버섯섬: 높은 레벨용 재배. 광산섬에서 다리를 놓고, 동굴 입구를 막은 돌무더기를 곡괭이로 50번 쳐서 연다.
// 어려운 점 두 가지:
//  1. 습도 · 온도: 섬 하나의 공기를 모든 통나무가 같이 쓴다. 밤마다 마르고 계절 온도로 끌려가니 분무 · 환기 · 난로로 맞춘다.
//     버섯마다 좋아하는 범위가 달라서 여러 종을 같이 키우면 맞추기 어렵다. 밤에 범위를 벗어나 있으면 품질이 떨어지고, 0 이 되면 썩는다.
//  2. 수확 때: 다 자란 날 거두면 그대로, 하루 늦으면 갓이 퍼져 품질 한 단계 아래, 이틀 늦으면 썩는다.

export type MushId = 'oyster' | 'shiitake' | 'reishi' | 'matsutake' | 'truffle'
export const MUSH_IDS: MushId[] = ['oyster', 'shiitake', 'reishi', 'matsutake', 'truffle']

export const MUSH_LEVEL = 35
export const MUSH_PRICE = 6000
/** 동굴 입구 돌무더기를 이만큼 쳐야 열린다. */
export const BOULDER_HP = 50
export const BOULDER_COST = 1
export const PLANT_COST = 2
export const HARVEST_COST = 2
export const CLIMATE_COST = 4
export const BED_MAX = 8
/** 통나무 칸 값 (처음 4칸은 그냥). */
export const BED_PRICE = [0, 0, 0, 0, 4000, 6000, 9000, 13000]

export type MushDef = { name: string; level: number; days: number; hum: [number, number]; temp: [number, number]; seed: number; price: number; note: string }
export const MUSHES: Record<MushId, MushDef> = {
  oyster: { name: '느타리', level: 35, days: 3, hum: [60, 85], temp: [12, 22], seed: 20, price: 12, note: '빨리 자라고 까다롭지 않다.' },
  shiitake: { name: '표고', level: 35, days: 4, hum: [55, 80], temp: [10, 20], seed: 35, price: 20, note: '서늘한 걸 좋아한다.' },
  reishi: { name: '영지', level: 40, days: 6, hum: [70, 92], temp: [22, 30], seed: 70, price: 40, note: '덥고 아주 축축해야 한다.' },
  matsutake: { name: '송이', level: 45, days: 7, hum: [65, 85], temp: [14, 20], seed: 120, price: 70, note: '온도 폭이 좁다.' },
  truffle: { name: '트러플', level: 50, days: 9, hum: [50, 70], temp: [6, 14], seed: 200, price: 110, note: '춥고 덜 축축해야 한다. 오래 걸린다.' },
}
/** 품질 (1~3) 마다 값 배율과 이름. */
export const QUALITY = [
  { mul: 0, name: '' },
  { mul: 1, name: '보통' },
  { mul: 1.3, name: '상품' },
  { mul: 1.8, name: '특상품' },
] as const
/** 한 통나무에서 거두는 개수: 2, 특상품이면 3. */
export const yieldOf = (q: number) => (q >= 3 ? 3 : 2)

export type Bed = { kind: MushId; growth: number; q: number; /** 다 자란 뒤 지난 밤 수. */ over: number; rot: boolean }
export type MushState = {
  open: boolean
  hits: number
  beds: (Bed | null)[]
  bedCount: number
  hum: number
  temp: number
  /** 창고: 종류마다 [보통, 상품, 특상품] 개수. */
  stock: Record<MushId, [number, number, number]>
}
export const emptyMush = (): MushState => ({
  open: false,
  hits: 0,
  beds: Array(BED_MAX).fill(null),
  bedCount: 4,
  hum: 65,
  temp: 15,
  stock: { oyster: [0, 0, 0], shiitake: [0, 0, 0], reishi: [0, 0, 0], matsutake: [0, 0, 0], truffle: [0, 0, 0] },
})
export const cleared = (m: MushState) => m.hits >= BOULDER_HP

/** 계절 (0 봄 ~ 3 겨울) 마다 섬 공기가 끌려가는 온도. */
const SEASON_TEMP = [16, 26, 15, 6]

export const inRange = (v: number, [lo, hi]: [number, number]) => v >= lo && v <= hi
/** 범위에서 얼마나 벗어났나: 0 이면 딱 맞음. */
const miss = (v: number, [lo, hi]: [number, number]) => (v < lo ? lo - v : v > hi ? v - hi : 0)
/** 지금 공기가 이 버섯에 맞나: ok · off (조금 벗어남) · bad (많이 벗어남). */
export const fit = (kind: MushId, hum: number, temp: number): 'ok' | 'off' | 'bad' => {
  const d = MUSHES[kind]
  const h = miss(hum, d.hum)
  const t = miss(temp, d.temp)
  if (!h && !t) return 'ok'
  return h > 12 || t > 5 ? 'bad' : 'off'
}
export const ready = (b: Bed) => !b.rot && b.growth >= MUSHES[b.kind].days

/** 밤사이: 통나무마다 오늘 공기로 품질을 따지고 하루 자란다. 그 뒤 공기가 마르고 계절 온도로 끌려간다. */
export const nightMush = (m: MushState, season: number, rain: boolean, rnd: () => number = Math.random): MushState => {
  const beds = m.beds.map((b) => {
    if (!b || b.rot) return b
    const f = fit(b.kind, m.hum, m.temp)
    const q = b.q - (f === 'bad' ? 2 : f === 'off' ? 1 : 0)
    if (q <= 0) return { ...b, q: 0, rot: true }
    if (b.growth < MUSHES[b.kind].days) return { ...b, q, growth: b.growth + 1 }
    const over = b.over + 1
    return over >= 2 ? { ...b, q, over, rot: true } : { ...b, q, over }
  })
  const hum = Math.round(Math.max(20, Math.min(100, m.hum - 10 - rnd() * 8 + (rain ? 14 : 0))))
  const base = SEASON_TEMP[season] ?? 15
  const temp = Math.round(Math.max(0, Math.min(36, m.temp + (base - m.temp) * 0.5 + (rnd() - 0.5) * 6)))
  return { ...m, beds, hum, temp }
}

/** 공기 바꾸기: 분무 (습도 +12) · 환기 (습도 -10, 온도 -3) · 난로 (온도 +4, 습도 -4). */
export type Climate = 'mist' | 'vent' | 'heat'
export const CLIMATE: Record<Climate, { label: string; hum: number; temp: number }> = {
  mist: { label: '분무', hum: 12, temp: 0 },
  vent: { label: '환기', hum: -10, temp: -3 },
  heat: { label: '난로', hum: -4, temp: 4 },
}
export const applyClimate = (m: MushState, c: Climate): MushState => ({
  ...m,
  hum: Math.max(0, Math.min(100, m.hum + CLIMATE[c].hum)),
  temp: Math.max(0, Math.min(40, m.temp + CLIMATE[c].temp)),
})
export const mushValue = (kind: MushId, q: number) => Math.round(MUSHES[kind].price * QUALITY[q].mul)
