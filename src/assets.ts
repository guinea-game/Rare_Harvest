import type { SpriteName } from './game/data'
import type { DogId, SkinId } from './game/shop'
import type { MedalId } from './game/medal'
import type { ThemeId } from './game/theme'
import { THEMED_FAR, THEMED_FARM, THEMED_NPC, THEMED_ISLES as THEMED_ISLES_GEN, THEMED_PLAZA } from './themeAssets'

// 픽셀 그림. tools/pixel-art/build.sh 로 만든다. Metro 는 문자열 그대로의 require 만 알아들어서 하나씩 적는다.
// expo-image 에는 최근접 확대가 없어 원본 1px 을 8px 로 미리 키운 PNG 다 (작물 24px → 192px).
export const sprites: Record<SpriteName, number> = {
  skin_braid: require('../assets/pixel/skin_braid.png'),
  skin_straw: require('../assets/pixel/skin_straw.png'),
  skin_f_straw: require('../assets/pixel/skin_f_straw.png'),
  skin_f_braid: require('../assets/pixel/skin_f_braid.png'),
  skin_f_berry: require('../assets/pixel/skin_f_berry.png'),
  skin_f_frog: require('../assets/pixel/skin_f_frog.png'),
  skin_f_bee: require('../assets/pixel/skin_f_bee.png'),
  skin_f_wizard: require('../assets/pixel/skin_f_wizard.png'),
  skin_f_santa: require('../assets/pixel/skin_f_santa.png'),
  skin_f_king: require('../assets/pixel/skin_f_king.png'),
  skin_f_noble: require('../assets/pixel/skin_f_noble.png'),
  skin_f_royal: require('../assets/pixel/skin_f_royal.png'),
  skin_berry: require('../assets/pixel/skin_berry.png'),
  skin_frog: require('../assets/pixel/skin_frog.png'),
  skin_bee: require('../assets/pixel/skin_bee.png'),
  skin_wizard: require('../assets/pixel/skin_wizard.png'),
  skin_santa: require('../assets/pixel/skin_santa.png'),
  skin_hanbok: require('../assets/pixel/skin_hanbok.png'),
  skin_f_hanbok: require('../assets/pixel/skin_f_hanbok.png'),
  skin_seonbi: require('../assets/pixel/skin_seonbi.png'),
  skin_f_seonbi: require('../assets/pixel/skin_f_seonbi.png'),
  skin_yukata: require('../assets/pixel/skin_yukata.png'),
  skin_f_yukata: require('../assets/pixel/skin_f_yukata.png'),
  skin_kasa: require('../assets/pixel/skin_kasa.png'),
  skin_f_kasa: require('../assets/pixel/skin_f_kasa.png'),
  skin_silk: require('../assets/pixel/skin_silk.png'),
  skin_f_silk: require('../assets/pixel/skin_f_silk.png'),
  skin_kungfu: require('../assets/pixel/skin_kungfu.png'),
  skin_f_kungfu: require('../assets/pixel/skin_f_kungfu.png'),
  skin_nomad: require('../assets/pixel/skin_nomad.png'),
  skin_f_nomad: require('../assets/pixel/skin_f_nomad.png'),
  skin_ribbon: require('../assets/pixel/skin_ribbon.png'),
  skin_f_ribbon: require('../assets/pixel/skin_f_ribbon.png'),
  skin_lace: require('../assets/pixel/skin_lace.png'),
  skin_f_lace: require('../assets/pixel/skin_f_lace.png'),
  skin_merchant: require('../assets/pixel/skin_merchant.png'),
  skin_f_merchant: require('../assets/pixel/skin_f_merchant.png'),
  skin_king: require('../assets/pixel/skin_king.png'),
  skin_noble: require('../assets/pixel/skin_noble.png'),
  skin_royal: require('../assets/pixel/skin_royal.png'),
  rank_1: require('../assets/pixel/rank_1.png'),
  rank_2: require('../assets/pixel/rank_2.png'),
  rank_3: require('../assets/pixel/rank_3.png'),
  rank_4: require('../assets/pixel/rank_4.png'),
  rank_5: require('../assets/pixel/rank_5.png'),
  rank_6: require('../assets/pixel/rank_6.png'),
  rank_flag: require('../assets/pixel/rank_flag.png'),
  meat_beef: require('../assets/pixel/meat_beef.png'),
  ranch_hand: require('../assets/pixel/ranch_hand.png'),
  trophy_1: require('../assets/pixel/trophy_1.png'),
  trophy_2: require('../assets/pixel/trophy_2.png'),
  trophy_3: require('../assets/pixel/trophy_3.png'),
  ranch_tag: require('../assets/pixel/ranch_tag.png'),
  ranch_knife: require('../assets/pixel/ranch_knife.png'),
  meat_mutton: require('../assets/pixel/meat_mutton.png'),
  meat_chevon: require('../assets/pixel/meat_chevon.png'),
  mail_letter: require('../assets/pixel/mail_letter.png'),
  royal_letter: require('../assets/pixel/royal_letter.png'),
  sword: require('../assets/pixel/sword.png'),
  emblem_ring: require('../assets/pixel/emblem_ring.png'),
  puppy_shiba: require('../assets/pixel/puppy_shiba.png'),
  puppy_corgi: require('../assets/pixel/puppy_corgi.png'),
  puppy_dalmatian: require('../assets/pixel/puppy_dalmatian.png'),
  puppy_husky: require('../assets/pixel/puppy_husky.png'),
  puppy_poodle: require('../assets/pixel/puppy_poodle.png'),
  puppy_night: require('../assets/pixel/puppy_night.png'),
  cherry_ripe: require('../assets/pixel/cherry_ripe.png'),
  cherry_top: require('../assets/pixel/cherry_top.png'),
  sakura_cherry: require('../assets/pixel/sakura_cherry.png'),
  twinstar_cherry: require('../assets/pixel/twinstar_cherry.png'),
  peach_ripe: require('../assets/pixel/peach_ripe.png'),
  peach_top: require('../assets/pixel/peach_top.png'),
  cloud_peach: require('../assets/pixel/cloud_peach.png'),
  fairy_peach: require('../assets/pixel/fairy_peach.png'),
  apple_ripe: require('../assets/pixel/apple_ripe.png'),
  apple_top: require('../assets/pixel/apple_top.png'),
  rainbow_apple: require('../assets/pixel/rainbow_apple.png'),
  eternal_apple: require('../assets/pixel/eternal_apple.png'),
  mandarin_ripe: require('../assets/pixel/mandarin_ripe.png'),
  mandarin_top: require('../assets/pixel/mandarin_top.png'),
  snow_mandarin: require('../assets/pixel/snow_mandarin.png'),
  sun_mandarin: require('../assets/pixel/sun_mandarin.png'),
  apricot_ripe: require('../assets/pixel/apricot_ripe.png'),
  apricot_top: require('../assets/pixel/apricot_top.png'),
  honey_apricot: require('../assets/pixel/honey_apricot.png'),
  moon_apricot: require('../assets/pixel/moon_apricot.png'),
  plum_ripe: require('../assets/pixel/plum_ripe.png'),
  plum_top: require('../assets/pixel/plum_top.png'),
  dew_plum: require('../assets/pixel/dew_plum.png'),
  starnight_plum: require('../assets/pixel/starnight_plum.png'),
  pear_ripe: require('../assets/pixel/pear_ripe.png'),
  pear_top: require('../assets/pixel/pear_top.png'),
  fullmoon_pear: require('../assets/pixel/fullmoon_pear.png'),
  golden_pear: require('../assets/pixel/golden_pear.png'),
  persimmon_ripe: require('../assets/pixel/persimmon_ripe.png'),
  persimmon_top: require('../assets/pixel/persimmon_top.png'),
  hongsi_persimmon: require('../assets/pixel/hongsi_persimmon.png'),
  thousand_persimmon: require('../assets/pixel/thousand_persimmon.png'),
  lemon_ripe: require('../assets/pixel/lemon_ripe.png'),
  lemon_top: require('../assets/pixel/lemon_top.png'),
  sugar_lemon: require('../assets/pixel/sugar_lemon.png'),
  thunder_lemon: require('../assets/pixel/thunder_lemon.png'),
  cherry_spring: require('../assets/pixel/cherry_spring.png'),
  cherry_summer: require('../assets/pixel/cherry_summer.png'),
  cherry_autumn: require('../assets/pixel/cherry_autumn.png'),
  cherry_winter: require('../assets/pixel/cherry_winter.png'),
  peach_spring: require('../assets/pixel/peach_spring.png'),
  peach_summer: require('../assets/pixel/peach_summer.png'),
  peach_autumn: require('../assets/pixel/peach_autumn.png'),
  peach_winter: require('../assets/pixel/peach_winter.png'),
  apple_spring: require('../assets/pixel/apple_spring.png'),
  apple_summer: require('../assets/pixel/apple_summer.png'),
  apple_autumn: require('../assets/pixel/apple_autumn.png'),
  apple_winter: require('../assets/pixel/apple_winter.png'),
  mandarin_spring: require('../assets/pixel/mandarin_spring.png'),
  mandarin_summer: require('../assets/pixel/mandarin_summer.png'),
  mandarin_autumn: require('../assets/pixel/mandarin_autumn.png'),
  mandarin_winter: require('../assets/pixel/mandarin_winter.png'),
  apricot_spring: require('../assets/pixel/apricot_spring.png'),
  apricot_summer: require('../assets/pixel/apricot_summer.png'),
  apricot_autumn: require('../assets/pixel/apricot_autumn.png'),
  apricot_winter: require('../assets/pixel/apricot_winter.png'),
  plum_spring: require('../assets/pixel/plum_spring.png'),
  plum_summer: require('../assets/pixel/plum_summer.png'),
  plum_autumn: require('../assets/pixel/plum_autumn.png'),
  plum_winter: require('../assets/pixel/plum_winter.png'),
  pear_spring: require('../assets/pixel/pear_spring.png'),
  pear_summer: require('../assets/pixel/pear_summer.png'),
  pear_autumn: require('../assets/pixel/pear_autumn.png'),
  pear_winter: require('../assets/pixel/pear_winter.png'),
  persimmon_spring: require('../assets/pixel/persimmon_spring.png'),
  persimmon_summer: require('../assets/pixel/persimmon_summer.png'),
  persimmon_autumn: require('../assets/pixel/persimmon_autumn.png'),
  persimmon_winter: require('../assets/pixel/persimmon_winter.png'),
  lemon_spring: require('../assets/pixel/lemon_spring.png'),
  lemon_summer: require('../assets/pixel/lemon_summer.png'),
  lemon_autumn: require('../assets/pixel/lemon_autumn.png'),
  lemon_winter: require('../assets/pixel/lemon_winter.png'),
  cherry_mythic: require('../assets/pixel/cherry_mythic.png'),
  cherry_celestial: require('../assets/pixel/cherry_celestial.png'),
  cherry_primordial: require('../assets/pixel/cherry_primordial.png'),
  cherry_lucky: require('../assets/pixel/cherry_lucky.png'),
  cherry_bond: require('../assets/pixel/cherry_bond.png'),
  peach_mythic: require('../assets/pixel/peach_mythic.png'),
  peach_celestial: require('../assets/pixel/peach_celestial.png'),
  peach_primordial: require('../assets/pixel/peach_primordial.png'),
  peach_lucky: require('../assets/pixel/peach_lucky.png'),
  peach_bond: require('../assets/pixel/peach_bond.png'),
  apple_mythic: require('../assets/pixel/apple_mythic.png'),
  apple_celestial: require('../assets/pixel/apple_celestial.png'),
  apple_primordial: require('../assets/pixel/apple_primordial.png'),
  apple_lucky: require('../assets/pixel/apple_lucky.png'),
  apple_bond: require('../assets/pixel/apple_bond.png'),
  mandarin_mythic: require('../assets/pixel/mandarin_mythic.png'),
  mandarin_celestial: require('../assets/pixel/mandarin_celestial.png'),
  mandarin_primordial: require('../assets/pixel/mandarin_primordial.png'),
  mandarin_lucky: require('../assets/pixel/mandarin_lucky.png'),
  mandarin_bond: require('../assets/pixel/mandarin_bond.png'),
  apricot_mythic: require('../assets/pixel/apricot_mythic.png'),
  apricot_celestial: require('../assets/pixel/apricot_celestial.png'),
  apricot_primordial: require('../assets/pixel/apricot_primordial.png'),
  apricot_lucky: require('../assets/pixel/apricot_lucky.png'),
  apricot_bond: require('../assets/pixel/apricot_bond.png'),
  plum_mythic: require('../assets/pixel/plum_mythic.png'),
  plum_celestial: require('../assets/pixel/plum_celestial.png'),
  plum_primordial: require('../assets/pixel/plum_primordial.png'),
  plum_lucky: require('../assets/pixel/plum_lucky.png'),
  plum_bond: require('../assets/pixel/plum_bond.png'),
  pear_mythic: require('../assets/pixel/pear_mythic.png'),
  pear_celestial: require('../assets/pixel/pear_celestial.png'),
  pear_primordial: require('../assets/pixel/pear_primordial.png'),
  pear_lucky: require('../assets/pixel/pear_lucky.png'),
  pear_bond: require('../assets/pixel/pear_bond.png'),
  persimmon_mythic: require('../assets/pixel/persimmon_mythic.png'),
  persimmon_celestial: require('../assets/pixel/persimmon_celestial.png'),
  persimmon_primordial: require('../assets/pixel/persimmon_primordial.png'),
  persimmon_lucky: require('../assets/pixel/persimmon_lucky.png'),
  persimmon_bond: require('../assets/pixel/persimmon_bond.png'),
  lemon_mythic: require('../assets/pixel/lemon_mythic.png'),
  lemon_celestial: require('../assets/pixel/lemon_celestial.png'),
  lemon_primordial: require('../assets/pixel/lemon_primordial.png'),
  lemon_lucky: require('../assets/pixel/lemon_lucky.png'),
  lemon_bond: require('../assets/pixel/lemon_bond.png'),
  cherry: require('../assets/pixel/cherry.png'),
  peach: require('../assets/pixel/peach.png'),
  apple: require('../assets/pixel/apple.png'),
  mandarin: require('../assets/pixel/mandarin.png'),
  apricot: require('../assets/pixel/apricot.png'),
  plum: require('../assets/pixel/plum.png'),
  pear: require('../assets/pixel/pear.png'),
  persimmon: require('../assets/pixel/persimmon.png'),
  lemon: require('../assets/pixel/lemon.png'),
  orchard: require('../assets/pixel/orchard.png'),
  picker: require('../assets/pixel/picker.png'),
  shears: require('../assets/pixel/shears.png'),
  shovel: require('../assets/pixel/shovel.png'),
  shop: require('../assets/pixel/shop.png'),
  egg: require('../assets/pixel/egg.png'),
  chick: require('../assets/pixel/chick.png'),
  chick_brown: require('../assets/pixel/chick_brown.png'),
  egg_brown: require('../assets/pixel/egg_brown.png'),
  chick_gold: require('../assets/pixel/chick_gold.png'),
  egg_gold: require('../assets/pixel/egg_gold.png'),
  chick_rainbow: require('../assets/pixel/chick_rainbow.png'),
  egg_rainbow: require('../assets/pixel/egg_rainbow.png'),
  chick_phoenix: require('../assets/pixel/chick_phoenix.png'),
  egg_phoenix: require('../assets/pixel/egg_phoenix.png'),
  puppy: require('../assets/pixel/puppy.png'),
  npc_innkeeper: require('../assets/pixel/npc_innkeeper.png'),
  npc_mage: require('../assets/pixel/npc_mage.png'),
  npc_knight: require('../assets/pixel/npc_knight.png'),
  npc_healer: require('../assets/pixel/npc_healer.png'),
  npc_hero: require('../assets/pixel/npc_hero.png'),
  npc_anon: require('../assets/pixel/npc_anon.png'),
  deco_fence: require('../assets/pixel/deco_fence.png'),
  deco_flowerbed: require('../assets/pixel/deco_flowerbed.png'),
  deco_scarecrow: require('../assets/pixel/deco_scarecrow.png'),
  deco_lamp: require('../assets/pixel/deco_lamp.png'),
  deco_fountain: require('../assets/pixel/deco_fountain.png'),
  abyss_eggplant: require('../assets/pixel/abyss_eggplant.png'),
  bag: require('../assets/pixel/bag.png'),
  book: require('../assets/pixel/book.png'),
  carriage_pumpkin: require('../assets/pixel/carriage_pumpkin.png'),
  carrot: require('../assets/pixel/carrot.png'),
  carrot_odd: require('../assets/pixel/carrot_odd.png'),
  carrot_hero: require('../assets/pixel/carrot_hero.png'),
  carrot_dream: require('../assets/pixel/carrot_dream.png'),
  carrot_celestial: require('../assets/pixel/carrot_celestial.png'),
  carrot_mythic: require('../assets/pixel/carrot_mythic.png'),
  carrot_primordial: require('../assets/pixel/carrot_primordial.png'),
  carrot_lucky: require('../assets/pixel/carrot_lucky.png'),
  carrot_bond: require('../assets/pixel/carrot_bond.png'),
  carrot_ripe: require('../assets/pixel/carrot_ripe.png'),
  carrot_top: require('../assets/pixel/carrot_top.png'),
  corn: require('../assets/pixel/corn.png'),
  corn_celestial: require('../assets/pixel/corn_celestial.png'),
  corn_mythic: require('../assets/pixel/corn_mythic.png'),
  corn_primordial: require('../assets/pixel/corn_primordial.png'),
  corn_lucky: require('../assets/pixel/corn_lucky.png'),
  corn_bond: require('../assets/pixel/corn_bond.png'),
  corn_ripe: require('../assets/pixel/corn_ripe.png'),
  corn_top: require('../assets/pixel/corn_top.png'),
  diamond: require('../assets/pixel/diamond.png'),
  dragon_turnip: require('../assets/pixel/dragon_turnip.png'),
  earth_carrot: require('../assets/pixel/earth_carrot.png'),
  eggplant: require('../assets/pixel/eggplant.png'),
  eggplant_celestial: require('../assets/pixel/eggplant_celestial.png'),
  eggplant_mythic: require('../assets/pixel/eggplant_mythic.png'),
  eggplant_primordial: require('../assets/pixel/eggplant_primordial.png'),
  eggplant_lucky: require('../assets/pixel/eggplant_lucky.png'),
  eggplant_bond: require('../assets/pixel/eggplant_bond.png'),
  eggplant_ripe: require('../assets/pixel/eggplant_ripe.png'),
  eggplant_top: require('../assets/pixel/eggplant_top.png'),
  fairy_carrot: require('../assets/pixel/fairy_carrot.png'),
  farmer: require('../assets/pixel/farmer.png'),
  fertilizer: require('../assets/pixel/fertilizer.png'),
  frost_watermelon: require('../assets/pixel/frost_watermelon.png'),
  giant_watermelon: require('../assets/pixel/giant_watermelon.png'),
  goddess_strawberry: require('../assets/pixel/goddess_strawberry.png'),
  grape: require('../assets/pixel/grape.png'),
  grape_celestial: require('../assets/pixel/grape_celestial.png'),
  grape_mythic: require('../assets/pixel/grape_mythic.png'),
  grape_primordial: require('../assets/pixel/grape_primordial.png'),
  grape_lucky: require('../assets/pixel/grape_lucky.png'),
  grape_bond: require('../assets/pixel/grape_bond.png'),
  grape_ripe: require('../assets/pixel/grape_ripe.png'),
  grape_top: require('../assets/pixel/grape_top.png'),
  melon: require('../assets/pixel/melon.png'),
  melon_celestial: require('../assets/pixel/melon_celestial.png'),
  melon_mythic: require('../assets/pixel/melon_mythic.png'),
  melon_primordial: require('../assets/pixel/melon_primordial.png'),
  melon_lucky: require('../assets/pixel/melon_lucky.png'),
  melon_bond: require('../assets/pixel/melon_bond.png'),
  melon_ripe: require('../assets/pixel/melon_ripe.png'),
  melon_top: require('../assets/pixel/melon_top.png'),
  moonlight_melon: require('../assets/pixel/moonlight_melon.png'),
  crown_melon: require('../assets/pixel/crown_melon.png'),
  sprout_melon: require('../assets/pixel/sprout_melon.png'),
  ginseng: require('../assets/pixel/ginseng.png'),
  ginseng_celestial: require('../assets/pixel/ginseng_celestial.png'),
  ginseng_mythic: require('../assets/pixel/ginseng_mythic.png'),
  ginseng_primordial: require('../assets/pixel/ginseng_primordial.png'),
  ginseng_lucky: require('../assets/pixel/ginseng_lucky.png'),
  ginseng_bond: require('../assets/pixel/ginseng_bond.png'),
  ginseng_ripe: require('../assets/pixel/ginseng_ripe.png'),
  ginseng_top: require('../assets/pixel/ginseng_top.png'),
  wild_ginseng: require('../assets/pixel/wild_ginseng.png'),
  millennium_ginseng: require('../assets/pixel/millennium_ginseng.png'),
  sprout_ginseng: require('../assets/pixel/sprout_ginseng.png'),
  chili: require('../assets/pixel/chili.png'),
  chili_celestial: require('../assets/pixel/chili_celestial.png'),
  chili_mythic: require('../assets/pixel/chili_mythic.png'),
  chili_primordial: require('../assets/pixel/chili_primordial.png'),
  chili_lucky: require('../assets/pixel/chili_lucky.png'),
  chili_bond: require('../assets/pixel/chili_bond.png'),
  chili_ripe: require('../assets/pixel/chili_ripe.png'),
  chili_top: require('../assets/pixel/chili_top.png'),
  flame_chili: require('../assets/pixel/flame_chili.png'),
  dragon_chili: require('../assets/pixel/dragon_chili.png'),
  sprout_chili: require('../assets/pixel/sprout_chili.png'),
  pineapple: require('../assets/pixel/pineapple.png'),
  pineapple_celestial: require('../assets/pixel/pineapple_celestial.png'),
  pineapple_mythic: require('../assets/pixel/pineapple_mythic.png'),
  pineapple_primordial: require('../assets/pixel/pineapple_primordial.png'),
  pineapple_lucky: require('../assets/pixel/pineapple_lucky.png'),
  pineapple_bond: require('../assets/pixel/pineapple_bond.png'),
  pineapple_ripe: require('../assets/pixel/pineapple_ripe.png'),
  pineapple_top: require('../assets/pixel/pineapple_top.png'),
  star_pineapple: require('../assets/pixel/star_pineapple.png'),
  sun_pineapple: require('../assets/pixel/sun_pineapple.png'),
  sprout_pineapple: require('../assets/pixel/sprout_pineapple.png'),
  dragonfruit: require('../assets/pixel/dragonfruit.png'),
  dragonfruit_celestial: require('../assets/pixel/dragonfruit_celestial.png'),
  dragonfruit_mythic: require('../assets/pixel/dragonfruit_mythic.png'),
  dragonfruit_primordial: require('../assets/pixel/dragonfruit_primordial.png'),
  dragonfruit_lucky: require('../assets/pixel/dragonfruit_lucky.png'),
  dragonfruit_bond: require('../assets/pixel/dragonfruit_bond.png'),
  dragonfruit_ripe: require('../assets/pixel/dragonfruit_ripe.png'),
  dragonfruit_top: require('../assets/pixel/dragonfruit_top.png'),
  azure_dragonfruit: require('../assets/pixel/azure_dragonfruit.png'),
  golden_dragonfruit: require('../assets/pixel/golden_dragonfruit.png'),
  sprout_dragonfruit: require('../assets/pixel/sprout_dragonfruit.png'),
  saffron: require('../assets/pixel/saffron.png'),
  saffron_celestial: require('../assets/pixel/saffron_celestial.png'),
  saffron_mythic: require('../assets/pixel/saffron_mythic.png'),
  saffron_primordial: require('../assets/pixel/saffron_primordial.png'),
  saffron_lucky: require('../assets/pixel/saffron_lucky.png'),
  saffron_bond: require('../assets/pixel/saffron_bond.png'),
  saffron_ripe: require('../assets/pixel/saffron_ripe.png'),
  saffron_top: require('../assets/pixel/saffron_top.png'),
  frost_saffron: require('../assets/pixel/frost_saffron.png'),
  golden_saffron: require('../assets/pixel/golden_saffron.png'),
  sprout_saffron: require('../assets/pixel/sprout_saffron.png'),
  grass: require('../assets/pixel/grass.png'),
  heart_strawberry: require('../assets/pixel/heart_strawberry.png'),
  heaven_wheat: require('../assets/pixel/heaven_wheat.png'),
  hoe: require('../assets/pixel/hoe.png'),
  lava_sweetpotato: require('../assets/pixel/lava_sweetpotato.png'),
  mana_mushroom: require('../assets/pixel/mana_mushroom.png'),
  millennium_grape: require('../assets/pixel/millennium_grape.png'),
  moon_potato: require('../assets/pixel/moon_potato.png'),
  night_eggplant: require('../assets/pixel/night_eggplant.png'),
  phoenix_turnip: require('../assets/pixel/phoenix_turnip.png'),
  potato: require('../assets/pixel/potato.png'),
  potato_sig: require('../assets/pixel/potato_sig.png'),
  wheat_sig: require('../assets/pixel/wheat_sig.png'),
  turnip_sig: require('../assets/pixel/turnip_sig.png'),
  carrot_sig: require('../assets/pixel/carrot_sig.png'),
  pumpkin_sig: require('../assets/pixel/pumpkin_sig.png'),
  strawberry_sig: require('../assets/pixel/strawberry_sig.png'),
  corn_sig: require('../assets/pixel/corn_sig.png'),
  tomato_sig: require('../assets/pixel/tomato_sig.png'),
  eggplant_sig: require('../assets/pixel/eggplant_sig.png'),
  sweetpotato_sig: require('../assets/pixel/sweetpotato_sig.png'),
  watermelon_sig: require('../assets/pixel/watermelon_sig.png'),
  grape_sig: require('../assets/pixel/grape_sig.png'),
  melon_sig: require('../assets/pixel/melon_sig.png'),
  ginseng_sig: require('../assets/pixel/ginseng_sig.png'),
  chili_sig: require('../assets/pixel/chili_sig.png'),
  pineapple_sig: require('../assets/pixel/pineapple_sig.png'),
  dragonfruit_sig: require('../assets/pixel/dragonfruit_sig.png'),
  saffron_sig: require('../assets/pixel/saffron_sig.png'),
  cherry_sig: require('../assets/pixel/cherry_sig.png'),
  peach_sig: require('../assets/pixel/peach_sig.png'),
  apple_sig: require('../assets/pixel/apple_sig.png'),
  mandarin_sig: require('../assets/pixel/mandarin_sig.png'),
  apricot_sig: require('../assets/pixel/apricot_sig.png'),
  plum_sig: require('../assets/pixel/plum_sig.png'),
  pear_sig: require('../assets/pixel/pear_sig.png'),
  persimmon_sig: require('../assets/pixel/persimmon_sig.png'),
  lemon_sig: require('../assets/pixel/lemon_sig.png'),
  carp_sig: require('../assets/pixel/carp_sig.png'),
  trout_sig: require('../assets/pixel/trout_sig.png'),
  salmon_sig: require('../assets/pixel/salmon_sig.png'),
  smelt_sig: require('../assets/pixel/smelt_sig.png'),
  goldfish_sig: require('../assets/pixel/goldfish_sig.png'),
  catfish_sig: require('../assets/pixel/catfish_sig.png'),
  eel_sig: require('../assets/pixel/eel_sig.png'),
  puffer_sig: require('../assets/pixel/puffer_sig.png'),
  seahorse_sig: require('../assets/pixel/seahorse_sig.png'),
  jellyfish_sig: require('../assets/pixel/jellyfish_sig.png'),
  octopus_sig: require('../assets/pixel/octopus_sig.png'),
  ray_sig: require('../assets/pixel/ray_sig.png'),
  angler_sig: require('../assets/pixel/angler_sig.png'),
  sunfish_sig: require('../assets/pixel/sunfish_sig.png'),
  shark_sig: require('../assets/pixel/shark_sig.png'),
  merfish_sig: require('../assets/pixel/merfish_sig.png'),
  seadrake_sig: require('../assets/pixel/seadrake_sig.png'),
  mermaid_sig: require('../assets/pixel/mermaid_sig.png'),
  potato_odd: require('../assets/pixel/potato_odd.png'),
  potato_hero: require('../assets/pixel/potato_hero.png'),
  potato_dream: require('../assets/pixel/potato_dream.png'),
  potato_celestial: require('../assets/pixel/potato_celestial.png'),
  potato_mythic: require('../assets/pixel/potato_mythic.png'),
  potato_primordial: require('../assets/pixel/potato_primordial.png'),
  potato_lucky: require('../assets/pixel/potato_lucky.png'),
  potato_bond: require('../assets/pixel/potato_bond.png'),
  potato_ripe: require('../assets/pixel/potato_ripe.png'),
  potato_top: require('../assets/pixel/potato_top.png'),
  pumpkin: require('../assets/pixel/pumpkin.png'),
  pumpkin_celestial: require('../assets/pixel/pumpkin_celestial.png'),
  pumpkin_mythic: require('../assets/pixel/pumpkin_mythic.png'),
  pumpkin_primordial: require('../assets/pixel/pumpkin_primordial.png'),
  pumpkin_lucky: require('../assets/pixel/pumpkin_lucky.png'),
  pumpkin_bond: require('../assets/pixel/pumpkin_bond.png'),
  pumpkin_ripe: require('../assets/pixel/pumpkin_ripe.png'),
  pumpkin_top: require('../assets/pixel/pumpkin_top.png'),
  roast_sweetpotato: require('../assets/pixel/roast_sweetpotato.png'),
  root: require('../assets/pixel/root.png'),
  hoe_1: require('../assets/pixel/hoe_1.png'),
  pick: require('../assets/pixel/pick.png'),
  pick_1: require('../assets/pixel/pick_1.png'),
  pick_2: require('../assets/pixel/pick_2.png'),
  pick_3: require('../assets/pixel/pick_3.png'),
  rod_tool: require('../assets/pixel/rod_tool.png'),
  rod_tool_1: require('../assets/pixel/rod_tool_1.png'),
  rod_tool_2: require('../assets/pixel/rod_tool_2.png'),
  rod_tool_3: require('../assets/pixel/rod_tool_3.png'),
  basket: require('../assets/pixel/basket.png'),
  basket_1: require('../assets/pixel/basket_1.png'),
  basket_2: require('../assets/pixel/basket_2.png'),
  basket_3: require('../assets/pixel/basket_3.png'),
  pail: require('../assets/pixel/pail.png'),
  pail_1: require('../assets/pixel/pail_1.png'),
  pail_2: require('../assets/pixel/pail_2.png'),
  pail_3: require('../assets/pixel/pail_3.png'),
  fert_plus: require('../assets/pixel/fert_plus.png'),
  hoe_2: require('../assets/pixel/hoe_2.png'),
  hoe_3: require('../assets/pixel/hoe_3.png'),
  water_1: require('../assets/pixel/water_1.png'),
  water_2: require('../assets/pixel/water_2.png'),
  water_3: require('../assets/pixel/water_3.png'),
  sickle_1: require('../assets/pixel/sickle_1.png'),
  sickle_2: require('../assets/pixel/sickle_2.png'),
  sickle_3: require('../assets/pixel/sickle_3.png'),
  gavel: require('../assets/pixel/gavel.png'),
  scroll: require('../assets/pixel/scroll.png'),
  seeds: require('../assets/pixel/seeds.png'),
  sickle: require('../assets/pixel/sickle.png'),
  sprout: require('../assets/pixel/sprout.png'),
  sprout_carrot: require('../assets/pixel/sprout_carrot.png'),
  sprout_corn: require('../assets/pixel/sprout_corn.png'),
  sprout_eggplant: require('../assets/pixel/sprout_eggplant.png'),
  sprout_grape: require('../assets/pixel/sprout_grape.png'),
  sprout_pumpkin: require('../assets/pixel/sprout_pumpkin.png'),
  sprout_strawberry: require('../assets/pixel/sprout_strawberry.png'),
  sprout_sweetpotato: require('../assets/pixel/sprout_sweetpotato.png'),
  sprout_tomato: require('../assets/pixel/sprout_tomato.png'),
  sprout_turnip: require('../assets/pixel/sprout_turnip.png'),
  sprout_watermelon: require('../assets/pixel/sprout_watermelon.png'),
  sprout_wheat: require('../assets/pixel/sprout_wheat.png'),
  star_tomato: require('../assets/pixel/star_tomato.png'),
  star_wheat: require('../assets/pixel/star_wheat.png'),
  stone: require('../assets/pixel/stone.png'),
  strawberry: require('../assets/pixel/strawberry.png'),
  strawberry_odd: require('../assets/pixel/strawberry_odd.png'),
  strawberry_hero: require('../assets/pixel/strawberry_hero.png'),
  strawberry_dream: require('../assets/pixel/strawberry_dream.png'),
  strawberry_celestial: require('../assets/pixel/strawberry_celestial.png'),
  strawberry_mythic: require('../assets/pixel/strawberry_mythic.png'),
  strawberry_primordial: require('../assets/pixel/strawberry_primordial.png'),
  strawberry_lucky: require('../assets/pixel/strawberry_lucky.png'),
  strawberry_bond: require('../assets/pixel/strawberry_bond.png'),
  strawberry_ripe: require('../assets/pixel/strawberry_ripe.png'),
  strawberry_top: require('../assets/pixel/strawberry_top.png'),
  sun_corn: require('../assets/pixel/sun_corn.png'),
  sunrise_tomato: require('../assets/pixel/sunrise_tomato.png'),
  sweetpotato: require('../assets/pixel/sweetpotato.png'),
  sweetpotato_celestial: require('../assets/pixel/sweetpotato_celestial.png'),
  sweetpotato_mythic: require('../assets/pixel/sweetpotato_mythic.png'),
  sweetpotato_primordial: require('../assets/pixel/sweetpotato_primordial.png'),
  sweetpotato_lucky: require('../assets/pixel/sweetpotato_lucky.png'),
  sweetpotato_bond: require('../assets/pixel/sweetpotato_bond.png'),
  sweetpotato_ripe: require('../assets/pixel/sweetpotato_ripe.png'),
  sweetpotato_top: require('../assets/pixel/sweetpotato_top.png'),
  thunder_corn: require('../assets/pixel/thunder_corn.png'),
  tomato: require('../assets/pixel/tomato.png'),
  tomato_celestial: require('../assets/pixel/tomato_celestial.png'),
  tomato_mythic: require('../assets/pixel/tomato_mythic.png'),
  tomato_primordial: require('../assets/pixel/tomato_primordial.png'),
  tomato_lucky: require('../assets/pixel/tomato_lucky.png'),
  tomato_bond: require('../assets/pixel/tomato_bond.png'),
  tomato_ripe: require('../assets/pixel/tomato_ripe.png'),
  tomato_top: require('../assets/pixel/tomato_top.png'),
  turnip: require('../assets/pixel/turnip.png'),
  turnip_odd: require('../assets/pixel/turnip_odd.png'),
  turnip_hero: require('../assets/pixel/turnip_hero.png'),
  turnip_dream: require('../assets/pixel/turnip_dream.png'),
  turnip_celestial: require('../assets/pixel/turnip_celestial.png'),
  turnip_mythic: require('../assets/pixel/turnip_mythic.png'),
  turnip_primordial: require('../assets/pixel/turnip_primordial.png'),
  turnip_lucky: require('../assets/pixel/turnip_lucky.png'),
  turnip_bond: require('../assets/pixel/turnip_bond.png'),
  turnip_ripe: require('../assets/pixel/turnip_ripe.png'),
  turnip_top: require('../assets/pixel/turnip_top.png'),
  water: require('../assets/pixel/water.png'),
  watermelon: require('../assets/pixel/watermelon.png'),
  watermelon_celestial: require('../assets/pixel/watermelon_celestial.png'),
  watermelon_mythic: require('../assets/pixel/watermelon_mythic.png'),
  watermelon_primordial: require('../assets/pixel/watermelon_primordial.png'),
  watermelon_lucky: require('../assets/pixel/watermelon_lucky.png'),
  watermelon_bond: require('../assets/pixel/watermelon_bond.png'),
  watermelon_ripe: require('../assets/pixel/watermelon_ripe.png'),
  watermelon_top: require('../assets/pixel/watermelon_top.png'),
  wheat: require('../assets/pixel/wheat.png'),
  wheat_celestial: require('../assets/pixel/wheat_celestial.png'),
  wheat_mythic: require('../assets/pixel/wheat_mythic.png'),
  wheat_primordial: require('../assets/pixel/wheat_primordial.png'),
  wheat_lucky: require('../assets/pixel/wheat_lucky.png'),
  wheat_bond: require('../assets/pixel/wheat_bond.png'),
  wheat_ripe: require('../assets/pixel/wheat_ripe.png'),
  wheat_top: require('../assets/pixel/wheat_top.png'),
  wine_grape: require('../assets/pixel/wine_grape.png'),
  witch_pumpkin: require('../assets/pixel/witch_pumpkin.png'),
  ancient_cheese: require('../assets/pixel/ancient_cheese.png'),
  animal_cow: require('../assets/pixel/animal_cow.png'),
  animal_goat: require('../assets/pixel/animal_goat.png'),
  animal_griffin: require('../assets/pixel/animal_griffin.png'),
  animal_sheep: require('../assets/pixel/animal_sheep.png'),
  animal_unicorn: require('../assets/pixel/animal_unicorn.png'),
  aurora_smelt: require('../assets/pixel/aurora_smelt.png'),
  bait_magic: require('../assets/pixel/bait_magic.png'),
  bait_shiny: require('../assets/pixel/bait_shiny.png'),
  bait_worm: require('../assets/pixel/bait_worm.png'),
  carp: require('../assets/pixel/carp.png'),
  abyss_angler: require('../assets/pixel/abyss_angler.png'),
  angler: require('../assets/pixel/angler.png'),
  angler_bond: require('../assets/pixel/angler_bond.png'),
  angler_celestial: require('../assets/pixel/angler_celestial.png'),
  angler_lucky: require('../assets/pixel/angler_lucky.png'),
  angler_mythic: require('../assets/pixel/angler_mythic.png'),
  angler_primordial: require('../assets/pixel/angler_primordial.png'),
  angler_ripe: require('../assets/pixel/angler_ripe.png'),
  angler_top: require('../assets/pixel/angler_top.png'),
  balloon_puffer: require('../assets/pixel/balloon_puffer.png'),
  catfish: require('../assets/pixel/catfish.png'),
  catfish_bond: require('../assets/pixel/catfish_bond.png'),
  catfish_celestial: require('../assets/pixel/catfish_celestial.png'),
  catfish_lucky: require('../assets/pixel/catfish_lucky.png'),
  catfish_mythic: require('../assets/pixel/catfish_mythic.png'),
  catfish_primordial: require('../assets/pixel/catfish_primordial.png'),
  catfish_ripe: require('../assets/pixel/catfish_ripe.png'),
  catfish_top: require('../assets/pixel/catfish_top.png'),
  coral_seahorse: require('../assets/pixel/coral_seahorse.png'),
  dragon_eel: require('../assets/pixel/dragon_eel.png'),
  eel: require('../assets/pixel/eel.png'),
  eel_bond: require('../assets/pixel/eel_bond.png'),
  eel_celestial: require('../assets/pixel/eel_celestial.png'),
  eel_lucky: require('../assets/pixel/eel_lucky.png'),
  eel_mythic: require('../assets/pixel/eel_mythic.png'),
  eel_primordial: require('../assets/pixel/eel_primordial.png'),
  eel_ripe: require('../assets/pixel/eel_ripe.png'),
  eel_top: require('../assets/pixel/eel_top.png'),
  galaxy_jelly: require('../assets/pixel/galaxy_jelly.png'),
  goldfish: require('../assets/pixel/goldfish.png'),
  goldfish_bond: require('../assets/pixel/goldfish_bond.png'),
  goldfish_celestial: require('../assets/pixel/goldfish_celestial.png'),
  goldfish_lucky: require('../assets/pixel/goldfish_lucky.png'),
  goldfish_mythic: require('../assets/pixel/goldfish_mythic.png'),
  goldfish_primordial: require('../assets/pixel/goldfish_primordial.png'),
  goldfish_ripe: require('../assets/pixel/goldfish_ripe.png'),
  goldfish_top: require('../assets/pixel/goldfish_top.png'),
  hammer_shark: require('../assets/pixel/hammer_shark.png'),
  ink_master: require('../assets/pixel/ink_master.png'),
  jellyfish: require('../assets/pixel/jellyfish.png'),
  jellyfish_bond: require('../assets/pixel/jellyfish_bond.png'),
  jellyfish_celestial: require('../assets/pixel/jellyfish_celestial.png'),
  jellyfish_lucky: require('../assets/pixel/jellyfish_lucky.png'),
  jellyfish_mythic: require('../assets/pixel/jellyfish_mythic.png'),
  jellyfish_primordial: require('../assets/pixel/jellyfish_primordial.png'),
  jellyfish_ripe: require('../assets/pixel/jellyfish_ripe.png'),
  jellyfish_top: require('../assets/pixel/jellyfish_top.png'),
  king_catfish: require('../assets/pixel/king_catfish.png'),
  kraken_baby: require('../assets/pixel/kraken_baby.png'),
  lamp_angler: require('../assets/pixel/lamp_angler.png'),
  lantern_jelly: require('../assets/pixel/lantern_jelly.png'),
  megalodon: require('../assets/pixel/megalodon.png'),
  mermaid: require('../assets/pixel/mermaid.png'),
  mermaid_bond: require('../assets/pixel/mermaid_bond.png'),
  mermaid_celestial: require('../assets/pixel/mermaid_celestial.png'),
  mermaid_lucky: require('../assets/pixel/mermaid_lucky.png'),
  mermaid_mythic: require('../assets/pixel/mermaid_mythic.png'),
  mermaid_primordial: require('../assets/pixel/mermaid_primordial.png'),
  mermaid_ripe: require('../assets/pixel/mermaid_ripe.png'),
  mermaid_top: require('../assets/pixel/mermaid_top.png'),
  moon_puffer: require('../assets/pixel/moon_puffer.png'),
  night_ray: require('../assets/pixel/night_ray.png'),
  octopus: require('../assets/pixel/octopus.png'),
  octopus_bond: require('../assets/pixel/octopus_bond.png'),
  octopus_celestial: require('../assets/pixel/octopus_celestial.png'),
  octopus_lucky: require('../assets/pixel/octopus_lucky.png'),
  octopus_mythic: require('../assets/pixel/octopus_mythic.png'),
  octopus_primordial: require('../assets/pixel/octopus_primordial.png'),
  octopus_ripe: require('../assets/pixel/octopus_ripe.png'),
  octopus_top: require('../assets/pixel/octopus_top.png'),
  pearl_mermaid: require('../assets/pixel/pearl_mermaid.png'),
  phoenix_goldfish: require('../assets/pixel/phoenix_goldfish.png'),
  puffer: require('../assets/pixel/puffer.png'),
  puffer_bond: require('../assets/pixel/puffer_bond.png'),
  puffer_celestial: require('../assets/pixel/puffer_celestial.png'),
  puffer_lucky: require('../assets/pixel/puffer_lucky.png'),
  puffer_mythic: require('../assets/pixel/puffer_mythic.png'),
  puffer_primordial: require('../assets/pixel/puffer_primordial.png'),
  puffer_ripe: require('../assets/pixel/puffer_ripe.png'),
  puffer_top: require('../assets/pixel/puffer_top.png'),
  ray: require('../assets/pixel/ray.png'),
  ray_bond: require('../assets/pixel/ray_bond.png'),
  ray_celestial: require('../assets/pixel/ray_celestial.png'),
  ray_lucky: require('../assets/pixel/ray_lucky.png'),
  ray_mythic: require('../assets/pixel/ray_mythic.png'),
  ray_primordial: require('../assets/pixel/ray_primordial.png'),
  ray_ripe: require('../assets/pixel/ray_ripe.png'),
  ray_top: require('../assets/pixel/ray_top.png'),
  saint_sunfish: require('../assets/pixel/saint_sunfish.png'),
  sea_knight: require('../assets/pixel/sea_knight.png'),
  sea_queen: require('../assets/pixel/sea_queen.png'),
  seahorse: require('../assets/pixel/seahorse.png'),
  seahorse_bond: require('../assets/pixel/seahorse_bond.png'),
  seahorse_celestial: require('../assets/pixel/seahorse_celestial.png'),
  seahorse_lucky: require('../assets/pixel/seahorse_lucky.png'),
  seahorse_mythic: require('../assets/pixel/seahorse_mythic.png'),
  seahorse_primordial: require('../assets/pixel/seahorse_primordial.png'),
  seahorse_ripe: require('../assets/pixel/seahorse_ripe.png'),
  seahorse_top: require('../assets/pixel/seahorse_top.png'),
  shark: require('../assets/pixel/shark.png'),
  shark_bond: require('../assets/pixel/shark_bond.png'),
  shark_celestial: require('../assets/pixel/shark_celestial.png'),
  shark_lucky: require('../assets/pixel/shark_lucky.png'),
  shark_mythic: require('../assets/pixel/shark_mythic.png'),
  shark_primordial: require('../assets/pixel/shark_primordial.png'),
  shark_ripe: require('../assets/pixel/shark_ripe.png'),
  shark_top: require('../assets/pixel/shark_top.png'),
  sky_ray: require('../assets/pixel/sky_ray.png'),
  spark_eel: require('../assets/pixel/spark_eel.png'),
  sun_sunfish: require('../assets/pixel/sun_sunfish.png'),
  sunfish: require('../assets/pixel/sunfish.png'),
  sunfish_bond: require('../assets/pixel/sunfish_bond.png'),
  sunfish_celestial: require('../assets/pixel/sunfish_celestial.png'),
  sunfish_lucky: require('../assets/pixel/sunfish_lucky.png'),
  sunfish_mythic: require('../assets/pixel/sunfish_mythic.png'),
  sunfish_primordial: require('../assets/pixel/sunfish_primordial.png'),
  sunfish_ripe: require('../assets/pixel/sunfish_ripe.png'),
  sunfish_top: require('../assets/pixel/sunfish_top.png'),
  thunder_catfish: require('../assets/pixel/thunder_catfish.png'),
  veil_goldfish: require('../assets/pixel/veil_goldfish.png'),
  carp_celestial: require('../assets/pixel/carp_celestial.png'),
  carp_mythic: require('../assets/pixel/carp_mythic.png'),
  carp_primordial: require('../assets/pixel/carp_primordial.png'),
  carp_lucky: require('../assets/pixel/carp_lucky.png'),
  carp_bond: require('../assets/pixel/carp_bond.png'),
  carp_ripe: require('../assets/pixel/carp_ripe.png'),
  carp_top: require('../assets/pixel/carp_top.png'),
  cloud_milk: require('../assets/pixel/cloud_milk.png'),
  cloud_wool: require('../assets/pixel/cloud_wool.png'),
  dragon_carp: require('../assets/pixel/dragon_carp.png'),
  dream_mane: require('../assets/pixel/dream_mane.png'),
  falls_trout: require('../assets/pixel/falls_trout.png'),
  feather: require('../assets/pixel/feather.png'),
  feather_celestial: require('../assets/pixel/feather_celestial.png'),
  feather_mythic: require('../assets/pixel/feather_mythic.png'),
  feather_primordial: require('../assets/pixel/feather_primordial.png'),
  feather_lucky: require('../assets/pixel/feather_lucky.png'),
  feather_bond: require('../assets/pixel/feather_bond.png'),
  feather_ripe: require('../assets/pixel/feather_ripe.png'),
  feather_top: require('../assets/pixel/feather_top.png'),
  fishery: require('../assets/pixel/fishery.png'),
  mine: require('../assets/pixel/mine.png'),
  ore_copper: require('../assets/pixel/ore_copper.png'),
  ore_iron: require('../assets/pixel/ore_iron.png'),
  ore_gold: require('../assets/pixel/ore_gold.png'),
  ore_gem: require('../assets/pixel/ore_gem.png'),
  map: require('../assets/pixel/map.png'),
  art_flour: require('../assets/pixel/art_flour.png'),
  art_butter: require('../assets/pixel/art_butter.png'),
  art_cheese: require('../assets/pixel/art_cheese.png'),
  art_bread: require('../assets/pixel/art_bread.png'),
  art_pie: require('../assets/pixel/art_pie.png'),
  art_jam: require('../assets/pixel/art_jam.png'),
  art_yarn: require('../assets/pixel/art_yarn.png'),
  mill: require('../assets/pixel/mill.png'),
  castle: require('../assets/pixel/castle.png'),
  decree: require('../assets/pixel/decree.png'),
  rc_potato_pie: require('../assets/pixel/rc_potato_pie.png'),
  rc_carrot_soup: require('../assets/pixel/rc_carrot_soup.png'),
  rc_pumpkin_porridge: require('../assets/pixel/rc_pumpkin_porridge.png'),
  rc_corn_chowder: require('../assets/pixel/rc_corn_chowder.png'),
  rc_apple_pie: require('../assets/pixel/rc_apple_pie.png'),
  rc_tomato_pasta: require('../assets/pixel/rc_tomato_pasta.png'),
  rc_eggplant_stirfry: require('../assets/pixel/rc_eggplant_stirfry.png'),
  rc_trout_plate: require('../assets/pixel/rc_trout_plate.png'),
  rc_salmon_steak: require('../assets/pixel/rc_salmon_steak.png'),
  rc_strawberry_cake: require('../assets/pixel/rc_strawberry_cake.png'),
  rc_golden_gratin: require('../assets/pixel/rc_golden_gratin.png'),
  rc_rainbow_tart: require('../assets/pixel/rc_rainbow_tart.png'),
  rc_stamina_potion: require('../assets/pixel/rc_stamina_potion.png'),
  rc_growth_potion: require('../assets/pixel/rc_growth_potion.png'),
  rc_sea_potion: require('../assets/pixel/rc_sea_potion.png'),
  rc_shine_potion: require('../assets/pixel/rc_shine_potion.png'),
  rc_love_potion: require('../assets/pixel/rc_love_potion.png'),
  rc_brave_potion: require('../assets/pixel/rc_brave_potion.png'),
  rc_dream_potion: require('../assets/pixel/rc_dream_potion.png'),
  rc_star_potion: require('../assets/pixel/rc_star_potion.png'),
  npc_cook: require('../assets/pixel/npc_cook.png'),
  npc_alchemist: require('../assets/pixel/npc_alchemist.png'),
  decree_king: require('../assets/pixel/decree_king.png'),
  npc_king: require('../assets/pixel/npc_king.png'),
  decree_queen: require('../assets/pixel/decree_queen.png'),
  npc_queen: require('../assets/pixel/npc_queen.png'),
  decree_prince: require('../assets/pixel/decree_prince.png'),
  npc_prince: require('../assets/pixel/npc_prince.png'),
  goatmilk: require('../assets/pixel/goatmilk.png'),
  goatmilk_celestial: require('../assets/pixel/goatmilk_celestial.png'),
  goatmilk_mythic: require('../assets/pixel/goatmilk_mythic.png'),
  goatmilk_primordial: require('../assets/pixel/goatmilk_primordial.png'),
  goatmilk_lucky: require('../assets/pixel/goatmilk_lucky.png'),
  goatmilk_bond: require('../assets/pixel/goatmilk_bond.png'),
  goatmilk_ripe: require('../assets/pixel/goatmilk_ripe.png'),
  goatmilk_top: require('../assets/pixel/goatmilk_top.png'),
  gold_salmon: require('../assets/pixel/gold_salmon.png'),
  golden_fleece: require('../assets/pixel/golden_fleece.png'),
  hay: require('../assets/pixel/hay.png'),
  herb_cheese: require('../assets/pixel/herb_cheese.png'),
  leviathan: require('../assets/pixel/leviathan.png'),
  mane: require('../assets/pixel/mane.png'),
  mane_celestial: require('../assets/pixel/mane_celestial.png'),
  mane_mythic: require('../assets/pixel/mane_mythic.png'),
  mane_primordial: require('../assets/pixel/mane_primordial.png'),
  mane_lucky: require('../assets/pixel/mane_lucky.png'),
  mane_bond: require('../assets/pixel/mane_bond.png'),
  mane_ripe: require('../assets/pixel/mane_ripe.png'),
  mane_top: require('../assets/pixel/mane_top.png'),
  maple_salmon: require('../assets/pixel/maple_salmon.png'),
  merfish: require('../assets/pixel/merfish.png'),
  merfish_celestial: require('../assets/pixel/merfish_celestial.png'),
  merfish_mythic: require('../assets/pixel/merfish_mythic.png'),
  merfish_primordial: require('../assets/pixel/merfish_primordial.png'),
  merfish_lucky: require('../assets/pixel/merfish_lucky.png'),
  merfish_bond: require('../assets/pixel/merfish_bond.png'),
  merfish_ripe: require('../assets/pixel/merfish_ripe.png'),
  merfish_top: require('../assets/pixel/merfish_top.png'),
  mermaid_fish: require('../assets/pixel/mermaid_fish.png'),
  milk: require('../assets/pixel/milk.png'),
  milk_celestial: require('../assets/pixel/milk_celestial.png'),
  milk_mythic: require('../assets/pixel/milk_mythic.png'),
  milk_primordial: require('../assets/pixel/milk_primordial.png'),
  milk_lucky: require('../assets/pixel/milk_lucky.png'),
  milk_bond: require('../assets/pixel/milk_bond.png'),
  milk_ripe: require('../assets/pixel/milk_ripe.png'),
  milk_top: require('../assets/pixel/milk_top.png'),
  moon_mane: require('../assets/pixel/moon_mane.png'),
  moon_trout: require('../assets/pixel/moon_trout.png'),
  ranch: require('../assets/pixel/ranch.png'),
  sakura_carp: require('../assets/pixel/sakura_carp.png'),
  salmon: require('../assets/pixel/salmon.png'),
  salmon_celestial: require('../assets/pixel/salmon_celestial.png'),
  salmon_mythic: require('../assets/pixel/salmon_mythic.png'),
  salmon_primordial: require('../assets/pixel/salmon_primordial.png'),
  salmon_lucky: require('../assets/pixel/salmon_lucky.png'),
  salmon_bond: require('../assets/pixel/salmon_bond.png'),
  salmon_ripe: require('../assets/pixel/salmon_ripe.png'),
  salmon_top: require('../assets/pixel/salmon_top.png'),
  seadrake: require('../assets/pixel/seadrake.png'),
  seadrake_celestial: require('../assets/pixel/seadrake_celestial.png'),
  seadrake_mythic: require('../assets/pixel/seadrake_mythic.png'),
  seadrake_primordial: require('../assets/pixel/seadrake_primordial.png'),
  seadrake_lucky: require('../assets/pixel/seadrake_lucky.png'),
  seadrake_bond: require('../assets/pixel/seadrake_bond.png'),
  seadrake_ripe: require('../assets/pixel/seadrake_ripe.png'),
  seadrake_top: require('../assets/pixel/seadrake_top.png'),
  siren_fish: require('../assets/pixel/siren_fish.png'),
  smelt: require('../assets/pixel/smelt.png'),
  smelt_celestial: require('../assets/pixel/smelt_celestial.png'),
  smelt_mythic: require('../assets/pixel/smelt_mythic.png'),
  smelt_primordial: require('../assets/pixel/smelt_primordial.png'),
  smelt_lucky: require('../assets/pixel/smelt_lucky.png'),
  smelt_bond: require('../assets/pixel/smelt_bond.png'),
  smelt_ripe: require('../assets/pixel/smelt_ripe.png'),
  smelt_top: require('../assets/pixel/smelt_top.png'),
  star_cream: require('../assets/pixel/star_cream.png'),
  star_smelt: require('../assets/pixel/star_smelt.png'),
  storm_drake: require('../assets/pixel/storm_drake.png'),
  storm_feather: require('../assets/pixel/storm_feather.png'),
  sun_feather: require('../assets/pixel/sun_feather.png'),
  trout: require('../assets/pixel/trout.png'),
  trout_celestial: require('../assets/pixel/trout_celestial.png'),
  trout_mythic: require('../assets/pixel/trout_mythic.png'),
  trout_primordial: require('../assets/pixel/trout_primordial.png'),
  trout_lucky: require('../assets/pixel/trout_lucky.png'),
  trout_bond: require('../assets/pixel/trout_bond.png'),
  trout_ripe: require('../assets/pixel/trout_ripe.png'),
  trout_top: require('../assets/pixel/trout_top.png'),
  wool: require('../assets/pixel/wool.png'),
  wool_celestial: require('../assets/pixel/wool_celestial.png'),
  wool_mythic: require('../assets/pixel/wool_mythic.png'),
  wool_primordial: require('../assets/pixel/wool_primordial.png'),
  wool_lucky: require('../assets/pixel/wool_lucky.png'),
  wool_bond: require('../assets/pixel/wool_bond.png'),
  wool_ripe: require('../assets/pixel/wool_ripe.png'),
  wool_top: require('../assets/pixel/wool_top.png'),
  world_potato: require('../assets/pixel/world_potato.png'),
}

