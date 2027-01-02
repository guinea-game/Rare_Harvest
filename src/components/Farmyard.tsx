import { Breeze } from './Breeze'
import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useGender } from '../game/look'
import { currentGoal, isHeld, setRest, takeGoal, useFarmerGoal } from './farmerGoal'
import { Above, InWorld, WorldHost } from './Above'
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { Image } from 'expo-image'
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { LOWER_D, LOWER_TOP, estateOf, farmLowerOf, isleLook, themeArt, barnImages, workshopArt, chickenStrips, boardImage, bridgeImages, dogStrips, farmerWalks, farmerWalksF, loops, type Scene } from '../assets'
import { useIsleLook } from './IsleLook'
import type { SpriteName } from '../game/data'
import type { DecoId, DogId, SkinId } from '../game/shop'
import { GroundLife, SkyLife } from './Ambience'
import { BG_H, BG_W, PX, snap } from '../theme'
import Backdrop, { backdropFrame } from './Backdrop'
import { NewsDot } from './Signpost'
import Sprite, { Icon } from './Sprite'
import T from './T'
import { useLoop } from './useLoop'
import { useDepth } from './useDepth'
import type { Route } from './routes'
import { blockRect, farmWalk, findPath, largestRegion, placeSpots, randomSpot, type Pt, type WalkMap } from '../game/walkmap'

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

type Body = { x: SharedValue<number>; y: SharedValue<number>; left: SharedValue<number>; walking: SharedValue<number> }
/** 한 구간 걷기 (같은 빠르기로 곧게). 다 걸으면 then. 돌려주는 값: 그때를 재는 시계. */
function stride(b: Body, tx: number, ty: number, then: () => void) {
  const fx = b.x.value
  const fy = b.y.value
  const ms = Math.max(200, ((Math.hypot(tx - fx, ty - fy) * PX) / WALK_SPEED) * 1000)
  if (tx !== fx) b.left.value = tx < fx ? 1 : 0
  b.walking.value = 1
  b.x.value = withTiming(tx, { duration: ms, easing: Easing.linear })
  b.y.value = withTiming(ty, { duration: ms, easing: Easing.linear })
  return setTimeout(then, ms)
}
/** 걷지 않고 그 자리에 바로 세운다. */
function standAt(b: Body, x: number, y: number, face?: 'left' | 'right') {
  cancelAnimation(b.x)
  cancelAnimation(b.y)
  b.x.value = x
  b.y.value = y
  b.walking.value = 0
  if (face) b.left.value = face === 'left' ? 1 : 0
}

/**
 * 걷는 지도(map) 위를 돌아다닌다: 갈 곳을 하나 골라 막힌 곳을 돌아가는 길로 걸어가고, 도착하면 쉰다.
 * near: 이 둘레 r 안에서만 갈 곳을 고른다 (닭은 마당 근처). x · y 는 발 자리 (섬 그림 px).
 */
const REST_FARMER = [1200, 4000] as const
const REST_CRITTER = [900, 3600] as const

function useWander(map: WalkMap | undefined, { speed = WALK_SPEED, rest = REST_FARMER, near }: { speed?: number; rest?: readonly [number, number]; near?: { x: number; y: number; r: number } } = {}) {
  const reduce = useReducedMotion()
  const start = useMemo(() => (map ? (near ? randomSpot(map, near) : randomSpot(map)) : null), [map, near])
  const x = useSharedValue(start?.[0] ?? 240)
  const y = useSharedValue(start?.[1] ?? 135)
  const walking = useSharedValue(0)
  const left = useSharedValue(0)
  useEffect(() => {
    if (!map || !start) return
    let here: Pt = start
    let timer: ReturnType<typeof setTimeout> | undefined
    x.value = here[0]
    y.value = here[1]
    walking.value = 0
    if (reduce) return
    const pause = () => {
      walking.value = 0
      timer = setTimeout(go, rest[0] + Math.random() * (rest[1] - rest[0]))
    }
    const go = () => {
      let path: Pt[] | null = null
      for (let k = 0; k < 8 && !path?.length; k++) {
        const to = randomSpot(map, near)
        if (to && Math.hypot(to[0] - here[0], to[1] - here[1]) > 12) path = findPath(map, here, to)
      }
      if (!path?.length) return pause()
      leg(path, 0)
    }
    const leg = (path: Pt[], i: number) => {
      if (i >= path.length) return pause()
      const [tx, ty] = path[i]
      const ms = Math.max(120, ((Math.hypot(tx - here[0], ty - here[1]) * PX) / speed) * 1000)
      if (Math.abs(tx - here[0]) > 1) left.value = tx < here[0] ? 1 : 0
      walking.value = 1
      x.value = withTiming(tx, { duration: ms, easing: Easing.linear })
      y.value = withTiming(ty, { duration: ms, easing: Easing.linear })
      here = [tx, ty]
      timer = setTimeout(() => leg(path, i + 1), ms)
    }
    pause()
    return () => clearTimeout(timer)
  }, [map, start, near, reduce, speed, rest, x, y, walking, left])
  return { x, y, walking, left }
}

