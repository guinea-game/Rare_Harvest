// 성섬 근위병 교대: 근위병 두 조가 정원 둘레를 한 줄로 발맞춰 돈다.
// 모서리마다 딱 멈췄다가 꺾고, 걸음은 모두 같은 박자로 (각 잡고).

import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated'
import { castleGuard } from '../assets'
import { useNpc } from './IsleLook'
import { PX, snap } from '../theme'
import { useLoop } from './useLoop'

const FW = 16 * PX
const FH = 24 * PX
type Pt = readonly [number, number]
/** 정원 둘레를 도는 두 조 (성섬 그림 기준 발 자리). 왼쪽은 시계 방향, 오른쪽은 반대로. */
const SQUADS: Pt[][] = [
  [[92, 118], [182, 118], [182, 164], [92, 164]],
  [[388, 118], [298, 118], [298, 164], [388, 164]],
]
/** 한 조의 인원과 사이, 걷는 빠르기 (그림 px / ms), 모서리에서 멈추는 시간, 한 걸음. */
const COUNT = 2
const GAP = 13
const SPEED = 0.02
const HALT = 900
const BEAT = 300

/** 고리 길을 따라가는 일정: 변마다 길이 · 시작 거리 · 걷기 시작 시각, 한 바퀴 시간, 변마다 얼굴 방향. */
function plan(pts: Pt[]) {
  const n = pts.length
  const len: number[] = [], s0: number[] = [], t0: number[] = [], face: number[] = []
  let s = 0, t = 0, last = 1
  for (let k = 0; k < n; k++) {
    const [ax, ay] = pts[k], [bx, by] = pts[(k + 1) % n]
    const l = Math.abs(bx - ax) + Math.abs(by - ay)
    len.push(l); s0.push(s); t0.push(t)
    if (bx !== ax) last = bx > ax ? 1 : -1
    face.push(last)
    s += l; t += l / SPEED + HALT
  }
  // 세로 변은 앞의 가로 변 방향을 그대로 본다 (첫 변이 세로면 마지막 가로 방향)
  for (let k = 0; k < n; k++) { const [ax] = pts[k], [bx] = pts[(k + 1) % n]; if (bx === ax) face[k] = face[(k + n - 1) % n] }
  return { xs: pts.map((p) => p[0]), ys: pts.map((p) => p[1]), len, s0, t0, total: t, perim: s, face }
}
type Plan = ReturnType<typeof plan>

/** 줄 맨 앞이 지금 어디까지 왔는지 (고리 둘레 거리) 와 걷는 중인지. */
function lead(p: Plan, tm: number) {
  'worklet'
  for (let k = p.len.length - 1; k >= 0; k--) {
    if (tm >= p.t0[k]) {
      const walk = p.len[k] / SPEED
      const u = tm - p.t0[k]
      return u < walk ? { s: p.s0[k] + u * SPEED, moving: true } : { s: p.s0[k] + p.len[k], moving: false }
    }
  }
  return { s: 0, moving: false }
}
/** 둘레 거리 s 의 자리와 얼굴 방향. */
function at(p: Plan, s: number) {
  'worklet'
  const n = p.len.length
  s = ((s % p.perim) + p.perim) % p.perim
  for (let k = 0; k < n; k++) {
    if (s <= p.s0[k] + p.len[k]) {
      const u = (s - p.s0[k]) / Math.max(1, p.len[k])
      const b = (k + 1) % n
      return { x: p.xs[k] + (p.xs[b] - p.xs[k]) * u, y: p.ys[k] + (p.ys[b] - p.ys[k]) * u, face: p.face[k] }
    }
  }
  return { x: p.xs[0], y: p.ys[0], face: 1 }
}

function Soldier({ i, p, cx, cy, t }: { i: number; p: Plan; cx: number; cy: number; t: ReturnType<typeof useLoop> }) {
  const npc = useNpc()
  const move = useAnimatedStyle(() => {
    const L = lead(p, t.value * p.total)
    const q = at(p, L.s - i * GAP)
    // 발이 아래(앞)인 병사를 위에 그린다: 세로로 줄지어 걸을 때 뒷사람 발이 앞사람 머리를 덮지 않게.
    return { zIndex: Math.round(q.y), transform: [{ translateX: snap(cx + (Math.round(q.x) - 240) * PX - FW / 2) }, { translateY: snap(cy + (Math.round(q.y) - 135) * PX - FH) }] }
  })
  const face = useAnimatedStyle(() => {
    const L = lead(p, t.value * p.total)
    return { transform: [{ scaleX: at(p, L.s - i * GAP).face }] }
  })
  const frame = useAnimatedStyle(() => {
    const tm = t.value * p.total
    const L = lead(p, tm)
    return { transform: [{ translateX: -(L.moving ? Math.floor(tm / BEAT) % 4 : 0) * FW }] }
  })
  return (
    <Animated.View style={[styles.box, move]} pointerEvents="none">
      <View style={styles.shadow} />
      <Animated.View style={[{ width: FW, height: FH, overflow: 'hidden' }, face]}>
        <Animated.View style={[{ width: FW * 4, height: FH }, frame]}>
          <Image source={npc('castle_guard', castleGuard)} contentFit="fill" style={{ width: '100%', height: '100%' }} />
        </Animated.View>
      </Animated.View>
    </Animated.View>
  )
}

const PLANS = SQUADS.map(plan)

function Squad({ p, cx, cy }: { p: Plan; cx: number; cy: number }) {
  const t = useLoop(p.total, !useReducedMotion())
  return (
    <>
      {Array.from({ length: COUNT }, (_, i) => (
        <Soldier key={i} i={i} p={p} cx={cx} cy={cy} t={t} />
      ))}
    </>
  )
}

/** 성섬 근위병 교대: 정원 둘레를 두 조가 발맞춰 돈다. 모서리마다 딱 멈췄다가 꺾는다. */
export function GuardRelief({ cx, cy }: { cx: number; cy: number }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {PLANS.map((p, k) => (
        <Squad key={k} p={p} cx={cx} cy={cy} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { position: 'absolute', left: 0, top: 0, width: FW, height: FH },
  shadow: { position: 'absolute', left: FW * 0.2, right: FW * 0.2, bottom: -PX, height: 2 * PX, borderRadius: PX, backgroundColor: 'rgba(40,30,30,0.25)' },
})
