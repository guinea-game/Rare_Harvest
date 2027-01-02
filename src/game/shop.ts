// 종자 상점 · 도감 보상 · 제철 작물 · 장식 · 동물의 숫자와 규칙.

import { hasSig } from './signature'
import type { ThemeId } from './theme'
import { emptyAdViews, type AdViews } from './adRewards'
import type { FestivalState, Trophy } from './festival'
import type { Lot } from './auction'
import type { GameEvent } from './events'
import { startIsleTools, startTools, type IsleTools, type ToolLevels } from './tools'
import { FISH, emptyFishery, type FisheryState } from './fishery'
import { emptyMine, type MineState } from './mine'
import { emptyMill, type MillState } from './mill'
import { emptyCastle, type CastleState } from './castle'
import { emptyVillage, type VillageState } from './companions'
import { emptyMarket, type MarketState } from './market'
import type { DiaryEntry } from './diary'
import { emptyMonsters, type Monster, type MonsterId } from './monsters'
import { emptyAttendance, type Attendance } from './attendance'
import type { Friend, PersonId } from './friends'
import type { Mail } from './mail'
import type { Errand } from './folk'
import { FRUITS, TREE_START, emptyOrchard, type OrchardState } from './orchard'
import { emptyMeat, emptyRanch, type MeatId, type RanchState } from './ranch'
import type { Special } from './weather'
import type { MedalId } from './medal'
import { ALL_GRADES, CROPS, PRODUCE, gradeId, isHidden, isQuick, isSeasonal, type CropId, type Grade, type ProduceId, type RareId, type SpriteName } from './data'

/* ---------- 종자 상점 ---------- */


/* ---------- 제철 ---------- */

export const SEASON_CROPS: Record<string, CropId[]> = {
  봄: ['potato', 'strawberry', 'ginseng'],
  여름: ['tomato', 'corn', 'eggplant', 'watermelon', 'melon', 'chili', 'pineapple', 'dragonfruit'],
  가을: ['pumpkin', 'sweetpotato', 'grape', 'saffron'],
  겨울: ['turnip', 'carrot', 'wheat'],
}
/** 제철 작물은 고급 이상이 나올 확률이 이만큼 곱해진다. 제철이 아니어도 손해는 없다. */
export const SEASON_BOOST = 1.5
export const inSeason = (crop: CropId, season: string) => SEASON_CROPS[season].includes(crop)
export const seasonOf = (crop: ProduceId) =>
  crop in FRUITS ? FRUITS[crop as keyof typeof FRUITS].season : crop in FISH ? FISH[crop as keyof typeof FISH].season : crop in CROPS ? cropSeason(crop as CropId) : ''
const cropSeason = (crop: CropId) => Object.keys(SEASON_CROPS).find((s) => inSeason(crop, s)) ?? ''

/* ---------- 도감 보상 ---------- */

/** 작물 하나의 도감 항목, 낮은 등급부터. 빨리 자라는 작물은 깜짝 등급(8~10)이, 과일은 계절 과일(13~16)이 사이에 낀다. */
export const bookRow = (crop: ProduceId): RareId[] =>
  ALL_GRADES.filter((gr): gr is Exclude<Grade, 0> => gr !== 0 && !isHidden(gr) && (gr < 8 || (gr === 17 ? hasSig(crop) : isSeasonal(gr) ? crop in FRUITS : isQuick(crop)))).map((gr) => gradeId(crop, gr))

/** 등급 번호 1 ~ need 를 모두 찾으면 받는다 (깜짝 등급은 세지 않음). 마지막 단계(title)는 도감 항목 전부. hint 는 아직 모르는 등급 이름을 흘리지 않게 쓴다. */
export const BOOK_STAGES: { need: number; gold?: number; diamonds?: number; title?: boolean; hint: string; reward: string }[] = [
  { need: 3, gold: 100, hint: '희귀까지 모으면', reward: '100G' },
  { need: 4, diamonds: 3, hint: '전설까지 모으면', reward: '다이아 3개' },
  { need: 7, diamonds: 15, title: true, hint: '모두 모으면', reward: '다이아 15개 · 칭호' },
]
export const cropTitle = (crop: ProduceId) => `${PRODUCE[crop].name}의 대가`

