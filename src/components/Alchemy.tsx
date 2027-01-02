// 농장섬 연금술 공방: 같은 등급 작물 3 · 5 개를 연금술사에게 맡기면 솥에 넣고 룰렛이 돈다.
// 재료가 하나씩 솥으로 떨어지고 → 성공 · 실패 칸이 섞인 띠가 빠르게 돌다 느려지며 (칸마다 딸깍 · 진동) → 멈추면 두근 한 번 쉬고 결과.
import * as Haptics from 'expo-haptics'
import { Image } from 'expo-image'
import { useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Animated, { Easing, runOnJS, useAnimatedReaction, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated'
import { cauldronFrames, palWalks } from '../assets'
import { ALL_GRADES, GRADES, MERGE_CHANCE, gradeId, mergeNext, produceName, spotLevel, type Grade, type ProduceId, type SpriteName } from '../game/data'
import { sfx } from '../sfx'
import type { Brew, FarmGame } from '../game/useFarmGame'
import { colors } from '../theme'
import { Modal } from './Orchard'
import Sprite, { GradeSprite } from './Sprite'
import T from './T'
import { GradeTag, YellowButton } from './panels/Panels'

const buzz = (fn: () => Promise<void>) => {
  fn().catch(() => {})
}
const spriteOf = (crop: ProduceId, grade: Grade): SpriteName => (grade === 0 ? crop : gradeId(crop, grade as Exclude<Grade, 0>))

/** 룰렛 칸 너비 · 보이는 칸 수 · 띠 길이 · 멈추는 칸. */
const SLOT = 56
const VISIBLE = 5
const REEL = 30
const STOP = REEL - 3
const SPIN_MS = 2800
/** 재료가 솥에 하나씩 떨어지는 간격. */
const DROP_MS = 170

const LINES = {
  idle: ['오늘은 무엇을 끓여 볼까?', '같은 것 셋이면 하나, 다섯이면 둘. 솥은 욕심을 좋아하지.', '실패해도 울지 마. 솥이 조금은 돌려준다네.'],
  ok: ['보게나! 솥이 웃었어!', '흐흐, 역시 내 솥이야.', '이건 장터에서 꽤 나가겠는걸?'],
  fail: ['펑… 이런, 솥이 삐졌군.', '다음엔 될 거야. 아마도.', '연기만 잔뜩이구먼.'],
}
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)]

type Stack = { crop: ProduceId; grade: Grade; count: number; next: Exclude<Grade, 0>; chance: number }
type Phase = { kind: 'pick' } | { kind: 'drop'; b: Brew } | { kind: 'spin'; b: Brew } | { kind: 'done'; b: Brew }