/** 섬 길(route)을 따라 갈림목마다 쉬며 일하다가, 이어진 길 하나를 골라 걸어가는 농부. */
export function Walker({ cx, cy, skin, route, map, sheet, tall = 22, label = '농부', onPress, onLongPress, children }: {
  cx: number
  cy: number
  skin?: SkinId
  /** 갈림목 길 (걷는 지도가 없는 섬). */
  route?: Route
  /** 걷는 지도: 있으면 길 대신 이 위를 마음대로 돌아다닌다 (농장). */
  map?: WalkMap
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
}) {
  const gender = useGender()
  const H = tall * PX
  const reduce = useReducedMotion()
  const clock = useLoop(WALK_MS, !reduce)
  const { jump, pop, poke } = useReaction()
  const roam = useWander(map)
  const x = useSharedValue(route?.nodes[0][0] ?? 240)
  const y = useSharedValue(route?.nodes[0][1] ?? 135)
  const walking = useSharedValue(0)
  const left = useSharedValue(0)
  // 걷는 지도가 있으면 그쪽 몸을 그린다.
  const bx = map ? roam.x : x
  const by = map ? roam.y : y
  const bWalking = map ? roam.walking : walking
  const bLeft = map ? roam.left : left
  const restRef = useRef<(ms?: number) => void>(() => {})

  // 농부만 낚시터에 세울 수 있다 (다른 사람은 sheet 가 있다).
  const farmer = !sheet
  const goal = useFarmerGoal()
  /** 지금 서 있는 갈림목 (갈림목 밖의 자리에 서 있으면 -1) · 방금 떠난 갈림목 · 다음 걸음 시계. */
  const nav = useRef({ at: 0, prev: -1, timer: undefined as ReturnType<typeof setTimeout> | undefined, seen: currentGoal()?.n ?? 0 })
  const walk = (tx: number, ty: number, then: () => void) => {
    nav.current.timer = stride({ x, y, left, walking }, tx, ty, then)
  }

  useEffect(() => {
    if (!route) return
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
    rest()
    return () => clearTimeout(n.timer)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, reduce, x, y, walking, left, farmer])

  // 낚시터에 세우기: 걷지 않고 그 자리에 바로 선다 (바라볼 쪽도 맞춘다). 한동안 그 자리에 머문다.
  useEffect(() => {
    const n = nav.current
    if (!route || !farmer || !goal || goal.n === n.seen) return
    n.seen = goal.n
    takeGoal(goal)
    clearTimeout(n.timer)
    standAt({ x, y, left, walking }, goal.x, goal.y, goal.face)
    n.at = -1
    restRef.current(9000)
    goal.onArrive?.()
  }, [goal, farmer, route, x, y, left, walking])

  // 발 높이가 아래일수록 앞에 그린다 (바위 · 나무 · 다른 사람과 겹칠 때). 칸을 넘을 때만 바꾼다.
  const z = useDepth(by, route?.nodes[0][1] ?? 135)
  const move = useAnimatedStyle(() => ({
    transform: [
      { translateX: snap(cx + (bx.value - 240) * PX - FARMER_W / 2) },
      { translateY: snap(cy + (by.value - 135) * PX - H) - snap(jump.value * 10) },
    ],
  }))
  const face = useAnimatedStyle(() => ({ transform: [{ scaleX: bLeft.value ? -1 : 1 }] }))
  const frame = useAnimatedStyle(() => {
    const t = clock.value * WALK_MS
    const f = bWalking.value ? Math.floor(t / 150) % 4 : 4 + (Math.floor(t / 280) % 2)
    return { transform: [{ translateX: -f * FARMER_W }] }
  })

  return (
    // 월드 층에서 창고 · 나무 · 바위와 발 위치로 앞뒤가 정해진다 (zIndex 는 move 에서).
    <InWorld>
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: FARMER_W, height: H, zIndex: z }, move]}>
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
    </InWorld>
  )
}