/** 지금 받을 수 있는 보상 단계 (없으면 null). claimed = 이미 받은 단계 수. */
export function claimable(crop: ProduceId, found: Record<RareId, number>, claimed: number) {
  const stage = BOOK_STAGES[claimed]
  if (!stage) return null
  const ids = stage.title ? bookRow(crop) : Array.from({ length: stage.need }, (_, i) => gradeId(crop, (i + 1) as Exclude<Grade, 0>))
  return ids.every((id) => found[id] > 0) ? stage : null
}

/* ---------- 장식 ---------- */

export type DecoId = 'deco_fence' | 'deco_flowerbed' | 'deco_scarecrow' | 'deco_lamp' | 'deco_fountain'
export type Price = { gold?: number; diamonds?: number }
export const DECOS: { id: DecoId; name: string; price: Price }[] = [
  { id: 'deco_fence', name: '울타리', price: { gold: 80 } },
  { id: 'deco_flowerbed', name: '꽃밭', price: { gold: 120 } },
  { id: 'deco_scarecrow', name: '허수아비', price: { gold: 200 } },
  { id: 'deco_lamp', name: '등불', price: { diamonds: 3 } },
  { id: 'deco_fountain', name: '분수', price: { diamonds: 5 } },
]
/** 장식 자리 수 (위쪽 밭 둘레). 0~2 는 밭 왼쪽, 3~5 는 오른쪽 (위에서 아래로). */
export const DECO_SLOTS = 6
/** 섬 아래쪽 땅이 생기면 (두 번째 밭) 그 둘레에 같은 차례로 6자리가 더 생긴다: 6~8 왼쪽, 9~11 오른쪽. */
export const DECO_SLOTS_ALL = DECO_SLOTS * 2
/** 예전 세이브는 6자리만 들고 있다: 모자란 자리를 빈자리로 채운다. */
export const decoSlotsOf = (slots: readonly (DecoId | null)[]): (DecoId | null)[] =>
  Array.from({ length: DECO_SLOTS_ALL }, (_, i) => slots[i] ?? null)

/* ---------- 동물 ---------- */

export const CHICKEN: Price = { gold: 300 }
export const CHICKEN_MAX = 5
/** 닭 품종 (등급): 품종마다 낳는 달걀 등급이 다르고, 가끔 (HEN_LUCKY) 한 등급 위 달걀을 낳는다. 그림은 tools/pixel-art/hens.py. */
export type HenId = 'white' | 'brown' | 'gold' | 'rainbow' | 'phoenix'
export type EggId = HenId
export const HENS: { id: HenId; name: string; grade: 0 | 1 | 2 | 3 | 4; price: Price; level: number }[] = [
  { id: 'white', name: '흰 닭', grade: 0, price: CHICKEN, level: 1 },
  { id: 'brown', name: '갈색 토종닭', grade: 1, price: { gold: 1200 }, level: 10 },
  { id: 'gold', name: '금빛 닭', grade: 2, price: { gold: 5000 }, level: 25 },
  { id: 'rainbow', name: '무지개 닭', grade: 3, price: { diamonds: 30 }, level: 40 },
  { id: 'phoenix', name: '불사조 닭', grade: 4, price: { diamonds: 80 }, level: 60 },
]
/** 달걀 등급: 흰 달걀은 예전 그대로 extras.eggs, 나머지는 extras.eggBag. 값은 작물 등급 배수 (1 · 4 · 15 · 50 · 150) 를 따른다. */
export const EGGS: Record<EggId, { name: string; grade: 0 | 1 | 2 | 3 | 4; price: number }> = {
  white: { name: '달걀', grade: 0, price: 10 },
  brown: { name: '갈색 달걀', grade: 1, price: 40 },
  gold: { name: '황금 달걀', grade: 2, price: 150 },
  rainbow: { name: '무지개 달걀', grade: 3, price: 500 },
  phoenix: { name: '불사조 알', grade: 4, price: 1500 },
}
export const EGG_IDS = Object.keys(EGGS) as EggId[]
/** 한 등급 위 달걀을 낳을 확률. */
export const HEN_LUCKY = 0.1
export const henSprite = (h: HenId) => (h === 'white' ? 'chick' : `chick_${h}`) as SpriteName
export const eggSprite = (e: EggId) => (e === 'white' ? 'egg' : `egg_${e}`) as SpriteName
/** 닭 한 마리가 달걀 하나를 낳는 데 걸리는 날. */
export const EGG_DAYS = 2
export const EGG_PRICE = 10
/** 강아지는 종류가 달라도 하는 일은 같다. 여럿 데려와도 한 마리씩 함께 다닌다. */
export type DogId = 'mutt' | 'shiba' | 'corgi' | 'dalmatian' | 'husky' | 'poodle' | 'night'
export const DOGS: { id: DogId; name: string; price: Price }[] = [
  { id: 'mutt', name: '누렁이', price: { gold: 500 } },
  { id: 'shiba', name: '시바', price: { gold: 600 } },
  { id: 'corgi', name: '코기', price: { gold: 600 } },
  { id: 'dalmatian', name: '달마시안', price: { gold: 700 } },
  { id: 'husky', name: '허스키', price: { gold: 700 } },
  { id: 'poodle', name: '푸들', price: { gold: 800 } },
  { id: 'night', name: '블랙탄', price: { gold: 800 } },
]
export const dogSprite = (id: DogId) => (id === 'mutt' ? 'puppy' : (`puppy_${id}` as const))
/* ---------- 강아지 희귀도 · 저마다의 재주 ---------- */

