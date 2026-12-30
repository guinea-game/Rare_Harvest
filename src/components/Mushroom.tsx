import { useEffect } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { Image } from 'expo-image'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { mushArt, type Scene } from '../assets'
import { BED_MAX, BED_PRICE, BOULDER_HP, CLIMATE, CLIMATE_COST, HARVEST_COST, MUSHES, MUSH_IDS, MUSH_LEVEL, MUSH_PRICE, PLANT_COST, QUALITY, cleared, fit, mushValue, ready, type Bed, type Climate } from '../game/mushroom'
import { MUSH_FLOAT, type FarmGame, type Float } from '../game/useFarmGame'
import { PX, colors, snap } from '../theme'
import { SkyLife } from './Ambience'
import { WorldHost } from './Above'
import Backdrop, { backdropFrame } from './Backdrop'
import { Breeze } from './Breeze'
import { Walker } from './Farmyard'
import { IsleFront } from './IsleLook'
import { Modal, type Bridge } from './Orchard'
import { YellowButton } from './panels/Panels'
import { Effect } from './PixelStrip'
import { FloatText } from './PlotTile'
import { ROUTES } from './routes'
import T from './T'
import Trim from './Trim'

export const MUSH_BRIDGE: Bridge = { sprite: 'mana_mushroom', name: '버섯섬', note: '축축한 동굴에서 비싼 버섯을 키워요. 습도 · 온도를 맞추고 다 자란 날 거둬야 해요. 동굴 입구를 막은 돌무더기는 곡괭이로 깨야 해요.', need: MUSH_LEVEL, price: MUSH_PRICE }

const at = (cx: number, cy: number, x: number, y: number) => ({ left: cx + (x - 240) * PX, top: cy + (y - 135) * PX })
/** 통나무 자리 (섬 그림 기준, 밑동 가운데). 가운데 길은 비운다. */
const BED_AT: [number, number][] = [
  [140, 134],
  [196, 128],
  [284, 128],
  [340, 134],
  [124, 172],
  [188, 180],
  [292, 180],
  [356, 172],
]
const BED_W = 36 * PX
const BED_H = 16 * PX
const MUSH = 24 * PX
/** 동굴 입구 (밑동 가운데). */
const CAVE: [number, number] = [240, 107]
const BOULDER_W = 40 * PX
const BOULDER_H = 32 * PX

/** 무엇을 눌렀나: 빈 통나무 (심기 창) · 창고. */
export type MushOpen = { kind: 'plant'; slot: number } | { kind: 'stock' }

const FIT_COLOR = { ok: '#5ad85a', off: '#ffc83a', bad: '#ff5a4a' } as const

function Shard({ k, n, x, y }: { k: number; n: number; x: number; y: number }) {
  const p = useSharedValue(0)
  useEffect(() => {
    p.value = withTiming(1, { duration: 520, easing: Easing.linear })
  }, [p])
  const big = n > 8
  const ang = -Math.PI * (0.05 + ((k * 0.618) % 1) * 0.9)
  const sp = (big ? 46 : 24) + ((k * 7) % 5) * (big ? 6 : 3)
  const sz = (k % 3 === 0 ? 3 : k % 2 ? 2 : 1) * PX
  const a = useAnimatedStyle(() => {
    const u = p.value
    return { opacity: u < 0.85 ? 1 : 0, transform: [{ translateX: snap(Math.cos(ang) * sp * u) }, { translateY: snap(Math.sin(ang) * sp * u + 70 * u * u) }] }
  })
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: x - sz / 2, top: y, width: sz, height: sz, backgroundColor: ['#7e7280', '#524a5a', '#a89ca4', '#4c8c48'][k % 4] }, a]} />
}

function Floats({ floats, w, h }: { floats: Float[]; w: number; h: number }) {
  return (
    <>
      {floats.map((f) => f.fx && <Effect key={`fx${f.id}`} name={f.fx} x={w / 2} y={h} />)}
      {floats.map((f) => !!f.shards && Array.from({ length: f.shards }, (_, k) => <Shard key={`sh${f.id}-${k}`} k={k} n={f.shards!} x={w / 2} y={h * 0.45} />))}
      {floats.map((f) => f.text !== '' && <FloatText key={f.id} f={f} />)}
    </>
  )
}

