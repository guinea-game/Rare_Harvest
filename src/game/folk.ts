// 광장 사람들의 말: 누르면 저마다 제 성격대로 한마디 한다. 날씨 · 계절에 따라 하는 말이 늘어난다.

import type { FolkId } from '../assets'
import type { Special } from './weather'
import type { Need, Want } from './castle'

/** honor: 가진 훈장 중 가장 높은 것의 이름 (없으면 없음). 훈장을 받으면 사람들이 더 정중하게 대한다. */
export type FolkTalk = { season: string; rain: boolean; weather: Special | null; honor?: string; /** 왕궁 작위 이름 (기사부터): 사람들이 작위로 부른다. */ rank?: string; /** 농부 이름 · 꼬마가 부르는 호칭 ({호칭}). */ name?: string; call?: string }

type Lines = { name: string; any: string[]; honor?: string[]; rain?: string[]; season?: Partial<Record<string, string[]>>; weather?: Partial<Record<Special, string[]>> }

export const FOLK_LINES: Record<FolkId, Lines> = {
  guard: {
    name: '경비병 한스',
    honor: ['충성! {훈장}을 받으신 분이시군요. 지나가시지요!', '농부님 오시면 길을 비켜 드리라는 명을 받았습니다.'],
    any: [
      '경매장 앞은 이상 무! ...아, 농부님이시군요.',
      '근무 중엔 잡담 금지입니다. ...그래도 오늘 날씨는 좋네요.',
      '수상한 까마귀를 보시면 바로 신고해 주십시오!',
      '저 건너 성섬엔 왕실 의뢰가 붙는다더군요. 실력 좀 보여 주십시오.',
      '창 끝은 매일 닦습니다. 농부님 낫처럼요.',
    ],
    rain: ['투구에 빗물이 고여도 자리를 지킵니다. 그게 경비병이죠.'],
    weather: { storm: ['바람에 깃발이 날아가지 않게 꽉 잡고 있습니다!'], fog: ['안개 낀 날은 더 눈을 크게 뜹니다. ...잘 안 보이지만요.'] },
  },
  knight: {
    name: '기사 레온',
    honor: ['{훈장}을 받으셨다고요? 기사단에서도 이야기가 자자합니다.', '귀하의 밭이 왕국을 먹여 살리지요. 경례를 받아 주십시오.'],
    any: [
      '명예로운 농부여, 오늘도 땅을 지키는가!',
      '검보다 괭이가 세상을 더 많이 먹여 살리지. 존경하오.',
      '왕실의 신임을 얻으면 작위를 받을 수 있다오. 그대도 언젠가 기사가 되겠지.',
      '전설 등급 작물을 바치는 자는 왕국의 영웅이라오.',
      '갑옷이 무거워도 광장 산책은 거르지 않소.',
    ],
    rain: ['비에 갑옷이 녹슬까 걱정이오. 기름칠을 잔뜩 해 두었지.'],
    season: { 겨울: ['갑옷이 얼음장 같구려. 따뜻한 호박파이 한 조각이 그립소.'] },
  },
  merchant: {
    name: '상인 길버트',
    honor: ['어이쿠, {훈장} 어르신! 오늘은 특별히 모시겠습니다요.', '훈장 받은 농부님 물건이라 하면 값이 두 배로 뛰어요!'],
    any: [
      '싸게 사서 비싸게! 경매장에 좋은 작물을 맡겨 보시게.',
      '요즘 고급 등급이 금값이야. 밭을 잘 살펴봐.',
      '풍차섬 빵이 그렇게 잘 팔린다지? 밀가루부터 쟁여 두라고.',
      '금 광석? 원석? 그런 건 성에서 더 쳐준다네. 흐흐.',
      '돈 얘기 말고 할 얘기가 있나? ...없지!',
    ],
    rain: ['비 오는 날엔 손님이 적어. 대신 우산을 팔아 볼까?'],
    season: { 가을: ['가을엔 호박이 잘 팔려. 호박파이는 더 잘 팔리고!'], 여름: ['수박 철이야! 시원하게 한 통 어때?'] },
  },
  child: {
    name: '꼬마 단이',
    honor: ['우와, 그거 진짜 {훈장}이에요? 한 번만 만져 봐도 돼요?', '나도 크면 농부님처럼 훈장 받을 거예요!'],
    any: [
      '농부 {호칭}! 안녕!',
      '분수에 동전 던지면 소원이 이뤄진대! 나는 강아지 갖고 싶어.',
      '나 커서 열기구 타고 성섬 갈 거다!',
      '황금 나비 봤어? 잡으면 부자 된대!',
      '술래잡기 할래? ...안 돼? 바빠? 치.',
    ],
    rain: ['비 웅덩이 첨벙첨벙! 엄마한테 혼나겠다.'],
    season: { 겨울: ['눈사람 만들었어! 농장에도 하나 있지?'], 봄: ['딸기 먹고 싶다아...'] },
    weather: { rainbow: ['무지개다! 무지개 끝에 보물 있대!'] },
  },
  mage: {
    name: '마법사 노엘',
    honor: ['{훈장}… 왕께서 아무에게나 주시는 게 아니지요. 존경합니다.', '당신의 작물엔 이제 작은 축복이 깃들어 있군요.'],
    any: [
      '흠... 그대 밭에서 마나의 기운이 느껴지는군.',
      '마나 송이는 달빛을 먹고 자라지. 소중히 다루게.',
      '마법 치어를 풀면 바닷속 전설이 자란다는 이야기가 있지.',
      '유니콘 갈기털 한 올이면 지팡이를 새로 만들 수 있다네.',
      '내 수정구슬에 그대의 미래가... 음, 밭일이 많이 보이는군.',
    ],
    rain: ['비는 하늘의 마력이 땅에 내리는 것이지.'],
    weather: { fog: ['안개 낀 날엔 마법 물고기가 더 잘 든다네. 비밀이야.'], storm: ['번개의 기운이... 오늘은 실험하기 딱 좋군!'] },
  },
  smith: {
    name: '대장장이 고든',
    honor: ['{훈장} 받은 분 연장은 내가 공짜로 손봐 드리지!', '허허, 그 훈장 테두리 세공 좀 보게. 왕궁 장인 솜씨야.'],
    any: [
      '쾅! 쾅! ...어, 왔나? 도구 손볼 거 있으면 말해.',
      '좋은 괭이는 좋은 철에서 나오지. 광산 철광석 좀 캐 와.',
      '도구를 강화하면 한 번에 여러 칸을 일굴 수 있다네.',
      '불 앞이 내 집이야. 겨울에도 반팔이지.',
      '망치질 소리가 시끄럽다고? 이게 광장의 음악이야!',
    ],
    rain: ['비 오면 화덕 불이 약해져. 오늘은 쉬엄쉬엄.'],
    season: { 겨울: ['겨울엔 다들 내 화덕 옆으로 모여들지. 허허.'] },
    weather: { heat: ['이 더위에 화덕까지... 오늘은 진짜 녹겠군.'] },
  },
  bard: {
    name: '음유시인 테오',
    honor: ['♪ {훈장}의 농부여, 하늘섬에 이름을 새기네 ♪', '새 노래 주인공으로 모셔도 될까요? 벌써 두 절이나 지었답니다.'],
    any: [
      '♪ 하늘섬 농부의 노래를 들어 보시겠소? 씨 뿌리고~ 물 주고~ ♪',
      '그대의 전설 작물 이야기는 노래 세 곡쯤 되겠군.',
      '류트 줄이 하나 끊어졌지만, 마음의 줄은 멀쩡하다오.',
      '박수는 공짜! 동전은 더 좋고!',
      '♪ 바람아 불어라 풍차야 돌아라~ ♪ 신곡이오.',
    ],
    rain: ['♪ 빗방울이 박자를 맞춰 주는군 ♪'],
    season: { 봄: ['♪ 꽃잎이 흩날리는 봄날의 광장~ ♪'], 가을: ['낙엽 밟는 소리도 훌륭한 반주지.'] },
    weather: { rainbow: ['무지개라니! 오늘 노래는 일곱 빛깔로 하겠소.'] },
  },
  lady: {
    name: '귀부인 로잘린',
    honor: ['어머, {훈장}의 주인공이시군요. 다음 다과회에 꼭 모시고 싶어요.', '왕궁에서 당신 이야기를 들었답니다. 정말 영광이에요.'],
    any: [
      '어머, 흙냄새... 아니, 좋은 의미로요. 건강한 냄새죠.',
      '성에서 열리는 다과회에 별빛 크림이 나온대요. 꼭 맛보고 싶어요.',
      '소문 들으셨어요? 공작 작위를 받은 농부가 나온다나 봐요.',
      '이 양산은 구름 양털로 만들었답니다. 가볍죠?',
      '광장 산책은 귀부인의 일과예요. 호호.',
    ],
    rain: ['비 오는 날 산책도 운치 있지요. 양산이 우산이 됐지만요.'],
    season: { 봄: ['체리꽃이 필 무렵이면 마음이 설레요.'], 겨울: ['털실 목도리가 하나 있었으면... 물레 있는 곳 아세요?'] },
  },
}