/** 강아지 희귀도: 일반 → 희귀 → 전설. 공방에서만 올린다 (같은 강아지를 한 마리 더 데려와 합친다). */
export type DogRank = 0 | 1 | 2
export const DOG_RANKS: { label: string; color: string }[] = [
  { label: '일반', color: '#8a7a62' },
  { label: '희귀', color: '#6b7fd6' },
  { label: '전설', color: '#c2457a' },
]
/** 다음 희귀도로 올릴 때 드는 같은 강아지 수 (희귀 1마리, 전설 2마리 더). */
export const DOG_MERGE_NEED = [1, 2] as const
/** 강아지마다 밤사이 하는 일. v: 희귀도별 값. 까마귀 한 마리를 쫓는 건 모두 같다. */
export const DOG_PERKS: Record<DogId, { name: string; v: [number, number, number]; text: (v: number) => string }> = {
  mutt: { name: '다이아 찾기', v: [0.03, 0.05, 0.08], text: (v) => `밤사이 ${Math.round(v * 100)}% 확률로 다이아를 물어 와요` },
  shiba: { name: '동전 줍기', v: [20, 40, 70], text: (v) => `밤사이 30% 확률로 골드를 주워 와요 (최대 ${v * 3}G)` },
  corgi: { name: '닭 돌보기', v: [0.2, 0.35, 0.5], text: (v) => `밤사이 ${Math.round(v * 100)}% 확률로 달걀을 하나 더 찾아요` },
  dalmatian: { name: '작물 물어 오기', v: [1, 2, 3], text: (v) => `밤사이 40% 확률로 작물을 ${v}개까지 물어 와요` },
  husky: { name: '힘 북돋기', v: [5, 10, 15], text: (v) => `아침 기력이 ${v} 더 차요` },
  poodle: { name: '인기 끌기', v: [1, 2, 3], text: (v) => `밤사이 40% 확률로 명성 +${v}` },
  night: { name: '밤 지키기', v: [0.3, 0.5, 0.75], text: (v) => `까마귀 · 늑대를 ${Math.round(v * 100)}% 확률로 막아요` },
}
export const dogRankOf = (x: { dogRank?: Partial<Record<DogId, DogRank>> }, id: DogId): DogRank => x.dogRank?.[id] ?? 0
export const dogPerkValue = (id: DogId, r: DogRank) => DOG_PERKS[id].v[r]

/* ---------- 농부 옷 ---------- */

/** 겉모습만 바뀐다. 맨 앞은 처음부터 가진 옷. */
export type Gender = 'f' | 'm'
export type Profile = { name: string; gender: Gender }
/** 이름 글자 수 한도. */
export const NAME_MAX = 8
/** 꼬마가 부르는 호칭. */
export const callOf = (p: Profile | null) => (p?.gender === 'f' ? '누나' : p?.gender === 'm' ? '형' : '누나… 형')

