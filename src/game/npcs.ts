// 소문 속 손님들. 처음엔 익명으로 소문만 남기다가(무시 / 관심), 명성이 오르면 거래를 신청한다.
// 수락하면 그때부터 작물 의뢰를 보낸다.

import type { ProduceId, SellGrade } from './data'

export type NpcId = 'innkeeper' | 'mage' | 'knight' | 'healer' | 'hero'
export type Mood = 'cold' | 'warm'
export type NpcStatus = 'anon' | 'requested' | 'accepted' | 'declined'

export type Npc = {
  name: string
  /** 익명일 때 쓰는 직업 이름. */
  job: string
  /** 관심을 보일 때의 익명 표시. 무시할 때는 `익명의 ${job}`. */
  warmLabel: string
  /** 이 명성에 닿으면 거래 신청이 온다. */
  fame: number
  lines: Record<Mood, string[]>
  /** 거래 신청 편지. */
  letter: string
  /** 의뢰 성향: 등급 후보, 수량 범위, 판매가 대비 보상 배수. */
  order: { grades: SellGrade[]; qty: [number, number]; rewardMul: number; say: string }
}

export const NPCS: Record<NpcId, Npc> = {
  innkeeper: {
    name: '주점 주인 바르톡',
    job: '주점 주인',
    warmLabel: '밭 쪽을 힐끔거리는 주점 주인',
    fame: 20,
    lines: {
      cold: ['그 언덕 밭 말이야? 잡초 밭인 줄 알았지.', '농부가 가져온 감자? 우리 주점엔 안 받아.', '흙 묻은 손으로 주점 문 열지 말라고 해.'],
      warm: ['요즘 언덕 농부 작물 찾는 손님이 늘었어.', '그 집 감자로 끓인 수프, 솔직히 맛있더군.', '재료 납품처를 바꿔 볼까 고민 중이야.'],
    },
    letter:
      '솔직히 처음엔 잡초 밭이라고 떠들고 다녔네. 미안하게 됐어. 그런데 손님들이 자꾸 자네 작물을 찾아. 우리 주점에 작물을 꾸준히 대 줄 수 있겠나?',
    order: { grades: [0, 0, 0, 1], qty: [4, 8], rewardMul: 1.3, say: '손님상에 올릴 거야. 넉넉히 부탁하네.' },
  },
  mage: {
    name: '마법사 셀린',
    job: '마법사',
    warmLabel: '내 밭에 호기심이 생긴 마법사',
    fame: 45,
    lines: {
      cold: ['마나도 없이 흙만 만지다니, 참 한가하네.', '농부? 마탑에선 그런 직업 이름도 안 들어 봤어.', '감자로 뭘 하겠다는 건지 모르겠네.'],
      warm: ['그 밭 근처를 지나가면 마나가 살짝 흔들려.', '…혹시 그 작물, 달빛을 받으면 빛나지 않나?', '연구 재료로 쓸 만한 작물이 있을지도 몰라.'],
    },
    letter:
      '처음엔 비웃었던 거 인정할게요. 그런데 그쪽 밭 작물에서 이상한 마나가 느껴져요. 연구용으로 좋은 작물을 꾸준히 받고 싶어요. 거래해 줄래요?',
    order: { grades: [0, 0, 1, 2], qty: [1, 3], rewardMul: 1.8, say: '연구에 쓸 거예요. 평소엔 아무거나, 가끔은 특별한 걸로요.' },
  },
  knight: {
    name: '기사 로웰',
    job: '기사',
    warmLabel: '내 밭에 호기심이 생긴 기사',
    fame: 80,
    lines: {
      cold: ['농사로 왕국을 지킬 수 있나? 검을 들어라.', '훈련장 옆에 밭이라니, 냄새나 나겠군.', '병사 식량은 보급소에서 받는다.'],
      warm: ['원정대가 그 밭 작물을 먹고 힘이 났다더군.', '…빵이 이렇게 든든할 줄이야.', '보급 담당에게 그 농부 이름을 물어봤다.'],
    },
    letter: '검이 아닌 괭이를 업신여긴 걸 사과하오. 기사단 원정 식량을 맡아 줄 농부를 찾고 있소. 그대와 거래하고 싶소.',
    order: { grades: [0, 0, 1], qty: [3, 6], rewardMul: 1.5, say: '원정 식량이오. 기한을 지켜 주시오.' },
  },
  healer: {
    name: '힐러 미라',
    job: '힐러',
    warmLabel: '밭에 자꾸 들르는 힐러',
    fame: 120,
    lines: {
      cold: ['흙 만지는 일보다 치유 주문이 더 급해요.', '농부님 손에 굳은살… 다치기 전에 쉬세요.', '약초도 아닌 작물엔 관심 없어요.'],
      warm: ['어제 먹은 감자 수프, 그 농부네 감자래요.', '그 집 작물을 먹은 환자들 회복이 빨라요.', '치유 물약에 넣어 보고 싶은 작물이 있어요.'],
    },
    letter: '처음엔 그냥 농부라고만 생각했어요. 그런데 환자들이 그 작물을 먹고 금방 나았어요. 치유원에 작물을 대 주실 수 있을까요?',
    order: { grades: [0, 0, 1], qty: [2, 4], rewardMul: 1.7, say: '환자들 식사에 쓸 거예요.' },
  },
  hero: {
    name: '용사 아렌',
    job: '용사',
    warmLabel: '은근히 밭을 지켜보는 용사',
    fame: 180,
    lines: {
      cold: ['농부? 그것도 전직 가능한 직업이었어?', '마왕 잡는 데 감자가 무슨 소용이야.', '파티에 농부 자리는 없어.'],
      warm: ['…뭐, 맛은 인정한다.', '원정 전에 그 밭 작물을 챙기라고 동료가 그러더군.', '농부도 꽤 하는데?'],
    },
    letter: '농부 따위라고 했던 거, 취소할게. 마왕 토벌 원정에 네 작물이 필요해. 최고급으로. 거래하자.',
    order: { grades: [2], qty: [1, 2], rewardMul: 2.2, say: '최고급만 받는다.' },
  },
}

