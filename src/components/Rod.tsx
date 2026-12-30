// 어장 낚싯대.
// 호수에 물고기 그림자가 헤엄친다 (클수록 좋은 등급, 물때 좋은 자리 근처엔 늘 한 마리). 호수를 누르면 농부가 가장 가까운 낚시터
// (부두 · 갈대 물가 · 바위 물가) 에 서서 누른 곳에 찌를 던지고, 찌에서 가장 가까운 그림자가 다가온다.
// 1) 입질: 찌가 톡톡 속인다 (이때 누르면 놓친다). 2) 챔질: 찌가 "퐁!" 가라앉으면 바로 누른다.
// 3) 감기: 꾹 누르면 장력이 오르고 떼면 내려간다. 장력을 적정 칸 (초록) 에 두고 누르고 있어야 물고기가 끌려온다.
//    빨간 칸 끝까지 차면 줄이 끊어지고, 너무 헐거운 채로 두면 빠져나간다. 물고기가 퍼덕이면 장력이 확 오른다.
//    다 끌어오면 물고기가 물 밖으로 튀어 올라 손에 들어온다.
// 기력은 던질 때 쓴다 (광고로 받은 무료 던지기가 있으면 그것부터). 낚싯대 등급이 오르면 챔질 틈이 길고 감는 힘이 세다.

