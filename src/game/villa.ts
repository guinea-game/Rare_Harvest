// 별장섬: 다리를 놓아 열고, 잔디밭 칸에 가구를 마음대로 놓아 꾸민다.
// 가구마다 아늑함 점수가 있고, 다 더한 아늑함이 오를수록 혜택 (판매가 · 아침 기력) 이 붙고 손님이 놀러 온다.

import type { PersonId } from './friends'
import type { Price } from './shop'

export const VILLA_LEVEL = 25
export const VILLA_PRICE = 8000

export type FurnId =
  | 'path' | 'fence' | 'flowerbed' | 'bush' | 'tree' | 'basket' | 'chair' | 'table' | 'lamp' | 'parasol' | 'campfire'
  | 'mat' | 'bench' | 'arch' | 'hammock' | 'swing' | 'pond' | 'cabin' | 'statue' | 'fountain' | 'gazebo' | 'tub'
  | 'tent' | 'camp_chair' | 'grill' | 'lights' | 'slide' | 'seesaw' | 'sandbox' | 'pool' | 'beach_chair' | 'surf'
  | 'sunflower' | 'tulips' | 'mushroom' | 'stone_lantern' | 'birdhouse' | 'bonsai' | 'cherry' | 'maple' | 'well'
  | 'snowman' | 'xmas_tree' | 'pumpkin' | 'doghouse' | 'icecream' | 'windmill' | 'balloon'
  // 오두막 실내
  | 'bed' | 'sofa' | 'rug' | 'bookshelf' | 'fireplace' | 'plant' | 'floor_lamp' | 'desk' | 'wardrobe' | 'piano' | 'cat_bed' | 'aquarium'

/** 가구 상점 칸. */
export type FurnCat = 'garden' | 'rest' | 'play' | 'camp' | 'season' | 'special' | 'interior'
export const FURN_CATS: { id: FurnCat; label: string }[] = [
  { id: 'garden', label: '정원' },
  { id: 'rest', label: '쉼터' },
  { id: 'play', label: '놀이' },
  { id: 'camp', label: '캠핑 · 물놀이' },
  { id: 'season', label: '계절' },
  { id: 'special', label: '특별' },
  { id: 'interior', label: '오두막 실내' },
]

