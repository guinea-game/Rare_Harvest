import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { Image } from 'expo-image'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated'
import { fruitDrops, orchardScenes, treeArt, treeSceneOf, treeSpots, treeStumps, type Scene } from '../assets'
import { GRADES, type Grade, type SpriteName } from '../game/data'
import { FRUITS, FRUIT_AT, FRUIT_COUNT, FRUIT_IDS, ORCHARD_LEVEL, ORCHARD_PRICE, PRUNE_FRUITS, SEASON_FRUITS, TREE_DAYS, TREE_PRICE, canPrune, fruitTotal, isRipe, type FruitId, type Tree } from '../game/orchard'
import { TREE_FLOAT, type FarmGame, type Float } from '../game/useFarmGame'
import { PX, colors, snap } from '../theme'
import { Butterflies, SkyLife } from './Ambience'
import Backdrop, { backdropFrame } from './Backdrop'
import Dim from './Dim'
import { IsleBarn, Walker } from './Farmyard'
import { ROUTES } from './routes'
import { YellowButton } from './panels/Panels'
import { Effect } from './PixelStrip'
import { FloatText } from './PlotTile'
import PopIn from './PopIn'
import Sprite from './Sprite'
import T from './T'
import Trim from './Trim'

/** 나무 그림 46×50px. 밑동이 (23, 47) 에 있다. */
const TREE_W = 46 * PX
const TREE_H = 50 * PX
const FOOT = 47 * PX
const SPOT_W = 34 * PX
const SPOT_H = 14 * PX
/** 열매 한 알 그림 10×10px. */
const FRUIT = 10 * PX

/** 나무 밑동 자리 (섬 한가운데 기준). 4칸씩 세 줄, 뒷줄부터. */
const TREE_AT = [-34, 31, 96].flatMap((y) => [-201, -67, 67, 201].map((x) => [x, y]))

/** 과수원 도구: 과일 따기 장대, 가지치기 가위, 또는 빈자리 · 밑동에 바로 심을 묘목. */
export type OrchardTool = 'picker' | 'shears' | FruitId