export default function AlchemyModal({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const stacks: Stack[] = []
  for (const crop of g.produce)
    for (const grade of ALL_GRADES) {
      const count = g.inventory[crop][grade]
      const next = mergeNext(crop, grade)
      if (count >= 3 && next !== null) stacks.push({ crop, grade, count, next, chance: MERGE_CHANCE[grade] ?? 0 })
    }
  const [sel, setSel] = useState<{ crop: ProduceId; grade: Grade } | null>(null)
  const [phase, setPhase] = useState<Phase>({ kind: 'pick' })
  const [line, setLine] = useState(() => pick(LINES.idle))
  const cur = sel ? stacks.find((s) => s.crop === sel.crop && s.grade === sel.grade) : undefined
  const busy = phase.kind === 'drop' || phase.kind === 'spin'

  const start = (n: 3 | 5) => {
    if (!cur || busy) return
    const b = g.brew(cur.crop, cur.grade, n)
    if (!b) return
    sfx('click')
    setLine('자, 들어간다…')
    setPhase({ kind: 'drop', b })
  }
  const close = () => {
    if (!busy) onClose()
  }

  return (
    <Modal maxWidth={460} onClose={close}>
      <View style={styles.head}>
        <Alchemist />
        <View style={styles.bubble}>
          <T bold style={{ fontSize: 13, color: '#4a2a5c' }}>{line}</T>
        </View>
      </View>
      <View style={{ width: 128, height: 112 }}>
        <Cauldron phase={phase} />
        {phase.kind === 'drop' && <Drops b={phase.b} onDone={() => setPhase({ kind: 'spin', b: phase.b })} />}
      </View>
      {(phase.kind === 'spin' || phase.kind === 'done') && (
        <Roulette
          key={`${phase.b.crop}-${phase.b.grade}-${phase.b.n}-${phase.kind === 'spin' ? 's' : 'd'}`}
          b={phase.b}
          spinning={phase.kind === 'spin'}
          onStop={() => {
            setPhase({ kind: 'done', b: phase.b })
            setLine(pick(phase.b.ok ? LINES.ok : LINES.fail))
            g.brewDone(phase.b)
          }}
        />
      )}
      {phase.kind === 'done' && <Result b={phase.b} />}
      {!busy && (
        <>
          <T bold style={{ fontSize: 12, color: '#5a4024', alignSelf: 'flex-start' }}>맡길 재료 (같은 등급 3개 이상)</T>
          {stacks.length === 0 ? (
            <T style={{ fontSize: 12, color: colors.muted }}>같은 등급 작물이 3개 이상 있어야 해요. 특수 등급 · 태초는 합성할 수 없어요.</T>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ alignSelf: 'stretch' }} contentContainerStyle={{ gap: 6, paddingVertical: 2 }}>
              {stacks.map((s) => {
                const on = sel?.crop === s.crop && sel.grade === s.grade
                return (
                  <Pressable
                    key={`${s.crop}-${s.grade}`}
                    onPress={() => {
                      sfx('click')
                      setSel({ crop: s.crop, grade: s.grade })
                      if (phase.kind === 'done') setPhase({ kind: 'pick' })
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`${produceName(s.crop, s.grade)} ${s.count}개, 성공 ${Math.round(s.chance * 100)}%`}
                    style={[styles.card, on && styles.cardOn]}
                  >
                    <GradeTag grade={s.grade} />
                    <Sprite name={spriteOf(s.crop, s.grade)} size={48} />
                    <T bold numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ fontSize: 11 }}>{produceName(s.crop, s.grade)}</T>
                    <T style={{ fontSize: 10, color: colors.muted }}>{s.count}개 · {Math.round(s.chance * 100)}%</T>
                  </Pressable>
                )
              })}
            </ScrollView>
          )}
          {cur && (
            <View style={styles.order}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Sprite name={spriteOf(cur.crop, cur.grade)} size={24} />
                <T bold style={{ fontSize: 12 }}>→</T>
                <Sprite name={spriteOf(cur.crop, cur.next)} size={24} />
                <T bold style={{ fontSize: 12, color: GRADES[cur.next].color }}>{produceName(cur.crop, cur.next)}</T>
                <T style={{ fontSize: 11, color: colors.muted }}>성공 {Math.round(cur.chance * 100)}%</T>
              </View>
              <View style={{ flexDirection: 'row', gap: 6, alignSelf: 'stretch' }}>
                {([3, 5] as const).map((n) => (
                  <View key={n} style={{ flex: 1, opacity: cur.count >= n ? 1 : 0.4 }}>
                    <YellowButton label={`${n}개 넣기 (${n === 5 ? '성공 2개 · 실패 2개 남음' : '성공 1개 · 실패 1개 남음'})`} onPress={() => cur.count >= n && start(n)} />
                  </View>
                ))}
              </View>
            </View>
          )}
        </>
      )}
    </Modal>
  )
}

/** 연금술사 (광장 왕궁 연금술사 그림의 첫 장). */
function Alchemist() {
  return (
    <View style={{ width: 48, height: 72, overflow: 'hidden' }}>
      <Image source={palWalks.alchemist} contentFit="fill" style={{ width: 48 * 6, height: 72 }} />
    </View>
  )
}

