import { Breeze } from './Breeze'
import { WorldHost } from './Above'
import { useEffect, useState } from 'react'
import { Crowd, Fisher, Miners } from './IsleFolk'
import type { PersonId } from '../game/friends'
import { Pressable, StyleSheet, TextInput, View } from 'react-native'
import { Image } from 'expo-image'
import Animated, { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated'
import { animalWalks, loops, rockStrips, type Scene } from '../assets'
import { IsleFront } from './IsleLook'
import { FISHERY_LEVEL, FISHERY_PRICE } from '../game/fishery'
import { MINE_LEVEL, MINE_PRICE, ORES, ORE_IDS, ROCK_HP, type Rock } from '../game/mine'
import { ANIMALS, ANIMAL_IDS, GOODS, GROW_DAYS, HAY_PER_WHEAT, LOVE_MAX, MEATS, RANCH_LEVEL, RANCH_PRICE, growLeft, isGrown, meatOf, meatYield, penName, type AnimalId, type Pen } from '../game/ranch'
import { NAME_MAX } from '../game/shop'
import { PEN_FLOAT, ROCK_FLOAT, type FarmGame, type Float } from '../game/useFarmGame'
import { PX, colors, fonts, snap } from '../theme'
import type { SpriteName } from '../game/data'
import { SkyLife } from './Ambience'
import Backdrop, { backdropFrame } from './Backdrop'
import { IsleBarn, Walker } from './Farmyard'
import { ROUTES } from './routes'
import { Modal, type Bridge } from './Orchard'
import { YellowButton } from './panels/Panels'
import { Effect, PixelStrip } from './PixelStrip'
import { FloatText } from './PlotTile'
import Sprite from './Sprite'
import T from './T'
import { useLoop } from './useLoop'
import { PondLight } from './Pond'
import { Rod } from './Rod'

export const FISHERY_BRIDGE: Bridge = { sprite: 'fishery', name: '어장섬', note: '연못가 낚시터에서 낚싯대를 던져 물고기를 낚아요. 날마다 물때가 좋은 낚시터가 바뀌어요.', need: FISHERY_LEVEL, price: FISHERY_PRICE }
export const MINE_BRIDGE: Bridge = { sprite: 'mine', name: '광산섬', note: '바위를 두드려 깨면 광석이 나와요. 깨진 자리엔 아침마다 새 바위가 솟아요. 광석은 창고에서 팔 수 있어요.', need: MINE_LEVEL, price: MINE_PRICE }
export const RANCH_BRIDGE: Bridge = { sprite: 'ranch', name: '목장섬', note: '동물에게 하루 한 번 건초를 주면 다음 날 아침 우유 · 양털 같은 산물을 내놓아요.', need: RANCH_LEVEL, price: RANCH_PRICE }

/** 섬 그림 480×270 의 (x, y) 가 화면 어디인지 (섬 한가운데 (cx, cy) 기준). */
const at = (cx: number, cy: number, x: number, y: number) => ({ left: cx + (x - 240) * PX, top: cy + (y - 135) * PX })

/* ---------- 어장 ---------- */

/** 사건: 물 위로 뛰어오르는 황금 물고기. */
function Goldfish({ cx, cy, onPress }: { cx: number; cy: number; onPress: () => void }) {
  const t = useLoop(1600, true)
  const a = useAnimatedStyle(() => {
    const u = t.value
    const jump = u < 0.6 ? Math.sin((u / 0.6) * Math.PI) : 0
    return { opacity: u < 0.62 ? 1 : 0, transform: [{ translateX: snap(interpolate(u, [0, 0.6], [-30, 30])) }, { translateY: -snap(jump * 40) }, { rotate: `${interpolate(u, [0, 0.6], [-40, 40])}deg` }] }
  })
  return (
    <Pressable onPress={onPress} hitSlop={24} accessibilityRole="button" accessibilityLabel="황금 물고기" style={[{ position: 'absolute', width: 40, height: 40 }, at(cx, cy, 236, 150)]}>
      <Animated.View style={a}>
        <Sprite name="gold_salmon" size={40} />
      </Animated.View>
    </Pressable>
  )
}

export function Fishery({ g, scene, cx, cy, disabled, onBag, onFriend }: { onFriend: (id: PersonId, line: string) => void; g: FarmGame; scene: Scene; cx: number; cy: number; disabled: boolean; /** 창고 건물을 눌렀을 때. */ onBag: () => void }) {
  const frame = backdropFrame(cx, cy)
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={disabled ? 'none' : 'box-none'}>
      <Backdrop island="fishery" scene={scene} cx={cx} cy={cy} open={{ right: g.extras.mine.open }} />
      <View style={frame} pointerEvents="none">
        <SkyLife rain={g.rain} />
        <IsleFront island="fishery" />
        <Breeze island="fishery" scene={scene} rain={g.rain} />
      </View>
      <PondLight cx={cx} cy={cy} />
      <IsleBarn cx={cx} cy={cy} x={225} bottom={88} scene={scene} onPress={onBag} />
      <Fisher g={g} cx={cx} cy={cy} onFriend={onFriend} />
      <Crowd island="fishery" g={g} cx={cx} cy={cy} onFriend={onFriend} />
      <Walker cx={cx} cy={cy} route={ROUTES.fishery} skin={g.extras.skin} />
      <WorldHost />
      <Rod g={g} cx={cx} cy={cy} />
      {g.extras.event?.kind === 'goldfish' && <View style={[StyleSheet.absoluteFill, { zIndex: 1000 }]} pointerEvents="box-none"><Goldfish cx={cx} cy={cy} onPress={g.catchGoldfish} /></View>}
    </View>
  )
}