/** 따는 순간 나무에서 떨어져 한 번 튀는 열매. i 에 따라 떨어지는 자리가 달라진다. */
function Drop({ fruit, i }: { fruit: FruitId; i: number }) {
  const reduce = useReducedMotion()
  const t = useSharedValue(0)
  useEffect(() => {
    if (!reduce) t.value = withTiming(1, { duration: 620, easing: Easing.linear })
  }, [t, i, reduce])
  const x = -33 + ((i * 37) % 66)
  const from = 26 + ((i * 23) % 30)
  const a = useAnimatedStyle(() => {
    const u = t.value
    const fall = Math.min(1, u / 0.5)
    const hop = u > 0.5 ? Math.sin(((u - 0.5) / 0.5) * Math.PI) * 10 : 0
    return { opacity: u > 0 && u < 1 ? 1 : 0, transform: [{ translateX: snap(x * (1 + 0.15 * u)) }, { translateY: snap(from + (FOOT - FRUIT - from) * fall * fall - hop) }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', left: TREE_W / 2 - FRUIT / 2, top: 0 }, a]}>
      <Image source={fruitDrops[fruit]} contentFit="fill" style={{ width: FRUIT, height: FRUIT }} />
    </Animated.View>
  )
}

/** 계단 모양으로 쌓은 둥근 그림자. half: 가로 반지름. */
function Shade({ half }: { half: number }) {
  return [0, 1, 2].map((i) => (
    <View key={i} style={{ position: 'absolute', left: TREE_W / 2 - half + i * 4, width: half * 2 - i * 8, top: FOOT - 4 + (i === 2 ? 4 : i === 1 ? -2 : 0), height: i === 1 ? 2 : i === 2 ? 2 : 4, backgroundColor: 'rgba(40,50,30,0.28)' }} />
  ))
}

/** 나무에 달린 열매. 열매마다 등급이 달라서, 일반보다 좋은 열매는 등급 색 테두리를 두른다. 딴 열매(앞의 picked 개)는 그리지 않는다. */
function Fruits({ fruit, grades, picked }: { fruit: FruitId; grades: Grade[]; picked: number }) {
  return grades.map((gr, i) => {
    if (i < picked) return null
    const [x, y] = FRUIT_AT[fruit][i % FRUIT_AT[fruit].length]
    const glow = gr ? GRADES[gr].color : null
    return (
      <View key={i} style={{ position: 'absolute', left: x * PX, top: y * PX, width: FRUIT, height: FRUIT }}>
        {glow && (
          <>
            <View style={[styles.glow, { left: 0, top: 2 * PX, width: 10 * PX, height: 7 * PX, backgroundColor: glow }]} />
            <View style={[styles.glow, { left: 2 * PX, top: 0, width: 6 * PX, height: 10 * PX, backgroundColor: glow }]} />
          </>
        )}
        <Image source={fruitDrops[fruit]} contentFit="fill" style={StyleSheet.absoluteFill} />
      </View>
    )
  })
}

/** 마지막 열매를 따면 나무가 옆으로 쓰러지며 사라지고 밑동만 남는다. */
function Fall({ fruit, time }: { fruit: FruitId; time: ReturnType<typeof treeSceneOf> }) {
  const reduce = useReducedMotion()
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withTiming(1, { duration: reduce ? 1 : 750, easing: Easing.in(Easing.quad) })
  }, [t, reduce])
  const a = useAnimatedStyle(() => ({
    opacity: t.value < 0.7 ? 1 : 1 - (t.value - 0.7) / 0.3,
    transform: [{ rotate: `${Math.round(t.value * 8) * 10}deg` }],
  }))
  return <Animated.Image source={treeArt[fruit][time]} style={[StyleSheet.absoluteFill, { transformOrigin: ['50%', FOOT, 0] }, a]} />
}

/** 자라는 단계 그림: 하루에 한 단계, 마지막 날엔 다 자란 나무. */
const GROW = ['grow0', 'grow1', 'grow2', 'grow3', 'grow4'] as const
const stageOf = (t: Tree) => (t.age >= TREE_DAYS - 1 ? t.fruit : GROW[Math.min(4, t.age)])
const SHADE = [6, 8, 10, 14, 18]

/**
 * 누르는 곳: 그 단계 그림이 실제로 차지하는 곳 [왼, 위, 오른] (그림 px) + 밑동 아래 이름표까지.
 * 칸 전체(46×50)를 누르게 하면 작은 묘목 · 밑동은 위쪽 빈 하늘까지 눌리고, 이름표는 안 눌렸다.
 */
const HIT_BOTTOM = 56
const HIT: Record<string, [number, number, number]> = { grow0: [11, 35, 35], grow1: [11, 28, 35], grow2: [11, 24, 35], grow3: [10, 18, 36], grow4: [7, 11, 39], tree: [2, 2, 44], spot: [6, 30, 40] }
const hitBox = ([l, t, r]: [number, number, number]) => ({ position: 'absolute', left: l * PX, top: t * PX, width: (r - l) * PX, height: (HIT_BOTTOM - t) * PX }) as const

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
  // 방금 밑동이 됐으면 쓰러지는 나무를 잠깐 겹쳐 그린다.
  const [falling, setFalling] = useState<FruitId | null>(null)
  const was = useRef(tree)
  useEffect(() => {
    const before = was.current
    was.current = tree
    if (tree?.stump && before && !before.stump) {
      setFalling(before.fruit)
      const id = setTimeout(() => setFalling(null), 800)
      return () => clearTimeout(id)
    }
  }, [tree])
  const [down, setDown] = useState(false)
  const time = treeSceneOf(season)
  const press = (box: [number, number, number], label: string) => (
    <Pressable onPress={onPress} onPressIn={() => setDown(true)} onPressOut={() => setDown(false)} accessibilityRole="button" accessibilityLabel={label} style={hitBox(box)} />
  )
  if (!tree || tree.stump)
    return (
      <View style={styles.outer} pointerEvents="box-none">
        <View style={styles.slot} pointerEvents="none">
          <Image source={treeSpots[time === 'winter' ? 'winter' : 'soil']} contentFit="fill" style={styles.spot} />
          {tree && <Image source={treeStumps[time === 'winter' ? 'winter' : 'plain']} contentFit="fill" style={StyleSheet.absoluteFill} />}
          {falling && <Fall fruit={falling} time={time} />}
          <View style={styles.plantTag}>
            <T bold style={{ fontSize: 10, color: '#ffffff' }}>{tree ? '다시 심기' : '묘목 심기'}</T>
          </View>
          {floats.map((f) => f.fx && <Drop key={f.id} fruit={tree?.fruit ?? 'apple'} i={f.id} />)}
          {floats.map((f) => (
            <FloatText key={f.id} f={f} />
          ))}
        </View>
        {press(HIT.spot, `나무 자리 ${index + 1}, ${tree ? '밑동' : '비어 있음'}`)}
      </View>
    )
  const ripe = isRipe(tree)
  const stage = stageOf(tree)
  const name = FRUITS[tree.fruit].tree
  const left = TREE_DAYS - tree.age
  // 옛 세이브에서 이미 익어 있던 나무는 딸 때 등급이 정해지므로, 그 전엔 일반 열매로 보인다.
  const grades = tree.grades ?? Array<Grade>(fruitTotal(tree, season)).fill(0)
  const count = grades.length - (tree.picked ?? 0)
  return (
    <View style={styles.outer} pointerEvents="box-none">
      <View style={[styles.slot, down && { transform: [{ translateY: -PX }] }]} pointerEvents="none">
        <Shade half={stage in FRUITS ? 22 : SHADE[Math.min(4, tree.age)]} />
        <Animated.View style={[StyleSheet.absoluteFill, sway]}>
          <Image source={treeArt[stage][time]} contentFit="fill" style={StyleSheet.absoluteFill} />
          {ripe && <Fruits fruit={tree.fruit} grades={grades} picked={tree.picked ?? 0} />}
        </Animated.View>
        {ripe ? (
          <View style={[styles.wait, styles.count]}>
            <T bold style={{ fontSize: 10, color: '#ffffff' }}>{count}개</T>
          </View>
        ) : (
          <View style={styles.wait}>
            <T bold style={{ fontSize: 10, color: '#fff0c8' }}>{FRUITS[tree.fruit].name}</T>
            <T bold style={{ fontSize: 10, color: '#ffffff' }}>{left}일</T>
            {tree.pruned && <T bold style={{ fontSize: 10, color: '#b8e070' }}>다듬음</T>}
          </View>
        )}
        {canPrune(tree) && <Sprite name="shears" size={24} style={styles.pruneHint} />}
        {floats.map((f) => f.fx && <Drop key={f.id} fruit={tree.fruit} i={f.id} />)}
        {floats.map((f) => f.fx && <Effect key={`fx${f.id}`} name={f.fx} x={TREE_W / 2} y={FOOT} />)}
        {floats.map((f) => (
          <FloatText key={f.id} f={f} />
        ))}
      </View>
      {press(HIT[stage in FRUITS ? 'tree' : stage], `${name} ${index + 1}, ${ripe ? `열매 ${count}개` : `${left}일 남음${tree.pruned ? ', 가지치기함' : canPrune(tree) ? ', 가지치기 가능' : ''}`}`)}
    </View>
  )
}

