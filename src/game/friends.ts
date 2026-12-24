// 광장 사람들과 친해지기: 하루 한 번 선물을 건네면 마음(♥)이 쌓인다. ♥ 2 · 4 · 5 에 그 사람의 이야기가 열리고 선물을 받는다.
// 좋아하는 것 +1, 무척 좋아하는 것 +3, 교배종은 누구나 +3 (가장 좋아하는 교배종은 +5).

import type { FolkId } from '../assets'
import type { Want } from './castle'
import type { HybridId } from './hybrids'
import type { ProduceId } from './data'
import type { ArtisanId } from './mill'
import type { OreId } from './mine'
import type { RecipeId } from './companions'

export type Gift = Want
export type Friend = { points: number; giftDay: number; /** 읽은 이야기 수 (0~3). */ read: number }
export const emptyFriends = (): Partial<Record<FolkId, Friend>> => ({})
export const newFriend = (): Friend => ({ points: 0, giftDay: 0, read: 0 })

export const HEART_POINTS = 5
export const MAX_HEARTS = 5
export const heartsOf = (f?: Friend) => Math.min(MAX_HEARTS, Math.floor((f?.points ?? 0) / HEART_POINTS))
/** 이야기가 열리는 ♥ 와 그때 받는 선물. */
export const STORY_HEARTS = [2, 4, 5] as const
export const STORY_REWARD = [{ gold: 300 }, { diamonds: 3 }, { diamonds: 5 }] as const
/** 지금 읽을 수 있는 이야기 수. */
export const storiesOpen = (f?: Friend) => STORY_HEARTS.filter((h) => heartsOf(f) >= h).length

const P = (id: ProduceId): Want => ({ kind: 'produce', id, grade: 0 })
const A = (id: ArtisanId): Want => ({ kind: 'art', id })
const D = (id: RecipeId): Want => ({ kind: 'dish', id })
const O = (id: OreId): Want => ({ kind: 'ore', id })
const Po = (id: RecipeId): Want => ({ kind: 'potion', id })

type Folk = { loves: Want[]; likes: Want[]; hybrid: HybridId; stories: [string, string, string][] }