/** w · h: 차지하는 칸 (가로 · 세로). big: 48px 그림 (아니면 24px). comfort: 아늑함. */
type Furn = { name: string; w: 1 | 2; h: 1 | 2; price: Price; comfort: number; note: string; cat: FurnCat }
const f = (name: string, w: 1 | 2, h: 1 | 2, price: Price, comfort: number, note: string, cat: FurnCat = 'garden'): Furn => ({ name, w, h, price, comfort, note, cat })
export const FURN: Record<FurnId, Furn> = {
  path: f('돌길', 1, 1, { gold: 100 }, 1, '징검다리처럼 놓인 돌', 'garden'),
  fence: f('나무 울타리', 1, 1, { gold: 150 }, 1, '마당 둘레를 아늑하게', 'garden'),
  flowerbed: f('꽃밭', 1, 1, { gold: 300 }, 3, '알록달록 세 송이', 'garden'),
  bush: f('열매 덤불', 1, 1, { gold: 250 }, 2, '빨간 열매가 조롱조롱', 'garden'),
  tree: f('작은 나무', 1, 1, { gold: 600 }, 5, '그늘 한 뼘', 'garden'),
  basket: f('피크닉 바구니', 1, 1, { gold: 400 }, 3, '샌드위치가 들어 있다', 'rest'),
  chair: f('나무 의자', 1, 1, { gold: 500 }, 4, '등받이가 편하다', 'rest'),
  table: f('동그란 탁자', 1, 1, { gold: 900 }, 6, '찻잔 두 개', 'rest'),
  lamp: f('정원 등불', 1, 1, { gold: 700 }, 5, '밤에도 환하게', 'rest'),
  parasol: f('파라솔', 1, 1, { gold: 1500 }, 10, '햇볕 가리개', 'camp'),
  campfire: f('모닥불', 1, 1, { gold: 1200 }, 9, '마시멜로 굽기 좋다', 'camp'),
  mat: f('피크닉 매트', 2, 1, { gold: 800 }, 6, '체크무늬 돗자리', 'rest'),
  bench: f('벤치', 2, 1, { gold: 1800 }, 12, '둘이 앉기 딱', 'rest'),
  arch: f('장미 아치', 2, 1, { gold: 2500 }, 15, '들어서면 꽃향기', 'garden'),
  hammock: f('해먹', 2, 1, { gold: 3500 }, 22, '낮잠 명당', 'rest'),
  swing: f('그네', 2, 1, { gold: 4000 }, 25, '바람을 가르며', 'play'),
  pond: f('작은 연못', 2, 2, { gold: 3000 }, 20, '연꽃 한 송이', 'garden'),
  cabin: f('별장 오두막', 2, 2, { gold: 12000 }, 50, '나만의 작은 집', 'special'),
  statue: f('황금 동상', 1, 1, { diamonds: 25 }, 30, '반짝이는 농부상', 'special'),
  fountain: f('분수', 2, 2, { diamonds: 40 }, 45, '졸졸 물소리', 'special'),
  gazebo: f('정자', 2, 2, { diamonds: 60 }, 60, '비 오는 날에도', 'special'),
  tub: f('노천탕', 2, 2, { diamonds: 80 }, 80, '김이 모락모락', 'special'),
  tent: f('캠핑 텐트', 2, 2, { gold: 3500 }, 24, '별 보며 하룻밤', 'camp'),
  camp_chair: f('캠핑 의자', 1, 1, { gold: 600 }, 4, '접었다 폈다', 'camp'),
  grill: f('바베큐 그릴', 1, 1, { gold: 1600 }, 11, '지글지글 고기 굽는 냄새', 'camp'),
  lights: f('꼬마전구 줄', 2, 1, { gold: 2200 }, 14, '알록달록 반짝', 'camp'),
  pool: f('수영장', 2, 2, { diamonds: 50 }, 55, '튜브 하나 띄워 두고', 'camp'),
  beach_chair: f('비치 의자', 2, 1, { gold: 1400 }, 10, '누워서 해바라기', 'camp'),
  surf: f('서핑보드', 1, 1, { gold: 900 }, 6, '언젠가 바다로', 'camp'),
  slide: f('미끄럼틀', 2, 1, { gold: 3000 }, 20, '슝~', 'play'),
  seesaw: f('시소', 2, 1, { gold: 2000 }, 14, '오르락내리락', 'play'),
  sandbox: f('모래놀이터', 2, 2, { gold: 2600 }, 18, '모래성 쌓기', 'play'),
  icecream: f('아이스크림 수레', 2, 1, { gold: 4500 }, 28, '딸기맛 하나요', 'play'),
  doghouse: f('강아지 집', 1, 1, { gold: 1500 }, 10, '멍멍이 낮잠 자리', 'play'),
  sunflower: f('해바라기', 1, 1, { gold: 350 }, 3, '해를 따라 고개를', 'garden'),
  tulips: f('튤립 화단', 1, 1, { gold: 400 }, 3, '빨강 · 노랑 · 보라', 'garden'),
  mushroom: f('빨간 버섯', 1, 1, { gold: 300 }, 2, '먹으면 안 돼요', 'garden'),
  stone_lantern: f('석등', 1, 1, { gold: 1100 }, 8, '은은한 불빛', 'garden'),
  birdhouse: f('새집', 1, 1, { gold: 800 }, 6, '파랑새가 산다', 'garden'),
  bonsai: f('분재', 1, 1, { gold: 1300 }, 9, '백 년 된 소나무 (작다)', 'garden'),
  cherry: f('벚꽃나무', 1, 1, { gold: 2400 }, 16, '꽃잎이 흩날린다', 'season'),
  maple: f('단풍나무', 1, 1, { gold: 2400 }, 16, '빨갛게 물든 잎', 'season'),
  well: f('우물', 1, 1, { gold: 2000 }, 12, '시원한 물 한 바가지', 'garden'),
  snowman: f('눈사람', 1, 1, { gold: 700 }, 5, '당근 코', 'season'),
  xmas_tree: f('크리스마스트리', 1, 1, { gold: 3000 }, 20, '반짝반짝 별', 'season'),
  pumpkin: f('호박등', 1, 1, { gold: 600 }, 5, '히죽 웃는다', 'season'),
  windmill: f('풍차 모형', 1, 1, { diamonds: 20 }, 25, '빙글빙글', 'special'),
  balloon: f('열기구', 2, 2, { diamonds: 100 }, 100, '언젠가 하늘 여행', 'special'),
  bed: f('폭신한 침대', 2, 1, { gold: 3000 }, 22, '푹 자면 기운이 난다', 'interior'),
  sofa: f('소파', 2, 1, { gold: 2500 }, 18, '파묻히는 맛', 'interior'),
  rug: f('동그란 러그', 2, 2, { gold: 1200 }, 10, '맨발로 걷기 좋다', 'interior'),
  bookshelf: f('책장', 1, 1, { gold: 1500 }, 10, '농사 책이 가득', 'interior'),
  fireplace: f('벽난로', 2, 1, { gold: 5000 }, 32, '타닥타닥', 'interior'),
  plant: f('화분', 1, 1, { gold: 500 }, 4, '쑥쑥 자란다', 'interior'),
  floor_lamp: f('스탠드', 1, 1, { gold: 800 }, 6, '책 읽기 좋은 불빛', 'interior'),
  desk: f('책상', 1, 1, { gold: 1100 }, 7, '편지 쓰는 자리', 'interior'),
  wardrobe: f('옷장', 1, 1, { gold: 1400 }, 8, '옷이 한가득', 'interior'),
  piano: f('피아노', 2, 1, { diamonds: 30 }, 40, '도레미파솔', 'interior'),
  cat_bed: f('고양이 방석', 1, 1, { gold: 900 }, 8, '고양이가 자고 간다', 'interior'),
  aquarium: f('어항', 1, 1, { gold: 2200 }, 14, '낚은 금붕어를 키운다', 'interior'),
}
export const FURN_IDS = Object.keys(FURN) as FurnId[]
/** 색 바꾸기가 되는 가구: 다른 색 수 (그림 furn_<id>_v1 · _v2). */
export const VARIANTS: Partial<Record<FurnId, number>> = { cabin: 2, tent: 2, parasol: 2, mat: 2, bench: 2 }
export const furnSprite = (id: FurnId, variant = 0) => (variant ? (`furn_${id}_v${variant}` as `furn_${FurnId}`) : (`furn_${id}` as const))
export const isIndoor = (id: FurnId) => FURN[id].cat === 'interior'

