import { useEffect, useState, type RefObject } from 'react'
import { StyleSheet, View, type HostInstance } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated'
import { loops } from '../assets'
import { GRADES, RARES, SPOT_MS, spotLevel, type RareId } from '../game/data'
import Sprite from './Sprite'
import type { Show } from '../game/useFarmGame'
import { PX, snap } from '../theme'
import { Effect, PixelStrip } from './PixelStrip'
import PopIn from './PopIn'
import T from './T'
import Trim from './Trim'

/** active 가 켜지면 농장이 px 단위로 짧게 흔들린다. */
export function useShake(active: boolean) {
  const reduce = useReducedMotion()
  const s = useSharedValue(0)
  useEffect(() => {
    if (active && !reduce) s.value = withSequence(withTiming(1, { duration: 0 }), withTiming(0, { duration: 620, easing: Easing.linear }))
  }, [active, reduce, s])
  return useAnimatedStyle(() => {
    const step = Math.floor(s.value * 14)
    return { transform: [{ translateX: step ? (step % 2 ? 1 : -1) * snap(s.value * 8) : 0 }, { translateY: step ? (step % 3 ? -1 : 1) * snap(s.value * 4) : 0 }] }
  })
}

const COINS = 9
const COIN = 13 * PX

/** 아래에서 튀어 올라 잠깐 흩어졌다가 재산 칸으로 빨려 들어가는 동전 하나. */
function Coin({ i, from, to }: { i: number; from: { x: number; y: number }; to: { x: number; y: number } }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withDelay(i * 45, withTiming(1, { duration: 820, easing: Easing.linear }))
  }, [t, i])
  const side = (i - (COINS - 1) / 2) * 20
  const up = 60 + ((i * 37) % 40)
  const a = useAnimatedStyle(() => {
    const u = t.value
    const burst = Math.min(1, u / 0.4)
    const fly = Math.max(0, (u - 0.4) / 0.6) ** 2
    const bx = from.x + side * burst
    const by = from.y - up * (1 - (1 - burst) ** 2)
    return { opacity: u > 0 && u < 1 ? 1 : 0, transform: [{ translateX: snap(bx + (to.x - bx) * fly) }, { translateY: snap(by + (to.y - by) * fly) }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', left: -COIN / 2, top: -COIN / 2 }, a]}>
      <PixelStrip {...loops.coin} loop phase={(i * 0.3) % 1} />
    </Animated.View>
  )
}

function CoinFlight({ w, h, scale, goldRef }: { w: number; h: number; scale: number; goldRef: RefObject<HostInstance | null> }) {
  const [to, setTo] = useState<{ x: number; y: number } | null>(null)
  useEffect(() => {
    goldRef.current?.measureInWindow((x, y, _w, height) => setTo({ x: x / scale + 4, y: (y + height / 2) / scale }))
  }, [goldRef, scale])
  if (!to) return null
  return Array.from({ length: COINS }, (_, i) => <Coin key={i} i={i} from={{ x: w / 2, y: h * 0.72 }} to={to} />)
}

/** 전설 이상 발견: 화면이 하얗게 번쩍였다 사라지고, 등급 색 반짝이가 화면 가득 흩어져 떨어진다. */
const SPARKLES = 26
function Glory({ w, h, color }: { w: number; h: number; color: string }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withTiming(1, { duration: 1500, easing: Easing.linear })
  }, [t])
  const flash = useAnimatedStyle(() => ({ opacity: t.value < 0.06 ? t.value / 0.06 * 0.7 : Math.max(0, 0.7 - (t.value - 0.06) * 2.2) }))
  return (
    <>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#fffbe8' }, flash]} />
      {Array.from({ length: SPARKLES }, (_, i) => (
        <Sparkle key={i} i={i} t={t} w={w} h={h} color={i % 3 ? color : '#ffffff'} />
      ))}
    </>
  )
}
function Sparkle({ i, t, w, h, color }: { i: number; t: ReturnType<typeof useSharedValue<number>>; w: number; h: number; color: string }) {
  const x = ((i * 0.618) % 1) * w
  const y0 = ((i * 0.37) % 1) * h * 0.6
  const s = (i % 3 === 0 ? 3 : 2) * PX
  const a = useAnimatedStyle(() => {
    const u = Math.max(0, t.value - (i % 7) * 0.03)
    const blink = Math.floor(u * 14 + i) % 2
    return { opacity: u > 0 && u < 0.95 ? (blink ? 1 : 0.4) * (1 - u) : 0, transform: [{ translateX: snap(x + Math.sin(u * 6 + i) * 10) }, { translateY: snap(y0 + u * h * 0.35) }] }
  })
  return <Animated.View style={[{ position: 'absolute', width: s, height: s, backgroundColor: color }, a]} />
}

