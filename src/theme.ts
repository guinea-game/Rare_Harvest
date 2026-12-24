// Palette + type ported from code/src/index.css (the Figma Make web prototype).
export const colors = {
  sky: '#7cc4f6',
  ink: '#4a2a2c',
  trim: '#ffdc87',
  text: '#543b2d',
  chip: '#795137',
  chipShadow: '#61381e',
  cream: '#fff6da',
  paper: '#fff7db',
  paperShadow: '#603922',
  muted: '#8a7350',
  mutedDark: '#7a6446',
  sage: '#527060',
  sageText: '#fff8e9',
  button: '#ffcc60',
  buttonInk: '#5a4024',
}

/** 원본 1px 을 화면 설계 단위 2 로 그린다. 테두리 · 간격 · 위치도 이 배수로 맞춘다. */
export const PX = 2
/** 배경 원본 480×270px. 밭 한가운데가 (240, 135) 에 오도록 그려져 있다. */
export const BG_W = 480 * PX
export const BG_H = 270 * PX
/** 배경 양옆에 덧대는 하늘 그림의 폭. */
export const SIDE_W = 180 * PX
/** 배경 그림보다 위로 더 그려 둔 하늘의 높이. */
export const SKY_UP = 90 * PX
/** 성섬 그림은 2배 성 때문에 위로 112줄 더 길다 (tools/pixel-art/castlecompose.py 의 EXT). */
export const CASTLE_UP = 112 * PX
export const snap = (v: number) => {
  'worklet'
  return Math.round(v / 2) * 2
}

// NEXON Maplestory — registered natively by the expo-font config plugin and also via
// useFonts() in the root layout so Expo Go picks it up. Always reference by family name;
// never combine with fontWeight (Android falls back to the system font if you do).
export const fonts = {
  bold: 'Maplestory-Bold',
  light: 'Maplestory-Light',
}