export type SkinId = 'straw' | 'braid' | 'berry' | 'frog' | 'bee' | 'wizard' | 'santa' | 'king' | 'noble' | 'royal' | 'hanbok' | 'seonbi' | 'yukata' | 'kasa' | 'silk' | 'kungfu' | 'nomad' | 'merchant' | 'ribbon' | 'lace'
/** rank: 이 작위를 받으면 왕실에서 하사하는 옷, theme: 그 테마를 사면 생기는 옷 (둘 다 상점에서 따로 살 수 없다). */
export const SKINS: { id: SkinId; name: string; price: Price; rank?: string; theme?: ThemeId }[] = [
  { id: 'straw', name: '밀짚모자', price: {} },
  { id: 'braid', name: '땋은 머리', price: { gold: 200 } },
  { id: 'berry', name: '딸기 모자', price: { gold: 400 } },
  { id: 'frog', name: '개구리 우비', price: { gold: 500 } },
  { id: 'bee', name: '꿀벌 옷', price: { gold: 500 } },
  { id: 'wizard', name: '꼬마 마법사', price: { gold: 800 } },
  { id: 'santa', name: '산타', price: { gold: 800 } },
  // 테마 옷: 그 테마를 사면 두 벌이 함께 생긴다 (어느 테마에서나 입을 수 있다).
  { id: 'hanbok', name: '한복과 갓', price: {}, theme: 'hanok' },
  { id: 'seonbi', name: '선비 도포', price: {}, theme: 'hanok' },
  { id: 'yukata', name: '유카타', price: {}, theme: 'wa' },
  { id: 'kasa', name: '삿갓 농부', price: {}, theme: 'wa' },
  { id: 'silk', name: '비단 장삼', price: {}, theme: 'chinese' },
  { id: 'kungfu', name: '쿵후복', price: {}, theme: 'chinese' },
  { id: 'nomad', name: '사막 터번', price: {}, theme: 'desert' },
  { id: 'merchant', name: '사막 상인', price: {}, theme: 'desert' },
  { id: 'ribbon', name: '리본 원피스', price: {}, theme: 'pink' },
  { id: 'lace', name: '라벤더 레이스', price: {}, theme: 'pink' },
  { id: 'king', name: '작물의 왕', price: { diamonds: 10 } },
  { id: 'noble', name: '귀족 망토', price: {}, rank: '백작' },
  { id: 'royal', name: '왕실 예복', price: {}, rank: '공작' },
]
/** 옷 그림: 여자 농부는 같은 옷의 여자 그림. */
export const skinSprite = (id: SkinId, gender?: Gender | null) => (gender === 'f' ? (`skin_f_${id}` as const) : (`skin_${id}` as const))

/* ---------- 저장 ---------- */