/** 작은 아이콘 (원본 12 · 16px, 달만 24px). */
export const icons = {
  attend: require('../assets/pixel/icon_attend.png'),
  /** 출석 창 안에서 쓰는 달력 (연한 한 줄 테두리). */
  attendSoft: require('../assets/pixel/icon_attend_soft.png'),
  diary: require('../assets/pixel/icon_diary.png'),
  ad: require('../assets/pixel/icon_ad.png'),
  adgift: require('../assets/pixel/icon_adgift.png'),
  coin: require('../assets/pixel/icon_coin.png'),
  drag: require('../assets/pixel/icon_drag.png'),
  drop: require('../assets/pixel/icon_drop.png'),
  gear: require('../assets/pixel/icon_gear.png'),
  gem: require('../assets/pixel/icon_gem.png'),
  heart: require('../assets/pixel/icon_heart.png'),
  lock: require('../assets/pixel/icon_lock.png'),
  lock_open: require('../assets/pixel/icon_lock_open.png'),
  moon: require('../assets/pixel/icon_moon.png'),
  /** 테두리 없는 달 (기력 충전 미리 보기). */
  moonSoft: require('../assets/pixel/icon_moon_soft.png'),
  rain_cloud: require('../assets/pixel/icon_rain_cloud.png'),
  snow_cloud: require('../assets/pixel/icon_snow_cloud.png'),
  star: require('../assets/pixel/icon_star.png'),
  sun: require('../assets/pixel/icon_sun.png'),
  storm: require('../assets/pixel/icon_storm.png'),
  rainbow: require('../assets/pixel/icon_rainbow.png'),
  heat: require('../assets/pixel/icon_heat.png'),
  fog: require('../assets/pixel/icon_fog.png'),
}
export type IconName = keyof typeof icons

