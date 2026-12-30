import { Image } from 'expo-image'
import { useEffect, useState } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { useDusk } from './Dusk'
import { useIsleLook } from './IsleLook'
import { PinkSparkles } from './PinkLife'
import { breeze, clouds, loops } from '../assets'
import { BG_W, PX, SIDE_W, snap } from '../theme'
import { PixelStrip } from './PixelStrip'
import { useLoop } from './useLoop'

// 좌표는 모두 배경 그림(BG_W × BG_H) 기준. 구름과 새는 양옆에 덧댄 하늘까지 지나간다.
const SKY_W = BG_W + SIDE_W * 2

const CLOUDS = [
  { i: 0, w: 84, h: 30, y: 66, ms: 260000, phase: 0.15 },
  { i: 1, w: 58, h: 22, y: 104, ms: 190000, phase: 0.62 },
  { i: 2, w: 40, h: 16, y: 84, ms: 225000, phase: 0.4 },
  { i: 1, w: 58, h: 22, y: 380, ms: 155000, phase: 0.05 },
]

function Cloud({ i, w, h, y, ms, phase }: (typeof CLOUDS)[number]) {
  const t = useLoop(ms, !useReducedMotion())
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: snap(((t.value + phase) % 1) * (SKY_W + w * PX)) - w * PX - SIDE_W }] }))
  return (
    <Animated.View style={[{ position: 'absolute', top: y }, a]}>
      <Image source={clouds[i]} contentFit="fill" style={{ width: w * PX, height: h * PX }} />
    </Animated.View>
  )
}

/**
 * 가끔 지나가는 것: period 마다 한 번, 그 중 frac 만큼만 화면에 올라와 0→1 로 움직인다 (phase: 처음 언제 나올지).
 * 안 보일 때는 그리지도 계산하지도 않는다 (늘 도는 반복 애니메이션은 폰에서 무겁다).
 */
function useEpisode(period: number, frac: number, phase: number) {
  const [on, setOn] = useState(false)
  const t = useSharedValue(0)
  const dur = period * frac
  useEffect(() => {
    let id: ReturnType<typeof setTimeout>
    const start = () => {
      setOn(true)
      t.value = 0
      t.value = withTiming(1, { duration: dur, easing: Easing.linear })
      id = setTimeout(() => {
        setOn(false)
        id = setTimeout(start, period - dur)
      }, dur)
    }
    id = setTimeout(start, ((1 - phase) % 1) * period)
    return () => clearTimeout(id)
  }, [period, dur, phase, t])
  return { on, t }
}

/** 새 두 마리가 한참에 한 번 하늘을 가로지른다. */
function Bird({ y, phase }: { y: number; phase: number }) {
  const { on, t } = useEpisode(45000, 0.45, phase)
  const a = useAnimatedStyle(() => {
    const u = t.value
    return { transform: [{ translateX: snap(u * (SKY_W + 60)) - 40 - SIDE_W }, { translateY: snap(Math.sin(u * 14) * 8) }] }
  })
  if (!on) return null
  return (
    <Animated.View style={[{ position: 'absolute', top: y }, a]}>
      <PixelStrip {...loops.bird} loop phase={phase} />
    </Animated.View>
  )
}

/** 새 떼 (V 자 다섯 마리): 한참에 한 번 하늘을 가로지른다. */
const FLOCK = [[0, 0], [-14, -7], [-14, 7], [-28, -14], [-28, 14]]
function Flock({ y }: { y: number }) {
  const { on, t } = useEpisode(70000, 0.35, 0.3)
  const a = useAnimatedStyle(() => {
    const u = t.value
    return { transform: [{ translateX: snap(u * (SKY_W + 120)) - 40 - SIDE_W }, { translateY: snap(Math.sin(u * 9) * 6) }] }
  })
  if (!on) return null
  return (
    <Animated.View style={[{ position: 'absolute', top: y }, a]}>
      {FLOCK.map(([dx, dy], i) => (
        <PixelStrip key={i} {...loops.bird} loop phase={i * 0.21} style={{ position: 'absolute', left: dx * PX, top: dy * PX }} />
      ))}
    </Animated.View>
  )
}