export type Extras = {
  /** 작물별로 받은 도감 보상 단계 수. */
  bookRewards: Partial<Record<ProduceId, number>>
  /** 작물마다 거둔 횟수. 높은 등급이 나오기 시작하는 기준이 된다. */
  grown: Partial<Record<ProduceId, number>>
  /** 사 두고 아직 놓지 않은 장식. */
  decoStock: Partial<Record<DecoId, number>>
  decoSlots: (DecoId | null)[]
  /** 닭마다 마지막 달걀 뒤로 지난 날. */
  chickens: number[]
  /** 강아지가 있는지. dogs: 데려온 종류, dogNow: 지금 함께 다니는 강아지. */
  dog: boolean
  dogs: DogId[]
  dogNow: DogId
  /** 강아지 희귀도 (없으면 일반), 공방에 맡길 같은 강아지 수. */
  dogRank?: Partial<Record<DogId, DogRank>>
  dogSpare?: Partial<Record<DogId, number>>
  /** 산 옷과 지금 입은 옷. */
  skins: SkinId[]
  skin: SkinId
  eggs: number
  /** 연금술 공방을 열었는지 (1000G). */
  workshop?: boolean
  /** 닭마다 품종 (extras.chickens 와 같은 차례, 없으면 흰 닭). */
  hens?: HenId[]
  /** 흰 달걀이 아닌 등급 달걀 개수. */
  eggBag?: Partial<Record<EggId, number>>
  orchard: OrchardState
  fishery: FisheryState
  mine: MineState
  mill: MillState
  castle: CastleState
  /** 동료 마을섬: 요리사 · 포션 연구가, 알아낸 레시피, 만든 요리 · 포션. */
  village: VillageState
  /** 시장섬: 가게 세 칸, 일꾼, 금고, 단골. */
  market: MarketState
  /** 섬마다 한 마리씩: 길들이기 진행과 간식. */
  monsters: Record<MonsterId, Monster>
  /** 매일 출석. */
  attendance: Attendance
  /** 도축해서 얻은 고기. */
  meat: Record<MeatId, number>
  /** 오늘 축제의 진행 (지난 축제면 무시). */
  festival: FestivalState | null
  /** 축제에서 받은 트로피 (집 진열장). */
  trophies: Trophy[]
  /** 농장 테마 (집 · 마당 · 창고 · 게시판 그림). */
  theme: ThemeId
  /** 산 테마 (기본 테마는 처음부터). */
  themes: ThemeId[]
  /** 오늘 본 보상형 광고 (자리마다 하루 몇 번). */
  ads: AdViews
  /** 아침 선물 상자를 마지막으로 연 날 (게임 날짜). 오늘보다 앞이면 상자가 있다. */
  giftDay: number
  /** 어제 번 골드 (2배 광고용), 그걸 받은 날. */
  lastIncome: number
  incomeDay: number
  /** 시장 매출 2배를 받은 날. */
  marketAdDay: number
  /** 지금까지 끝까지 본 보상형 광고 수 (마일리지). */
  adTotal: number
  /** 밤사이 까마귀가 물어 간 작물 (광고 보고 되찾기). */
  crowLost: ProduceId | null
  /** 농장 편지함 (친해진 사람들이 보낸 편지). */
  mail: Mail[]
  /** 섬 도구 단계 (곡괭이 · 뜰채 · 바구니 · 우유 통), 가진 고급 비료. */
  isleTools: IsleTools
  fertPlus: number
  /** 처음 켤 때 정한 농부 이름과 성별 (옛 세이브엔 없다: 다음에 켤 때 묻는다). */
  profile: Profile | null
  /** 처음 심은 작물에 물을 다 줘서 '하루 마치기' 안내를 이미 띄웠는지 (옛 세이브엔 없다). */
  waterHint?: boolean
  /** 광장 사람들과의 사이. */
  friends: Partial<Record<PersonId, Friend>>
  /** 왕국 이야기: 마친 장 수. */
  story: number
  /** 하늘섬 이야기: 마친 섬 소동극 id, 읽은 큰 줄기 장 수. */
  tales: { done: string[]; main: number; /** 그림일기 장마다 써진 날. */ days?: number[] }
  /** 매일 일기 (잠들 때 한 장씩). */
  diary?: DiaryEntry[]
  /** 작물마다 희귀 기운 (일반만 나올수록 쌓이고, 희귀 이상이 나오면 0). */
  pity?: Record<string, number>
  /** 작물마다 거둔 가장 좋은 등급 (gradeRank). */
  best?: Record<string, number>
  /** 오늘의 할 일 보상을 받은 날. */
  goalsDay?: number
  /** 광장 사람 하나의 부탁 (없으면 null). */
  errand: Errand | null
  ranch: RanchState
  /** 도구 강화 단계와 경매장에 맡긴 작물. */
  tools: ToolLevels
  auction: Lot[]
  /** 오늘의 돌발 사건. */
  event: GameEvent | null
  /** 한 번 띄운 안내 알림 (돌 · 뿌리). 처음 한 번만 알린다. */
  seen: string[]
  /** 소원 분수에 마지막으로 동전을 던진 날. */
  wishDay: number
  /** 지금까지 소원 분수에 던진 동전 수 (모두 합친 기록). 옛 세이브엔 없어 0. */
  wishCount: number
  /** wishDay 그날 던진 동전 수: 분수 바닥에 쌓이는 동전 단계와 소원 값. 날이 바뀌면 0 부터 다시. */
  wishToday: number
  /** 소원 '고급 작물 한 번 더': 그날(wishRareDay) 심는 칸에 하나씩 붙일 수 있는 남은 횟수. */
  wishRareDay: number
  wishRareLeft: number
  /** 소원 '내일 심는 작물은 희귀 · 전설 · 신화 중 하나': 이 날 심은 작물에 축복이 붙는다. */
  wishBlessDay: number
  /** 출석 보상으로 받은 씨앗 (멜론 등): 심을 때마다 하나씩 쓴다. */
  seedBag?: Partial<Record<CropId, number>>
  /** 기력 광고 효과가 이어지는 마지막 날 (게임 날짜): 그날까지 아침 기력이 AD_STAMINA 더 찬다. */
  boostUntil?: number
  /** 기력이 떨어져 충전 창을 자동으로 띄운 실제 날짜 (YYYY-MM-DD): 하루 한 번만. */
  tiredDate?: string
  /** 두 번째 밭 땅을 다이아로 열었는지 (칸은 따로 골드로 하나씩 일군다). */
  field2?: boolean
  /** 오늘의 특별한 날씨 (없으면 맑음이나 그냥 비). */
  weather: Special | null
  /** 화면 고정: 켜면 섬을 끌거나 확대 · 축소하지 않는다. */
  viewLock: boolean
  /** 받은 훈장 (받은 순서). */
  medals: MedalId[]
  /** 노새가 마지막으로 왕궁에 다녀온 날. */
  tributeDay: number
  /** 마지막으로 경매에 참여한 날 (하루 한 번). 옛 세이브엔 없다. */
  auctionDay?: number
}
export const emptyExtras = (): Extras => ({ bookRewards: {}, grown: {}, decoStock: {}, decoSlots: Array(DECO_SLOTS_ALL).fill(null), chickens: [], dog: false, dogs: [], dogNow: 'mutt', skins: ['straw'], skin: 'straw', eggs: 0, orchard: emptyOrchard(), fishery: emptyFishery(), mine: emptyMine(), mill: emptyMill(), castle: emptyCastle(), village: emptyVillage(), market: emptyMarket(), monsters: emptyMonsters(), attendance: emptyAttendance(), meat: emptyMeat(), festival: null, trophies: [], theme: 'west', themes: ['west'], ads: emptyAdViews(), giftDay: 0, lastIncome: 0, incomeDay: 0, marketAdDay: 0, adTotal: 0, crowLost: null, mail: [], isleTools: startIsleTools(), fertPlus: 0, profile: null, friends: {}, story: 0, tales: { done: [], main: 0 }, errand: null, ranch: emptyRanch(), tools: startTools(), auction: [], event: null, seen: [], wishDay: 0, wishCount: 0, wishToday: 0, wishRareDay: 0, wishRareLeft: 0, wishBlessDay: 0, weather: null, viewLock: false, medals: [], tributeDay: 0 })

