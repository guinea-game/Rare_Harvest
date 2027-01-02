// 창고: 창이 아니라 창고 안으로 들어간다 (경매장처럼 화면 가득).
// 장소마다 벽이 다르고, 작물마다 선반 한 칸. 선반 위 상자 하나가 한 등급이고, 상자에 그 작물이 가진 만큼 수북이 담긴다.
// 상자 앞 꼬리표에 등급 · 개수 · 값. 상자를 누르면 아래 판매대에서 팔거나 쓴다.
import { Image as RNImage, Pressable, ScrollView, StyleSheet, View, type HostInstance } from 'react-native'
import { useState, type Ref } from 'react'
import Animated, { FadeIn } from 'react-native-reanimated'
import { storeBox, storeWall, type Island } from '../assets'
import { ALL_GRADES, CROPS, GRADES, MANA_PRICE, PRODUCE, gradeId, produceName, sellPrice, type Grade, type ProduceId, type SpriteName } from '../game/data'
import { freshLeft, recipeOf, wholesale } from '../game/companions'
import { FRUIT_IDS } from '../game/orchard'
import { FISH_IDS } from '../game/fishery'
import { GOOD_IDS, MEATS, MEAT_IDS } from '../game/ranch'
import { ORES, ORE_IDS } from '../game/mine'
import { ARTISANS, ARTISAN_IDS } from '../game/mill'
import { EGGS, EGG_IDS, EGG_PRICE, eggSprite } from '../game/shop'
import type { FarmGame } from '../game/useFarmGame'
import { sfx } from '../sfx'
import { GoldCounter } from './Header'
import Sprite, { GradeSprite } from './Sprite'
import T from './T'
import Trim from './Trim'
import { YellowButton } from './panels/Panels'

type Place = 'farm' | 'orchard' | 'fishery' | 'ranch' | 'etc'
const PLACES: { id: Place; label: string; has: (c: ProduceId) => boolean }[] = [
  { id: 'farm', label: '농장', has: (c) => c in CROPS },
  { id: 'orchard', label: '과수원', has: (c) => (FRUIT_IDS as ProduceId[]).includes(c) },
  { id: 'fishery', label: '어장', has: (c) => (FISH_IDS as ProduceId[]).includes(c) },
  { id: 'ranch', label: '목장', has: (c) => (GOOD_IDS as ProduceId[]).includes(c) },
]
/** 장소마다 상자: 과수원은 바구니, 어장은 얼음 상자. */
const BOX: Record<Place, keyof typeof storeBox> = { farm: 'crate', orchard: 'basket', fishery: 'ice', ranch: 'crate', etc: 'crate' }

type Lot = { key: string; sprite: SpriteName; name: string; grade?: Grade; count: number; price?: number; sell?: (qty?: number) => void; use?: { label: string; run: () => void }; note?: string }
type Shelf = { key: string; label: string; sprite: SpriteName; lots: Lot[] }