/** 밭 타일 44×26px, 상태마다 두 가지 무늬. */
export const tiles = {
  dead: [require('../assets/pixel/tile_dead_0.png'), require('../assets/pixel/tile_dead_1.png')],
  dry: [require('../assets/pixel/tile_dry_0.png'), require('../assets/pixel/tile_dry_1.png')],
  grass: [require('../assets/pixel/tile_grass_0.png'), require('../assets/pixel/tile_grass_1.png')],
  lock: [require('../assets/pixel/tile_lock_0.png'), require('../assets/pixel/tile_lock_1.png')],
  next: [require('../assets/pixel/tile_next_0.png'), require('../assets/pixel/tile_next_1.png')],
  wet: [require('../assets/pixel/tile_wet_0.png'), require('../assets/pixel/tile_wet_1.png')],
  grass_autumn: [require('../assets/pixel/tile_grass_autumn_0.png'), require('../assets/pixel/tile_grass_autumn_1.png')],
  lock_autumn: [require('../assets/pixel/tile_lock_autumn_0.png'), require('../assets/pixel/tile_lock_autumn_1.png')],
  next_autumn: [require('../assets/pixel/tile_next_autumn_0.png'), require('../assets/pixel/tile_next_autumn_1.png')],
  grass_winter: [require('../assets/pixel/tile_grass_winter_0.png'), require('../assets/pixel/tile_grass_winter_1.png')],
  lock_winter: [require('../assets/pixel/tile_lock_winter_0.png'), require('../assets/pixel/tile_lock_winter_1.png')],
  next_winter: [require('../assets/pixel/tile_next_winter_0.png'), require('../assets/pixel/tile_next_winter_1.png')],
} as const
export type TileKind = keyof typeof tiles

