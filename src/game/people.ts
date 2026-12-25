// 사람(NPC) 한곳에: 이름, 평소 하는 말, 친해지면 늘어나는 속 얘기를 고르는 규칙.
// 광장 사람은 folk.ts 의 말(날씨 · 계절 · 훈장 · 작위)을 그대로 쓰고, 나머지는 여기 적는다.

import type { FolkId } from '../assets'
import { ROYALS } from './castle'
import { FOLK_LINES, folkLine, type FolkTalk } from './folk'
import { closeLines, type Friend, type PersonId } from './friends'
import { workerOf } from './market'

const FOLK_IDS = Object.keys(FOLK_LINES) as FolkId[]
export const isFolk = (id: PersonId): id is FolkId => (FOLK_IDS as string[]).includes(id)

type Other = Exclude<PersonId, FolkId>
const OTHERS: Record<Other, { name: string; lines: string[] }> = {
  king: { name: ROYALS.king.name, lines: ['오, 농부 왔는가. 오늘 섬 날씨는 어떻던가?', '왕국의 곳간이 넉넉한 건 그대 덕이라네.', '가끔은 왕좌보다 그대 밭이 부럽다네.'] },
  queen: { name: ROYALS.queen.name, lines: ['어서 와요. 오늘은 어떤 꽃이 피었나요?', '그대 작물로 차린 다과회는 늘 인기가 좋아요.', '정원 산책 중이었어요. 함께 걸을래요?'] },
  prince: { name: ROYALS.prince.name, lines: ['오! 농부다! 오늘은 무슨 모험 했어?', '나도 열기구 타고 섬에 놀러 가고 싶어!', '쉿, 나 여기 있는 거 비밀이야.'] },
  gate: { name: '근위병 카일', lines: ['성문 이상 무! 들어가시지요.', '왕실 의뢰는 게시판에 붙어 있습니다.', '창끝은 매일 닦습니다. 근위병의 자존심이죠.'] },
  peddler: { name: '떠돌이 상인 오스카', lines: ['어서 오게! 오늘은 좋은 값에 사 주지.', '먼 길 왔다네. 이 섬은 언제 와도 바람이 좋아.', '물건 보는 눈이 있구먼. 흐흐.'] },
  toby: { name: workerOf('toby').name, lines: ['어서 오세요~! 맛있는 거 있어요!', '목 아파도 괜찮아! 꿀물 마시면 돼!', '오늘 손님 엄청 많았어!'] },
  bram: { name: workerOf('bram').name, lines: ['금고는 제가 지킵니다. 한 푼도 안 틀려요.', '오늘 매상, 나쁘지 않습니다.', '셈은 세 번 하는 게 제 버릇이죠.'] },
  ella: { name: workerOf('ella').name, lines: ['이 요리엔 사연이 있답니다. 들어 보실래요?', '손님들 표정이 밝아서 저도 기뻐요.', '비싸도 사 가게 만드는 게 제 일이죠.'] },
  fisher: { name: '낚시꾼 바우', lines: ['쉿, 물고기 도망가. …농담이야. 앉아.', '오늘은 입질이 좋구먼.', '찌가 까딱일 때가 제일 설레지.'] },
  miner: { name: '광부 돌쇠', lines: ['쩡! 쩡! 오늘도 힘차게!', '구리 냄새 나요. 저기 바위 좋아 보이는데요?', '안전모는 꼭 써야 해요. 반장님이 그랬어요.'] },
  foreman: { name: '광부 반장 철구', lines: ['광산에선 서두르면 안 되네.', '오늘 캔 광석은 좀 어떤가?', '바위는 결을 보고 쳐야 한다네.'] },
  marta: { name: '과수원지기 마르타', lines: ['사과는 해 쪽 가지에서 따는 거야.', '오늘 바람이 달콤하구나.', '나무 밑에서 쉬어 가렴.'] },
  shepherd: { name: '목동 보리', lines: ['쉿, 송아지 자요.', '오늘은 다들 풀을 잘 뜯네요.', '건초 냄새 좋죠?'] },
  otto: { name: '방앗간지기 오토', lines: ['영차! 포대가 무겁구먼.', '오늘 바람 좋다. 풍차가 신났어.', '밀가루 묻어도 괜찮아. 털면 돼.'] },
  mira: { name: '그물장이 미라', lines: ['한 코, 두 코… 아, 셈 놓쳤다.', '오늘 그물은 튼튼하게 짰어요.', '바우 아저씨 또 졸고 있죠?'] },
  luca: { name: '화가 루카', lines: ['잠깐만요, 그 자리 그대로 서 계세요!', '오늘 하늘색이 예술이에요.', '분수 물빛은 그리기가 제일 어려워요.'] },
  lily: { name: '꽃장수 릴리', lines: ['꽃 사세요~ 꽃이요~!', '오늘은 노란 꽃이 제일 예뻐요.', '농부님 머리에 꽃 꽂아 드릴까요?'] },
  elsa: { name: '시녀 엘사', lines: ['왕자님! 거긴 화단이에요!', '정원 산책은 늘 즐거워요.', '찻잔 닦을 시간이에요.'] },
  kong: { name: '막내 광부 콩이', lines: ['안전모가 또 흘러내렸다…', '저도 바위 깰 수 있어요! 작은 거!', '반장님 몰래 쉬는 중이에요. 쉿!'] },
  pipi: { name: '곡예사 피피', lines: ['하나, 둘, 셋! 짠!', '박수! 박수 주세요!', '공 떨어뜨린 거 못 봤죠? 그렇죠?'] },
  ahmad: { name: '사절 아마드', lines: ['이 나라 바람은 부드럽구려.', '왕을 뵈러 왔소. 기다리는 중이오.', '당신이 그 유명한 농부요?'] },
  hanna: { name: '구경꾼 한나', lines: ['우와, 저 가게 좀 봐요!', '뭘 살지 못 고르겠어요.', '여기 맛있는 거 뭐예요?'] },
  ben: { name: '구경꾼 벤', lines: ['지도에 이 가게도 그려 넣어야지.', '여기가… 시장섬 맞죠?', '구경만 해도 배불러요.'] },
  finn: { name: workerOf('finn').name, lines: ['♪ 오늘의 맛은~ 달콤한 바람~ ♪', '유행은 금방 바뀌어요. 귀를 기울여야 해요.', '노래 한 곡 들려드릴까요?'] },
}

