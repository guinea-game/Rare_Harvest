// Palette + type ported from code/src/index.css (the Figma Make web prototype).
export const colors = {
  sky: '#afe1fa',
  ink: '#633e29',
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

// NEXON Maplestory — registered natively by the expo-font config plugin and also via
// useFonts() in the root layout so Expo Go picks it up. Always reference by family name;
// never combine with fontWeight (Android falls back to the system font if you do).
export const fonts = {
  bold: 'Maplestory-Bold',
  light: 'Maplestory-Light',
}
