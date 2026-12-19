import { useRef } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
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
import { dogStrips, farmerWalks, loops, scenes, type Scene } from '../assets'
import type { DecoId, DogId, SkinId } from '../game/shop'
import { GroundLife, SkyLife } from './Ambience'
import { BG_H, BG_W, PX, snap } from '../theme'
import Sprite, { Icon } from './Sprite'
import { useLoop } from './useLoop'

/** 배경 맨 윗줄 색. */
export const SKY_TOP = '#4ba3ea'
/** 집 앞 오솔길의 발 높이 (밭 한가운데에서 위로). */
const PATH_UP = 45 * PX
/** 오솔길을 오가는 폭 (한가운데 기준 좌우). */
const WALK_SPAN = 158
const WALK_MS = 22000
const FARMER_W = 16 * PX
const FARMER_H = 22 * PX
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

export function Walker({ cx, pathY, skin }: { cx: number; pathY: number; skin: SkinId }) {
  const reduce = useReducedMotion()
  const walk = useLoop(WALK_MS, !reduce)
  const { jump, pop, poke } = useReaction()

  // 오른쪽으로 걷기 → 멈춰서 일하기 → 왼쪽으로 걷기 → 멈춰서 일하기.
  const move = useAnimatedStyle(() => ({
    transform: [
      { translateX: snap(interpolate(walk.value, [0, 0.42, 0.5, 0.92, 1], [-WALK_SPAN, WALK_SPAN, WALK_SPAN, -WALK_SPAN, -WALK_SPAN])) },
      { translateY: -snap(jump.value * 10) },
    ],
  }))
  const face = useAnimatedStyle(() => ({ transform: [{ scaleX: walk.value >= 0.5 ? -1 : 1 }] }))
  const frame = useAnimatedStyle(() => {
    const t = walk.value
    const working = (t > 0.42 && t < 0.5) || t > 0.92
    const tick = Math.floor((t * WALK_MS) / (working ? 280 : 150))
    const f = t === 0 ? 0 : working ? 4 + (tick % 2) : tick % 4
    return { transform: [{ translateX: -f * FARMER_W }] }
  })

  return (
    <Animated.View style={[{ position: 'absolute', left: snap(cx - FARMER_W / 2), top: pathY - FARMER_H, width: FARMER_W, height: FARMER_H }, move]}>
      <Pressable onPress={poke} hitSlop={14} accessibilityLabel="농부" style={StyleSheet.absoluteFill}>
        <View style={styles.shadow} />
        <Animated.View style={[{ width: FARMER_W, height: FARMER_H, overflow: 'hidden' }, face]}>
          <Animated.View style={[{ width: FARMER_W * FARMER_FRAMES, height: FARMER_H }, frame]}>
            <Image source={farmerWalks[skin]} contentFit="fill" style={{ width: '100%', height: '100%' }} />
          </Animated.View>
        </Animated.View>
      </Pressable>
      <Heart pop={pop} w={FARMER_W} />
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

/** 장식 자리 (밭 한가운데에서 장식 밑동까지). 차례는 game/shop.ts 의 DECO_SLOTS 와 같다. */
const DECO_AT = [
  [-260, -30],
  [-284, 20],
  [-260, 68],
  [260, -30],
  [284, 20],
  [260, 68],
]

/** (cx, cy): 밭 한가운데. 배경은 여기에 맞춰 놓이고 남는 가장자리는 잘린다. */
type Props = { rain: boolean; scene: Scene; w: number; cx: number; cy: number; decoSlots: (DecoId | null)[]; chickens: number; /** 함께 다니는 강아지 (없으면 null). */ dog: DogId | null; skin: SkinId; /** 배경 그림이 모두 준비되면 한 번 이상 불린다. */ onReady?: () => void }

export default function Farmyard({ rain, scene, w, cx, cy, decoSlots, chickens, dog, skin, onReady }: Props) {
  // 배경보다 넓은 화면에서는 정수배로 키운다.
  const k = Math.ceil(Math.max(1, w / BG_W) - 0.001)
  const loaded = useRef(new Set<string>())
  const onLoad = (layer: string) => {
    loaded.current.add(layer)
    if (loaded.current.size === (k === 1 ? 2 : 1)) onReady?.()
  }
  const frame = { position: 'absolute', left: cx - (BG_W * k) / 2, top: cy - (BG_H * k) / 2, width: BG_W * k, height: BG_H * k } as const
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden', backgroundColor: SKY_TOP }]} pointerEvents="box-none">
      <Image source={scenes[scene].back} onLoad={() => onLoad('back')} contentFit="fill" style={frame} pointerEvents="none" />
      {k === 1 && (
        <View style={frame} pointerEvents="none">
          <SkyLife rain={rain} />
          <Image source={scenes[scene].front} onLoad={() => onLoad('front')} contentFit="fill" style={StyleSheet.absoluteFill} />
          <GroundLife butterflies={!rain && scene !== 'winter'} />
        </View>
      )}
      {decoSlots.map((id, i) => id && <Sprite key={i} name={id} style={{ position: 'absolute', left: cx + DECO_AT[i][0] - 24, top: cy + DECO_AT[i][1] - 48 }} />)}
      {k === 1 && (
        <>
          {CHICKENS.slice(0, chickens).map((c) => (
            <Critter key={c.phase} {...c} cx={cx} cy={cy} />
          ))}
          <Walker cx={cx} pathY={cy - PATH_UP} skin={skin} />
          {dog && <Critter {...PUPPY} strip={{ ...loops.dog, source: dogStrips[dog] }} cx={cx} cy={cy} />}
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  shadow: { position: 'absolute', left: 4, right: 4, bottom: -2, height: 4, backgroundColor: 'rgba(74,42,44,0.3)' },
})
