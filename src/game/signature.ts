// 고유 등급 (17): 작물 · 과일 · 물고기마다 하나씩, 저마다 이름 · 그림 · 나오는 조건이 다르다.
// 뽑기 운만으로는 안 나오고, 그 조건일 때 거두거나 (따거나 · 낚으면) SIG_CHANCE 로 나온다. 도감에 조건이 적혀 있어 알고 노린다.
import type { CropId, ProduceId } from './data'
import type { FruitId } from './orchard'
import type { BaitId, FishId } from './fishery'
import type { Special } from './weather'

export const SIG_GRADE = 17 as const
/** 조건이 맞을 때 고유 등급이 나올 확률. */
export const SIG_CHANCE = 0.05
/** 그 작물을 이만큼 거둔 뒤부터 나온다 (처음부터 나오면 너무 쉽다). */
export const SIG_FROM = 20

/** 거두는 순간의 형편. 작물 · 과일 · 물고기마다 쓰는 것만 채운다. */
export type SigCtx = {
  season: string
  /** 계절 안의 날 (1~28). */
  dayOfSeason: number
  rain: boolean
  weather: Special | null
  stamina: number
  combo?: number
  rich?: boolean
  watered?: boolean
  cycles?: number
  lucky?: boolean
  firstToday?: boolean
  pruned?: boolean
  hot?: boolean
  bait?: BaitId | null
  tourney?: boolean
}

type Sig = { name: string; desc: string; from: string; when: (c: SigCtx) => boolean }
const snow = (c: SigCtx) => c.rain && c.season === '겨울'
const rainy = (c: SigCtx) => c.rain && c.season !== '겨울'
const lastWeek = (c: SigCtx) => c.dayOfSeason >= 22

export type SigProduce = CropId | FruitId | FishId
export type SigRareId = `${SigProduce}_sig`