export const FRIENDS: Record<FolkId, Folk> = {
  guard: {
    loves: [A('bread'), D('trout_plate'), Po('stamina_potion')],
    likes: [P('potato'), P('wheat'), P('carrot'), P('apple')],
    hybrid: 'honey_potato',
    stories: [
      ['사실 저, 밤에 근무 서는 게 무서워요.', '까마귀 소리만 들려도 깜짝 놀라거든요.', '농부님 빵 냄새를 맡으면 이상하게 용기가 나요. 이거, 받아 주세요.'],
      ['예전에 기사 시험에 떨어졌어요. 그래서 경비병이 됐죠.', '그런데 요즘은 이 자리가 좋아요. 광장 사람들 얼굴을 매일 보니까요.', '농부님도 매일 와 주시잖아요. 그게 제일 좋아요.'],
      ['오늘부터 농부님은 제 "지켜야 할 사람" 목록 맨 위예요!', '…목록이라고 해 봤자 두 줄이지만요. 하나는 꼬마예요.', '충성! 언제든 부르십시오!'],
    ],
  },
  knight: {
    loves: [D('salmon_steak'), Po('brave_potion'), O('iron')],
    likes: [P('salmon'), P('trout'), P('corn'), A('cheese')],
    hybrid: 'sun_pumpkin',
    stories: [
      ['젊을 적 나는 용과 싸우러 북쪽 산에 갔었소.', '용은 없었고, 굶주린 마을만 있었지. 그때 깨달았소. 칼보다 곡식이 사람을 구한다는 걸.', '그대 같은 농부를 보면 그때가 떠오르는구려.'],
      ['갑옷 안쪽에 작은 주머니가 있소. 고향 밀알 한 줌이 들어 있지.', '언젠가 은퇴하면 그걸 심을 생각이오.', '…그대 밭 한 귀퉁이를 빌려줄 수 있겠소? 하하, 농담이오. 반쯤은.'],
      ['기사단의 맹세에 한 줄을 보태었소. "농부의 밭을 지킨다."', '왕께도 말씀드렸지. 허락하셨소.', '이제 그대는 기사단의 벗이오. 이 증표를 받아 주시오.'],
    ],
  },
  merchant: {
    loves: [O('gold'), A('jam'), Po('shine_potion')],
    likes: [P('grape'), P('peach'), P('cherry'), O('copper')],
    hybrid: 'marble_melon',
    stories: [
      ['흐흐, 선물이라니. 장사꾼한테 공짜만큼 무서운 게 없는데.', '…그래도 고맙네. 진심이야. 이건 덤일세.', '다음에 좋은 물건 들어오면 제일 먼저 알려 주지.'],
      ['사실 난 원래 바닷가 어부 집 아들이었어.', '배가 무서워서 도망쳐 나와 장사를 시작했지. 아버지는 아직 화가 나 계실 거야.', '…가끔 어장섬에서 물고기를 사 가는 건, 그냥 그리워서야.'],
      ['결심했어. 이번 겨울엔 고향에 가 볼 거야.', '아버지 좋아하시던 물고기랑, 자네 밭 작물 한 상자 들고.', '자네 덕분이야. 이건 장사 말고, 친구로서 주는 거야.'],
    ],
  },
  child: {
    loves: [D('strawberry_cake'), P('strawberry'), A('pie')],
    likes: [P('watermelon'), P('mandarin'), P('sweetpotato'), P('cherry')],
    hybrid: 'berry_turnip',
    stories: [
      ['있잖아, 나 비밀 있어. 분수에 동전 던진 거, 사실 단추였어.', '동전이 없어서… 소원 안 이뤄지면 어떡해?', '이거 줄게. 내 보물 상자에서 꺼낸 거야. 대신 비밀 지켜!'],
      ['우리 엄마는 성에서 빨래 일을 해. 밤늦게 와.', '그래서 나 혼자 광장에서 놀아. 근데 이제 안 심심해.', '농부 누나… 형? 아무튼 와 주니까!'],
      ['나 결정했어! 커서 농부 될 거야!', '그래서 오늘부터 화분에 씨앗 심었어. 아직 안 나왔지만.', '다 크면 제일 먼저 보여 줄게! 약속!'],
    ],
  },
  mage: {
    loves: [Po('dream_potion'), O('gem'), P('mane')],
    likes: [P('grape'), P('eggplant'), P('merfish'), P('feather')],
    hybrid: 'night_eggplant',
    stories: [
      ['흐음, 이 작물에서 미약한 마력이 느껴지는군요.', '농부님 밭의 흙이 특별한 걸까요, 농부님 손이 특별한 걸까요.', '연구 자료로 쓰겠습니다. 답례로 이걸.'],
      ['저는 마법 학교에서 쫓겨났답니다. 꽃을 피우는 마법만 연구해서요.', '쓸모없다고 했죠. 전쟁에도, 돈벌이에도.', '그런데 농부님 밭을 보면, 그게 제일 쓸모 있는 마법 같아요.'],
      ['드디어 완성했어요. 씨앗을 하루 일찍 깨우는 주문이에요.', '아직 농부님 밭에만 걸리지만요. 다른 데선 영 안 되더군요.', '그러니 이건 농부님 거예요. 고마워요, 진심으로.'],
    ],
  },
  smith: {
    loves: [O('iron'), O('gold'), D('potato_pie')],
    likes: [O('copper'), P('potato'), A('bread'), P('milk')],
    hybrid: 'carrot_potato',
    stories: [
      ['허허, 대장장이한테 선물이라니. 손이 투박해서 받기가 쑥스럽구먼.', '농부 양반 낫, 다음엔 공짜로 갈아 주지.', '이것도 가져가게. 남는 거야.'],
      ['내 아버지도, 할아버지도 대장장이였네.', '근데 우리 집안은 칼은 안 만들어. 괭이랑 낫만 만들지. 그게 가훈이야.', '농부 양반 같은 사람이 있으니 이 일이 즐겁구먼.'],
      ['오래전에 만들어 둔 게 있네. 딱 맞는 주인을 기다리던 거야.', '…농부 양반이 그 주인인 것 같구먼.', '이걸로 좋은 땅 많이 일구게.'],
    ],
  },
  bard: {
    loves: [A('cheese'), P('peach'), Po('love_potion')],
    likes: [P('apple'), P('grape'), P('goatmilk'), D('apple_pie')],
    hybrid: 'grape_berry',
    stories: [
      ['오오, 선물에 대한 노래를 지어야겠군요!', '"농부가 건넨 한 알의 열매, 음유시인의 마음을 울렸네~"', '…아직 다듬는 중이에요. 대신 이걸 받아 주세요.'],
      ['저는 왕국 끝에서 끝까지 노래하며 다녔어요.', '그런데 이 광장에서 처음으로 짐을 풀었죠. 왜인지 아세요?', '여기엔 노래할 이야기가 매일 생기거든요. 농부님 이야기요.'],
      ['드디어 완성했어요. "하늘섬 농부의 노래".', '이 노래는 다른 마을에서도 부를 거예요. 농부님 이름과 함께.', '첫 공연은 농부님 앞에서. 그리고 이건 그 노래의 첫 수익이에요.'],
    ],
  },
  lady: {
    loves: [D('rainbow_tart'), A('yarn'), P('cherry')],
    likes: [P('peach'), P('strawberry'), P('wool'), D('pumpkin_porridge')],
    hybrid: 'tomaberry',
    stories: [
      ['어머, 이렇게 예쁜 걸 주시다니요.', '정원에 두고 매일 볼게요. 답례로 이걸 받아 주세요.', '다음엔 차 한잔 하러 오세요.'],
      ['사실 저는 귀족 집안 딸이지만, 정원 가꾸는 게 제일 좋아요.', '집에서는 숙녀답지 않다고 혼나요. 흙 묻은 손이라고.', '농부님은 손에 흙이 묻어도 멋지시던걸요.'],
      ['부모님께 말씀드렸어요. 저도 하늘섬에 작은 밭을 갖고 싶다고.', '놀랍게도… 허락하셨어요! 농부님 이야기를 듣고 나서요.', '농부님은 제 선생님이에요. 이건 수업료예요.'],
    ],
  },
}

