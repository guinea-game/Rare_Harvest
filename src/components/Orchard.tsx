import { Breeze, Sway } from './Breeze'
import { WorldHost } from './Above'
import { sfx } from '../sfx'
import { Crowd } from './IsleFolk'
import type { PersonId } from '../game/friends'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, View, type GestureResponderEvent } from 'react-native'
import { Image } from 'expo-image'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated'
import { fruitDrops, treeArt, treeSceneOf, treeSpots, treeStumps, type Scene } from '../assets'
import { IsleFront } from './IsleLook'
import { GRADES, type Grade, type SpriteName } from '../game/data'
import { FRUITS, FRUIT_AT, ORCHARD_LEVEL, ORCHARD_PRICE, TREE_DAYS, canPrune, needsDig, fruitTotal, isRipe, treeExpansion, type FruitId, type Tree } from '../game/orchard'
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
import { PINK_UI, useUiPink } from './PinkLife'
import Trim from './Trim'

/** 나무 그림 46×50px. 밑동이 (23, 47) 에 있다. */
const TREE_W = 46 * PX
const TREE_H = 50 * PX
const FOOT = 47 * PX
const SPOT_W = 26 * PX
const SPOT_H = 10 * PX
/** 열매 한 알 그림 12×12px (미니 나무의 큰 열매). */
const FRUIT = 12 * PX

/** 나무 자리 격자 (섬 한가운데 기준): 6칸씩 세 줄, 뒷줄부터. */
const GRID = [-40, 33, 106].flatMap((y) => [-200, -120, -40, 40, 120, 200].map((x) => [x, y] as const))
/**
 * 자리가 열리는 순서 (격자 번호): 가운데 줄 가운데 넷 → 가운데 줄 양끝 → 뒷줄 → 앞줄 (앞줄은 왼쪽부터).
 * trees[i] 는 i 번째로 열린 자리에 선다 (옛 세이브의 12그루는 가운데 줄과 뒷줄을 채운다).
 */
const OPEN_ORDER = [7, 8, 9, 10, 6, 11, 1, 2, 3, 4, 0, 5, 12, 13, 14, 15, 16, 17]
const slotAt = (i: number) => GRID[OPEN_ORDER[i]]

/** 과수원 도구: 과일 따기 장대, 가지치기 가위, 또는 빈자리 · 밑동에 바로 심을 묘목. */
export type OrchardTool = 'picker' | 'shears' | 'shovel' | FruitId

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
  // 미니 나무에는 큰 열매가 세 알까지 보인다: 다음에 딸 열매부터 세 알 (남은 수는 이름표에).
  return grades.slice(picked, picked + FRUIT_AT.length).map((gr, k) => {
    const i = picked + k
    const [x, y] = FRUIT_AT[k]
    const glow = gr ? GRADES[gr].color : null
    return (
      <View key={i} style={{ position: 'absolute', left: x * PX, top: y * PX, width: FRUIT, height: FRUIT }}>
        {glow && (
          <>
            <View style={[styles.glow, { left: 0, top: 2 * PX, width: 12 * PX, height: 8 * PX, backgroundColor: glow }]} />
            <View style={[styles.glow, { left: 2 * PX, top: 0, width: 8 * PX, height: 12 * PX, backgroundColor: glow }]} />
          </>
        )}
        <Image source={fruitDrops[fruit]} contentFit="fill" style={StyleSheet.absoluteFill} />
      </View>
    )
  })
}

