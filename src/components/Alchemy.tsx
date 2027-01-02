// 농장섬 연금술 공방: 같은 등급 작물 3 · 5 개를 맡기면 유리관에 하나씩 넣고 전기를 먹인다.
// 재료가 관마다 하나씩 떨어지고 (딸깍) → 관 사이 · 관 안으로 번개가 빠지직, 점점 세지며 화면이 떨린다 → 마지막에 번쩍! →
// 아래에 결과: 성공은 '대성공!' 이 쾅 (관이 금빛), 실패는 '실패…' 도장 (관에서 잿빛 연기).
import { AdButton } from './AdButton'
import * as Haptics from 'expo-haptics'
import { Image } from 'expo-image'
import { useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated'
import { boltH, boltV, labBg, tinkerFaces, tubeImage } from '../assets'
import { ALL_GRADES, CROP_IDS, GRADES, MERGE_CHANCE, PRODUCE, gradeId, mergeNext, produceName, sellPrice, spotLevel, type Grade, type ProduceId, type SpriteName } from '../game/data'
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
const now = () => Date.now()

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
/** 재료가 관에 들어갈 때 소리 높이: 도 · 레 · 미 · 파 · 솔. */
const NOTES = [1, 1.122, 1.26, 1.335, 1.498]
/** 꾹 눌러 충전: 가득 차는 시간. */
const CHARGE_MS = 1200
/** 두근두근: 전기 먹이는 동안 이 구간에 빛이 잠깐 꺼지고 (숨 고르기) 화면이 살짝 다가간다. */
const HUSH = [0.64, 0.74] as const

const LINES = {
  idle: ['재료 골라 주세요! 유리관에 넣고 전기 팍팍 먹여 볼게요!', '셋이면 하나, 다섯이면 둘! 전압은 제가 책임질게요.', '실패해도 재료 조금은 돌려드려요. 걱정 마세요!'],
  zap: ['전압 올려요! 물러서세요!', '빠지직… 좋아, 좋아!', '관아, 버텨 줘…!'],
  ok: ['성공! 역시 저 천재인가 봐요!', '봐요, 반짝반짝하죠?', '헤헤, 오늘 전기 맛 최고!'],
  fail: ['펑! …으으, 관이 못 버텼어요.', '전압이 좀 셌나 봐요… 에헤헤.', '다, 다음엔 꼭 될 거예요!'],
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
  const [line, setLine] = useState('3개는 1개로, 5개는 2개로 만들어 드려요!')
  /** 관에 들어간 재료 수, 전기 먹인 지 지난 틱. */
  const [filled, setFilled] = useState(0)
  const [tick, setTick] = useState(0)
  /** 꾹 누르는 동안 차는 전기 (0~1). 연속 성공 수. */
  const [charge, setCharge] = useState(0)
  const [streak, setStreak] = useState(0)
  /** 이번 판이 광고 보고 다시 시도한 판인지 (한 판에 한 번만). */
  const [retried, setRetried] = useState(false)
  const streakRef = useRef(0)
  const hold = useRef<{ at: number; timer?: ReturnType<typeof setInterval>; beat: number } | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout)
      if (hold.current?.timer) clearInterval(hold.current.timer)
    },
    [],
  )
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
  const zoom = useSharedValue(1)
  const zoomStyle = useAnimatedStyle(() => ({ transform: [{ scale: zoom.value }] }))
  const jolt = (px: number) => {
    shake.set(withSequence(withTiming(-px, { duration: 35 }), withTiming(px, { duration: 50 }), withTiming(-px * 0.6, { duration: 50 }), withTiming(px * 0.3, { duration: 50 }), withTiming(0, { duration: 60 })))
  }

  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms))
  /** preset: 광고 보고 다시 시도 (이미 굴린 결과로 연출만). */
  const start = (count: 3 | 5, power = 0, preset?: Brew) => {
    if (busy || (!cur && !preset)) return
    const b = preset ?? (cur ? g.brew(cur.crop, cur.grade, count) : null)
    if (!b) return
    setRetried(!!preset)
    setPhase({ kind: 'fill', b })
    setFilled(0)
    setTick(0)
    setLine('관에 하나씩 넣을게요…')
    // 1) 재료가 관마다 하나씩 퐁당.
    for (let i = 1; i <= count; i++)
      later(() => {
        setFilled(i)
        // 한 칸 갈 때마다 반음씩 올라간다 (도 · 레 · 미 …).
        sfx('pop', NOTES[i - 1])
        buzz(() => Haptics.impactAsync(i === count ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light))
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
        const hushed = p >= HUSH[0] && p < HUSH[1]
        // 두근두근: 빛이 꺼지는 순간 · 다시 켜지는 순간에 쿵.
        if (t === Math.ceil(HUSH[0] * TICKS)) {
          zoom.set(withTiming(1.05, { duration: 260, easing: Easing.out(Easing.quad) }))
          buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
        }
        if (t === Math.ceil(HUSH[1] * TICKS)) {
          buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
          jolt(4 + power * 4)
        }
        if (hushed) return
        if (t % 2 === 0 || p > 0.6) sfx('click', 1 + p * 0.5)
        // 진동은 막바지에만, 세 틱에 한 번 (매 틱 울리면 손이 저리다).
        if (p > 0.6 && t % 3 === 0) buzz(() => Haptics.impactAsync(p > 0.85 ? Haptics.ImpactFeedbackStyle.Rigid : Haptics.ImpactFeedbackStyle.Light))
        if (p > 0.5 && t % 3 === 0) jolt((1 + p * 4) * (1 + power * 0.6))
      }, zapAt + t * TICK_MS)
    // 3) 번쩍! → 결과.
    const endAt = zapAt + ZAP_MS + 80
    // 히트스톱: 하얗게 번쩍한 채 잠깐 딱 멈췄다가 터진다 (꽉 채워 쐈으면 더 길게).
    const stop = 110 + Math.round(power * 90)
    later(() => {
      flash.set(withSequence(withTiming(1, { duration: 30 }), withDelay(stop, withTiming(0, { duration: 420 }))))
      zoom.set(withDelay(stop, withTiming(1, { duration: 200 })))
      sfx('hit', 0.8)
      buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
    }, endAt)
    later(() => {
      const combo = b.ok ? streakRef.current + 1 : 0
      streakRef.current = combo
      setStreak(combo)
      setPhase({ kind: 'done', b })
      setLine(combo >= 2 ? `${combo}연속 성공! 관이 불타고 있어요!` : pick(b.ok ? LINES.ok : LINES.fail))
      if (b.ok) {
        // 관이 와장창 깨지며 (Tubes), 연속 성공일수록 더 세게.
        jolt((spotLevel(b.next) >= 1 ? 12 : 8) * (1 + power * 0.5) + Math.min(combo, 6) * 2)
        sfx(spotLevel(b.next) >= 1 || combo >= 3 ? 'jackpot' : 'reward')
        sfx('break', 1.3)
        later(() => buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)), 110)
        later(() => buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)), 240)
      } else {
        jolt(6)
        sfx('break')
        buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error))
      }
      // 성공이면 곧바로 '발견!!' 연출 (화면 가득).
      g.brewDone(b)
    }, endAt + stop + 40)
  }
  /** 꾹 누르기 시작: 관에 전기가 차오른다 (딸깍 · 진동이 점점 빨라짐). */
  const chargeStart = () => {
    if (busy || hold.current) return
    const h = { at: now(), beat: 0, timer: undefined as ReturnType<typeof setInterval> | undefined }
    hold.current = h
    h.timer = setInterval(() => {
      const c = Math.min(1, (now() - h.at) / CHARGE_MS)
      setCharge(c)
      // 찰수록 박자가 빨라진다.
      h.beat += 1
      const every = c >= 1 ? 2 : c > 0.6 ? 3 : 5
      if (h.beat % every === 0) {
        sfx('click', 1 + c * 0.8)
        // 진동은 딸깍 두 번에 한 번, 꽤 찼을 때부터.
        if (c > 0.5 && h.beat % (every * 2) === 0) buzz(() => Haptics.impactAsync(c >= 1 ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light))
      }
    }, 50)
  }
  /** 손을 떼면 발사: 찬 만큼 연출이 세진다 (확률은 그대로). */
  const chargeRelease = (c: 3 | 5) => {
    const h = hold.current
    if (!h) return
    if (h.timer) clearInterval(h.timer)
    hold.current = null
    const power = Math.min(1, (now() - h.at) / CHARGE_MS)
    setCharge(0)
    if (cur && cur.count >= c) start(c, power)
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
          <Tinker />
          <View style={styles.bubble}>
            <T bold style={{ fontSize: 13, color: '#4a2a5c' }}>{line}</T>
          </View>
        </View>
        {lab && (
        <View style={styles.lab}>
          <Animated.View style={[styles.labInner, zoomStyle]}>
            <Image source={labBg} contentFit="cover" style={StyleSheet.absoluteFill} />
            <Tubes charge={charge} hush={phase.kind === 'zap' && zapP >= HUSH[0] && zapP < HUSH[1]} tease={phase.kind === 'zap' && zapP > 0.8 && tick % 5 === 0 ? tick % n : -1} n={n} item={content ? spriteOf(content.crop, content.grade) : cur ? spriteOf(cur.crop, cur.grade) : null} filled={phase.kind === 'pick' ? 0 : phase.kind === 'fill' ? filled : n} zap={zapP} tick={tick} result={phase.kind === 'done' ? (phase.b.ok ? 'ok' : 'fail') : null} preview={phase.kind === 'pick'} />
            {/* 막판: 실험실 가장자리로 번개가 지직. */}
            {phase.kind === 'zap' && zapP > 0.75 && !(zapP >= HUSH[0] && zapP < HUSH[1]) && <EdgeZap tick={tick} p={(zapP - 0.75) / 0.25} />}
            {/* 성공: 등급 색 네모 충격파가 관에서 퍼진다 (희귀 이상은 두 겹). */}
            {phase.kind === 'done' && phase.b.ok && <Shockwave color={GRADES[phase.b.next].color} double={spotLevel(phase.b.next) >= 1} />}
            {/* 결과는 관 위에 겹쳐 찍는다 (창이 길어지지 않게). */}
            {phase.kind === 'done' && (
              <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]} pointerEvents="none">
                <Result b={phase.b} streak={streak} />
              </View>
            )}
            <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#f4fbff' }, flashStyle]} pointerEvents="none" />
          </Animated.View>
        </View>
        )}
        {busy && <T style={{ fontSize: 12, color: colors.muted }}>전기를 먹이는 중…</T>}
        {/* 실패하면: 광고 보고 같은 재료로 한 번 더 (한 판에 한 번). */}
        {phase.kind === 'done' && !phase.b.ok && !retried && (
          <View style={{ alignSelf: 'stretch' }}>
            <AdButton g={g} place="brew" short="광고 보고 다시 시도" onDone={() => start(phase.b.n, 0, g.rebrew(phase.b))} />
          </View>
        )}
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
                    <View style={styles.countBadge}>
                      <T bold style={styles.countText}>×{s.count}</T>
                    </View>
                  </View>
                  <T bold numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ fontSize: 11 }}>{produceName(s.crop, s.grade)}</T>
                </Pressable>
              ))}
            </ScrollView>
          )}
          {lab && (
            <View style={styles.order}>
              {cur && <T style={{ fontSize: 11, color: colors.muted }}>꾹 눌러 전기를 채우고 떼면 발사!</T>}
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
                        <ChargeButton label={`${c}개 맡기기`} charge={charge} disabled={cur.count < c} onStart={chargeStart} onRelease={() => chargeRelease(c)} onTap={() => cur.count >= c && start(c)} />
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

/** 꾹 눌러 충전하는 버튼: 누르는 동안 안쪽이 전기색으로 차오르고, 가득 차면 번쩍인다. 떼면 발사. */
function ChargeButton({ label, charge, disabled, onStart, onRelease, onTap }: { label: string; charge: number; disabled: boolean; onStart: () => void; onRelease: () => void; /** 누름 · 뗌 없이 눌렸을 때 (스크린 리더 등): 충전 없이 바로 발사. */ onTap: () => void }) {
  const [down, setDown] = useState(false)
  const pressed = useRef(false)
  const full = down && charge >= 1
  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => {
        pressed.current = true
        setDown(true)
        onStart()
      }}
      onPress={() => {
        if (!pressed.current) onTap()
        pressed.current = false
      }}
      onPressOut={() => {
        setDown(false)
        onRelease()
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.charge, down && { transform: [{ translateY: 2 }] }]}
    >
      <View style={[styles.chargeFill, { width: `${Math.round((down ? charge : 0) * 100)}%`, backgroundColor: full ? '#fff6a0' : '#8ae4ff' }]} />
      <T bold style={{ fontSize: 13, color: '#2c1d0e' }}>{down ? (full ? '가득! 놓으면 발사' : '충전 중…') : label}</T>
    </Pressable>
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

/** 공방 주인: 고글 소녀 기술자 얼굴 (44×44 도트, 다른 사람들 초상과 같은 그림체). */
function Tinker() {
  return (
    <View style={styles.face}>
      <Image source={tinkerFaces} contentFit="fill" style={{ width: 68, height: 68 }} />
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
/** charge: 꾹 누르는 동안 관에 차오르는 전기. hush: 두근두근 (빛 · 번개가 잠깐 꺼짐). tease: 이 관이 잠깐 금빛으로 번쩍 (될 듯 말 듯). */
function Tubes({ n, item, filled, zap, tick, result, preview, charge, hush, tease }: { n: number; item: SpriteName | null; filled: number; zap: number; tick: number; result: 'ok' | 'fail' | null; preview: boolean; charge: number; hush: boolean; tease: number }) {
  const width = n * TW + (n - 1) * GAP
  // 틱마다 어느 번개가 켜질지 (세질수록 많이). 같은 틱에선 같은 모양.
  const on = (i: number) => !hush && zap > 0 && ((tick * 7 + i * 13) % 10) / 10 < 0.25 + zap * 0.7
  const variant = (i: number) => (tick * 3 + i * 5) % 4
  return (
    <View style={{ width, height: TH + 8, marginTop: 4 }}>
      {Array.from({ length: n }, (_, i) => (
        <TubeShell key={i} left={i * (TW + GAP)} hit={i < filled && !preview} broken={result === 'ok'}>
          {/* 유리 안 빛: 전기 먹이면 하늘색이 깜빡, 성공은 금빛, 실패는 잿빛. */}
          <View
            style={{
              position: 'absolute',
              left: 4 * K,
              top: GLASS_TOP,
              width: 8 * K,
              height: GLASS_H,
              backgroundColor: result === 'fail' ? '#5a5660' : tease === i ? '#ffd35a' : charge > 0 && charge >= 1 && tick % 2 ? '#fff6a0' : '#6ad8ff',
              opacity: result === 'ok' ? 0 : result ? 0.55 : tease === i ? 0.75 : hush ? 0 : zap > 0 ? (on(i + 20) ? 0.35 + zap * 0.4 : 0.12) : charge > 0 ? 0.15 + charge * 0.5 : 0,
            }}
          />
          {item && (i < filled || preview) && result !== 'ok' && <Floating name={item} i={i} ghost={preview && charge === 0} shake={zap || charge * 0.5} gray={result === 'fail'} />}
          {result !== 'ok' && <Image source={tubeImage} contentFit="fill" style={StyleSheet.absoluteFill} />}
          {on(i + 40) && <Bolt src={boltV} w={24} h={68} v={variant(i)} left={TW / 2 - 12} top={GLASS_TOP + 6} />}
          {result === 'fail' && <Smoke />}
          {result === 'ok' && <Shards i={i} />}
        </TubeShell>
      ))}
      {/* 관 사이 번개 */}
      {Array.from({ length: n - 1 }, (_, i) =>
        on(i) ? <Bolt key={`h${i}`} src={boltH} w={GAP + 16} h={20} v={variant(i + 1)} left={(i + 1) * (TW + GAP) - GAP - 8} top={4 + TH / 2 - 10 - ((i + tick) % 3) * 8} /> : null,
      )}
    </View>
  )
}

/** 관 하나: 재료가 들어오는 순간 살짝 눌렸다 튄다. */
function TubeShell({ left, hit, broken, children }: { left: number; hit: boolean; broken: boolean; children: React.ReactNode }) {
  const sq = useSharedValue(0)
  useEffect(() => {
    if (hit) sq.set(withSequence(withDelay(120, withTiming(1, { duration: 60 })), withSpring(0, { damping: 5, stiffness: 320 })))
  }, [hit, sq])
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: sq.value * 6 }, { scaleY: 1 - sq.value * 0.1 }, { scaleX: 1 + sq.value * 0.08 }] }))
  void broken
  return <Animated.View style={[{ position: 'absolute', left, top: 4, width: TW, height: TH }, a]}>{children}</Animated.View>
}

