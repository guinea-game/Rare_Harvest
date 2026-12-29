// 별장섬: 다리를 놓아 열고, 잔디밭 칸에 가구를 마음대로 놓아 꾸민다.
// 가구마다 아늑함 점수가 있고, 다 더한 아늑함이 오를수록 혜택 (판매가 · 아침 기력) 이 붙고 손님이 놀러 온다.

import type { PersonId } from './friends'
import type { Price } from './shop'

export const VILLA_LEVEL = 25
export const VILLA_PRICE = 8000

export type FurnId =
  | 'path' | 'fence' | 'flowerbed' | 'bush' | 'tree' | 'basket' | 'chair' | 'table' | 'lamp' | 'parasol' | 'campfire'
  | 'mat' | 'bench' | 'arch' | 'hammock' | 'swing' | 'pond' | 'cabin' | 'statue' | 'fountain' | 'gazebo' | 'tub'

/** w · h: 차지하는 칸 (가로 · 세로). big: 48px 그림 (아니면 24px). comfort: 아늑함. */
type Furn = { name: string; w: 1 | 2; h: 1 | 2; price: Price; comfort: number; note: string }
const f = (name: string, w: 1 | 2, h: 1 | 2, price: Price, comfort: number, note: string): Furn => ({ name, w, h, price, comfort, note })
export const FURN: Record<FurnId, Furn> = {
  path: f('돌길', 1, 1, { gold: 100 }, 1, '징검다리처럼 놓인 돌'),
  fence: f('나무 울타리', 1, 1, { gold: 150 }, 1, '마당 둘레를 아늑하게'),
  flowerbed: f('꽃밭', 1, 1, { gold: 300 }, 3, '알록달록 세 송이'),
  bush: f('열매 덤불', 1, 1, { gold: 250 }, 2, '빨간 열매가 조롱조롱'),
  tree: f('작은 나무', 1, 1, { gold: 600 }, 5, '그늘 한 뼘'),
  basket: f('피크닉 바구니', 1, 1, { gold: 400 }, 3, '샌드위치가 들어 있다'),
  chair: f('나무 의자', 1, 1, { gold: 500 }, 4, '등받이가 편하다'),
  table: f('동그란 탁자', 1, 1, { gold: 900 }, 6, '찻잔 두 개'),
  lamp: f('정원 등불', 1, 1, { gold: 700 }, 5, '밤에도 환하게'),
  parasol: f('파라솔', 1, 1, { gold: 1500 }, 10, '햇볕 가리개'),
  campfire: f('모닥불', 1, 1, { gold: 1200 }, 9, '마시멜로 굽기 좋다'),
  mat: f('피크닉 매트', 2, 1, { gold: 800 }, 6, '체크무늬 돗자리'),
  bench: f('벤치', 2, 1, { gold: 1800 }, 12, '둘이 앉기 딱'),
  arch: f('장미 아치', 2, 1, { gold: 2500 }, 15, '들어서면 꽃향기'),
  hammock: f('해먹', 2, 1, { gold: 3500 }, 22, '낮잠 명당'),
  swing: f('그네', 2, 1, { gold: 4000 }, 25, '바람을 가르며'),
  pond: f('작은 연못', 2, 2, { gold: 3000 }, 20, '연꽃 한 송이'),
  cabin: f('별장 오두막', 2, 2, { gold: 12000 }, 50, '나만의 작은 집'),
  statue: f('황금 동상', 1, 1, { diamonds: 25 }, 30, '반짝이는 농부상'),
  fountain: f('분수', 2, 2, { diamonds: 40 }, 45, '졸졸 물소리'),
  gazebo: f('정자', 2, 2, { diamonds: 60 }, 60, '비 오는 날에도'),
  tub: f('노천탕', 2, 2, { diamonds: 80 }, 80, '김이 모락모락'),
}
export const FURN_IDS = Object.keys(FURN) as FurnId[]
export const furnSprite = (id: FurnId) => `furn_${id}` as const

/** 잔디밭 칸: 섬 그림 기준 왼쪽 위 (X0, Y0), 한 칸 TILE px, COLS × ROWS. 잔디 타원 밖으로 나가는 칸은 못 쓴다. */
export const GRID = { x0: 120, y0: 78, tile: 24, cols: 10, rows: 5 } as const
const LAWN = { cx: 240, cy: 133, rx: 178, ry: 67 }
const inLawn = (x: number, y: number) => ((x - LAWN.cx) / (LAWN.rx * 0.97)) ** 2 + ((y - LAWN.cy) / (LAWN.ry * 0.97)) ** 2 <= 1
/** 이 칸을 쓸 수 있는지 (네 귀퉁이가 모두 잔디밭 안). */
export const cellOk = (c: number, r: number) => {
  if (c < 0 || r < 0 || c >= GRID.cols || r >= GRID.rows) return false
  const x = GRID.x0 + c * GRID.tile
  const y = GRID.y0 + r * GRID.tile
  return inLawn(x, y) && inLawn(x + GRID.tile, y) && inLawn(x, y + GRID.tile) && inLawn(x + GRID.tile, y + GRID.tile)
}

/** 놓인 가구: (c, r) 는 차지한 칸의 왼쪽 위. flip: 좌우 뒤집기. */
export type Placed = { id: number; furn: FurnId; c: number; r: number; flip?: boolean }
/** 오늘 놀러 온 손님 (선물을 받으면 떠난다). */
export type Guest = { who: PersonId; day: number; c: number; r: number }
export type VillaState = { open: boolean; owned: Partial<Record<FurnId, number>>; placed: Placed[]; guest?: Guest | null }
export const emptyVilla = (): VillaState => ({ open: false, owned: {}, placed: [] })

/** 이 가구를 (c, r) 에 놓을 수 있는지 (skip: 옮기는 중인 자기 자신은 빼고 본다). */
export function canPlace(placed: Placed[], furn: FurnId, c: number, r: number, skip?: number) {
  const { w, h } = FURN[furn]
  for (let dc = 0; dc < w; dc++) for (let dr = 0; dr < h; dr++) if (!cellOk(c + dc, r + dr)) return false
  return !placed.some((p) => {
    if (p.id === skip) return false
    const q = FURN[p.furn]
    return c < p.c + q.w && p.c < c + w && r < p.r + q.h && p.r < r + h
  })
}
/** (c, r) 칸을 차지한 가구 (없으면 undefined). */
export const placedAt = (placed: Placed[], c: number, r: number) =>
  placed.find((p) => c >= p.c && c < p.c + FURN[p.furn].w && r >= p.r && r < p.r + FURN[p.furn].h)

export const comfortOf = (placed: Placed[]) => placed.reduce((s, p) => s + FURN[p.furn].comfort, 0)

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