/** 지금 날씨 · 계절에 맞는 말 하나 (방금 한 말은 피한다). */
export function folkLine(id: FolkId, ctx: FolkTalk, last?: string, rnd: () => number = Math.random): string {
  // 작위를 받은 뒤로는 절반쯤 작위로 부르며 말을 건넨다.
  if (ctx.rank && rnd() < 0.5) return `${ctx.name ? `${ctx.name} ` : ''}${ctx.rank}님! ${folkLine(id, { ...ctx, rank: undefined, name: undefined }, last, rnd)}`
  // 이름을 정했으면 가끔 이름을 부르며 말을 건넨다 (꼬마는 호칭으로).
  if (ctx.name && id !== 'child' && rnd() < 0.25) return `${ctx.name}님, ${folkLine(id, { ...ctx, name: undefined }, last, rnd)}`
  return plainLine(id, ctx, last, rnd).replace('{호칭}', ctx.call ?? '누나… 형')
}

function plainLine(id: FolkId, ctx: FolkTalk, last: string | undefined, rnd: () => number): string {
  const l = FOLK_LINES[id]
  // 훈장을 받은 뒤로는 절반쯤 정중한 인사를 건넨다. {훈장} 은 가장 높은 훈장 이름.
  if (ctx.honor && l.honor?.length && rnd() < 0.5) {
    const lines = l.honor.map((s) => s.replace('{훈장}', ctx.honor!)).filter((s) => s !== last)
    if (lines.length) return lines[Math.floor(rnd() * lines.length)]
  }
  const pool = [...l.any, ...(ctx.rain ? (l.rain ?? []) : []), ...(l.season?.[ctx.season] ?? []), ...(ctx.weather ? (l.weather?.[ctx.weather] ?? []) : [])]
  const fresh = pool.filter((s) => s !== last)
  return fresh[Math.floor(rnd() * fresh.length)] ?? pool[0]
}