/** 성공: 유리관이 도트 파편으로 와장창 깨져 사방으로 튀고 떨어진다. */
const SHARD_COLORS = ['#c8f0ff', '#ffffff', '#8ad0e8', '#9aa4b4', '#e8a050']
function Shards({ i }: { i: number }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: 12 }, (_, k) => (
        <Shard key={k} k={k} seed={i * 31 + k * 7} />
      ))}
    </View>
  )
}
function Shard({ k, seed }: { k: number; seed: number }) {
  const t = useSharedValue(0)
  const [v] = useState(() => {
    const r = (n: number) => {
      const x = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453
      return x - Math.floor(x)
    }
    const a = r(1) * Math.PI * 2
    const sp = 50 + r(2) * 90
    return { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70, y0: GLASS_TOP + r(3) * GLASS_H, s: (r(4) < 0.4 ? 2 : 1) * K, c: SHARD_COLORS[Math.floor(r(5) * SHARD_COLORS.length)] }
  })
  useEffect(() => {
    t.set(withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) }))
  }, [t])
  const a = useAnimatedStyle(() => ({
    opacity: t.value < 0.7 ? 1 : (1 - t.value) / 0.3,
    transform: [{ translateX: Math.round((v.vx * t.value) / K) * K }, { translateY: Math.round((v.vy * t.value + 160 * t.value * t.value) / K) * K }],
  }))
  void k
  return <Animated.View style={[{ position: 'absolute', left: TW / 2 - v.s / 2, top: v.y0, width: v.s, height: v.s, backgroundColor: v.c }, a]} />
}