/** 잔디밭 칸: 섬 그림 기준 왼쪽 위 (X0, Y0), 한 칸 TILE px, COLS × ROWS. 잔디 타원 밖으로 나가는 칸은 못 쓴다. */
export const GRID = { x0: 96, y0: 72, tile: 24, cols: 12, rows: 6 } as const
const LAWN = { cx: 240, cy: 133, rx: 178, ry: 67 }
/** 칸 넓히기: 단계마다 쓸 수 있는 잔디 타원이 커진다 (값). */
export const EXPAND: { k: number; price: number }[] = [
  { k: 0.8, price: 0 },
  { k: 0.88, price: 3000 },
  { k: 0.96, price: 9000 },
  { k: 1.03, price: 20000 },
]
const inLawn = (x: number, y: number, k: number) => ((x - LAWN.cx) / (LAWN.rx * k)) ** 2 + ((y - LAWN.cy) / (LAWN.ry * k)) ** 2 <= 1
/** 이 칸을 쓸 수 있는지 (네 귀퉁이가 모두 지금 넓이의 잔디밭 안). */
export const cellOk = (c: number, r: number, level = 0) => {
  if (c < 0 || r < 0 || c >= GRID.cols || r >= GRID.rows) return false
  const k = EXPAND[Math.min(level, EXPAND.length - 1)].k
  const x = GRID.x0 + c * GRID.tile
  const y = GRID.y0 + r * GRID.tile
  return inLawn(x, y, k) && inLawn(x + GRID.tile, y, k) && inLawn(x, y + GRID.tile, k) && inLawn(x + GRID.tile, y + GRID.tile, k)
}
export const cellCount = (level: number) => {
  let n = 0
  for (let r = 0; r < GRID.rows; r++) for (let c = 0; c < GRID.cols; c++) if (cellOk(c, r, level)) n++
  return n
}
/** 오두막 실내: 6 × 3 칸 (모두 쓸 수 있다). */
export const ROOM = { cols: 6, rows: 3 } as const

