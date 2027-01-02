// 농장섬 연금술 공방: 같은 등급 작물 3 · 5 개를 맡기면 유리관에 하나씩 넣고 전기를 먹인다.
// 재료가 관마다 하나씩 떨어지고 (딸깍) → 관 사이 · 관 안으로 번개가 빠지직, 점점 세지며 화면이 떨린다 → 마지막에 번쩍! →
// 아래에 결과: 성공은 '대성공!' 이 쾅 (관이 금빛), 실패는 '실패…' 도장 (관에서 잿빛 연기).
import * as Haptics from 'expo-haptics'
import { Image } from 'expo-image'
import { useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated'
import { boltH, boltV, palWalks, tubeImage } from '../assets'
import { ALL_GRADES, CROP_IDS, GRADES, MERGE_CHANCE, PRODUCE, gradeId, mergeNext, produceName, spotLevel, type Grade, type ProduceId, type SpriteName } from '../game/data'
import { sfx } from '../sfx'
import type { Brew, FarmGame } from '../game/useFarmGame'
import { colors } from '../theme'
import { Modal } from './Orchard'
import Sprite, { GradeSprite } from './Sprite'
import T from './T'
import { GradeTag, YellowButton } from './panels/Panels'
import { FRUIT_IDS } from '../game/orchard'
import { FISH_IDS } from '../game/fishery'
import { GOOD_IDS } from '../game/ranch'
import { DOGS, DOG_MERGE_NEED, DOG_PERKS, DOG_RANKS, dogPerkValue, dogRankOf, dogSprite, type DogId } from '../game/shop'

/** 재료 분류: 밭작물 · 과일 · 물고기 · 목장. */
const CATS = [
  { id: 'crop', label: '밭작물', ids: CROP_IDS as readonly ProduceId[] },
  { id: 'fruit', label: '과일', ids: FRUIT_IDS as readonly ProduceId[] },
  { id: 'fish', label: '물고기', ids: FISH_IDS as readonly ProduceId[] },
  { id: 'good', label: '목장', ids: GOOD_IDS as readonly ProduceId[] },
  { id: 'dog', label: '동물', ids: [] as readonly ProduceId[] },
] as const
type CatId = (typeof CATS)[number]['id']
const catOf = (crop: ProduceId): CatId => CATS.find((c) => c.ids.includes(crop))?.id ?? 'crop'

const buzz = (fn: () => Promise<void>) => {
  fn().catch(() => {})
}
const spriteOf = (crop: ProduceId, grade: Grade): SpriteName => (grade === 0 ? crop : gradeId(crop, grade as Exclude<Grade, 0>))
const pick = <V,>(a: V[]) => a[Math.floor(Math.random() * a.length)]

/** 유리관 그림 16×40px 을 3배. 관 사이 틈. 유리 안쪽 (그림 px 7~33). */
const K = 3
const TW = 16 * K
const TH = 40 * K
const GAP = 18
const GLASS_TOP = 7 * K
const GLASS_H = 27 * K
/** 재료가 관에 하나씩 떨어지는 간격, 전기 먹이는 시간, 번개 한 번 바뀌는 간격. */
const DROP_MS = 230
const ZAP_MS = 2300
const TICK_MS = 70
const TICKS = Math.floor(ZAP_MS / TICK_MS)

const LINES = {
  idle: ['재료를 골라 주게. 유리관에 넣고 전기를 먹여 보지!', '셋이면 하나, 다섯이면 둘. 전압은 내가 책임지지.', '실패해도 재료 일부는 돌아온다네. 걱정 말게.'],
  zap: ['전압 올린다! 물러서게!', '빠지직… 좋아, 좋아!', '관이 버텨 줘야 할 텐데…'],
  ok: ['성공이다! 내 천재성에 나도 놀랐네!', '보게, 반짝반짝하지 않나!', '흐흐, 오늘 전기 맛이 좋구먼.'],
  fail: ['펑! …관이 못 버텼군.', '전압이 조금 셌나 보네.', '다음엔 될 걸세. 아마도.'],
}

type Stack = { crop: ProduceId; grade: Grade; count: number; next: Exclude<Grade, 0>; chance: number }
type Phase = { kind: 'pick' } | { kind: 'fill'; b: Brew } | { kind: 'zap'; b: Brew } | { kind: 'done'; b: Brew }

export default function AlchemyModal({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const stacks: Stack[] = []
  for (const crop of g.produce)
    for (const grade of ALL_GRADES) {
      const count = g.inventory[crop][grade]
      const next = mergeNext(crop, grade)
      if (count >= 3 && next !== null) stacks.push({ crop, grade, count, next, chance: MERGE_CHANCE[grade] ?? 0 })
    }
  const [sel, setSel] = useState<{ crop: ProduceId; grade: Grade } | null>(null)
  // 분류 → 종류 → 등급 순서로 고른다. 맡길 수 있는 것이 있는 분류 · 종류만 보인다.
  const ownDogs = DOGS.filter((d) => g.extras.dogs.includes(d.id))
  const cats = CATS.filter((c) => (c.id === 'dog' ? ownDogs.length > 0 : stacks.some((s) => catOf(s.crop) === c.id)))
  /** 동물 탭에서 고른 강아지 (희귀도 올리기). */
  const [dogPick, setDogPick] = useState<DogId | null>(null)
  const [catPick, setCatPick] = useState<CatId | null>(null)
  const cat = cats.find((c) => c.id === catPick) ?? cats[0]
  const kinds = cat ? [...new Set(stacks.filter((s) => catOf(s.crop) === cat.id).map((s) => s.crop))] : []
  const [kindPick, setKindPick] = useState<ProduceId | null>(null)
  const gradeStacks = stacks.filter((s) => s.crop === kindPick)
  const [phase, setPhase] = useState<Phase>({ kind: 'pick' })
  // 처음 열면 규칙을 아주 짧게.
  const [line, setLine] = useState('3개는 1개로, 5개는 2개로 만들어 주지!')
  /** 관에 들어간 재료 수, 전기 먹인 지 지난 틱. */
  const [filled, setFilled] = useState(0)
  const [tick, setTick] = useState(0)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const cur = sel ? stacks.find((s) => s.crop === sel.crop && s.grade === sel.grade) : undefined
  const busy = phase.kind === 'fill' || phase.kind === 'zap'
  /** 1단계: 분류 · 종류 고르기 (관 없이). 2단계: 관 · 등급 · 맡기기. */
  const lab = phase.kind !== 'pick' || gradeStacks.length > 0
  const back = () => {
    sfx('click')
    setSel(null)
    setKindPick(null)
    setDogPick(null)
    setPhase({ kind: 'pick' })
  }
  /** 강아지 합치기: 번쩍 · 떨림과 함께 희귀도가 오른다. */
  const mergeDog = (id: DogId) => {
    if (!g.mergeDog(id)) return
    const r = dogRankOf(g.extras, id)
    flash.set(withSequence(withTiming(1, { duration: 60 }), withTiming(0, { duration: 420 })))
    jolt(10)
    sfx('jackpot')
    buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
    setLine(`좋아! ${DOGS.find((d) => d.id === id)?.name}가 ${DOG_RANKS[Math.min(2, r + 1)].label} 강아지가 됐네!`)
  }
  const n = phase.kind === 'pick' ? (cur && cur.count >= 5 ? 5 : 3) : phase.b.n

  // 화면 흔들림 · 번쩍.
  const shake = useSharedValue(0)
  const flash = useSharedValue(0)
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }))
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.value }))
  const jolt = (px: number) => {
    shake.set(withSequence(withTiming(-px, { duration: 35 }), withTiming(px, { duration: 50 }), withTiming(-px * 0.6, { duration: 50 }), withTiming(px * 0.3, { duration: 50 }), withTiming(0, { duration: 60 })))
  }

  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms))
  const start = (count: 3 | 5) => {
    if (!cur || busy) return
    const b = g.brew(cur.crop, cur.grade, count)
    if (!b) return
    setPhase({ kind: 'fill', b })
    setFilled(0)
    setTick(0)
    setLine('관에 하나씩 넣겠네…')
    // 1) 재료가 관마다 하나씩 퐁당.
    for (let i = 1; i <= count; i++)
      later(() => {
        setFilled(i)
        sfx('pop')
        buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
      }, i * DROP_MS)
    const zapAt = count * DROP_MS + 350
    // 2) 전기: 틱마다 번개가 바뀌고, 점점 세진다 (소리 · 진동 · 떨림도).
    later(() => {
      setPhase({ kind: 'zap', b })
      setLine(pick(LINES.zap))
    }, zapAt)
    for (let t = 1; t <= TICKS; t++)
      later(() => {
        setTick(t)
        const p = t / TICKS
        if (t % 2 === 0 || p > 0.6) sfx('click')
        if (p > 0.3) buzz(() => Haptics.impactAsync(p > 0.75 ? Haptics.ImpactFeedbackStyle.Rigid : Haptics.ImpactFeedbackStyle.Light))
        if (p > 0.5 && t % 3 === 0) jolt(1 + p * 4)
      }, zapAt + t * TICK_MS)
    // 3) 번쩍! → 결과.
    const endAt = zapAt + ZAP_MS + 80
    later(() => {
      flash.set(withSequence(withTiming(1, { duration: 60 }), withTiming(0, { duration: 420 })))
      sfx('hit')
      buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
    }, endAt)
    later(() => {
      setPhase({ kind: 'done', b })
      setLine(pick(b.ok ? LINES.ok : LINES.fail))
      if (b.ok) {
        jolt(spotLevel(b.next) >= 1 ? 12 : 8)
        sfx(spotLevel(b.next) >= 1 ? 'jackpot' : 'reward')
        later(() => buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)), 110)
        later(() => buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)), 240)
      } else {
        jolt(6)
        sfx('break')
        buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error))
      }
      // 성공이면 곧바로 '발견!!' 연출 (화면 가득).
      g.brewDone(b)
    }, endAt + 180)
  }
  const close = () => {
    if (!busy) onClose()
  }

  const zapP = phase.kind === 'zap' ? tick / TICKS : 0
  const content = phase.kind === 'pick' ? null : phase.b
  return (
    <Modal maxWidth={460} onClose={close}>
      <Animated.View style={[{ alignSelf: 'stretch', alignItems: 'center', gap: 8 }, shakeStyle]}>
        <View style={styles.head}>
          {(lab || dogPick) && !busy && (
            <Pressable onPress={back} hitSlop={8} accessibilityRole="button" accessibilityLabel="뒤로 가기" style={styles.backBtn}>
              <BackArrow />
            </Pressable>
          )}
          <Alchemist />
          <View style={styles.bubble}>
            <T bold style={{ fontSize: 13, color: '#4a2a5c' }}>{line}</T>
          </View>
        </View>
        {lab && (
        <View style={styles.lab}>
          <View style={styles.labInner}>
            <Tubes n={n} item={content ? spriteOf(content.crop, content.grade) : cur ? spriteOf(cur.crop, cur.grade) : null} filled={phase.kind === 'pick' ? 0 : phase.kind === 'fill' ? filled : n} zap={zapP} tick={tick} result={phase.kind === 'done' ? (phase.b.ok ? 'ok' : 'fail') : null} preview={phase.kind === 'pick'} />
            {/* 결과는 관 위에 겹쳐 찍는다 (창이 길어지지 않게). */}
            {phase.kind === 'done' && (
              <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]} pointerEvents="none">
                <Result b={phase.b} />
              </View>
            )}
            <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#f4fbff' }, flashStyle]} pointerEvents="none" />
          </View>
        </View>
        )}
        {busy && <T style={{ fontSize: 12, color: colors.muted }}>전기를 먹이는 중…</T>}
      </Animated.View>
      {!busy && (
        <>
          {lab || dogPick ? null : cats.length === 0 ? (
            <T style={{ fontSize: 12, color: colors.muted }}>같은 등급 작물이 3개 이상 있어야 해요. 특수 등급 · 태초는 맡길 수 없어요.</T>
          ) : (
            <View style={{ alignSelf: 'stretch', gap: 6 }}>
              {/* 1) 분류 */}
              <View style={styles.catBar}>
                {cats.map((c) => {
                  const on = c.id === cat?.id
                  return (
                    <Pressable
                      key={c.id}
                      onPress={() => {
                        sfx('click')
                        setCatPick(c.id)
                        setKindPick(null)
                      }}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: on }}
                      style={[styles.catItem, on && styles.catItemOn]}
                    >
                      <T bold={on} style={{ fontSize: 13, color: on ? '#4a2a5c' : '#8a7458' }}>{c.label}</T>
                    </Pressable>
                  )
                })}
              </View>
              {/* 2) 종류 (동물 탭은 강아지) */}
              <View style={styles.kindGrid}>
                {cat?.id === 'dog' &&
                  ownDogs.map((d) => {
                    const r = dogRankOf(g.extras, d.id)
                    return (
                      <Pressable
                        key={d.id}
                        onPress={() => {
                          sfx('click')
                          setDogPick(d.id)
                          setLine(r >= 2 ? '이 녀석은 벌써 전설이라네. 더 올릴 데가 없지!' : `같은 ${d.name}를 데려오면 합쳐 주지!`)
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`${d.name} ${DOG_RANKS[r].label}`}
                        style={styles.kind}
                      >
                        <View style={[styles.rankTag, { backgroundColor: DOG_RANKS[r].color }]}>
                          <T bold style={styles.rankTagText}>{DOG_RANKS[r].label}</T>
                        </View>
                        <Sprite name={dogSprite(d.id)} size={44} />
                        <T bold numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ fontSize: 12, color: '#5a4630' }}>{d.name}</T>
                      </Pressable>
                    )
                  })}
                {kinds.map((k) => {
                  return (
                    <Pressable
                      key={k}
                      onPress={() => {
                        sfx('click')
                        setKindPick(k)
                        const first = stacks.find((s) => s.crop === k)
                        if (first) setSel({ crop: k, grade: first.grade })
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={PRODUCE[k].name}
                      style={styles.kind}
                    >
                      <Sprite name={k} size={44} />
                      <T bold numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ fontSize: 12, color: '#5a4630' }}>{PRODUCE[k].name}</T>
                    </Pressable>
                  )
                })}
              </View>
            </View>
          )}
          {/* 강아지 희귀도 올리기 */}
          {dogPick && <DogMerge id={dogPick} g={g} onMerge={() => mergeDog(dogPick)} />}
          {/* 등급 */}
          {lab && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ alignSelf: 'stretch' }} contentContainerStyle={{ gap: 6, paddingVertical: 2 }}>
              {gradeStacks.map((s) => (
                <Pressable
                  key={`${s.crop}-${s.grade}`}
                  onPress={() => {
                    sfx('click')
                    setSel({ crop: s.crop, grade: s.grade })
                    if (phase.kind === 'done') setPhase({ kind: 'pick' })
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`${produceName(s.crop, s.grade)} ${s.count}개`}
                  style={[styles.card, sel?.crop === s.crop && sel.grade === s.grade && styles.cardOn]}
                >
                  <GradeTag grade={s.grade} />
                  <View>
                    <Sprite name={spriteOf(s.crop, s.grade)} size={48} />
                    <T bold style={styles.count}>{s.count}</T>
                  </View>
                  <T bold numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ fontSize: 11 }}>{produceName(s.crop, s.grade)}</T>
                </Pressable>
              ))}
            </ScrollView>
          )}
          {lab && (
            <View style={styles.order}>
              {cur ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Sprite name={spriteOf(cur.crop, cur.grade)} size={24} />
                  <T bold style={{ fontSize: 12 }}>→</T>
                  <Sprite name={spriteOf(cur.crop, cur.next)} size={24} />
                  <T bold style={{ fontSize: 12, color: GRADES[cur.next].color }}>{produceName(cur.crop, cur.next)}</T>
                  <T style={{ fontSize: 11, color: colors.muted }}>성공 {Math.round(cur.chance * 100)}%</T>
                </View>
              ) : (
                <T style={{ fontSize: 12, color: colors.muted }}>이 재료는 더 맡길 수 없어요.</T>
              )}
              <View style={{ flexDirection: 'row', gap: 6, alignSelf: 'stretch' }}>
                {cur && (
                  <View style={{ flex: 1, flexDirection: 'row', gap: 6 }}>
                    {([3, 5] as const).map((c) => (
                      <View key={c} style={{ flex: 1, opacity: cur.count >= c ? 1 : 0.4 }}>
                        <YellowButton label={`${c}개 맡기기`} onPress={() => cur.count >= c && start(c)} />
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>
          )}
        </>
      )}
    </Modal>
  )
}