/* ---------- 광산 ---------- */

const ROCK_W = 32 * PX
const ROCK_H = 28 * PX
/** 바위 자리 (섬 그림 기준, 밑동 가운데). 레일이 지나는 가운데는 비운다. */
const ROCK_AT: [number, number][] = [
  [136, 126],
  [192, 116],
  [292, 118],
  [348, 136],
  [108, 166],
  [172, 190],
  [306, 180],
  [380, 164],
]

function RockSlot({ rock, index, floats, onPress }: { rock: Rock | null; index: number; floats: Float[]; onPress: () => void }) {
  const reduce = useReducedMotion()
  const shake = useSharedValue(0)
  const hit = rock?.hit ?? 0
  const flash = useSharedValue(0)
  useEffect(() => {
    if (!hit || reduce) return
    // 맞는 순간: 하얗게 번쩍 + 아래로 눌린 채 잠깐 멈췄다가 (히트스톱) 좌우로 덜덜.
    flash.value = withSequence(withTiming(1, { duration: 0 }), withTiming(1, { duration: 60 }), withTiming(0, { duration: 90 }))
    shake.value = withSequence(withTiming(2, { duration: 0 }), withTiming(2, { duration: 60 }), withTiming(1, { duration: 40 }), withTiming(-1, { duration: 60 }), withTiming(0.5, { duration: 50 }), withTiming(0, { duration: 50 }))
  }, [hit, reduce, shake, flash])
  const wobble = useAnimatedStyle(() => {
    const press = shake.value > 1.5
    return { transform: [{ translateX: press ? 0 : snap(shake.value * 2 * PX) }, { translateY: press ? PX : 0 }] }
  })
  const white = useAnimatedStyle(() => ({ opacity: flash.value * 0.85 }))
  const frame = !rock || hit === 0 ? 0 : hit >= ROCK_HP[rock.kind] - 1 ? 2 : 1
  return (
    <View style={{ width: ROCK_W, height: ROCK_H }} pointerEvents="box-none">
      {rock && (
        <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={`바위 ${index + 1}${rock.kind === 'stone' ? '' : `, ${ORES[rock.kind].name}`}`} style={StyleSheet.absoluteFill}>
          <View style={styles.shadow} />
          <Animated.View style={[{ width: ROCK_W, height: ROCK_H, overflow: 'hidden' }, wobble]}>
            <Image source={rockStrips[rock.kind]} contentFit="fill" style={{ width: ROCK_W * 3, height: ROCK_H, transform: [{ translateX: -frame * ROCK_W }] }} />
            <Animated.View style={[StyleSheet.absoluteFill, white]}>
              <Image source={rockStrips[rock.kind]} contentFit="fill" tintColor="#ffffff" style={{ width: ROCK_W * 3, height: ROCK_H, transform: [{ translateX: -frame * ROCK_W }] }} />
            </Animated.View>
          </Animated.View>
        </Pressable>
      )}
      {floats.map((f) => f.fx && <Effect key={`fx${f.id}`} name={f.fx} x={ROCK_W / 2} y={ROCK_H} />)}
      {floats.map((f) => !!f.shards && Array.from({ length: f.shards }, (_, k) => <Shard key={`sh${f.id}-${k}`} k={k} n={f.shards!} />))}
      {floats.map((f) => (
        <FloatText key={f.id} f={f} />
      ))}
    </View>
  )
}