/** 창고에 있는 것을 장소 · 선반 · 상자로 나눈다. */
function shelvesOf(g: FarmGame): Record<Place, Shelf[]> {
  const by: Record<Place, Shelf[]> = { farm: [], orchard: [], fishery: [], ranch: [], etc: [] }
  for (const k of g.produce) {
    const lots: Lot[] = []
    for (const gr of ALL_GRADES) {
      const count = g.inventory[k][gr]
      if (!count) continue
      lots.push({ key: `${k}-${gr}`, sprite: gr === 0 ? k : gradeId(k, gr as Exclude<Grade, 0>), name: produceName(k, gr), grade: gr, count, price: sellPrice(k, gr), sell: (qty) => g.sellItem(k, gr, qty) })
    }
    if (lots.length) by[PLACES.find((p) => p.has(k))?.id ?? 'etc'].push({ key: k, label: PRODUCE[k].name, sprite: k, lots })
  }
  if (g.manaMushrooms > 0)
    by.farm.push({ key: 'mana', label: '마나 송이', sprite: 'mana_mushroom', lots: [{ key: 'mana', sprite: 'mana_mushroom', name: '마나 송이', grade: 3, count: g.manaMushrooms, price: MANA_PRICE, sell: (qty) => g.sellItem('mana_mushroom', undefined, qty) }] })
  const ores: Lot[] = ORE_IDS.filter((id) => g.extras.mine.ores[id] > 0).map((id) => ({ key: `ore_${id}`, sprite: `ore_${id}`, name: ORES[id].name, count: g.extras.mine.ores[id], price: ORES[id].price, sell: (qty?: number) => g.sellOre(id, qty) }))
  if (ores.length) by.etc.push({ key: 'ores', label: '광석', sprite: 'ore_gold', lots: ores })
  const goods: Lot[] = []
  if (g.extras.eggs > 0) goods.push({ key: 'egg', sprite: 'egg', name: '달걀', count: g.extras.eggs, price: EGG_PRICE, sell: (qty) => g.sellItem('egg', undefined, qty) })
  for (const e of EGG_IDS) {
    const n = g.extras.eggBag?.[e] ?? 0
    if (e !== 'white' && n > 0) goods.push({ key: `egg_${e}`, sprite: eggSprite(e), name: EGGS[e].name, grade: EGGS[e].grade, count: n, price: EGGS[e].price, sell: (qty) => g.sellEgg(e, qty) })
  }
  for (const id of MEAT_IDS)
    if ((g.extras.meat?.[id] ?? 0) > 0) goods.push({ key: `meat_${id}`, sprite: `meat_${id}`, name: MEATS[id].name, count: g.extras.meat[id], price: MEATS[id].price, sell: (qty) => g.sellMeat(id, qty) })
  for (const id of ARTISAN_IDS)
    if (g.extras.mill.goods[id] > 0) goods.push({ key: `art_${id}`, sprite: `art_${id}`, name: ARTISANS[id].name, count: g.extras.mill.goods[id], price: ARTISANS[id].price, sell: (qty) => g.sellArtisan(id, qty) })
  if (goods.length) by.etc.push({ key: 'goods', label: '물품', sprite: 'art_jam', lots: goods })
  const made: Lot[] = []
  for (const d of g.extras.village.dishes)
    made.push({ key: `dish_${d.recipe}_${d.star}_${d.made}`, sprite: `rc_${d.recipe}`, name: `${recipeOf(d.recipe).name} ${'★'.repeat(d.star)}`, count: d.n, price: wholesale(d.recipe, d.star), sell: (qty) => g.sellMade('dish', d.recipe, d.star, qty), note: `${freshLeft(d, g.day)}일 뒤 상함` })
  for (const q of g.extras.village.potions)
    made.push({ key: `potion_${q.recipe}_${q.star}`, sprite: `rc_${q.recipe}`, name: `${recipeOf(q.recipe).name} ${'★'.repeat(q.star)}`, count: q.n, price: wholesale(q.recipe, q.star), sell: (qty) => g.sellMade('potion', q.recipe, q.star, qty), use: q.recipe === 'stamina_potion' ? { label: '마시기', run: g.drinkPotion } : undefined })
  if (made.length) by.etc.push({ key: 'made', label: '요리 · 포션', sprite: 'rc_potato_pie', lots: made })
  if (g.diamonds > 0) by.etc.push({ key: 'gem', label: '보물', sprite: 'diamond', lots: [{ key: 'diamond', sprite: 'diamond', name: '다이아몬드', count: g.diamonds }] })
  return by
}

/** 상자에 담긴 것: 가진 수에 따라 1 ~ 5개를 수북이 (x: 상자 가운데에서, y: 위로). */
const HEAP: [number, number][][] = [
  [[0, 0]],
  [[-17, 0], [17, 0]],
  [[-24, 0], [24, 0], [0, -14]],
  [[-32, 0], [0, 2], [32, 0], [-14, -16]],
  [[-32, 0], [0, 2], [32, 0], [-16, -16], [16, -16]],
]
const heapOf = (n: number) => HEAP[n >= 60 ? 4 : n >= 20 ? 3 : n >= 5 ? 2 : n >= 2 ? 1 : 0]

const BOX_W = 120
const BOX_H = 68
const ITEM = 46
const HEAP_H = 40