/** 강아지 한 마리: 지금 희귀도 → 다음 희귀도, 재주가 얼마나 세지는지, 합칠 같은 강아지 수. */
function DogMerge({ id, g, onMerge }: { id: DogId; g: FarmGame; onMerge: () => void }) {
  const d = DOGS.find((x) => x.id === id)!
  const r = dogRankOf(g.extras, id)
  const perk = DOG_PERKS[id]
  const spare = g.extras.dogSpare?.[id] ?? 0
  const top = r >= 2
  const need = top ? 0 : DOG_MERGE_NEED[r as 0 | 1]
  const nextR = Math.min(2, r + 1) as 0 | 1 | 2
  return (
    <View style={styles.order}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Sprite name={dogSprite(id)} size={56} />
        <View style={{ flex: 1, gap: 2 }}>
          <T bold style={{ fontSize: 13 }}>
            {d.name} <T bold style={{ color: DOG_RANKS[r].color }}>{DOG_RANKS[r].label}</T>
            {!top && (
              <>
                {' → '}
                <T bold style={{ color: DOG_RANKS[nextR].color }}>{DOG_RANKS[nextR].label}</T>
              </>
            )}
          </T>
          <T style={{ fontSize: 11, color: '#5a4630' }}>{perk.name}: {perk.text(dogPerkValue(id, r))}</T>
          {!top && <T style={{ fontSize: 11, color: DOG_RANKS[nextR].color }}>{DOG_RANKS[nextR].label}: {perk.text(dogPerkValue(id, nextR))}</T>}
        </View>
      </View>
      {top ? (
        <T style={{ fontSize: 12, color: colors.muted }}>가장 높은 희귀도예요.</T>
      ) : (
        <>
          <T style={{ fontSize: 11, color: colors.muted }}>같은 {d.name} {spare} / {need}마리 (상점에서 한 마리 더 데려와요)</T>
          <View style={{ opacity: spare >= need ? 1 : 0.4 }}>
            <YellowButton label={`합쳐서 ${DOG_RANKS[nextR].label}로`} onPress={() => spare >= need && onMerge()} />
          </View>
        </>
      )}
    </View>
  )
}

