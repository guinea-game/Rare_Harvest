import { Breeze } from './Breeze'
import { Above } from './Above'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useGender } from '../game/look'
import { currentGoal, isHeld, setRest, takeGoal, useFarmerGoal } from './farmerGoal'
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { Image } from 'expo-image'
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { estateOf, isleLook, themeArt, barnImages, boardImage, bridgeImages, dogStrips, farmerWalks, farmerWalksF, loops, type Scene } from '../assets'
import { useIsleLook } from './IsleLook'
import type { SpriteName } from '../game/data'
import type { DecoId, DogId, SkinId } from '../game/shop'
import { GroundLife, SkyLife } from './Ambience'
import { PX, snap } from '../theme'
import Backdrop, { backdropFrame } from './Backdrop'
import { NewsDot } from './Signpost'
import Sprite, { Icon } from './Sprite'
import T from './T'
import { useLoop } from './useLoop'
import { ROUTES, type Route } from './routes'

/** 걷기 · 일하기 프레임을 넘기는 시계 한 바퀴. */
const WALK_MS = 22000
const FARMER_W = 16 * PX
const FARMER_FRAMES = 6

/** 탭하면 폴짝 뛰면서 머리 위로 하트가 떠오르는 반응. */
function useReaction() {
  const jump = useSharedValue(0)
  const pop = useSharedValue(0)
  const poke = () => {
    jump.value = withSequence(withTiming(1, { duration: 120, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 160, easing: Easing.in(Easing.quad) }))
    pop.value = 0
    pop.value = withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) })
  }
  return { jump, pop, poke }
}

function Heart({ pop, w }: { pop: SharedValue<number>; w: number }) {
  const a = useAnimatedStyle(() => ({
    opacity: pop.value > 0 && pop.value < 0.95 ? 1 : 0,
    transform: [{ translateY: -snap(pop.value * 22) }],
  }))
  return (
    <Animated.View style={[{ position: 'absolute', left: (w - 24) / 2, top: -16 }, a]} pointerEvents="none">
      <Icon name="heart" size={24} />
    </Animated.View>
  )
}

/** 농부가 걷는 빠르기 (설계 단위 / 초). */
const WALK_SPEED = 34
/** 누른 곳으로 갈 때는 뛰어간다 (답답하지 않게). */
const RUN_SPEED = 170

type Body = { x: SharedValue<number>; y: SharedValue<number>; left: SharedValue<number>; walking: SharedValue<number> }
/** 한 구간 걷기 (같은 빠르기로 곧게). 다 걸으면 then. 돌려주는 값: 그때를 재는 시계. */
function stride(b: Body, tx: number, ty: number, then: () => void, speed = WALK_SPEED) {
  const fx = b.x.value
  const fy = b.y.value
  const ms = Math.max(speed > WALK_SPEED ? 60 : 200, ((Math.hypot(tx - fx, ty - fy) * PX) / speed) * 1000)
  if (tx !== fx) b.left.value = tx < fx ? 1 : 0
  b.walking.value = 1
  b.x.value = withTiming(tx, { duration: ms, easing: Easing.linear })
  b.y.value = withTiming(ty, { duration: ms, easing: Easing.linear })
  return setTimeout(then, ms)
}

