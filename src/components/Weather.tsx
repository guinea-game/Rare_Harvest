import { memo } from 'react'
import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion, type SharedValue } from 'react-native-reanimated'
import { boltImage, clouds, loops, rainbowImage, rainSheet, seasonSheets, type Island } from '../assets'
import type { Special } from '../game/weather'
import { BG_H, BG_W, PX, snap } from '../theme'
import { PixelStrip } from './PixelStrip'
import { useLoop } from './useLoop'

/** 위아래로 이어지는 그림을 끝없이 내린다. slant: 한 장 내려오는 동안 왼쪽으로 밀리는 거리, sway: 좌우로 흔들리는 폭. */
function Falling({ source, ms, left, height, slant = 0, sway = 0, opacity = 1, smooth = false }: { source: number; ms: number; left: number; height: number; slant?: number; sway?: number; opacity?: number; /** 그림 칸(2pt) 단위로 끊지 않고 부드럽게 (천천히 내리는 눈: 끊으면 몇 프레임마다 덜컥거린다). */ smooth?: boolean }) {
  const t = useLoop(ms, !useReducedMotion())
  const a = useAnimatedStyle(() => {
    const q = smooth ? (v: number) => v : snap
    return { transform: [{ translateX: -q(t.value * slant) + q(Math.sin(t.value * Math.PI * 4) * sway) }, { translateY: q(t.value * BG_H) - BG_H }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', top: 0, left: left - 20, opacity }, a]}>
      {Array.from({ length: Math.ceil(height / BG_H) + 1 }, (_, i) => (
        <View key={i} style={{ flexDirection: 'row', marginLeft: -i * slant }}>
          <Image source={source} contentFit="fill" style={{ width: BG_W, height: BG_H }} />
          <Image source={source} contentFit="fill" style={{ width: BG_W, height: BG_H }} />
        </View>
      ))}
    </Animated.View>
  )
}

/** 빗줄기 겹: 한 번 내려오는 데 걸리는 시간(서로 나눠떨어지지 않게), 옆으로 비킨 거리, 진하기. */
const RAIN_LAYERS = [
  { ms: 1930, dx: 211, opacity: 0.4 },
  { ms: 1370, dx: 67, opacity: 0.6 },
]

/** 꽃잎 그림 (season_spring.png 에서 꽃잎 하나만 오려 쓴다): 그림 속 자리 · 크기 (원본 px, 4배 그림). */
const PETAL_CUTS = [
  { x: 436, y: 52, w: 12, h: 8 },
  { x: 164, y: 92, w: 12, h: 12 },
]
/**
 * 꽃잎 무리: 화면 가로 자리(0~1), 퍼진 폭, 꽃잎 수, 한 바퀴(ms), 그중 떨어지는 동안의 몫.
 * 무리마다 한 바퀴가 서로 나눠떨어지지 않아, 여기저기서 다른 때에 한 줌씩 흩날리고 나머지 동안은 비어 있다.
 */
const PETAL_GROUPS = [
  { at: 0.12, spread: 0.1, n: 5, ms: 17300, fall: 0.62 },
  { at: 0.3, spread: 0.08, n: 4, ms: 21100, fall: 0.5 },
  { at: 0.47, spread: 0.12, n: 6, ms: 19700, fall: 0.56 },
  { at: 0.63, spread: 0.07, n: 3, ms: 25300, fall: 0.42 },
  { at: 0.79, spread: 0.1, n: 5, ms: 23900, fall: 0.47 },
  { at: 0.93, spread: 0.06, n: 3, ms: 28700, fall: 0.38 },
]

/** 꽃잎 한 장: 무리 시계를 따라 자기 차례에 위에서 아래로 흩날리고, 다 내려오면 다음 차례까지 쉰다. */
function Petal({ t, x, y0, h, ph, fall, drift, sway, cut }: { t: SharedValue<number>; x: number; y0: number; h: number; ph: number; fall: number; drift: number; sway: number; cut: (typeof PETAL_CUTS)[number] }) {
  const a = useAnimatedStyle(() => {
    const u = ((t.value + ph) % 1) / fall // 0~1 떨어지는 동안, 1 넘으면 쉰다
    if (u > 1) return { opacity: 0, transform: [{ translateX: 0 }, { translateY: -40 }] }
    return {
      opacity: 1,
      transform: [{ translateX: -u * drift + Math.sin(u * Math.PI * 3 + ph * 9) * sway }, { translateY: y0 + u * (h + 60) - 30 }],
    }
  })
  const k = BG_W / 1920
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: x, top: 0, width: cut.w * k, height: cut.h * k, overflow: 'hidden' }, a]}>
      <Image source={seasonSheets.spring} contentFit="fill" style={{ position: 'absolute', left: -cut.x * k, top: -cut.y * k, width: BG_W, height: BG_H }} />
    </Animated.View>
  )
}