/** 관 속에 떠 있는 재료: 떨어질 때는 위에서 퐁, 전기 먹이는 동안 바들바들. ghost: 고르는 중 (흐리게). */
function Floating({ name, i, ghost, shake, gray }: { name: SpriteName; i: number; ghost: boolean; shake: number; /** 실패: 재료가 재가 돼 잿빛. */ gray?: boolean }) {
  const y = useSharedValue(ghost ? 0 : -60)
  useEffect(() => {
    if (!ghost) y.set(withSpring(0, { damping: 7, stiffness: 200 }))
  }, [ghost, y])
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }))
  const jitter = shake > 0 ? (((i * 3 + Math.round(shake * 40)) % 3) - 1) * Math.ceil(shake * 2) : 0
  return (
    <Animated.View style={[{ position: 'absolute', left: TW / 2 - 18 + jitter, top: GLASS_TOP + GLASS_H / 2 - 18, opacity: ghost ? 0.35 : 1 }, a]}>
      <Sprite name={name} size={36} style={gray ? { opacity: 0.35 } : undefined} />
      {gray && <Sprite name={name} size={36} style={{ position: 'absolute', left: 0, top: 0, tintColor: '#3a3640', opacity: 0.7 }} />}
    </Animated.View>
  )
}

/** 실패 연기: 관 위로 잿빛 네모가 뭉게뭉게. */
function Smoke() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {PUFFS.map(([dx, size, c], i) => (
        <Puff key={i} dx={dx} size={size} color={c} delay={i * 70} />
      ))}
    </View>
  )
}
/** 검은 연기 뭉치: 옆으로 비킨 거리 · 크기 · 색. 푸슉 솟았다가 퍼지며 흩어진다. */
const PUFFS: [number, number, string][] = [
  [-10, 15, '#2e2a30'],
  [8, 18, '#3a3640'],
  [-2, 21, '#24202a'],
  [12, 12, '#4a4550'],
  [-14, 12, '#4a4550'],
  [2, 15, '#2e2a30'],
]
function Puff({ dx, size, color, delay }: { dx: number; size: number; color: string; delay: number }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.set(withDelay(delay, withTiming(1, { duration: 1200, easing: Easing.out(Easing.cubic) })))
  }, [delay, t])
  const a = useAnimatedStyle(() => ({
    opacity: 0.95 * (1 - t.value * t.value),
    transform: [{ translateX: Math.round((dx * (1 + t.value * 1.5)) / K) * K }, { translateY: Math.round((GLASS_TOP - 58 * t.value) / K) * K }, { scale: 0.5 + t.value * 1.1 }],
  }))
  return <Animated.View style={[{ position: 'absolute', left: TW / 2 - size / 2, top: 0, width: size, height: size, backgroundColor: color }, a]} />
}