/** 섬 길(route)을 따라 갈림목마다 쉬며 일하다가, 이어진 길 하나를 골라 걸어가는 농부. */
export function Walker({ cx, cy, skin, route, sheet, tall = 22, label = '농부', onPress, onLongPress, children, ghost }: {
  cx: number
  cy: number
  skin?: SkinId
  route: Route
  /** 농부 대신 걸을 다른 사람의 걷기 띠 (6프레임, 폭 16px). */
  sheet?: number
  /** 그림 높이 (원본 px). */
  tall?: number
  label?: string
  onPress?: () => void
  /** 꾹 누르기 (상태창 열기 등). */
  onLongPress?: () => void
  /** 함께 움직이는 것 (말풍선 등). */
  children?: ReactNode
  /** 눌리지 않게 (밭 위를 걷는 농부: 밑의 밭 칸이 눌려야 한다). */
  ghost?: boolean
}) {
  const gender = useGender()
  const H = tall * PX
  const reduce = useReducedMotion()
  const clock = useLoop(WALK_MS, !reduce)
  const { jump, pop, poke } = useReaction()
  const x = useSharedValue(route.nodes[0][0])
  const y = useSharedValue(route.nodes[0][1])
  const walking = useSharedValue(0)
  const left = useSharedValue(0)
  const restRef = useRef<(ms?: number) => void>(() => {})
  const nearestRef = useRef<(px: number, py: number) => number>(() => 0)

  // 농부만 땅을 누른 곳으로 걸어간다 (다른 사람은 sheet 가 있다).
  const farmer = !sheet
  const goal = useFarmerGoal()
  /** 지금 서 있는 갈림목 (갈림목 밖의 자리에 서 있으면 -1) · 방금 떠난 갈림목 · 다음 걸음 시계. */
  const nav = useRef({ at: 0, prev: -1, timer: undefined as ReturnType<typeof setTimeout> | undefined, seen: currentGoal()?.n ?? 0 })
  const walk = (tx: number, ty: number, then: () => void, speed?: number) => {
    nav.current.timer = stride({ x, y, left, walking }, tx, ty, then, speed)
  }

  useEffect(() => {
    const n = nav.current
    n.at = 0
    n.prev = -1
    x.value = route.nodes[0][0]
    y.value = route.nodes[0][1]
    walking.value = 0
    if (reduce) return
    const nearest = (px: number, py: number) => route.nodes.reduce((b, [nx, ny], i) => (Math.hypot(nx - px, ny - py) < Math.hypot(route.nodes[b][0] - px, route.nodes[b][1] - py) ? i : b), 0)
    const step = () => {
      // 붙잡혀 있으면 (낚시 중) 제자리에서 기다린다.
      if (farmer && isHeld()) return rest()
      // 갈림목 밖에 서 있으면 가까운 갈림목으로 먼저 돌아간다.
      if (n.at < 0) {
        const to = nearest(x.value, y.value)
        if (farmer) setRest(null)
        return walk(route.nodes[to][0], route.nodes[to][1], () => {
          n.at = to
          rest()
        })
      }
      const near = route.edges.flatMap(([a, b]) => (a === n.at ? [b] : b === n.at ? [a] : []))
      // 막다른 곳이 아니면 방금 온 길로는 바로 돌아가지 않는다.
      const choices = near.length > 1 ? near.filter((k) => k !== n.prev) : near
      if (!choices.length) return
      const to = choices[Math.floor(Math.random() * choices.length)]
      if (farmer) setRest(null)
      n.prev = n.at
      walk(route.nodes[to][0], route.nodes[to][1], () => {
        n.at = to
        rest()
      })
    }
    const rest = (ms = 1200 + Math.random() * 2800) => {
      walking.value = 0
      if (farmer) setRest({ x: Math.round(x.value), y: Math.round(y.value) })
      n.timer = setTimeout(step, ms)
    }
    restRef.current = rest
    nearestRef.current = nearest
    rest()
    return () => clearTimeout(n.timer)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, reduce, x, y, walking, left, farmer])

  // 땅을 눌렀다: 길(갈림목 사이)을 따라 누른 곳에서 가장 가까운 갈림목까지 걷고, 누른 곳이 그 가까이면 그 자리까지 간다.
  useEffect(() => {
    const n = nav.current
    if (!farmer || !goal || goal.n === n.seen) return
    n.seen = goal.n
    takeGoal(goal)
    // 움직임 줄이기: 걷지 않고 바로 한다.
    if (reduce) return goal.onArrive?.()
    clearTimeout(n.timer)
    const nearest = nearestRef.current
    const start = n.at >= 0 ? n.at : nearest(x.value, y.value)
    const end = nearest(goal.x, goal.y)
    // 갈림목 사이 가장 짧은 길 (걸음 수).
    const back = new Map<number, number>([[start, -1]])
    const queue = [start]
    while (queue.length) {
      const a = queue.shift()!
      if (a === end) break
      for (const [p, q] of route.edges) {
        const b = p === a ? q : q === a ? p : -1
        if (b >= 0 && !back.has(b)) {
          back.set(b, a)
          queue.push(b)
        }
      }
    }
    const path: number[] = []
    for (let k: number | undefined = back.has(end) ? end : start; k !== undefined && k >= 0; k = back.get(k)) path.unshift(k)
    const last = path[path.length - 1]
    const [lx, ly] = route.nodes[last]
    const close = Math.hypot(goal.x - lx, goal.y - ly) <= 28
    // 이미 갈림목 밖에 서 있으면 시작 갈림목부터 걷는다.
    // direct: 탁 트인 곳 (밭) 은 곧장 간다.
    const legs: [number, number, number][] = goal.direct ? [] : path.filter((k, i) => !(i === 0 && n.at === k)).map((k) => [route.nodes[k][0], route.nodes[k][1], k])
    if (close || goal.direct) legs.push([Math.round(goal.x), Math.round(goal.y), -1])
    setRest(null)
    const next = (i: number) => {
      if (i >= legs.length) {
        if (goal.face) left.value = goal.face === 'left' ? 1 : 0
        // 도착하면 할 일을 하고, 한동안 그 자리에 머문다.
        restRef.current(9000)
        return goal.onArrive?.()
      }
      const [tx, ty, k] = legs[i]
      if (n.at >= 0) n.prev = n.at
      walk(tx, ty, () => {
        n.at = k
        next(i + 1)
      }, RUN_SPEED)
    }
    next(0)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goal, farmer, reduce, route, x, y, left])

  const move = useAnimatedStyle(() => ({
    // 발 높이가 아래일수록 앞에 그린다 (바위 · 나무 · 다른 사람과 겹칠 때).
    zIndex: Math.round(y.value),
    transform: [
      { translateX: snap(cx + (x.value - 240) * PX - FARMER_W / 2) },
      { translateY: snap(cy + (y.value - 135) * PX - H) - snap(jump.value * 10) },
    ],
  }))
  const face = useAnimatedStyle(() => ({ transform: [{ scaleX: left.value ? -1 : 1 }] }))
  const frame = useAnimatedStyle(() => {
    const t = clock.value * WALK_MS
    const f = walking.value ? Math.floor(t / 150) % 4 : 4 + (Math.floor(t / 280) % 2)
    return { transform: [{ translateX: -f * FARMER_W }] }
  })

  return (
    <Animated.View pointerEvents={ghost ? 'none' : 'auto'} style={[{ position: 'absolute', left: 0, top: 0, width: FARMER_W, height: H }, move]}>
      <Pressable
        onPress={() => {
          poke()
          onPress?.()
        }}
        onLongPress={onLongPress}
        delayLongPress={400}
        hitSlop={14}
        accessibilityLabel={label}
        accessibilityHint={onLongPress ? '꾹 누르면 자세히 보기' : undefined}
        style={StyleSheet.absoluteFill}
      >
        <View style={styles.shadow} />
        <Animated.View style={[{ width: FARMER_W, height: H, overflow: 'hidden' }, face]}>
          <Animated.View style={[{ width: FARMER_W * FARMER_FRAMES, height: H }, frame]}>
            <Image source={sheet ?? (gender === 'f' ? farmerWalksF : farmerWalks)[skin ?? 'straw']} contentFit="fill" style={{ width: '100%', height: '100%' }} />
          </Animated.View>
        </Animated.View>
      </Pressable>
      <Heart pop={pop} w={FARMER_W} />
      {/* 말풍선은 섬 맨 위 층에 그려 무엇에도 가리지 않게 한다. */}
      <Above style={[{ width: FARMER_W, height: H }, move]}>{children}</Above>
    </Animated.View>
  )
}