const SHARD = ['#8a8290', '#6a6272', '#b0a8b4', '#4e4858']
/** 바위 조각: 맞은 자리에서 위로 튀었다가 떨어진다 (깨질 때는 더 많이 · 더 멀리). */
function Shard({ k, n }: { k: number; n: number }) {
  const p = useSharedValue(0)
  useEffect(() => {
    p.value = withTiming(1, { duration: 520, easing: Easing.linear })
  }, [p])
  const big = n > 8
  const ang = -Math.PI * (0.05 + ((k * 0.618) % 1) * 0.9)
  const sp = (big ? 40 : 22) + ((k * 7) % 5) * (big ? 6 : 3)
  const sz = (k % 3 === 0 ? 3 : k % 2 ? 2 : 1) * PX
  const a = useAnimatedStyle(() => {
    const u = p.value
    return { opacity: u < 0.85 ? 1 : 0, transform: [{ translateX: snap(Math.cos(ang) * sp * u) }, { translateY: snap(Math.sin(ang) * sp * u + 70 * u * u) }] }
  })
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: ROCK_W / 2 - sz / 2, top: ROCK_H * 0.45, width: sz, height: sz, backgroundColor: SHARD[k % 4] }, a]} />
}

export function Mine({ g, scene, cx, cy, disabled, onBag, onFriend }: { onFriend: (id: PersonId, line: string) => void; g: FarmGame; scene: Scene; cx: number; cy: number; disabled: boolean; /** 창고 건물을 눌렀을 때. */ onBag: () => void }) {
  const frame = backdropFrame(cx, cy)
  const { rocks, ores } = g.extras.mine
  const tally = at(cx, cy, 240, 214)
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={disabled ? 'none' : 'box-none'}>
      <Backdrop island="mine" scene={scene} cx={cx} cy={cy} />
      <View style={frame} pointerEvents="none">
        <SkyLife rain={g.rain} />
        <IsleFront island="mine" />
        <Breeze island="mine" scene={scene} rain={g.rain} />
      </View>
      <IsleBarn cx={cx} cy={cy} x={330} bottom={110} scene={scene} onPress={onBag} />
      <Miners g={g} cx={cx} cy={cy} onFriend={onFriend} />
      <Crowd island="mine" g={g} cx={cx} cy={cy} onFriend={onFriend} />
      <Walker cx={cx} cy={cy} route={ROUTES.mine} skin={g.extras.skin} />
      <WorldHost />
      {rocks.map((rock, i) => {
        const p = at(cx, cy, ...ROCK_AT[i])
        return (
          <View key={i} style={{ position: 'absolute', left: p.left - ROCK_W / 2, top: p.top - ROCK_H, zIndex: ROCK_AT[i][1] }} pointerEvents="box-none">
            <RockSlot rock={rock} index={i} floats={g.floats.filter((f) => f.idx === ROCK_FLOAT + i)} onPress={() => g.hitRock(i)} />
          </View>
        )
      })}
      <View style={[styles.tally, { left: tally.left - 110, top: tally.top - 4, zIndex: 1000 }]} pointerEvents="none">
        <View style={styles.tag}>
          {ORE_IDS.map((id) => (
            <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
              <Sprite name={`ore_${id}`} size={16} />
              <T bold style={styles.tagText}>{ores[id]}</T>
            </View>
          ))}
          {rocks.every((r) => !r) && <T bold style={styles.tagText}>· 바위는 내일 아침 다시 솟아요</T>}
        </View>
      </View>
    </View>
  )
}

