// 테마: 모든 섬의 집 · 건물 · 나무 · 울타리 그림을 통째로 바꾼다 (꾸미기, 능력치 없음). 나중에 돈 받고 판다.
// 상점에서 다이아몬드로 사고 (THEME_PRICE), 산 테마는 언제든 바꿔 낀다. 개발자 메뉴에선 사지 않고도 고를 수 있다.

export type ThemeId = 'west' | 'hanok' | 'wa' | 'chinese' | 'desert' | 'pink'
/** blurb: 상점 미리보기의 한 줄 소개. */
export const THEMES: Record<ThemeId, { name: string; ready: boolean; blurb: string }> = {
  west: { name: '서양 농장 (기본)', ready: true, blurb: '붉은 지붕 오두막에서 시작하는 처음 그대로의 하늘섬.' },
  hanok: { name: '한옥 마을', ready: true, blurb: '초가삼간에서 단청 대갓집까지. 가을엔 감이 익고, 겨울엔 기와에 눈이 쌓여요.' },
  wa: { name: '일본풍', ready: true, blurb: '이리모야 기와와 흰 회벽, 토리이와 석등. 봄엔 벚꽃, 공작이 되면 천수각.' },
  chinese: { name: '중국풍', ready: true, blurb: '녹유 · 황유 기와에 붉은 기둥, 밤이면 홍등이 켜지는 사합원 마을.' },
  desert: { name: '사막 오아시스', ready: true, blurb: '흙벽돌 집과 돔 궁전, 야자수 그늘. 가을엔 대추야자가 열려요.' },
  pink: { name: '핑크 리본 마을', ready: true, blurb: '크림 아이싱이 흐르는 분홍 지붕, 솜사탕 나무와 하트 풍선. 꿈꾸던 핑크 성까지.' },
}
export const THEME_IDS = Object.keys(THEMES) as ThemeId[]
/** 상점에서 테마 하나를 사는 값 (다이아몬드). 기본 테마는 처음부터 가진다. */
export const THEME_PRICE = { diamonds: 200 }