/** 동굴 입구를 막은 돌무더기: 칠수록 금이 가고, 맞을 때마다 덜덜. */
function Boulder({ hits, floats, onPress }: { hits: number; floats: Float[]; onPress: () => void }) {
  const reduce = useReducedMotion()
  const shake = useSharedValue(0)
  useEffect(() => {
    if (hits && !reduce) shake.value = withSequence(withTiming(1, { duration: 40 }), withTiming(-1, { duration: 60 }), withTiming(0, { duration: 50 }))
  }, [hits, reduce, shake])
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: snap(shake.value * 2 * PX) }] }))
  const frame = hits < BOULDER_HP * 0.35 ? 0 : hits < BOULDER_HP * 0.75 ? 1 : 2
  return (
    <View style={{ width: BOULDER_W, height: BOULDER_H }} pointerEvents="box-none">
      <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={`동굴 입구 돌무더기, ${hits}/${BOULDER_HP}`} style={StyleSheet.absoluteFill}>
        <Animated.View style={[{ width: BOULDER_W, height: BOULDER_H, overflow: 'hidden' }, a]}>
          <Image source={mushArt.boulder} contentFit="fill" style={{ width: BOULDER_W * 3, height: BOULDER_H, transform: [{ translateX: -frame * BOULDER_W }] }} />
        </Animated.View>
      </Pressable>
      <Floats floats={floats} w={BOULDER_W} h={BOULDER_H} />
    </View>
  )
}

/** 통나무 한 칸: 버섯이 단계마다 자라고, 위에 공기 맞음 점 · 품질 별. 다 자라면 통통 튄다. */
function BedSlot({ bed, slot, hum, temp, floats, onPress }: { bed: Bed | null; slot: number; hum: number; temp: number; floats: Float[]; onPress: () => void }) {
  const reduce = useReducedMotion()
  const bob = useSharedValue(0)
  const isReady = !!bed && ready(bed)
  useEffect(() => {
    bob.value = isReady && !reduce ? withRepeat(withTiming(1, { duration: 500, easing: Easing.inOut(Easing.quad) }), -1, true) : 0
  }, [isReady, reduce, bob])
  const hop = useAnimatedStyle(() => ({ transform: [{ translateY: -Math.round(bob.value * 2) * PX }] }))
  const d = bed ? MUSHES[bed.kind] : null
  const frame = !bed || !d ? 0 : isReady ? (bed.over > 0 ? 3 : 2) : bed.growth / d.days < 0.4 ? 0 : 1
  const f = bed && !bed.rot ? fit(bed.kind, hum, temp) : null
  return (
    <View style={{ width: BED_W, height: BED_H + MUSH }} pointerEvents="box-none">
      <Pressable onPress={onPress} hitSlop={6} accessibilityRole="button" accessibilityLabel={bed ? `${d!.name} 통나무 ${slot + 1}` : `빈 통나무 ${slot + 1}`} style={StyleSheet.absoluteFill}>
        <Image source={mushArt.bed} contentFit="fill" style={{ position: 'absolute', left: 0, bottom: 0, width: BED_W, height: BED_H }} />
        {bed && (
          <Animated.View style={[{ position: 'absolute', left: (BED_W - MUSH) / 2 - 2 * PX, bottom: BED_H - 6 * PX, width: MUSH, height: MUSH, overflow: 'hidden' }, hop]}>
            {bed.rot ? (
              <Image source={mushArt.rotten} contentFit="fill" style={{ width: MUSH, height: MUSH }} />
            ) : (
              <Image source={mushArt.grow[bed.kind]} contentFit="fill" style={{ width: MUSH * 4, height: MUSH, transform: [{ translateX: -frame * MUSH }] }} />
            )}
          </Animated.View>
        )}
        {bed && !bed.rot && (
          <View style={styles.badge}>
            <View style={[styles.fitDot, { backgroundColor: FIT_COLOR[f!] }]} />
            <T bold style={styles.badgeText}>{'★'.repeat(bed.q)}</T>
          </View>
        )}
        {isReady && <View pointerEvents="none" style={[styles.readyRing, bed!.over > 0 && { borderColor: '#ff9a4a' }]} />}
      </Pressable>
      <Floats floats={floats} w={BED_W} h={BED_H + MUSH} />
    </View>
  )
}

