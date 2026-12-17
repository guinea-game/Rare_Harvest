// Ported verbatim from the Figma Make web prototype (code/src/App.tsx).

export type CropId = 'potato' | 'wheat' | 'turnip'
export type Tool = 'hoe' | 'water' | 'sickle' | CropId
export type RareId = 'moon_potato' | 'star_wheat' | 'dragon_turnip' | 'mana_mushroom'

export type Plot = {
  tilled: boolean
  crop: CropId | null
  growth: number
  watered: boolean
  harvested?: boolean
}

export type LogEntry = { id: number; day: number; who: string; text: string; kind: 'rumor' | 'rare' | 'system' }

export const CROPS: Record<CropId, { name: string; days: number; color: string; price: number; rare: RareId }> = {
  potato: { name: '감자', days: 3, color: '#c79a5e', price: 8, rare: 'moon_potato' },
  wheat: { name: '밀', days: 4, color: '#e6bf4f', price: 6, rare: 'star_wheat' },
  turnip: { name: '순무', days: 2, color: '#efe6f2', price: 5, rare: 'dragon_turnip' },
}

export const RARES: Record<RareId, { name: string; color: string; desc: string; from: string }> = {
  moon_potato: {
    name: '월광 감자',
    color: '#a9bcff',
    desc: '달빛을 머금어 밤이면 은은히 빛난다. 마법사들이 마나 회복용으로 탐낸다.',
    from: '감자 수확',
  },
  star_wheat: {
    name: '별빛 황금밀',
    color: '#ffd84a',
    desc: '이 밀로 구운 빵을 먹은 용사는 사흘 밤낮을 지치지 않았다고 한다.',
    from: '밀 수확',
  },
  dragon_turnip: {
    name: '용숨결 순무',
    color: '#ff6a3d',
    desc: '한 입 베어 물면 입에서 불꽃이 인다. 화염 저항 물약의 핵심 재료.',
    from: '순무 수확',
  },
  mana_mushroom: {
    name: '마나 송이',
    color: '#7ee8d0',
    desc: '오래 묵은 흙 속에서만 자란다. 힐러들의 치유 주문을 두 배로 증폭시킨다.',
    from: '땅 갈기 중 우연히',
  },
}

export const TIERS = [
  { min: 0, title: '무명의 농부', note: '아무도 당신을 모른다.' },
  { min: 30, title: '마을의 괴짜 농부', note: '주점에서 가끔 이름이 오르내린다.' },
  { min: 90, title: '소문난 농사꾼', note: '모험가들이 일부러 밭을 구경하러 온다.' },
  { min: 200, title: '왕국 공인 명농', note: '왕실 식탁에 당신의 작물이 오른다.' },
  { min: 400, title: '전설의 경작자', note: '음유시인이 당신의 노래를 부른다.' },
]

export const RUMORS: { who: string; text: string }[][] = [
  [
    { who: '용사 아렌', text: '농부? 그것도 전직 가능한 직업이었어?' },
    { who: '마법사 셀린', text: '마나도 없이 흙만 만지다니, 참 한가하네.' },
    { who: '길드 접수원', text: '농부님은... 의뢰 게시판 맨 아래쪽을 보세요.' },
    { who: '주점 주인', text: '그 언덕 밭 말이야? 잡초 밭인 줄 알았지.' },
  ],
  [
    { who: '힐러 미라', text: '어제 먹은 감자 수프, 그 농부네 감자래요.' },
    { who: '주점 주인', text: '요즘 언덕 농부 작물 찾는 손님이 늘었어.' },
    { who: '용사 아렌', text: '...뭐, 맛은 인정한다.' },
  ],
  [
    { who: '마법사 셀린', text: '그 농부의 밭에선 대체 무슨 일이 벌어지는 거지?' },
    { who: '길드 접수원', text: '농부님 앞으로 온 납품 의뢰가 쌓이고 있어요!' },
    { who: '견습 모험가', text: '저, 저도 농부로 전직할 수 있을까요?' },
  ],
  [
    { who: '왕실 사자', text: '폐하께서 수확제 만찬의 식재료를 직접 지목하셨소.' },
    { who: '용사 아렌', text: '마왕 토벌 원정 식량, 당신 밭 것으로 부탁하지.' },
  ],
  [
    { who: '음유시인', text: '♪ 검도 지팡이도 없이, 괭이 하나로 왕국을 먹여 살린 이 ♪' },
    { who: '대현자', text: '세계수의 씨앗을 맡길 자는 그대뿐이다.' },
  ],
]

export const TOOLS: { id: Tool; label: string; cost: number; key: string }[] = [
  { id: 'hoe', label: '괭이', cost: 4, key: '1' },
  { id: 'potato', label: '감자 씨앗', cost: 2, key: '2' },
  { id: 'wheat', label: '밀 씨앗', cost: 2, key: '3' },
  { id: 'turnip', label: '순무 씨앗', cost: 2, key: '4' },
  { id: 'water', label: '물뿌리개', cost: 2, key: '5' },
  { id: 'sickle', label: '낫', cost: 3, key: '6' },
]

export const MAX_STAMINA = 100
export const SEASONS = ['봄', '여름', '가을', '겨울']

export const empty = (): Plot => ({ tilled: false, crop: null, growth: 0, watered: false })

export function initialPlots(): Plot[] {
  return Array.from({ length: 15 }, empty)
}

export function tierIndex(fame: number) {
  let idx = 0
  TIERS.forEach((t, i) => fame >= t.min && (idx = i))
  return idx
}

export type SpriteName = Tool | RareId | 'grass' | 'seeds' | 'sprout' | 'farmer' | 'bag' | 'book' | 'scroll' | 'paper'