const AIRSHIP = { source: breeze.airship, frames: 2, fps: 6, w: 30, h: 20 }
/** 작은 비행선: 아주 가끔 먼 하늘을 천천히 지나간다 (구름 뒤로). */
function Airship({ y }: { y: number }) {
  const { on, t } = useEpisode(150000, 0.5, 0.62)
  const a = useAnimatedStyle(() => {
    const u = t.value
    return { transform: [{ translateX: SKY_W - snap(u * (SKY_W + 80 * PX)) - SIDE_W }, { translateY: snap(Math.sin(u * 6) * 2) * PX }] }
  })
  if (!on) return null
  return (
    <Animated.View style={[{ position: 'absolute', top: y }, a]}>
      <PixelStrip {...AIRSHIP} loop />
    </Animated.View>
  )
}

/** 열기구: 둥실 떠오르며 바람에 흘러간다. */
function Balloon({ y }: { y: number }) {
  const { on, t } = useEpisode(210000, 0.45, 0.55)
  const a = useAnimatedStyle(() => {
    const u = t.value
    return { transform: [{ translateX: snap(u * (SKY_W + 40 * PX)) - 20 * PX - SIDE_W }, { translateY: snap((30 - u * 50 + Math.sin(u * 8) * 3) * PX) }] }
  })
  if (!on) return null
  return (
    <Animated.View style={[{ position: 'absolute', top: y }, a]}>
      <Image source={breeze.balloon} contentFit="fill" style={{ width: 20 * PX, height: 28 * PX }} />
    </Animated.View>
  )
}
/** 종이비행기: 휙 날아가며 살짝 출렁. */
function Plane({ y }: { y: number }) {
  const { on, t } = useEpisode(95000, 0.12, 0.8)
  const a = useAnimatedStyle(() => {
    const u = t.value
    return { transform: [{ translateX: snap(u * (SKY_W + 20 * PX)) - 10 * PX - SIDE_W }, { translateY: snap((Math.sin(u * 7) * 6 + u * 10) * PX) }, { rotate: `${Math.round(Math.cos(u * 7) * 2) * 6}deg` }] }
  })
  if (!on) return null
  return (
    <Animated.View style={[{ position: 'absolute', top: y }, a]}>
      <Image source={breeze.plane} contentFit="fill" style={{ width: 10 * PX, height: 7 * PX }} />
    </Animated.View>
  )
}
/** 연: 줄 끊긴 연이 흔들흔들 바람을 타고 간다. */
function Kite({ y }: { y: number }) {
  const { on, t } = useEpisode(160000, 0.3, 0.33)
  const a = useAnimatedStyle(() => {
    const u = t.value
    return { transform: [{ translateX: SKY_W - snap(u * (SKY_W + 20 * PX)) - SIDE_W }, { translateY: snap(Math.sin(u * 12) * 5 * PX) }, { rotate: `${Math.round(Math.sin(u * 16) * 2) * 5}deg` }] }
  })
  if (!on) return null
  return (
    <Animated.View style={[{ position: 'absolute', top: y }, a]}>
      <Image source={breeze.kite} contentFit="fill" style={{ width: 14 * PX, height: 30 * PX }} />
    </Animated.View>
  )
}
/** 별똥별: 해 질 녘 하늘에 가끔 반짝 긋고 지나간다 (도트 꼬리). */
function ShootingStar({ x, y, ms, phase }: { x: number; y: number; ms: number; phase: number }) {
  const { on, t } = useEpisode(ms, 0.08, phase)
  const a = useAnimatedStyle(() => {
    const u = t.value
    return { opacity: u < 0.7 ? 1 : (1 - u) / 0.3, transform: [{ translateX: snap(u * 70 * PX) }, { translateY: snap(u * 28 * PX) }] }
  })
  if (!on) return null
  return (
    <Animated.View style={[{ position: 'absolute', left: x, top: y }, a]}>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <View key={k} style={{ position: 'absolute', left: -k * 3 * PX, top: -k * 1.2 * PX, width: (k ? 2 : 3) * PX, height: (k ? 1 : 2) * PX, backgroundColor: k === 0 ? '#ffffff' : k < 3 ? '#fff4b0' : '#c8b8ff', opacity: 1 - k * 0.14 }} />
      ))}
    </Animated.View>
  )
}
const STARS_AT = [
  { x: 120, y: 30, ms: 11000, phase: 0 },
  { x: 520, y: 18, ms: 14500, phase: 0.4 },
  { x: 820, y: 44, ms: 17000, phase: 0.7 },
]