/** 뒤로 가기 화살표: 픽셀 블록으로 그린 '<' (3px 한 칸). */
const ARROW = ['..##', '.##.', '##..', '.##.', '..##']
function BackArrow() {
  const u = 3
  return (
    <View style={{ width: 4 * u, height: 5 * u }}>
      {ARROW.flatMap((row, y) => [...row].map((c, x) => (c === '#' ? <View key={`${x}-${y}`} style={{ position: 'absolute', left: x * u, top: y * u, width: u, height: u, backgroundColor: '#4a2a5c' }} /> : null)))}
    </View>
  )
}

/** 연금술사 (왕궁 연금술사 그림의 첫 장). */
function Alchemist() {
  return (
    <View style={{ width: 48, height: 72, overflow: 'hidden' }}>
      <Image source={palWalks.alchemist} contentFit="fill" style={{ width: 48 * 6, height: 72 }} />
    </View>
  )
}

/** 번개 한 장 (4장 띠에서 v 번째). */
function Bolt({ src, w, h, v, left, top }: { src: number; w: number; h: number; v: number; left: number; top: number }) {
  return (
    <View style={{ position: 'absolute', left, top, width: w, height: h, overflow: 'hidden' }} pointerEvents="none">
      <Image source={src} contentFit="fill" style={{ width: w * 4, height: h, marginLeft: -v * w }} />
    </View>
  )
}