/**
 * 저장된 값에 빠진 항목을 채운다. 종류가 생기기 전에 데려온 강아지는 누렁이다.
 * 작물별로 세기 전의 저장은 전체 수확(harvests)을 가진 작물(crops)에 똑같이 나눠 준다.
 */
export function loadExtras(saved?: Partial<Extras>, harvests = 0, crops: ProduceId[] = []): Extras {
  const x = { ...emptyExtras(), ...saved }
  // 그물을 없애며 뜰채 → 낚싯대: 옛 뜰채 단계를 낚싯대 단계로 옮긴다.
  const tools = x.isleTools as Partial<IsleTools> & { net?: number }
  if (tools.rod === undefined) x.isleTools = { ...startIsleTools(), ...tools, rod: tools.net ?? 0 }
  // 나무 자리가 늘었으면 빈자리를 채운다.
  const { trees } = x.orchard
  // 옛 세이브는 열린 자리 12칸을 그대로 둔다. 자리 수는 trees 길이 (처음 TREE_START 칸에서 한 칸씩 늘어난다).
  if (trees.length < TREE_START) x.orchard = { ...x.orchard, trees: [...trees, ...Array<null>(TREE_START - trees.length).fill(null)] }
  // 안내를 기록하기 전의 저장: 어느 정도 수확했으면 돌 · 뿌리는 이미 본 것으로 친다.
  if (saved && !saved.seen && harvests >= 10) x.seen = ['stone', 'root']
  // 동료 마을 · 시장섬은 뺐다: 저장에 다리가 놓여 있어도 닫는다 (밤 일 · 소식 · 지도에서 모두 빠진다).
  if (x.village.open) x.village = { ...x.village, open: false }
  if (x.market.open) x.market = { ...x.market, open: false }
  if (!saved?.grown) x.grown = Object.fromEntries(crops.map((c) => [c, Math.floor(harvests / crops.length)]))
  return x.dog && !x.dogs.length ? { ...x, dogs: ['mutt'], dogNow: 'mutt' } : x
}
