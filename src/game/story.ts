// 왕국 이야기: 성섬을 열면 1장이 시작되고, 작위가 오를 때마다 다음 장이 열린다.
// 장마다 왕실 사람들의 이야기를 읽고, 부탁받은 물건을 바치면 상을 받고 다음 장으로 넘어간다.
// 줄거리: 성 안뜰 왕실 정원이 해마다 시들어 간다. 농부가 귀한 작물과 요리 · 물약으로 정원을 되살린다.

import { ROYALS, type Need } from './castle'

export type Speaker = 'king' | 'queen' | 'prince' | 'narr'
export type Chapter = { title: string; lines: { who: Speaker; text: string }[]; needs: Need[]; gold: number; diamonds: number; after: string }

export const SPEAKER_NAME: Record<Speaker, string> = { king: ROYALS.king.name, queen: ROYALS.queen.name, prince: ROYALS.prince.name, narr: '' }

/** i 장은 작위 i (0 = 작위 없음) 부터 읽을 수 있다. */
export const CHAPTERS: Chapter[] = [
  {
    title: '1장 · 시든 정원',
    lines: [
      { who: 'narr', text: '열기구에서 내리자, 왕이 직접 마중을 나와 있었다.' },
      { who: 'king', text: '어서 오게, 하늘섬의 농부여. 그대 소문은 성 안까지 들려왔다네.' },
      { who: 'king', text: '부끄러운 이야기지만… 성 안뜰의 왕실 정원이 해마다 시들고 있네. 올해는 꽃 한 송이 피지 않았지.' },
      { who: 'king', text: '먼저 정원 일꾼들이 먹을 양식을 부탁하네. 배가 불러야 땅도 돌보지 않겠나.' },
    ],
    needs: [{ kind: 'produce', id: 'potato', grade: 0, n: 10 }, { kind: 'produce', id: 'wheat', grade: 0, n: 10 }],
    gold: 500,
    diamonds: 1,
    after: '일꾼들이 기운을 차렸다. 왕이 고개를 끄덕였다. "그대라면 믿을 수 있겠군."',
  },
  {
    title: '2장 · 왕자의 호기심',
    lines: [
      { who: 'prince', text: '당신이 그 농부군요! 저, 부탁이 있어요. 아버지한텐 비밀이에요.' },
      { who: 'prince', text: '책에서 봤는데, 솜씨 좋은 농부가 키운 작물은 보통 것과 빛깔부터 다르대요. 정말이에요?' },
      { who: 'prince', text: '진짜라면 보여 주세요! 최상급 감자랑 당근이 제일 궁금해요.' },
    ],
    needs: [{ kind: 'produce', id: 'potato', grade: 2, n: 2 }, { kind: 'produce', id: 'carrot', grade: 1, n: 2 }, { kind: 'art', id: 'bread', n: 3 }],
    gold: 800,
    diamonds: 3,
    after: '왕자는 반짝이는 감자를 들고 성 안을 뛰어다녔다. "봐요! 진짜예요! 정원에도 이런 걸 심으면 돼요!"',
  },
  {
    title: '3장 · 여왕의 씨앗 주머니',
    lines: [
      { who: 'queen', text: '왕자가 그대 이야기를 하루 종일 하더군요. 고마워요.' },
      { who: 'queen', text: '사실 그 정원은 제 어머니가 가꾸시던 곳이에요. 어머니의 씨앗 주머니가 있었는데, 오래전에 잃어버렸죠.' },
      { who: 'queen', text: '주머니는 대장간 뒤 상자에 있을 거라는 소문이 있어요. 대장장이에게 쇠를 가져다주면 상자를 열어 준다는군요.' },
      { who: 'queen', text: '…그리고, 어머니가 좋아하시던 딸기 케이크를 한 번만 다시 맛보고 싶어요.' },
    ],
    needs: [{ kind: 'ore', id: 'iron', n: 5 }, { kind: 'dish', id: 'strawberry_cake', n: 1 }],
    gold: 1200,
    diamonds: 3,
    after: '낡은 주머니 속에는 이름 모를 씨앗 세 알이 들어 있었다. 여왕는 케이크를 한 입 먹고 조용히 웃었다.',
  },
  {
    title: '4장 · 마법사의 진단',
    lines: [
      { who: 'king', text: '여왕의 씨앗을 심었는데 싹이 트지 않네. 궁정 마법사 말로는 흙에 마력이 다 말라 버렸다는군.' },
      { who: 'king', text: '성장 물약과 원석으로 흙을 되살릴 수 있다고 하네.' },
      { who: 'prince', text: '그리고 희귀 순무! 마법사님이 희귀한 순무를 흙에 묻으면 마력이 돈대요!' },
    ],
    needs: [{ kind: 'potion', id: 'growth_potion', n: 2 }, { kind: 'ore', id: 'gem', n: 1 }, { kind: 'produce', id: 'turnip', grade: 3, n: 1 }],
    gold: 2000,
    diamonds: 5,
    after: '흙에서 희미한 빛이 났다. 다음 날 아침, 씨앗 하나에서 작은 싹이 올라왔다.',
  },
  {
    title: '5장 · 정원 축제 준비',
    lines: [
      { who: 'queen', text: '싹이 텄어요! 어머니 시절처럼, 정원에서 작은 축제를 열고 싶어요.' },
      { who: 'queen', text: '손님들께 낼 음식이 필요해요. 최상급 수박과 호박, 연어 스테이크, 그리고 치즈를요.' },
      { who: 'king', text: '왕실 요리사들은 그대 재료가 아니면 안 된다고 버티더군. 허허.' },
    ],
    needs: [{ kind: 'produce', id: 'watermelon', grade: 2, n: 2 }, { kind: 'produce', id: 'pumpkin', grade: 2, n: 2 }, { kind: 'dish', id: 'salmon_steak', n: 2 }, { kind: 'art', id: 'cheese', n: 3 }],
    gold: 3000,
    diamonds: 5,
    after: '정원에 등불이 걸리고 음악이 흘렀다. 광장 사람들도 초대되어, 음유시인이 밤새 노래했다.',
  },
  {
    title: '6장 · 별의 씨앗',
    lines: [
      { who: 'prince', text: '축제 날 밤에 봤어요. 여왕님 씨앗 중 마지막 하나가 별처럼 빛나는 걸!' },
      { who: 'queen', text: '어머니 일기에 적혀 있었어요. "별의 씨앗은 밤하늘을 닮은 열매를 곁에 두어야 깨어난다."' },
      { who: 'king', text: '희귀한 가지와 포도, 그리고 꿈의 물약이라… 그대만이 구할 수 있을 걸세.' },
    ],
    needs: [{ kind: 'produce', id: 'eggplant', grade: 3, n: 1 }, { kind: 'produce', id: 'grape', grade: 3, n: 1 }, { kind: 'potion', id: 'dream_potion', n: 1 }],
    gold: 5000,
    diamonds: 8,
    after: '별의 씨앗이 깨어나, 하룻밤 사이에 은빛 나무로 자랐다. 왕국 사람들이 모두 정원으로 몰려왔다.',
  },
  {
    title: '7장 · 다시 피어난 정원',
    lines: [
      { who: 'king', text: '그대가 처음 열기구에서 내리던 날이 생각나는군. 그때 정원엔 꽃 한 송이 없었지.' },
      { who: 'queen', text: '이제 정원은 어머니 시절보다 더 아름다워요. 마지막으로, 정원 한가운데 둘 수확물을 부탁해도 될까요?' },
      { who: 'prince', text: '희귀 호박이요! 그리고 무지개 과일 타르트! 금으로 만든 이름표도 달아요!' },
    ],
    needs: [{ kind: 'produce', id: 'pumpkin', grade: 3, n: 3 }, { kind: 'dish', id: 'rainbow_tart', n: 1 }, { kind: 'ore', id: 'gold', n: 5 }],
    gold: 10000,
    diamonds: 20,
    after: '정원 한가운데 금빛 이름표가 걸렸다. "하늘섬 농부의 정원". 왕국 이야기는 여기서 끝나지만, 농부의 하루는 내일도 이어진다.',
  },
]

/** 지금 읽을 장 (done 장을 마친 뒤, 작위가 모자라면 null, 다 끝났으면 -1). */
export function chapterNow(done: number, rank: number): number | null {
  if (done >= CHAPTERS.length) return -1
  return rank >= done ? done : null
}

// 하늘섬 이야기 (큰 줄기 · 섬 소동극) 는 tales.ts.
export { MAIN, TALES, taleOf, talesStatus } from './tales'
