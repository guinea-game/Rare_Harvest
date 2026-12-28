// 어장 낚싯대: 부두에 선 농부가 찌를 던지고, 찌가 "퐁!" 가라앉은 순간 화면을 누르면 낚는다.
// 너무 일찍 당기거나 늦으면 놓친다 (기력은 던질 때 이미 썼다). 좋은 등급일수록 당길 틈이 짧다.

import { Image } from 'expo-image'
import { useEffect, useRef, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { farmerWalks, farmerWalksF } from '../assets'
import { gradeRank } from '../game/data'
import { ROD_COST, ROD_WAIT, rodWindow } from '../game/fishery'
import { useGender } from '../game/look'
import { ROD_FLOAT, type FarmGame, type RodBite } from '../game/useFarmGame'
import { sfx } from '../sfx'
import { PX, snap } from '../theme'
import { FloatText } from './PlotTile'
import T from './T'

const rodSheet = require('../../assets/pixel/rod.png')
const bobberSheet = require('../../assets/pixel/bobber.png')

/** 섬 그림 기준 자리: 농부 발 (부두 위, 왼쪽을 본다) · 찌가 떨어지는 물 (그물 밖) · 손 · 낚싯대 끝 (두 자세). */
const FEET: [number, number] = [248, 128]
const BOB: [number, number] = [196, 128]
const HAND: [number, number] = [243, 118]
const TIPS: [number, number][] = [[HAND[0] - 15, HAND[1] - 11], [HAND[0] - 4, HAND[1] - 14]]
const TAG: [number, number] = [196, 108]

type Phase = 'idle' | 'cast' | 'wait' | 'bite' | 'reel' | 'miss'

export function Rod({ g, cx, cy, onActive }: { g: FarmGame; cx: number; cy: number; /** 낚시하는 동안 true (걷는 농부를 숨긴다). */ onActive: (on: boolean) => void }) {
  const gender = useGender()
  const [phase, setPhase] = useState<Phase>('idle')
  const [note, setNote] = useState<string | null>(null)
  const [splash, setSplash] = useState(0)
  const now = useRef<Phase>('idle')
  const bite = useRef<RodBite | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  /** 찌가 날아가는 정도: 0 낚싯대 끝 ~ 1 물. */
  const fly = useSharedValue(1)
  const bob = useSharedValue(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const sx = (x: number) => cx + (x - 240) * PX
  const sy = (y: number) => cy + (y - 135) * PX
  const go = (p: Phase) => {
    now.current = p
    setPhase(p)
    onActive(p !== 'idle')
  }
  const later = (f: () => void, ms: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(f, ms)
  }
  const end = () => {
    setNote(null)
    go('idle')
  }
  const miss = (text: string) => {
    setNote(text)
    go('miss')
    fly.value = withTiming(0, { duration: 350 })
    later(end, 1100)
  }
  const cast = () => {
    const b = g.castRod()
    if (!b) return
    bite.current = b
    setNote(null)
    go('cast')
    fly.value = 0
    fly.value = withTiming(1, { duration: 480, easing: Easing.out(Easing.quad) })
    later(() => {
      sfx('splash')
      setSplash((n) => n + 1)
      go('wait')
      bob.value = withRepeat(withSequence(withTiming(1, { duration: 700 }), withTiming(0, { duration: 700 })), -1)
      later(() => {
        // 퐁! 찌가 가라앉았다. 이때 당겨야 한다.
        go('bite')
        sfx('hit')
        setSplash((n) => n + 1)
        later(() => now.current === 'bite' && miss('놓쳤어요… 너무 늦었어요'), rodWindow(gradeRank(b.grade)))
      }, ROD_WAIT[0] + Math.random() * (ROD_WAIT[1] - ROD_WAIT[0]))
    }, 480)
  }
  const pull = () => {
    const p = now.current
    if (p === 'bite' && bite.current) {
      go('reel')
      fly.value = withTiming(0, { duration: 300, easing: Easing.in(Easing.quad) })
      g.landFish(bite.current)
      later(end, 800)
    } else if (p === 'wait') miss('너무 일찍 당겼어요!')
  }

  const tip = TIPS[phase === 'cast' || phase === 'reel' ? 1 : 0]
  const tx = sx(tip[0])
  const ty = sy(tip[1])
  const bx = sx(BOB[0])
  const by = sy(BOB[1])
  // 찌: 낚싯대 끝에서 물까지 포물선으로 날아가고, 떠 있는 동안 살랑 오르내린다.
  const bobber = useAnimatedStyle(() => {
    const u = fly.value
    const x = tx + (bx - tx) * u
    const y = ty + (by - ty) * u - Math.sin(u * Math.PI) * 18 * PX + (u === 1 ? Math.round(bob.value) * PX : 0)
    return { transform: [{ translateX: snap(x - 2.5 * PX) }, { translateY: snap(y - 4 * PX) }] }
  })
  // 낚싯줄: 낚싯대 끝에서 찌 꼭대기까지.
  const lineStyle = useAnimatedStyle(() => {
    const u = fly.value
    const x = tx + (bx - tx) * u
    const y = ty + (by - ty) * u - Math.sin(u * Math.PI) * 18 * PX + (u === 1 ? Math.round(bob.value) * PX : 0) - 4 * PX
    const len = Math.hypot(x - tx, y - ty)
    return { width: len, transform: [{ rotate: `${Math.atan2(y - ty, x - tx)}rad` }] }
  })
  const floats = g.floats.filter((f) => f.idx === ROD_FLOAT)
  const fishing = phase !== 'idle'
  const fw = 16 * PX
  const fh = 22 * PX
  return (
    <>
      {fishing && (
        <>
          {/* 부두에 선 농부 (왼쪽을 본다) 와 낚싯대. */}
          <View pointerEvents="none" style={{ position: 'absolute', left: sx(FEET[0]) - fw / 2, top: sy(FEET[1]) - fh, width: fw, height: fh, overflow: 'hidden', zIndex: FEET[1], transform: [{ scaleX: -1 }] }}>
            <Image source={(gender === 'f' ? farmerWalksF : farmerWalks)[g.extras.skin]} contentFit="fill" style={{ width: fw * 6, height: fh, marginLeft: -4 * fw }} />
          </View>
          <View pointerEvents="none" style={{ position: 'absolute', left: sx(HAND[0]) - 16 * PX, top: sy(HAND[1]) - 14 * PX, width: 18 * PX, height: 16 * PX, overflow: 'hidden', zIndex: FEET[1] + 1 }}>
            <Image source={rodSheet} contentFit="fill" style={{ width: 36 * PX, height: 16 * PX, marginLeft: phase === 'cast' || phase === 'reel' ? -18 * PX : 0 }} />
          </View>
          <Animated.View pointerEvents="none" style={[styles.line, { left: tx, top: ty, zIndex: FEET[1] + 1 }, lineStyle]} />
          {phase !== 'reel' && (
            <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: 5 * PX, height: 6 * PX, overflow: 'hidden', zIndex: FEET[1] }, bobber]}>
              <Image source={bobberSheet} contentFit="fill" style={{ width: 10 * PX, height: 6 * PX, marginLeft: phase === 'bite' ? -5 * PX : 0 }} />
            </Animated.View>
          )}
          {splash > 0 && <Ripple key={splash} x={bx} y={by} />}
          {phase === 'bite' && (
            <View pointerEvents="none" style={[styles.bang, { left: sx(FEET[0]) - 11, top: sy(FEET[1]) - fh - 26 }]}>
              <T bold style={{ fontSize: 16, lineHeight: 18, color: '#c8302a' }}>!</T>
            </View>
          )}
          {note && (
            <View pointerEvents="none" style={[styles.note, { left: bx - 90, top: by - 46 }]}>
              <T bold style={{ fontSize: 12, color: '#ffffff' }}>{note}</T>
            </View>
          )}
          {/* 낚는 동안은 화면 어디를 눌러도 당긴다. */}
          {(phase === 'wait' || phase === 'bite') && (
            <Pressable onPressIn={pull} accessibilityRole="button" accessibilityLabel={phase === 'bite' ? '지금 당기기' : '낚싯줄 당기기'} style={[StyleSheet.absoluteFill, { zIndex: 2000 }]} />
          )}
        </>
      )}
      <View pointerEvents="none" style={{ position: 'absolute', left: bx - 60, top: by - 24, width: 120, height: 24, alignItems: 'center', zIndex: 1000 }}>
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

/** 찌가 떨어진 자리 · 가라앉은 자리에 퍼지는 물결 한 번. */
function Ripple({ x, y }: { x: number; y: number }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.quad) })
  }, [t])
  const s = useAnimatedStyle(() => ({ opacity: 1 - t.value, transform: [{ scaleX: 0.4 + t.value * 1.6 }, { scaleY: 0.4 + t.value * 1.6 }] }))
  return <Animated.View pointerEvents="none" style={[styles.ripple, { left: x - 10 * PX, top: y - 3 * PX }, s]} />
}

const styles = StyleSheet.create({
  tag: { position: 'absolute', width: 120, height: 24, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: '#2c6a94' },
  line: { position: 'absolute', height: 1, backgroundColor: 'rgba(255,255,255,0.85)', transformOrigin: 'left center' },
  ripple: { position: 'absolute', width: 20 * PX, height: 6 * PX, borderRadius: 10 * PX, borderWidth: PX, borderColor: 'rgba(255,255,255,0.8)', zIndex: 120 },
  bang: { position: 'absolute', width: 22, height: 22, borderRadius: 11, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center', zIndex: 1500 },
  note: { position: 'absolute', width: 180, alignItems: 'center', paddingVertical: 4, borderRadius: 6, backgroundColor: 'rgba(58,32,34,0.85)', zIndex: 1500 },
})
