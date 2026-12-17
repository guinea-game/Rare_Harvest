import type { GradeArtName } from './components/gradeArt'
import type { HighRareId, SpriteName } from './game/data'

// Metro needs static string literals, so every sprite is require()'d individually.
// `seeds` and the grade crops (components/gradeArt.ts) are vectors drawn with react-native-svg.
export const sprites: Record<Exclude<SpriteName, 'seeds' | GradeArtName | HighRareId>, number> = {
  hoe: require('../assets/farm/hoe.webp'),
  water: require('../assets/farm/water.webp'),
  sickle: require('../assets/farm/sickle.webp'),
  potato: require('../assets/farm/potato.webp'),
  wheat: require('../assets/farm/wheat.webp'),
  turnip: require('../assets/farm/turnip.webp'),
  moon_potato: require('../assets/farm/moon_potato.webp'),
  star_wheat: require('../assets/farm/star_wheat.webp'),
  dragon_turnip: require('../assets/farm/dragon_turnip.webp'),
  mana_mushroom: require('../assets/farm/mana_mushroom.webp'),
  grass: require('../assets/farm/grass.webp'),
  sprout: require('../assets/farm/sprout.webp'),
  farmer: require('../assets/farm/farmer.webp'),
  bag: require('../assets/farm/bag.webp'),
  book: require('../assets/farm/book.webp'),
  scroll: require('../assets/farm/scroll.webp'),
  paper: require('../assets/farm/paper.webp'),
}

export const skyfarm = require('../assets/farm/skyfarm.webp')

export const fontAssets = {
  'Maplestory-Bold': require('../assets/fonts/Maplestory-Bold.ttf'),
  'Maplestory-Light': require('../assets/fonts/Maplestory-Light.ttf'),
}
