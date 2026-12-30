// 하늘섬 이야기: "농사 좀 지으러 왔는데 왜 다들 나한테 이상한 걸 부탁하지?"
// 농부는 조용히 살고 싶어서 아무도 없는 하늘섬으로 이사 왔다. 그런데 키운 작물이 하필 레어하게 잘 나오는 바람에 소문이 퍼지고,
// 하늘섬마다 사고뭉치 이웃들이 황당한 부탁을 들고 찾아온다.
// 큰 줄기 (MAIN): 이사 → 소문 → 줄 서는 이웃들 → 유명해져 버림 → 왕실의 호출 (성섬의 왕국 이야기로 이어진다).
// 섬 소동극 (TALES): 섬에 다리를 놓으면 그 섬의 사고뭉치 이웃이 황당한 부탁을 들고 온다. 부탁한 것을 주면 끝나고 상을 받는다.

import type { Island } from '../assets'
import type { Need } from './castle'
import type { SpriteName } from './data'

/** 대사 한 줄: narr 는 해설 (가운데 기울임), me 는 농부의 속마음, 나머지는 그림 + 이름. */
export type TaleLine = { who: 'narr' } | { who: 'me' } | { who: SpriteName; name: string }
export type Line = TaleLine & { text: string }

/* ---------- 큰 줄기 ---------- */

export type MainBeat = { title: string; lines: Line[]; gold: number; diamonds: number; /** 열리는 조건 설명 (아직 안 열렸을 때 보여 준다). */ hint: string }
/** 조건: 0 처음부터 · 1 희귀 작물을 처음 거둠 · 2 다리를 셋 놓음 · 3 소동극 다섯 · 4 성섬. */
export const MAIN: MainBeat[] = [
  {
    title: '0장 · 조용히 살고 싶었다',
    hint: '',
    gold: 100,
    diamonds: 1,
    lines: [
      { who: 'narr', text: '구름 위 작은 하늘섬. 이웃도 없고, 시끄러운 사람도 없고, 부탁하는 사람도 없다.' },
      { who: 'me', text: '완벽해. 여기서 감자나 키우면서 조용히 살아야지.' },
      { who: 'narr', text: '농부는 씨앗을 심었다. 그게 모든 소동의 시작이었다.' },
    ],
  },
  {
    title: '1장 · 반짝이는 감자의 소문',
    hint: '희귀 작물을 처음 거두면 열려요.',
    gold: 300,
    diamonds: 2,
    lines: [
      { who: 'narr', text: '평범하게 심었는데, 반짝반짝 빛나는 작물이 나왔다.' },
      { who: 'me', text: '…이거 먹어도 되는 건가?' },
      { who: 'npc_innkeeper', name: '여관 주인', text: '세상에, 진짜였어! 하늘섬 끝에 반짝이는 작물을 키우는 농부가 산다는 소문!' },
      { who: 'npc_innkeeper', name: '여관 주인', text: '벌써 광장에 다 퍼졌어. 아, 내가 퍼뜨렸어. 미안. 근데 하나만 줘 봐.' },
      { who: 'me', text: '조용히 살려고 했는데.' },
    ],
  },
  {
    title: '2장 · 문 앞에 줄 선 이웃들',
    hint: '다리를 세 개 놓으면 열려요.',
    gold: 600,
    diamonds: 3,
    lines: [
      { who: 'narr', text: '아침에 문을 열자, 이웃들이 부탁 쪽지를 들고 줄을 서 있었다.' },
      { who: 'npc_knight', name: '기사', text: '농부여! 기사로서 명하노니… 아니, 부탁하노니. 섬마다 해결 못 한 일이 쌓여 있소.' },
      { who: 'npc_knight', name: '기사', text: '나도 도우려 했으나, 젖소와 협상하는 법은 기사 수련에 없었소.' },
      { who: 'me', text: '젖소랑 협상을 왜 해요?' },
    ],
  },
  {
    title: '3장 · 해결사가 되어 버렸다',
    hint: '섬 이야기를 다섯 개 마치면 열려요.',
    gold: 1200,
    diamonds: 5,
    lines: [
      { who: 'narr', text: '광장 게시판에 큼지막한 벽보가 붙었다. 「무엇이든 해결해 드립니다 — 하늘섬 농부」' },
      { who: 'me', text: '이거 누가 붙였어요?' },
      { who: 'npc_mage', name: '마법사', text: '내가 붙였소. 그대 덕에 분수도, 젖소도, 바위도 기분이 좋아졌으니 말이오.' },
      { who: 'npc_healer', name: '치유사', text: '농부님 오고 나서 섬이 훨씬 시끌벅적해졌어요. 좋은 뜻으로요!' },
      { who: 'me', text: '…조용히 사는 건 글렀구나. 그래도 나쁘진 않네.' },
    ],
  },
  {
    title: '4장 · 왕실의 호출',
    hint: '성섬에 가면 열려요.',
    gold: 1500,
    diamonds: 5,
    lines: [
      { who: 'narr', text: '금빛 편지가 날아왔다. 「왕실로 와 주시오. 아주 은밀하고 급한 부탁이 있소.」' },
      { who: 'npc_king', name: '왕', text: '그대가 소문의 해결사 농부로군. 이건 왕국의 운명이 걸린 일이네.' },
      { who: 'npc_prince', name: '왕자', text: '아버지, 그냥 말씀하세요. 정원 시든 거 아버지가 물을 깜빡해서잖아요.' },
      { who: 'npc_king', name: '왕', text: '…쉿. 자세한 건 「왕국 이야기」에서 하세.' },
      { who: 'me', text: '왕도 이상한 부탁을 하는구나.' },
    ],
  },
]