/* ---------- 부탁 ---------- */

/** 광장 사람의 부탁이 머무는 날. 지나면 그 사람은 다른 데로 관심을 돌린다. */
export const ERRAND_DAYS = 3
/** 부탁이 없을 때 아침마다 새 부탁이 생길 확률. */
export const ERRAND_CHANCE = 0.5
export const ERRAND_FAME = 3

export type Errand = { folk: FolkId; need: Need; gold: number; daysLeft: number }

/** 사람마다 바라는 것 (가질 수 있는 것만 실제로 부탁한다). n: 개수 범위. */
export const FOLK_WANTS: Record<FolkId, { want: Want; n: [number, number] }[]> = {
  guard: [
    { want: { kind: 'dish', id: 'potato_pie' }, n: [1, 2] },
    { want: { kind: 'art', id: 'bread' }, n: [1, 2] },
    { want: { kind: 'art', id: 'pie' }, n: [1, 1] },
    { want: { kind: 'produce', id: 'potato', grade: 0 }, n: [3, 5] },
    { want: { kind: 'produce', id: 'carrot', grade: 0 }, n: [3, 5] },
  ],
  knight: [
    { want: { kind: 'dish', id: 'salmon_steak' }, n: [1, 1] },
    { want: { kind: 'produce', id: 'wheat', grade: 1 }, n: [1, 2] },
    { want: { kind: 'produce', id: 'potato', grade: 1 }, n: [1, 2] },
    { want: { kind: 'produce', id: 'tomato', grade: 1 }, n: [1, 2] },
    { want: { kind: 'art', id: 'cheese' }, n: [1, 2] },
    { want: { kind: 'produce', id: 'salmon', grade: 0 }, n: [1, 2] },
  ],
  merchant: [
    { want: { kind: 'dish', id: 'tomato_pasta' }, n: [1, 2] },
    { want: { kind: 'produce', id: 'pumpkin', grade: 0 }, n: [4, 6] },
    { want: { kind: 'produce', id: 'corn', grade: 0 }, n: [4, 6] },
    { want: { kind: 'produce', id: 'turnip', grade: 0 }, n: [5, 8] },
    { want: { kind: 'ore', id: 'gold' }, n: [1, 3] },
    { want: { kind: 'art', id: 'flour' }, n: [2, 4] },
  ],
  child: [
    { want: { kind: 'dish', id: 'strawberry_cake' }, n: [1, 1] },
    { want: { kind: 'dish', id: 'apple_pie' }, n: [1, 1] },
    { want: { kind: 'produce', id: 'strawberry', grade: 0 }, n: [2, 4] },
    { want: { kind: 'produce', id: 'watermelon', grade: 0 }, n: [1, 1] },
    { want: { kind: 'produce', id: 'cherry', grade: 0 }, n: [2, 3] },
    { want: { kind: 'produce', id: 'peach', grade: 0 }, n: [1, 2] },
    { want: { kind: 'art', id: 'jam' }, n: [1, 1] },
  ],
  mage: [
    { want: { kind: 'ore', id: 'gem' }, n: [1, 1] },
    { want: { kind: 'produce', id: 'mane', grade: 0 }, n: [1, 1] },
    { want: { kind: 'produce', id: 'eggplant', grade: 0 }, n: [2, 4] },
    { want: { kind: 'produce', id: 'trout', grade: 0 }, n: [1, 2] },
    { want: { kind: 'produce', id: 'turnip', grade: 1 }, n: [1, 1] },
  ],
  smith: [
    { want: { kind: 'dish', id: 'carrot_soup' }, n: [1, 2] },
    { want: { kind: 'ore', id: 'iron' }, n: [3, 5] },
    { want: { kind: 'ore', id: 'copper' }, n: [4, 8] },
    { want: { kind: 'ore', id: 'gold' }, n: [1, 2] },
    { want: { kind: 'produce', id: 'sweetpotato', grade: 0 }, n: [2, 4] },
  ],
  bard: [
    { want: { kind: 'produce', id: 'grape', grade: 0 }, n: [2, 4] },
    { want: { kind: 'produce', id: 'wool', grade: 0 }, n: [1, 2] },
    { want: { kind: 'art', id: 'yarn' }, n: [1, 1] },
    { want: { kind: 'produce', id: 'feather', grade: 0 }, n: [1, 1] },
    { want: { kind: 'produce', id: 'apple', grade: 0 }, n: [2, 3] },
  ],
  lady: [
    { want: { kind: 'dish', id: 'pumpkin_porridge' }, n: [1, 1] },
    { want: { kind: 'produce', id: 'milk', grade: 0 }, n: [2, 3] },
    { want: { kind: 'produce', id: 'cherry', grade: 0 }, n: [2, 4] },
    { want: { kind: 'art', id: 'butter' }, n: [1, 2] },
    { want: { kind: 'art', id: 'jam' }, n: [1, 2] },
    { want: { kind: 'produce', id: 'strawberry', grade: 1 }, n: [1, 1] },
  ],
}