import { Image } from 'expo-image'
import * as Haptics from 'expo-haptics'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import Animated, { cancelAnimation, Easing, interpolateColor, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { gradeRank } from '../game/data'
import { BAITS, BAIT_IDS, FISH, SPOT_IDS, hotSpot, shadowSize, struggleMs, type BaitId, type FishId, type SpotId } from '../game/fishery'
import { ROD_FLOAT, type FarmGame, type FishShadow, type RodBite } from '../game/useFarmGame'
import { sfx } from '../sfx'
import { PX, snap } from '../theme'
import { holdFarmer, placeFarmer, type Face } from './farmerGoal'
import { FloatText } from './PlotTile'
import Sprite from './Sprite'
import T from './T'
import { useLoop } from './useLoop'

const rodSheet = require('../../assets/pixel/rod.png')
const bobberSheet = require('../../assets/pixel/bobber.png')
/** 도트 그림: 물고기 그림자 다섯 크기 (칸 24×9) · 물결 다섯 칸 (칸 26×10). tools/pixel-art/fishfx.py */
const shadowSheet = require('../../assets/pixel/fish_shadow.png')
const rippleSheet = require('../../assets/pixel/ripple.png')

/**
 * 낚시터 (섬 그림 기준): 농부 발 · 바라볼 쪽 · 찌가 떨어지는 기본 물 · 다 감으면 찌가 오는 물가.
 * 발 자리는 routes.ts 의 어장 길 갈림목과 같다.
 */
const SPOTS: Record<SpotId, { feet: [number, number]; face: Face; bob: [number, number]; near: [number, number] }> = {
  dock: { feet: [248, 128], face: 'left', bob: [196, 128], near: [226, 130] },
  west: { feet: [126, 132], face: 'right', bob: [166, 136], near: [140, 134] },
  east: { feet: [374, 146], face: 'left', bob: [336, 150], near: [356, 148] },
}
/** 손 (발에서) · 낚싯대 끝 (손에서, 왼쪽을 볼 때: 내민 자세 · 치켜든 자세). 오른쪽을 보면 가로를 뒤집는다. */
const HAND: [number, number] = [-5, -10]
const TIPS: [number, number][] = [[-15, -11], [-4, -14]]

/** 호수: 섬 그림 기준 타원 (부두 포함). 그림자는 조금 안쪽에서만 헤엄치고 부두 밑은 피한다. */
const LAKE = { x: 247, y: 154, rx: 122, ry: 36 }
const inLake = (x: number, y: number, k = 1) => ((x - LAKE.x) / (LAKE.rx * k)) ** 2 + ((y - LAKE.y) / (LAKE.ry * k)) ** 2 <= 1
const onDock = (x: number, y: number) => x > 226 && x < 280 && y > 96 && y < 170
/** 낚시 대회 순위판 자리 (섬 왼쪽 위 하늘, 섬 그림 기준). */
const BOARD_AT: [number, number] = [40, 40]
/** 미끼 칸 자리 (호수 아래 왼쪽 물가, 섬 그림 기준). */
const BAIT_AT: [number, number] = [150, 196]
/** 찌가 닿는 거리 (발에서). 더 멀리 누르면 그 낚시터의 기본 자리에 던진다. */
const REACH = 80
/** 호수의 그림자 수 · 다시 나타나기까지 (ms). */
const SHADOWS = 4
const RESPAWN_MS = 2500
/** 장력 적정 구간 (이 안에서 감아야 끌려온다, 넘으면 위험, 끝까지 차면 끊어진다). */
const ZONE = [0.25, 0.8] as const
/** 감기 게이지 (도트 그림 128×18, 장력 칸은 가로 5~123 · 세로 7~13) 를 둘 자리: 섬 위 하늘, 가운데. */
const GAUGE = { w: 128, h: 18, x0: 5, x1: 123, top: 46 }
const gaugeSheet = require('../../assets/pixel/reel_gauge.png')
const needleSheet = require('../../assets/pixel/reel_needle.png')
const hookSheet = require('../../assets/pixel/reel_hook.png')

const rand = (a: number, b: number) => a + Math.random() * (b - a)
/** 호수 안 아무 데 (around 가 있으면 그 둘레 r 안). */
function lakePoint(around?: [number, number], r = 40): [number, number] {
  for (let k = 0; k < 30; k++) {
    const [x, y] = around ? [around[0] + rand(-r, r), around[1] + rand(-r / 2, r / 2)] : [rand(LAKE.x - LAKE.rx, LAKE.x + LAKE.rx), rand(LAKE.y - LAKE.ry, LAKE.y + LAKE.ry)]
    if (inLake(x, y, 0.82) && !onDock(x, y)) return [Math.round(x), Math.round(y)]
  }
  return [LAKE.x - 60, LAKE.y]
}

let onLake: ((x: number, y: number) => void) | null = null
/** 어장에서 땅을 눌렀을 때: 호수면 낚시하고 true. */
export function fishTap(x: number, y: number) {
  if (!onLake || !inLake(x, y)) return false
  onLake(x, y)
  return true
}

type Phase = 'idle' | 'cast' | 'wait' | 'bite' | 'fight' | 'land' | 'miss'
type Shade = FishShadow & { id: number; hot: boolean; start: [number, number] }
type ShadeCtl = { pos: () => [number, number]; attract: (x: number, y: number, ms: number, then: () => void) => void; hide: () => void; flee: () => void }

let shadeSeq = 0
const buzz = (f: () => Promise<void>) => {
  f().catch(() => {})
}

export function Rod({ g, cx, cy }: { g: FarmGame; cx: number; cy: number }) {
  const hot = hotSpot(g.day)
  const spawn = (isHot: boolean): Shade => ({ id: ++shadeSeq, hot: isHot, start: isHot ? lakePoint(SPOTS[hot].bob, 30) : lakePoint(), ...g.rollShadow(isHot) })
  const [shades, setShades] = useState<Shade[]>(() => Array.from({ length: SHADOWS }, (_, i) => spawn(i === 0)))
  const ctls = useRef(new Map<number, ShadeCtl>())
  const [phase, setPhase] = useState<Phase>('idle')
  const [spot, setSpot] = useState<SpotId>('dock')
  /** 찌가 떨어질 물 (누른 곳). */
  const [aim, setAim] = useState<[number, number]>(SPOTS.dock.bob)
  const [note, setNote] = useState<string | null>(null)
  const [ripple, setRipple] = useState({ n: 0, big: true })
  const [struggle, setStruggle] = useState(false)
  /** 장력 구간: 0 헐거움 · 1 적정 · 2 위험. */
  const [zone, setZone] = useState(1)
  /** 낚아 올린 물고기 (튀어 오르는 그림). */
  const [caught, setCaught] = useState<FishId | null>(null)
  const now = useRef<Phase>('idle')
  const bite = useRef<RodBite | null>(null)
  /** 찌로 다가오는 · 걸린 그림자. */
  const hooked = useRef<Shade | null>(null)
  const holding = useRef(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const loop = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  /** 찌가 날아가는 정도: 0 낚싯대 끝 ~ 1 물. */
  const fly = useSharedValue(1)
  /** 떠 있는 찌의 살랑임 · 입질 (아래로 몇 px). */
  const bob = useSharedValue(0)
  const dip = useSharedValue(0)
  /** 감기: 물고기가 끄는 쪽 (가로 px) · 감은 정도 (0 ~ 1) · 장력 (0 ~ 1) · 손이 떨리는 정도. */
  const drag = useSharedValue(0)
  const reel = useSharedValue(0)
  const tension = useSharedValue(0)
  const shake = useSharedValue(0)
  /** 낚아 올린 물고기가 튀어 오르는 정도 (0 물 ~ 1 손). */
  const jump = useSharedValue(0)
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout)
      clearInterval(loop.current)
      holdFarmer(false)
    },
    [],
  )

  const sx = (x: number) => cx + (x - 240) * PX
  const sy = (y: number) => cy + (y - 135) * PX
  const go = (p: Phase) => {
    now.current = p
    setPhase(p)
    holdFarmer(p !== 'idle')
  }
  const later = (f: () => void, ms: number) => {
    timers.current.push(setTimeout(f, ms))
  }
  const stop = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    clearInterval(loop.current)
    loop.current = undefined
  }
  const splash = (big: boolean) => setRipple((r) => ({ n: r.n + 1, big }))
  /** 걸렸던 그림자를 호수에서 빼고, 잠시 뒤 새 그림자를 띄운다. */
  const retire = (s: Shade | null) => {
    if (!s) return
    hooked.current = null
    setShades((all) => all.filter((x) => x.id !== s.id))
    setTimeout(() => setShades((all) => [...all, spawn(s.hot)]), RESPAWN_MS)
  }
  const end = () => {
    setNote(null)
    setStruggle(false)
    cancelAnimation(drag)
    drag.value = 0
    reel.value = 0
    tension.value = 0
    go('idle')
  }
  const miss = (text: string) => {
    stop()
    holding.current = false
    const s = hooked.current
    if (s) {
      ctls.current.get(s.id)?.flee()
      later(() => retire(s), 900)
    }
    setNote(text)
    go('miss')
    cancelAnimation(bob)
    cancelAnimation(drag)
    dip.value = 0
    fly.value = withTiming(0, { duration: 350 })
    buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error))
    later(end, 1300)
  }

  const cast = (at: SpotId, to: [number, number], target: Shade) => {
    const b = g.castRod(at, target)
    if (!b) return
    stop()
    bite.current = b
    hooked.current = target
    setSpot(at)
    setAim(to)
    setNote(null)
    go('cast')
    fly.value = 0
    jump.value = 0
    reel.value = 0
    tension.value = 0
    fly.value = withTiming(1, { duration: 480, easing: Easing.out(Easing.quad) })
    later(() => {
      sfx('splash')
      splash(true)
      buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
      go('wait')
      bob.value = withRepeat(withSequence(withTiming(1, { duration: 700 }), withTiming(0, { duration: 700 })), -1)
      // 그림자가 찌 쪽으로 헤엄쳐 온다 (멀면 오래, 물때 좋은 낚시터면 빨리).
      const ctl = ctls.current.get(target.id)
      const [px, py] = ctl?.pos() ?? to
      const ms = Math.min(5000, Math.max(700, Math.hypot(px - to[0], py - to[1]) * 55)) * (b.hot ? 0.6 : 1)
      const arrive = () => {
        if (now.current !== 'wait') return
        // 입질: 진짜로 물기 전에 0 ~ 3번 톡톡 건드려 본다.
        const wait = rand(600, 2200)
        const nibbles = Math.floor(Math.random() * 4)
        for (let k = 0; k < nibbles; k++) {
          later(() => {
            if (now.current !== 'wait') return
            dip.value = withSequence(withTiming(2, { duration: 60 }), withTiming(0, { duration: 140 }))
            splash(false)
            buzz(() => Haptics.selectionAsync())
          }, (wait * (k + 1)) / (nibbles + 1.3))
        }
        later(() => {
          // 퐁! 찌가 쑥 가라앉았다. 지금 챔질해야 한다.
          go('bite')
          sfx('hit')
          splash(true)
          ctls.current.get(target.id)?.hide()
          buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
          later(() => now.current === 'bite' && miss('놓쳤어요… 챔질이 늦었어요'), b.window)
        }, wait)
      }
      if (ctl) ctl.attract(to[0], to[1], ms, arrive)
      else later(arrive, ms)
    }, 480)
  }

  /** 물고기가 퍼덕이면 찌가 크게 끌려다니고, 잠잠하면 살짝. */
  const thrash = (big: boolean, rank: number) => {
    const w = big ? 8 + Math.min(10, rank) : 3
    const ms = big ? 200 : 600
    drag.value = withRepeat(withSequence(withTiming(-w, { duration: ms, easing: Easing.inOut(Easing.quad) }), withTiming(w * 0.7, { duration: ms, easing: Easing.inOut(Easing.quad) })), -1, true)
  }

  const fight = (b: RodBite) => {
    stop()
    setCaught(b.fish)
    go('fight')
    cancelAnimation(bob)
    bob.value = 0
    dip.value = 0
    const rank = gradeRank(b.grade)
    const [smin, smax] = struggleMs(rank)
    let p = 0.2
    let t = 0.35
    let wild = false
    let left = rand(700, 1400)
    let tick = 0
    let slack = 0
    let zone = -1
    setStruggle(false)
    thrash(false, rank)
    buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
    loop.current = setInterval(() => {
      const dt = 0.033
      tick++
      left -= 33
      if (left <= 0) {
        wild = !wild
        left = wild ? rand(smin, smax) : rand(800, 1800)
        setStruggle(wild)
        thrash(wild, rank)
        if (wild) buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
      }
      // 장력: 꾹 누르면 오르고, 떼면 내려간다. 물고기가 퍼덕이면 누르지 않아도 확 당긴다.
      if (holding.current) t += ((0.32 + (wild ? 0.6 * b.pull : 0)) / b.reel) * dt
      else t -= 0.45 * dt
      if (wild) t += 0.25 * b.pull * dt
      t = Math.max(0, t)
      // 거리: 누르고 있고 장력이 적정 이상이면 끌려온다 (위험 구간은 덜). 손을 떼면 물고기가 조금 (퍼덕이면 많이) 도망간다.
      if (holding.current && t >= ZONE[0]) p += (t <= ZONE[1] ? 0.45 : 0.2) * b.reel * dt
      else if (!holding.current) p -= (wild ? 0.08 * b.pull : 0.02) * dt
      // 줄이 너무 헐거운 채로 오래 두면 빠져나간다.
      slack = t < 0.12 ? slack + 33 : 0
      const z = t < ZONE[0] ? 0 : t <= ZONE[1] ? 1 : 2
      if (z !== zone) {
        zone = z
        setZone(z)
      }
      if (holding.current && tick % 5 === 0) buzz(() => Haptics.impactAsync(z === 2 ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light))
      if (holding.current && tick % 4 === 0) shake.value = withSequence(withTiming(1, { duration: 40 }), withTiming(-1, { duration: 40 }), withTiming(0, { duration: 40 }))
      reel.value = Math.max(0, Math.min(1, p))
      tension.value = Math.min(1, t)
      if (t >= 1) miss('줄이 끊어졌어요! 빨간 칸에선 손을 떼요')
      else if (p >= 1) land(b)
      else if (p <= 0) miss('물고기가 도망갔어요')
      else if (slack > 1800) miss('줄이 헐거워서 빠져나갔어요')
    }, 33)
  }

  const land = (b: RodBite) => {
    stop()
    holding.current = false
    setCaught(b.fish)
    setStruggle(false)
    retire(hooked.current)
    go('land')
    cancelAnimation(drag)
    sfx('splash')
    splash(true)
    buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
    jump.value = 0
    jump.value = withTiming(1, { duration: 650, easing: Easing.linear })
    fly.value = withTiming(0, { duration: 300 })
    // 물고기가 손에 들어온 뒤에 창고 · 발견 연출.
    later(() => g.landFish(b), 650)
    later(end, 1300)
  }

  const press = () => {
    const p = now.current
    const b = bite.current
    if (p === 'wait') return miss('너무 일찍 당겼어요!')
    if (!b) return
    if (p === 'bite') {
      holding.current = true
      return fight(b)
    }
    if (p === 'fight') holding.current = true
  }
  const release = () => {
    holding.current = false
  }

  // 호수를 누르면: 누른 곳에서 가장 가까운 낚시터에 서서 누른 곳에 던진다. 찌에서 가장 가까운 그림자가 다가온다.
  useEffect(() => {
    onLake = (x, y) => {
      if (now.current !== 'idle' || !shades.length) return
      const id = SPOT_IDS.reduce((b, k) => (Math.hypot(SPOTS[k].bob[0] - x, SPOTS[k].bob[1] - y) < Math.hypot(SPOTS[b].bob[0] - x, SPOTS[b].bob[1] - y) ? k : b))
      const p = SPOTS[id]
      // 발 쪽 물가가 아니라 바라보는 쪽 물에만 던진다.
      const ahead = (x - p.feet[0]) * (p.face === 'left' ? -1 : 1) > 8
      const to: [number, number] = ahead && Math.hypot(x - p.feet[0], y - p.feet[1]) <= REACH ? [Math.round(x), Math.round(y)] : p.bob
      const dist = (s: Shade) => {
        const [sx0, sy0] = ctls.current.get(s.id)?.pos() ?? s.start
        return Math.hypot(sx0 - to[0], sy0 - to[1])
      }
      const target = shades.reduce((b, s) => (dist(s) < dist(b) ? s : b))
      placeFarmer(p.feet[0], p.feet[1], { face: p.face, onArrive: () => cast(id, to, target) })
    }
    return () => {
      onLake = null
    }
  })

  const s = SPOTS[spot]
  const dir = s.face === 'left' ? 1 : -1
  const bent = phase === 'cast' || phase === 'fight' || phase === 'land'
  const hx = sx(s.feet[0] + HAND[0] * dir)
  const hy = sy(s.feet[1] + HAND[1])
  const tip = TIPS[bent ? 1 : 0]
  const tx = sx(s.feet[0] + (HAND[0] + tip[0]) * dir)
  const ty = sy(s.feet[1] + HAND[1] + tip[1])
  const wx = sx(aim[0])
  const wy = sy(aim[1])
  const nx = sx(s.near[0])
  const ny = sy(s.near[1])
  const sinking = phase === 'bite' || phase === 'fight'
  // 찌 자리: 낚싯대 끝에서 물까지 포물선, 물 위에선 살랑 · 입질, 감기에선 끌려다니며 물가 쪽으로 다가온다.
  const at = () => {
    'worklet'
    const u = fly.value
    const r = reel.value
    const x0 = wx + (nx - wx) * r + drag.value * PX
    const y0 = wy + (ny - wy) * r + (Math.round(bob.value) + Math.round(dip.value)) * PX
    return [tx + (x0 - tx) * u, ty + (y0 - ty) * u - Math.sin(u * Math.PI) * 18 * PX] as const
  }
  const bobber = useAnimatedStyle(() => {
    const [x, y] = at()
    return { transform: [{ translateX: snap(x - 2.5 * PX) }, { translateY: snap(y - 4 * PX) }] }
  })
  // 낚싯줄 끝 (찌 꼭대기) 과 장력 색 (팽팽할수록 노랑 → 빨강).
  const lineEnd = () => {
    'worklet'
    const [x, y] = at()
    return { x, y: y - 4 * PX }
  }
  const lineColor = () => {
    'worklet'
    return interpolateColor(tension.value, [0, 0.6, 1], ['#ffffff', '#ffe27a', '#ff4a3a'])
  }
  const rodShake = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value * PX }, { scaleX: dir }] }))
  const needle = useAnimatedStyle(() => ({ left: snap((GAUGE.x0 + tension.value * (GAUGE.x1 - GAUGE.x0) - 3.5) * PX) }))
  // 물고기 아이콘: 오른쪽 (멀리) 에서 왼쪽 낚싯바늘 쪽으로 끌려온다.
  const fishMark = useAnimatedStyle(() => ({ left: snap((GAUGE.x0 + 6 + (1 - reel.value) * (GAUGE.x1 - GAUGE.x0 - 12)) * PX - 12) }))
  // 낚아 올린 물고기: 물가에서 손까지 크게 튀어 오른다.
  const fishFly = useAnimatedStyle(() => {
    const u = jump.value
    const x = nx + (hx - nx) * u
    const y = ny + (hy - ny) * u - Math.sin(u * Math.PI) * 34 * PX
    return { opacity: u < 1 ? 1 : 0, transform: [{ translateX: snap(x - 12) }, { translateY: snap(y - 12) }, { rotate: `${(u - 0.5) * 300}deg` }] }
  })

  const floats = g.floats.filter((f) => f.idx === ROD_FLOAT)
  const fishing = phase !== 'idle'
  const fh = 22 * PX
  return (
    <>
      {shades.map((sh) => (
        <Shadow key={sh.id} shade={sh} home={sh.hot ? SPOTS[hot].bob : undefined} cx={cx} cy={cy} ctls={ctls} />
      ))}
      {fishing && (
        <>
          <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: dir > 0 ? hx - 16 * PX : hx - PX, top: hy - 14 * PX, width: 18 * PX, height: 16 * PX, overflow: 'hidden', zIndex: 1100 }, rodShake]}>
            <Image source={rodSheet} contentFit="fill" style={{ width: 36 * PX, height: 16 * PX, marginLeft: bent ? -18 * PX : 0 }} />
          </Animated.View>
          {phase !== 'land' && Array.from({ length: LINE_DOTS }, (_, i) => <LineDot key={i} i={i} from={{ x: tx, y: ty }} to={lineEnd} color={lineColor} />)}
          {phase !== 'land' && (
            <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: 5 * PX, height: 6 * PX, overflow: 'hidden', zIndex: 130 }, bobber]}>
              <Image source={bobberSheet} contentFit="fill" style={{ width: 10 * PX, height: 6 * PX, marginLeft: sinking ? -5 * PX : 0 }} />
            </Animated.View>
          )}
          {ripple.n > 0 && <Ripple key={ripple.n} x={phase === 'land' || phase === 'fight' ? nx : wx} y={phase === 'land' || phase === 'fight' ? ny : wy} big={ripple.big} />}
          {phase === 'land' && caught && (
            <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, zIndex: 1400 }, fishFly]}>
              <Flap>
                <Sprite name={caught} size={24} />
              </Flap>
            </Animated.View>
          )}
          {phase === 'bite' && (
            <BangPop style={[styles.bang, { left: sx(s.feet[0]) - 13, top: sy(s.feet[1]) - fh - 30 }]} />
          )}
          {phase === 'fight' && (
            // 감기 게이지 하나: 장력 칸 (헐거움 · 적정 · 위험) 위를 바늘이 움직이고, 물고기 아이콘이 왼쪽 낚싯바늘 쪽으로 끌려온다.
            <View pointerEvents="none" style={{ position: 'absolute', left: snap(sx(240) - (GAUGE.w * PX) / 2), top: sy(GAUGE.top), width: GAUGE.w * PX, height: (GAUGE.h + 12) * PX, zIndex: 1500 }}>
              <Image source={gaugeSheet} contentFit="fill" style={{ position: 'absolute', left: 0, top: 0, width: GAUGE.w * PX, height: GAUGE.h * PX }} />
              <Image source={hookSheet} contentFit="fill" style={{ position: 'absolute', left: 0, top: -6 * PX, width: 9 * PX, height: 10 * PX }} />
              {caught && (
                <Animated.View style={[{ position: 'absolute', top: -8 * PX, width: 24, height: 24 }, fishMark]}>
                  <Sprite name={caught} size={24} />
                </Animated.View>
              )}
              <Animated.View style={[{ position: 'absolute', top: 2 * PX, width: 7 * PX, height: 16 * PX }, needle]}>
                <Image source={needleSheet} contentFit="fill" style={StyleSheet.absoluteFill} />
              </Animated.View>
              <T bold style={[styles.hint, { color: zone === 2 ? '#ff7a6a' : zone === 1 ? '#9af09a' : '#ffffff' }]}>{zone === 2 ? '위험! 손 떼요' : zone === 0 ? '꾹 눌러 감기' : struggle ? '퍼덕퍼덕! 버텨요' : '좋아요! 계속 감기'}</T>
            </View>
          )}
          {note && (
            <View pointerEvents="none" style={[styles.note, { left: wx - 90, top: wy - 46 }]}>
              <T bold style={{ fontSize: 12, color: '#ffffff' }}>{note}</T>
            </View>
          )}
          {/* 낚는 동안은 화면 어디든: 누르면 챔질, 꾹 누르면 감기, 떼면 멈춤. */}
          <Pressable onPressIn={press} onPressOut={release} accessibilityRole="button" accessibilityLabel={phase === 'fight' ? '꾹 눌러 감기' : phase === 'bite' ? '지금 챔질' : '낚싯줄 당기기'} style={[StyleSheet.absoluteFill, { zIndex: 2000 }]} />
        </>
      )}
      {!fishing && <BaitPicker g={g} left={sx(BAIT_AT[0])} top={sy(BAIT_AT[1])} />}
      {g.extras.fishery.tourney?.day === g.day && phase !== 'fight' && <TourneyBoard g={g} left={sx(BOARD_AT[0])} top={sy(BOARD_AT[1])} />}
      <View pointerEvents="none" style={{ position: 'absolute', left: hx - 60, top: hy - 40, width: 120, height: 24, alignItems: 'center', zIndex: 1000 }}>
        {floats.map((f) => (
          <FloatText key={f.id} f={f} />
        ))}
      </View>
    </>
  )
}

