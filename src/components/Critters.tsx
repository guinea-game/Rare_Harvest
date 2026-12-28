// 농장섬 풀밭의 작은 생물: 계절 · 비 · 노을에 맞춰 나온다 (그림은 tools/pixel-art/critters.py).
// 봄: 꿀벌 · 메뚜기 · 개구리. 여름: 파란 잠자리 · 메뚜기 · 꿀벌 · 개구리, 해 질 녘엔 반딧불이. 가을: 고추잠자리 · 갈색 메뚜기.
// 겨울: 산토끼. 비 오는 날: 달팽이 · 개구리만.
// 좌표는 섬 그림(480×270) 기준. 땅에 사는 것은 밭을 비켜 섬 양옆 풀밭과 밭 아래 풀에만 앉는다.

import { Image } from 'expo-image'
import { useEffect } from 'react'
import { View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withSequence, withTiming, type SharedValue } from 'react-native-reanimated'
import type { Look } from '../assets'
import { PX, snap } from '../theme'
import { useDuskGlow } from './Dusk'
import { useLoop } from './useLoop'

const SHEETS = {
  dragonflyBlue: { src: require('../../assets/pixel/dragonfly_blue.png'), w: 15, h: 7, n: 2 },
  dragonflyRed: { src: require('../../assets/pixel/dragonfly_red.png'), w: 15, h: 7, n: 2 },
  hopperGreen: { src: require('../../assets/pixel/hopper_green.png'), w: 11, h: 7, n: 4 },
  hopperBrown: { src: require('../../assets/pixel/hopper_brown.png'), w: 11, h: 7, n: 4 },
  bee: { src: require('../../assets/pixel/bee.png'), w: 9, h: 7, n: 2 },
  frog: { src: require('../../assets/pixel/frog.png'), w: 12, h: 8, n: 4 },
  snail: { src: require('../../assets/pixel/snail.png'), w: 12, h: 7, n: 2 },
  hare: { src: require('../../assets/pixel/hare.png'), w: 13, h: 10, n: 4 },
}
type Sheet = (typeof SHEETS)[keyof typeof SHEETS]
type Num = Readonly<SharedValue<number>>

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const pickOther = <T,>(a: readonly T[], not: T) => {
  const rest = a.filter((x) => x !== not)
  return rest[Math.floor(Math.random() * rest.length)] ?? not
}

/** 띠 그림에서 frame 번째 칸만 보여 준다. 발(아래 가운데)이 (x, y) 에 오고, flip 이면 왼쪽을 본다. */
function Body({ sheet, x, y, frame, flip, lift }: { sheet: Sheet; x: Num; y: Num; frame: Num; flip?: Num; lift?: Num }) {
  const { w, h, n, src } = sheet
  const at = useAnimatedStyle(() => ({
    zIndex: Math.round(y.value),
    transform: [{ translateX: snap(x.value * PX - (w * PX) / 2) }, { translateY: snap((y.value - h - (lift?.value ?? 0)) * PX) }, { scaleX: flip?.value ? -1 : 1 }],
  }))
  const strip = useAnimatedStyle(() => ({ transform: [{ translateX: -Math.round(frame.value) * w * PX }] }))
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: w * PX, height: h * PX, overflow: 'hidden' }, at]}>
      <Animated.View style={[{ width: w * PX * n, height: h * PX }, strip]}>
        <Image source={src} contentFit="fill" style={{ width: '100%', height: '100%' }} />
      </Animated.View>
    </Animated.View>
  )
}

/**
 * 땅에서 뛰어다니는 것 (메뚜기 · 개구리 · 산토끼): 자리에 앉아 가끔 까딱이다가, 다른 자리로 폴짝 뛴다.
 * frames: [앉기, 까딱, 웅크리기, 공중]. hops: 한 번에 뛰는 횟수 (산토끼는 깡충깡충 여러 번).
 */
type Hop = { arc: number; ms: number; rest: readonly [number, number]; twitchMs: number; hops: readonly [number, number]; turn: boolean }
/** 뛰는 버릇 (모듈 상수라 다시 그려져도 움직임이 처음부터 다시 시작하지 않는다). */
const HOPPER: Hop = { arc: 9, ms: 330, rest: [2500, 7000], twitchMs: 220, hops: [1, 1], turn: true }
const FROG: Hop = { arc: 6, ms: 380, rest: [5000, 11000], twitchMs: 700, hops: [1, 1], turn: false }
const HARE: Hop = { arc: 7, ms: 420, rest: [3000, 8000], twitchMs: 500, hops: [2, 4], turn: true }

