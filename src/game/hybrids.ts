// 작물 교배: 다 자란 작물 바로 옆(위아래 · 양옆)에 다른 작물 씨앗을 심으면, 그 밤 가끔 교배 싹이 튼다.
// 짝이 맞는 두 작물만 교배된다. 교배 싹은 심은 작물처럼 자라고, 거두면 교배종이 하나 나온다.
// 교배종은 비싸게 팔리고, 광장 사람들이 무척 좋아하는 선물이며, 왕국 이야기의 부탁에도 쓰인다.

import type { CropId } from './data'

export type HybridId =
  | 'carrot_potato'
  | 'corn_wheat'
  | 'berry_turnip'
  | 'melon_pumpkin'
  | 'violet_tomato'
  | 'honey_potato'
  | 'grape_berry'
  | 'sun_pumpkin'
  | 'rainbow_radish'
  | 'marble_melon'
  | 'tomaberry'
  | 'night_eggplant'

type Hybrid = { name: string; pair: [CropId, CropId]; price: number; color: string; desc: string; hint: string }

export const HYBRIDS: Record<HybridId, Hybrid> = {
  carrot_potato: { name: '당근감자', pair: ['potato', 'carrot'], price: 60, color: '#f0a050', desc: '겉은 감자, 속은 주황빛. 삶으면 달큰한 당근 향이 난다.', hint: '땅속에서 자라는 두 친구' },
  corn_wheat: { name: '옥밀', pair: ['wheat', 'corn'], price: 70, color: '#f0d050', desc: '이삭마다 작은 옥수수알이 알알이 박혔다. 빵이 고소해진다.', hint: '노란 곡식 둘' },
  berry_turnip: { name: '딸기순무', pair: ['turnip', 'strawberry'], price: 80, color: '#f08aa8', desc: '분홍빛 순무. 아삭한데 딸기처럼 새콤달콤하다.', hint: '하얀 뿌리와 빨간 열매' },
  melon_pumpkin: { name: '수박호박', pair: ['pumpkin', 'watermelon'], price: 160, color: '#5aa84a', desc: '줄무늬 호박. 속은 빨갛고 시원하다. 여름 축제의 인기 상품.', hint: '덩굴에 열리는 커다란 둘' },
  violet_tomato: { name: '보라토마토', pair: ['tomato', 'eggplant'], price: 110, color: '#8a4ac8', desc: '가지처럼 보랏빛으로 익는 토마토. 구우면 더 진해진다.', hint: '같은 집안의 빨강과 보라' },
  honey_potato: { name: '꿀감자', pair: ['potato', 'sweetpotato'], price: 90, color: '#d88a3a', desc: '감자처럼 포슬포슬, 고구마처럼 달다. 아이들이 제일 좋아한다.', hint: '이름이 닮은 두 뿌리' },
  grape_berry: { name: '포도딸기', pair: ['strawberry', 'grape'], price: 150, color: '#a04ac0', desc: '딸기 모양으로 송이송이 열린다. 잼으로 만들면 보석 같다.', hint: '빨간 열매와 보라 송이' },
  sun_pumpkin: { name: '해님호박', pair: ['corn', 'pumpkin'], price: 130, color: '#ffb030', desc: '햇빛을 한껏 먹고 금빛으로 빛난다. 가을 들판의 자랑.', hint: '가을을 닮은 노랑과 주황' },
  rainbow_radish: { name: '무지개무', pair: ['turnip', 'carrot'], price: 100, color: '#e86ab0', desc: '자를 때마다 다른 색 무늬가 나온다. 마법사들이 신기해한다.', hint: '하얀 뿌리와 주황 뿌리' },
  marble_melon: { name: '구슬수박', pair: ['watermelon', 'grape'], price: 220, color: '#6a8ae0', desc: '포도알만 한 작은 수박이 송이로 열린다. 한입에 쏙.', hint: '가장 큰 열매와 가장 작은 송이' },
  tomaberry: { name: '토마베리', pair: ['tomato', 'strawberry'], price: 120, color: '#e8503c', desc: '토마토만큼 크고 딸기만큼 달다. 샐러드에도 디저트에도.', hint: '빨간 열매 둘' },
  night_eggplant: { name: '밤하늘가지', pair: ['eggplant', 'grape'], price: 240, color: '#3a3a8a', desc: '껍질에 작은 별무늬가 반짝인다. 밤에만 보인다는 소문.', hint: '짙은 보라 둘' },
}
export const HYBRID_IDS = Object.keys(HYBRIDS) as HybridId[]

/** 교배가 처음 알려지는 레벨 (도감 버튼이 생긴다). */
export const HYBRID_LEVEL = 5
/** 짝이 맞을 때 교배 싹이 틀 확률. */
export const HYBRID_CHANCE = 0.35

/** 두 작물의 교배종 (짝이 아니면 null). */
export function hybridOf(a: CropId, b: CropId): HybridId | null {
  if (a === b) return null
  return HYBRID_IDS.find((h) => HYBRIDS[h].pair.includes(a) && HYBRIDS[h].pair.includes(b)) ?? null
}

/** 밭에서 i 번 칸의 위아래 · 양옆 칸 번호. */
export const neighbors = (i: number, cols: number, rows: number) => {
  const r = Math.floor(i / cols)
  const c = i % cols
  return [
    r > 0 ? i - cols : -1,
    r < rows - 1 ? i + cols : -1,
    c > 0 ? i - 1 : -1,
    c < cols - 1 ? i + 1 : -1,
  ].filter((n) => n >= 0)
}