/** 가로 띠 애니메이션. w · h 는 한 프레임의 원본 px, (ox, oy) 는 기준점. */
export type Strip = { source: number; frames: number; fps: number; w: number; h: number; ox: number; oy: number }
export const effects = {
  till: { source: require('../assets/pixel/fx_till.png'), frames: 10, fps: 15, w: 60, h: 40, ox: 30, oy: 30 },
  sprinkle: { source: require('../assets/pixel/fx_sprinkle.png'), frames: 11, fps: 15, w: 48, h: 44, ox: 24, oy: 34 },
  sow: { source: require('../assets/pixel/fx_sow.png'), frames: 11, fps: 15, w: 48, h: 40, ox: 24, oy: 30 },
  harvest: { source: require('../assets/pixel/fx_harvest.png'), frames: 12, fps: 15, w: 64, h: 56, ox: 32, oy: 42 },
  burst: { source: require('../assets/pixel/fx_collect_burst.png'), frames: 16, fps: 15, w: 112, h: 108, ox: 56, oy: 80 },
  levelUp: { source: require('../assets/pixel/fx_level_up.png'), frames: 17, fps: 15, w: 120, h: 112, ox: 60, oy: 100 },
  unearth: { source: require('../assets/pixel/fx_unearth.png'), frames: 14, fps: 15, w: 92, h: 60, ox: 46, oy: 44 },
  gem: { source: require('../assets/pixel/fx_gem.png'), frames: 18, fps: 15, w: 72, h: 72, ox: 36, oy: 58 },
  grow: { source: require('../assets/pixel/fx_grow.png'), frames: 12, fps: 15, w: 56, h: 56, ox: 28, oy: 46 },
  beamRare: { source: require('../assets/pixel/fx_beam_rare.png'), frames: 20, fps: 15, w: 60, h: 108, ox: 30, oy: 98 },
  beamLegend: { source: require('../assets/pixel/fx_beam_legend.png'), frames: 20, fps: 15, w: 60, h: 108, ox: 30, oy: 98 },
  beamMythic: { source: require('../assets/pixel/fx_beam_mythic.png'), frames: 20, fps: 15, w: 60, h: 108, ox: 30, oy: 98 },
  beamCelestial: { source: require('../assets/pixel/fx_beam_celestial.png'), frames: 20, fps: 15, w: 60, h: 108, ox: 30, oy: 98 },
  beamPrimordial: { source: require('../assets/pixel/fx_beam_primordial.png'), frames: 20, fps: 15, w: 60, h: 108, ox: 30, oy: 98 },
  crowFly: { source: require('../assets/pixel/fx_crow_fly.png'), frames: 12, fps: 15, w: 80, h: 72, ox: 30, oy: 71 },
} satisfies Record<string, Strip>
export type EffectName = keyof typeof effects