/** 유리관 n 개 한 줄. 들어간 관엔 재료가 떠 있고, 전기 먹이는 동안 번개가 튄다. */
function Tubes({ n, item, filled, zap, tick, result, preview }: { n: number; item: SpriteName | null; filled: number; zap: number; tick: number; result: 'ok' | 'fail' | null; preview: boolean }) {
  const width = n * TW + (n - 1) * GAP
  // 틱마다 어느 번개가 켜질지 (세질수록 많이). 같은 틱에선 같은 모양.
  const on = (i: number) => zap > 0 && ((tick * 7 + i * 13) % 10) / 10 < 0.25 + zap * 0.7
  const variant = (i: number) => (tick * 3 + i * 5) % 4
  return (
    <View style={{ width, height: TH + 8, marginTop: 4 }}>
      {Array.from({ length: n }, (_, i) => (
        <View key={i} style={{ position: 'absolute', left: i * (TW + GAP), top: 4, width: TW, height: TH }}>
          {/* 유리 안 빛: 전기 먹이면 하늘색이 깜빡, 성공은 금빛, 실패는 잿빛. */}
          <View
            style={{
              position: 'absolute',
              left: 4 * K,
              top: GLASS_TOP,
              width: 8 * K,
              height: GLASS_H,
              backgroundColor: result === 'ok' ? '#ffd35a' : result === 'fail' ? '#5a5660' : '#6ad8ff',
              opacity: result ? 0.55 : zap > 0 ? (on(i + 20) ? 0.35 + zap * 0.4 : 0.12) : 0,
            }}
          />
          {item && (i < filled || preview) && <Floating name={item} i={i} ghost={preview} shake={zap} />}
          <Image source={tubeImage} contentFit="fill" style={StyleSheet.absoluteFill} />
          {on(i + 40) && <Bolt src={boltV} w={24} h={68} v={variant(i)} left={TW / 2 - 12} top={GLASS_TOP + 6} />}
          {result === 'fail' && <Smoke />}
        </View>
      ))}
      {/* 관 사이 번개 */}
      {Array.from({ length: n - 1 }, (_, i) =>
        on(i) ? <Bolt key={`h${i}`} src={boltH} w={GAP + 16} h={20} v={variant(i + 1)} left={(i + 1) * (TW + GAP) - GAP - 8} top={4 + TH / 2 - 10 - ((i + tick) % 3) * 8} /> : null,
      )}
    </View>
  )
}