/** 하늘과 섬 사이: 구름, 새, 비행선 · 열기구 · 종이비행기 · 연, 해 질 녘엔 별똥별. */
export function SkyLife({ rain }: { rain: boolean }) {
  const still = useReducedMotion()
  const dusk = useDusk()
  const { theme } = useIsleLook()
  return (
    <>
      {theme === 'pink' && <PinkSparkles />}
      {!still && <Airship y={40} />}
      {CLOUDS.map((c) => (
        <Cloud key={c.y} {...c} />
      ))}
      {!rain && !still && (
        <>
          <Bird y={96} phase={0} />
          <Bird y={112} phase={0.975} />
          <Flock y={60} />
          <Balloon y={70} />
          <Plane y={130} />
          <Kite y={50} />
          {dusk > 0.7 && STARS_AT.map((s) => <ShootingStar key={s.x} {...s} />)}
        </>
      )}
    </>
  )
}

/**
 * 황금 새: 아주 가끔 화면을 가로지르는 반짝이는 새. 누르면 선물을 떨어뜨리고 반짝 사라진다.
 * 화면 좌표로 그린다 (게임 화면 위층). onCatch 가 true 면 잡은 것.
 */
export function GoldenBird({ w, h, onCatch }: { w: number; h: number; onCatch: () => boolean }) {
  const still = useReducedMotion()
  const [run, setRun] = useState<{ id: number; y: number; left: boolean } | null>(null)
  const [caught, setCaught] = useState<{ x: number; y: number; id: number } | null>(null)
  // 2~5분마다 한 번 날아온다.
  useEffect(() => {
    if (still || run) return
    const id = setTimeout(() => setRun({ id: Date.now(), y: h * (0.12 + Math.random() * 0.25), left: Math.random() < 0.5 }), 120000 + Math.random() * 180000)
    return () => clearTimeout(id)
  }, [run, still, h])
  return (
    <>
      {run && <GoldFlight key={run.id} {...run} w={w} onDone={() => setRun(null)} onTap={(x, y) => { if (onCatch()) { setCaught({ x, y, id: Date.now() }); setRun(null) } }} />}
      {caught && <GoldPop key={caught.id} x={caught.x} y={caught.y} />}
    </>
  )
}
function GoldFlight({ y, left, w, onDone, onTap }: { y: number; left: boolean; w: number; onDone: () => void; onTap: (x: number, y: number) => void }) {
  const t = useSharedValue(0)
  const DUR = 9000
  useEffect(() => {
    t.value = withTiming(1, { duration: DUR, easing: Easing.linear })
    const id = setTimeout(onDone, DUR)
    return () => clearTimeout(id)
  }, [t, onDone])
  const span = w + 120
  const a = useAnimatedStyle(() => {
    const x = left ? span * t.value - 60 : w + 60 - span * t.value
    return { transform: [{ translateX: x }, { translateY: y + Math.round(Math.sin(t.value * 22) * 6) }, { scaleX: left ? 1 : -1 }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: 16 * PX * 1.5, height: 10 * PX * 1.5 }, a]}>
      <Pressable
        hitSlop={18}
        accessibilityRole="button"
        accessibilityLabel="황금 새"
        onPress={(e) => onTap(e.nativeEvent.pageX, e.nativeEvent.pageY)}
        style={{ width: '100%', height: '100%' }}
      >
        <PixelStrip source={breeze.birdGold} frames={4} fps={10} w={16} h={10} loop style={{ transform: [{ scale: 1.5 }] }} />
      </Pressable>
      <Sparkle />
    </Animated.View>
  )
}
/** 황금 새 둘레에서 반짝이는 도트. */
function Sparkle() {
  const t = useLoop(700, true)
  const a = useAnimatedStyle(() => ({ opacity: t.value < 0.5 ? 1 : 0.2 }))
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: -4, top: -4, right: -4, bottom: -4 }, a]}>
      {[[0, 2], [26, 0], [30, 16], [4, 18]].map(([x, y], i) => (
        <View key={i} style={{ position: 'absolute', left: x, top: y, width: PX, height: PX, backgroundColor: '#fff4b0' }} />
      ))}
    </Animated.View>
  )
}
/** 잡았을 때: 금빛 조각이 사방으로 튄다. */
function GoldPop({ x, y }: { x: number; y: number }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.quad) })
  }, [t])
  return (
    <>
      {Array.from({ length: 12 }, (_, k) => (
        <GoldBit key={k} k={k} t={t} x={x} y={y} />
      ))}
    </>
  )
}
function GoldBit({ k, t, x, y }: { k: number; t: ReturnType<typeof useSharedValue<number>>; x: number; y: number }) {
  const ang = (k / 12) * Math.PI * 2
  const a = useAnimatedStyle(() => ({ opacity: 1 - t.value, transform: [{ translateX: x + Math.round(Math.cos(ang) * 40 * t.value) }, { translateY: y + Math.round(Math.sin(ang) * 40 * t.value + 20 * t.value * t.value) }] }))
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: 2 * PX, height: 2 * PX, backgroundColor: k % 2 ? '#ffd23a' : '#fff4b0' }, a]} />
}