/** 계절별 농장. 하늘은 비어 있고(sky 가 뒤에 깔린다), night 는 같은 농장의 밤. */
export const scenes = {
  green: { front: require('../assets/pixel/farm_front.webp'), night: require('../assets/pixel/farm_night.webp') },
  spring: { front: require('../assets/pixel/farm_front_spring.webp'), night: require('../assets/pixel/farm_night_spring.webp') },
  autumn: { front: require('../assets/pixel/farm_front_autumn.webp'), night: require('../assets/pixel/farm_night_autumn.webp') },
  winter: { front: require('../assets/pixel/farm_front_winter.webp'), night: require('../assets/pixel/farm_night_winter.webp') },
}
/** 작위가 오르면 바뀌는 농장 집: 0 오두막 · 1 2층 큰 집 (남작 · 자작) · 2 정원 딸린 저택 (백작 · 후작) · 3 대저택 (공작). */
export const farmTiers = [
  scenes,
  {
    green: { front: require('../assets/pixel/farm_front_t1.webp'), night: require('../assets/pixel/farm_night_t1.webp') },
    spring: { front: require('../assets/pixel/farm_front_t1_spring.webp'), night: require('../assets/pixel/farm_night_t1_spring.webp') },
    autumn: { front: require('../assets/pixel/farm_front_t1_autumn.webp'), night: require('../assets/pixel/farm_night_t1_autumn.webp') },
    winter: { front: require('../assets/pixel/farm_front_t1_winter.webp'), night: require('../assets/pixel/farm_night_t1_winter.webp') },
  },
  {
    green: { front: require('../assets/pixel/farm_front_t2.webp'), night: require('../assets/pixel/farm_night_t2.webp') },
    spring: { front: require('../assets/pixel/farm_front_t2_spring.webp'), night: require('../assets/pixel/farm_night_t2_spring.webp') },
    autumn: { front: require('../assets/pixel/farm_front_t2_autumn.webp'), night: require('../assets/pixel/farm_night_t2_autumn.webp') },
    winter: { front: require('../assets/pixel/farm_front_t2_winter.webp'), night: require('../assets/pixel/farm_night_t2_winter.webp') },
  },
  {
    green: { front: require('../assets/pixel/farm_front_t3.webp'), night: require('../assets/pixel/farm_night_t3.webp') },
    spring: { front: require('../assets/pixel/farm_front_t3_spring.webp'), night: require('../assets/pixel/farm_night_t3_spring.webp') },
    autumn: { front: require('../assets/pixel/farm_front_t3_autumn.webp'), night: require('../assets/pixel/farm_night_t3_autumn.webp') },
    winter: { front: require('../assets/pixel/farm_front_t3_winter.webp'), night: require('../assets/pixel/farm_night_t3_winter.webp') },
  },
] as const
/** 한옥 테마 농장 집: 0 초가삼간 · 1 일자 기와집 · 2 안채 · 사랑채 · 행랑채 · 3 팔작지붕 대갓집 (tools/pixel-art/hanok_tiers.py). */
const hanokTiers = [
  {
    green: { front: require('../assets/pixel/farm_front_hanok_t0.webp'), night: require('../assets/pixel/farm_night_hanok_t0.webp') },
    spring: { front: require('../assets/pixel/farm_front_hanok_t0_spring.webp'), night: require('../assets/pixel/farm_night_hanok_t0_spring.webp') },
    autumn: { front: require('../assets/pixel/farm_front_hanok_t0_autumn.webp'), night: require('../assets/pixel/farm_night_hanok_t0_autumn.webp') },
    winter: { front: require('../assets/pixel/farm_front_hanok_t0_winter.webp'), night: require('../assets/pixel/farm_night_hanok_t0_winter.webp') },
  },
  {
    green: { front: require('../assets/pixel/farm_front_hanok_t1.webp'), night: require('../assets/pixel/farm_night_hanok_t1.webp') },
    spring: { front: require('../assets/pixel/farm_front_hanok_t1_spring.webp'), night: require('../assets/pixel/farm_night_hanok_t1_spring.webp') },
    autumn: { front: require('../assets/pixel/farm_front_hanok_t1_autumn.webp'), night: require('../assets/pixel/farm_night_hanok_t1_autumn.webp') },
    winter: { front: require('../assets/pixel/farm_front_hanok_t1_winter.webp'), night: require('../assets/pixel/farm_night_hanok_t1_winter.webp') },
  },
  {
    green: { front: require('../assets/pixel/farm_front_hanok_t2.webp'), night: require('../assets/pixel/farm_night_hanok_t2.webp') },
    spring: { front: require('../assets/pixel/farm_front_hanok_t2_spring.webp'), night: require('../assets/pixel/farm_night_hanok_t2_spring.webp') },
    autumn: { front: require('../assets/pixel/farm_front_hanok_t2_autumn.webp'), night: require('../assets/pixel/farm_night_hanok_t2_autumn.webp') },
    winter: { front: require('../assets/pixel/farm_front_hanok_t2_winter.webp'), night: require('../assets/pixel/farm_night_hanok_t2_winter.webp') },
  },
  {
    green: { front: require('../assets/pixel/farm_front_hanok_t3.webp'), night: require('../assets/pixel/farm_night_hanok_t3.webp') },
    spring: { front: require('../assets/pixel/farm_front_hanok_t3_spring.webp'), night: require('../assets/pixel/farm_night_hanok_t3_spring.webp') },
    autumn: { front: require('../assets/pixel/farm_front_hanok_t3_autumn.webp'), night: require('../assets/pixel/farm_night_hanok_t3_autumn.webp') },
    winter: { front: require('../assets/pixel/farm_front_hanok_t3_winter.webp'), night: require('../assets/pixel/farm_night_hanok_t3_winter.webp') },
  },
] as const
/** 테마마다 농장 집 네 단계 · 창고 · 게시판. 준비 안 된 테마는 기본(서양)을 쓴다. */
export const farmTheme = {
  west: { tiers: farmTiers, barn: { green: require('../assets/pixel/barn.png'), autumn: require('../assets/pixel/barn.png'), winter: require('../assets/pixel/barn_winter.png') }, board: require('../assets/pixel/board.png') },
  hanok: { tiers: hanokTiers, barn: { green: require('../assets/pixel/barn_hanok.png'), autumn: require('../assets/pixel/barn_hanok.png'), winter: require('../assets/pixel/barn_hanok_winter.png') }, board: require('../assets/pixel/board_hanok.png') },
}
/** 일본풍 · 중국풍 · 사막 창고 · 게시판 (tools/pixel-art/themed_props.py). */
const THEMED_FARM_PROPS = {
  wa: { barn: { green: require('../assets/pixel/barn_wa.png'), autumn: require('../assets/pixel/barn_wa.png'), winter: require('../assets/pixel/barn_wa_winter.png') }, board: require('../assets/pixel/board_wa.png') },
  chinese: { barn: { green: require('../assets/pixel/barn_chinese.png'), autumn: require('../assets/pixel/barn_chinese.png'), winter: require('../assets/pixel/barn_chinese_winter.png') }, board: require('../assets/pixel/board_chinese.png') },
  desert: { barn: { green: require('../assets/pixel/barn_desert.png'), autumn: require('../assets/pixel/barn_desert.png'), winter: require('../assets/pixel/barn_desert_winter.png') }, board: require('../assets/pixel/board_desert.png') },
  pink: { barn: { green: require('../assets/pixel/barn_pink.png'), autumn: require('../assets/pixel/barn_pink.png'), winter: require('../assets/pixel/barn_pink_winter.png') }, board: require('../assets/pixel/board_pink.png') },
}
/** 테마의 농장 집 · 창고 · 게시판. 일본풍 · 중국풍 · 사막은 집만 다시 그렸고 (themeAssets.ts) 창고 · 게시판은 기본. */
export const themeArt = (t: string | undefined) => {
  const k = t ?? 'west'
  if (k in farmTheme) return farmTheme[k as keyof typeof farmTheme]
  const tiers = (THEMED_FARM as Partial<Record<string, typeof farmTiers[number][]>>)[k]
  return tiers ? { ...farmTheme.west, ...THEMED_FARM_PROPS[k as keyof typeof THEMED_FARM_PROPS], tiers } : farmTheme.west
}
/** 작위 단계 → 농장 집 단계. */
export const estateOf = (rank: number) => (rank >= 6 ? 3 : rank >= 4 ? 2 : rank >= 2 ? 1 : 0)
/** 작위 수여식 무대: 왕좌의 방 320×180px. */
export const throneHall = require('../assets/pixel/throne_hall.png')
/** 광장 경매장 안 (320×180 원본, 4배). 진열대 셋 · 손님 · 팻말은 게임이 얹는다. */
export const auctionHall = require('../assets/pixel/auction_hall.png')
/** 경매 극장: 객석 뒤에서 본 무대 (320×180 원본, 4배). 작물 · 팻말 · 의사봉은 게임이 얹는다. */
export const auctionTheater = require('../assets/pixel/auction_theater.png')
/** 어장 연못의 물만 하얗게 칠한 가림판 (노을에 물빛을 물들인다). */
export const pondWater = require('../assets/pixel/pond_water.webp')
/** 소품 (창고 · 먼 섬 · 나무 · 풀포기) 의 계절 그림: 봄 · 여름은 같은 그림. */
export type Scene = 'green' | 'autumn' | 'winter'
export const sceneOf = (season: string): Scene => (season === '가을' ? 'autumn' : season === '겨울' ? 'winter' : 'green')
/** 섬 배경의 계절 그림: 봄은 따로 (꽃 핀 나무 · 연두 잔디 · 들꽃). */
export type Look = Scene | 'spring'
export const lookOf = (season: string): Look => (season === '봄' ? 'spring' : sceneOf(season))
export const orchardScenes = {
  green: { front: require('../assets/pixel/orchard_front.webp'), night: require('../assets/pixel/orchard_night.webp') },
  spring: { front: require('../assets/pixel/orchard_front_spring.webp'), night: require('../assets/pixel/orchard_night_spring.webp') },
  autumn: { front: require('../assets/pixel/orchard_front_autumn.webp'), night: require('../assets/pixel/orchard_night_autumn.webp') },
  winter: { front: require('../assets/pixel/orchard_front_winter.webp'), night: require('../assets/pixel/orchard_night_winter.webp') },
}