/** 관 속에 떠 있는 재료: 떨어질 때는 위에서 퐁, 전기 먹이는 동안 바들바들. ghost: 고르는 중 (흐리게). */
function Floating({ name, i, ghost, shake }: { name: SpriteName; i: number; ghost: boolean; shake: number }) {
  const y = useSharedValue(ghost ? 0 : -60)
  useEffect(() => {
    if (!ghost) y.set(withSpring(0, { damping: 7, stiffness: 200 }))
  }, [ghost, y])
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }))
  const jitter = shake > 0 ? (((i * 3 + Math.round(shake * 40)) % 3) - 1) * Math.ceil(shake * 2) : 0
  return (
    <Animated.View style={[{ position: 'absolute', left: TW / 2 - 18 + jitter, top: GLASS_TOP + GLASS_H / 2 - 18, opacity: ghost ? 0.35 : 1 }, a]}>
      <Sprite name={name} size={36} />
    </Animated.View>
  )
}

/** 실패 연기: 관 위로 잿빛 네모가 뭉게뭉게. */
function Smoke() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {[-8, 6].map((dx, i) => (
        <Puff key={i} dx={dx} delay={i * 90} />
      ))}
    </View>
  )
}
function Puff({ dx, delay }: { dx: number; delay: number }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.set(withDelay(delay, withTiming(1, { duration: 1000, easing: Easing.out(Easing.quad) })))
  }, [delay, t])
  const a = useAnimatedStyle(() => ({ opacity: 0.85 * (1 - t.value), transform: [{ translateX: dx * (1 + t.value) }, { translateY: -34 * t.value }, { scale: 0.6 + t.value }] }))
  return <Animated.View style={[{ position: 'absolute', left: TW / 2 - 6, top: 0, width: 12, height: 12, backgroundColor: '#9a948c' }, a]} />
}

