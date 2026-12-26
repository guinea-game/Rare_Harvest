// 농장 테마: 농장섬의 집 · 마당 · 창고 · 게시판 그림을 통째로 바꾼다 (꾸미기, 능력치 없음). 나중에 돈 받고 판다.
// 지금은 개발자 메뉴에서만 고른다. 준비 안 된 테마는 목록에만 있고 고를 수 없다.

export type ThemeId = 'west' | 'hanok' | 'wa' | 'chinese' | 'desert'
export const THEMES: Record<ThemeId, { name: string; ready: boolean }> = {
  west: { name: '서양 농장 (기본)', ready: true },
  hanok: { name: '한옥 마을', ready: true },
  wa: { name: '일본풍', ready: false },
  chinese: { name: '중국풍', ready: false },
  desert: { name: '사막 오아시스', ready: false },
}
export const THEME_IDS = Object.keys(THEMES) as ThemeId[]