/** 바닥 타일: 한 묶음 (10칸) 값. 칠한 칸마다 아늑함 +1. */
export type FloorId = 'stone' | 'wood' | 'brick' | 'sand' | 'flower' | 'pebble'
export const FLOORS: Record<FloorId, { name: string; price: number }> = {
  stone: { name: '돌 판석', price: 300 },
  wood: { name: '나무 데크', price: 400 },
  brick: { name: '붉은 벽돌', price: 400 },
  sand: { name: '모래', price: 200 },
  flower: { name: '꽃 잔디', price: 500 },
  pebble: { name: '자갈', price: 250 },
}
export const FLOOR_IDS = Object.keys(FLOORS) as FloorId[]
export const FLOOR_PACK = 10

/** 놓인 가구: (c, r) 는 차지한 칸의 왼쪽 위. flip: 좌우 뒤집기. variant: 색. */
export type Placed = { id: number; furn: FurnId; c: number; r: number; flip?: boolean; variant?: number }
/** 오늘 놀러 온 손님 (선물을 받으면 떠난다). seat: 앉아 있는 가구 (없으면 빈 칸 c, r 에 서 있다). */
export type Guest = { who: PersonId; day: number; c: number; r: number; seat?: number }
/** 방명록 한 줄: 손님이 남긴 별점 · 한마디. */
export type GuestNote = { day: number; who: PersonId; stars: number; text: string }
export type VillaState = {
  open: boolean
  owned: Partial<Record<FurnId, number>>
  /** 마당에 놓은 가구 · 오두막 안에 놓은 가구. */
  placed: Placed[]
  room?: Placed[]
  /** 칠한 바닥 ('c,r' → 타일) · 가진 바닥 타일 수. */
  floor?: Record<string, FloorId>
  floors?: Partial<Record<FloorId, number>>
  /** 칸 넓히기 단계 (0 ~ 3). */
  level?: number
  guest?: Guest | null
  book?: GuestNote[]
}
export const emptyVilla = (): VillaState => ({ open: false, owned: {}, placed: [], room: [], floor: {}, floors: {}, level: 0, book: [] })

/** 이 가구를 (c, r) 에 놓을 수 있는지 (skip: 옮기는 중인 자기 자신은 빼고 본다). indoor: 오두막 안 (6×3 칸). */
export function canPlace(placed: Placed[], furn: FurnId, c: number, r: number, skip?: number, level = 0, indoor = false) {
  const { w, h } = FURN[furn]
  if (isIndoor(furn) !== indoor) return false
  for (let dc = 0; dc < w; dc++)
    for (let dr = 0; dr < h; dr++) {
      const cc = c + dc
      const rr = r + dr
      if (indoor ? cc < 0 || rr < 0 || cc >= ROOM.cols || rr >= ROOM.rows : !cellOk(cc, rr, level)) return false
    }
  return !placed.some((p) => {
    if (p.id === skip) return false
    const q = FURN[p.furn]
    return c < p.c + q.w && p.c < c + w && r < p.r + q.h && p.r < r + h
  })
}
/** (c, r) 칸을 차지한 가구 (없으면 undefined). */
export const placedAt = (placed: Placed[], c: number, r: number): Placed | undefined =>
  placed.find((p) => c >= p.c && c < p.c + FURN[p.furn].w && r >= p.r && r < p.r + FURN[p.furn].h)

