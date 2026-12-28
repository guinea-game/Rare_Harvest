// 어장 낚싯대: 부두에 선 농부가 찌를 던진다.
// 1) 기다림: 찌가 톡톡 입질로 속인다 (이때 당기면 놓친다). 2) 챔질: 찌가 "퐁!" 가라앉으면 바로 누른다.
// 3) 줄다리기: 걸린 물고기가 이리저리 끌고 다닌다. 시간 안에 연타해서 끌어올린다. 4) 물고기가 물 밖으로 튀어 올라 손에 들어온다.
// 기력은 던질 때 이미 썼다. 좋은 등급일수록 챔질 틈이 짧고 힘이 세다.

import { Image } from 'expo-image'
import * as Haptics from 'expo-haptics'
import { useEffect, useRef, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { farmerWalks, farmerWalksF } from '../assets'
import { gradeRank } from '../game/data'
import { ROD_COST, ROD_WAIT, fightMs, fightTaps, rodWindow, type FishId } from '../game/fishery'
import { useGender } from '../game/look'
import { ROD_FLOAT, type FarmGame, type RodBite } from '../game/useFarmGame'
import { sfx } from '../sfx'
import { PX, snap } from '../theme'
import { FloatText } from './PlotTile'
import Sprite from './Sprite'
import T from './T'

const rodSheet = require('../../assets/pixel/rod.png')
const bobberSheet = require('../../assets/pixel/bobber.png')

/** 섬 그림 기준 자리: 농부 발 (부두 위, 왼쪽을 본다) · 찌가 떨어지는 물 (그물 밖) · 손 · 낚싯대 끝 (두 자세). */
const FEET: [number, number] = [248, 128]
const BOB: [number, number] = [196, 128]
/** 줄다리기에서 다 끌어오면 찌가 오는 자리 (부두 바로 앞 물). */
const NEAR: [number, number] = [226, 130]
const HAND: [number, number] = [243, 118]
const TIPS: [number, number][] = [[HAND[0] - 15, HAND[1] - 11], [HAND[0] - 4, HAND[1] - 14]]
const TAG: [number, number] = [196, 108]

type Phase = 'idle' | 'cast' | 'wait' | 'bite' | 'fight' | 'land' | 'miss'

const buzz = (f: () => Promise<void>) => {
  f().catch(() => {})
}

export function Rod({ g, cx, cy, onActive }: { g: FarmGame; cx: number; cy: number; /** 낚시하는 동안 true (걷는 농부를 숨긴다). */ onActive: (on: boolean) => void }) {
  const gender = useGender()
  const [phase, setPhase] = useState<Phase>('idle')
  const [note, setNote] = useState<string | null>(null)
  const [ripple, setRipple] = useState({ n: 0, big: true })
  const [taps, setTaps] = useState({ got: 0, need: 1 })
  /** 낚아 올린 물고기 (튀어 오르는 그림). */
  const [caught, setCaught] = useState<FishId | null>(null)
  const now = useRef<Phase>('idle')
  const bite = useRef<RodBite | null>(null)
  const got = useRef(0)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  /** 찌가 날아가는 정도: 0 낚싯대 끝 ~ 1 물. */
  const fly = useSharedValue(1)
  /** 떠 있는 찌의 살랑임 · 입질 (아래로 몇 px). */
  const bob = useSharedValue(0)
  const dip = useSharedValue(0)
  /** 줄다리기: 물고기가 끄는 쪽 (가로 px) · 끌어온 정도 (0 ~ 1) · 손이 떨리는 정도. */
  const drag = useSharedValue(0)
  const reel = useSharedValue(0)
  const shake = useSharedValue(0)
  /** 줄다리기 남은 시간 (1 ~ 0). */
  const clock = useSharedValue(1)
  /** 낚아 올린 물고기가 튀어 오르는 정도 (0 물 ~ 1 손). */
  const jump = useSharedValue(0)
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const sx = (x: number) => cx + (x - 240) * PX
  const sy = (y: number) => cy + (y - 135) * PX
  const go = (p: Phase) => {
    now.current = p
    setPhase(p)
    onActive(p !== 'idle')
  }
  const later = (f: () => void, ms: number) => {
    timers.current.push(setTimeout(f, ms))
  }
  const stop = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  const splash = (big: boolean) => setRipple((r) => ({ n: r.n + 1, big }))
  const end = () => {
    setNote(null)
    cancelAnimation(drag)
    drag.value = 0
    reel.value = 0
    go('idle')
  }
  const miss = (text: string) => {
    stop()
    setNote(text)
    go('miss')
    cancelAnimation(bob)
    cancelAnimation(drag)
    cancelAnimation(clock)
    dip.value = 0
    fly.value = withTiming(0, { duration: 350 })
    buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error))
    later(end, 1300)
  }

  const cast = () => {
    const b = g.castRod()
    if (!b) return
    stop()
    bite.current = b
    setNote(null)
    go('cast')
    fly.value = 0
    jump.value = 0
    fly.value = withTiming(1, { duration: 480, easing: Easing.out(Easing.quad) })
    later(() => {
      sfx('splash')
      splash(true)
      buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
      go('wait')
      bob.value = withRepeat(withSequence(withTiming(1, { duration: 700 }), withTiming(0, { duration: 700 })), -1)
      const wait = ROD_WAIT[0] + Math.random() * (ROD_WAIT[1] - ROD_WAIT[0]) + 800
      // 입질: 진짜로 물기 전에 0 ~ 3번 톡톡 건드려 본다.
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
        buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
        later(() => now.current === 'bite' && miss('놓쳤어요… 챔질이 늦었어요'), rodWindow(gradeRank(b.grade)))
      }, wait)
    }, 480)
  }

  const fight = (b: RodBite) => {
    stop()
    const rank = gradeRank(b.grade)
    const need = fightTaps(rank)
    const ms = fightMs(rank)
    got.current = 0
    setTaps({ got: 0, need })
    go('fight')
    cancelAnimation(bob)
    bob.value = 0
    dip.value = 0
    // 물고기가 좌우로 끌고 다닌다 (좋은 물고기일수록 크게).
    const w = 6 + Math.min(10, rank)
    drag.value = withRepeat(withSequence(withTiming(-w, { duration: 380, easing: Easing.inOut(Easing.quad) }), withTiming(w * 0.7, { duration: 420, easing: Easing.inOut(Easing.quad) })), -1, true)
    clock.value = 1
    clock.value = withTiming(0, { duration: ms, easing: Easing.linear })
    buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
    later(() => now.current === 'fight' && miss('줄이 끊어졌어요! 물고기가 도망갔어요'), ms)
  }

  const land = (b: RodBite) => {
    stop()
    setCaught(b.fish)
    go('land')
    cancelAnimation(drag)
    cancelAnimation(clock)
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

  const pull = () => {
    const p = now.current
    const b = bite.current
    if (p === 'wait') return miss('너무 일찍 당겼어요!')
    if (!b) return
    if (p === 'bite') return fight(b)
    if (p === 'fight') {
      got.current += 1
      const need = fightTaps(gradeRank(b.grade))
      setTaps({ got: got.current, need })
      reel.value = withTiming(Math.min(1, got.current / need), { duration: 120 })
      shake.value = withSequence(withTiming(1, { duration: 40 }), withTiming(-1, { duration: 40 }), withTiming(0, { duration: 40 }))
      buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
      if (got.current >= need) land(b)
    }
  }

  const bent = phase === 'cast' || phase === 'fight' || phase === 'land'
  const tip = TIPS[bent ? 1 : 0]
  const tx = sx(tip[0])
  const ty = sy(tip[1])
  const wx = sx(BOB[0])
  const wy = sy(BOB[1])
  const nx = sx(NEAR[0])
  const ny = sy(NEAR[1])
  const hx = sx(HAND[0])
  const hy = sy(HAND[1])
  const sinking = phase === 'bite' || phase === 'fight'
  // 찌 자리: 낚싯대 끝에서 물까지 포물선, 물 위에선 살랑 · 입질, 줄다리기에선 끌려다니며 부두 쪽으로 다가온다.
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
  const lineStyle = useAnimatedStyle(() => {
    const [x, y0] = at()
    const y = y0 - 4 * PX
    const sx0 = tx + shake.value * PX
    return { left: sx0, width: Math.hypot(x - sx0, y - ty), transform: [{ rotate: `${Math.atan2(y - ty, x - sx0)}rad` }] }
  })
  const angler = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value * PX }] }))
  const timeBar = useAnimatedStyle(() => ({ width: `${clock.value * 100}%`, backgroundColor: clock.value < 0.3 ? '#e8503c' : '#ffd23a' }))
  // 낚아 올린 물고기: 찌 자리에서 손까지 크게 튀어 오른다.
  const fishFly = useAnimatedStyle(() => {
    const u = jump.value
    const x = nx + (hx - nx) * u
    const y = ny + (hy - ny) * u - Math.sin(u * Math.PI) * 34 * PX
    return { opacity: u < 1 ? 1 : 0, transform: [{ translateX: snap(x - 12) }, { translateY: snap(y - 12) }, { rotate: `${(u - 0.5) * 300}deg` }] }
  })

  const floats = g.floats.filter((f) => f.idx === ROD_FLOAT)
  const fishing = phase !== 'idle'
  const fw = 16 * PX
  const fh = 22 * PX
  return (
    <>
      {fishing && (
        <>
          {/* 부두에 선 농부 (왼쪽을 본다) 와 낚싯대. 줄다리기 땐 연타마다 흔들린다. */}
          <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', zIndex: FEET[1] }, angler]}>
            <View style={{ position: 'absolute', left: sx(FEET[0]) - fw / 2, top: sy(FEET[1]) - fh, width: fw, height: fh, overflow: 'hidden', transform: [{ scaleX: -1 }] }}>
              <Image source={(gender === 'f' ? farmerWalksF : farmerWalks)[g.extras.skin]} contentFit="fill" style={{ width: fw * 6, height: fh, marginLeft: -4 * fw }} />
            </View>
            <View style={{ position: 'absolute', left: hx - 16 * PX, top: hy - 14 * PX, width: 18 * PX, height: 16 * PX, overflow: 'hidden' }}>
              <Image source={rodSheet} contentFit="fill" style={{ width: 36 * PX, height: 16 * PX, marginLeft: bent ? -18 * PX : 0 }} />
            </View>
          </Animated.View>
          {phase !== 'land' && <Animated.View pointerEvents="none" style={[styles.line, phase === 'fight' && styles.taut, { top: ty, zIndex: FEET[1] + 1 }, lineStyle]} />}
          {phase !== 'land' && (
            <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: 5 * PX, height: 6 * PX, overflow: 'hidden', zIndex: FEET[1] }, bobber]}>
              <Image source={bobberSheet} contentFit="fill" style={{ width: 10 * PX, height: 6 * PX, marginLeft: sinking ? -5 * PX : 0 }} />
            </Animated.View>
          )}
          {ripple.n > 0 && <Ripple key={ripple.n} x={phase === 'land' || phase === 'fight' ? nx : wx} y={phase === 'land' || phase === 'fight' ? ny : wy} big={ripple.big} />}
          {phase === 'land' && caught && (
            <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, zIndex: 1400 }, fishFly]}>
              <Sprite name={caught} size={24} />
            </Animated.View>
          )}
          {phase === 'bite' && (
            <View pointerEvents="none" style={[styles.bang, { left: sx(FEET[0]) - 13, top: sy(FEET[1]) - fh - 30 }]}>
              <T bold style={{ fontSize: 18, lineHeight: 20, color: '#c8302a' }}>!</T>
            </View>
          )}
          {phase === 'fight' && (
            <View pointerEvents="none" style={[styles.fight, { left: sx(FEET[0]) - 50, top: sy(FEET[1]) - fh - 44 }]}>
              <T bold style={{ fontSize: 12, color: '#ffffff' }}>연타! {taps.got}/{taps.need}</T>
              <View style={styles.bar}>
                <View style={[styles.fill, { width: `${(taps.got / taps.need) * 100}%` }]} />
              </View>
              <View style={styles.timeTrack}>
                <Animated.View style={[styles.time, timeBar]} />
              </View>
            </View>
          )}
          {note && (
            <View pointerEvents="none" style={[styles.note, { left: wx - 90, top: wy - 46 }]}>
              <T bold style={{ fontSize: 12, color: '#ffffff' }}>{note}</T>
            </View>
          )}
          {/* 낚는 동안은 화면 어디를 눌러도 당긴다. */}
          {(phase === 'wait' || phase === 'bite' || phase === 'fight') && (
            <Pressable onPressIn={pull} accessibilityRole="button" accessibilityLabel={phase === 'fight' ? '끌어올리기' : phase === 'bite' ? '지금 챔질' : '낚싯줄 당기기'} style={[StyleSheet.absoluteFill, { zIndex: 2000 }]} />
          )}
        </>
      )}
      <View pointerEvents="none" style={{ position: 'absolute', left: hx - 60, top: hy - 40, width: 120, height: 24, alignItems: 'center', zIndex: 1000 }}>
        {floats.map((f) => (
          <FloatText key={f.id} f={f} />
        ))}
      </View>
      {!fishing && (
        <Pressable onPress={cast} hitSlop={8} accessibilityRole="button" accessibilityLabel={`낚싯대 던지기, 기력 ${ROD_COST}`} style={[styles.tag, { left: sx(TAG[0]) - 60, top: sy(TAG[1]) - 12, zIndex: 1000 }]}>
          <T bold numberOfLines={1} style={{ fontSize: 12, color: '#ffffff' }}>낚싯대 던지기 · 기력 {ROD_COST}</T>
        </Pressable>
      )}
    </>
  )
}