function Crate({ lot, box, on, onPress }: { lot: Lot; box: keyof typeof storeBox; on: boolean; onPress: () => void }) {
  const gr = lot.grade !== undefined ? GRADES[lot.grade] : null
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${lot.name} ${lot.count}개${lot.price !== undefined ? `, 개당 ${lot.price}G` : ''}`} style={({ pressed }) => [{ width: BOX_W, height: HEAP_H + BOX_H }, pressed && { transform: [{ translateY: 2 }] }]}>
      {/* 담긴 것 (상자 뒤에서 솟아 보이게 먼저 그린다) */}
      {heapOf(lot.count).map(([dx, dy], i) => (
        <View key={i} pointerEvents="none" style={{ position: 'absolute', left: BOX_W / 2 - ITEM / 2 + dx, top: HEAP_H - ITEM / 2 + 14 + dy }}>
          <Sprite name={lot.sprite} size={ITEM} />
        </View>
      ))}
      <RNImage source={storeBox[box]} style={{ position: 'absolute', left: 0, top: HEAP_H, width: BOX_W, height: BOX_H }} />
      {/* 꼬리표: 등급 · 개수 · 값 */}
      <View pointerEvents="none" style={[styles.tag, on && styles.tagOn]}>
        {gr && <T bold style={[styles.tagGrade, { color: gr.color }]}>{gr.label}</T>}
        <T bold style={styles.tagCount}>×{lot.count}</T>
        <T style={styles.tagPrice}>{lot.price !== undefined ? `${lot.price}G` : '보관'}</T>
      </View>
    </Pressable>
  )
}

export default function StoreRoom({ g, place, onClose, goldRef }: { g: FarmGame; /** 지금 있는 섬: 이 섬 창고부터 연다. */ place: Island; onClose: () => void; goldRef: Ref<HostInstance> }) {
  const by = shelvesOf(g)
  const rooms = [...PLACES.filter((p) => g.produce.some(p.has)), { id: 'etc' as const, label: '기타' }]
  const [room, setRoom] = useState<Place>(() => rooms.find((r) => r.id === place)?.id ?? 'farm')
  const at = Math.max(0, rooms.findIndex((r) => r.id === room))
  const [pick, setPick] = useState<string | null>(null)
  const shelves = by[room]
  const lot = shelves.flatMap((s) => s.lots).find((l) => l.key === pick)
  const turn = (d: number) => {
    sfx('click')
    setPick(null)
    setRoom(rooms[(at + d + rooms.length) % rooms.length].id)
  }
  return (
    <View style={[StyleSheet.absoluteFill, styles.bg]}>
      <Animated.View key={room} entering={FadeIn.duration(300)} style={StyleSheet.absoluteFill} pointerEvents="box-none">
        <ScrollView style={StyleSheet.absoluteFill} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* 벽: 64×64 그림을 이어 붙인다 */}
          <RNImage source={storeWall[room]} resizeMode="repeat" style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} />
          {shelves.length === 0 ? (
            <View style={styles.emptyWrap}>
              <Trim corner={2} lip={3} style={styles.emptySign}>
                <T bold style={styles.emptyText}>{room === 'etc' ? '광석 · 물품 · 요리 · 다이아몬드가 여기에 쌓여요.' : `${rooms[at].label}에서 거둔 것이 여기에 쌓여요.`}</T>
              </Trim>
            </View>
          ) : (
            shelves.map((s) => (
              <View key={s.key} style={styles.shelfRow}>
                {/* 선반 왼쪽 끝: 못에 건 이름판 */}
                <View style={styles.sign}>
                  <View style={styles.nail} />
                  <Sprite name={s.sprite} size={28} />
                  <T bold numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7} style={styles.signText}>{s.label}</T>
                </View>
                <View style={{ flex: 1 }}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.crates}>
                    {s.lots.map((l) => (
                      <Crate key={l.key} lot={l} box={BOX[room]} on={pick === l.key} onPress={() => (sfx('click'), setPick(pick === l.key ? null : l.key))} />
                    ))}
                  </ScrollView>
                  {/* 선반 널 */}
                  <View style={styles.plank} />
                  <View style={styles.plankShade} />
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </Animated.View>

      {/* 위: < 농장 창고 >  · 돈 · 나가기 */}
      <View style={styles.top} pointerEvents="box-none">
        <View style={styles.switch}>
          {rooms.length > 1 && (
            <Pressable onPress={() => turn(-1)} hitSlop={10} accessibilityRole="button" accessibilityLabel="이전 창고" style={styles.arrow}>
              <T bold style={styles.arrowText}>{'<'}</T>
            </Pressable>
          )}
          <Trim corner={2} lip={3} style={styles.title}>
            <T bold style={styles.titleText}>{room === 'etc' ? '기타 창고' : `${rooms[at].label} 창고`}</T>
          </Trim>
          {rooms.length > 1 && (
            <Pressable onPress={() => turn(1)} hitSlop={10} accessibilityRole="button" accessibilityLabel="다음 창고" style={styles.arrow}>
              <T bold style={styles.arrowText}>{'>'}</T>
            </Pressable>
          )}
        </View>
        <View style={styles.topRight}>
          <View ref={goldRef} collapsable={false}>
            <GoldCounter gold={g.gold} />
          </View>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="창고 나가기" hitSlop={8} style={styles.exit}>
            <T bold style={{ fontSize: 12, color: '#fff6ea' }}>나가기</T>
          </Pressable>
        </View>
      </View>

      {/* 아래 판매대: 고른 상자를 팔거나 쓴다. 안 골랐으면 한꺼번에 팔기. */}
      <Trim corner={2} lip={4} style={styles.counter}>
        {lot ? (
          <>
            <GradeSprite name={lot.sprite} grade={lot.grade} />
            <View style={{ flex: 1 }}>
              <T bold numberOfLines={1} style={{ fontSize: 14, color: lot.grade !== undefined ? GRADES[lot.grade].color : '#5a3418' }}>{lot.name}</T>
              <T style={{ fontSize: 11, color: '#7a5a3a' }}>{lot.price !== undefined ? `${lot.count}개 · 개당 ${lot.price}G${lot.note ? ` · ${lot.note}` : ''}` : `${lot.count}개 · 보관 중`}</T>
            </View>
            {lot.sell && (
              <>
                <Pressable onPress={() => lot.sell?.(1)} accessibilityRole="button" accessibilityLabel={`${lot.name} 1개 팔기`} style={styles.btn}>
                  <T bold style={styles.btnText}>1개 팔기</T>
                </Pressable>
                {lot.use ? (
                  <Pressable onPress={lot.use.run} accessibilityRole="button" accessibilityLabel={`${lot.name} ${lot.use.label}`} style={[styles.btn, styles.btnAll]}>
                    <T bold style={styles.btnText}>{lot.use.label}</T>
                  </Pressable>
                ) : (
                  <Pressable onPress={() => lot.sell?.()} accessibilityRole="button" accessibilityLabel={`${lot.name} 전부 팔기`} style={[styles.btn, styles.btnAll]}>
                    <T bold style={styles.btnText}>전부 팔기</T>
                  </Pressable>
                )}
              </>
            )}
          </>
        ) : (
          <>
            <T style={{ flex: 1, fontSize: 12, color: '#7a5a3a' }}>상자를 누르면 여기서 팔 수 있어요.</T>
            <View style={{ width: 240 }}>
              <YellowButton label="일반 ~ 최상급 한꺼번에 팔기" onPress={g.sell} />
            </View>
          </>
        )}
      </Trim>
    </View>
  )
}

const styles = StyleSheet.create({
  bg: { backgroundColor: '#2a1a10' },
  scroll: { flexGrow: 1, paddingTop: 64, paddingBottom: 96, paddingHorizontal: 16, gap: 18 },
  shelfRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  sign: { width: 64, alignItems: 'center', gap: 2, paddingTop: 8, paddingBottom: 6, marginBottom: 14, backgroundColor: '#c89258', borderWidth: 2, borderColor: '#4a2c14' },
  nail: { position: 'absolute', top: 2, width: 4, height: 4, backgroundColor: '#4a2c14' },
  signText: { fontSize: 11, color: '#3a2210', textAlign: 'center' },
  crates: { gap: 12, paddingHorizontal: 8, alignItems: 'flex-end' },
  plank: { height: 10, marginTop: -4, backgroundColor: '#8a5a30', borderTopWidth: 2, borderTopColor: '#b07a44', borderBottomWidth: 2, borderBottomColor: '#3a2210' },
  plankShade: { height: 6, backgroundColor: 'rgba(0,0,0,0.22)' },
  tag: { position: 'absolute', left: 14, right: 14, top: HEAP_H + 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 2, backgroundColor: 'rgba(255,246,224,0.94)', borderWidth: 2, borderColor: '#6a4424' },
  tagOn: { borderColor: '#d8503c', backgroundColor: '#fff0c8' },
  tagGrade: { fontSize: 10 },
  tagCount: { fontSize: 11, color: '#3a2210' },
  tagPrice: { fontSize: 10, color: '#7a5a3a' },
  emptyWrap: { flex: 1, minHeight: 200, alignItems: 'center', justifyContent: 'center' },
  emptySign: { paddingHorizontal: 18, paddingVertical: 10, backgroundColor: '#fff3d6' },
  emptyText: { fontSize: 13, color: '#5a3418', textAlign: 'center' },
  top: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 12 },
  switch: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  arrow: { width: 34, height: 32, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#4a2c14', backgroundColor: '#e8c88a' },
  arrowText: { fontSize: 17, lineHeight: 21, color: '#4a2c14' },
  title: { minWidth: 140, alignItems: 'center', paddingHorizontal: 14, paddingVertical: 5, backgroundColor: '#c89258' },
  titleText: { fontSize: 16, color: '#3a2210' },
  topRight: { position: 'absolute', right: 12, top: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  exit: { paddingHorizontal: 10, paddingVertical: 4, backgroundColor: '#7b3a1d', borderWidth: 2, borderColor: '#3a2416' },
  counter: { position: 'absolute', left: 16, right: 16, bottom: 10, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#fff3d6' },
  btn: { paddingHorizontal: 12, paddingVertical: 8, borderWidth: 2.5, borderColor: '#b9a27a', backgroundColor: '#f3ead6' },
  btnAll: { borderColor: '#3e2818', backgroundColor: '#ffd86a' },
  btnText: { fontSize: 12, color: '#2c1d0e' },
})