/** 조합 보너스: 두 가구가 붙어 있으면 (한 칸 안) 아늑함이 더 붙는다. 같은 조합은 한 번만 센다. */
export const COMBOS: { a: FurnId[]; b: FurnId[]; bonus: number; name: string }[] = [
  { a: ['table'], b: ['chair', 'camp_chair'], bonus: 6, name: '티타임' },
  { a: ['tent'], b: ['campfire'], bonus: 10, name: '캠핑의 밤' },
  { a: ['grill'], b: ['camp_chair', 'table'], bonus: 6, name: '바베큐 파티' },
  { a: ['pool'], b: ['beach_chair', 'parasol', 'surf'], bonus: 10, name: '여름 휴가' },
  { a: ['bench'], b: ['lamp', 'tree', 'cherry', 'maple'], bonus: 5, name: '산책길 쉼터' },
  { a: ['fountain'], b: ['bench', 'flowerbed', 'tulips'], bonus: 8, name: '분수 광장' },
  { a: ['hammock'], b: ['tree', 'cherry', 'maple', 'parasol'], bonus: 6, name: '나무 그늘 낮잠' },
  { a: ['slide'], b: ['swing', 'seesaw', 'sandbox'], bonus: 8, name: '놀이터' },
  { a: ['xmas_tree'], b: ['snowman'], bonus: 8, name: '크리스마스' },
  { a: ['cherry'], b: ['stone_lantern', 'bonsai'], bonus: 6, name: '봄 정원' },
  { a: ['pumpkin'], b: ['maple', 'mushroom'], bonus: 5, name: '가을 밤' },
  { a: ['sunflower'], b: ['tulips', 'flowerbed'], bonus: 4, name: '꽃밭 산책' },
  { a: ['doghouse'], b: ['tree', 'fence'], bonus: 4, name: '멍멍이 마당' },
  { a: ['cabin'], b: ['path', 'flowerbed', 'lamp'], bonus: 8, name: '오두막 앞마당' },
  { a: ['sofa'], b: ['rug', 'floor_lamp', 'fireplace'], bonus: 8, name: '거실' },
  { a: ['bed'], b: ['wardrobe', 'plant', 'cat_bed'], bonus: 6, name: '침실' },
  { a: ['desk'], b: ['bookshelf', 'floor_lamp'], bonus: 5, name: '서재' },
]
const near = (p: Placed, q: Placed) => {
  const a = FURN[p.furn]
  const b = FURN[q.furn]
  return p.c - 1 < q.c + b.w && q.c < p.c + a.w + 1 && p.r - 1 < q.r + b.h && q.r < p.r + a.h + 1
}
/** 지금 이뤄진 조합들 (마당 · 실내 따로). */
export const combosOf = (placed: Placed[]) => COMBOS.filter((k) => placed.some((p) => k.a.includes(p.furn) && placed.some((q) => q !== p && k.b.includes(q.furn) && near(p, q))))
/** 아늑함: 마당 · 실내 가구 + 칠한 바닥 칸 + 조합 보너스. (옛 호출: 가구 목록만 넘겨도 된다) */
export const comfortOf = (placed: Placed[], room: Placed[] = [], floorCells = 0) =>
  placed.reduce((s, p) => s + FURN[p.furn].comfort, 0) +
  room.reduce((s, p) => s + FURN[p.furn].comfort, 0) +
  floorCells +
  [...combosOf(placed), ...combosOf(room)].reduce((s, k) => s + k.bonus, 0)
export const villaComfort = (v: VillaState) => comfortOf(v.placed, v.room ?? [], Object.keys(v.floor ?? {}).length)

