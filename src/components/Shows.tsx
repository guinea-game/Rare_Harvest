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
 * 희귀 작물 발견: 등급 세기 (spotLevel 1~4) 만큼 요란하게. 모두 도트 그림 (tools/pixel-art/spotfx.py) 을 정수배로 그린다.
 * 1 희귀: 어두워지는 화면, 도트 빛살 (미리 돌려 둔 칸을 넘겨 돈다), 후광, 떠오르는 작물, 큰 "발견!!" 글씨, 반짝이.
 * 2 전설: + 반대로 도는 가는 빛살, 충격파 고리 셋, 색종이 폭발, 화면 흔들림.
 * 3 신화: + 작물 둘레를 도는 반짝이, 후광 맥박.
 * 4 천계 · 태초 · 럭키 · 히든: + 무지개로 바뀌는 배경, 하늘에서 쏟아지는 반짝이 별, 더 큰 작물 · 글씨.
 */
export const SPOT = {
  rays: require('../../assets/pixel/spot_rays.png'),
  rays2: require('../../assets/pixel/spot_rays2.png'),
  ring: require('../../assets/pixel/spot_ring.png'),
  halo: require('../../assets/pixel/spot_halo.png'),
  twinkle: require('../../assets/pixel/spot_twinkle.png'),
}
const RAINBOW = ['#ff5a5a', '#ffb02e', '#ffe14a', '#5ad85a', '#3ab8ff', '#8a6aff', '#ff6ad8']
const INK = '#2a1426'
function RareSpotlight({ id, w, h }: { id: RareId; w: number; h: number }) {
  const r = RARES[id]
  const color = GRADES[r.grade].color
  const lv = spotLevel(r.grade)
  const total = SPOT_MS[lv]
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withTiming(1, { duration: total, easing: Easing.linear })
  }, [t, total])
  const cx = Math.round(w / 2)
  const cy = Math.round(h * 0.46)
  // 도트 한 칸의 화면 크기 (정수): 빛살 · 고리는 화면에 맞춰, 작물은 등급만큼 크게.
  const dot = Math.max(PX * 2, Math.round((Math.min(w, h) * 0.95) / 80))
  const fx = 80 * dot
  const itemDot = PX * [0, 2, 2, 3, 4][lv]
  const item = 24 * itemDot
  const fade = (v: number) => {
    'worklet'
    return v < 0.06 ? v / 0.06 : v > 0.88 ? Math.max(0, (1 - v) / 0.12) : 1
  }
  const dim = useAnimatedStyle(() => ({ opacity: fade(t.value) * [0, 0.5, 0.6, 0.66, 0.72][lv] }))
  const rainbow = useAnimatedStyle(() => ({ opacity: lv >= 4 ? fade(t.value) * 0.28 : 0, backgroundColor: RAINBOW[Math.floor(t.value * 40) % RAINBOW.length] }))
  // 처음 순간: 등급 색으로 두세 번 번쩍.
  const colorFlash = useAnimatedStyle(() => ({ opacity: t.value < 0.12 ? (Math.floor(t.value * 50) % 2 ? 0.5 : 0.1) : 0 }))
  // 빛살: 0.15 초 만에 펼쳐진다 (도트가 깨지지 않게 크기는 그대로, 보이는 만큼만 넓힌다).
  const open = (k: number) => {
    'worklet'
    return Math.min(1, t.value / 0.15) * fade(t.value) * k
  }
  const rays = useAnimatedStyle(() => ({ opacity: open(0.85) }))
  const rays2 = useAnimatedStyle(() => ({ opacity: lv >= 2 ? open(0.5) : 0 }))
  const halo = useAnimatedStyle(() => ({ opacity: fade(t.value) * (lv >= 3 ? (Math.floor(t.value * 16) % 2 ? 1 : 0.7) : 0.85) }))
  // 작물: 아래에서 튀어 올라 살짝 통통 (위치만 도트 단위로 움직인다).
  const lift = useAnimatedStyle(() => {
    const up = Math.min(1, t.value / 0.16)
    const over = 1 - (1 - up) ** 3
    const land = up >= 1 && t.value < 0.28 ? -Math.sin(((t.value - 0.16) / 0.12) * Math.PI) * 8 : 0
    const bob = Math.sin(t.value * Math.PI * 7) * 3
    const step = (v: number) => Math.round(v / itemDot) * itemDot
    return { opacity: t.value < 0.02 ? 0 : fade(t.value), transform: [{ translateY: step((1 - over) * h * 0.35 + land * itemDot + bob * itemDot * 0.5) }] }
  })
  const title = useAnimatedStyle(() => {
    const u = Math.max(0, (t.value - 0.1) / 0.1)
    const pop = u < 1 ? 0.4 + u * 0.8 + Math.sin(u * Math.PI) * 0.35 : 1.15 + (Math.floor(t.value * 12) % 2) * 0.04
    return { opacity: t.value < 0.1 ? 0 : fade(t.value), transform: [{ scale: pop }] }
  })
  const label = useAnimatedStyle(() => ({ opacity: t.value < 0.22 ? 0 : fade(t.value), transform: [{ translateY: Math.round(t.value < 0.3 ? (0.3 - t.value) * 120 : 0) }] }))
  const titleSize = [0, 32, 40, 46, 54][lv]
  const fxBox = { position: 'absolute', left: cx - fx / 2, top: cy - fx / 2 } as const
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#0a0818' }, dim]} />
      <Animated.View style={[StyleSheet.absoluteFill, rainbow]} />
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: color }, colorFlash]} />
      <Animated.View style={[fxBox, rays2]}>
        <PixelStrip source={SPOT.rays2} frames={8} fps={14} w={fx / PX} h={fx / PX} loop tint="#ffffff" />
      </Animated.View>
      <Animated.View style={[fxBox, rays]}>
        <PixelStrip source={SPOT.rays} frames={8} fps={9} w={fx / PX} h={fx / PX} loop tint={color} />
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: cx - 20 * dot, top: cy - 20 * dot }, halo]}>
        <PixelStrip source={SPOT.halo} frames={1} fps={1} w={(40 * dot) / PX} h={(40 * dot) / PX} tint={lv >= 4 ? '#ffffff' : '#fff2c0'} />
      </Animated.View>
      {lv >= 2 && [0, 1, 2].map((k) => <Shock key={k} delay={total * (0.15 + k * 0.08)} x={cx - fx / 2} y={cy - fx / 2} size={fx} color={k % 2 ? '#ffffff' : color} />)}
      <Animated.View style={[{ position: 'absolute', left: cx - item / 2, top: cy - item / 2, width: item, height: item }, lift]}>
        <Sprite name={id} size={item} />
      </Animated.View>
      {lv >= 2 && Array.from({ length: lv >= 4 ? 56 : 36 }, (_, i) => <Confetti key={i} i={i} t={t} cx={cx} cy={cy} reach={Math.min(w, h) * 0.6} dot={dot} color={lv >= 4 ? RAINBOW[i % RAINBOW.length] : i % 3 ? color : i % 2 ? '#ffffff' : '#ffe14a'} />)}
      {lv >= 3 && Array.from({ length: 10 }, (_, i) => <Orbit key={i} i={i} t={t} cx={cx} cy={cy} r={item * 0.95} dot={dot} color={i % 2 ? color : '#ffffff'} />)}
      {Array.from({ length: [0, 8, 12, 14, 18][lv] }, (_, i) => <Twinkle key={i} i={i} t={t} w={w} h={h} dot={dot} color={i % 2 ? color : '#ffffff'} fall={lv >= 4} />)}
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: Math.round(h * 0.08), alignItems: 'center' }, title]}>
        <Outlined size={titleSize} color={color}>{`${GRADES[r.grade].label} 발견!!`}</Outlined>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: cy + item / 2 + 14, alignItems: 'center' }, label]}>
        <Trim corner={2} lip={4} style={{ backgroundColor: '#fff8e6', paddingHorizontal: 18, paddingVertical: 6, alignItems: 'center', borderColor: color, borderWidth: PX }}>
          <T bold style={{ fontSize: 21, color: '#3a2416' }}>{r.name}</T>
        </Trim>
      </Animated.View>
    </View>
  )
}
/** 도트 테두리 글씨: 진한 색 글씨를 사방 (여덟 방향) 으로 한 칸씩 밀어 깔고 그 위에 본 글씨. */
export function Outlined({ size, color, children }: { size: number; color: string; children: string }) {
  const o = Math.max(2, Math.round(size / 14))
  return (
    <View>
      {[[-o, 0], [o, 0], [0, -o], [0, o], [-o, -o], [o, -o], [-o, o], [o, o], [o, o * 2]].map(([dx, dy], i) => (
        // 본 글씨와 같은 폭 (left · right 를 같이 밀어서) 으로 한 줄에 깔아야 줄바꿈이 어긋나지 않는다.
        <T key={i} bold numberOfLines={1} style={{ position: 'absolute', left: dx, right: -dx, top: dy, fontSize: size, color: INK, textAlign: 'center' }}>{children}</T>
      ))}
      <T bold numberOfLines={1} style={{ fontSize: size, color, textAlign: 'center' }}>{children}</T>
    </View>
  )
}
/** 전설 이상: 작물에서 퍼져 나가는 도트 충격파 고리 (delay 뒤에 한 번). */
function Shock({ delay, x, y, size, color }: { delay: number; x: number; y: number; size: number; color: string }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setOn(true), delay)
    return () => clearTimeout(id)
  }, [delay])
  if (!on) return null
  return <PixelStrip source={SPOT.ring} frames={8} fps={16} w={size / PX} h={size / PX} tint={color} style={{ position: 'absolute', left: x, top: y }} />
}
/** 전설 이상: 작물이 내려앉는 순간 사방으로 터지는 도트 색종이 (중력에 떨어지며 팔락인다). */
function Confetti({ i, t, cx, cy, reach, dot, color }: { i: number; t: ReturnType<typeof useSharedValue<number>>; cx: number; cy: number; reach: number; dot: number; color: string }) {
  const ang = (i * 2.399) % (Math.PI * 2)
  const sp = 0.55 + ((i * 0.37) % 1) * 0.6
  const s = (i % 3 === 0 ? 2 : 1) * dot
  const a = useAnimatedStyle(() => {
    const u = (t.value - 0.16) / 0.6
    if (u <= 0 || u >= 1) return { opacity: 0 }
    const d = (1 - (1 - u) ** 2) * reach * sp
    const flipX = Math.floor(u * 18 + i) % 2
    const grid = (v: number) => Math.round(v / dot) * dot
    return { opacity: 1 - u * 0.7, width: flipX ? s : Math.max(dot, s / 2), transform: [{ translateX: grid(cx + Math.cos(ang) * d) }, { translateY: grid(cy + Math.sin(ang) * d * 0.8 + u * u * reach * 0.9) }] }
  })
  return <Animated.View style={[{ position: 'absolute', height: s, backgroundColor: color }, a]} />
}
/** 신화 이상: 작물 둘레를 도는 도트 반짝이. */
function Orbit({ i, t, cx, cy, r, dot, color }: { i: number; t: ReturnType<typeof useSharedValue<number>>; cx: number; cy: number; r: number; dot: number; color: string }) {
  const a = useAnimatedStyle(() => {
    const ang = (i / 10) * Math.PI * 2 + t.value * Math.PI * 4
    const on = t.value > 0.16 && t.value < 0.9
    const grid = (v: number) => Math.round(v / dot) * dot
    return { opacity: on ? 1 : 0, transform: [{ translateX: grid(cx + Math.cos(ang) * r - 4.5 * dot) }, { translateY: grid(cy + Math.sin(ang) * r * 0.85 - 4.5 * dot) }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, a]}>
      <PixelStrip source={SPOT.twinkle} frames={4} fps={10} w={(9 * dot) / PX} h={(9 * dot) / PX} loop phase={i / 10} tint={color} />
    </Animated.View>
  )
}
/** 반짝이: 화면 여기저기서 번쩍 (최고 등급은 하늘에서 쏟아진다). */
function Twinkle({ i, t, w, h, dot, color, fall }: { i: number; t: ReturnType<typeof useSharedValue<number>>; w: number; h: number; dot: number; color: string; fall: boolean }) {
  const x = ((i * 0.618 + 0.1) % 1) * w
  const y0 = ((i * 0.37 + 0.15) % 1) * h * 0.8
  const a = useAnimatedStyle(() => {
    const u = (t.value - 0.12 - (i % 8) * 0.05) / 0.6
    if (u <= 0 || u >= 1) return { opacity: 0 }
    const grid = (v: number) => Math.round(v / dot) * dot
    return { opacity: 1, transform: [{ translateX: grid(x) }, { translateY: grid(fall ? -40 + u * (h + 80) : y0) }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, a]}>
      <PixelStrip source={SPOT.twinkle} frames={4} fps={8} w={(9 * dot) / PX} h={(9 * dot) / PX} loop phase={(i * 0.27) % 1} tint={fall ? RAINBOW[i % RAINBOW.length] : color} />
    </Animated.View>
  )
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