/**
 * 과일 따기 장대로 누르면 한 알 딴다. 가위로 누르면 가지치기.
 * 빈자리와 밑동은 묘목 도구면 바로 심고, 아니면 고르는 창을 연다.
 */
export function Orchard({ g, scene, cx, cy, disabled, tool, onPlant, onBag }: { g: FarmGame; scene: Scene; cx: number; cy: number; disabled: boolean; /** 창고 건물을 눌렀을 때. */ onBag: () => void; tool: OrchardTool; onPlant: (slot: number) => void }) {
  const press = (i: number) => {
    const tree = g.extras.orchard.trees[i]
    if (!tree || tree.stump) return tool === 'picker' || tool === 'shears' ? onPlant(i) : g.plantTree(i, tool)
    if (tool === 'picker') return g.pickTree(i)
    if (tool === 'shears') return g.pruneTree(i)
    g.flash('빈자리나 밑동에만 묘목을 심을 수 있어요.')
  }
  const frame = backdropFrame(cx, cy)
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={disabled ? 'none' : 'box-none'}>
      <Backdrop island="orchard" scene={scene} cx={cx} cy={cy} open={{ left: g.extras.ranch.open }} />
      <View style={frame} pointerEvents="none">
        <SkyLife rain={g.rain} />
        <Image source={orchardScenes[scene].front} contentFit="fill" style={StyleSheet.absoluteFill} />
        {!g.rain && scene !== 'winter' && <Butterflies />}
      </View>
      <IsleBarn cx={cx} cy={cy} x={202} bottom={80} scene={scene} onPress={onBag} />
      <Walker cx={cx} cy={cy} route={ROUTES.orchard} skin={g.extras.skin} />
      {g.extras.orchard.trees.map((tree, i) => (
        <View key={i} style={{ position: 'absolute', left: cx + TREE_AT[i][0] - TREE_W / 2, top: cy + TREE_AT[i][1] - FOOT }} pointerEvents="box-none">
          <TreeSlot tree={tree} index={i} season={g.season} floats={g.floats.filter((f) => f.idx === TREE_FLOAT + i)} onPress={() => press(i)} />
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
const ORCHARD_BRIDGE: Bridge = { sprite: 'orchard', name: '과수원섬', note: '나무는 물을 주지 않아도 자라요. 열매를 다 따면 밑동만 남으니 새 묘목을 심어 주세요.', need: ORCHARD_LEVEL, price: ORCHARD_PRICE }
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
export function PlantModal({ gold, season, price = TREE_PRICE, onPlant, onClose }: { gold: number; season: string; price?: number; onPlant: (f: FruitId) => void; onClose: () => void }) {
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
              <YellowButton label={`${price}G`} onPress={() => onPlant(id)} />
            </View>
          </View>
        ))}
      </View>
      <T style={styles.note}>
        {TREE_DAYS}일 자라면 열매가 {FRUIT_COUNT}개 열려요 (제철 +{SEASON_FRUITS}, 가지치기 +{PRUNE_FRUITS}). 다 따면 밑동만 남아요. · 보유 {gold}G
      </T>
    </Modal>
  )
}