/* ---------- 목장 ---------- */

const ANIMAL_W = 24 * PX
const ANIMAL_H = 20 * PX
/** 우리 여섯 칸 (섬 그림 기준): 가운데 x, 발 높이, 오갈 반폭. */
const PEN_AT: [number, number][] = [
  [150, 132],
  [240, 132],
  [330, 132],
  [150, 184],
  [240, 184],
  [330, 184],
]
const ROAM = 22
const TROUGH: [number, number] = [244, 98]

/** 아기는 이만큼 작게 그린다. */
const BABY = 0.6
/** 발을 제자리에 둔 채 줄이기. */
const shrink = (s: number) => ({ transform: [{ translateY: (ANIMAL_H * (1 - s)) / 2 }, { scale: s }] })

/** 동물 몸 그림 (걷기 띠의 첫 칸). 창에서 얼굴 아이콘 대신 쓴다. */
export function AnimalBody({ id, size = 2, baby }: { id: AnimalId; /** 원래 크기의 몇 배. */ size?: number; baby?: boolean }) {
  const w = ANIMAL_W * size
  const h = ANIMAL_H * size
  return (
    <View style={[{ width: w, height: h, overflow: 'hidden' }, baby && { transform: [{ translateY: (h * (1 - BABY)) / 2 }, { scale: BABY }] }]}>
      <Image source={animalWalks[id]} contentFit="fill" style={{ width: w * 4, height: h }} />
    </View>
  )
}

function Animal({ pen, index, floats, onPress }: { pen: Pen; index: number; floats: Float[]; onPress: () => void }) {
  const reduce = useReducedMotion()
  const ms = 9000 + index * 1300
  const t = useLoop(ms, !reduce)
  const hop = useSharedValue(0)
  const got = floats.length
  useEffect(() => {
    // 눌린 듯 살짝 내려앉았다가 (꾹) 통 튀어 오른다.
    if (got && !reduce) hop.value = withSequence(withTiming(-0.4, { duration: 60 }), withTiming(1, { duration: 120, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 180, easing: Easing.in(Easing.quad) }))
  }, [got, reduce, hop])
  const move = useAnimatedStyle(() => {
    const u = (t.value + index * 0.17) % 1
    return { transform: [{ translateX: snap(interpolate(u, [0, 0.35, 0.5, 0.85, 1], [-ROAM, ROAM, ROAM, -ROAM, -ROAM]) * PX) }, { translateY: -snap(hop.value * 8) }] }
  })
  const face = useAnimatedStyle(() => ({ transform: [{ scaleX: (t.value + index * 0.17) % 1 < 0.5 ? 1 : -1 }] }))
  const step = useAnimatedStyle(() => {
    const u = (t.value + index * 0.17) % 1
    const idle = (u > 0.35 && u < 0.5) || u > 0.85
    const tick = Math.floor((u * ms) / (idle ? 420 : 200)) % 2
    return { transform: [{ translateX: -(idle ? 2 + tick : tick) * ANIMAL_W }] }
  })
  const a = ANIMALS[pen.animal]
  return (
    <Animated.View style={[{ position: 'absolute', left: -ANIMAL_W / 2, top: -ANIMAL_H, width: ANIMAL_W, height: ANIMAL_H }, move]}>
      <Pressable onPress={onPress} hitSlop={12} accessibilityRole="button" accessibilityLabel={`${penName(pen)}${isGrown(pen) ? '' : `, ${growLeft(pen)}일 뒤 다 자람`}${pen.ready ? ', 산물 있음' : ''}${pen.fed ? '' : ', 배고픔'}`} style={StyleSheet.absoluteFill}>
        <View style={[StyleSheet.absoluteFill, !isGrown(pen) && shrink(BABY)]} pointerEvents="none">
        <View style={styles.shadow} />
        <Animated.View style={[{ width: ANIMAL_W, height: ANIMAL_H, overflow: 'hidden' }, face]}>
          <Animated.View style={[{ width: ANIMAL_W * 4, height: ANIMAL_H }, step]}>
            <Image source={animalWalks[pen.animal]} contentFit="fill" style={{ width: '100%', height: '100%' }} />
          </Animated.View>
        </Animated.View>
        </View>
      </Pressable>
      {pen.ready && (
        <View style={styles.bubble} pointerEvents="none">
          <Sprite name={a.good} size={20} />
        </View>
      )}
      {floats.map((f) => f.fx && <Effect key={`fx${f.id}`} name={f.fx} x={ANIMAL_W / 2} y={ANIMAL_H} />)}
      {floats.map((f) => !!f.hearts && Array.from({ length: f.hearts }, (_, k) => <Heart key={`h${f.id}-${k}`} k={k} n={f.hearts!} />))}
      {floats.map((f) => f.pluck && <PopGood key={`pg${f.id}`} sprite={f.pluck} />)}
      {floats.map((f) => f.text !== '' && <FloatText key={f.id} f={f} />)}
    </Animated.View>
  )
}