/* ---------- 섬 소동극 ---------- */

export type Tale = { id: string; island: Island; title: string; lines: Line[]; needs: Need[]; gold: number; diamonds: number; after: string }

export const TALES: Tale[] = [
  {
    id: 'plaza_fountain',
    island: 'plaza',
    title: '소원 분수의 파업',
    gold: 300,
    diamonds: 1,
    needs: [{ kind: 'produce', id: 'strawberry', grade: 0, n: 5 }],
    after: '분수는 딸기를 우물우물 먹고 다시 물을 뿜기 시작했다. "좋아, 오늘부터 영업 재개!" …분수가 말을 했다.',
    lines: [
      { who: 'narr', text: '광장에 가 보니 소원 분수 앞에 팻말이 붙어 있었다. 「오늘은 영업 끝」' },
      { who: 'npc_innkeeper', name: '여관 주인', text: '큰일이야. 다들 소원을 너무 많이 빌어서 분수가 파업을 했어.' },
      { who: 'npc_innkeeper', name: '여관 주인', text: '동전은 질렸대. 상큼한 게 먹고 싶대. 분수가. 분수가 말이야.' },
      { who: 'narr', text: '분수에서 꼬르륵 소리가 났다.' },
    ],
  },
  {
    id: 'orchard_contest',
    island: 'orchard',
    title: '누가 제일 예쁜 나무?',
    gold: 500,
    diamonds: 1,
    needs: [{ kind: 'produce', id: 'apple', grade: 0, n: 3 }, { kind: 'produce', id: 'cherry', grade: 0, n: 3 }],
    after: '사과와 앵두를 나란히 놓자 두 나무가 동시에 외쳤다. "역시 내가 더 예쁘지?" 결국 공동 1등. 둘 다 만족했다.',
    lines: [
      { who: 'narr', text: '과수원에 들어서자 사과나무와 앵두나무가 잎을 바르르 떨며 서로를 노려보고 있었다.' },
      { who: 'npc_healer', name: '치유사', text: '어제부터 저래요. 누가 더 예쁜 열매를 맺는지 내기했대요.' },
      { who: 'npc_healer', name: '치유사', text: '농부님이 심사해 주세요. 열매를 직접 보여 주면 승복하겠대요. …나무가요.' },
    ],
  },
  {
    id: 'ranch_strike',
    island: 'ranch',
    title: '젖소의 단식 투쟁',
    gold: 600,
    diamonds: 1,
    needs: [{ kind: 'produce', id: 'carrot', grade: 0, n: 8 }],
    after: '당근을 씹으며 젖소가 말했다. "음매. 사실 옆 우리 양이 코를 골아서 잠을 못 잤소." 양 우리를 옮기자 우유가 콸콸 나왔다.',
    lines: [
      { who: 'narr', text: '목장의 젖소가 등을 돌리고 앉아 있었다. 등에 「협상 불가」라고 적힌 쪽지가 붙어 있었다.' },
      { who: 'npc_hero', name: '용사', text: '마왕도 쓰러뜨린 나지만, 이 소는 설득을 못 하겠어.' },
      { who: 'npc_hero', name: '용사', text: '맛있는 당근이면 대화에 응한대. …소가 그렇게 말했어. 정말이야.' },
    ],
  },
  {
    id: 'mine_rock',
    island: 'mine',
    title: '말하는 바위',
    gold: 700,
    diamonds: 2,
    needs: [{ kind: 'produce', id: 'potato', grade: 0, n: 6 }, { kind: 'ore', id: 'copper', n: 3 }],
    after: '감자를 받아 든 (어떻게?) 바위가 말했다. "흠, 맛있군. 내 친구 구리들도 돌려주니 이번만 봐주지." 그 뒤로 바위는 깨질 때마다 "아야" 대신 "고맙소"라고 했다.',
    lines: [
      { who: 'narr', text: '곡괭이를 내리치자 바위에서 목소리가 났다. "아야! 지금 뭐 하는 거요!"' },
      { who: 'npc_knight', name: '기사', text: '바, 바위가 말을 하오! 기사의 명예를 걸고 이건 처음 보오!' },
      { who: 'narr', text: '바위는 배가 고파서 성격이 나빠졌다고 했다. 감자를 좋아한다고. 그리고 캐 간 구리를 좀 돌려달라고.' },
    ],
  },
  {
    id: 'fishery_mermaid',
    island: 'fishery',
    title: '인어의 고소장',
    gold: 800,
    diamonds: 2,
    needs: [{ kind: 'produce', id: 'carp', grade: 0, n: 3 }, { kind: 'art', id: 'bread', n: 2 }],
    after: '빵과 붕어를 받은 인어는 고소를 취하했다. "다음엔 미끼를 좀 더 맛있는 걸로 써. 그래야 걸려 줄게." …일부러 걸린 거였다.',
    lines: [
      { who: 'narr', text: '낚싯줄을 감는데 인어가 딸려 올라와서는 두루마리를 내밀었다. 「고소장」' },
      { who: 'npc_mage', name: '마법사', text: '이건 바닷속 법에 따른 정식 고소장이오. 죄목은… "점심시간 방해".' },
      { who: 'npc_mage', name: '마법사', text: '합의금으로 빵과 붕어를 원하는군. 붕어는 인어의 반려동물 친구라오. 먹으려는 게 아니래. 아마도.' },
    ],
  },
  {
    id: 'mill_dizzy',
    island: 'mill',
    title: '어지러운 풍차',
    gold: 900,
    diamonds: 2,
    needs: [{ kind: 'produce', id: 'wheat', grade: 0, n: 15 }],
    after: '밀을 가득 넣자 풍차가 다시 힘차게 돌기 시작했다. "역시 일할 게 있어야 덜 어지럽다니까!" …일이 없어서 어지러웠던 거였다.',
    lines: [
      { who: 'narr', text: '풍차 날개가 이상하게 비틀비틀 돌고 있었다.' },
      { who: 'npc_alchemist', name: '연구가', text: '진단 결과… 풍차가 멀미를 해요. 너무 오래 헛돌아서요.' },
      { who: 'npc_alchemist', name: '연구가', text: '처방은 간단해요. 밀을 잔뜩 먹이면 돼요. 할 일이 생기면 정신이 든대요.' },
    ],
  },
  {
    id: 'village_soup',
    island: 'village',
    title: '요리사의 비밀 수프',
    gold: 700,
    diamonds: 2,
    needs: [{ kind: 'produce', id: 'carrot', grade: 0, n: 5 }, { kind: 'produce', id: 'potato', grade: 0, n: 5 }],
    after: '완성된 수프를 한 입 먹은 요리사가 눈물을 흘렸다. "이 맛이야… 그냥 야채 수프였구나." 비밀 재료는 정성이었다. 그리고 소금.',
    lines: [
      { who: 'npc_cook', name: '요리사', text: '어릴 때 할머니가 끓여 주던 전설의 수프가 있어요. 비밀 재료가 들어간대요.' },
      { who: 'npc_cook', name: '요리사', text: '용의 비늘? 달빛 이슬? 아니면 무지개 한 조각? 뭘까요?' },
      { who: 'narr', text: '레시피 쪽지 뒷면에 작게 적혀 있었다. 「당근 다섯, 감자 다섯」' },
    ],
  },
  {
    id: 'market_war',
    island: 'market',
    title: '시장의 가격 전쟁',
    gold: 1000,
    diamonds: 3,
    needs: [{ kind: 'produce', id: 'tomato', grade: 1, n: 2 }, { kind: 'art', id: 'jam', n: 2 }],
    after: '고급 토마토와 잼으로 차린 "농부 특선 세트"가 대박이 났다. 두 가게 주인은 싸움을 멈추고 같이 팔기로 했다. 이름은 「싸우지 마 세트」.',
    lines: [
      { who: 'narr', text: '시장 한가운데서 두 가게가 서로 값을 내리고 있었다. "1골드!" "0.5골드!" "공짜에 덤!"' },
      { who: 'npc_hero', name: '용사', text: '이대로면 둘 다 망해. 손님들은 좋아하지만.' },
      { who: 'npc_hero', name: '용사', text: '둘이 싸우지 않게 아무도 못 따라 할 특별한 상품을 만들어 주자. 고급 토마토랑 잼이면 될 거야.' },
    ],
  },
]
export const taleOf = (id: string) => TALES.find((t) => t.id === id)

/** 지금 읽을 큰 줄기 장 (없으면 null) 과 다리를 놓아 열린 섬의 소동극. */
export function talesStatus({ level, plaza, opened, rare, tales }: { level: number; plaza: number; opened: Partial<Record<Island, boolean>>; rare: boolean; tales: { done: string[]; main: number } }) {
  const isleOpen = (i: Island) => (i === 'farm' ? true : i === 'plaza' ? level >= plaza : !!opened[i])
  const bridges = (['orchard', 'fishery', 'ranch', 'mine', 'mill', 'castle', 'village', 'market'] as Island[]).filter(isleOpen).length
  const gates = [true, rare, bridges >= 3, tales.done.length >= 5, !!opened.castle]
  const mainNow = tales.main < MAIN.length && gates[tales.main] ? tales.main : null
  return { mainNow, talesOpen: TALES.filter((t) => isleOpen(t.island)) }
}