/** 찌가 떨어진 자리 · 입질 · 챔질에 퍼지는 물결 한 번 (입질은 작게). */
function Ripple({ x, y, big }: { x: number; y: number; big: boolean }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withTiming(1, { duration: big ? 750 : 450, easing: Easing.out(Easing.quad) })
  }, [t, big])
  const k = big ? 1.8 : 0.8
  const s = useAnimatedStyle(() => ({ opacity: 1 - t.value, transform: [{ scaleX: 0.4 + t.value * k }, { scaleY: 0.4 + t.value * k }] }))
  return <Animated.View pointerEvents="none" style={[styles.ripple, { left: x - 10 * PX, top: y - 3 * PX }, s]} />
}

const styles = StyleSheet.create({
  tag: { position: 'absolute', width: 120, height: 24, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: '#2c6a94' },
  line: { position: 'absolute', height: 1, backgroundColor: 'rgba(255,255,255,0.85)', transformOrigin: 'left center' },
  taut: { height: 2, backgroundColor: '#ffffff' },
  ripple: { position: 'absolute', width: 20 * PX, height: 6 * PX, borderRadius: 10 * PX, borderWidth: PX, borderColor: 'rgba(255,255,255,0.8)', zIndex: 120 },
  bang: { position: 'absolute', width: 26, height: 26, borderRadius: 13, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center', zIndex: 1500 },
  fight: { position: 'absolute', width: 100, padding: 4, gap: 3, borderRadius: 6, alignItems: 'center', backgroundColor: 'rgba(58,32,34,0.88)', zIndex: 1500 },
  bar: { alignSelf: 'stretch', height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.25)', overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: '#5cc8f0' },
  timeTrack: { alignSelf: 'stretch', height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' },
  time: { height: '100%' },
  note: { position: 'absolute', width: 180, alignItems: 'center', paddingVertical: 4, borderRadius: 6, backgroundColor: 'rgba(58,32,34,0.85)', zIndex: 1500 },
})