type Beat = { strip: typeof loops.chicken; label: string; from: number; to: number; up: number; ms: number; phase: number }

/** 집 앞마당에서 노는 닭 (밭 한가운데 기준 좌우 범위와 높이). */
const CHICKENS: Beat[] = [
  { strip: loops.chicken, label: '닭', from: -120, to: -40, up: 102, ms: 15000, phase: 0.1 },
  { strip: loops.chicken, label: '닭', from: 60, to: 150, up: 100, ms: 18000, phase: 0.55 },
  { strip: loops.chicken, label: '닭', from: -60, to: 40, up: 104, ms: 21000, phase: 0.8 },
]
const PUPPY: Beat = { strip: loops.dog, label: '강아지', from: -190, to: 190, up: 88, ms: 19000, phase: 0.3 }

/** from ↔ to 를 오가다 끝에서 멈춰 딴짓하는 동물. 탭하면 폴짝 뛰고 하트가 뜬다. */
function Critter({ strip, label, from, to, up, ms, phase, cx, cy }: Beat & { cx: number; cy: number }) {
  const t = useLoop(ms, !useReducedMotion())
  const { jump, pop, poke } = useReaction()
  const w = strip.w * PX
  const h = strip.h * PX
  const move = useAnimatedStyle(() => {
    const u = (t.value + phase) % 1
    return { transform: [{ translateX: snap(interpolate(u, [0, 0.35, 0.5, 0.85, 1], [from, to, to, from, from])) }, { translateY: -snap(jump.value * 10) }] }
  })
  const face = useAnimatedStyle(() => ({ transform: [{ scaleX: (t.value + phase) % 1 < 0.5 ? 1 : -1 }] }))
  const frame = useAnimatedStyle(() => {
    const u = (t.value + phase) % 1
    const idle = (u > 0.35 && u < 0.5) || u > 0.85
    const tick = Math.floor((u * ms) / (idle ? 320 : 160)) % 2
    return { transform: [{ translateX: -(idle ? 2 + tick : tick) * w }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', left: snap(cx - w / 2), top: cy - up - h, width: w, height: h }, move]}>
      <Pressable onPress={poke} hitSlop={10} accessibilityLabel={label} style={StyleSheet.absoluteFill}>
        <View style={styles.shadow} />
        <Animated.View style={[{ width: w, height: h, overflow: 'hidden' }, face]}>
          <Animated.View style={[{ width: w * strip.frames, height: h }, frame]}>
            <Image source={strip.source} contentFit="fill" style={{ width: '100%', height: '100%' }} />
          </Animated.View>
        </Animated.View>
      </Pressable>
      <Heart pop={pop} w={w} />
    </Animated.View>
  )
}

/** 소문 게시판: 우물과 나무 사이. 밑동은 오솔길 바로 위. */
const BOARD_W = 32 * PX
const BOARD_H = 26 * PX
const BOARD_X = 142
const BOARD_UP = 100

/** 지붕에 '소문', 종이 세 장에 들어온 의뢰 작물을 조그맣게 붙인 게시판. */
function Board({ crops, style, source = boardImage }: { crops: SpriteName[]; style: StyleProp<ViewStyle>; source?: number }) {
  return (
    <View style={style} pointerEvents="none">
      <Image source={source} contentFit="fill" style={StyleSheet.absoluteFill} />
      <T bold style={styles.boardTitle}>소문</T>
      {crops.slice(0, 3).map((name, i) => (
        <Sprite key={i} name={name} size={16} style={{ position: 'absolute', left: (3 + i * 9) * PX, top: 11 * PX }} />
      ))}
    </View>
  )
}

/** 창고: 게시판 오른쪽, 사과나무 하나를 빼고 그 자리에 세운 헛간. 광장 팻말 바로 왼쪽. */
const BARN_W = 36 * PX
const BARN_H = 36 * PX
/** 배경 그림 속 집 (밭 한가운데 기준 left, top, 너비, 높이). 그림 (192, 25)~(254, 79). */
const HOUSE = [(192 - 240) * PX, (25 - 135) * PX, 62 * PX, 54 * PX] as const
const BARN_X = 284
const BARN_UP = 84

/** 문 위 널판에 '창고'를 쓴 헛간. */
function Barn({ scene, style, source }: { scene: Scene; style: StyleProp<ViewStyle>; source?: number }) {
  return (
    <View style={style} pointerEvents="none">
      <Image source={source ?? barnImages[scene]} contentFit="fill" style={StyleSheet.absoluteFill} />
      <T bold style={styles.barnTitle}>창고</T>
    </View>
  )
}

/** 거두는 섬(과수원 · 어장 · 광산 · 목장)의 창고. (x, bottom): 섬 그림 480×270 기준 가운데 · 밑동. 누르면 창고가 열린다. */
export function IsleBarn({ cx, cy, x, bottom, scene, onPress }: { cx: number; cy: number; x: number; bottom: number; scene: Scene; onPress: () => void }) {
  const [down, setDown] = useState(false)
  const { theme } = useIsleLook()
  const box = { position: 'absolute', left: cx + (x - 240) * PX - BARN_W / 2, top: cy + (bottom - 135) * PX - BARN_H, width: BARN_W, height: BARN_H } as const
  return (
    <>
      <Barn scene={scene} source={themeArt(theme).barn[scene]} style={[box, down && { transform: [{ translateY: 2 }] }]} />
      <Pressable onPress={onPress} onPressIn={() => setDown(true)} onPressOut={() => setDown(false)} hitSlop={4} accessibilityRole="button" accessibilityLabel="창고 건물" style={box} />
    </>
  )
}

/** 우체통: 집 왼쪽 마당 (섬 그림 기준 가운데 x, 밑동 y). 15×22px 띠 세 칸: 빈 통 · 편지 · 왕실 편지. */
const MAILBOX = { x: 128, bottom: 98, w: 15 * PX, h: 22 * PX, src: require('../../assets/pixel/mailbox.png') }

/** 깃발이 오르면 편지가 왔다는 뜻. 안 읽은 편지가 있으면 빨간 숫자. */
function Mailbox({ cx, cy, state, count, onPress }: { cx: number; cy: number; state: 0 | 1 | 2; count: number; onPress: () => void }) {
  const [down, setDown] = useState(false)
  const box = { position: 'absolute', left: cx + (MAILBOX.x - 240) * PX - MAILBOX.w / 2, top: cy + (MAILBOX.bottom - 135) * PX - MAILBOX.h, width: MAILBOX.w, height: MAILBOX.h } as const
  return (
    <>
      <View style={[box, { overflow: 'hidden' }, down && { transform: [{ translateY: 2 }] }]} pointerEvents="none">
        <Image source={MAILBOX.src} contentFit="fill" style={{ width: MAILBOX.w * 3, height: MAILBOX.h, marginLeft: -state * MAILBOX.w }} />
      </View>
      <Pressable onPress={onPress} onPressIn={() => setDown(true)} onPressOut={() => setDown(false)} hitSlop={6} accessibilityRole="button" accessibilityLabel={`우체통${count ? `, 새 편지 ${count}통` : ''}`} style={[box, styles.top]}>
        {count > 0 && (
          <View style={styles.mailCount} pointerEvents="none">
            <T bold style={{ fontSize: 10, lineHeight: 12, color: '#ffffff' }}>{count}</T>
          </View>
        )}
      </Pressable>
    </>
  )
}

/** 출렁다리 마디. 0 이 섬에 닿은 것, 뒤로 갈수록 바깥. */
const SPANS = [0, 1, 2, 3, 4]

/** 장식 자리 (밭 한가운데에서 장식 밑동까지). 차례는 game/shop.ts 의 DECO_SLOTS 와 같다. */
const DECO_AT = [
  [-296, -30],
  [-302, 20],
  [-296, 70],
  [296, -30],
  [302, 20],
  [296, 70],
]

/** (cx, cy): 밭 한가운데. 배경은 여기에 맞춰 놓이고 남는 가장자리는 잘린다. */
type Props = { /** 우체통: 왕실 편지가 있는지, 안 읽은 편지 수. */ letterRoyal?: boolean; letterCount?: number; rain: boolean; scene: Scene; cx: number; cy: number; decoSlots: (DecoId | null)[]; chickens: number; /** 함께 다니는 강아지 (없으면 null). */ dog: DogId | null; skin: SkinId; /** 과수원섬으로 다리를 놓았는지. */ bridge: boolean; /** 광장으로 가는 오른쪽 다리가 보이는지. */ plaza: boolean; /** 게시판에 붙일 의뢰 작물 (앞에서 3개). */ boardCrops: SpriteName[]; /** 게시판에 새 소식 점을 띄울지. */ boardDot?: boolean; onBoard?: () => void; /** 창고 건물을 눌렀을 때. 없으면 눌리지 않는다. */ onBag?: () => void; /** 집을 눌렀을 때 (훈장 진열장). */ onHouse?: () => void; /** 왕궁 작위 단계: 오를수록 집이 큰 집 · 저택 · 대저택으로 바뀐다 (배경 그림 자체가 바뀜). */ rank?: number; /** 우체통을 눌렀을 때 (편지함 창). */ onLetter?: () => void; /** 배경 그림이 모두 준비되면 한 번 이상 불린다. */ onReady?: () => void; /** 농장 테마 (집 · 마당 · 창고 · 게시판 그림). */ theme?: string; /** 농부를 여기서 그릴지 (게임 중엔 밭보다 위층에 따로 그린다). */ farmer?: boolean }

export default function Farmyard({ rain, scene, cx, cy, decoSlots, chickens, dog, skin, bridge, plaza, boardCrops, boardDot, onBoard, onBag, onHouse, onReady, rank = 0, letterRoyal = false, letterCount = 0, onLetter, theme, farmer = true }: Props) {
  const art = themeArt(theme)
  const { look } = useIsleLook()
  const [boardDown, setBoardDown] = useState(false)
  const [barnDown, setBarnDown] = useState(false)
  const barn = { position: 'absolute', left: cx + BARN_X - BARN_W / 2, top: cy - BARN_UP - BARN_H, width: BARN_W, height: BARN_H } as const
  const board = { position: 'absolute', left: cx + BOARD_X - BOARD_W / 2, top: cy - BOARD_UP - BOARD_H, width: BOARD_W, height: BOARD_H } as const
  const loaded = useRef(new Set<string>())
  const onLoad = (layer: string) => {
    loaded.current.add(layer)
    if (loaded.current.size === 2) onReady?.()
  }
  const frame = backdropFrame(cx, cy)
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Backdrop onLoad={() => onLoad('back')} island="farm" scene={scene} cx={cx} cy={cy} />
      <View style={frame} pointerEvents="none">
        <SkyLife rain={rain} />
        <Image source={isleLook(art.tiers[estateOf(rank)], look).front} onLoad={() => onLoad('front')} contentFit="fill" style={StyleSheet.absoluteFill} />
        <Breeze island="farm" scene={scene} rain={rain} />
        {/* 왼쪽은 과수원섬, 오른쪽은 광장섬. 덧댄 하늘까지 뒤집어 가며 이어 붙인다. */}
        {bridge && SPANS.map((k) => <Image key={k} source={bridgeImages[scene]} contentFit="fill" style={[styles.bridge, { left: -k * 47 * PX }, k % 2 === 1 && styles.flip]} />)}
        {plaza && SPANS.map((k) => (
          <Image key={k} source={bridgeImages[scene]} contentFit="fill" style={[styles.bridge, { left: (432 + k * 47) * PX }, k % 2 === 0 && styles.flip]} />
        ))}
        <GroundLife tier={estateOf(rank)} theme={theme} />
      </View>
      <Barn scene={scene} source={art.barn[scene]} style={[barn, barnDown && { transform: [{ translateY: 2 }] }]} />
      <Board crops={boardCrops} source={art.board} style={[board, boardDown && { transform: [{ translateY: 2 }] }]} />
      {decoSlots.map((id, i) => id && <Sprite key={i} name={id} style={{ position: 'absolute', left: cx + DECO_AT[i][0] - 24, top: cy + DECO_AT[i][1] - 48 }} />)}
      {CHICKENS.slice(0, chickens).map((c) => (
        <Critter key={c.phase} {...c} cx={cx} cy={cy} />
      ))}
      {farmer && <Walker cx={cx} cy={cy} skin={skin} route={ROUTES.farm} />}
      {dog && <Critter {...PUPPY} strip={{ ...loops.dog, source: dogStrips[dog] }} cx={cx} cy={cy} />}
      {boardDot && <NewsDot style={{ left: board.left + BOARD_W - 10, top: board.top - 4, zIndex: 1000 }} />}
      {/* 농부나 동물이 앞을 지나가도 게시판이 눌리게 맨 위에 둔다. */}
      <Pressable
        onPress={onBoard}
        onPressIn={() => setBoardDown(true)}
        onPressOut={() => setBoardDown(false)}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={boardDot ? '소문 게시판, 새 소식' : '소문 게시판'}
        style={[board, styles.top]}
      />
      {onHouse && <Pressable onPress={onHouse} accessibilityRole="button" accessibilityLabel="우리 집 (훈장 진열장)" style={{ position: 'absolute', left: cx + HOUSE[0], top: cy + HOUSE[1], width: HOUSE[2], height: HOUSE[3], zIndex: 1000 }} />}
      {onLetter && <Mailbox cx={cx} cy={cy} state={letterRoyal ? 2 : letterCount ? 1 : 0} count={letterCount} onPress={onLetter} />}
      {onBag && (
        <Pressable
          onPress={onBag}
          onPressIn={() => setBarnDown(true)}
          onPressOut={() => setBarnDown(false)}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel="창고 건물"
          style={[barn, styles.top]}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  /** 농부 · 동물보다 늘 위 (누르는 자리). */
  top: { zIndex: 1000 },
  mailCount: { position: 'absolute', right: -8, top: -8, minWidth: 16, height: 16, paddingHorizontal: 3, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e8503c', borderWidth: 1, borderColor: '#ffffff' },
  flip: { transform: [{ scaleX: -1 }] },
  bridge: { position: 'absolute', top: 92 * PX, width: 48 * PX, height: 36 * PX },
  boardTitle: { position: 'absolute', left: 0, right: 0, top: 1, textAlign: 'center', fontSize: 11, lineHeight: 15, color: '#fff6da', textShadowColor: '#503427', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  barnTitle: { position: 'absolute', left: 0, right: 0, top: 16 * PX, textAlign: 'center', fontSize: 11, lineHeight: 14, color: '#fff6da', textShadowColor: '#3a2016', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  shadow: { position: 'absolute', left: 4, right: 4, bottom: -2, height: 4, backgroundColor: 'rgba(74,42,44,0.3)' },
})