/** 습도 · 온도 막대: 키우는 버섯이 좋아하는 범위를 칸으로 깔고, 지금 값을 바늘로. */
function Gauge({ label, unit, value, max, ranges }: { label: string; unit: string; value: number; max: number; ranges: [number, number][] }) {
  const W = 110
  return (
    <View style={{ gap: 2 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <T bold style={{ fontSize: 10, color: '#fff6e0' }}>{label}</T>
        <T bold style={{ fontSize: 10, color: '#fff6e0' }}>{value}{unit}</T>
      </View>
      <View style={{ width: W, height: 8, backgroundColor: '#2a2236' }}>
        {ranges.map(([lo, hi], i) => (
          <View key={i} style={{ position: 'absolute', top: 0, bottom: 0, left: Math.round((lo / max) * W), width: Math.max(2, Math.round(((hi - lo) / max) * W)), backgroundColor: 'rgba(90,216,90,0.45)' }} />
        ))}
        <View style={{ position: 'absolute', top: -2, bottom: -2, width: 2, left: Math.min(W - 2, Math.round((value / max) * W)), backgroundColor: '#ffffff' }} />
      </View>
    </View>
  )
}

export function Mushroom({ g, scene, cx, cy, disabled, onOpen }: { g: FarmGame; scene: Scene; cx: number; cy: number; disabled: boolean; onOpen: (o: MushOpen) => void }) {
  const frame = backdropFrame(cx, cy)
  const m = g.extras.mushroom
  const open = cleared(m)
  const growing = m.beds.filter((b): b is Bed => !!b && !b.rot)
  const kinds = [...new Set(growing.map((b) => b.kind))]
  const cave = at(cx, cy, ...CAVE)
  const fl = (idx: number) => g.floats.filter((f) => f.idx === idx)
  const stockN = MUSH_IDS.reduce((n, k) => n + m.stock[k].reduce((a, b) => a + b, 0), 0)
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={disabled ? 'none' : 'box-none'}>
      <Backdrop island="mushroom" scene={scene} cx={cx} cy={cy} />
      <View style={frame} pointerEvents="none">
        <SkyLife rain={g.rain} />
        <IsleFront island="mushroom" />
        <Breeze island="mushroom" scene={scene} rain={g.rain} />
      </View>
      <Walker cx={cx} cy={cy} route={ROUTES.mushroom} skin={g.extras.skin} />
      <WorldHost />
      {!open && (
        <View style={{ position: 'absolute', left: cave.left - BOULDER_W / 2, top: cave.top - BOULDER_H, zIndex: CAVE[1] }} pointerEvents="box-none">
          <Boulder hits={m.hits} floats={fl(MUSH_FLOAT)} onPress={g.hitBoulder} />
        </View>
      )}
      {open &&
        BED_AT.map(([x, y], i) => {
          const p = at(cx, cy, x, y)
          if (i > m.bedCount) return null
          if (i === m.bedCount)
            return i < BED_MAX ? (
              <Pressable key={i} onPress={g.buyMushBed} accessibilityRole="button" accessibilityLabel={`통나무 칸 사기 ${BED_PRICE[i]}G`} style={{ position: 'absolute', left: p.left - BED_W / 2, top: p.top - BED_H, width: BED_W, height: BED_H, zIndex: y }}>
                <Image source={mushArt.bed} contentFit="fill" style={[StyleSheet.absoluteFill, { opacity: 0.35 }]} />
                <View style={styles.buyTag}>
                  <T bold style={{ fontSize: 9, color: '#ffffff' }}>+ {BED_PRICE[i].toLocaleString()}G</T>
                </View>
              </Pressable>
            ) : null
          const bed = m.beds[i]
          return (
            <View key={i} style={{ position: 'absolute', left: p.left - BED_W / 2, top: p.top - BED_H - MUSH, zIndex: y }} pointerEvents="box-none">
              <BedSlot bed={bed} slot={i} hum={m.hum} temp={m.temp} floats={fl(MUSH_FLOAT + 1 + i)} onPress={() => (bed ? g.harvestMush(i) : onOpen({ kind: 'plant', slot: i }))} />
            </View>
          )
        })}
      {/* 공기 판: 습도 · 온도와 키우는 버섯의 좋은 범위, 분무 · 환기 · 난로. */}
      {open ? (
        <View style={[styles.panel, { left: cx + 92 * PX, top: cy - 128 * PX }]}>
          <Trim corner={1} style={styles.panelInner}>
            <Gauge label="습도" unit="%" value={m.hum} max={100} ranges={kinds.map((k) => MUSHES[k].hum)} />
            <Gauge label="온도" unit="°C" value={m.temp} max={40} ranges={kinds.map((k) => MUSHES[k].temp)} />
            <View style={{ flexDirection: 'row', gap: 4 }}>
              {(Object.keys(CLIMATE) as Climate[]).map((c) => (
                <Pressable key={c} onPress={() => g.mushClimate(c)} accessibilityRole="button" accessibilityLabel={`${CLIMATE[c].label}, 기력 ${CLIMATE_COST}`} style={({ pressed }) => [styles.climate, pressed && { transform: [{ translateY: PX }] }]}>
                  <T bold style={{ fontSize: 10, color: '#2c1d0e' }}>{CLIMATE[c].label}</T>
                </Pressable>
              ))}
            </View>
            <T style={{ fontSize: 8, color: '#d8cce8' }}>밤에 범위 밖이면 품질 ↓ · 기력 {CLIMATE_COST}</T>
            <Pressable onPress={() => onOpen({ kind: 'stock' })} accessibilityRole="button" style={styles.stockBtn}>
              <T bold style={{ fontSize: 10, color: '#ffffff' }}>버섯 창고 {stockN > 0 ? `(${stockN})` : ''}</T>
            </Pressable>
          </Trim>
        </View>
      ) : (
        <View style={[styles.hint, { left: cave.left - 90, top: cave.top + 6 }]} pointerEvents="none">
          <T bold style={{ fontSize: 11, color: '#ffffff', textAlign: 'center' }}>곡괭이로 돌무더기를 깨요 ({m.hits}/{BOULDER_HP})</T>
        </View>
      )}
    </View>
  )
}

/** 빈 통나무에 심을 종균 고르기. */
export function PlantMushModal({ g, slot, onClose }: { g: FarmGame; slot: number; onClose: () => void }) {
  return (
    <Modal maxWidth={420} onClose={onClose}>
      <T bold style={{ fontSize: 16, color: '#3a2416', textAlign: 'center' }}>통나무 {slot + 1}번에 심을 종균</T>
      <T style={{ fontSize: 11, color: colors.muted, textAlign: 'center', marginBottom: 6 }}>심기 기력 {PLANT_COST} · 거두기 기력 {HARVEST_COST} · 다 자란 날 거두면 품질 그대로</T>
      <ScrollView style={{ maxHeight: 260 }} contentContainerStyle={{ gap: 6 }}>
        {MUSH_IDS.map((k) => {
          const d = MUSHES[k]
          const locked = g.level < d.level
          return (
            <Pressable
              key={k}
              disabled={locked}
              onPress={() => {
                if (g.plantMush(slot, k)) onClose()
              }}
              accessibilityRole="button"
              style={({ pressed }) => [styles.row, locked && { opacity: 0.45 }, pressed && { backgroundColor: '#ffe9b0' }]}
            >
              <Image source={mushArt.icon[k]} contentFit="contain" style={{ width: 48, height: 48 }} />
              <View style={{ flex: 1 }}>
                <T bold style={{ fontSize: 14 }}>{d.name} <T style={{ fontSize: 11, color: colors.muted }}>{d.days}일</T></T>
                <T style={{ fontSize: 11, color: colors.mutedDark }}>습도 {d.hum[0]}~{d.hum[1]}% · 온도 {d.temp[0]}~{d.temp[1]}°C</T>
                <T style={{ fontSize: 10, color: colors.muted }}>{locked ? `Lv.${d.level}부터` : d.note}</T>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <T bold style={{ fontSize: 13, color: '#8a5a18' }}>{d.seed}G</T>
                <T style={{ fontSize: 10, color: colors.muted }}>특상 {mushValue(k, 3)}G×3</T>
              </View>
            </Pressable>
          )
        })}
      </ScrollView>
    </Modal>
  )
}

/** 버섯 창고: 종류 · 품질마다 개수와 값, 팔기. */
export function MushStockModal({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const stock = g.extras.mushroom.stock
  const any = MUSH_IDS.some((k) => stock[k].some((v) => v > 0))
  return (
    <Modal maxWidth={420} onClose={onClose}>
      <T bold style={{ fontSize: 16, color: '#3a2416', textAlign: 'center', marginBottom: 6 }}>버섯 창고</T>
      {!any && <T style={{ fontSize: 12, color: colors.muted, textAlign: 'center' }}>아직 거둔 버섯이 없어요.</T>}
      <ScrollView style={{ maxHeight: 260 }} contentContainerStyle={{ gap: 6 }}>
        {MUSH_IDS.filter((k) => stock[k].some((v) => v > 0)).map((k) => {
          const total = stock[k].reduce((a, v, i) => a + v * mushValue(k, i + 1), 0)
          return (
            <View key={k} style={styles.row}>
              <Image source={mushArt.icon[k]} contentFit="contain" style={{ width: 48, height: 48 }} />
              <View style={{ flex: 1, gap: 2 }}>
                <T bold style={{ fontSize: 14 }}>{MUSHES[k].name}</T>
                {stock[k].map((v, i) =>
                  v > 0 ? (
                    <Pressable key={i} onPress={() => g.sellMush(k, i + 1)} accessibilityRole="button" style={styles.qRow}>
                      <T style={{ fontSize: 11, color: colors.mutedDark }}>{QUALITY[i + 1].name} {v}개 × {mushValue(k, i + 1)}G</T>
                      <T bold style={{ fontSize: 11, color: '#8a5a18' }}>팔기</T>
                    </Pressable>
                  ) : null,
                )}
              </View>
              <YellowButton label={`전부 ${total.toLocaleString()}G`} onPress={() => g.sellMush(k)} />
            </View>
          )
        })}
      </ScrollView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  badge: { position: 'absolute', top: -2 * PX, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 2 },
  fitDot: { width: 3 * PX, height: 3 * PX, borderWidth: 1, borderColor: '#2a1c1c' },
  badgeText: { fontSize: 8, color: '#ffe14a', textShadowColor: '#2a1c1c', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 0 },
  readyRing: { position: 'absolute', left: 4 * PX, right: 4 * PX, top: 2 * PX, bottom: BED_H - 2 * PX, borderWidth: PX, borderColor: '#fff6a8' },
  buyTag: { position: 'absolute', left: 0, right: 0, top: 2 * PX, alignItems: 'center', backgroundColor: 'rgba(42,28,28,0.75)', paddingVertical: 1 },
  panel: { position: 'absolute', zIndex: 900 },
  panelInner: { backgroundColor: '#3a2c4a', padding: 6, gap: 5 },
  climate: { flex: 1, alignItems: 'center', paddingVertical: 3, backgroundColor: '#ffdb6c', borderBottomWidth: 2, borderColor: '#b8862a' },
  stockBtn: { alignItems: 'center', paddingVertical: 3, backgroundColor: '#7a4fd8', borderBottomWidth: 2, borderColor: '#4a2a8a' },
  hint: { position: 'absolute', width: 180, backgroundColor: 'rgba(42,28,40,0.8)', paddingVertical: 3, paddingHorizontal: 6, zIndex: 900 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 6, backgroundColor: '#fff4d8', borderWidth: PX, borderColor: '#e0c89a' },
  qRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 1 },
})