/**
 * 희귀 작물 발견: 등급 세기 (spotLevel 1~4) 만큼 요란하게.
 * 1 희귀: 어두워지는 화면, 빛살, 떠오르는 작물, 이름 패널, 큰 "발견!" 글씨.
 * 2 전설: + 반대로 도는 두 번째 빛살, 충격파 고리, 색종이 폭발, 화면 흔들림.
 * 3 신화: + 작물이 한 바퀴 돌며 착지, 빛 고리 맥박, 도는 반짝이.
 * 4 천계 · 태초 · 럭키 · 히든: + 무지개로 바뀌는 배경, 하늘에서 쏟아지는 별, 더 큰 글씨.
 */
const RAYS = 14
const RAINBOW = ['#ff5a5a', '#ffb02e', '#ffe14a', '#5ad85a', '#3ab8ff', '#8a6aff', '#ff6ad8']
function RareSpotlight({ id, w, h }: { id: RareId; w: number; h: number }) {
  const r = RARES[id]
  const color = GRADES[r.grade].color
  const lv = spotLevel(r.grade)
  const total = SPOT_MS[lv]
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withTiming(1, { duration: total, easing: Easing.linear })
  }, [t, total])
  const cx = w / 2, cy = h * 0.46
  const size = Math.min(w, h) * [0, 0.24, 0.28, 0.32, 0.36][lv]
  const fade = (v: number) => {
    'worklet'
    return v < 0.06 ? v / 0.06 : v > 0.88 ? Math.max(0, (1 - v) / 0.12) : 1
  }
  const dim = useAnimatedStyle(() => ({ opacity: fade(t.value) * [0, 0.45, 0.55, 0.62, 0.7][lv] }))
  const rainbow = useAnimatedStyle(() => ({ opacity: lv >= 4 ? fade(t.value) * 0.28 : 0, backgroundColor: RAINBOW[Math.floor(t.value * 40) % RAINBOW.length] }))
  const colorFlash = useAnimatedStyle(() => ({ opacity: t.value < 0.12 ? (Math.floor(t.value * 50) % 2 ? 0.45 : 0.1) : 0 }))
  const rays = useAnimatedStyle(() => ({ opacity: fade(t.value) * 0.6, transform: [{ rotate: `${t.value * 160}deg` }, { scale: 0.4 + Math.min(1, t.value / 0.15) * 0.9 }] }))
  const rays2 = useAnimatedStyle(() => ({ opacity: lv >= 2 ? fade(t.value) * 0.45 : 0, transform: [{ rotate: `${-t.value * 220 + 13}deg` }, { scale: 0.5 + Math.min(1, t.value / 0.15) * 1.1 }] }))
  const item = useAnimatedStyle(() => {
    const up = Math.min(1, t.value / 0.16)
    const over = up < 1 ? 1 - (1 - up) ** 3 : 1
    const land = up >= 1 && t.value < 0.26 ? 1 + Math.sin(((t.value - 0.16) / 0.1) * Math.PI) * 0.22 : 1
    const spin = lv >= 3 && up < 1 ? (1 - up) * 360 : Math.sin(t.value * 20) * 3
    const bob = Math.sin(t.value * Math.PI * 7) * 5
    return { opacity: fade(t.value), transform: [{ translateY: snap((1 - over) * h * 0.4 + bob) }, { scale: (0.15 + over * 0.85) * land }, { rotate: `${spin}deg` }] }
  })
  const ring = useAnimatedStyle(() => ({ opacity: lv >= 3 ? fade(t.value) * (0.5 + 0.4 * Math.sin(t.value * Math.PI * 12)) : 0, transform: [{ scale: 1 + 0.15 * Math.sin(t.value * Math.PI * 12) }] }))
  const title = useAnimatedStyle(() => {
    const u = Math.max(0, (t.value - 0.1) / 0.12)
    const pop = u < 1 ? 0.3 + u * 0.9 + Math.sin(u * Math.PI) * 0.4 : 1.2 + Math.sin(t.value * 30) * 0.03
    return { opacity: t.value < 0.1 ? 0 : fade(t.value), transform: [{ scale: pop }, { rotate: `${Math.sin(t.value * 40) * (lv >= 3 ? 3 : 1.5)}deg` }] }
  })
  const label = useAnimatedStyle(() => ({ opacity: t.value < 0.22 ? 0 : fade(t.value), transform: [{ translateY: snap(t.value < 0.3 ? (0.3 - t.value) * 160 : 0) }] }))
  const titleSize = [0, 30, 38, 44, 52][lv]
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#0a0818' }, dim]} />
      <Animated.View style={[StyleSheet.absoluteFill, rainbow]} />
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: color }, colorFlash]} />
      {[rays, rays2].map((st, k) => (
        <Animated.View key={k} style={[{ position: 'absolute', left: cx - size * 3, top: cy - size * 3, width: size * 6, height: size * 6, alignItems: 'center', justifyContent: 'center' }, st]}>
          {Array.from({ length: RAYS }, (_, i) => (
            <View key={i} style={{ position: 'absolute', width: size * (k ? 0.16 : 0.26), height: size * 6, backgroundColor: i % 2 ? color : '#fff6d0', opacity: i % 2 ? 0.55 : 0.28, transform: [{ rotate: `${(i * 180) / RAYS}deg` }] }} />
          ))}
        </Animated.View>
      ))}
      {lv >= 2 && [0, 1, 2].map((k) => <Shock key={k} k={k} t={t} cx={cx} cy={cy} size={size} color={k % 2 ? '#ffffff' : color} />)}
      <Animated.View style={[{ position: 'absolute', left: cx - size * 0.9, top: cy - size * 0.9, width: size * 1.8, height: size * 1.8, borderRadius: size, borderWidth: 5 * PX, borderColor: color }, ring]} />
      <Animated.View style={[{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size }, item]}>
        <Sprite name={id} size={size} />
      </Animated.View>
      {lv >= 2 && Array.from({ length: lv >= 4 ? 56 : 36 }, (_, i) => <Confetti key={i} i={i} t={t} cx={cx} cy={cy} reach={Math.min(w, h) * 0.6} color={lv >= 4 ? RAINBOW[i % RAINBOW.length] : i % 3 ? color : i % 2 ? '#ffffff' : '#ffe14a'} />)}
      {lv >= 3 && Array.from({ length: 12 }, (_, i) => <Orbit key={i} i={i} t={t} cx={cx} cy={cy} r={size * 1.0} color={i % 2 ? color : '#ffffff'} />)}
      {lv >= 4 && Array.from({ length: 40 }, (_, i) => <Star key={i} i={i} t={t} w={w} h={h} />)}
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: h * 0.08, alignItems: 'center' }, title]}>
        <T bold style={{ fontSize: titleSize, color, textShadowColor: '#ffffff', textShadowRadius: 0, textShadowOffset: { width: 3, height: 3 } }}>{GRADES[r.grade].label} 발견!!</T>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: cy + size * 0.8, alignItems: 'center' }, label]}>
        <Trim corner={2} lip={4} style={{ backgroundColor: '#fff8e6', paddingHorizontal: 18, paddingVertical: 6, alignItems: 'center', borderColor: color, borderWidth: 2 }}>
          <T bold style={{ fontSize: 21, color: '#3a2416' }}>{r.name}</T>
        </Trim>
      </Animated.View>
    </View>
  )
}
/** 전설 이상: 작물에서 퍼져 나가는 충격파 고리 (셋이 차례로). */
function Shock({ k, t, cx, cy, size, color }: { k: number; t: ReturnType<typeof useSharedValue<number>>; cx: number; cy: number; size: number; color: string }) {
  const a = useAnimatedStyle(() => {
    const u = (t.value - 0.15 - k * 0.07) / 0.35
    return { opacity: u > 0 && u < 1 ? (1 - u) * 0.9 : 0, transform: [{ scale: 0.3 + Math.max(0, u) * 3.2 }] }
  })
  return <Animated.View style={[{ position: 'absolute', left: cx - size, top: cy - size, width: size * 2, height: size * 2, borderRadius: size, borderWidth: 4 * PX, borderColor: color }, a]} />
}
/** 전설 이상: 작물이 내려앉는 순간 사방으로 터지는 색종이 (중력에 떨어진다). */
function Confetti({ i, t, cx, cy, reach, color }: { i: number; t: ReturnType<typeof useSharedValue<number>>; cx: number; cy: number; reach: number; color: string }) {
  const ang = (i * 2.399) % (Math.PI * 2)
  const sp = 0.55 + ((i * 0.37) % 1) * 0.6
  const s = (i % 3 === 0 ? 5 : 3) * PX
  const a = useAnimatedStyle(() => {
    const u = (t.value - 0.16) / 0.6
    if (u <= 0 || u >= 1) return { opacity: 0 }
    const d = (1 - (1 - u) ** 2) * reach * sp
    return { opacity: 1 - u * 0.8, transform: [{ translateX: snap(cx + Math.cos(ang) * d - s / 2) }, { translateY: snap(cy + Math.sin(ang) * d * 0.8 + u * u * reach * 0.9 - s / 2) }, { rotate: `${u * 720 + i * 40}deg` }] }
  })
  return <Animated.View style={[{ position: 'absolute', width: s, height: s * 0.6, backgroundColor: color }, a]} />
}
/** 신화 이상: 작물 둘레를 도는 반짝이. */
function Orbit({ i, t, cx, cy, r, color }: { i: number; t: ReturnType<typeof useSharedValue<number>>; cx: number; cy: number; r: number; color: string }) {
  const s = (i % 3 === 0 ? 5 : 3) * PX
  const a = useAnimatedStyle(() => {
    const ang = (i / 12) * Math.PI * 2 + t.value * Math.PI * 4
    const on = t.value > 0.16 && t.value < 0.9
    return { opacity: on ? (Math.floor(t.value * 30 + i) % 2 ? 1 : 0.5) : 0, transform: [{ translateX: snap(cx + Math.cos(ang) * r - s / 2) }, { translateY: snap(cy + Math.sin(ang) * r * 0.85 - s / 2) }] }
  })
  return <Animated.View style={[{ position: 'absolute', width: s, height: s, backgroundColor: color }, a]} />
}
/** 최고 등급: 하늘에서 쏟아지는 별. */
function Star({ i, t, w, h }: { i: number; t: ReturnType<typeof useSharedValue<number>>; w: number; h: number }) {
  const x = ((i * 0.618) % 1) * w
  const s = (i % 4 === 0 ? 6 : 4) * PX
  const a = useAnimatedStyle(() => {
    const u = (t.value - 0.2 - (i % 10) * 0.04) / 0.5
    if (u <= 0 || u >= 1) return { opacity: 0 }
    return { opacity: Math.floor(u * 20 + i) % 2 ? 1 : 0.6, transform: [{ translateX: snap(x + Math.sin(u * 6 + i) * 12) }, { translateY: snap(-20 + u * (h + 40)) }, { rotate: '45deg' }] }
  })
  return <Animated.View style={[{ position: 'absolute', width: s, height: s, backgroundColor: RAINBOW[i % RAINBOW.length] }, a]} />
}