type Beat = { strip: typeof loops.chicken; label: string; from: number; to: number; up: number; ms: number; phase: number }

/** 집 앞마당에서 노는 닭 (밭 한가운데 기준 좌우 범위와 높이). */
const CHICKENS: Beat[] = [
  { strip: loops.chicken, label: '닭', from: -120, to: -40, up: 102, ms: 15000, phase: 0.1 },
  { strip: loops.chicken, label: '닭', from: 60, to: 150, up: 100, ms: 18000, phase: 0.55 },
  { strip: loops.chicken, label: '닭', from: -60, to: 40, up: 104, ms: 21000, phase: 0.8 },
  { strip: loops.chicken, label: '닭', from: -150, to: -70, up: 98, ms: 17000, phase: 0.3 },
  { strip: loops.chicken, label: '닭', from: 90, to: 170, up: 104, ms: 19500, phase: 0.65 },
]
const PUPPY: Beat = { strip: loops.dog, label: '강아지', from: -190, to: 190, up: 88, ms: 19000, phase: 0.3 }

/** 걷는 지도 위를 종종거리며 돌아다니는 동물 (닭 · 강아지). 탭하면 폴짝 뛰고 하트가 뜬다. 발 높이가 아래일수록 앞에. */
function Roamer({ strip, label, cx, cy, map, near, speed }: { strip: typeof loops.chicken; label: string; cx: number; cy: number; map: WalkMap; near?: { x: number; y: number; r: number }; speed: number }) {
  const { x, y, walking, left } = useWander(map, { speed, rest: REST_CRITTER, near })
  const t = useLoop(2400, !useReducedMotion())
  const { jump, pop, poke } = useReaction()
  const w = strip.w * PX
  const h = strip.h * PX
  const z = useDepth(y)
  const move = useAnimatedStyle(() => ({
    transform: [{ translateX: snap(cx + (x.value - 240) * PX - w / 2) }, { translateY: snap(cy + (y.value - 135) * PX - h) - snap(jump.value * 10) }],
  }))
  const face = useAnimatedStyle(() => ({ transform: [{ scaleX: left.value ? -1 : 1 }] }))
  const frame = useAnimatedStyle(() => {
    const ms = t.value * 2400
    const f = walking.value ? Math.floor(ms / 160) % 2 : 2 + (Math.floor(ms / 320) % 2)
    return { transform: [{ translateX: -f * w }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: w, height: h, zIndex: z }, move]}>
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
/** 연금술 공방: 게시판과 창고 사이 (그림 36×46px). */
const WS_X = 213
const WS_UP = 88
const WS_W = 36 * PX
const WS_H = 46 * PX

/** 아직 안 연 공방: 창문 너머로 가끔 유리관 번개가 파직 번쩍인다 (창은 그림 px (14, 21) ~ (21, 27)). */
function WindowZap() {
  const o = useSharedValue(0)
  useEffect(() => {
    o.set(withRepeat(withSequence(withDelay(2400, withTiming(1, { duration: 40 })), withTiming(0.25, { duration: 60 }), withTiming(1, { duration: 40 }), withTiming(0, { duration: 260 }), withDelay(1500, withTiming(0.8, { duration: 40 })), withTiming(0, { duration: 180 })), -1, false))
    return () => cancelAnimation(o)
  }, [o])
  const a = useAnimatedStyle(() => ({ opacity: o.value }))
  return (
    <Animated.View style={[{ position: 'absolute', left: 14 * PX, top: 21 * PX, width: 8 * PX, height: 7 * PX }, a]} pointerEvents="none">
      <View style={{ position: 'absolute', left: PX, top: PX, right: PX, bottom: PX, backgroundColor: '#bff4ff' }} />
      {[[3, 0], [4, 1], [3, 2], [4, 3], [3, 4], [4, 5], [2, 3], [5, 2]].map(([x, y], k) => (
        <View key={k} style={{ position: 'absolute', left: x * PX, top: y * PX, width: PX, height: PX, backgroundColor: '#ffffff' }} />
      ))}
    </Animated.View>
  )
}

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
  const box = { position: 'absolute', left: cx + (x - 240) * PX - BARN_W / 2, top: cy + (bottom - 135) * PX - BARN_H, width: BARN_W, height: BARN_H, zIndex: bottom } as const
  return (
    <>
      <Barn scene={scene} source={themeArt(theme).barn[scene]} style={[box, down && { transform: [{ translateY: 2 }] }]} />
      <Pressable onPress={onPress} onPressIn={() => setDown(true)} onPressOut={() => setDown(false)} hitSlop={4} accessibilityRole="button" accessibilityLabel="창고 건물" style={box} />
    </>
  )
}

/** 우체통: 집 왼쪽 마당 (섬 그림 기준 가운데 x, 밑동 y). 15×22px 띠 세 칸: 빈 통 · 편지 · 왕실 편지. */
const MAILBOX = { x: 128, bottom: 98, w: 15 * PX, h: 22 * PX, src: require('../../assets/pixel/mailbox.png'), badge: require('../../assets/pixel/badge.png') }

/** 깃발이 오르면 편지가 왔다는 뜻. 안 읽은 편지가 있으면 빨간 숫자. */
function Mailbox({ cx, cy, state, count, onPress }: { cx: number; cy: number; state: 0 | 1 | 2; count: number; onPress: () => void }) {
  const [down, setDown] = useState(false)
  const box = { position: 'absolute', left: cx + (MAILBOX.x - 240) * PX - MAILBOX.w / 2, top: cy + (MAILBOX.bottom - 135) * PX - MAILBOX.h, width: MAILBOX.w, height: MAILBOX.h } as const
  return (
    <>
      <View style={[box, { overflow: 'hidden', zIndex: MAILBOX.bottom }, down && { transform: [{ translateY: 2 }] }]} pointerEvents="none">
        <Image source={MAILBOX.src} contentFit="fill" style={{ width: MAILBOX.w * 3, height: MAILBOX.h, marginLeft: -state * MAILBOX.w }} />
      </View>
      <Pressable onPress={onPress} onPressIn={() => setDown(true)} onPressOut={() => setDown(false)} hitSlop={6} accessibilityRole="button" accessibilityLabel={`우체통${count ? `, 새 편지 ${count}통` : ''}`} style={[box, styles.top]}>
        {count > 0 && (
          <View style={styles.mailCount} pointerEvents="none">
            <Image source={MAILBOX.badge} contentFit="fill" style={StyleSheet.absoluteFill} />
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
const DECO_TARGETS: Pt[] = DECO_AT.map(([dx, dy]) => [240 + dx / PX, 135 + dy / PX])
/** 섬 아래쪽 땅의 장식 자리 (두 번째 밭 둘레, 섬 그림 px). 왼쪽은 폭포 냇물을 비켜 조금 안쪽. */
const LOWER_DECO: Pt[] = [
  [110, 120 + LOWER_D],
  [108, 145 + LOWER_D],
  [110, 170 + LOWER_D],
  [388, 120 + LOWER_D],
  [391, 145 + LOWER_D],
  [388, 170 + LOWER_D],
]

/** 게임이 섬 위에 얹는 것들의 발판 (섬 그림 px): 걷는 지도에서 막는다. 그 위쪽 몸통은 발 높이 순서로 앞뒤가 정해진다. */
const BARN_FOOT = 135 - BARN_UP / PX
const BOARD_FOOT = 135 - BOARD_UP / PX
const WS_FOOT = 135 - WS_UP / PX
/** 닭이 노는 마당: 예전 닭 자리 가운데. */
const COOPS = CHICKENS.map((c) => ({ x: 240 + (c.from + c.to) / 2 / PX, y: 135 - c.up / PX, r: 46 }))


/** (cx, cy): 밭 한가운데. 배경은 여기에 맞춰 놓이고 남는 가장자리는 잘린다. */
type Props = { /** 우체통: 왕실 편지가 있는지, 안 읽은 편지 수. */ letterRoyal?: boolean; letterCount?: number; rain: boolean; scene: Scene; cx: number; cy: number; decoSlots: (DecoId | null)[]; chickens: number; /** 닭마다 품종 (없으면 흰 닭). */ hens?: string[]; /** 함께 다니는 강아지 (없으면 null). */ dog: DogId | null; skin: SkinId; /** 과수원섬으로 다리를 놓았는지. */ bridge: boolean; /** 광장으로 가는 오른쪽 다리가 보이는지. */ plaza: boolean; /** 게시판에 붙일 의뢰 작물 (앞에서 3개). */ boardCrops: SpriteName[]; /** 게시판에 새 소식 점을 띄울지. */ boardDot?: boolean; onBoard?: () => void; /** 창고 건물을 눌렀을 때. 없으면 눌리지 않는다. */ onBag?: () => void; /** 집을 눌렀을 때 (훈장 진열장). */ onHouse?: () => void; /** 왕궁 작위 단계: 오를수록 집이 큰 집 · 저택 · 대저택으로 바뀐다 (배경 그림 자체가 바뀜). */ rank?: number; /** 우체통을 눌렀을 때 (편지함 창). */ onLetter?: () => void; /** 배경 그림이 모두 준비되면 한 번 이상 불린다. */ onReady?: () => void; /** 농장 테마 (집 · 마당 · 창고 · 게시판 그림). */ theme?: string; /** 밭 크기 (화면 px): 밭 한가운데 위로 up 만큼 올라간 데서 w × h. 사람 · 동물이 밭 위를 걷지 않게. */ field?: { w: number; h: number; up: number }; /** 섬 아래쪽 땅 (두 번째 밭, Lv.40) 을 보일지. */ lower?: boolean; /** 연금술 공방을 눌렀을 때. */ onWorkshop?: () => void; /** 공방을 열었는지 (아니면 널판에 값). */ workshopOpen?: boolean }

function Farmyard({ rain, scene, cx, cy, decoSlots, chickens, hens, dog, skin, bridge, plaza, boardCrops, boardDot, onBoard, onBag, onHouse, onReady, rank = 0, letterRoyal = false, letterCount = 0, onLetter, theme, field, lower = false, onWorkshop, workshopOpen = true }: Props) {
  const tier = estateOf(rank)
  const fw = field?.w ?? 0
  const fh = field?.h ?? 0
  const fup = field?.up ?? 0
  const filled = decoSlots.map((d) => (d ? 1 : 0)).join('')
  // 걷는 지도: 배경 그림 속 나무 · 건물 · 연못을 피하고, 밭 · 창고 · 게시판 · 장식 발판도 피한다.
  const { walk, decoAt } = useMemo(() => {
    let m = farmWalk(theme, tier)
    if (fw) m = blockRect(m, 240 - fw / 2 / PX - 4, 135 - fup / PX - 2, 240 + fw / 2 / PX + 4, 135 - fup / PX + fh / PX + 24)
    m = blockRect(m, 240 + BARN_X / PX - BARN_W / 2 / PX - 2, BARN_FOOT - 8, 240 + BARN_X / PX + BARN_W / 2 / PX + 2, BARN_FOOT + 2)
    m = blockRect(m, 240 + BOARD_X / PX - BOARD_W / 2 / PX, BOARD_FOOT - 5, 240 + BOARD_X / PX + BOARD_W / 2 / PX, BOARD_FOOT + 2)
    m = blockRect(m, 240 + WS_X / PX - WS_W / 2 / PX + 4, WS_FOOT - 8, 240 + WS_X / PX + WS_W / 2 / PX, WS_FOOT + 2)
    // 섬 팻말 (과수원 · 광장, GameScreen 에서 늘 맨 위에 그린다): 사람이 그 뒤 · 앞을 지나가면 팻말 기둥이 머리를 뚫은 것처럼 보이니
    // 팻말 자리 (밭 가운데 ±350 화면 px, 밑동 y 130, 높이 24) 둘레는 걷지 않는다 (사람 폭 · 키만큼 더).
    for (const sx of [240 - 350 / PX, 240 + 350 / PX]) m = blockRect(m, sx - 22, 104, sx + 22, 154)
    const at = placeSpots(m, DECO_TARGETS, 20, 8, 24, 100).map((p, i) => p ?? DECO_TARGETS[i])
    at.forEach(([x, y], i) => {
      if (filled[i] === '1') m = blockRect(m, x - 10, y - 6, x + 10, y + 2)
    })
    return { walk: largestRegion(m), decoAt: [...at, ...LOWER_DECO] }
  }, [theme, tier, fw, fh, fup, filled])
  const art = themeArt(theme)
  const { look } = useIsleLook()
  const [boardDown, setBoardDown] = useState(false)
  const [barnDown, setBarnDown] = useState(false)
  const [shopDown, setShopDown] = useState(false)
  // 밑동 y (섬 그림 기준) 를 zIndex 로: 사람이 창고 · 게시판 뒤로 지나가면 가려진다.
  const barn = { position: 'absolute', left: cx + BARN_X - BARN_W / 2, top: cy - BARN_UP - BARN_H, width: BARN_W, height: BARN_H, zIndex: Math.round(135 - BARN_UP / PX) } as const
  const shop = { position: 'absolute', left: cx + WS_X - WS_W / 2, top: cy - WS_UP - WS_H, width: WS_W, height: WS_H, zIndex: Math.round(WS_FOOT) } as const
  const board = { position: 'absolute', left: cx + BOARD_X - BOARD_W / 2, top: cy - BOARD_UP - BOARD_H, width: BOARD_W, height: BOARD_H, zIndex: Math.round(135 - BOARD_UP / PX) } as const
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
        {/* 아래쪽 땅이 있으면 원래 섬은 가장 넓은 줄 (LOWER_TOP) 까지만: 그 아래는 아래쪽 땅 그림이 옆면 · 절벽을 새로 그린다. */}
        <View style={lower ? { position: 'absolute', left: 0, top: 0, width: BG_W, height: LOWER_TOP * PX, overflow: 'hidden' } : StyleSheet.absoluteFill}>
          <Image source={isleLook(art.tiers[estateOf(rank)], look).front} onLoad={() => onLoad('front')} contentFit="fill" style={{ position: 'absolute', left: 0, top: 0, width: BG_W, height: BG_H }} />
        </View>
        {lower && <Image source={isleLook(farmLowerOf(theme), look).front} contentFit="fill" style={{ position: 'absolute', left: 0, top: LOWER_TOP * PX, width: BG_W, height: (270 + LOWER_D - LOWER_TOP) * PX }} />}
        <Breeze island="farm" scene={scene} rain={rain} />
        {/* 왼쪽은 과수원섬, 오른쪽은 광장섬. 덧댄 하늘까지 뒤집어 가며 이어 붙인다. */}
        {bridge && SPANS.map((k) => <Image key={k} source={bridgeImages[scene]} contentFit="fill" style={[styles.bridge, { left: -k * 47 * PX }, k % 2 === 1 && styles.flip]} />)}
        {plaza && SPANS.map((k) => (
          <Image key={k} source={bridgeImages[scene]} contentFit="fill" style={[styles.bridge, { left: (432 + k * 47) * PX }, k % 2 === 0 && styles.flip]} />
        ))}
        <GroundLife tier={estateOf(rank)} theme={theme} fallDy={lower ? LOWER_D : 0} />
      </View>
      <Barn scene={scene} source={art.barn[scene]} style={[barn, barnDown && { transform: [{ translateY: 2 }] }]} />
      <View style={[shop, shopDown && { transform: [{ translateY: 2 }] }]} pointerEvents="none">
        <Image source={workshopArt(theme, !workshopOpen)[scene === 'winter' ? 'winter' : scene === 'autumn' ? 'autumn' : 'green']} contentFit="fill" style={StyleSheet.absoluteFill} />
        {!workshopOpen && <WindowZap />}
        <T bold style={[styles.shopTitle, !workshopOpen && { color: '#ff5a4a' }]}>{workshopOpen ? '공방' : '1000G'}</T>
      </View>
      <Board crops={boardCrops} source={art.board} style={[board, boardDown && { transform: [{ translateY: 2 }] }]} />
      {decoSlots.map((id, i) => id && (i < DECO_TARGETS.length || lower) && decoAt[i] && <Sprite key={i} name={id} style={{ position: 'absolute', left: snap(cx + (decoAt[i][0] - 240) * PX) - 24, top: snap(cy + (decoAt[i][1] - 135) * PX) - 48, zIndex: Math.round(decoAt[i][1]) }} />)}
      {CHICKENS.slice(0, chickens).map((c, i) => (
        <Roamer key={c.phase} strip={{ ...c.strip, source: chickenStrips[hens?.[i] ?? 'white'] ?? c.strip.source }} label={c.label} cx={cx} cy={cy} map={walk} near={COOPS[i]} speed={18} />
      ))}
      <Walker cx={cx} cy={cy} skin={skin} map={walk} />
      <WorldHost />
      {dog && <Roamer strip={{ ...loops.dog, source: dogStrips[dog] }} label={PUPPY.label} cx={cx} cy={cy} map={walk} speed={40} />}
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
      {onWorkshop && (
        <Pressable onPress={onWorkshop} onPressIn={() => setShopDown(true)} onPressOut={() => setShopDown(false)} hitSlop={4} accessibilityRole="button" accessibilityLabel="연금술 공방" style={[shop, styles.top]} />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  /** 농부 · 동물보다 늘 위 (누르는 자리). */
  top: { zIndex: 1000 },
  mailCount: { position: 'absolute', right: -10, top: -10, width: 11 * PX, height: 11 * PX, alignItems: 'center', justifyContent: 'center' },
  flip: { transform: [{ scaleX: -1 }] },
  bridge: { position: 'absolute', top: 92 * PX, width: 48 * PX, height: 36 * PX },
  boardTitle: { position: 'absolute', left: 0, right: 0, top: 1, textAlign: 'center', fontSize: 11, lineHeight: 15, color: '#fff6da', textShadowColor: '#503427', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  shopTitle: { position: 'absolute', left: 0, right: 0, top: 30 * PX, textAlign: 'center', fontSize: 11, lineHeight: 14, color: '#fff6da', textShadowColor: '#3a2016', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  barnTitle: { position: 'absolute', left: 0, right: 0, top: 16 * PX, textAlign: 'center', fontSize: 11, lineHeight: 14, color: '#fff6da', textShadowColor: '#3a2016', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  shadow: { position: 'absolute', left: 4, right: 4, bottom: -2, height: 4, backgroundColor: 'rgba(74,42,44,0.3)' },
})

/** 얕게 같은지: 배열 · 객체는 한 겹 안까지 본다. 누르는 일 (함수) 은 상태를 바꾸는 setter 뿐이라 바뀌어도 같다고 본다. */
const same = (a: unknown, b: unknown): boolean => {
  if (a === b) return true
  if (typeof a === 'function' && typeof b === 'function') return true
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => v === b[i])
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a)
    return ka.length === Object.keys(b).length && ka.every((k) => (a as Record<string, unknown>)[k] === (b as Record<string, unknown>)[k])
  }
  return false
}
/** 농장 마당: 밭을 누를 때마다 게임 화면 전체가 다시 그려지는데, 마당은 보이는 게 바뀔 때만 다시 그린다 (렉 줄이기). */
export default memo(Farmyard, (p, n) => (Object.keys({ ...p, ...n }) as (keyof Props)[]).every((k) => same(p[k], n[k])))