const BUTTERFLIES = [
  { x: 190, y: 240, ms: 13000, phase: 0 },
  { x: 730, y: 300, ms: 16000, phase: 0.5 },
]

function Butterfly({ x, y, ms, phase }: (typeof BUTTERFLIES)[number]) {
  const t = useLoop(ms, true)
  const a = useAnimatedStyle(() => {
    const p = (t.value + phase) * Math.PI * 2
    return { transform: [{ translateX: snap(x + Math.sin(p) * 44 + Math.sin(p * 3) * 10) }, { translateY: snap(y + Math.sin(p * 2) * 24 + Math.cos(p * 5) * 8) }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute' }, a]}>
      <PixelStrip {...loops.butterfly} loop phase={phase} />
    </Animated.View>
  )
}

export function Butterflies() {
  return useReducedMotion() ? null : BUTTERFLIES.map((b) => <Butterfly key={b.x} {...b} />)
}

/** 집 단계마다 굴뚝 꼭대기 (섬 그림 기준 가운데 x, 꼭대기 y). 대저택(3)은 굴뚝이 없다. */
const CHIMNEYS: Record<string, [number, number][][]> = {
  west: [[[242, 27]], [[241, 14]], [[203, 10], [245, 10]], []],
  // 한옥은 굴뚝이 집 옆 땅에서 낮게 선다 (farm-scene/main.js 의 chimney()).
  hanok: [[[257, 66]], [[271, 64]], [[261, 61], [144, 74]], [[140, 71], [306, 71]]],
  chinese: [[[255, 66]], [[270, 64]], [[262, 61], [144, 74]], [[140, 71]]],
  wa: [[[258, 66]], [[271, 64]], [[261, 61], [144, 74]], [[140, 71], [306, 71]]],
  // 사막은 바람탑 꼭대기.
  desert: [[[257, 61]], [[271, 59]], [[261, 54], [144, 69]], [[140, 66], [306, 66]]],
  // 핑크 리본 마을: 라벤더 굴뚝 (kits/pink.js 의 farmTier).
  pink: [[[258, 66]], [[271, 64]], [[261, 61], [144, 74]], [[140, 71], [310, 71]]],
}

/** 섬 위: 굴뚝 연기, 폭포. 나비는 밭보다 위에 따로 그린다 (GameScreen). tier: 집 단계 (estateOf). */
export function GroundLife({ tier = 0, theme, fallDy = 0 }: { tier?: number; theme?: string; /** 섬이 아래로 넓어졌으면 폭포가 이만큼 아래 절벽으로 (설계 px). */ fallDy?: number }) {
  return (
    <View style={{ position: 'absolute' }}>
      {(CHIMNEYS[theme ?? 'west'] ?? CHIMNEYS.west)[tier].map(([x, y], i) => (
        <PixelStrip key={i} {...loops.smoke} loop phase={i * 0.4} style={{ position: 'absolute', left: (x - 8) * PX, top: (y - 38) * PX }} />
      ))}
      <PixelStrip {...loops.waterfall} loop style={{ position: 'absolute', left: 73 * PX, top: (197 + fallDy) * PX }} />
    </View>
  )
}