/** 큰 솥: 두 장을 번갈아 보글보글. 도는 동안은 더 빨리 끓고 덜컹거린다. */
function Cauldron({ phase }: { phase: Phase }) {
  const hot = phase.kind === 'drop' || phase.kind === 'spin'
  const [f, setF] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setF((v) => 1 - v), hot ? 120 : 320)
    return () => clearInterval(t)
  }, [hot])
  const shake = useSharedValue(0)
  useEffect(() => {
    if (phase.kind === 'done') {
      const big = phase.b.ok ? 6 : 3
      shake.value = withSequence(withTiming(-big, { duration: 40 }), withTiming(big, { duration: 60 }), withTiming(-big / 2, { duration: 60 }), withTiming(0, { duration: 80 }))
    }
  }, [phase, shake])
  const rock = hot ? (f ? 1 : -1) : 0
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }))
  return (
    <Animated.View style={[StyleSheet.absoluteFill, a]}>
      <View style={[StyleSheet.absoluteFill, { transform: [{ rotate: `${rock * 2}deg` }] }]}>
        <Image source={cauldronFrames[f]} contentFit="fill" style={StyleSheet.absoluteFill} />
      </View>
    </Animated.View>
  )
}

/** 재료가 하나씩 솥으로 퐁당 (딸깍 · 가벼운 진동). */
function Drops({ b, onDone }: { b: Brew; onDone: () => void }) {
  const [k, setK] = useState(0)
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })
  useEffect(() => {
    if (k >= b.n) {
      const t = setTimeout(() => done.current(), 260)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => {
      sfx('pop')
      buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
      setK((v) => v + 1)
    }, DROP_MS)
    return () => clearTimeout(t)
  }, [k, b.n])
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: -6, flexDirection: 'row', justifyContent: 'center', gap: 4 }} pointerEvents="none">
      {Array.from({ length: b.n }, (_, i) => (
        <Drop key={i} name={spriteOf(b.crop, b.grade)} gone={i < k} />
      ))}
    </View>
  )
}
function Drop({ name, gone }: { name: SpriteName; gone: boolean }) {
  const y = useSharedValue(0)
  useEffect(() => {
    if (gone) y.value = withTiming(1, { duration: DROP_MS, easing: Easing.in(Easing.quad) })
  }, [gone, y])
  const a = useAnimatedStyle(() => ({ opacity: 1 - y.value, transform: [{ translateY: y.value * 70 }, { scale: 1 - y.value * 0.5 }] }))
  return (
    <Animated.View style={a}>
      <Sprite name={name} size={24} />
    </Animated.View>
  )
}

/** 성공 · 실패 칸이 섞인 띠. 성공 칸 비율은 확률과 비슷하게, 멈추는 칸은 결과. */
function Roulette({ b, spinning, onStop }: { b: Brew; spinning: boolean; onStop: () => void }) {
  const chance = MERGE_CHANCE[b.grade] ?? 0.5
  const [reel] = useState(() => {
    const r: boolean[] = []
    for (let i = 0; i < REEL; i++) r.push(i % 2 === 0 ? Math.random() < Math.max(0.35, chance) : Math.random() < chance * 0.6)
    r[STOP] = b.ok
    // 멈추기 바로 앞뒤는 반대 칸: 아슬아슬하게 보이게.
    r[STOP - 1] = !b.ok
    r[STOP + 1] = !b.ok
    return r
  })
  const x = useSharedValue(spinning ? 0 : -STOP * SLOT)
  const stopped = useRef(onStop)
  useEffect(() => {
    stopped.current = onStop
  })
  const tick = () => {
    sfx('click')
    buzz(() => Haptics.selectionAsync())
  }
  useAnimatedReaction(
    () => Math.floor((-x.value + SLOT / 2) / SLOT),
    (i, prev) => {
      if (spinning && prev !== null && i !== prev) runOnJS(tick)()
    },
  )
  useEffect(() => {
    if (!spinning) return
    // 빠르게 돌다가 끝에서 길게 늘어진다 (마지막 두세 칸이 애간장).
    x.value = withTiming(-STOP * SLOT, { duration: SPIN_MS, easing: Easing.bezier(0.12, 0.8, 0.18, 1) })
    const t = setTimeout(() => {
      buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium))
      setTimeout(() => stopped.current(), 380)
    }, SPIN_MS + 60)
    return () => clearTimeout(t)
  }, [spinning, x])
  const strip = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }))
  const win = SLOT * VISIBLE
  return (
    <View style={[styles.window, { width: win }]}>
      <Animated.View style={[{ flexDirection: 'row', position: 'absolute', left: win / 2 - SLOT / 2, top: 0, bottom: 0 }, strip]}>
        {reel.map((hit, i) => (
          <View key={i} style={[styles.slot, { backgroundColor: hit ? '#fff4c8' : '#e4dccd' }]}>
            <Sprite name={spriteOf(b.crop, hit ? b.next : b.grade)} size={40} style={!hit && { opacity: 0.55 }} />
            <T bold style={{ fontSize: 9, color: hit ? GRADES[b.next].color : '#8a7a62' }}>{hit ? '성공' : '실패'}</T>
          </View>
        ))}
      </Animated.View>
      <View style={[styles.pointer, { left: win / 2 - SLOT / 2 }]} pointerEvents="none" />
    </View>
  )
}