function PetalGroup({ g, gi, w, h }: { g: (typeof PETAL_GROUPS)[number]; gi: number; w: number; h: number }) {
  const t = useLoop(g.ms, true)
  return Array.from({ length: g.n }, (_, j) => {
    const r = ((j * 7 + gi * 3) % 11) / 10 - 0.5 // -0.5 ~ 0.5
    return (
      <Petal
        key={j}
        t={t}
        x={(g.at + r * g.spread * 2) * w}
        y0={((j * 37 + gi * 13) % 70) - 20}
        h={h}
        ph={(gi * 0.23 + j * 0.035) % 1}
        fall={g.fall}
        drift={90 + ((j * 29) % 60)}
        sway={8 + ((j * 5) % 7)}
        cut={PETAL_CUTS[(j + gi) % PETAL_CUTS.length]}
      />
    )
  })
}

/** 봄 꽃잎: 화면 전체에 고르게 내리지 않고, 여기저기서 다른 때에 한 줌씩 흩날린다. */
function Petals({ w, h }: { w: number; h: number }) {
  if (useReducedMotion()) return null
  return PETAL_GROUPS.map((g, gi) => <PetalGroup key={gi} g={g} gi={gi} w={w} h={h} />)
}

/**
 * 함박눈 겹: 한 번 내려오는 시간(서로 나눠떨어지지 않게, 천천히), 옆으로 비킨 거리, 내려오며 밀리는 거리, 진하기. 좌우로 흔들지 않고 비스듬히 곧게 내린다.
 * 같은 눈 그림이라도 속도 · 자리가 어긋나 합쳐진 무늬가 짧게 되감기는 게 보이지 않는다.
 */
const SNOW_LAYERS = [
  { ms: 10300, dx: 0, slant: 130, opacity: 0.6 },
  { ms: 7300, dx: 211, slant: 190, opacity: 0.8 },
  { ms: 5300, dx: 97, slant: 240, opacity: 1 },
]

/**
 * 빗방울이 튀는 자리 (배경 그림 기준 원본 px, 80×40 조각의 왼쪽 위). 섬마다 모든 계절 · 단계의 그림에서 땅인 곳만 골랐다
 * (섬 그림이 비어 있는 하늘에는 튀지 않게). 조각마다 튀는 그림의 다른 부분을 보여 줘 같은 무늬가 겹치지 않는다.
 */
const SPLASH_AT: Record<Island, [number, number][]> = {
  farm: [[200, 130], [30, 110], [370, 110], [110, 195], [290, 195]],
  plaza: [[200, 130], [335, 95], [65, 110], [290, 190], [125, 195]],
  orchard: [[200, 130], [65, 110], [335, 110], [275, 195], [120, 190]],
  fishery: [[200, 130], [65, 110], [335, 110], [125, 195], [280, 190]],
  mine: [[200, 130], [65, 110], [335, 110], [125, 195], [280, 190]],
  ranch: [[200, 130], [65, 110], [335, 110], [275, 195], [120, 190]],
  mill: [[200, 130], [65, 110], [335, 110], [125, 195], [280, 190]],
  castle: [[200, 130], [65, 110], [335, 110], [125, 195], [280, 190]],
  village: [[200, 130], [340, 125], [65, 110], [125, 195], [270, 195]],
  market: [[200, 130], [65, 110], [335, 110], [125, 195], [280, 190]],
  mushroom: [[200, 130], [65, 110], [335, 110], [125, 195], [280, 190]],
}
const SPLASH_W = 80
const SPLASH_H = 40