/**
 * 물고기 그림자: 호수를 느긋하게 헤엄친다 (home 이 있으면 그 둘레만). 낚싯대가 부르면 찌로 다가오고, 물면 사라지고, 놓치면 달아난다.
 * 클수록 좋은 등급.
 */
function Shadow({ shade, home, cx, cy, ctls }: { shade: Shade; home?: [number, number]; cx: number; cy: number; ctls: { current: Map<number, ShadeCtl> } }) {
  const x = useSharedValue(shade.start[0])
  const y = useSharedValue(shade.start[1])
  const op = useSharedValue(0)
  const flip = useSharedValue(0)
  /** 물 깊이 (1 수면 가까이 · 0.6 깊이): 그림자 진하기. */
  const depth = useSharedValue(0.8)
  /** 꼬리 흔들림 (헤엄칠 때 위아래로 1px). */
  const wiggle = useLoop(520, true)
  /** 크기 칸: 좋은 등급일수록 큰 칸 (0 ~ 4). */
  const size = shadowSize(gradeRank(shade.grade))
  const w = 24
  const h = 9
  const hx = home?.[0]
  const hy = home?.[1]
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let free = true
    const center: [number, number] | undefined = hx !== undefined && hy !== undefined ? [hx, hy] : undefined
    op.value = withTiming(1, { duration: 900 })
    const swim = (tx: number, ty: number, ms: number, then: () => void) => {
      flip.value = tx < x.value ? 1 : 0
      x.value = withTiming(tx, { duration: ms, easing: Easing.inOut(Easing.quad) })
      y.value = withTiming(ty, { duration: ms, easing: Easing.inOut(Easing.quad) })
      timer = setTimeout(then, ms)
    }
    // 바라보는 방향을 조금씩 틀며 굽은 길로 헤엄친다: 느긋하게 몇 번 꼬리치다가 멈춰 둥둥, 가끔 휙 튀어 나간다.
    // 호수 가장자리에 닿으면 안쪽으로 돈다. 깊이에 따라 그림자가 진해졌다 옅어졌다 한다.
    let heading = Math.random() * Math.PI * 2
    const leg = (dist: number) => {
      for (let k = 0; k < 6; k++) {
        const tx = x.value + Math.cos(heading) * dist
        const ty = y.value + Math.sin(heading) * dist * 0.5
        const away = center ? Math.hypot(tx - center[0], ty - center[1]) > 30 : false
        if (inLake(tx, ty, 0.82) && !onDock(tx, ty) && !away) return [tx, ty] as const
        // 막히면 호수 (또는 제자리) 가운데 쪽으로 돌린다.
        const [ax, ay] = center ?? [LAKE.x, LAKE.y]
        heading = Math.atan2((ay - y.value) * 2, ax - x.value) + rand(-0.6, 0.6)
      }
      return [x.value, y.value] as const
    }
    const glide = (tx: number, ty: number, ms: number, ease: (t: number) => number, then: () => void) => {
      flip.value = tx < x.value ? 1 : 0
      x.value = withTiming(tx, { duration: ms, easing: ease })
      y.value = withTiming(ty, { duration: ms, easing: ease })
      timer = setTimeout(then, ms)
    }
    const wander = (legs = Math.floor(rand(3, 7))) => {
      if (!free) return
      if (legs <= 0) {
        // 멈춰서 둥둥 (깊이가 살짝 바뀐다).
        depth.value = withTiming(rand(0.6, 1), { duration: 1400 })
        timer = setTimeout(() => wander(), rand(600, 2600))
        return
      }
      if (Math.random() < 0.12) {
        // 휙! 꼬리를 세게 치고 미끄러지듯 멈춘다.
        heading += rand(-1.2, 1.2)
        const [tx, ty] = leg(rand(22, 38))
        return glide(tx, ty, rand(450, 700), Easing.out(Easing.cubic), () => wander(0))
      }
      // 느긋한 꼬리치기 한 번: 방향을 조금 틀고 짧게 나아간다.
      heading += rand(-0.55, 0.55)
      const d = rand(5, 11)
      const [tx, ty] = leg(d)
      glide(tx, ty, d * rand(90, 140), Easing.inOut(Easing.sin), () => wander(legs - 1))
    }
    wander()
    const map = ctls.current
    map.set(shade.id, {
      pos: () => [x.value, y.value],
      attract: (tx, ty, ms, then) => {
        free = false
        clearTimeout(timer)
        swim(tx + (tx < x.value ? 4 : -4), ty + 2, ms, then)
      },
      hide: () => {
        free = false
        clearTimeout(timer)
        op.value = withTiming(0, { duration: 150 })
      },
      flee: () => {
        free = false
        clearTimeout(timer)
        op.value = withTiming(0, { duration: 900 })
        const [tx, ty] = lakePoint()
        swim(tx, ty, 900, () => {})
      },
    })
    return () => {
      clearTimeout(timer)
      map.delete(shade.id)
    }
  }, [shade.id, hx, hy, ctls, x, y, op, flip, depth])
  const style = useAnimatedStyle(() => ({
    opacity: op.value * 0.55 * depth.value,
    transform: [{ translateX: snap(cx + (x.value - 240) * PX - (w * PX) / 2) }, { translateY: snap(cy + (y.value - 135) * PX - (h * PX) / 2 + (wiggle.value < 0.5 ? 0 : PX)) }, { scaleX: flip.value ? -1 : 1 }],
  }))
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: w * PX, height: h * PX, overflow: 'hidden', zIndex: 110 }, style]}>
      <Image source={shadowSheet} contentFit="fill" style={{ width: w * 5 * PX, height: h * PX, marginLeft: -size * w * PX }} />
    </Animated.View>
  )
}