/** 네모 충격파: 등급 색 테두리가 관 한가운데서 실험실 끝까지 퍼진다. double 이면 한 겹 더 (조금 늦게). */
function Shockwave({ color, double }: { color: string; double: boolean }) {
  return (
    <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]} pointerEvents="none">
      <Ring color={color} delay={0} />
      {double && <Ring color="#ffffff" delay={110} />}
      {double && <Ring color={color} delay={220} />}
    </View>
  )
}
function Ring({ color, delay }: { color: string; delay: number }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.set(withDelay(delay, withTiming(1, { duration: 520, easing: Easing.out(Easing.quad) })))
  }, [delay, t])
  const a = useAnimatedStyle(() => {
    // 크기는 도트 칸(K*2) 에 맞춰 뚝뚝 커진다.
    const w = Math.round((24 + t.value * 520) / (K * 2)) * K * 2
    return { width: w, height: Math.round(w * 0.62 / (K * 2)) * K * 2, opacity: t.value === 0 ? 0 : 1 - t.value }
  })
  return <Animated.View style={[{ position: 'absolute', borderWidth: K, borderColor: color }, a]} />
}

/** 막판 가장자리 번개: 실험실 네 변을 따라 짧은 지그재그가 틱마다 여기저기 켜진다. p: 0~1 (셀수록 많이). */
const ZIG = [[0, 0], [1, 1], [2, 0], [3, 1], [4, 0]] as const
function EdgeZap({ tick, p }: { tick: number; p: number }) {
  const u = K
  const segs: { key: string; pos: object; vertical: boolean; c: string }[] = []
  for (let i = 0; i < 10; i++)
    for (let side = 0; side < 4; side++) {
      const h = ((tick * 17 + i * 31 + side * 7) % 23) / 23
      if (h > 0.25 + p * 0.45) continue
      const at = `${i * 10 + ((tick + side) % 3) * 2}%` as const
      const c = (tick + i) % 3 ? '#9ae8ff' : '#ffffff'
      const pos = side === 0 ? { top: 0, left: at } : side === 1 ? { bottom: 0, left: at } : side === 2 ? { left: 0, top: at } : { right: 0, top: at }
      segs.push({ key: `${side}-${i}`, pos, vertical: side >= 2, c })
    }
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {segs.map(({ key, pos, vertical, c }) => (
        <View key={key} style={[{ position: 'absolute', width: vertical ? 2 * u : 5 * u, height: vertical ? 5 * u : 2 * u }, pos]}>
          {ZIG.map(([a, b], k) => (
            <View key={k} style={{ position: 'absolute', left: (vertical ? b : a) * u, top: (vertical ? a : b) * u, width: u, height: u, backgroundColor: c }} />
          ))}
        </View>
      ))}
    </View>
  )
}