/** 메뉴 창보다도 위에서 도는 화면 연출. */
export function Shows({ shows, w, h, cx, cy, scale, goldRef }: { shows: Show[]; w: number; h: number; cx: number; cy: number; scale: number; goldRef: RefObject<HostInstance | null> }) {
  const reduce = useReducedMotion()
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 55 }]} pointerEvents="none">
      {shows.map((s) => {
        if (s.kind === 'coins') return reduce ? null : <CoinFlight key={s.id} w={w} h={h} scale={scale} goldRef={goldRef} />
        if (s.kind === 'glory')
          return reduce ? null : (
            <View key={s.id} style={StyleSheet.absoluteFill}>
              {s.rare && <RareSpotlight id={s.rare} w={w} h={h} />}
              <Glory w={w} h={h} color={s.color ?? '#ffd23a'} />
            </View>
          )
        if (s.kind === 'levelUp')
          return (
            <View key={s.id} style={StyleSheet.absoluteFill}>
              <Effect name="levelUp" x={cx} y={cy + 80} />
              <PopIn style={{ position: 'absolute', left: 0, right: 0, top: cy - 34, alignItems: 'center' }}>
                <Trim corner={2} lip={4} style={{ backgroundColor: '#ffdb6c', paddingHorizontal: 18, paddingVertical: 8 }}>
                  <T bold style={{ fontSize: 20, color: '#6a3414' }}>레벨 업! Lv.{s.level}</T>
                </Trim>
              </PopIn>
            </View>
          )
        return null
      })}
    </View>
  )
}