function Splashes({ island, left, top }: { island: Island; left: number; top: number }) {
  return SPLASH_AT[island].map(([x, y], i) => (
    <View key={i} style={{ position: 'absolute', left: left + x * PX, top: top + y * PX, width: SPLASH_W * PX, height: SPLASH_H * PX, overflow: 'hidden' }}>
      <PixelStrip {...loops.splash} loop phase={(i * 0.37) % 1} style={{ position: 'absolute', left: -(i % 2) * SPLASH_W * PX, top: -(Math.floor(i / 2) % 2) * SPLASH_H * PX }} />
    </View>
  ))
}

/** ms 에 한 번(보통 12초), 먼 하늘의 번개. 화면은 옅게 한 번만 밝아진다 (빠르게 깜박이지 않게). */
function Lightning({ left, top, ms = 12000 }: { left: number; top: number; ms?: number }) {
  const t = useLoop(ms, true)
  const flash = useAnimatedStyle(() => ({ opacity: t.value > 0.7 && t.value < 0.74 ? 0.22 * (1 - (t.value - 0.7) / 0.04) : 0 }))
  const bolt = useAnimatedStyle(() => ({ opacity: t.value > 0.7 && t.value < 0.718 ? 1 : 0 }))
  return (
    <>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#e8f0ff' }, flash]} />
      <Animated.View style={[{ position: 'absolute', left, top }, bolt]}>
        <Image source={boltImage} contentFit="fill" style={{ width: 60 * PX, height: 70 * PX }} />
      </Animated.View>
    </>
  )
}

const FIREFLIES = Array.from({ length: 12 }, (_, i) => ({ x: (i * 83 + 40) % 900, y: 130 + ((i * 59) % 280), ms: 5200 + (i % 5) * 900, phase: (i * 0.29) % 1 }))

function Firefly({ x, y, ms, phase }: (typeof FIREFLIES)[number]) {
  const t = useLoop(ms, !useReducedMotion())
  const a = useAnimatedStyle(() => {
    const u = (t.value + phase) % 1
    const p = u * Math.PI * 2
    return { opacity: u < 0.15 || u > 0.7 ? 0 : u < 0.25 || u > 0.6 ? 0.5 : 1, transform: [{ translateX: snap(x + Math.sin(p) * 18) }, { translateY: snap(y + Math.cos(p * 2) * 12) }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute' }, a]}>
      <View style={{ position: 'absolute', left: -4, top: -4, width: 12, height: 12, backgroundColor: 'rgba(255,214,60,0.4)' }} />
      <View style={{ width: 4, height: 4, backgroundColor: '#fffbd0' }} />
    </Animated.View>
  )
}

/** 안개: 큰 구름 조각이 섬 높이로 천천히 지나간다. */
function FogBank({ y, ms, phase, w, left }: { y: number; ms: number; phase: number; w: number; left: number }) {
  const t = useLoop(ms, !useReducedMotion())
  const span = w + 200 * PX
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: snap(((t.value + phase) % 1) * span) - 100 * PX - left }] }))
  return (
    <Animated.View style={[{ position: 'absolute', top: y, left: 0, opacity: 0.55 }, a]}>
      <Image source={clouds[0]} contentFit="fill" style={{ width: 168 * PX, height: 60 * PX }} />
    </Animated.View>
  )
}

/** 폭염: 해 둘레의 빛이 천천히 숨 쉰다. */
function HeatGlow({ left, top }: { left: number; top: number }) {
  const t = useLoop(3000, !useReducedMotion())
  const a = useAnimatedStyle(() => ({ opacity: 0.35 + 0.15 * Math.sin(t.value * Math.PI * 2) }))
  return (
    <Animated.View style={[{ position: 'absolute', left, top }, a]}>
      <View style={{ position: 'absolute', left: -40 * PX, top: -40 * PX, width: 80 * PX, height: 80 * PX, backgroundColor: 'rgba(255,200,80,0.35)' }} />
      <View style={{ position: 'absolute', left: -24 * PX, top: -24 * PX, width: 48 * PX, height: 48 * PX, backgroundColor: 'rgba(255,230,140,0.55)' }} />
    </Animated.View>
  )
}