/** 세 섬이 함께 쓰는 하늘 840×360px. 섬 그림 480×270 의 양옆으로 180px, 위로 90px 더 넓다. top: 맨 윗줄 색. */
export const sky = {
  day: { source: require('../assets/pixel/sky.webp'), top: '#2c78c8' },
  night: { source: require('../assets/pixel/sky_night.webp'), top: '#090b28' },
}
/** 멀리 떠 있는 작은 섬들. 자리와 크기는 Backdrop.tsx 에 있다. */
export const isleArt = {
  castle: {
    green: { day: require('../assets/pixel/isle_castle.webp'), night: require('../assets/pixel/isle_castle_night.webp') },
    autumn: { day: require('../assets/pixel/isle_castle_autumn.webp'), night: require('../assets/pixel/isle_castle_autumn_night.webp') },
    winter: { day: require('../assets/pixel/isle_castle_winter.webp'), night: require('../assets/pixel/isle_castle_winter_night.webp') },
  },
  mill: {
    green: { day: require('../assets/pixel/isle_mill.webp'), night: require('../assets/pixel/isle_mill_night.webp') },
    autumn: { day: require('../assets/pixel/isle_mill_autumn.webp'), night: require('../assets/pixel/isle_mill_autumn_night.webp') },
    winter: { day: require('../assets/pixel/isle_mill_winter.webp'), night: require('../assets/pixel/isle_mill_winter_night.webp') },
  },
  home: {
    green: { day: require('../assets/pixel/isle_home.webp'), night: require('../assets/pixel/isle_home_night.webp') },
    autumn: { day: require('../assets/pixel/isle_home_autumn.webp'), night: require('../assets/pixel/isle_home_autumn_night.webp') },
    winter: { day: require('../assets/pixel/isle_home_winter.webp'), night: require('../assets/pixel/isle_home_winter_night.webp') },
  },
}
/** 테마의 먼 섬 셋 (풍차 대신 그림에 그린 물레방아라 날개가 없다). */
export const farIsleArt = (theme: ThemeId) => (THEMED_FAR as Partial<Record<ThemeId, typeof isleArt>>)[theme] ?? isleArt
/** 풍차 날개 (90도를 여덟 장에 나눠서 이어진다). */
const sail = { frames: 8, fps: 5, w: 60, h: 60 }
/** 테마 풍차섬의 물레방아 바퀴 60×60px, 8장 (축 = 섬 그림 (240, 74)). */
export const waterwheel = { day: { source: require('../assets/pixel/waterwheel.png'), ...sail }, night: { source: require('../assets/pixel/waterwheel_night.png'), ...sail } }
export const sails = { day: { source: require('../assets/pixel/sails.png'), ...sail }, night: { source: require('../assets/pixel/sails_night.png'), ...sail } }
/** 섬 그림 밖으로 이어지는 출렁다리 181×46px. 광장은 왼쪽, 과수원은 뒤집어서 오른쪽에 놓는다. */
export const deck = {
  plain: { day: require('../assets/pixel/deck.png'), night: require('../assets/pixel/deck_night.png') },
  winter: { day: require('../assets/pixel/deck_winter.png'), night: require('../assets/pixel/deck_winter_night.png') },
}
export type Island = 'ranch' | 'orchard' | 'farm' | 'plaza' | 'fishery' | 'mine' | 'mill' | 'castle' | 'village' | 'market'
/** 하늘섬 지도: 바탕 260×140px (섬 없음), 섬 36×32px (fog: 아직 못 가는 섬의 잉크 그림), 현재 위치 핀 9×13px. */
export const worldMap = require('../assets/pixel/worldmap.png')
export const mapPin = require('../assets/pixel/map_pin.png')
export const mapIsles = {
  farm: { on: require('../assets/pixel/map_farm.png'), fog: require('../assets/pixel/map_farm_fog.png') },
  orchard: { on: require('../assets/pixel/map_orchard.png'), fog: require('../assets/pixel/map_orchard_fog.png') },
  plaza: { on: require('../assets/pixel/map_plaza.png'), fog: require('../assets/pixel/map_plaza_fog.png') },
  fishery: { on: require('../assets/pixel/map_fishery.png'), fog: require('../assets/pixel/map_fishery_fog.png') },
  mine: { on: require('../assets/pixel/map_mine.png'), fog: require('../assets/pixel/map_mine_fog.png') },
  ranch: { on: require('../assets/pixel/map_ranch.png'), fog: require('../assets/pixel/map_ranch_fog.png') },
  castle: { on: require('../assets/pixel/map_castle.png'), fog: require('../assets/pixel/map_castle_fog.png') },
  mill: { on: require('../assets/pixel/map_mill.png'), fog: require('../assets/pixel/map_mill_fog.png') },
  village: { on: require('../assets/pixel/map_village.png'), fog: require('../assets/pixel/map_village_fog.png') },
  market: { on: require('../assets/pixel/map_market.png'), fog: require('../assets/pixel/map_market_fog.png') },
} as const
/** 섬 안쪽에 덧대는 다리 61×46px (과수원 왼쪽 → 목장, 광장 오른쪽 → 어장). */
export const bridgeIn = {
  plain: { day: require('../assets/pixel/bridge_in.png'), night: require('../assets/pixel/bridge_in_night.png') },
  winter: { day: require('../assets/pixel/bridge_in_winter.png'), night: require('../assets/pixel/bridge_in_winter_night.png') },
}
/** 목장섬 (과수원처럼 뒤집은 그림) · 어장섬. */
export const ranchScenes = {
  green: { front: require('../assets/pixel/ranch_front.webp'), night: require('../assets/pixel/ranch_night.webp') },
  spring: { front: require('../assets/pixel/ranch_front_spring.webp'), night: require('../assets/pixel/ranch_night_spring.webp') },
  autumn: { front: require('../assets/pixel/ranch_front_autumn.webp'), night: require('../assets/pixel/ranch_night_autumn.webp') },
  winter: { front: require('../assets/pixel/ranch_front_winter.webp'), night: require('../assets/pixel/ranch_night_winter.webp') },
}
export const fisheryScenes = {
  green: { front: require('../assets/pixel/fishery_front.webp'), night: require('../assets/pixel/fishery_night.webp') },
  spring: { front: require('../assets/pixel/fishery_front_spring.webp'), night: require('../assets/pixel/fishery_night_spring.webp') },
  autumn: { front: require('../assets/pixel/fishery_front_autumn.webp'), night: require('../assets/pixel/fishery_night_autumn.webp') },
  winter: { front: require('../assets/pixel/fishery_front_winter.webp'), night: require('../assets/pixel/fishery_night_winter.webp') },
}
/** 목장 동물 24×20px, 4프레임 (0~1 걷기, 2~3 풀 뜯기). */
export const animalWalks = {
  cow: require('../assets/pixel/animal_cow_walk.png'),
  sheep: require('../assets/pixel/animal_sheep_walk.png'),
  goat: require('../assets/pixel/animal_goat_walk.png'),
  unicorn: require('../assets/pixel/animal_unicorn_walk.png'),
  griffin: require('../assets/pixel/animal_griffin_walk.png'),
}
/** 통발 20×16px, 6프레임 (0 빈 자리, 1~2 미끼, 3~5 물고기). */
export const trapStrip = require('../assets/pixel/trap.png')
/** 광산섬 배경. */
export const mineScenes = {
  green: { front: require('../assets/pixel/mine_front.webp'), night: require('../assets/pixel/mine_night.webp') },
  spring: { front: require('../assets/pixel/mine_front_spring.webp'), night: require('../assets/pixel/mine_night_spring.webp') },
  autumn: { front: require('../assets/pixel/mine_front_autumn.webp'), night: require('../assets/pixel/mine_night_autumn.webp') },
  winter: { front: require('../assets/pixel/mine_front_winter.webp'), night: require('../assets/pixel/mine_night_winter.webp') },
}
export const millScenes = {
  green: { front: require('../assets/pixel/mill_front.webp'), night: require('../assets/pixel/mill_night.webp') },
  spring: { front: require('../assets/pixel/mill_front_spring.webp'), night: require('../assets/pixel/mill_night_spring.webp') },
  autumn: { front: require('../assets/pixel/mill_front_autumn.webp'), night: require('../assets/pixel/mill_night_autumn.webp') },
  winter: { front: require('../assets/pixel/mill_front_winter.webp'), night: require('../assets/pixel/mill_night_winter.webp') },
}
export const castleScenes = {
  green: { front: require('../assets/pixel/castle_front.webp'), night: require('../assets/pixel/castle_night.webp') },
  spring: { front: require('../assets/pixel/castle_front_spring.webp'), night: require('../assets/pixel/castle_night_spring.webp') },
  autumn: { front: require('../assets/pixel/castle_front_autumn.webp'), night: require('../assets/pixel/castle_night_autumn.webp') },
  winter: { front: require('../assets/pixel/castle_front_winter.webp'), night: require('../assets/pixel/castle_night_winter.webp') },
}
export const villageScenes = {
  green: { front: require('../assets/pixel/village_front.webp'), night: require('../assets/pixel/village_night.webp') },
  spring: { front: require('../assets/pixel/village_front_spring.webp'), night: require('../assets/pixel/village_night_spring.webp') },
  autumn: { front: require('../assets/pixel/village_front_autumn.webp'), night: require('../assets/pixel/village_night_autumn.webp') },
  winter: { front: require('../assets/pixel/village_front_winter.webp'), night: require('../assets/pixel/village_night_winter.webp') },
}
export const marketScenes = {
  green: { front: require('../assets/pixel/market_front.webp'), night: require('../assets/pixel/market_night.webp') },
  spring: { front: require('../assets/pixel/market_front_spring.webp'), night: require('../assets/pixel/market_night_spring.webp') },
  autumn: { front: require('../assets/pixel/market_front_autumn.webp'), night: require('../assets/pixel/market_night_autumn.webp') },
  winter: { front: require('../assets/pixel/market_front_winter.webp'), night: require('../assets/pixel/market_night_winter.webp') },
}
/** 동료 마을 요리사 · 포션 연구가 걷기 16×24px, 6프레임 (0~3 걷기, 4~5 제자리). */
/** 길들인 몬스터 걷기 16×24px, 6프레임 (0~3 통통 걷기, 4~5 제자리). */
export const monsterWalks = {
  slime: require('../assets/pixel/mon_slime.png'),
}
/** 섬의 작은 움직임 (가로 띠): 물빛 반짝임 · 펄럭이는 깃발 · 흔들리는 등불빛. */
export const lifeLoops = {
  glint: { source: require('../assets/pixel/life_glint.png'), frames: 6, fps: 8, w: 7, h: 5 },
  flag: { source: require('../assets/pixel/life_flag.png'), frames: 4, fps: 6, w: 8, h: 6 },
  lantern: { source: require('../assets/pixel/life_lantern.png'), frames: 4, fps: 5, w: 5, h: 7 },
}
/** 계절 축제 꾸밈 (섬마다 놓는다). w × h 는 원본 px. */
export const festaDecor = {
  봄: { source: require('../assets/pixel/festa_spring.png'), w: 36, h: 40 },
  여름: { source: require('../assets/pixel/festa_summer.png'), w: 32, h: 36 },
  가을: { source: require('../assets/pixel/festa_autumn.png'), w: 36, h: 36 },
  겨울: { source: require('../assets/pixel/festa_winter.png'), w: 36, h: 44 },
}
/** 작위의 보이는 것들: 저택 84×64, 레드카펫 48×12, 금색 차양 60×10. */
export const honorArt = { mansion: require('../assets/pixel/mansion.png'), carpet: require('../assets/pixel/red_carpet.png'), awning: require('../assets/pixel/awning_gold.png') }
/** 왕실 가족 걷기 16×24px, 6프레임. */
/** 성섬 근위병 교대: 행진하는 근위병 16×24, 4프레임 (0 섬 · 1 왼발 · 2 섬 · 3 오른발). */
/** 어장 낚시꾼 · 광산 광부 둘: 16×24, 6프레임 (0~3 걷기, 4~5 제자리 일). */
/** 바람 · 하늘 연출 (tools/pixel-art/breeze.py): 풀포기 8×7px 4칸, 구름 그림자 64×22px, 비행선 30×20px 2칸. */
export const breeze = {
  tuft: { green: require('../assets/pixel/grass_tuft_green.png'), autumn: require('../assets/pixel/grass_tuft_autumn.png') },
  shadow: require('../assets/pixel/cloud_shadow.png'),
  airship: require('../assets/pixel/airship.png'),
  balloon: require('../assets/pixel/sky_balloon.png'),
  plane: require('../assets/pixel/sky_plane.png'),
  kite: require('../assets/pixel/sky_kite.png'),
  birdGold: require('../assets/pixel/bird_gold.png'),
  /** 핑크 테마 마스코트 몽글이 20×22, 4칸 (서기 · 움츠림 · 뜀 · 착지). */
  mongle: require('../assets/pixel/mongle.png'),
  /** 도트 하트 7×6 · 별 3×3 (한 장짜리 그림). */
  heart: require('../assets/pixel/px_heart.png'),
  heartSoft: require('../assets/pixel/px_heart_soft.png'),
  heartRed: require('../assets/pixel/px_heart_red.png'),
  star: require('../assets/pixel/px_star.png'),
}
/** 그림일기 그림 96×60 (tools/pixel-art/diary.py): 하늘섬 이야기 큰 줄기 장마다. */
export const diaryArt = [
  require('../assets/pixel/diary_0.png'),
  require('../assets/pixel/diary_1.png'),
  require('../assets/pixel/diary_2.png'),
  require('../assets/pixel/diary_3.png'),
  require('../assets/pixel/diary_4.png'),
]
export const isleFolk = { fisher: require('../assets/pixel/folk_fisher.png'), miner: require('../assets/pixel/folk_miner.png'), foreman: require('../assets/pixel/folk_foreman.png'), marta: require('../assets/pixel/folk_marta.png'), shepherd: require('../assets/pixel/folk_shepherd.png'), otto: require('../assets/pixel/folk_otto.png'), mira: require('../assets/pixel/folk_mira.png'), luca: require('../assets/pixel/folk_luca.png'), lily: require('../assets/pixel/folk_lily.png'), elsa: require('../assets/pixel/folk_elsa.png'), kong: require('../assets/pixel/folk_kong.png'), pipi: require('../assets/pixel/folk_pipi.png'), ahmad: require('../assets/pixel/folk_ahmad.png'), hanna: require('../assets/pixel/folk_hanna.png'), ben: require('../assets/pixel/folk_ben.png') }
/** 테마 옷을 입은 NPC 그림 (tools/pixel-art/npc_themes.py). name: 원본 파일 이름 (folk_knight · pal_king · castle_guard). */
export const themedNpc = (name: string, base: number, theme: ThemeId): number => THEMED_NPC[theme]?.[name] ?? base
export const castleGuard = require('../assets/pixel/castle_guard.png')
export const royalWalks = { king: require('../assets/pixel/pal_king.png'), queen: require('../assets/pixel/pal_queen.png'), prince: require('../assets/pixel/pal_prince.png') }
export const palWalks = { cook: require('../assets/pixel/pal_cook.png'), alchemist: require('../assets/pixel/pal_alchemist.png') }
/** 풍차섬 기계 32×30px, 2프레임 (0 쉼 · 1 일하는 중). */
export const machineStrips = {
  stone: require('../assets/pixel/machine_stone.png'),
  churn: require('../assets/pixel/machine_churn.png'),
  oven: require('../assets/pixel/machine_oven.png'),
  pot: require('../assets/pixel/machine_pot.png'),
  wheel: require('../assets/pixel/machine_wheel.png'),
}
/** 광장에 매어 둔 성섬행 열기구 28×44px. */
export const balloonArt = require('../assets/pixel/balloon.png')
/** 깨지는 바위 32×28px, 3프레임 (0 멀쩡 · 1 금 · 2 크게 갈라짐). */
export const rockStrips = {
  stone: require('../assets/pixel/rock_stone.png'),
  copper: require('../assets/pixel/rock_copper.png'),
  iron: require('../assets/pixel/rock_iron.png'),
  gold: require('../assets/pixel/rock_gold.png'),
  gem: require('../assets/pixel/rock_gem.png'),
}

/** 광장섬 배경. 낮 그림에는 건물이 없고(따로 얹는다), 밤 그림에는 있다. */
export const plazaScenes = {
  green: { front: require('../assets/pixel/plaza_front.webp'), night: require('../assets/pixel/plaza_night.webp') },
  spring: { front: require('../assets/pixel/plaza_front_spring.webp'), night: require('../assets/pixel/plaza_night_spring.webp') },
  autumn: { front: require('../assets/pixel/plaza_front_autumn.webp'), night: require('../assets/pixel/plaza_night_autumn.webp') },
  winter: { front: require('../assets/pixel/plaza_front_winter.webp'), night: require('../assets/pixel/plaza_night_winter.webp') },
}
/** 섬 배경 한 장: 낮 · 밤. */
type IsleArt = { front: number; night: number }
/** 한 섬의 계절 그림. 봄이 없으면 여름 그림을 쓴다. */
export type IsleSeasons = Record<Scene, IsleArt> & { spring?: IsleArt }
const WEST_ISLES: Record<Exclude<Island, 'farm'>, IsleSeasons> = { orchard: orchardScenes, plaza: plazaScenes, ranch: ranchScenes, fishery: fisheryScenes, mine: mineScenes, mill: millScenes, castle: castleScenes, village: villageScenes, market: marketScenes }
/** 테마마다 다시 그린 섬 (농장은 farmTheme 의 집 단계). 아직 안 그린 섬은 기본(서양) 그림. */
const THEMED_ISLES = THEMED_ISLES_GEN as Partial<Record<ThemeId, Partial<Record<Exclude<Island, 'farm'>, IsleSeasons>>>>
/** 이 테마 · 집 단계에서 섬의 계절 그림. */
export function isleSeasons(island: Island, theme?: ThemeId, tier = 0): IsleSeasons {
  if (island === 'farm') return themeArt(theme).tiers[tier]
  return THEMED_ISLES[theme ?? 'west']?.[island] ?? WEST_ISLES[island]
}
/** 계절 그림에서 이 철의 한 장. */
export const isleLook = (s: IsleSeasons, look: Look): IsleArt => s[look] ?? s.green
/** 농장 섬 아래쪽 땅 (두 번째 밭, Lv.40). 섬 그림 위, 설계 y = LOWER_TOP 에 겹친다 (tools/pixel-art/farm_lower.py). */
export const LOWER_D = 118
export const LOWER_TOP = 139
export const farmLower: IsleSeasons = {
  green: { front: require('../assets/pixel/farm_lower.webp'), night: require('../assets/pixel/farm_lower_night.webp') },
  spring: { front: require('../assets/pixel/farm_lower_spring.webp'), night: require('../assets/pixel/farm_lower_night_spring.webp') },
  autumn: { front: require('../assets/pixel/farm_lower_autumn.webp'), night: require('../assets/pixel/farm_lower_night_autumn.webp') },
  winter: { front: require('../assets/pixel/farm_lower_winter.webp'), night: require('../assets/pixel/farm_lower_night_winter.webp') },
}
/** 핑크 테마의 아래쪽 땅 (tools/pixel-art/pink_recolor.py). */
const farmLowerPink: IsleSeasons = {
  green: { front: require('../assets/pixel/farm_lower_pink.webp'), night: require('../assets/pixel/farm_lower_night_pink.webp') },
  spring: { front: require('../assets/pixel/farm_lower_pink_spring.webp'), night: require('../assets/pixel/farm_lower_night_pink_spring.webp') },
  autumn: { front: require('../assets/pixel/farm_lower_pink_autumn.webp'), night: require('../assets/pixel/farm_lower_night_pink_autumn.webp') },
  winter: { front: require('../assets/pixel/farm_lower_pink_winter.webp'), night: require('../assets/pixel/farm_lower_night_pink_winter.webp') },
}
/** 테마에 맞는 아래쪽 땅 (핑크만 따로, 나머지는 기본). */
export const farmLowerOf = (theme: string | undefined): IsleSeasons => (theme === 'pink' ? farmLowerPink : farmLower)
/** 광장 사람들 16×24px, 6프레임 (0~3 걷기, 4~5 제자리). */
export const folk = {
  knight: require('../assets/pixel/folk_knight.png'),
  mage: require('../assets/pixel/folk_mage.png'),
  merchant: require('../assets/pixel/folk_merchant.png'),
  lady: require('../assets/pixel/folk_lady.png'),
  child: require('../assets/pixel/folk_child.png'),
  bard: require('../assets/pixel/folk_bard.png'),
  smith: require('../assets/pixel/folk_smith.png'),
  guard: require('../assets/pixel/folk_guard.png'),
}
export type FolkId = keyof typeof folk