/** 마지막 열매를 따면 나무가 스스스 기울다가 쿵 쓰러지며 사라지고 밑동만 남는다 (크기는 서 있던 나무 그대로). */
const FALL_MS = 1300
function Fall({ fruit, time }: { fruit: FruitId; time: ReturnType<typeof treeSceneOf> }) {
  const reduce = useReducedMotion()
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withTiming(1, { duration: reduce ? 1 : FALL_MS, easing: Easing.linear })
  }, [t, reduce])
  const a = useAnimatedStyle(() => {
    const u = t.value
    let deg = 90
    if (u < 0.42) {
      // 스스스: 삐걱이며 조금씩 기운다
      const s = u / 0.42
      deg = s * 10 + (Math.floor(s * 7) % 2 ? 2 : 0)
    } else if (u < 0.72) {
      // 버티던 게 넘어가며 빨라진다
      const s = (u - 0.42) / 0.3
      deg = 10 + 80 * s * s
    } else if (u < 0.8) {
      // 쿵: 땅에 닿고 살짝 튄다
      deg = 90 - 7 * Math.sin(((u - 0.72) / 0.08) * Math.PI)
    }
    const step = Math.round(deg / 3) * 3
    return {
      opacity: u < 0.86 ? 1 : 1 - (u - 0.86) / 0.14,
      transform: [{ rotate: `${step}deg` }],
    }
  })
  return <Animated.Image source={treeArt[fruit][time]} resizeMode="stretch" style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', transformOrigin: ['50%', FOOT, 0] }, a]} />
}

/** 자라는 단계 그림: 하루에 한 단계, 마지막 날엔 다 자란 나무. */
const GROW = ['grow0', 'grow1', 'grow2', 'grow3', 'grow4'] as const
const stageOf = (t: Tree) => (t.age >= TREE_DAYS - 1 ? t.fruit : GROW[Math.min(4, t.age)])
/**
 * 그릴 그림: 작물처럼 모습만 봐도 상태가 보이게. 가지치기할 때가 되면 잔가지가 삐죽 웃자란 모습(shaggy),
 * 가지치기한 나무는 둥글게 다듬은 모습(neat). 묘목 grow2 와 다 자란 나무에만 두 모습이 있다.
 */
const artOf = (t: Tree): keyof typeof treeArt => {
  const stage = stageOf(t)
  if (stage !== 'grow2' && !(stage in FRUITS)) return stage
  if (canPrune(t)) return `${stage as 'grow2' | FruitId}_shaggy`
  if (t.pruned) return `${stage as 'grow2' | FruitId}_neat`
  return stage
}
const SHADE = [5, 6, 8, 10, 13]

/**
 * 누르는 곳: 그 단계 그림이 실제로 차지하는 곳 [왼, 위, 오른] (그림 px) + 밑동 아래 이름표까지.
 * 칸 전체(46×50)를 누르게 하면 작은 묘목 · 밑동은 위쪽 빈 하늘까지 눌리고, 이름표는 안 눌렸다.
 */
const HIT_BOTTOM = 58
// 미니 나무 그림의 실제 크기에 맞춘 값 (묘목은 손가락이 닿게 양옆을 조금 넓힌다).
const HIT: Record<string, [number, number, number]> = { grow0: [14, 34, 32], grow1: [14, 31, 32], grow2: [13, 25, 33], grow3: [11, 20, 35], grow4: [9, 13, 37], tree: [6, 7, 40], spot: [9, 36, 37] }
/** 나무 자리 상태에 맞는 누르는 곳. */
const hitOf = (t: Tree | null) => (!t || t.stump ? HIT.spot : HIT[stageOf(t) in FRUITS ? 'tree' : stageOf(t)])
/** 드래그 과수원: 나무 · 빈자리마다 누르는 상자 (화면 좌표). 섬 끌기가 이 안에서 시작한 손길은 놓아준다. */
export const orchardBlocks = (trees: (Tree | null)[], cx: number, cy: number): [number, number, number, number][] =>
  trees.map((t, i) => {
    const [x, y] = slotAt(i)
    const [l, top, r] = hitOf(t)
    const x0 = cx + x - TREE_W / 2
    const y0 = cy + y - FOOT
    return [x0 + l * PX, y0 + top * PX, x0 + r * PX, y0 + HIT_BOTTOM * PX]
  })
const hitBox = ([l, t, r]: [number, number, number]) => ({ position: 'absolute', left: l * PX, top: t * PX, width: (r - l) * PX, height: (HIT_BOTTOM - t) * PX }) as const