/** 도트 하트 (7×6 칸): 쓰다듬으면 동물 위로 흔들리며 떠오른다. */
const HEART_ROWS = ['.##.##.', '#ab#bb#', '#bbbbb#', '.#bbb#.', '..#b#..', '...#...']
const HEART_C: Record<string, string> = { '#': '#b8304a', a: '#ffffff', b: '#ff6a8a' }
function Heart({ k, n }: { k: number; n: number }) {
  const p = useSharedValue(0)
  useEffect(() => {
    p.value = withDelay(k * 90, withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) }))
  }, [p, k])
  const x0 = (k - (n - 1) / 2) * 6 * PX
  const a = useAnimatedStyle(() => {
    const u = p.value
    return { opacity: u > 0 && u < 0.85 ? 1 : 0, transform: [{ translateX: snap(x0 + Math.sin(u * Math.PI * 3 + k) * 3 * PX) }, { translateY: -snap(u * 26 * PX) }, { scale: u < 0.15 ? 0.5 + u * 3.3 : 1 }] }
  })
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: ANIMAL_W / 2 - 3.5 * PX, top: 0, width: 7 * PX, height: 6 * PX }, a]}>
      {HEART_ROWS.map((row, y) => row.split('').map((c, x) => (c === '.' ? null : <View key={`${x}-${y}`} style={{ position: 'absolute', left: x * PX, top: y * PX, width: PX, height: PX, backgroundColor: HEART_C[c] }} />)))}
    </Animated.View>
  )
}
/** 산물을 거두면 동물 위로 톡 튀어 올랐다 사라진다. */
function PopGood({ sprite }: { sprite: SpriteName }) {
  const p = useSharedValue(0)
  useEffect(() => {
    p.value = withTiming(1, { duration: 650, easing: Easing.linear })
  }, [p])
  const a = useAnimatedStyle(() => {
    const u = p.value
    return { opacity: u < 0.8 ? 1 : (1 - u) / 0.2, transform: [{ translateY: -snap(70 * u - 60 * u * u) - snap(10 * u) }, { scale: u < 0.12 ? 0.6 + u * 3.3 : 1 }] }
  })
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: ANIMAL_W / 2 - 15, top: -10 }, a]}>
      <Sprite name={sprite} size={30} />
    </Animated.View>
  )
}

/** 사건: 울타리 밖을 어슬렁거리는 늑대 (그림자). */
function Wolf({ cx, cy, onPress }: { cx: number; cy: number; onPress: () => void }) {
  const t = useLoop(5000, true)
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: snap(interpolate(t.value, [0, 0.5, 1], [-30, 30, -30])) }] }))
  return (
    <Pressable onPress={onPress} hitSlop={20} accessibilityRole="button" accessibilityLabel="늑대" style={[{ position: 'absolute', width: 40, height: 30 }, at(cx, cy, 92, 150)]}>
      <Animated.View style={a}>
        <PixelStrip {...loops.dog} loop tint="#4a4a62" style={{ transform: [{ scale: 1.2 }] }} />
      </Animated.View>
    </Pressable>
  )
}