/** 결과 (관 아래): 성공은 '대성공!' 이 크게 쾅 (통통), 실패는 도장이 비스듬히 찍힌다. */
function Result({ b, streak }: { b: Brew; streak: number }) {
  const s = useSharedValue(0)
  useEffect(() => {
    s.set(b.ok ? withSpring(1, { damping: 6, stiffness: 220 }) : withDelay(30, withTiming(1, { duration: 140, easing: Easing.in(Easing.quad) })))
  }, [b.ok, s])
  const stamp = useAnimatedStyle(() =>
    b.ok ? { transform: [{ scale: 0.3 + s.value * 0.7 }], opacity: Math.min(1, s.value * 2) } : { transform: [{ scale: 2.2 - s.value * 1.2 }, { rotate: '-6deg' }], opacity: Math.min(1, s.value * 3) },
  )
  const shown = b.ok ? b.next : b.grade
  // 성공: 얻은 것의 값어치가 0부터 차르르 올라간다 (동전 소리가 점점 높게).
  const total = b.ok ? sellPrice(b.crop, b.next) * b.out : 0
  const [worth, setWorth] = useState(0)
  useEffect(() => {
    if (!total) return
    const STEPS = 18
    let k = 0
    const id = setInterval(() => {
      k += 1
      setWorth(k >= STEPS ? total : Math.round((total * k) / STEPS))
      if (k % 3 === 0) sfx('coin', 1 + k / STEPS)
      if (k >= STEPS) clearInterval(id)
    }, 35)
    return () => clearInterval(id)
  }, [total])
  return (
    <Animated.View style={[styles.result, b.ok ? styles.resultOk : styles.resultFail, stamp]}>
      <T bold style={[styles.banner, b.ok ? styles.win : styles.lose]}>{b.ok ? '대성공!' : '실패…'}</T>
      {b.ok && streak >= 2 && (
        <View style={styles.combo}>
          <T bold style={{ fontSize: 13, color: '#ffffff' }}>{streak}연속!</T>
        </View>
      )}
      <GradeSprite name={spriteOf(b.crop, shown)} grade={shown} />
      <T bold style={{ fontSize: 13, color: b.ok ? GRADES[b.next].color : '#8a7a62' }}>{b.ok ? `${produceName(b.crop, b.next)} ×${b.out}` : `${produceName(b.crop, b.grade)} ×${b.out} 돌려받음`}</T>
      {b.ok && <T bold style={{ fontSize: 15, color: '#ffd23a', textShadowColor: '#5a3a10', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 0 }}>+{worth.toLocaleString()}G 가치</T>}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'stretch' },
  face: { padding: 2, backgroundColor: '#f4ecff', borderWidth: 2, borderColor: '#7448b0' },
  bubble: { flex: 1, padding: 8, borderWidth: 2, borderColor: '#7448b0', backgroundColor: '#f4ecff' },
  lab: { alignSelf: 'stretch', padding: 3, backgroundColor: '#8a94a8', borderWidth: 2, borderColor: '#4a4a5c' },
  labInner: { alignItems: 'center', paddingTop: 14, paddingBottom: 6, backgroundColor: '#1e2440', borderWidth: 2, borderColor: '#141830', overflow: 'hidden' },
  catBar: { flexDirection: 'row', gap: 4, borderBottomWidth: 2, borderBottomColor: '#c8a8e0' },
  catItem: { flex: 1, alignItems: 'center', paddingVertical: 6, backgroundColor: '#f4ecdc' },
  catItemOn: { backgroundColor: '#efe4ff' },
  kindGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  kind: { width: 78, alignItems: 'center', gap: 2, paddingVertical: 6, paddingHorizontal: 4, borderWidth: 2, borderColor: '#d8c098', backgroundColor: '#fff6e0' },
  backBtn: { alignSelf: 'flex-start', width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#7448b0', backgroundColor: '#f4ecff' },
  countBadge: { position: 'absolute', right: -14, bottom: -4, paddingHorizontal: 3, backgroundColor: '#4a3322', borderWidth: 1, borderColor: '#fff6e0' },
  countText: { fontSize: 11, lineHeight: 14, color: '#fff' },
  rankTag: { paddingHorizontal: 4 },
  rankTagText: { fontSize: 9, color: '#fff' },
  card: { width: 84, alignItems: 'center', gap: 2, padding: 4, borderWidth: 2, borderColor: '#d8c098', backgroundColor: '#fff6e0' },
  cardOn: { borderColor: '#7448b0', backgroundColor: '#efe4ff' },
  order: { alignSelf: 'stretch', gap: 6, padding: 8, borderWidth: 2, borderColor: '#d8c098', backgroundColor: '#fffaf0' },
  charge: { height: 40, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 3, borderColor: '#3e2818', backgroundColor: '#ffd86a' },
  chargeFill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  combo: { paddingHorizontal: 6, paddingVertical: 2, backgroundColor: '#e8403a', borderWidth: 2, borderColor: '#8a1c22' },
  result: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 4, borderWidth: 3 },
  resultOk: { backgroundColor: '#fff6d0', borderColor: '#d89a2a' },
  resultFail: { backgroundColor: '#ece6de', borderColor: '#8a7a62' },
  banner: { fontSize: 26, lineHeight: 32, textShadowColor: '#3a1a08', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 0 },
  win: { color: '#ffb020' },
  lose: { color: '#b0452f' },
})