/** 이 선물이 얼마나 마음에 드는지 (0 이면 줄 수 없다). */
export function giftPoints(folk: FolkId, g: Gift): number {
  const f = FRIENDS[folk]
  if (g.kind === 'hybrid') return g.id === f.hybrid ? 5 : 3
  const same = (w: Want) => w.kind === g.kind && w.id === g.id
  if (f.loves.some(same)) return 3
  if (f.likes.some(same)) return 1
  return 0
}

/* ---------- 친해지면 계속 받는 도움 ---------- */

/** ♥3 이면 절반, ♥5 이면 전부. */
export const PERK_HEARTS = [3, 5] as const
export const perkOf = (f?: Friend) => (heartsOf(f) >= 5 ? 1 : heartsOf(f) >= 3 ? 0.5 : 0)

/** 사람마다 도와주는 것: ♥3 · ♥5 일 때 설명. */
export const PERKS: Record<FolkId, [string, string]> = {
  guard: ['까마귀가 절반은 작물을 못 훔쳐 가요.', '까마귀가 작물을 훔쳐 가지 못해요.'],
  knight: ['왕실 의뢰 신임 +10%', '왕실 의뢰 신임 +20%'],
  merchant: ['창고에서 파는 값 +5%', '창고에서 파는 값 +10%'],
  child: ['가끔 아침에 작은 용돈을 갖다줘요.', '자주 아침에 작은 용돈을 갖다줘요.'],
  mage: ['교배 확률 +7%', '교배 확률 +15%'],
  smith: ['도구 강화값 −10%', '도구 강화값 −20%'],
  bard: ['광장 부탁 보상 +25%', '광장 부탁 보상 +50%'],
  lady: ['과수원 묘목값 −15%', '과수원 묘목값 −30%'],
}
/** 꼬마의 아침 용돈: 하루 확률 (♥5 기준). */
export const CHILD_GIFT_CHANCE = 0.3