/** 화덕 불과 분수 물. 건물 그림 위에 겹쳐 그린다. */
export const plazaLife = {
  fire: { source: require('../assets/pixel/plaza_fire.png'), frames: 6, fps: 9, w: 18, h: 16 },
  water: { source: require('../assets/pixel/plaza_water.png'), frames: 8, fps: 10, w: 64, h: 48 },
}
/** 소원 분수 바닥에 쌓인 동전 64×48 (분수 그림 위): 소원을 빌수록 1~3단계. */
export const plazaCoins = [require('../assets/pixel/plaza_coins_1.png'), require('../assets/pixel/plaza_coins_2.png'), require('../assets/pixel/plaza_coins_3.png')]
/** 분수 앞 계절 장식 56×28. */
export const plazaFesta = {
  spring: require('../assets/pixel/plaza_festa_spring.png'),
  summer: require('../assets/pixel/plaza_festa_summer.png'),
  autumn: require('../assets/pixel/plaza_festa_autumn.png'),
  winter: require('../assets/pixel/plaza_festa_winter.png'),
}
/** 광장 건물 셋과 분수 (테마는 분수 자리에 소원 우물). */
export const plazaArtOf = (theme: ThemeId, winter: boolean) => {
  const p = (THEMED_PLAZA as Partial<Record<ThemeId, { plain: Partial<Record<'shop' | 'tools' | 'auction' | 'fountain', number>>; winter: Partial<Record<'shop' | 'tools' | 'auction' | 'fountain', number>> }>>)[theme]
  const base = plazaArt[winter ? 'winter' : 'plain']
  return p ? { ...base, ...p[winter ? 'winter' : 'plain'] } : base
}
export const plazaArt = {
  plain: { shop: require('../assets/pixel/plaza_shop.png'), tools: require('../assets/pixel/plaza_tools.png'), auction: require('../assets/pixel/plaza_auction.png'), fountain: require('../assets/pixel/plaza_fountain.png') },
  winter: { shop: require('../assets/pixel/plaza_shop_winter.png'), tools: require('../assets/pixel/plaza_tools_winter.png'), auction: require('../assets/pixel/plaza_auction_winter.png'), fountain: require('../assets/pixel/plaza_fountain_winter.png') },
}

/** 과수원 나무 60×64px. grow0~4: 하루에 한 단계씩 자라는 묘목. 꽃 피는 봄과 여름이 달라서 배경보다 계절이 하나 더 많다. */
export const treeArt = {
  grow0: { spring: require('../assets/pixel/tree_grow0_spring.png'), summer: require('../assets/pixel/tree_grow0_summer.png'), autumn: require('../assets/pixel/tree_grow0_autumn.png'), winter: require('../assets/pixel/tree_grow0_winter.png') },
  grow1: { spring: require('../assets/pixel/tree_grow1_spring.png'), summer: require('../assets/pixel/tree_grow1_summer.png'), autumn: require('../assets/pixel/tree_grow1_autumn.png'), winter: require('../assets/pixel/tree_grow1_winter.png') },
  grow2: { spring: require('../assets/pixel/tree_grow2_spring.png'), summer: require('../assets/pixel/tree_grow2_summer.png'), autumn: require('../assets/pixel/tree_grow2_autumn.png'), winter: require('../assets/pixel/tree_grow2_winter.png') },
  grow3: { spring: require('../assets/pixel/tree_grow3_spring.png'), summer: require('../assets/pixel/tree_grow3_summer.png'), autumn: require('../assets/pixel/tree_grow3_autumn.png'), winter: require('../assets/pixel/tree_grow3_winter.png') },
  grow4: { spring: require('../assets/pixel/tree_grow4_spring.png'), summer: require('../assets/pixel/tree_grow4_summer.png'), autumn: require('../assets/pixel/tree_grow4_autumn.png'), winter: require('../assets/pixel/tree_grow4_winter.png') },
  cherry: { spring: require('../assets/pixel/tree_cherry_spring.png'), summer: require('../assets/pixel/tree_cherry_summer.png'), autumn: require('../assets/pixel/tree_cherry_autumn.png'), winter: require('../assets/pixel/tree_cherry_winter.png') },
  peach: { spring: require('../assets/pixel/tree_peach_spring.png'), summer: require('../assets/pixel/tree_peach_summer.png'), autumn: require('../assets/pixel/tree_peach_autumn.png'), winter: require('../assets/pixel/tree_peach_winter.png') },
  apple: { spring: require('../assets/pixel/tree_apple_spring.png'), summer: require('../assets/pixel/tree_apple_summer.png'), autumn: require('../assets/pixel/tree_apple_autumn.png'), winter: require('../assets/pixel/tree_apple_winter.png') },
  mandarin: { spring: require('../assets/pixel/tree_mandarin_spring.png'), summer: require('../assets/pixel/tree_mandarin_summer.png'), autumn: require('../assets/pixel/tree_mandarin_autumn.png'), winter: require('../assets/pixel/tree_mandarin_winter.png') },
  apricot: { spring: require('../assets/pixel/tree_apricot_spring.png'), summer: require('../assets/pixel/tree_apricot_summer.png'), autumn: require('../assets/pixel/tree_apricot_autumn.png'), winter: require('../assets/pixel/tree_apricot_winter.png') },
  plum: { spring: require('../assets/pixel/tree_plum_spring.png'), summer: require('../assets/pixel/tree_plum_summer.png'), autumn: require('../assets/pixel/tree_plum_autumn.png'), winter: require('../assets/pixel/tree_plum_winter.png') },
  pear: { spring: require('../assets/pixel/tree_pear_spring.png'), summer: require('../assets/pixel/tree_pear_summer.png'), autumn: require('../assets/pixel/tree_pear_autumn.png'), winter: require('../assets/pixel/tree_pear_winter.png') },
  persimmon: { spring: require('../assets/pixel/tree_persimmon_spring.png'), summer: require('../assets/pixel/tree_persimmon_summer.png'), autumn: require('../assets/pixel/tree_persimmon_autumn.png'), winter: require('../assets/pixel/tree_persimmon_winter.png') },
  lemon: { spring: require('../assets/pixel/tree_lemon_spring.png'), summer: require('../assets/pixel/tree_lemon_summer.png'), autumn: require('../assets/pixel/tree_lemon_autumn.png'), winter: require('../assets/pixel/tree_lemon_winter.png') },
  // 가지치기 상태: shaggy 웃자람 (가지치기할 때), neat 다듬음 (가지치기한 뒤).
  grow2_shaggy: { spring: require('../assets/pixel/tree_grow2_shaggy_spring.png'), summer: require('../assets/pixel/tree_grow2_shaggy_summer.png'), autumn: require('../assets/pixel/tree_grow2_shaggy_autumn.png'), winter: require('../assets/pixel/tree_grow2_shaggy_winter.png') },
  grow2_neat: { spring: require('../assets/pixel/tree_grow2_neat_spring.png'), summer: require('../assets/pixel/tree_grow2_neat_summer.png'), autumn: require('../assets/pixel/tree_grow2_neat_autumn.png'), winter: require('../assets/pixel/tree_grow2_neat_winter.png') },
  cherry_shaggy: { spring: require('../assets/pixel/tree_cherry_shaggy_spring.png'), summer: require('../assets/pixel/tree_cherry_shaggy_summer.png'), autumn: require('../assets/pixel/tree_cherry_shaggy_autumn.png'), winter: require('../assets/pixel/tree_cherry_shaggy_winter.png') },
  cherry_neat: { spring: require('../assets/pixel/tree_cherry_neat_spring.png'), summer: require('../assets/pixel/tree_cherry_neat_summer.png'), autumn: require('../assets/pixel/tree_cherry_neat_autumn.png'), winter: require('../assets/pixel/tree_cherry_neat_winter.png') },
  peach_shaggy: { spring: require('../assets/pixel/tree_peach_shaggy_spring.png'), summer: require('../assets/pixel/tree_peach_shaggy_summer.png'), autumn: require('../assets/pixel/tree_peach_shaggy_autumn.png'), winter: require('../assets/pixel/tree_peach_shaggy_winter.png') },
  peach_neat: { spring: require('../assets/pixel/tree_peach_neat_spring.png'), summer: require('../assets/pixel/tree_peach_neat_summer.png'), autumn: require('../assets/pixel/tree_peach_neat_autumn.png'), winter: require('../assets/pixel/tree_peach_neat_winter.png') },
  apple_shaggy: { spring: require('../assets/pixel/tree_apple_shaggy_spring.png'), summer: require('../assets/pixel/tree_apple_shaggy_summer.png'), autumn: require('../assets/pixel/tree_apple_shaggy_autumn.png'), winter: require('../assets/pixel/tree_apple_shaggy_winter.png') },
  apple_neat: { spring: require('../assets/pixel/tree_apple_neat_spring.png'), summer: require('../assets/pixel/tree_apple_neat_summer.png'), autumn: require('../assets/pixel/tree_apple_neat_autumn.png'), winter: require('../assets/pixel/tree_apple_neat_winter.png') },
  mandarin_shaggy: { spring: require('../assets/pixel/tree_mandarin_shaggy_spring.png'), summer: require('../assets/pixel/tree_mandarin_shaggy_summer.png'), autumn: require('../assets/pixel/tree_mandarin_shaggy_autumn.png'), winter: require('../assets/pixel/tree_mandarin_shaggy_winter.png') },
  mandarin_neat: { spring: require('../assets/pixel/tree_mandarin_neat_spring.png'), summer: require('../assets/pixel/tree_mandarin_neat_summer.png'), autumn: require('../assets/pixel/tree_mandarin_neat_autumn.png'), winter: require('../assets/pixel/tree_mandarin_neat_winter.png') },
  apricot_shaggy: { spring: require('../assets/pixel/tree_apricot_shaggy_spring.png'), summer: require('../assets/pixel/tree_apricot_shaggy_summer.png'), autumn: require('../assets/pixel/tree_apricot_shaggy_autumn.png'), winter: require('../assets/pixel/tree_apricot_shaggy_winter.png') },
  apricot_neat: { spring: require('../assets/pixel/tree_apricot_neat_spring.png'), summer: require('../assets/pixel/tree_apricot_neat_summer.png'), autumn: require('../assets/pixel/tree_apricot_neat_autumn.png'), winter: require('../assets/pixel/tree_apricot_neat_winter.png') },
  plum_shaggy: { spring: require('../assets/pixel/tree_plum_shaggy_spring.png'), summer: require('../assets/pixel/tree_plum_shaggy_summer.png'), autumn: require('../assets/pixel/tree_plum_shaggy_autumn.png'), winter: require('../assets/pixel/tree_plum_shaggy_winter.png') },
  plum_neat: { spring: require('../assets/pixel/tree_plum_neat_spring.png'), summer: require('../assets/pixel/tree_plum_neat_summer.png'), autumn: require('../assets/pixel/tree_plum_neat_autumn.png'), winter: require('../assets/pixel/tree_plum_neat_winter.png') },
  pear_shaggy: { spring: require('../assets/pixel/tree_pear_shaggy_spring.png'), summer: require('../assets/pixel/tree_pear_shaggy_summer.png'), autumn: require('../assets/pixel/tree_pear_shaggy_autumn.png'), winter: require('../assets/pixel/tree_pear_shaggy_winter.png') },
  pear_neat: { spring: require('../assets/pixel/tree_pear_neat_spring.png'), summer: require('../assets/pixel/tree_pear_neat_summer.png'), autumn: require('../assets/pixel/tree_pear_neat_autumn.png'), winter: require('../assets/pixel/tree_pear_neat_winter.png') },
  persimmon_shaggy: { spring: require('../assets/pixel/tree_persimmon_shaggy_spring.png'), summer: require('../assets/pixel/tree_persimmon_shaggy_summer.png'), autumn: require('../assets/pixel/tree_persimmon_shaggy_autumn.png'), winter: require('../assets/pixel/tree_persimmon_shaggy_winter.png') },
  persimmon_neat: { spring: require('../assets/pixel/tree_persimmon_neat_spring.png'), summer: require('../assets/pixel/tree_persimmon_neat_summer.png'), autumn: require('../assets/pixel/tree_persimmon_neat_autumn.png'), winter: require('../assets/pixel/tree_persimmon_neat_winter.png') },
  lemon_shaggy: { spring: require('../assets/pixel/tree_lemon_shaggy_spring.png'), summer: require('../assets/pixel/tree_lemon_shaggy_summer.png'), autumn: require('../assets/pixel/tree_lemon_shaggy_autumn.png'), winter: require('../assets/pixel/tree_lemon_shaggy_winter.png') },
  lemon_neat: { spring: require('../assets/pixel/tree_lemon_neat_spring.png'), summer: require('../assets/pixel/tree_lemon_neat_summer.png'), autumn: require('../assets/pixel/tree_lemon_neat_autumn.png'), winter: require('../assets/pixel/tree_lemon_neat_winter.png') },
}
/** 열매를 다 따고 남은 밑동. */
export const treeStumps = { plain: require('../assets/pixel/tree_stump.png'), winter: require('../assets/pixel/tree_stump_winter.png') }
export const treeSceneOf = (season: string) => (season === '봄' ? 'spring' : season === '여름' ? 'summer' : season === '가을' ? 'autumn' : 'winter')
export const fruitDrops = { cherry: require('../assets/pixel/fruit_drop_cherry.png'), peach: require('../assets/pixel/fruit_drop_peach.png'), apple: require('../assets/pixel/fruit_drop_apple.png'), mandarin: require('../assets/pixel/fruit_drop_mandarin.png'), apricot: require('../assets/pixel/fruit_drop_apricot.png'), plum: require('../assets/pixel/fruit_drop_plum.png'), pear: require('../assets/pixel/fruit_drop_pear.png'), persimmon: require('../assets/pixel/fruit_drop_persimmon.png'), lemon: require('../assets/pixel/fruit_drop_lemon.png') }
export const treeSpots = { soil: require('../assets/pixel/tree_spot.png'), winter: require('../assets/pixel/tree_spot_winter.png'), grass: require('../assets/pixel/tree_spot_grass.png'), grassWinter: require('../assets/pixel/tree_spot_grass_winter.png') }