export const NPC_IDS = Object.keys(NPCS) as NpcId[]

/** 소문에 표시할 이름: 거래 신청 전엔 익명 (무시/관심에 따라), 신청 후엔 실명. */
export function npcLabel(id: NpcId, mood: Mood, status: NpcStatus) {
  const n = NPCS[id]
  if (status !== 'anon') return n.name
  return mood === 'warm' ? n.warmLabel : `익명의 ${n.job}`
}

/** 명성이 신청 기준에 가까울수록 관심(warm) 소문이 많아진다. */
export const warmChance = (id: NpcId, fame: number) => Math.min(0.85, 0.1 + (fame / NPCS[id].fame) * 0.6)

export type NpcState = { status: NpcStatus; history: { day: number; mood: Mood; text: string }[] }
export const HISTORY_MAX = 20

export const initialNpcs = (): Record<NpcId, NpcState> =>
  Object.fromEntries(NPC_IDS.map((id) => [id, { status: 'anon', history: [] }])) as unknown as Record<NpcId, NpcState>

export type Order = {
  id: number
  npc: NpcId
  crop: ProduceId
  grade: SellGrade
  qty: number
  reward: number
  fame: number
  daysLeft: number
}

/** 소문 창 탭. 새 내용이 오면 탭과 소문 버튼에 주황 점이 뜬다. */
export type RumorTab = 'town' | 'requests' | 'trades'
export const RUMOR_TABS: { id: RumorTab; label: string }[] = [
  { id: 'town', label: '마을소문' },
  { id: 'requests', label: '거래신청' },
  { id: 'trades', label: '작물거래' },
]
export type Unseen = Record<RumorTab, boolean>