export function Ranch({ g, scene, cx, cy, disabled, onBag, onBuy, onPen, onFriend }: { onFriend: (id: PersonId, line: string) => void; g: FarmGame; scene: Scene; cx: number; cy: number; disabled: boolean; /** 창고 건물을 눌렀을 때. */ onBag: () => void; onBuy: (slot: number) => void; /** 동물을 눌렀을 때 (도구바에서 고른 도구로). */ onPen: (slot: number) => void }) {
  const frame = backdropFrame(cx, cy)
  const { pens, hay } = g.extras.ranch
  const hungry = pens.filter((p) => p && !p.fed).length
  const trough = at(cx, cy, ...TROUGH)
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={disabled ? 'none' : 'box-none'}>
      <Backdrop island="ranch" scene={scene} cx={cx} cy={cy} />
      <View style={frame} pointerEvents="none">
        <SkyLife rain={g.rain} />
        <IsleFront island="ranch" />
        <Breeze island="ranch" scene={scene} rain={g.rain} />
      </View>
      <IsleBarn cx={cx} cy={cy} x={285} bottom={88} scene={scene} onPress={onBag} />
      <Crowd island="ranch" g={g} cx={cx} cy={cy} onFriend={onFriend} />
      <WorldHost />
      <Pressable onPress={g.feed} hitSlop={8} accessibilityRole="button" accessibilityLabel={`여물통, 건초 ${hay}개`} style={[styles.trough, { left: trough.left - 70, top: trough.top - 26 }]}>
        <View style={[styles.tag, { backgroundColor: hungry ? '#b8902a' : 'rgba(58,32,34,0.85)' }]}>
          <Sprite name="hay" size={16} />
          <T bold numberOfLines={1} style={styles.tagText}>{hungry ? `먹이 주기 (${hungry})` : '배불러요'} · 건초 {hay}</T>
        </View>
      </Pressable>
      {pens.map((pen, i) => {
        const p = at(cx, cy, ...PEN_AT[i])
        if (!pen)
          return (
            <Pressable key={i} onPress={() => onBuy(i)} accessibilityRole="button" accessibilityLabel={`우리 ${i + 1}, 비어 있음`} style={[styles.empty, { left: p.left - 36, top: p.top - 26 }]}>
              <T bold style={styles.tagText}>동물 들이기</T>
            </Pressable>
          )
        return (
          <View key={i} style={{ position: 'absolute', left: p.left, top: p.top }} pointerEvents="box-none">
            <Animal pen={pen} index={i} floats={g.floats.filter((f) => f.idx === PEN_FLOAT + i)} onPress={() => onPen(i)} />
            <View style={[styles.love, { left: -ROAM * PX - 12 }]} pointerEvents="none">
              <T bold numberOfLines={1} style={styles.loveText}>
                {pen.name ? `${pen.name} ` : ''}♥{pen.love}{isGrown(pen) ? '' : ` · 아기 D-${growLeft(pen)}`}
              </T>
            </View>
          </View>
        )
      })}
      {g.extras.event?.kind === 'wolf' && <Wolf cx={cx} cy={cy} onPress={g.chaseWolf} />}
    </View>
  )
}