function TreeSlot({ tree, grass, index, season, floats, onPress }: { tree: Tree | null; /** 아직 일구지 않은 풀밭. */ grass?: boolean; index: number; season: string; floats: Float[]; onPress: () => void }) {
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
      const id = setTimeout(() => setFalling(null), FALL_MS + 100)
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
          <Image source={treeSpots[grass ? (time === 'winter' ? 'grassWinter' : 'grass') : time === 'winter' ? 'winter' : 'soil']} contentFit="fill" style={styles.spot} />
          {tree && <Image source={treeStumps[time === 'winter' ? 'winter' : 'plain']} contentFit="fill" style={StyleSheet.absoluteFill} />}
          {falling && <Fall fruit={falling} time={time} />}
          <View style={[styles.plantTag, (grass || tree) && { backgroundColor: '#8a5a32' }]}>
            <T bold style={{ fontSize: 10, color: '#ffffff' }}>{grass ? '삽으로 일구기' : tree ? '밑동 파내기' : '묘목 심기'}</T>
          </View>
          {floats.map((f) => f.fx && <Drop key={f.id} fruit={tree?.fruit ?? 'apple'} i={f.id} />)}
          {floats.map((f) => (
            <FloatText key={f.id} f={f} />
          ))}
        </View>
        {press(HIT.spot, `나무 자리 ${index + 1}, ${grass ? '풀밭' : tree ? '밑동' : '비어 있음'}`)}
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
        {/* 묘목은 흙 자리 한가운데에 심긴다 (빈자리와 같은 자리에 흙이 그대로 남는다). */}
        <Image source={treeSpots[time === 'winter' ? 'winter' : 'soil']} contentFit="fill" style={styles.spot} />
        <Shade half={stage in FRUITS ? 15 : SHADE[Math.min(4, tree.age)]} />
        <Animated.View style={[StyleSheet.absoluteFill, sway]}>
          {/* 나무 끝(위 60%)이 바람에 한 칸씩 눕는다. 열매도 가지와 함께. */}
          <Sway x={240 + slotAt(index)[0] / PX} w={TREE_W} h={TREE_H} split={0.6}>
            <Image source={treeArt[artOf(tree)][time]} contentFit="fill" style={StyleSheet.absoluteFill} />
            {ripe && <Fruits fruit={tree.fruit} grades={grades} picked={tree.picked ?? 0} />}
          </Sway>
        </Animated.View>
        {ripe ? (
          <View style={[styles.wait, styles.count]}>
            <T bold style={{ fontSize: 10, color: '#ffffff' }}>{count}개</T>
          </View>
        ) : (
          <View style={styles.wait}>
            <T bold style={{ fontSize: 10, color: '#fff0c8' }}>{FRUITS[tree.fruit].name}</T>
            <T bold style={{ fontSize: 10, color: '#ffffff' }}>{left}일</T>
          </View>
        )}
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
export function Orchard({ g, scene, cx, cy, disabled, tool, onBag, onExpand, locate, onFriend }: {
  onFriend: (id: PersonId, line: string) => void; g: FarmGame; scene: Scene; cx: number; cy: number; disabled: boolean; /** 창고 건물을 눌렀을 때. */ onBag: () => void; /** 다음 나무 자리를 눌렀을 때 (늘리기 창). */ onExpand: () => void; tool: OrchardTool; /** 창 좌표 → 섬 위의 점 (드래그할 때 나무 찾기). */ locate: (pageX: number, pageY: number) => { x: number; y: number } }) {
  const press = (i: number) => {
    const tree = g.extras.orchard.trees[i]
    // 삽: 풀밭을 일구고 밑동을 파낸다.
    if (tool === 'shovel') return g.digTree(i)
    // 풀밭 · 밑동은 삽으로 먼저 파야 한다.
    if (needsDig(g.extras.orchard, i)) return g.flash(tree?.stump ? '밑동은 삽으로 파낸 뒤에 새로 심을 수 있어요.' : '풀밭은 삽으로 일군 뒤에 심을 수 있어요.', { key: 'orchard:need-dig' })
    // 빈자리: 묘목 도구면 바로 심고, 아니면 도구바에서 묘목을 고르라고 알려 준다 (고르는 창은 없다).
    if (!tree) return tool === 'picker' || tool === 'shears' ? g.flash('아래 도구바에서 묘목을 고른 뒤 빈자리를 눌러 심어요.', { key: 'orchard:pick-sapling' }) : g.plantTree(i, tool)
    if (tool === 'picker') return g.pickTree(i)
    if (tool === 'shears') return g.pruneTree(i)
    g.flash('빈자리나 밑동에만 묘목을 심을 수 있어요.')
  }
  /** 이 도구로 이 나무에 지금 할 일이 있는지 (드래그로 지나갈 때 할 일 없는 나무는 건너뛰고 세지 않는다). */
  const canWork = (i: number) => {
    const t = g.extras.orchard.trees[i]
    if (tool === 'picker') return !!t && isRipe(t)
    if (tool === 'shears') return !!t && canPrune(t)
    if (tool === 'shovel') return needsDig(g.extras.orchard, i)
    return !t && !needsDig(g.extras.orchard, i)
  }
  // 드래그 과수원: 밭처럼 해금한 칸 수만큼, 쓸고 지나간 나무에 지금 도구를 쓴다. 최신 상태를 보게 ref 로 둔다.
  const live = useRef({ press, canWork })
  useLayoutEffect(() => {
    live.current = { press, canWork }
  })
  const treeAt = (px: number, py: number) => {
    const p = locate(px, py)
    // 나무마다 누르는 곳은 TreeSlot 과 같은 상자 (그 단계 그림이 차지하는 곳). 겹치면 앞줄(그림에서 위에 그려진) 나무.
    let best = -1
    g.extras.orchard.trees.forEach((t, i) => {
      const [x, y] = slotAt(i)
      const [l, top, r] = hitOf(t)
      const x0 = cx + x - TREE_W / 2
      const y0 = cy + y - FOOT
      if (p.x < x0 + l * PX || p.x > x0 + r * PX || p.y < y0 + top * PX || p.y > y0 + HIT_BOTTOM * PX) return
      if (best < 0 || slotAt(best)[1] < y) best = i
    })
    return best
  }
  const drag = useRef({ seen: new Set<number>(), worked: 0, first: null as { x: number; y: number; timer: ReturnType<typeof setTimeout> } | null })
  const touch = (px: number, py: number) => {
    const i = treeAt(px, py)
    const d = drag.current
    if (i < 0 || d.seen.has(i)) return
    const first = d.seen.size === 0
    // 처음 누른 나무는 평소처럼 (할 일이 없으면 안내 · 묘목 고르기 창). 지나가는 나무는 할 일이 있을 때만.
    if (!first && (d.worked >= g.dragSlots || !live.current.canWork(i))) return
    d.seen.add(i)
    if (live.current.canWork(i)) d.worked += 1
    live.current.press(i)
  }
  const dropFirst = () => {
    const f = drag.current.first
    if (f) clearTimeout(f.timer)
    drag.current.first = null
    return f
  }
  const workFirst = () => {
    const f = dropFirst()
    if (f) touch(f.x, f.y)
  }
  const onDragStart = (e: GestureResponderEvent) => {
    drag.current.seen = new Set()
    drag.current.worked = 0
    dropFirst()
    const { pageX: x, pageY: y } = e.nativeEvent
    // 두 번째 손가락(확대)이 오지 않는지 잠깐 보고 일한다.
    drag.current.first = { x, y, timer: setTimeout(workFirst, 90) }
  }
  const onDragMove = (e: GestureResponderEvent) => {
    const { pageX: x, pageY: y } = e.nativeEvent
    const f = drag.current.first
    if (f && Math.hypot(x - f.x, y - f.y) < 8) return
    workFirst()
    touch(x, y)
  }
  const frame = backdropFrame(cx, cy)
  const next = treeExpansion(g.extras.orchard.trees.length)
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={disabled ? 'none' : 'box-none'}>
      <Backdrop island="orchard" scene={scene} cx={cx} cy={cy} open={{ left: g.extras.ranch.open }} />
      <View style={frame} pointerEvents="none">
        <SkyLife rain={g.rain} />
        <IsleFront island="orchard" />
        <Breeze island="orchard" scene={scene} rain={g.rain} />
        {!g.rain && scene !== 'winter' && <Butterflies />}
      </View>
      {/*
        나무 층. 드래그 농사가 열려 있으면 나무를 누른 터치를 이 층이 먼저 가로채(capture) 쓸고 지나간 나무에 지금 도구를 쓴다.
        나무가 아닌 곳(다음 자리 늘리기 · 빈 땅)은 가로채지 않아서 그대로 누르거나 섬을 끌 수 있다.
      */}
      <View
        style={[StyleSheet.absoluteFill, { zIndex: 1000 }]}
        pointerEvents="box-none"
        onStartShouldSetResponderCapture={(e) => g.dragSlots > 0 && !disabled && treeAt(e.nativeEvent.pageX, e.nativeEvent.pageY) >= 0}
        onResponderTerminationRequest={(e) => e.nativeEvent.touches.length > 1}
        onResponderTerminate={dropFirst}
        onResponderRelease={workFirst}
        onResponderGrant={onDragStart}
        onResponderMove={onDragMove}
      >
      {/* 창고 · 사람도 나무와 같은 층에서 밑동 (발) y 로 앞뒤가 정해진다: 나무 앞을 지나가면 사람이 앞에, 뒤로 지나가면 나무에 가려진다. */}
      <IsleBarn cx={cx} cy={cy} x={202} bottom={80} scene={scene} onPress={onBag} />
      <Walker cx={cx} cy={cy} route={ROUTES.orchard} skin={g.extras.skin} />
      <Crowd island="orchard" g={g} cx={cx} cy={cy} onFriend={onFriend} />
      <WorldHost />
      {/* 나무마다 zIndex = 밑동 y (앞줄 나무가 뒷줄을 가린다). */}
      {g.extras.orchard.trees
        .map((tree, i) => ({ tree, i }))
        .sort((a, b) => slotAt(a.i)[1] - slotAt(b.i)[1])
        .map(({ tree, i }) => (
          <View key={i} style={{ position: 'absolute', left: cx + slotAt(i)[0] - TREE_W / 2, top: cy + slotAt(i)[1] - FOOT, zIndex: Math.round(135 + slotAt(i)[1] / PX) }} pointerEvents="box-none">
            <TreeSlot tree={tree} grass={g.extras.orchard.grass?.includes(i)} index={i} season={g.season} floats={g.floats.filter((f) => f.idx === TREE_FLOAT + i)} onPress={() => press(i)} />
          </View>
        ))}
      {/* 다음에 늘릴 나무 자리: 밭 개간처럼 레벨과 값이 적힌 빈 흙. */}
      {next && g.extras.orchard.trees.length < OPEN_ORDER.length && (
        <View style={{ position: 'absolute', left: cx + slotAt(g.extras.orchard.trees.length)[0] - TREE_W / 2, top: cy + slotAt(g.extras.orchard.trees.length)[1] - FOOT }} pointerEvents="box-none">
          <View style={styles.outer} pointerEvents="box-none">
            <View style={styles.slot} pointerEvents="none">
              <Image source={treeSpots[treeSceneOf(g.season) === 'winter' ? 'winter' : 'soil']} contentFit="fill" style={[styles.spot, { opacity: 0.45 }]} />
              <View style={[styles.plantTag, { backgroundColor: g.level < next.level ? '#6a5a4a' : g.gold < next.price ? '#8a5a3a' : '#3f7a22' }]}>
                <T bold style={{ fontSize: 10, color: '#ffffff' }}>{g.level < next.level ? `Lv.${next.level}` : `${next.price}G 늘리기`}</T>
              </View>
            </View>
            <Pressable onPress={onExpand} accessibilityRole="button" accessibilityLabel={`나무 자리 늘리기, ${g.level < next.level ? `Lv.${next.level} 필요` : `${next.price}G`}`} style={hitBox(HIT.spot)} />
          </View>
        </View>
      )}
      </View>
    </View>
  )
}