const styles = StyleSheet.create({
  outer: { width: TREE_W, height: HIT_BOTTOM * PX },
  slot: { width: TREE_W, height: TREE_H, alignItems: 'center' },
  spot: { position: 'absolute', left: (TREE_W - SPOT_W) / 2, top: FOOT - SPOT_H + 4, width: SPOT_W, height: SPOT_H },
  plantTag: { position: 'absolute', top: FOOT - SPOT_H + 6, paddingHorizontal: 5, paddingVertical: 1, backgroundColor: '#3f7a22' },
  count: { backgroundColor: 'rgba(63,122,34,0.9)' },
  glow: { position: 'absolute', opacity: 0.75 },
  pruneHint: { position: 'absolute', right: -6, top: FOOT - 30 },
  wait: { position: 'absolute', top: FOOT + 2, flexDirection: 'row', gap: 4, paddingHorizontal: 4, paddingVertical: 1, backgroundColor: 'rgba(58,32,34,0.85)' },
  backdrop: { backgroundColor: 'rgba(11,15,31,0.7)', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 50 },
  modal: { maxHeight: '100%', padding: 4, backgroundColor: '#fff9e9' },
  modalScroll: { flexGrow: 0, flexShrink: 1 },
  modalBody: { alignItems: 'center', gap: 10, padding: 14 },
  card: { flex: 1, alignItems: 'center', gap: 2, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff3d6', padding: 8 },
  line: { fontSize: 11, color: colors.muted },
  note: { fontSize: 12, lineHeight: 18, color: '#6b5a3e', textAlign: 'center' },
})