/** 도축 창: 되돌릴 수 없어서 한 번 더 묻는다. 유니콘 · 그리핀은 마법 동물이라 안 된다. */
export function ButcherModal({ g, slot, onClose }: { g: FarmGame; slot: number; onClose: () => void }) {
  const pen = g.extras.ranch.pens[slot]
  if (!pen) return null
  const a = ANIMALS[pen.animal]
  const m = meatOf(pen.animal)
  return (
    <Modal maxWidth={340} onClose={onClose}>
      <AnimalBody id={pen.animal} baby={!isGrown(pen)} />
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>{penName(pen)} (♥{pen.love})</T>
      {m && !isGrown(pen) ? (
        <T style={styles.note}>아직 아기라 도축할 수 없어요. {growLeft(pen)}일 뒤에 다 자라요.</T>
      ) : m ? (
        <>
          <T style={styles.note}>도축하면 우리가 비고 {MEATS[m].name} {meatYield(pen.love)}개({meatYield(pen.love) * MEATS[m].price}G어치)를 얻어요. 애정이 높을수록 고기가 많이 나와요. 되돌릴 수 없어요.</T>
          <View style={styles.row}>
            <Sprite name={`meat_${m}`} size={28} />
            <T bold style={{ fontSize: 13, color: '#5a4024' }}>{MEATS[m].name} × {meatYield(pen.love)} (하나 {MEATS[m].price}G)</T>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch' }}>
            <View style={{ flex: 1 }}>
              <YellowButton label="도축하기" onPress={() => g.butcher(slot) && onClose()} />
            </View>
            <View style={{ flex: 1 }}>
              <YellowButton label="그만두기" onPress={onClose} />
            </View>
          </View>
        </>
      ) : (
        <T style={styles.note}>{a.name}은(는) 마법 동물이라 도축할 수 없어요.</T>
      )}
    </Modal>
  )
}

/** 이름 짓기. */
export function NameModal({ g, slot, onClose }: { g: FarmGame; slot: number; onClose: () => void }) {
  const pen = g.extras.ranch.pens[slot]
  const [name, setName] = useState(pen?.name ?? '')
  if (!pen) return null
  const done = () => {
    g.namePen(slot, name)
    onClose()
  }
  return (
    <Modal maxWidth={340} onClose={onClose}>
      <AnimalBody id={pen.animal} baby={!isGrown(pen)} />
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>{ANIMALS[pen.animal].name}에게 이름을 지어 주세요</T>
      <TextInput
        value={name}
        onChangeText={(t) => setName(t.slice(0, NAME_MAX))}
        placeholder={`이름 (최대 ${NAME_MAX}글자)`}
        placeholderTextColor="#b8a080"
        maxLength={NAME_MAX}
        autoCorrect={false}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={done}
        accessibilityLabel="동물 이름"
        style={styles.input}
      />
      <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch' }}>
        <View style={{ flex: 1 }}>
          <YellowButton label="정하기" onPress={done} />
        </View>
        <View style={{ flex: 1 }}>
          <YellowButton label="그만두기" onPress={onClose} />
        </View>
      </View>
    </Modal>
  )
}

/** 빈 우리에 들일 동물 고르기. */
export function AnimalModal({ g, onPick, onClose }: { g: FarmGame; onPick: (a: AnimalId) => void; onClose: () => void }) {
  return (
    <Modal maxWidth={640} onClose={onClose}>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>어떤 아기 동물을 들일까요?</T>
      <View style={{ flexDirection: 'row', gap: 6, alignSelf: 'stretch' }}>
        {ANIMAL_IDS.map((id) => {
          const a = ANIMALS[id]
          const locked = g.level < a.level
          return (
            <View key={id} style={[styles.card, locked && { opacity: 0.6 }]}>
              <AnimalBody id={id} baby />
              <T bold style={{ fontSize: 13 }}>아기 {a.name}</T>
              <T style={styles.line}>{GOODS[a.good].name}</T>
              <View style={{ alignSelf: 'stretch', marginTop: 4 }}>
                <YellowButton label={locked ? `Lv.${a.level}` : a.price.gold ? `${a.price.gold}G` : `💎${a.price.diamonds}`} onPress={() => !locked && onPick(id)} />
              </View>
            </View>
          )
        })}
      </View>
      <T style={styles.note}>
        아기는 {GROW_DAYS}일 뒤에 다 자라요. 다 자란 동물에게 하루 한 번 건초를 주면 다음 날 아침 산물을 내놓아요. 쓰다듬으면 애정이 올라(최대 {LOVE_MAX}) 산물이 더 많이(애정 5마다 하나 더), 좋은 등급으로 나와요.
      </T>
      <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch' }}>
        <View style={{ flex: 1 }}>
          <YellowButton label="건초 10개 (30G)" onPress={() => g.buyHay(10)} />
        </View>
        <View style={{ flex: 1 }}>
          <YellowButton label={`밀 1 → 건초 ${HAY_PER_WHEAT}`} onPress={g.wheatToHay} />
        </View>
      </View>
      <T style={styles.line}>
        건초 {g.extras.ranch.hay}개 · 보유 {g.gold}G · 💎{g.diamonds}
      </T>
    </Modal>
  )
}