export function Modal({ maxWidth, onClose, children }: { maxWidth: number; onClose: () => void; children: ReactNode }) {
  const pinkUi = useUiPink()
  useEffect(() => {
    sfx('open')
  }, [])
  const close = () => {
    sfx('close')
    onClose()
  }
  return (
    <Dim style={styles.backdrop} onClose={close}>
      <PopIn style={{ width: '100%', maxWidth, maxHeight: '100%' }}>
        <View accessibilityViewIsModal style={{ maxHeight: '100%' }}>
          <Trim corner={2} lip={4} style={[styles.modal, pinkUi && { backgroundColor: PINK_UI.modal }]}>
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

/** 나무 자리 늘리기: 밭 개간 창처럼 레벨과 골드가 모자라면 무엇이 더 필요한지 보여 준다. */
export function TreeExpandModal({ level, gold, open, onConfirm, onClose }: { level: number; gold: number; open: number; onConfirm: () => void; onClose: () => void }) {
  const ex = treeExpansion(open)
  if (!ex) return null
  const high = level >= ex.level
  const rich = gold >= ex.price
  return (
    <Modal maxWidth={320} onClose={onClose}>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>나무 자리를 하나 더 일굴까요?</T>
      <T style={styles.note}>{open}자리 → {open + 1}자리</T>
      <T bold style={{ fontSize: 12, color: high && rich ? '#4f8a2a' : '#b0452f' }}>
        Lv.{ex.level} (지금 Lv.{level}) · {ex.price}G (보유 {gold}G)
      </T>
      <View style={{ alignSelf: 'stretch' }}>
        <YellowButton label={!high ? `Lv.${ex.level}부터 늘릴 수 있어요` : rich ? `${ex.price}G로 늘리기` : '골드가 부족해요'} onPress={high && rich ? onConfirm : onClose} />
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  outer: { width: TREE_W, height: HIT_BOTTOM * PX },
  slot: { width: TREE_W, height: TREE_H, alignItems: 'center' },
  // 흙 자리의 한가운데가 나무 밑동(FOOT)에 오게.
  spot: { position: 'absolute', left: (TREE_W - SPOT_W) / 2, top: FOOT - SPOT_H / 2, width: SPOT_W, height: SPOT_H },
  plantTag: { position: 'absolute', top: FOOT + SPOT_H / 2 + 2, paddingHorizontal: 5, paddingVertical: 1, backgroundColor: '#3f7a22' },
  count: { backgroundColor: 'rgba(63,122,34,0.9)' },
  glow: { position: 'absolute', opacity: 0.75 },
  wait: { position: 'absolute', top: FOOT + SPOT_H / 2 + 2, flexDirection: 'row', gap: 4, paddingHorizontal: 4, paddingVertical: 1, backgroundColor: 'rgba(58,32,34,0.85)' },
  backdrop: { backgroundColor: 'rgba(11,15,31,0.7)', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 50 },
  modal: { maxHeight: '100%', padding: 4, backgroundColor: '#fff9e9' },
  modalScroll: { flexGrow: 0, flexShrink: 1 },
  modalBody: { alignItems: 'center', gap: 10, padding: 14 },
  card: { flex: 1, alignItems: 'center', gap: 2, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff3d6', padding: 8 },
  line: { fontSize: 11, color: colors.muted },
  note: { fontSize: 12, lineHeight: 18, color: '#6b5a3e', textAlign: 'center' },
})