/** 결과: 성공이면 번쩍 · 통통 튀며 등장, 실패면 잿빛 연기. */
function Result({ b }: { b: Brew }) {
  const s = useSharedValue(0)
  const flash = useSharedValue(b.ok ? 1 : 0)
  useEffect(() => {
    s.value = withSpring(1, { damping: 7, stiffness: 180 })
    flash.value = withDelay(60, withTiming(0, { duration: 420 }))
    if (b.ok) {
      sfx(spotLevel(b.next) >= 1 ? 'jackpot' : 'reward')
      buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
      setTimeout(() => buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)), 140)
    } else {
      sfx('break')
      buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error))
    }
  }, [b, s, flash])
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: 0.4 + s.value * 0.6 }], opacity: Math.min(1, s.value * 2) }))
  const fl = useAnimatedStyle(() => ({ opacity: flash.value }))
  const shown = b.ok ? b.next : b.grade
  return (
    <View style={styles.result}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#ffffff' }, fl]} pointerEvents="none" />
      <Animated.View style={[{ alignItems: 'center', gap: 2 }, pop]}>
        <GradeSprite name={spriteOf(b.crop, shown)} grade={shown} style={!b.ok && { opacity: 0.7 }} />
        <T bold style={{ fontSize: 16, color: b.ok ? GRADES[b.next].color : '#8a7a62' }}>{b.ok ? `성공! ${produceName(b.crop, b.next)} ×${b.out}` : `실패… ${produceName(b.crop, b.grade)} ×${b.out} 남음`}</T>
      </Animated.View>
      {!b.ok && <Smoke />}
    </View>
  )
}

/** 실패 연기: 잿빛 네모 몇 개가 뭉게뭉게 올라가며 사라진다. */
function Smoke() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {[-34, -12, 10, 30].map((dx, i) => (
        <Puff key={i} dx={dx} delay={i * 70} />
      ))}
    </View>
  )
}
function Puff({ dx, delay }: { dx: number; delay: number }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withDelay(delay, withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) }))
  }, [delay, t])
  const a = useAnimatedStyle(() => ({ opacity: 0.8 * (1 - t.value), transform: [{ translateX: dx * (0.6 + t.value) }, { translateY: -40 * t.value }, { scale: 0.6 + t.value }] }))
  return <Animated.View style={[{ position: 'absolute', left: '50%', top: 30, width: 14, height: 14, marginLeft: -7, backgroundColor: '#a8a098' }, a]} />
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'stretch' },
  bubble: { flex: 1, padding: 8, borderWidth: 2, borderColor: '#7448b0', backgroundColor: '#f4ecff' },
  card: { width: 84, alignItems: 'center', gap: 2, padding: 4, borderWidth: 2, borderColor: '#d8c098', backgroundColor: '#fff6e0' },
  cardOn: { borderColor: '#7448b0', backgroundColor: '#efe4ff' },
  order: { alignSelf: 'stretch', gap: 6, padding: 8, borderWidth: 2, borderColor: '#d8c098', backgroundColor: '#fffaf0' },
  window: { height: 64, overflow: 'hidden', borderWidth: 3, borderColor: '#5a3a2a', backgroundColor: '#3a2a22' },
  slot: { width: SLOT, height: 58, alignItems: 'center', justifyContent: 'center', borderRightWidth: 2, borderColor: '#5a3a2a' },
  pointer: { position: 'absolute', top: 0, bottom: 0, width: SLOT, borderWidth: 3, borderColor: '#ffd35a' },
  result: { alignSelf: 'stretch', alignItems: 'center', paddingVertical: 8, minHeight: 90 },
})