export const clouds = [require('../assets/pixel/cloud_0.png'), require('../assets/pixel/cloud_1.png'), require('../assets/pixel/cloud_2.png')]
export const snowmanImage = require('../assets/pixel/snowman.png')
/** 우물 옆 소문 게시판 (32×26px). */
export const boardImage = require('../assets/pixel/board.png')
/** 농장섬 연금술 공방 (tools/pixel-art/alchemy.py). */
/** 길에 다니는 사람 얼굴 초상 40×40 (tools/pixel-art/folk_faces.py): 길게 눌렀을 때 창. */
export const folkPortraits: Record<string, number> = {
  guard: require('../assets/pixel/portrait_guard.png'),
  knight: require('../assets/pixel/portrait_knight.png'),
  merchant: require('../assets/pixel/portrait_merchant.png'),
  child: require('../assets/pixel/portrait_child.png'),
  mage: require('../assets/pixel/portrait_mage.png'),
  smith: require('../assets/pixel/portrait_smith.png'),
  bard: require('../assets/pixel/portrait_bard.png'),
  lady: require('../assets/pixel/portrait_lady.png'),
  fisher: require('../assets/pixel/portrait_fisher.png'),
  mira: require('../assets/pixel/portrait_mira.png'),
  miner: require('../assets/pixel/portrait_miner.png'),
  foreman: require('../assets/pixel/portrait_foreman.png'),
  kong: require('../assets/pixel/portrait_kong.png'),
  marta: require('../assets/pixel/portrait_marta.png'),
  shepherd: require('../assets/pixel/portrait_shepherd.png'),
  otto: require('../assets/pixel/portrait_otto.png'),
  luca: require('../assets/pixel/portrait_luca.png'),
  lily: require('../assets/pixel/portrait_lily.png'),
  elsa: require('../assets/pixel/portrait_elsa.png'),
  pipi: require('../assets/pixel/portrait_pipi.png'),
  ahmad: require('../assets/pixel/portrait_ahmad.png'),
  hanna: require('../assets/pixel/portrait_hanna.png'),
  ben: require('../assets/pixel/portrait_ben.png'),
}
/** 닭 품종마다 걷기 띠 (tools/pixel-art/hens.py). */
export const chickenStrips: Record<string, number> = { white: require('../assets/pixel/chicken.png'), brown: require('../assets/pixel/chicken_brown.png'), gold: require('../assets/pixel/chicken_gold.png'), rainbow: require('../assets/pixel/chicken_rainbow.png'), phoenix: require('../assets/pixel/chicken_phoenix.png') }
/** 공방 주인 얼굴 (tools/pixel-art/faces.py): 44×44 도트 한 장. */
export const tinkerFaces = require('../assets/pixel/tinker.png')
/** 공방 유리관 · 번개 (tools/pixel-art/tubes.py). 번개는 4장 가로 띠. */
export const tubeImage = require('../assets/pixel/tube.png')
/** 공방 유리관 뒤 실험실 배경 (tools/pixel-art/lab_bg.py, 240×90 도트). */
export const labBg = require('../assets/pixel/lab_bg.png')
/** 창고 안: 장소마다 이어 붙이는 벽, 빈 상자 (tools/pixel-art/storehouse.py). */
export const storeWall = {
  farm: require('../assets/pixel/store_wall_farm.png'),
  orchard: require('../assets/pixel/store_wall_orchard.png'),
  fishery: require('../assets/pixel/store_wall_fishery.png'),
  ranch: require('../assets/pixel/store_wall_ranch.png'),
  etc: require('../assets/pixel/store_wall_etc.png'),
}
export const storeBox = {
  crate: require('../assets/pixel/store_box_crate.png'),
  ice: require('../assets/pixel/store_box_ice.png'),
  basket: require('../assets/pixel/store_box_basket.png'),
}
export const boltH = require('../assets/pixel/bolt_h.png')
export const boltV = require('../assets/pixel/bolt_v.png')
const WORKSHOPS: Record<string, { green: number; autumn: number; winter: number }> = {
  west: { green: require('../assets/pixel/workshop.png'), autumn: require('../assets/pixel/workshop.png'), winter: require('../assets/pixel/workshop_winter.png') },
  pink: { green: require('../assets/pixel/workshop_pink.png'), autumn: require('../assets/pixel/workshop_pink.png'), winter: require('../assets/pixel/workshop_pink_winter.png') },
  desert: { green: require('../assets/pixel/workshop_desert.png'), autumn: require('../assets/pixel/workshop_desert.png'), winter: require('../assets/pixel/workshop_desert_winter.png') },
  hanok: { green: require('../assets/pixel/workshop_hanok.png'), autumn: require('../assets/pixel/workshop_hanok.png'), winter: require('../assets/pixel/workshop_hanok_winter.png') },
  wa: { green: require('../assets/pixel/workshop_wa.png'), autumn: require('../assets/pixel/workshop_wa.png'), winter: require('../assets/pixel/workshop_wa_winter.png') },
  chinese: { green: require('../assets/pixel/workshop_chinese.png'), autumn: require('../assets/pixel/workshop_chinese.png'), winter: require('../assets/pixel/workshop_chinese_winter.png') },
}
/** 아직 안 연 공방 (잿빛). */
const WORKSHOPS_GRAY: Record<string, { green: number; autumn: number; winter: number }> = {
  west: { green: require('../assets/pixel/workshop_gray.png'), autumn: require('../assets/pixel/workshop_gray.png'), winter: require('../assets/pixel/workshop_winter_gray.png') },
  pink: { green: require('../assets/pixel/workshop_pink_gray.png'), autumn: require('../assets/pixel/workshop_pink_gray.png'), winter: require('../assets/pixel/workshop_pink_winter_gray.png') },
  desert: { green: require('../assets/pixel/workshop_desert_gray.png'), autumn: require('../assets/pixel/workshop_desert_gray.png'), winter: require('../assets/pixel/workshop_desert_winter_gray.png') },
  hanok: { green: require('../assets/pixel/workshop_hanok_gray.png'), autumn: require('../assets/pixel/workshop_hanok_gray.png'), winter: require('../assets/pixel/workshop_hanok_winter_gray.png') },
  wa: { green: require('../assets/pixel/workshop_wa_gray.png'), autumn: require('../assets/pixel/workshop_wa_gray.png'), winter: require('../assets/pixel/workshop_wa_winter_gray.png') },
  chinese: { green: require('../assets/pixel/workshop_chinese_gray.png'), autumn: require('../assets/pixel/workshop_chinese_gray.png'), winter: require('../assets/pixel/workshop_chinese_winter_gray.png') },
}
/** 테마에 맞는 공방 그림 (없는 테마는 기본). gray: 아직 안 열었으면 잿빛. */
export const workshopArt = (theme: string | undefined, gray = false) => ((gray ? WORKSHOPS_GRAY : WORKSHOPS)[theme ?? 'west'] ?? (gray ? WORKSHOPS_GRAY : WORKSHOPS).west)
export const barnImages = { green: require('../assets/pixel/barn.png'), autumn: require('../assets/pixel/barn.png'), winter: require('../assets/pixel/barn_winter.png') }
/** 과수원섬으로 가는 출렁다리 (48×36px). */
export const bridgeImages = { green: require('../assets/pixel/bridge.png'), autumn: require('../assets/pixel/bridge.png'), winter: require('../assets/pixel/bridge_winter.png') }
/** 섬 팻말 (26×24px). old: 다리를 놓기 전. */
export const signImages = { new: require('../assets/pixel/sign.png'), old: require('../assets/pixel/sign_old.png') }
export const boltImage = require('../assets/pixel/bolt.png')
/** 계속 도는 작은 띠. */
export const loops = {
  smoke: { source: require('../assets/pixel/smoke.png'), frames: 12, fps: 8, w: 26, h: 40 },
  waterfall: { source: require('../assets/pixel/waterfall.png'), frames: 8, fps: 12, w: 20, h: 60 },
  butterfly: { source: require('../assets/pixel/butterfly.png'), frames: 4, fps: 8, w: 11, h: 8 },
  bird: { source: require('../assets/pixel/bird.png'), frames: 4, fps: 8, w: 16, h: 10 },
  splash: { source: require('../assets/pixel/rain_splash.png'), frames: 6, fps: 10, w: 160, h: 80 },
  // 앞 두 프레임은 걷기, 뒤 두 프레임은 멈춰서 하는 짓.
  chicken: { source: require('../assets/pixel/chicken.png'), frames: 4, fps: 6, w: 14, h: 13 },
  dog: { source: require('../assets/pixel/dog.png'), frames: 4, fps: 6, w: 20, h: 15 },
  crow: { source: require('../assets/pixel/crow.png'), frames: 4, fps: 4, w: 16, h: 14 },
  goldButterfly: { source: require('../assets/pixel/gold_butterfly.png'), frames: 4, fps: 10, w: 25, h: 21 },
  starTile: { source: require('../assets/pixel/star_tile.png'), frames: 4, fps: 5, w: 36, h: 22 },
  /** 소원 분수 칸: 별 칸과 같은 모양에 색만 다르다 (고급 한 번 더 · 축복 희귀~신화). */
  wishTileRare: { source: require('../assets/pixel/wish_tile_rare.png'), frames: 4, fps: 5, w: 36, h: 22 },
  wishTileBless: { source: require('../assets/pixel/wish_tile_bless.png'), frames: 4, fps: 5, w: 36, h: 22 },
  merchant: { source: require('../assets/pixel/merchant.png'), frames: 2, fps: 2, w: 58, h: 46 },
  coin: { source: require('../assets/pixel/coin_spin.png'), frames: 4, fps: 12, w: 13, h: 13 },
  aura: { source: require('../assets/pixel/aura.png'), frames: 6, fps: 6, w: 32, h: 32 },
}
export const seasonSheets = { spring: require('../assets/pixel/season_spring.png'), autumn: require('../assets/pixel/season_autumn.png'), winter: require('../assets/pixel/season_winter.png') }
/** 걷는 농부 (옷마다 한 띠). */
export const farmerWalks: Record<SkinId, number> = {
  straw: require('../assets/pixel/farmer_walk.png'),
  braid: require('../assets/pixel/farmer_walk_braid.png'),
  berry: require('../assets/pixel/farmer_walk_berry.png'),
  frog: require('../assets/pixel/farmer_walk_frog.png'),
  bee: require('../assets/pixel/farmer_walk_bee.png'),
  wizard: require('../assets/pixel/farmer_walk_wizard.png'),
  santa: require('../assets/pixel/farmer_walk_santa.png'),
  hanbok: require('../assets/pixel/farmer_walk_hanbok.png'),
  seonbi: require('../assets/pixel/farmer_walk_seonbi.png'),
  yukata: require('../assets/pixel/farmer_walk_yukata.png'),
  kasa: require('../assets/pixel/farmer_walk_kasa.png'),
  silk: require('../assets/pixel/farmer_walk_silk.png'),
  kungfu: require('../assets/pixel/farmer_walk_kungfu.png'),
  nomad: require('../assets/pixel/farmer_walk_nomad.png'),
  ribbon: require('../assets/pixel/farmer_walk_ribbon.png'),
  lace: require('../assets/pixel/farmer_walk_lace.png'),
  merchant: require('../assets/pixel/farmer_walk_merchant.png'),
  king: require('../assets/pixel/farmer_walk_king.png'),
  noble: require('../assets/pixel/farmer_walk_noble.png'),
  royal: require('../assets/pixel/farmer_walk_royal.png'),
}

/** 여자 농부: 같은 옷, 긴 머리 · 원피스. */
export const farmerWalksF: Record<SkinId, number> = {
  straw: require('../assets/pixel/farmer_walk_f_straw.png'),
  braid: require('../assets/pixel/farmer_walk_f_braid.png'),
  berry: require('../assets/pixel/farmer_walk_f_berry.png'),
  frog: require('../assets/pixel/farmer_walk_f_frog.png'),
  bee: require('../assets/pixel/farmer_walk_f_bee.png'),
  wizard: require('../assets/pixel/farmer_walk_f_wizard.png'),
  santa: require('../assets/pixel/farmer_walk_f_santa.png'),
  hanbok: require('../assets/pixel/farmer_walk_f_hanbok.png'),
  seonbi: require('../assets/pixel/farmer_walk_f_seonbi.png'),
  yukata: require('../assets/pixel/farmer_walk_f_yukata.png'),
  kasa: require('../assets/pixel/farmer_walk_f_kasa.png'),
  silk: require('../assets/pixel/farmer_walk_f_silk.png'),
  kungfu: require('../assets/pixel/farmer_walk_f_kungfu.png'),
  nomad: require('../assets/pixel/farmer_walk_f_nomad.png'),
  ribbon: require('../assets/pixel/farmer_walk_f_ribbon.png'),
  lace: require('../assets/pixel/farmer_walk_f_lace.png'),
  merchant: require('../assets/pixel/farmer_walk_f_merchant.png'),
  king: require('../assets/pixel/farmer_walk_f_king.png'),
  noble: require('../assets/pixel/farmer_walk_f_noble.png'),
  royal: require('../assets/pixel/farmer_walk_f_royal.png'),
}
/** 강아지 종류별 띠. 크기와 프레임은 loops.dog 와 같다. */
export const dogStrips: Record<DogId, number> = {
  mutt: require('../assets/pixel/dog.png'),
  shiba: require('../assets/pixel/dog_shiba.png'),
  corgi: require('../assets/pixel/dog_corgi.png'),
  dalmatian: require('../assets/pixel/dog_dalmatian.png'),
  husky: require('../assets/pixel/dog_husky.png'),
  poodle: require('../assets/pixel/dog_poodle.png'),
  night: require('../assets/pixel/dog_night.png'),
}
export const rainSheet = require('../assets/pixel/rain.png')
/** 무지개 뜬 날 하늘에 거는 무지개 240×72. */
export const rainbowImage = require('../assets/pixel/rainbow.png')
export const raysSheet = require('../assets/pixel/rays.png')

export const fontAssets = {
  'Maplestory-Bold': require('../assets/fonts/Maplestory-Bold.ttf'),
  'Maplestory-Light': require('../assets/fonts/Maplestory-Light.ttf'),
}

export const bgmSound = require('../assets/audio/harvest_lullaby.mp3')
/** 겨울 배경음 (방울 소리). */
export const bgmWinter = require('../assets/audio/winter_bells.mp3')

/** 왕궁 납품 노새 (32×24px 4장) · 훈장 · 집 안 전시실. 그림은 tools/pixel-art/medals.py. */
export const muleWalk = { source: require('../assets/pixel/mule_walk.png'), frames: 4, fps: 6, w: 32, h: 24 }
export const medalArt: Record<MedalId, number> = {
  diligence: require('../assets/pixel/medal_diligence.png'),
  harvest: require('../assets/pixel/medal_harvest.png'),
  golden: require('../assets/pixel/medal_golden.png'),
  skyisle: require('../assets/pixel/medal_skyisle.png'),
  kingdom: require('../assets/pixel/medal_kingdom.png'),
}
export const homeRoom = require('../assets/pixel/home_room.png')