function Jumper({ sheet, spots, start, how }: { sheet: Sheet; spots: readonly (readonly [number, number])[]; start: number; how: Hop }) {
  const { arc, ms, rest, twitchMs, hops, turn } = how
  const [sx, sy] = spots[start % spots.length]
  const x = useSharedValue(sx)
  const y = useSharedValue(sy)
  const lift = useSharedValue(0)
  const frame = useSharedValue(0)
  const flip = useSharedValue(start % 2)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    let at = spots[start % spots.length]
    const later = (f: () => void, t: number) => (timer = setTimeout(f, t))
    const idle = () => {
      // 쉬는 동안 한두 번 까딱 (더듬이 · 목 부풀리기 · 귀).
      const wait = rand(rest[0], rest[1])
      const twitchAt = wait * rand(0.3, 0.7)
      later(() => {
        frame.value = 1
        later(() => {
          frame.value = 0
          later(jump, wait - twitchAt - twitchMs)
        }, twitchMs)
      }, twitchAt)
    }
    const jump = () => {
      let left = Math.round(rand(hops[0], hops[1] + 0.99))
      const one = () => {
        const to = pickOther(spots, at)
        const [fx] = at
        const [tx, ty] = to
        if (turn && tx !== fx) flip.value = tx < fx ? 1 : 0
        frame.value = 2
        later(() => {
          frame.value = 3
          x.value = withTiming(tx, { duration: ms, easing: Easing.linear })
          y.value = withTiming(ty, { duration: ms, easing: Easing.linear })
          lift.value = withSequence(withTiming(arc, { duration: ms / 2, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: ms / 2, easing: Easing.in(Easing.quad) }))
          at = to
          later(() => {
            frame.value = 0
            left--
            if (left > 0) later(one, 120)
            else idle()
          }, ms)
        }, 160)
      }
      one()
    }
    idle()
    return () => clearTimeout(timer)
  }, [spots, start, arc, ms, rest, twitchMs, hops, turn, x, y, lift, frame, flip])
  return <Body sheet={sheet} x={x} y={y} frame={frame} flip={flip} lift={lift} />
}

/** 잠자리: 휙 날아가 멈춰 떠 있다가 (살짝 오르내리며) 또 휙. 날개는 쉬지 않고 떤다. */
function Dragonfly({ sheet, points, start }: { sheet: Sheet; points: readonly (readonly [number, number])[]; start: number }) {
  const [sx, sy] = points[start % points.length]
  const x = useSharedValue(sx)
  const y = useSharedValue(sy)
  const flip = useSharedValue(0)
  const wing = useLoop(90, true)
  const bob = useLoop(1400, true)
  // 날개 떨기와 떠 있는 동안의 오르내림은 시계에서 바로 읽는다.
  const frame = useDerivedValue<number>(() => (wing.value < 0.5 ? 0 : 1))
  const lift = useDerivedValue(() => Math.round(Math.sin(bob.value * Math.PI * 2) * 1.5))
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    let at = points[start % points.length]
    const dart = () => {
      const to = pickOther(points, at)
      const d = Math.hypot(to[0] - at[0], to[1] - at[1])
      const ms = Math.max(350, d * 4)
      flip.value = to[0] < at[0] ? 1 : 0
      x.value = withTiming(to[0], { duration: ms, easing: Easing.out(Easing.cubic) })
      y.value = withTiming(to[1], { duration: ms, easing: Easing.out(Easing.cubic) })
      at = to
      timer = setTimeout(dart, ms + rand(1200, 3800))
    }
    timer = setTimeout(dart, rand(600, 2400))
    return () => clearTimeout(timer)
  }, [points, start, x, y, flip])
  return <Body sheet={sheet} x={x} y={y} frame={frame} flip={flip} lift={lift} />
}

/** 꿀벌: 꽃덤불 둘레를 붕붕 맴돈다 (8자 + 잔떨림). */
function Bee({ cx, cy, ms, phase }: { cx: number; cy: number; ms: number; phase: number }) {
  const t = useLoop(ms, true)
  const wing = useLoop(80, true)
  const p = useDerivedValue(() => (t.value + phase) * Math.PI * 2)
  const x = useDerivedValue(() => Math.round(cx + Math.sin(p.value) * 14 + Math.sin(p.value * 5) * 3))
  const y = useDerivedValue(() => Math.round(cy + Math.sin(p.value * 2) * 6 + Math.cos(p.value * 7) * 2))
  const flip = useDerivedValue<number>(() => (Math.cos(p.value) < 0 ? 1 : 0))
  const frame = useDerivedValue<number>(() => (wing.value < 0.5 ? 0 : 1))
  return <Body sheet={SHEETS.bee} x={x} y={y} frame={frame} flip={flip} />
}