/** 낚시 대회 순위판: 대상 어종, 경쟁자 셋과 내 기록을 큰 순서로. */
function TourneyBoard({ g, left, top }: { g: FarmGame; left: number; top: number }) {
  const t = g.extras.fishery.tourney!
  const rows = [...t.rivals.map((r) => ({ who: r.who, size: r.size, me: false })), { who: '나', size: t.best, me: true }].sort((a, b) => b.size - a.size)
  return (
    <View pointerEvents="none" style={[styles.board, { left, top, zIndex: 1000 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Sprite name={t.fish} size={20} />
        <T bold style={{ fontSize: 12, color: '#ffe27a' }}>낚시 대회 · {FISH[t.fish].name}</T>
      </View>
      {rows.map((r, i) => (
        <T key={r.who} bold={r.me} style={{ fontSize: 11, color: r.me ? '#9af09a' : '#ffffff' }}>
          {i + 1}. {r.who} {r.size > 0 ? `${r.size}cm` : '—'}
        </T>
      ))}
    </View>
  )
}

/** 끼운 미끼: 누를 때마다 가진 미끼 중 다음 것으로 (미끼 없이 → 지렁이 → 반짝이 → 마법). */
function BaitPicker({ g, left, top }: { g: FarmGame; left: number; top: number }) {
  const { baits, baitOn } = g.extras.fishery
  const owned = BAIT_IDS.filter((id) => (baits?.[id] ?? 0) > 0)
  const on = baitOn && (baits?.[baitOn] ?? 0) > 0 ? baitOn : null
  const cycle = () => {
    const order: (BaitId | null)[] = [null, ...owned]
    g.pickBait(order[(order.indexOf(on) + 1) % order.length])
  }
  return (
    <Pressable onPress={cycle} hitSlop={6} accessibilityRole="button" accessibilityLabel={on ? `미끼: ${BAITS[on].name} ${baits?.[on]}개, 눌러서 바꾸기` : '미끼 없음, 눌러서 바꾸기'} style={[styles.bait, { left, top, zIndex: 1000 }]}>
      {on ? <Sprite name={BAITS[on].sprite} size={20} /> : <T bold style={{ fontSize: 10, color: '#ffffff' }}>미끼</T>}
      <T bold style={{ fontSize: 11, color: '#ffffff' }}>{on ? `${baits?.[on]}` : owned.length ? '없음' : '상점'}</T>
    </Pressable>
  )
}

/** 찌가 떨어진 자리 · 입질 · 챔질에 퍼지는 도트 물결 한 번 (입질은 작게: 앞 세 칸만). */
function Ripple({ x, y, big }: { x: number; y: number; big: boolean }) {
  const [f, setF] = useState(0)
  const last = big ? 5 : 3
  useEffect(() => {
    const t = setInterval(() => setF((k) => k + 1), 110)
    return () => clearInterval(t)
  }, [])
  if (f >= last) return null
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: snap(x - 13 * PX), top: snap(y - 5 * PX), width: 26 * PX, height: 10 * PX, overflow: 'hidden', zIndex: 120 }}>
      <Image source={rippleSheet} contentFit="fill" style={{ width: 26 * 5 * PX, height: 10 * PX, marginLeft: -f * 26 * PX }} />
    </View>
  )
}