/** 손님이 앉는 가구: 앉을 자리 (그림 왼쪽 위에서 섬 그림 px). */
export const SEATS: Partial<Record<FurnId, [number, number]>> = {
  bench: [24, 22], chair: [12, 16], camp_chair: [12, 16], beach_chair: [24, 20], hammock: [24, 24], swing: [24, 32],
  mat: [24, 34], tub: [24, 24], pool: [24, 26], gazebo: [24, 40], sandbox: [24, 34], seesaw: [10, 30],
}
/** 손님 한마디 (방명록): 앉은 자리 · 조합에 따라. */
export const GUEST_LINES: Partial<Record<FurnId, string[]>> = {
  bench: ['벤치에 앉아 있으니 시간 가는 줄 몰랐어요.', '바람이 솔솔, 최고의 벤치예요.'],
  hammock: ['해먹에서 낮잠 한숨 잤어요. 꿈에서 구름을 탔어요.', '흔들흔들… 집에 가기 싫어요.'],
  swing: ['그네 타니까 어릴 때 생각나요!', '하늘까지 닿을 뻔했어요!'],
  tub: ['노천탕 최고… 피로가 싹 풀렸어요.', '김이 모락모락, 천국이 따로 없네요.'],
  pool: ['수영장에서 첨벙첨벙! 또 올게요.', '튜브 타고 둥둥, 행복했어요.'],
  gazebo: ['정자에서 차 한잔, 운치 있어요.', '비가 와도 걱정 없겠어요.'],
  beach_chair: ['선글라스만 있었으면 완벽했을 거예요.', '여기가 바로 휴양지네요.'],
  mat: ['피크닉 매트에서 도시락 먹었어요. 꿀맛!', '돗자리 펴니까 소풍 온 기분이에요.'],
  chair: ['의자가 정말 편해요.', '앉아서 꽃 구경 실컷 했어요.'],
  camp_chair: ['캠핑 의자에 앉아 멍하니… 좋네요.', '별 보기 딱 좋은 자리예요.'],
  sandbox: ['모래성 쌓았어요! 무너지기 전에 보세요.', '어른도 모래놀이는 재밌네요.'],
  seesaw: ['시소는 혼자 타면 안 움직이네요… 같이 타요!', '오르락내리락 재밌어요.'],
}
export const GUEST_PLAIN = ['별장이 정말 예뻐요!', '구경 잘하고 가요.', '다음엔 더 오래 있을래요.', '여기 오면 마음이 편해져요.', '농부님 감각 최고예요!']
/** 별점: 아늑함으로 1 ~ 5. */
export const starsOf = (comfort: number) => (comfort >= 480 ? 5 : comfort >= 250 ? 4 : comfort >= 120 ? 3 : comfort >= 50 ? 2 : 1)

/** 아늑함 단계: 그 점수를 넘으면 받는 혜택 (위 단계가 아래 단계를 대신한다). */
export const COMFORT_TIERS: { at: number; sell: number; stamina: number; guestGift: number; label: string }[] = [
  { at: 0, sell: 0, stamina: 0, guestGift: 0, label: '아직 썰렁해요' },
  { at: 30, sell: 0, stamina: 0, guestGift: 1, label: '손님이 놀러 오기 시작해요' },
  { at: 60, sell: 0.02, stamina: 0, guestGift: 1, label: '판매가 +2%' },
  { at: 120, sell: 0.02, stamina: 10, guestGift: 1, label: '판매가 +2% · 아침 기력 +10' },
  { at: 200, sell: 0.04, stamina: 10, guestGift: 1, label: '판매가 +4% · 아침 기력 +10' },
  { at: 320, sell: 0.04, stamina: 20, guestGift: 1, label: '판매가 +4% · 아침 기력 +20' },
  { at: 480, sell: 0.06, stamina: 20, guestGift: 2, label: '판매가 +6% · 아침 기력 +20 · 손님 선물 2배' },
]
export const comfortTier = (comfort: number) => COMFORT_TIERS.reduce((t, x) => (comfort >= x.at ? x : t), COMFORT_TIERS[0])
export const nextTier = (comfort: number) => COMFORT_TIERS.find((x) => x.at > comfort) ?? null
/** 아침마다 손님이 올 확률 (아늑함 30 부터, 점수가 오를수록 자주). */
export const guestChance = (comfort: number) => (comfort < 30 ? 0 : Math.min(0.85, 0.25 + comfort / 800))