export const personName = (id: PersonId) => (isFolk(id) ? FOLK_LINES[id].name : OTHERS[id].name)

/** 다음에 할 말. 친해져서 아직 안 꺼낸 속 얘기가 있으면 그것부터 순서대로 (tell: true), 다 꺼냈으면 가끔 다시 한다. */
export function personLine(id: PersonId, f: Friend | undefined, ctx: FolkTalk, last?: string, rnd: () => number = Math.random): { text: string; tell: boolean } {
  const call = ctx.call ?? '누나… 형'
  const fill = (t: string) => t.replace('{호칭}', call)
  const close = closeLines(id, f)
  const told = f?.told ?? 0
  if (told < close.length) return { text: fill(close[told]), tell: true }
  if (close.length && rnd() < 0.2) {
    const pool = close.map(fill).filter((s) => s !== last)
    if (pool.length) return { text: pool[Math.floor(rnd() * pool.length)], tell: false }
  }
  if (isFolk(id)) return { text: folkLine(id, ctx, last, rnd), tell: false }
  const pool = OTHERS[id].lines.map(fill).filter((s) => s !== last)
  const base = pool[Math.floor(rnd() * pool.length)] ?? OTHERS[id].lines[0]
  // 왕실은 농부를 '님' 자로 부르지 않는다.
  const royal = id === 'king' || id === 'queen' || id === 'prince'
  return { text: ctx.name && !royal && rnd() < 0.25 ? `${ctx.name}님, ${base}` : base, tell: false }
}