/** 밭 위로 내리는 것: 비(+ 튀는 물방울 · 번개), 겨울이면 함박눈, 맑은 날엔 계절 입자. 특별한 날씨(폭풍 · 무지개 · 폭염 · 안개)는 그 위에 덧그린다. 터치는 그대로 흘려보낸다. */
function Weather({ rain, special, season, w, h, cx, cy, island }: { rain: boolean; special: Special | null; season: string; w: number; h: number; cx: number; cy: number; /** 지금 있는 섬: 빗방울이 이 섬 땅에만 튄다. */ island: Island }) {
  const still = useReducedMotion()
  const left = cx - BG_W / 2
  const top = cy - BG_H / 2
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none">
      {special === 'rainbow' && <Image source={rainbowImage} contentFit="fill" style={{ position: 'absolute', left: cx - 120 * PX, top: top + 2 * PX, width: 240 * PX, height: 72 * PX, opacity: 0.5 }} />}
      {special === 'heat' && (
        <>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255,140,40,0.13)' }]} />
          <HeatGlow left={cx + 190 * PX} top={top + 20 * PX} />
        </>
      )}
      {special === 'fog' && (
        <>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(232,238,246,0.3)' }]} />
          <FogBank y={top + 90 * PX} ms={70000} phase={0} w={w} left={0} />
          <FogBank y={top + 140 * PX} ms={90000} phase={0.45} w={w} left={0} />
          <FogBank y={top + 180 * PX} ms={60000} phase={0.75} w={w} left={0} />
        </>
      )}
      {special === 'storm' && <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(20,24,56,0.22)' }]} />}
      {rain && season === '겨울' ? (
        // 겨울에는 비 대신 함박눈: 먼 눈 · 중간 눈 · 가까운 눈 세 겹 (SNOW_LAYERS).
        <>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(96,116,160,0.24)' }]} />
          {SNOW_LAYERS.map((l) => (
            <Falling key={`snow-${l.ms}`} source={seasonSheets.winter} ms={l.ms} left={left - l.dx} height={h} slant={l.slant} opacity={l.opacity} smooth />
          ))}
        </>
      ) : rain ? (
        <>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(48,62,104,0.26)' }]} />
          {/* 빗줄기 두 겹: 먼 비는 느리고 옅게, 가까운 비는 조금 빠르고 진하게. 속도 · 자리가 서로 어긋나 같은 무늬가 짧게 되풀이되는 게 보이지 않는다. */}
          {RAIN_LAYERS.map((r) => (
            <Falling key={`rain-${r.ms}`} source={rainSheet} ms={special === 'storm' ? r.ms * 0.65 : r.ms} left={left - r.dx} height={h} slant={special === 'storm' ? BG_H / 2 : BG_H / 4} opacity={r.opacity} />
          ))}
          <Splashes island={island} left={left} top={top} />
          {!still && <Lightning left={cx + w * 0.16} top={-10} ms={special === 'storm' ? 4500 : 12000} />}
          {!still && special === 'storm' && <Lightning left={cx - w * 0.34} top={-20} ms={6700} />}
        </>
      ) : (
        <>
          {season === '봄' && <Petals w={w} h={h} />}
          {season === '여름' && (
            <View style={{ position: 'absolute', left, top: cy - BG_H / 2 }}>
              {FIREFLIES.map((f) => (
                <Firefly key={f.x} {...f} />
              ))}
            </View>
          )}
          {season === '가을' && <Falling key="autumn" source={seasonSheets.autumn} ms={13000} left={left} height={h} slant={160} sway={18} />}
          {season === '겨울' && <Falling key="winter" source={seasonSheets.winter} ms={15000} left={left} height={h} slant={60} sway={10} />}
        </>
      )}
    </View>
  )
}

export default memo(Weather)
