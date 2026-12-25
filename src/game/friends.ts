// 사람(NPC)과 친해지기: 하루 한 번 선물을 건네면 마음(♥)이 쌓인다. ♥ 2 · 4 · 5 가 되면 그 사람이 속 얘기를 조금씩 더 꺼낸다 (말 걸 때 대사가 늘어날 뿐, 따로 알리지 않는다).
// 좋아하는 것 +1, 무척 좋아하는 것 +3.

import type { FolkId } from '../assets'
import type { Want } from './castle'
import type { ProduceId } from './data'
import type { ArtisanId } from './mill'
import type { OreId } from './mine'
import type { RecipeId } from './companions'

export type Gift = Want
/** 친해질 수 있는 사람: 광장 사람 8 + 성섬 왕실 셋 · 근위병 + 떠돌이 상인 + 시장 일꾼 넷. */
export type PersonId = FolkId | 'king' | 'queen' | 'prince' | 'gate' | 'peddler' | 'toby' | 'bram' | 'ella' | 'finn' | 'fisher' | 'miner' | 'foreman'
  | 'marta' | 'shepherd' | 'otto' | 'mira' | 'luca' | 'lily' | 'elsa' | 'kong' | 'pipi' | 'ahmad' | 'hanna' | 'ben'
/** told: 친해져서 꺼낸 속 얘기 대사 수. */
export type Friend = { points: number; giftDay: number; told?: number; /** 옛 저장 (쓰지 않음). */ read?: number }
export const emptyFriends = (): Partial<Record<PersonId, Friend>> => ({})
export const newFriend = (): Friend => ({ points: 0, giftDay: 0, told: 0 })

export const HEART_POINTS = 5
export const MAX_HEARTS = 5
export const heartsOf = (f?: Friend) => Math.min(MAX_HEARTS, Math.floor((f?.points ?? 0) / HEART_POINTS))
/** 속 얘기가 한 묶음씩 늘어나는 ♥. */
export const CLOSE_HEARTS = [2, 4, 5] as const
/** 지금 꺼낼 수 있는 속 얘기 대사 (순서대로). */
export const closeLines = (id: PersonId, f?: Friend) => FRIENDS[id].stories.slice(0, CLOSE_HEARTS.filter((h) => heartsOf(f) >= h).length).flat()

const P = (id: ProduceId): Want => ({ kind: 'produce', id, grade: 0 })
const A = (id: ArtisanId): Want => ({ kind: 'art', id })
const D = (id: RecipeId): Want => ({ kind: 'dish', id })
const O = (id: OreId): Want => ({ kind: 'ore', id })
const Po = (id: RecipeId): Want => ({ kind: 'potion', id })

type Folk = { loves: Want[]; likes: Want[]; /** ♥2 · 4 · 5 에 늘어나는 속 얘기 (묶음마다 순서대로 한 줄씩). */ stories: string[][] }