/** 사건: 목장에서 빠져나와 농장에 온 양. 누르면 돌려보낸다. */
export function LostSheep({ cx, cy, onPress }: { cx: number; cy: number; onPress: () => void }) {
  const t = useLoop(14000, true)
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: snap(interpolate(t.value, [0, 0.5, 1], [-60, 60, -60]) * PX) }] }))
  const face = useAnimatedStyle(() => ({ transform: [{ scaleX: t.value < 0.5 ? 1 : -1 }] }))
  const step = useAnimatedStyle(() => ({ transform: [{ translateX: -(Math.floor(t.value * 70) % 2) * ANIMAL_W }] }))
  return (
    <Animated.View style={[{ position: 'absolute', width: ANIMAL_W, height: ANIMAL_H }, at(cx, cy, 228, 104), move]}>
      <Pressable onPress={onPress} hitSlop={14} accessibilityRole="button" accessibilityLabel="길 잃은 양" style={StyleSheet.absoluteFill}>
        <View style={styles.shadow} />
        <Animated.View style={[{ width: ANIMAL_W, height: ANIMAL_H, overflow: 'hidden' }, face]}>
          <Animated.View style={[{ width: ANIMAL_W * 4, height: ANIMAL_H }, step]}>
            <Image source={animalWalks.sheep} contentFit="fill" style={{ width: '100%', height: '100%' }} />
          </Animated.View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  buoy: { position: 'absolute', width: 3 * PX, height: 3 * PX, borderWidth: 1, borderColor: '#4a2a2c' },
  ripple: { position: 'absolute', width: 12, height: 2, backgroundColor: 'rgba(255,255,255,0.8)' },
  pondTag: { position: 'absolute', width: 140, alignItems: 'center' },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 4, paddingVertical: 1, backgroundColor: 'rgba(58,32,34,0.85)' },
  tagText: { fontSize: 10, color: '#ffffff' },
  trough: { position: 'absolute', width: 140, alignItems: 'center' },
  tally: { position: 'absolute', width: 220, alignItems: 'center' },
  empty: { position: 'absolute', width: 72, alignItems: 'center', paddingVertical: 2, backgroundColor: '#3f7a22' },
  love: { position: 'absolute', top: 2, paddingHorizontal: 3, backgroundColor: 'rgba(255,246,234,0.85)' },
  input: { alignSelf: 'stretch', fontSize: 16, fontFamily: fonts.bold, color: '#5a4024', paddingHorizontal: 12, paddingVertical: 8, borderWidth: 2, borderColor: '#c8a878', backgroundColor: '#fffaf0', textAlign: 'center' },
  loveText: { fontSize: 9, color: '#d04870' },
  bubble: { position: 'absolute', left: ANIMAL_W / 2 - 13, top: -26, padding: 2, backgroundColor: '#fff9e9', borderWidth: 2, borderColor: '#4a2a2c' },
  shadow: { position: 'absolute', left: 4 * PX, right: 4 * PX, bottom: -PX, height: 2 * PX, backgroundColor: 'rgba(74,42,44,0.25)' },
  card: { flex: 1, alignItems: 'center', gap: 2, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff3d6', padding: 8 },
  line: { fontSize: 11, color: colors.muted, textAlign: 'center' },
  note: { fontSize: 12, lineHeight: 18, color: '#6b5a3e', textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 6, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff3d6', alignSelf: 'stretch', justifyContent: 'center' },
})