/** 달팽이: 비 오는 날 풀숲 가장자리를 아주 천천히 오간다. */
function Snail({ from, to, y: y0, ms, phase }: { from: number; to: number; y: number; ms: number; phase: number }) {
  const t = useLoop(ms, true)
  const step = useLoop(1200, true)
  const u = useDerivedValue(() => (t.value + phase) % 1)
  const x = useDerivedValue(() => Math.round(from + (to - from) * (u.value < 0.5 ? u.value * 2 : 2 - u.value * 2)))
  const y = useDerivedValue(() => y0)
  const flip = useDerivedValue<number>(() => (u.value < 0.5 ? 0 : 1))
  const frame = useDerivedValue<number>(() => (step.value < 0.5 ? 0 : 1))
  return <Body sheet={SHEETS.snail} x={x} y={y} frame={frame} flip={flip} />
}

/** 반딧불이: 해 질 녘에만 켜진다. 천천히 떠다니며 깜빡인다. */
function Firefly({ x: x0, y: y0, ms, phase, glow }: { x: number; y: number; ms: number; phase: number; glow: SharedValue<number> }) {
  const t = useLoop(ms, true)
  const blink = useLoop(2300 + ms / 10, true)
  const s = useAnimatedStyle(() => {
    const p = (t.value + phase) * Math.PI * 2
    const on = Math.max(0, Math.sin((blink.value + phase) * Math.PI * 2))
    return {
      opacity: Math.max(0, glow.value * 1.6 - 0.6) * on,
      transform: [{ translateX: snap((x0 + Math.sin(p) * 10) * PX) }, { translateY: snap((y0 + Math.sin(p * 2) * 6) * PX) }],
    }
  })
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: -4, top: -4, width: 10, height: 10, alignItems: 'center', justifyContent: 'center' }, s]}>
      <View style={{ position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: '#e8ff70', opacity: 0.35 }} />
      <View style={{ width: 4, height: 4, backgroundColor: '#f6ffb0' }} />
    </Animated.View>
  )
}

// ---------- 자리 (섬 그림 기준) ----------
const LEFT = [[48, 124], [62, 140], [80, 130], [58, 160], [84, 152], [72, 172]] as const
const RIGHT = [[386, 112], [402, 128], [390, 146], [412, 140], [396, 166], [420, 178]] as const
const POND = [[122, 202], [140, 204], [128, 198]] as const
const SKY = [[140, 120], [200, 108], [300, 116], [352, 140], [118, 162], [260, 150], [384, 170], [180, 184], [330, 188]] as const
const FLIES = [[60, 140], [92, 168], [402, 132], [420, 170], [150, 200], [330, 200], [240, 104], [300, 196]] as const

function Fireflies() {
  const glow = useDuskGlow()
  return FLIES.map(([x, y], i) => <Firefly key={i} x={x} y={y} ms={5200 + i * 700} phase={i * 0.37} glow={glow} />)
}

export function Critters({ scene, rain }: { scene: Look; rain: boolean }) {
  if (useReducedMotion()) return null
  if (scene === 'winter')
    return (
      <>
        <Jumper sheet={SHEETS.hare} spots={LEFT} start={1} how={HARE} />
        <Jumper sheet={SHEETS.hare} spots={RIGHT} start={3} how={HARE} />
      </>
    )
  const frog = <Jumper sheet={SHEETS.frog} spots={POND} start={0} how={FROG} />
  if (rain)
    return (
      <>
        {frog}
        <Snail from={382} to={420} y={184} ms={90000} phase={0} />
        <Snail from={54} to={88} y={170} ms={110000} phase={0.4} />
      </>
    )
  const autumn = scene === 'autumn'
  const hopper = autumn ? SHEETS.hopperBrown : SHEETS.hopperGreen
  const fly = autumn ? SHEETS.dragonflyRed : SHEETS.dragonflyBlue
  return (
    <>
      <Jumper sheet={hopper} spots={LEFT} start={0} how={HOPPER} />
      {scene !== 'spring' && <Jumper sheet={hopper} spots={RIGHT} start={2} how={HOPPER} />}
      {(scene === 'green' || autumn) && <Dragonfly sheet={fly} points={SKY} start={0} />}
      {(scene === 'green' || autumn) && <Dragonfly sheet={fly} points={SKY} start={5} />}
      {autumn && <Dragonfly sheet={fly} points={SKY} start={7} />}
      {(scene === 'spring' || scene === 'green') && <Bee cx={78} cy={160} ms={7000} phase={0} />}
      {scene === 'spring' && <Bee cx={418} cy={150} ms={8200} phase={0.5} />}
      {!autumn && frog}
      {scene === 'green' && <Fireflies />}
    </>
  )
}
