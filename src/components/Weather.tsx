import { memo } from 'react'
import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated'
import { boltImage, clouds, loops, rainbowImage, rainSheet, seasonSheets, type Island } from '../assets'
import type { Special } from '../game/weather'
import { BG_H, BG_W, PX, snap } from '../theme'
import { PixelStrip } from './PixelStrip'
import { useLoop } from './useLoop'

/** 위아래로 이어지는 그림을 끝없이 내린다. slant: 한 장 내려오는 동안 왼쪽으로 밀리는 거리, sway: 좌우로 흔들리는 폭. */
function Falling({ source, ms, left, height, slant = 0, sway = 0, opacity = 1 }: { source: number; ms: number; left: number; height: number; slant?: number; sway?: number; opacity?: number }) {
  const t = useLoop(ms, !useReducedMotion())
  const a = useAnimatedStyle(() => ({
    transform: [{ translateX: -snap(t.value * slant) + snap(Math.sin(t.value * Math.PI * 4) * sway) }, { translateY: snap(t.value * BG_H) - BG_H }],
  }))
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
        // 겨울에는 비 대신 함박눈: 가까운 눈과 먼 눈 두 겹이 빠르게 내린다.
        <>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(96,116,160,0.24)' }]} />
          <Falling key="snow-far" source={seasonSheets.winter} ms={9000} left={left} height={h} slant={150} sway={8} />
          <Falling key="snow-mid" source={seasonSheets.winter} ms={6200} left={left - 170} height={h} slant={230} sway={12} />
          <Falling key="snow-near" source={seasonSheets.winter} ms={4600} left={left - 90} height={h} slant={270} sway={16} />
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
          {season === '봄' && <Falling key="spring" source={seasonSheets.spring} ms={17000} left={left} height={h} slant={120} sway={14} />}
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
