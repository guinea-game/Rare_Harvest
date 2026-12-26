import { Image } from 'expo-image'
import { View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated'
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

/** 새 두 마리가 한참에 한 번 하늘을 가로지른다. */
function Bird({ y, phase }: { y: number; phase: number }) {
  const t = useLoop(45000, true)
  const a = useAnimatedStyle(() => {
    const u = ((t.value + phase) % 1) / 0.45
    return { opacity: u < 1 ? 1 : 0, transform: [{ translateX: snap(u * (SKY_W + 60)) - 40 - SIDE_W }, { translateY: snap(Math.sin(u * 14) * 8) }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', top: y }, a]}>
      <PixelStrip {...loops.bird} loop phase={phase} />
    </Animated.View>
  )
}

/** 새 떼 (V 자 다섯 마리): 한참에 한 번 하늘을 가로지른다. */
const FLOCK = [[0, 0], [-14, -7], [-14, 7], [-28, -14], [-28, 14]]
function Flock({ y }: { y: number }) {
  const t = useLoop(70000, true)
  const a = useAnimatedStyle(() => {
    const u = ((t.value + 0.3) % 1) / 0.35
    return { opacity: u < 1 ? 1 : 0, transform: [{ translateX: snap(u * (SKY_W + 120)) - 40 - SIDE_W }, { translateY: snap(Math.sin(u * 9) * 6) }] }
  })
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
  const t = useLoop(150000, true)
  const a = useAnimatedStyle(() => {
    const u = ((t.value + 0.62) % 1) / 0.5
    return { opacity: u < 1 ? 1 : 0, transform: [{ translateX: SKY_W - snap(u * (SKY_W + 80 * PX)) - SIDE_W }, { translateY: snap(Math.sin(u * 6) * 2) * PX }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', top: y }, a]}>
      <PixelStrip {...AIRSHIP} loop />
    </Animated.View>
  )
}

/** 하늘과 섬 사이: 구름, 새. */
export function SkyLife({ rain }: { rain: boolean }) {
  const still = useReducedMotion()
  return (
    <>
      {!still && <Airship y={40} />}
      {CLOUDS.map((c) => (
        <Cloud key={c.y} {...c} />
      ))}
      {!rain && !still && (
        <>
          <Bird y={96} phase={0} />
          <Bird y={112} phase={0.975} />
          <Flock y={60} />
        </>
      )}
    </>
  )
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
  modern: [[[257, 66]], [[271, 64]], [[261, 61], [144, 74]], [[140, 71], [306, 71]]],
  steampunk: [[[257, 61]], [[271, 59]], [[262, 56], [144, 69]], [[140, 66], [306, 66]]],
  // 사막은 바람탑 꼭대기.
  desert: [[[257, 61]], [[271, 59]], [[261, 54], [144, 69]], [[140, 66], [306, 66]]],
}

/** 섬 위: 굴뚝 연기, 폭포. 나비는 밭보다 위에 따로 그린다 (GameScreen). tier: 집 단계 (estateOf). */
export function GroundLife({ tier = 0, theme }: { tier?: number; theme?: string }) {
  return (
    <View style={{ position: 'absolute' }}>
      {(CHIMNEYS[theme ?? 'west'] ?? CHIMNEYS.west)[tier].map(([x, y], i) => (
        <PixelStrip key={i} {...loops.smoke} loop phase={i * 0.4} style={{ position: 'absolute', left: (x - 8) * PX, top: (y - 38) * PX }} />
      ))}
      <PixelStrip {...loops.waterfall} loop style={{ position: 'absolute', left: 73 * PX, top: 197 * PX }} />
    </View>
  )
}