export const SIGS: Record<SigProduce, Sig> = {
  // ---------- 밭 작물 ----------
  potato: { name: '두더지 감자', desc: '빗물이 스민 땅속에서 두더지가 키웠다. 흙냄새가 유난히 진하다.', from: '비 오는 날 감자 수확', when: rainy },
  wheat: { name: '황금 물결 밀', desc: '바람이 지나간 자리마다 금빛 물결이 일었다. 한 단이면 빵이 열 개.', from: '가을에 5번 넘게 이어서 밀 수확', when: (c) => c.season === '가을' && (c.combo ?? 0) >= 5 },
  turnip: { name: '눈사람 순무', desc: '눈 속에서 동그랗게 얼어붙었다. 녹지 않는 하얀 순무.', from: '눈 오는 날 순무 수확', when: snow },
  carrot: { name: '달토끼 당근', desc: '보름달 밤, 달토끼가 몰래 먹다 남긴 당근. 한 입 자국이 나 있다.', from: '계절 15일 (보름) 당근 수확', when: (c) => c.dayOfSeason === 15 },
  pumpkin: { name: '도깨비 호박', desc: '계절이 끝나 갈 무렵 밤마다 혼자 웃는다. 안에 불씨가 산다.', from: '가을 마지막 주 호박 수확', when: (c) => c.season === '가을' && lastWeek(c) },
  strawberry: { name: '이슬 딸기', desc: '봄 아침 이슬을 머금은 채 익었다. 씨마다 물방울이 맺혀 있다.', from: '봄에 물 준 칸에서 딸기 수확', when: (c) => c.season === '봄' && !!c.watered },
  corn: { name: '팝콘 옥수수', desc: '폭염에 알갱이가 저절로 튀었다. 만지면 아직 뜨겁다.', from: '폭염 날 옥수수 수확', when: (c) => c.weather === 'heat' },
  tomato: { name: '노을 토마토', desc: '해가 질 때까지 일한 농부에게만 붉게 익는다. 노을빛이 고여 있다.', from: '기력 30 이하일 때 토마토 수확', when: (c) => c.stamina <= 30 },
  eggplant: { name: '안개 가지', desc: '안개 속에서 색이 빠져 희뿌옇게 자랐다. 들면 서늘하다.', from: '안개 낀 날 가지 수확', when: (c) => c.weather === 'fog' },
  sweetpotato: { name: '화롯불 고구마', desc: '겨울 거름 속 온기로 속이 노랗게 익었다. 껍질이 따끈하다.', from: '겨울에 비료 준 칸에서 고구마 수확', when: (c) => c.season === '겨울' && !!c.rich },
  watermelon: { name: '천둥 수박', desc: '폭풍 속 번개를 맞고도 버텼다. 줄무늬가 번개 모양이다.', from: '폭풍 날 수박 수확', when: (c) => c.weather === 'storm' },
  grape: { name: '오래된 포도', desc: '한 자리에서 오래 일군 밭의 맛이 배었다. 송이마다 깊은 보라색.', from: '10번 넘게 거둔 칸에서 포도 수확', when: (c) => (c.cycles ?? 0) >= 9 },
  melon: { name: '행운 멜론', desc: '네잎클로버 무늬가 그물처럼 덮였다. 오늘의 행운이 깃들었다.', from: '행운 작물인 날 멜론 수확', when: (c) => !!c.lucky },
  ginseng: { name: '산신 인삼', desc: '거름을 듬뿍 먹고 사람 모양으로 자랐다. 산신령이 수염을 남겼다.', from: '비료 준 칸에서 인삼 수확', when: (c) => !!c.rich },
  chili: { name: '불꽃 고추', desc: '여름에 쉬지 않고 거둔 손끝의 열기로 익었다. 끝에서 불꽃이 인다.', from: '여름에 10번 넘게 이어서 고추 수확', when: (c) => c.season === '여름' && (c.combo ?? 0) >= 10 },
  pineapple: { name: '무지개 왕관 파인애플', desc: '잎 왕관에 무지개가 걸렸다. 일곱 빛깔 과즙이 흐른다.', from: '무지개 뜬 날 파인애플 수확', when: (c) => c.weather === 'rainbow' },
  dragonfruit: { name: '용의 알', desc: '여름 끝의 가장 뜨거운 햇볕을 품은 용과. 껍질 속에서 무언가 꿈틀거린다.', from: '여름 마지막 주 용과 수확', when: (c) => c.season === '여름' && lastWeek(c) },
  saffron: { name: '새벽 사프란', desc: '그날 가장 먼저 거둔 꽃에만 새벽빛 암술이 맺힌다.', from: '그날 첫 수확이 사프란일 때', when: (c) => !!c.firstToday },
  // ---------- 과일 ----------
  cherry: { name: '벚꽃 체리', desc: '봄이 막 시작될 때 꽃잎을 단 채 익었다. 씨에서 벚꽃 향이 난다.', from: '봄 첫 주에 체리 따기', when: (c) => c.season === '봄' && c.dayOfSeason <= 7 },
  peach: { name: '천도 복숭아', desc: '정성껏 다듬은 나무에만 열리는 신선의 복숭아. 한 입이면 근심이 사라진다.', from: '가지치기한 나무에서 복숭아 따기', when: (c) => !!c.pruned },
  apple: { name: '무지개 사과', desc: '무지개를 한 줄씩 껍질에 감았다. 베어 물면 색이 바뀐다.', from: '무지개 뜬 날 사과 따기', when: (c) => c.weather === 'rainbow' },
  mandarin: { name: '눈꽃 귤', desc: '눈을 맞으며 익어 껍질에 눈꽃 무늬가 생겼다. 속은 얼음처럼 시원하다.', from: '눈 오는 날 귤 따기', when: snow },
  apricot: { name: '안개 살구', desc: '안개 낀 날 살며시 익었다. 솜털에 작은 물방울이 맺혀 있다.', from: '안개 낀 날 살구 따기', when: (c) => c.weather === 'fog' },
  plum: { name: '불볕 자두', desc: '폭염 속에서 속까지 새빨갛게 달았다. 손에 쥐면 따끈하다.', from: '폭염 날 자두 따기', when: (c) => c.weather === 'heat' },
  pear: { name: '달빛 배', desc: '보름달 빛을 그대로 머금어 어둠 속에서 은은하게 빛난다.', from: '계절 15일 (보름) 배 따기', when: (c) => c.dayOfSeason === 15 },
  persimmon: { name: '까치밥 감', desc: '가을 끝까지 나무에 남겨 둔 마지막 감. 까치가 찜해 두었다.', from: '가을 마지막 주 감 따기', when: (c) => c.season === '가을' && lastWeek(c) },
  lemon: { name: '번개 레몬', desc: '폭풍 속 번개를 먹고 자랐다. 혀끝이 찌릿할 만큼 시다.', from: '폭풍 날 레몬 따기', when: (c) => c.weather === 'storm' },
  // ---------- 물고기 ----------
  carp: { name: '봄비 붕어', desc: '봄비에 물이 불어나면 거슬러 올라온다. 비늘에 빗방울 무늬.', from: '봄 비 오는 날 붕어 낚기', when: (c) => c.rain && c.season === '봄' },
  trout: { name: '폭포 송어', desc: '물살 센 곳만 골라 사는 송어. 지느러미가 칼처럼 단단하다.', from: '물고기가 모이는 자리에서 송어 낚기', when: (c) => !!c.hot },
  salmon: { name: '귀향 연어', desc: '계절 끝에 고향 물로 돌아왔다. 먼 바다의 지도가 비늘에 새겨졌다.', from: '가을 마지막 주 연어 낚기', when: (c) => c.season === '가을' && lastWeek(c) },
  smelt: { name: '얼음꽃 빙어', desc: '눈 오는 날 얼음 구멍으로 올라왔다. 몸이 투명한 얼음 같다.', from: '눈 오는 날 빙어 낚기', when: snow },
  goldfish: { name: '무지개 금붕어', desc: '무지개가 호수에 비친 날 태어났다. 꼬리가 일곱 빛깔.', from: '무지개 뜬 날 금붕어 낚기', when: (c) => c.weather === 'rainbow' },
  catfish: { name: '장마 메기', desc: '여름비가 내리면 수염으로 비를 부른다. 흙탕물의 왕.', from: '여름 비 오는 날 메기 낚기', when: (c) => c.rain && c.season === '여름' },
  eel: { name: '달빛 장어', desc: '보름달 밤에만 물 위로 올라온다. 몸에서 은빛이 흐른다.', from: '계절 15일 (보름) 장어 낚기', when: (c) => c.dayOfSeason === 15 },
  puffer: { name: '먹보 복어', desc: '지렁이를 너무 먹어서 동그래졌다. 배가 빵빵하다.', from: '지렁이 미끼로 복어 낚기', when: (c) => c.bait === 'worm' },
  seahorse: { name: '반짝 해마', desc: '반짝이는 미끼를 쫓아왔다. 몸 전체가 보석처럼 빛난다.', from: '반짝이 미끼로 해마 낚기', when: (c) => c.bait === 'shiny' },
  jellyfish: { name: '안개 해파리', desc: '안개와 물의 경계에서 떠다닌다. 어디까지가 몸인지 모른다.', from: '안개 낀 날 해파리 낚기', when: (c) => c.weather === 'fog' },
  octopus: { name: '비 문어', desc: '빗소리를 좋아해 비 오는 날만 먹물 대신 무지개를 뿜는다.', from: '비 오는 날 문어 낚기 (겨울 빼고)', when: rainy },
  ray: { name: '뙤약볕 가오리', desc: '폭염에 수면 가까이 올라와 햇볕을 쬔다. 등이 붉게 그을렸다.', from: '폭염 날 가오리 낚기', when: (c) => c.weather === 'heat' },
  angler: { name: '한밤 아귀', desc: '지칠 때까지 낚시한 사람에게만 초롱을 비춘다.', from: '기력 20 이하일 때 아귀 낚기', when: (c) => c.stamina <= 20 },
  sunfish: { name: '한여름 개복치', desc: '맑은 여름날 수면에 누워 햇볕을 쬔다. 세상 느긋하다.', from: '여름 맑은 날 개복치 낚기', when: (c) => c.season === '여름' && !c.rain && c.weather === null },
  shark: { name: '대회 상어', desc: '낚시 대회 날이면 어디선가 나타나 판을 뒤집는다.', from: '낚시 대회 날 상어 낚기', when: (c) => !!c.tourney },
  merfish: { name: '마법 비늘 물고기', desc: '마법 미끼 냄새에 비늘이 주문처럼 빛난다.', from: '마법 미끼로 비늘 물고기 낚기', when: (c) => c.bait === 'magic' },
  seadrake: { name: '폭풍 바다뱀', desc: '폭풍이 몰아치면 파도를 타고 올라온다. 눈에서 번개가 친다.', from: '폭풍 날 바다뱀 새끼 낚기', when: (c) => c.weather === 'storm' },
  mermaid: { name: '계절의 인어', desc: '계절이 바뀌는 마지막 날에만 노래를 부르러 온다.', from: '계절 마지막 날 (28일) 인어 낚기', when: (c) => c.dayOfSeason === 28 },
}

export const hasSig = (p: ProduceId): p is SigProduce => p in SIGS
/** 이번에 고유 등급이 나오는지. grown: 그 작물을 거둔 횟수. */
export const rollSig = (p: ProduceId, grown: number, ctx: SigCtx, r = Math.random()) => hasSig(p) && grown >= SIG_FROM && SIGS[p].when(ctx) && r < SIG_CHANCE