export const FRIENDS: Record<PersonId, Folk> = {
  guard: {
    loves: [A('bread'), D('trout_plate'), Po('stamina_potion')],
    likes: [P('potato'), P('wheat'), P('carrot'), P('apple')],
    stories: [
      ['사실 저, 밤에 근무 서는 게 무서워요.', '까마귀 소리만 들려도 깜짝 놀라거든요.', '농부님 빵 냄새를 맡으면 이상하게 용기가 나요. 이거, 받아 주세요.'],
      ['예전에 기사 시험에 떨어졌어요. 그래서 경비병이 됐죠.', '그런데 요즘은 이 자리가 좋아요. 광장 사람들 얼굴을 매일 보니까요.', '농부님도 매일 와 주시잖아요. 그게 제일 좋아요.'],
      ['오늘부터 농부님은 제 "지켜야 할 사람" 목록 맨 위예요!', '…목록이라고 해 봤자 두 줄이지만요. 하나는 꼬마 단이예요.', '충성! 언제든 부르십시오!'],
    ],
  },
  knight: {
    loves: [D('salmon_steak'), Po('brave_potion'), O('iron')],
    likes: [P('salmon'), P('trout'), P('corn'), A('cheese')],
    stories: [
      ['젊을 적 나는 용과 싸우러 북쪽 산에 갔었소.', '용은 없었고, 굶주린 마을만 있었지. 그때 깨달았소. 칼보다 곡식이 사람을 구한다는 걸.', '그대 같은 농부를 보면 그때가 떠오르는구려.'],
      ['갑옷 안쪽에 작은 주머니가 있소. 고향 밀알 한 줌이 들어 있지.', '언젠가 은퇴하면 그걸 심을 생각이오.', '…그대 밭 한 귀퉁이를 빌려줄 수 있겠소? 하하, 농담이오. 반쯤은.'],
      ['기사단의 맹세에 한 줄을 보태었소. "농부의 밭을 지킨다."', '왕께도 말씀드렸지. 허락하셨소.', '이제 그대는 기사단의 벗이오. 이 증표를 받아 주시오.'],
    ],
  },
  merchant: {
    loves: [O('gold'), A('jam'), Po('shine_potion')],
    likes: [P('grape'), P('peach'), P('cherry'), O('copper')],
    stories: [
      ['흐흐, 선물이라니. 장사꾼한테 공짜만큼 무서운 게 없는데.', '…그래도 고맙네. 진심이야. 이건 덤일세.', '다음에 좋은 물건 들어오면 제일 먼저 알려 주지.'],
      ['사실 난 원래 바닷가 어부 집 아들이었어.', '배가 무서워서 도망쳐 나와 장사를 시작했지. 아버지는 아직 화가 나 계실 거야.', '…가끔 어장섬에서 물고기를 사 가는 건, 그냥 그리워서야.'],
      ['결심했어. 이번 겨울엔 고향에 가 볼 거야.', '아버지 좋아하시던 물고기랑, 자네 밭 작물 한 상자 들고.', '자네 덕분이야. 이건 장사 말고, 친구로서 주는 거야.'],
    ],
  },
  child: {
    loves: [D('strawberry_cake'), P('strawberry'), A('pie')],
    likes: [P('watermelon'), P('mandarin'), P('sweetpotato'), P('cherry')],
    stories: [
      ['있잖아, 나 비밀 있어. 분수에 동전 던진 거, 사실 단추였어.', '동전이 없어서… 소원 안 이뤄지면 어떡해?', '이거 줄게. 내 보물 상자에서 꺼낸 거야. 대신 비밀 지켜!'],
      ['우리 엄마는 성에서 빨래 일을 해. 밤늦게 와.', '그래서 나 혼자 광장에서 놀아. 근데 이제 안 심심해.', '농부 {호칭}이 와 주니까!'],
      ['나 결정했어! 커서 농부 될 거야!', '그래서 오늘부터 화분에 씨앗 심었어. 아직 안 나왔지만.', '다 크면 제일 먼저 보여 줄게! 약속!'],
    ],
  },
  mage: {
    loves: [Po('dream_potion'), O('gem'), P('mane')],
    likes: [P('grape'), P('eggplant'), P('merfish'), P('feather')],
    stories: [
      ['흐음, 이 작물에서 미약한 마력이 느껴지는군요.', '농부님 밭의 흙이 특별한 걸까요, 농부님 손이 특별한 걸까요.', '연구 자료로 쓰겠습니다. 답례로 이걸.'],
      ['저는 마법 학교에서 쫓겨났답니다. 꽃을 피우는 마법만 연구해서요.', '쓸모없다고 했죠. 전쟁에도, 돈벌이에도.', '그런데 농부님 밭을 보면, 그게 제일 쓸모 있는 마법 같아요.'],
      ['드디어 완성했어요. 씨앗을 하루 일찍 깨우는 주문이에요.', '아직 농부님 밭에만 걸리지만요. 다른 데선 영 안 되더군요.', '그러니 이건 농부님 거예요. 고마워요, 진심으로.'],
    ],
  },
  smith: {
    loves: [O('iron'), O('gold'), D('potato_pie')],
    likes: [O('copper'), P('potato'), A('bread'), P('milk')],
    stories: [
      ['허허, 대장장이한테 선물이라니. 손이 투박해서 받기가 쑥스럽구먼.', '농부 양반 낫, 다음엔 공짜로 갈아 주지.', '이것도 가져가게. 남는 거야.'],
      ['내 아버지도, 할아버지도 대장장이였네.', '근데 우리 집안은 칼은 안 만들어. 괭이랑 낫만 만들지. 그게 가훈이야.', '농부 양반 같은 사람이 있으니 이 일이 즐겁구먼.'],
      ['오래전에 만들어 둔 게 있네. 딱 맞는 주인을 기다리던 거야.', '…농부 양반이 그 주인인 것 같구먼.', '이걸로 좋은 땅 많이 일구게.'],
    ],
  },
  bard: {
    loves: [A('cheese'), P('peach'), Po('love_potion')],
    likes: [P('apple'), P('grape'), P('goatmilk'), D('apple_pie')],
    stories: [
      ['오오, 선물에 대한 노래를 지어야겠군요!', '"농부가 건넨 한 알의 열매, 음유시인의 마음을 울렸네~"', '…아직 다듬는 중이에요. 대신 이걸 받아 주세요.'],
      ['저는 왕국 끝에서 끝까지 노래하며 다녔어요.', '그런데 이 광장에서 처음으로 짐을 풀었죠. 왜인지 아세요?', '여기엔 노래할 이야기가 매일 생기거든요. 농부님 이야기요.'],
      ['드디어 완성했어요. "하늘섬 농부의 노래".', '이 노래는 다른 마을에서도 부를 거예요. 농부님 이름과 함께.', '첫 공연은 농부님 앞에서. 그리고 이건 그 노래의 첫 수익이에요.'],
    ],
  },
  lady: {
    loves: [D('rainbow_tart'), A('yarn'), P('cherry')],
    likes: [P('peach'), P('strawberry'), P('wool'), D('pumpkin_porridge')],
    stories: [
      ['어머, 이렇게 예쁜 걸 주시다니요.', '정원에 두고 매일 볼게요. 답례로 이걸 받아 주세요.', '다음엔 차 한잔 하러 오세요.'],
      ['사실 저는 귀족 집안 딸이지만, 정원 가꾸는 게 제일 좋아요.', '집에서는 숙녀답지 않다고 혼나요. 흙 묻은 손이라고.', '농부님은 손에 흙이 묻어도 멋지시던걸요.'],
      ['부모님께 말씀드렸어요. 저도 하늘섬에 작은 밭을 갖고 싶다고.', '놀랍게도… 허락하셨어요! 농부님 이야기를 듣고 나서요.', '농부님은 제 선생님이에요. 이건 수업료예요.'],
    ],
  },
  king: {
    loves: [D('golden_gratin'), O('gold'), A('pie')],
    likes: [P('wheat'), P('potato'), A('bread'), P('apple')],
    stories: [
      ['왕관이 무거워 보인다고? 허허, 그대는 솔직하군.', '사실 어릴 적 꿈은 농부였다네. 아버님께는 비밀이었지.'],
      ['밤마다 창밖으로 백성들 집의 불빛을 센다네.', '불이 하나라도 꺼지면 잠이 안 와. 그대 섬의 불빛도 세고 있지.'],
      ['그대를 보면 젊은 날의 내 꿈을 보는 것 같네.', '왕국이 그대 같은 농부의 것이라는 걸, 나는 잊지 않겠네.'],
    ],
  },
  queen: {
    loves: [D('rainbow_tart'), Po('love_potion'), P('cherry')],
    likes: [P('strawberry'), P('peach'), A('jam'), A('yarn')],
    stories: [
      ['궁정 사람들은 내가 꽃을 좋아하는 줄 알지만, 사실 흙냄새를 더 좋아해요.', '…왕께는 비밀이에요.'],
      ['어머니는 시골 정원사의 딸이셨어요.', '그래서인지 그대 섬 이야기를 들으면 마음이 편해져요.'],
      ['언젠가 왕관을 내려놓으면, 작은 밭을 일구고 싶어요.', '그때 씨앗은 그대에게 얻을게요. 약속해요.'],
    ],
  },
  prince: {
    loves: [D('potato_pie'), P('watermelon'), Po('brave_potion')],
    likes: [P('corn'), P('carp'), A('bread'), P('mandarin')],
    stories: [
      ['쉿, 나 사실 검술 수업 땡땡이치고 왔어.', '선생님한테 들키면 그대가 숨겨 줘야 해!'],
      ['나도 언젠가 아버지처럼 왕이 돼야 한대.', '근데 솔직히 모르겠어. 난 그대처럼 섬을 누비고 싶은데.'],
      ['결심했어. 왕이 되면 모든 섬에 다리를 놓을 거야.', '그대가 처음 놓은 다리처럼. 그러니까 그때까지 기다려 줘!'],
    ],
  },
  gate: {
    loves: [A('bread'), D('trout_plate'), O('iron')],
    likes: [P('potato'), P('carrot'), A('cheese'), P('milk')],
    stories: [
      ['근무 중엔 말을 아껴야 하는데… 농부님은 예외로 하죠.', '성문 앞은 생각보다 심심하거든요.'],
      ['동생이 광장 경비병 한스예요. 형제가 둘 다 창을 들었죠.', '그 녀석, 농부님 칭찬을 입에 달고 산답니다.'],
      ['성문을 지키는 건 왕국을 지키는 거라 배웠어요.', '이제는 농부님이 지나가는 문이라 지킨다고 하는 게 맞겠네요.'],
    ],
  },
  peddler: {
    loves: [O('gem'), A('jam'), P('seadrake')],
    likes: [P('grape'), P('salmon'), O('gold'), A('cheese')],
    stories: [
      ['수레 바퀴가 삐걱거려도 이 섬에는 꼭 들르지.', '여기 작물은 어디 가서 팔아도 이름값을 한다네.'],
      ['젊을 땐 바다 건너 나라까지 다녔어. 별의별 걸 다 봤지.', '그래도 이렇게 반겨 주는 섬은 드물었어.'],
      ['다음에 올 땐 먼 나라 씨앗 이야기를 들려주지.', '자네라면 그 씨앗도 꽃피울 거야. 그런 눈을 가졌어.'],
    ],
  },
  toby: {
    loves: [D('strawberry_cake'), P('watermelon'), A('pie')],
    likes: [P('strawberry'), P('mandarin'), P('corn'), A('bread')],
    stories: [
      ['나 목소리 크지? 손님들이 내 목소리 듣고 온대!', '일당 모아서 엄마 생일 선물 살 거야.'],
      ['광장에 단이라는 애 알아? 걔랑 나랑 누가 더 크게 외치나 내기했어.', '내가 이겼어! …아마도.'],
      ['나 커서 시장섬에 내 가게 낼 거야!', '그때 제일 좋은 자리는 농부 {호칭} 거야. 진짜야!'],
    ],
  },
  bram: {
    loves: [O('gold'), A('cheese'), D('salmon_steak')],
    likes: [P('grape'), P('salmon'), A('butter'), O('copper')],
    stories: [
      ['금고 셈은 한 푼도 틀린 적이 없다네.', '…딱 한 번, 젊을 때 빼고. 그 얘긴 다음에 하지.'],
      ['젊을 때 셈을 틀려서 가게를 날렸지. 그 뒤로 숫자를 세 번씩 센다네.', '실수한 사람이 제일 꼼꼼해지는 법이야.'],
      ['자네 가게 금고를 맡은 게 내 인생 두 번째 기회야.', '이번엔 절대 안 틀려. 자네를 위해서라도.'],
    ],
  },
  ella: {
    loves: [D('rainbow_tart'), A('jam'), P('peach')],
    likes: [P('cherry'), P('strawberry'), A('yarn'), D('apple_pie')],
    stories: [
      ['요리 설명은 이야기를 파는 거예요. 맛보다 먼저 마음을 열거든요.', '농부님 작물에는 이야기가 많아서 설명하기 쉬워요.'],
      ['원래는 연극 배우였어요. 무대가 사라지고 나서 여기 왔죠.', '이제 가게 앞이 제 무대예요.'],
      ['손님들이 농부님 작물 이야기를 듣고 눈을 반짝일 때가 좋아요.', '제 연기 인생 최고의 배역이에요, 이 가게.'],
    ],
  },
  marta: {
    loves: [A('jam'), P('apple'), A('pie')],
    likes: [P('grape'), P('strawberry'), P('mandarin'), A('bread')],
    stories: [
      ['나무도 사람처럼 쓰다듬어 주면 열매를 더 맺는단다.', '농부님 나무들은 표정이 밝아. 정말이야.'],
      ['젊을 땐 왕궁 과수원에서 일했어. 왕비님이 사과를 참 좋아하셨지.', '여기 사과가 거기보다 달아. 비밀이야.'],
      ['언젠가 이 섬에 무지개 과일나무를 심어 보고 싶어.', '농부님이랑 같이라면 될 것 같구나.'],
    ],
  },
  shepherd: {
    loves: [P('watermelon'), A('cheese'), P('corn')],
    likes: [P('carrot'), P('apple'), A('bread'), P('potato')],
    stories: [
      ['동물들은 이름을 불러 주면 귀를 쫑긋해요.', '농부님 동물들은 다 이름이 있으면 좋겠어요.'],
      ['원래 산 너머 목장에서 양을 쳤어요. 늑대 때문에 다 잃었죠.', '여긴 울타리가 튼튼해서 좋아요.'],
      ['나중에 제 양 떼를 갖는 게 꿈이에요.', '첫 양 이름은 농부님 이름으로 지을래요. 헤헤.'],
    ],
  },
  otto: {
    loves: [A('bread'), A('pie'), P('corn')],
    likes: [P('wheat'), P('potato'), A('jam'), A('cheese')],
    stories: [
      ['풍차는 바람이 시키는 대로만 돌지. 나도 그래.', '그래도 농부님 밀 빻을 땐 손에 힘이 들어가.'],
      ['우리 할아버지도 방앗간지기였어. 저 풍차 날개를 처음 단 사람이지.', '삐걱 소리가 할아버지 기침 소리 같아.'],
      ['언젠가 왕국에서 제일 고운 밀가루를 만들 거야.', '그 밀은 농부님 밭에서 나야 해.'],
    ],
  },
  mira: {
    loves: [D('trout_plate'), P('salmon'), A('jam')],
    likes: [P('carp'), P('trout'), A('bread'), P('strawberry')],
    stories: [
      ['그물코 하나 빠지면 물고기가 다 빠져나가요.', '사람 사이도 그렇대요. 우리 할머니 말씀이에요.'],
      ['바우 아저씨 알죠? 제 그물로 잡은 걸 자기가 낚았다고 우겨요.', '그래도 미워할 수가 없어요. 호호.'],
      ['이 연못보다 큰 바다를 보고 싶어요.', '농부님이 다리를 더 놓으면 바다도 닿지 않을까요?'],
    ],
  },
  luca: {
    loves: [O('gem'), P('grape'), A('jam')],
    likes: [P('tomato'), P('pumpkin'), A('bread'), P('strawberry')],
    stories: [
      ['이 광장 색이 좋아서 붓을 내려놓을 수가 없어요.', '농부님 밭도 한 번 그려 보고 싶어요.'],
      ['수도에서 화가 시험에 세 번 떨어졌어요.', '여기선 아무도 점수를 매기지 않아서 좋아요.'],
      ['제일 잘 그린 그림은 아직 아무한테도 안 보여 줬어요.', '농부님한테 처음 보여 줄게요. 약속해요.'],
    ],
  },
  lily: {
    loves: [D('strawberry_cake'), P('strawberry'), A('jam')],
    likes: [P('mandarin'), P('watermelon'), P('apple'), A('pie')],
    stories: [
      ['꽃 사세요~! 농부님은 공짜로 한 송이!', '웃는 사람한테 꽃이 더 잘 어울려요.'],
      ['엄마가 아파서 제가 꽃을 팔아요.', '그래도 슬프지 않아요. 꽃 보면 다들 웃으니까요.'],
      ['나중에 커서 농부님처럼 꽃밭을 가질 거예요!', '그때 제일 예쁜 꽃은 농부님 드릴게요.'],
    ],
  },
  elsa: {
    loves: [D('strawberry_cake'), A('jam'), P('grape')],
    likes: [P('strawberry'), P('apple'), A('bread'), A('cheese')],
    stories: [
      ['왕자님 뒤를 따라다니느라 하루가 짧아요.', '농부님이 오시면 왕자님이 얌전해지셔서 고마워요.'],
      ['원래는 부엌 일을 했어요. 왕비님이 제 차를 맛보시고 데려가셨죠.', '그 차엔 농부님 딸기를 넣었었어요.'],
      ['언젠가 제 작은 찻집을 여는 게 꿈이에요.', '첫 손님은 농부님이에요. 꼭이요.'],
    ],
  },
  kong: {
    loves: [A('bread'), P('watermelon'), O('gold')],
    likes: [P('corn'), P('potato'), A('pie'), P('mandarin')],
    stories: [
      ['저 반장님한테 맨날 혼나요. 그래도 반장님 좋아요!', '농부 {호칭}도 곡괭이질 해 봤어요?'],
      ['돌쇠 형이 제 안전모 사 줬어요. 너무 커서 맨날 흘러내려요.', '크면 딱 맞을 거래요!'],
      ['나중에 제일 큰 원석을 캐서 농부 {호칭} 줄 거예요.', '진짜예요! 새끼손가락 걸어요!'],
    ],
  },
  pipi: {
    loves: [A('pie'), P('watermelon'), D('strawberry_cake')],
    likes: [P('mandarin'), P('apple'), A('jam'), P('corn')],
    stories: [
      ['공 세 개는 쉬워요. 네 개부터가 진짜죠!', '농부님 박수 소리가 제일 커요.'],
      ['곡예단이 해체돼서 혼자 떠돌아요.', '그래도 이 광장에선 외롭지 않아요.'],
      ['언젠가 하늘섬 곡예단을 다시 만들 거예요.', '첫 공연은 농부님 농장에서 할게요!'],
    ],
  },
  ahmad: {
    loves: [O('gem'), A('cheese'), P('grape')],
    likes: [P('mandarin'), P('salmon'), O('gold'), A('jam')],
    stories: [
      ['제 나라에서도 당신 작물 이야기가 돌고 있소.', '그래서 직접 보러 바다를 건너왔소.'],
      ['우리 나라는 모래뿐이라 초록이 귀하오.', '이 섬의 밭을 보면 눈물이 날 것 같소.'],
      ['돌아가면 왕께 당신 이야기를 올리겠소.', '언젠가 우리 나라에도 씨앗을 나눠 주시오.'],
    ],
  },
  hanna: {
    loves: [D('strawberry_cake'), A('jam'), P('strawberry')],
    likes: [P('apple'), P('grape'), A('bread'), A('pie')],
    stories: [
      ['시장섬 소문 듣고 일부러 배 타고 왔어요!', '여기 가게들 정말 예뻐요.'],
      ['고향에선 맛있는 걸 먹으려면 사흘을 걸어야 했어요.', '여긴 천국이에요. 진짜로요.'],
      ['고향 친구들한테 편지로 자랑했어요. 다들 온대요.', '농부님 덕에 이 섬이 북적이겠네요.'],
    ],
  },
  ben: {
    loves: [A('cheese'), A('bread'), P('salmon')],
    likes: [P('potato'), P('corn'), P('carp'), A('jam')],
    stories: [
      ['지도에 이 섬들을 하나씩 그려 넣는 중이에요.', '다리가 늘 때마다 지도를 새로 그려야 해서 바빠요.'],
      ['원래 왕국 측량사였어요. 은퇴하고 구경 다녀요.', '이렇게 재밌는 섬은 처음이에요.'],
      ['다 그리면 이 지도를 농부님께 드릴게요.', '하늘섬 지도의 첫 주인은 농부님이어야죠.'],
    ],
  },
  fisher: {
    loves: [D('trout_plate'), P('salmon'), Po('sea_potion')],
    likes: [P('carp'), P('trout'), A('bread'), P('potato')],
    stories: [
      ['낚시는 기다리는 거야. 물고기도, 사람도.', '자네는 기다릴 줄 아는 눈을 가졌구먼.'],
      ['젊을 땐 바다 어부였지. 폭풍에 배를 잃고 이 연못으로 왔어.', '여긴 파도가 없어서 좋아. 대신 심심하지만.'],
      ['평생 못 잡은 놈이 하나 있어. 이 연못 바닥에 사는 커다란 붕어 말이야.', '자네가 잡으면… 그래도 기쁠 것 같구먼. 허허.'],
    ],
  },
  miner: {
    loves: [D('potato_pie'), A('bread'), Po('stamina_potion')],
    likes: [P('potato'), P('corn'), O('copper'), P('milk')],
    stories: [
      ['곡괭이 소리가 좋아요. 쩡, 쩡! 하면 속이 시원하거든요.', '농부님도 한번 쳐 볼래요? …아, 이미 치시는구나.'],
      ['어릴 때 동굴에서 길을 잃은 적이 있어요. 그때 반장님이 찾아 줬죠.', '그래서 반장님 따라 광부가 됐어요.'],
      ['언젠가 원석으로 반지를 깎을 거예요. 고향에 있는 사람한테 주려고요.', '…비밀이에요. 반장님한테 말하면 안 돼요!'],
    ],
  },
  foreman: {
    loves: [O('gold'), D('salmon_steak'), A('cheese')],
    likes: [O('iron'), P('potato'), A('bread'), P('goatmilk')],
    stories: [
      ['광산은 위험해. 그래서 난 매일 아침 사람 수를 센다네.', '자네가 오면 한 명 더 세야 해서 좋아.'],
      ['이 광산을 처음 판 게 내 아버지야. 맨손으로 바위를 깼지.', '나는 그 곡괭이를 아직도 벽에 걸어 두고 있다네.'],
      ['돌쇠 녀석, 반지를 깎는다고 원석을 모으더군. 모른 척하고 있지.', '자네가 좋은 원석 하나 슬쩍 건네주면 고맙겠네.'],
    ],
  },
  finn: {
    loves: [A('cheese'), P('grape'), Po('dream_potion')],
    likes: [P('apple'), P('peach'), P('goatmilk'), A('jam')],
    stories: [
      ['유행하는 맛은 바람 냄새로 알아요. 오늘은 달콤한 바람이네요.', '노래로 부르면 손님이 따라 흥얼거리죠.'],
      ['광장 음유시인 테오가 제 스승이에요. 아직 한참 멀었지만요.', '스승님은 농부님 노래를 만든다던데, 저도 질 수 없죠.'],
      ['드디어 만들었어요. "시장섬의 아침"이라는 노래요.', '첫 소절은 농부님이 가게 문을 여는 장면이에요.'],
    ],
  },
}