/** 부탁할 때 · 받았을 때의 말. {thing} 은 바라는 물건과 개수로 바뀐다. */
export const FOLK_ERRAND: Record<FolkId, { ask: string; thanks: string }> = {
  guard: { ask: '저, 근무 중에 배가 너무 고파서... {thing} 좀 구해 주실 수 있습니까?', thanks: '덕분에 끝까지 근무할 수 있겠습니다! 경례!' },
  knight: { ask: '기사의 명예를 걸고 부탁하오. {thing}을(를) 구해 주시겠소?', thanks: '그대의 은혜, 이 검에 새겨 두겠소!' },
  merchant: { ask: '좋은 거래 하나 하자고. {thing}만 넘겨주면 값은 섭섭지 않게 쳐 주지.', thanks: '흐흐, 이걸로 한몫 단단히 챙기겠어. 거래 고맙네!' },
  child: { ask: '있잖아, 나 {thing} 먹고 싶어... 엄마 몰래 줄 수 있어?', thanks: '우와아! 최고야! 나중에 크면 꼭 갚을게!' },
  mage: { ask: '실험에 {thing}이(가) 꼭 필요하다네. 구해 주면 사례하지.', thanks: '오오, 마나가 넘치는군! 실험은 분명 성공할 걸세.' },
  smith: { ask: '쇠가 떨어졌어. {thing} 좀 가져다주겠나?', thanks: '좋아, 이걸로 끝내주는 물건을 두드려 내지!' },
  bard: { ask: '새 노래의 영감이 필요하다오. {thing}을(를) 보면 떠오를 것 같은데...', thanks: '♪ 친절한 농부의 노래~ ♪ 방금 지었소. 고맙소!' },
  lady: { ask: '다과회에 내놓을 {thing}이(가) 필요해요. 부탁드려도 될까요?', thanks: '어머, 정말 고마워요. 다과회에서 꼭 자랑할게요. 호호.' },
}
