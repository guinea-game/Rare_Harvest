import { useEffect, type ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { Image } from 'expo-image'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated'
import { fruitDrops, fruitsOn, orchardScenes, treeArt, treeSceneOf, treeSpots, type Scene } from '../assets'
import { FRUITS, FRUIT_DAYS, FRUIT_IDS, ORCHARD_LEVEL, ORCHARD_PRICE, TREE_DAYS, TREE_PRICE, isRipe, type FruitId, type Tree } from '../game/orchard'
import type { SpriteName } from '../game/data'
import { TREE_FLOAT, type FarmGame, type Float } from '../game/useFarmGame'
import { PX, colors, snap } from '../theme'
import { Butterflies, SkyLife } from './Ambience'
import Backdrop, { backdropFrame } from './Backdrop'
import Dim from './Dim'
import { Walker } from './Farmyard'
import { YellowButton } from './panels/Panels'
import { Effect } from './PixelStrip'
import { FloatText } from './PlotTile'
import PopIn from './PopIn'
import Sprite from './Sprite'
import T from './T'
import Trim from './Trim'

/** 나무 그림 60×64px. 밑동이 (30, 61) 에 있다. */
const TREE_W = 60 * PX
const TREE_H = 64 * PX
const FOOT = 61 * PX
const SPOT_W = 44 * PX
const SPOT_H = 18 * PX

/** 나무 밑동 자리 (섬 한가운데 기준). 뒷줄 셋, 앞줄 셋. */
const TREE_AT = [
  [-180, 4],
  [0, 4],
  [180, 4],
  [-180, 120],
  [0, 120],
  [180, 120],
]

/** 따는 순간 나무에서 떨어져 한 번 튀는 열매. */
function Drop({ fruit, i }: { fruit: FruitId; i: number }) {
  const reduce = useReducedMotion()
  const t = useSharedValue(0)
  useEffect(() => {
    if (!reduce) t.value = withDelay(i * 45, withTiming(1, { duration: 620, easing: Easing.linear }))
  }, [t, i, reduce])
  const x = -44 + ((i * 37) % 88)
  const from = 34 + ((i * 23) % 40)
  const a = useAnimatedStyle(() => {
    const u = t.value
    const fall = Math.min(1, u / 0.5)
    const hop = u > 0.5 ? Math.sin(((u - 0.5) / 0.5) * Math.PI) * 10 : 0
    return { opacity: u > 0 && u < 1 ? 1 : 0, transform: [{ translateX: snap(x * (1 + 0.15 * u)) }, { translateY: snap(from + (FOOT - 16 - from) * fall * fall - hop) }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', left: TREE_W / 2 - 8, top: 0 }, a]}>
      <Image source={fruitDrops[fruit]} contentFit="fill" style={{ width: 16, height: 16 }} />
    </Animated.View>
  )
}

/** 계단 모양으로 쌓은 둥근 그림자. half: 가로 반지름. */
function Shade({ half }: { half: number }) {
  return [0, 1, 2].map((i) => (
    <View key={i} style={{ position: 'absolute', left: TREE_W / 2 - half + i * 4, width: half * 2 - i * 8, top: FOOT - 4 + (i === 2 ? 4 : i === 1 ? -2 : 0), height: i === 1 ? 2 : i === 2 ? 2 : 4, backgroundColor: 'rgba(40,50,30,0.28)' }} />
  ))
}

function TreeSlot({ tree, index, season, floats, onPress }: { tree: Tree | null; index: number; season: string; floats: Float[]; onPress: () => void }) {
  const reduce = useReducedMotion()
  const shake = useSharedValue(0)
  const picked = floats.length
  useEffect(() => {
    if (picked && !reduce) shake.value = withSequence(withTiming(1, { duration: 0 }), withTiming(0, { duration: 420, easing: Easing.linear }))
  }, [picked, reduce, shake])
  const sway = useAnimatedStyle(() => {
    const step = Math.floor(shake.value * 8)
    return { transform: [{ translateX: step ? (step % 2 ? PX : -PX) : 0 }] }
  })
  const time = treeSceneOf(season)
  if (!tree)
    return (
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`나무 자리 ${index + 1}, 비어 있음`} style={styles.slot}>
        <Image source={treeSpots[time === 'winter' ? 'winter' : 'soil']} contentFit="fill" style={styles.spot} />
        <View style={styles.plantTag}>
          <T bold style={{ fontSize: 10, color: '#ffffff' }}>묘목 심기</T>
        </View>
      </Pressable>
    )
  const grown = tree.age >= TREE_DAYS
  const ripe = isRipe(tree)
  const kind = grown ? tree.fruit : tree.age < TREE_DAYS / 2 ? 'sapling' : 'young'
  const name = FRUITS[tree.fruit].tree
  const left = grown ? FRUIT_DAYS - tree.rest : TREE_DAYS - tree.age
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name} ${index + 1}, ${ripe ? '열매 따기' : `${left}일 남음`}`}
      style={({ pressed }) => [styles.slot, pressed && { transform: [{ translateY: -PX }] }]}
    >
      <Shade half={grown ? 30 : kind === 'young' ? 18 : 10} />
      <Animated.View style={[StyleSheet.absoluteFill, sway]}>
        <Image source={treeArt[kind][time]} contentFit="fill" style={StyleSheet.absoluteFill} />
        {ripe && <Image source={fruitsOn[tree.fruit]} contentFit="fill" style={StyleSheet.absoluteFill} />}
      </Animated.View>
      {!ripe && (
        <View style={styles.wait}>
          {!grown && <T bold style={{ fontSize: 10, color: '#fff0c8' }}>{FRUITS[tree.fruit].name}</T>}
          <T bold style={{ fontSize: 10, color: '#ffffff' }}>{left}일</T>
        </View>
      )}
      {floats.map((f) => Array.from({ length: 8 }, (_, i) => <Drop key={`${f.id}-${i}`} fruit={tree.fruit} i={i} />))}
      {floats.map((f) => f.fx && <Effect key={`fx${f.id}`} name={f.fx} x={TREE_W / 2} y={FOOT} />)}
      {floats.map((f) => (
        <FloatText key={f.id} f={f} />
      ))}
    </Pressable>
  )
}

export function Orchard({ g, scene, cx, cy, disabled, onPlant }: { g: FarmGame; scene: Scene; cx: number; cy: number; disabled: boolean; onPlant: (slot: number) => void }) {
  const frame = backdropFrame(cx, cy)
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={disabled ? 'none' : 'box-none'}>
      <Backdrop island="orchard" scene={scene} cx={cx} cy={cy} open={{ left: g.extras.ranch.open }} />
      <View style={frame} pointerEvents="none">
        <SkyLife rain={g.rain} />
        <Image source={orchardScenes[scene].front} contentFit="fill" style={StyleSheet.absoluteFill} />
        {!g.rain && scene !== 'winter' && <Butterflies />}
      </View>
      <Walker cx={cx} pathY={cy - 45 * PX} skin={g.extras.skin} />
      {g.extras.orchard.trees.map((tree, i) => (
        <View key={i} style={{ position: 'absolute', left: cx + TREE_AT[i][0] - TREE_W / 2, top: cy + TREE_AT[i][1] - FOOT }} pointerEvents="box-none">
          <TreeSlot tree={tree} index={i} season={g.season} floats={g.floats.filter((f) => f.idx === TREE_FLOAT + i)} onPress={() => (tree ? g.pickTree(i) : onPlant(i))} />
        </View>
      ))}
    </View>
  )
}

export function Modal({ maxWidth, onClose, children }: { maxWidth: number; onClose: () => void; children: ReactNode }) {
  return (
    <Dim style={styles.backdrop} onClose={onClose}>
      <PopIn style={{ width: '100%', maxWidth, maxHeight: '100%' }}>
        <View accessibilityViewIsModal style={{ maxHeight: '100%' }}>
          <Trim corner={2} lip={4} style={styles.modal}>
            {/* 작은 화면이나 카드가 많을 때만 스크롤된다. */}
            <ScrollView alwaysBounceVertical={false} showsVerticalScrollIndicator={false} style={styles.modalScroll} contentContainerStyle={styles.modalBody}>
              {children}
            </ScrollView>
          </Trim>
        </View>
      </PopIn>
    </Dim>
  )
}

/** 다리 놓기: 레벨과 골드가 모자라면 무엇이 더 필요한지 보여 준다. */
export type Bridge = { sprite: SpriteName; name: string; note: string; need: number; price: number }
const ORCHARD_BRIDGE: Bridge = { sprite: 'orchard', name: '과수원섬', note: '나무는 물을 주지 않아도 자라고, 한 번 심으면 계속 열매를 맺어요.', need: ORCHARD_LEVEL, price: ORCHARD_PRICE }
export function BridgeModal({ level, gold, onConfirm, onClose, to = ORCHARD_BRIDGE }: { level: number; gold: number; onConfirm: () => void; onClose: () => void; to?: Bridge }) {
  const { sprite, name, note, need, price } = to
  const high = level >= need
  const rich = gold >= price
  return (
    <Modal maxWidth={340} onClose={onClose}>
      <Sprite name={sprite} size={96} />
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>{name}으로 다리를 놓을까요?</T>
      <T style={styles.note}>{note}</T>
      <T bold style={{ fontSize: 12, color: high && rich ? '#4f8a2a' : '#b0452f' }}>
        Lv.{need} (지금 Lv.{level}) · {price}G (보유 {gold}G)
      </T>
      <View style={{ alignSelf: 'stretch' }}>
        <YellowButton label={!high ? `Lv.${need}부터 갈 수 있어요` : rich ? `${price}G로 다리 놓기` : '골드가 부족해요'} onPress={high && rich ? onConfirm : onClose} />
      </View>
    </Modal>
  )
}

/** 빈자리에 심을 묘목 고르기. */
export function PlantModal({ gold, season, onPlant, onClose }: { gold: number; season: string; onPlant: (f: FruitId) => void; onClose: () => void }) {
  return (
    <Modal maxWidth={560} onClose={onClose}>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>어떤 나무를 심을까요?</T>
      <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch' }}>
        {FRUIT_IDS.map((id) => (
          <View key={id} style={styles.card}>
            <Sprite name={id} />
            <T bold style={{ fontSize: 13 }}>{FRUITS[id].tree}</T>
            <T style={styles.line}>개당 {FRUITS[id].price}G</T>
            <T style={[styles.line, FRUITS[id].season === season && { color: '#4f8a2a' }]}>제철 {FRUITS[id].season}</T>
            <View style={{ alignSelf: 'stretch', marginTop: 4 }}>
              <YellowButton label={`${TREE_PRICE}G`} onPress={() => onPlant(id)} />
            </View>
          </View>
        ))}
      </View>
      <T style={styles.note}>
        {TREE_DAYS}일 자란 뒤 {FRUIT_DAYS}일마다 열매가 열리고, 제철에는 두 배로 열려요. · 보유 {gold}G
      </T>
    </Modal>
  )
}

const styles = StyleSheet.create({
  slot: { width: TREE_W, height: TREE_H, alignItems: 'center' },
  spot: { position: 'absolute', left: (TREE_W - SPOT_W) / 2, top: FOOT - SPOT_H + 4, width: SPOT_W, height: SPOT_H },
  plantTag: { position: 'absolute', top: FOOT - SPOT_H + 14, paddingHorizontal: 5, paddingVertical: 1, backgroundColor: '#3f7a22' },
  wait: { position: 'absolute', top: FOOT + 2, flexDirection: 'row', gap: 4, paddingHorizontal: 4, paddingVertical: 1, backgroundColor: 'rgba(58,32,34,0.85)' },
  backdrop: { backgroundColor: 'rgba(11,15,31,0.7)', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 50 },
  modal: { maxHeight: '100%', padding: 4, backgroundColor: '#fff9e9' },
  modalScroll: { flexGrow: 0, flexShrink: 1 },
  modalBody: { alignItems: 'center', gap: 10, padding: 14 },
  card: { flex: 1, alignItems: 'center', gap: 2, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff3d6', padding: 8 },
  line: { fontSize: 11, color: colors.muted },
  note: { fontSize: 12, lineHeight: 18, color: '#6b5a3e', textAlign: 'center' },
})