/** 낚싯줄: 낚싯대 끝에서 찌까지 1px 도트를 촘촘히 찍는다 (매끈한 사선 대신). */
const LINE_DOTS = 48
function LineDot({ i, from, to, color }: { i: number; from: { x: number; y: number }; to: () => { x: number; y: number }; color: () => string }) {
  const s = useAnimatedStyle(() => {
    const e = to()
    const u = i / (LINE_DOTS - 1)
    // 살짝 처진 줄 (가운데가 아래로).
    const sag = Math.sin(u * Math.PI) * 3 * PX
    return { backgroundColor: color(), transform: [{ translateX: snap(from.x + (e.x - from.x) * u) }, { translateY: snap(from.y + (e.y - from.y) * u + sag) }] }
  })
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: PX / 2 + 0.5, height: PX / 2 + 0.5, zIndex: 1100 }, s]} />
}

const styles = StyleSheet.create({
  bang: { position: 'absolute', width: 24, height: 24, backgroundColor: '#ffffff', borderWidth: PX, borderColor: '#4a2a2c', alignItems: 'center', justifyContent: 'center', zIndex: 1500 },
  board: { position: 'absolute', padding: 6, gap: 2, backgroundColor: 'rgba(58,32,34,0.9)', borderWidth: PX, borderColor: '#2a1618' },
  bait: { position: 'absolute', height: 28, paddingHorizontal: 5, flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(58,32,34,0.88)', borderWidth: PX, borderColor: '#2a1618' },
  hint: { position: 'absolute', left: 0, right: 0, top: (GAUGE.h + 1) * PX, textAlign: 'center', fontSize: 13, textShadowColor: '#2a1810', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 0 },
  note: { position: 'absolute', width: 180, alignItems: 'center', paddingVertical: 4, backgroundColor: 'rgba(58,32,34,0.9)', borderWidth: PX, borderColor: '#2a1618', zIndex: 1500 },
})

/** 입질: '!' 가 크게 튀어나왔다 제자리, 그 뒤 좌우로 덜덜 (빨리 누르라고). */
function BangPop({ style }: { style: StyleProp<ViewStyle> }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withTiming(1, { duration: 900, easing: Easing.linear })
  }, [t])
  const a = useAnimatedStyle(() => {
    const u = t.value
    const pop = u < 0.08 ? 2.2 - (u / 0.08) * 1.4 : u < 0.14 ? 0.8 + ((u - 0.08) / 0.06) * 0.2 : 1
    const k = Math.floor(u * 30)
    return { transform: [{ translateX: u > 0.14 ? (k % 2 ? PX : -PX) : 0 }, { scale: pop }] }
  })
  return (
    <Animated.View pointerEvents="none" style={[style, a]}>
      <T bold style={{ fontSize: 18, lineHeight: 20, color: '#c8302a' }}>!</T>
    </Animated.View>
  )
}

/** 낚아 올린 물고기가 날아오며 퍼덕인다 (몸을 좌우로 꺾는다). */
function Flap({ children }: { children: ReactNode }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withRepeat(withTiming(1, { duration: 120, easing: Easing.linear }), -1, true)
  }, [t])
  const a = useAnimatedStyle(() => ({ transform: [{ rotate: `${t.value > 0.5 ? 18 : -18}deg` }, { scaleY: t.value > 0.5 ? 1 : 0.9 }] }))
  return <Animated.View style={a}>{children}</Animated.View>
}