/** 결과 (관 아래): 성공은 '대성공!' 이 크게 쾅 (통통), 실패는 도장이 비스듬히 찍힌다. */
function Result({ b }: { b: Brew }) {
  const s = useSharedValue(0)
  useEffect(() => {
    s.set(b.ok ? withSpring(1, { damping: 6, stiffness: 220 }) : withDelay(30, withTiming(1, { duration: 140, easing: Easing.in(Easing.quad) })))
  }, [b.ok, s])
  const stamp = useAnimatedStyle(() =>
    b.ok ? { transform: [{ scale: 0.3 + s.value * 0.7 }], opacity: Math.min(1, s.value * 2) } : { transform: [{ scale: 2.2 - s.value * 1.2 }, { rotate: '-6deg' }], opacity: Math.min(1, s.value * 3) },
  )
  const shown = b.ok ? b.next : b.grade
  return (
    <Animated.View style={[styles.result, b.ok ? styles.resultOk : styles.resultFail, stamp]}>
      <T bold style={[styles.banner, b.ok ? styles.win : styles.lose]}>{b.ok ? '대성공!' : '실패…'}</T>
      <GradeSprite name={spriteOf(b.crop, shown)} grade={shown} />
      <T bold style={{ fontSize: 13, color: b.ok ? GRADES[b.next].color : '#8a7a62' }}>{b.ok ? `${produceName(b.crop, b.next)} ×${b.out}` : `${produceName(b.crop, b.grade)} ×${b.out} 돌려받음`}</T>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'stretch' },
  bubble: { flex: 1, padding: 8, borderWidth: 2, borderColor: '#7448b0', backgroundColor: '#f4ecff' },
  lab: { alignSelf: 'stretch', padding: 3, backgroundColor: '#8a94a8', borderWidth: 2, borderColor: '#4a4a5c' },
  labInner: { alignItems: 'center', paddingVertical: 10, backgroundColor: '#1e2440', borderWidth: 2, borderColor: '#141830', overflow: 'hidden' },
  catBar: { flexDirection: 'row', gap: 4, borderBottomWidth: 2, borderBottomColor: '#c8a8e0' },
  catItem: { flex: 1, alignItems: 'center', paddingVertical: 6, backgroundColor: '#f4ecdc' },
  catItemOn: { backgroundColor: '#efe4ff' },
  kindGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  kind: { width: 78, alignItems: 'center', gap: 2, paddingVertical: 6, paddingHorizontal: 4, borderWidth: 2, borderColor: '#d8c098', backgroundColor: '#fff6e0' },
  backBtn: { alignSelf: 'flex-start', width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#7448b0', backgroundColor: '#f4ecff' },
  count: { position: 'absolute', right: -10, bottom: -2, fontSize: 11, color: '#fff', textShadowColor: '#3a2418', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 0 },
  rankTag: { paddingHorizontal: 4 },
  rankTagText: { fontSize: 9, color: '#fff' },
  card: { width: 84, alignItems: 'center', gap: 2, padding: 4, borderWidth: 2, borderColor: '#d8c098', backgroundColor: '#fff6e0' },
  cardOn: { borderColor: '#7448b0', backgroundColor: '#efe4ff' },
  order: { alignSelf: 'stretch', gap: 6, padding: 8, borderWidth: 2, borderColor: '#d8c098', backgroundColor: '#fffaf0' },
  result: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 4, borderWidth: 3 },
  resultOk: { backgroundColor: '#fff6d0', borderColor: '#d89a2a' },
  resultFail: { backgroundColor: '#ece6de', borderColor: '#8a7a62' },
  banner: { fontSize: 26, lineHeight: 32, textShadowColor: '#3a1a08', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 0 },
  win: { color: '#ffb020' },
  lose: { color: '#b0452f' },
})
