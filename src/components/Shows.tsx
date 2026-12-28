import { useEffect, useState, type RefObject } from 'react'
import { StyleSheet, View, type HostInstance } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated'
import { loops } from '../assets'
import { GRADES, RARES, gradeRank, type RareId } from '../game/data'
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
 * 희귀 작물 발견 (전설 이상): 화면이 살짝 어두워지고 등급 색 빛살이 도는 가운데, 작물이 아래에서 떠올라 커지며 이름이 뜬다.
 * 신화 이상은 더 오래 머물고 (3초), 빛 고리가 맥박치며 반짝이가 작물 둘레를 돈다.
 */
const RAYS = 12
function RareSpotlight({ id, w, h }: { id: RareId; w: number; h: number }) {
  const r = RARES[id]
  const color = GRADES[r.grade].color
  const grand = gradeRank(r.grade) >= gradeRank(5)
  const total = grand ? 3000 : 2200
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withTiming(1, { duration: total, easing: Easing.linear })
  }, [t, total])
  const cx = w / 2, cy = h * 0.42
  const size = Math.min(w, h) * (grand ? 0.26 : 0.22)
  // 0~0.18 떠오름 · 그 뒤 머묾 · 0.85~1 사라짐
  const fade = (v: number) => {
    'worklet'
    return v < 0.08 ? v / 0.08 : v > 0.85 ? Math.max(0, (1 - v) / 0.15) : 1
  }
  const dim = useAnimatedStyle(() => ({ opacity: fade(t.value) * (grand ? 0.55 : 0.4) }))
  const rays = useAnimatedStyle(() => ({ opacity: fade(t.value) * 0.55, transform: [{ rotate: `${t.value * (grand ? 140 : 90)}deg` }, { scale: 0.6 + Math.min(1, t.value / 0.2) * 0.6 }] }))
  const item = useAnimatedStyle(() => {
    const up = Math.min(1, t.value / 0.18)
    const ease = 1 - (1 - up) ** 3
    const bob = Math.sin(t.value * Math.PI * 6) * 4
    const pop = up >= 1 && t.value < 0.26 ? 1 + Math.sin(((t.value - 0.18) / 0.08) * Math.PI) * 0.12 : 1
    return {
      opacity: fade(t.value),
      transform: [{ translateY: snap((1 - ease) * h * 0.35 + bob) }, { scale: (0.4 + ease * 0.6) * pop }, { rotate: `${up < 1 ? (1 - up) * -20 : Math.sin(t.value * 18) * 2}deg` }],
    }
  })
  const ring = useAnimatedStyle(() => ({ opacity: grand ? fade(t.value) * (0.5 + 0.4 * Math.sin(t.value * Math.PI * 10)) : 0, transform: [{ scale: 1 + 0.12 * Math.sin(t.value * Math.PI * 10) }] }))
  const label = useAnimatedStyle(() => ({ opacity: t.value < 0.2 ? 0 : fade(t.value), transform: [{ translateY: snap(t.value < 0.28 ? (0.28 - t.value) * 120 : 0) }] }))
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#0a0818' }, dim]} />
      <Animated.View style={[{ position: 'absolute', left: cx - size * 2, top: cy - size * 2, width: size * 4, height: size * 4, alignItems: 'center', justifyContent: 'center' }, rays]}>
        {Array.from({ length: RAYS }, (_, i) => (
          <View key={i} style={{ position: 'absolute', width: size * 0.22, height: size * 4, backgroundColor: i % 2 ? color : '#fff6d0', opacity: i % 2 ? 0.55 : 0.3, transform: [{ rotate: `${(i * 180) / RAYS}deg` }] }} />
        ))}
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: cx - size * 0.85, top: cy - size * 0.85, width: size * 1.7, height: size * 1.7, borderRadius: size, borderWidth: 4 * PX, borderColor: color }, ring]} />
      <Animated.View style={[{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size }, item]}>
        <Sprite name={id} size={size} />
      </Animated.View>
      {grand && Array.from({ length: 10 }, (_, i) => <Orbit key={i} i={i} t={t} cx={cx} cy={cy} r={size * 0.95} color={i % 2 ? color : '#ffffff'} />)}
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: cy + size * 0.75, alignItems: 'center' }, label]}>
        <Trim corner={2} lip={4} style={{ backgroundColor: '#fff8e6', paddingHorizontal: 16, paddingVertical: 6, alignItems: 'center' }}>
          <T bold style={{ fontSize: 13, color }}>{GRADES[r.grade].label}</T>
          <T bold style={{ fontSize: 19, color: '#3a2416' }}>{r.name}</T>
        </Trim>
      </Animated.View>
    </View>
  )
}
/** 신화 이상: 작물 둘레를 도는 반짝이. */
function Orbit({ i, t, cx, cy, r, color }: { i: number; t: ReturnType<typeof useSharedValue<number>>; cx: number; cy: number; r: number; color: string }) {
  const s = (i % 3 === 0 ? 4 : 3) * PX
  const a = useAnimatedStyle(() => {
    const ang = (i / 10) * Math.PI * 2 + t.value * Math.PI * 3
    const on = t.value > 0.18 && t.value < 0.9
    return { opacity: on ? (Math.floor(t.value * 30 + i) % 2 ? 1 : 0.5) : 0, transform: [{ translateX: snap(cx + Math.cos(ang) * r - s / 2) }, { translateY: snap(cy + Math.sin(ang) * r * 0.85 - s / 2) }] }
  })
  return <Animated.View style={[{ position: 'absolute', width: s, height: s, backgroundColor: color }, a]} />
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