/** 이 선물이 얼마나 마음에 드는지 (0 이면 줄 수 없다). */
export function giftPoints(folk: PersonId, g: Gift): number {
  const f = FRIENDS[folk]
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
export const PERKS: Partial<Record<PersonId, [string, string]>> = {
  guard: ['까마귀가 절반은 작물을 못 훔쳐 가요.', '까마귀가 작물을 훔쳐 가지 못해요.'],
  knight: ['왕실 의뢰 신임 +10%', '왕실 의뢰 신임 +20%'],
  merchant: ['창고에서 파는 값 +5%', '창고에서 파는 값 +10%'],
  child: ['가끔 아침에 작은 용돈을 갖다줘요.', '자주 아침에 작은 용돈을 갖다줘요.'],
  mage: ['괭이질에 마나 송이가 더 잘 나와요 (+50%)', '괭이질에 마나 송이가 두 배로 잘 나와요'],
  smith: ['도구 강화값 −10%', '도구 강화값 −20%'],
  bard: ['광장 부탁 보상 +25%', '광장 부탁 보상 +50%'],
  lady: ['과수원 묘목값 −15%', '과수원 묘목값 −30%'],
}
/** 꼬마의 아침 용돈: 하루 확률 (♥5 기준). */
export const CHILD_GIFT_CHANCE = 0.3
