import { useEffect } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Path } from 'react-native-svg'
import { CROPS, GRADES, RARES, type CropId, type Grade, type RareId, type SpriteName } from '../game/data'
import { colors } from '../theme'
import { YellowButton } from './panels/Panels'
import PopIn from './PopIn'
import Sprite from './Sprite'
import T from './T'

function Glow({ color }: { color: string }) {
  const reduce = useReducedMotion()
  const p = useSharedValue(0)
  useEffect(() => {
    if (reduce) return
    p.value = withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) }), -1, true)
    return () => cancelAnimation(p)
  }, [p, reduce])
  const a = useAnimatedStyle(() => ({ opacity: 0.55 + p.value * 0.45, transform: [{ scale: 0.92 + p.value * 0.16 }] }))
  return <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: 999, backgroundColor: color }, a]} />
}

/** 고급 이상 작물을 처음 찾았을 때만 뜨는 발견 창 — two-column card so it fits a landscape phone without scrolling. */
export function DiscoveryModal({ id, first, onClose, onRecord }: { id: RareId; first: boolean; onClose: () => void; onRecord: () => void }) {
  const rare = RARES[id]
  const grade = GRADES[rare.grade].label
  return (
    <Pressable style={[StyleSheet.absoluteFill, styles.discoveryBg]} onPress={onClose} accessibilityLabel="닫기">
      <PopIn style={styles.card}>
        <Pressable style={styles.cardInner} onPress={() => {}} accessibilityViewIsModal accessibilityLabel="희귀 작물 발견">
          <View style={styles.left}>
            <T style={[styles.kicker, { color: GRADES[rare.grade].color }]}>{`${grade} · 새로운 발견`}</T>
            <View style={styles.glowBox}>
              <Glow color={rare.color} />
              <Sprite name={id} style={{ width: 96, height: 96 }} />
            </View>
            <T bold style={styles.name}>{rare.name}</T>
          </View>
          <View style={styles.right}>
            <T bold style={{ fontSize: 14, color: '#5a4024' }}>{first ? '어라? 평소에 키우던 작물과 달라요!' : `처음 보는 ${grade} 작물이에요!`}</T>
            <T style={styles.desc}>{rare.desc}</T>
            {first && (
              <View style={styles.unlock}>
                <Sprite name="book" style={{ width: 30, height: 30 }} />
                <T bold style={{ fontSize: 13 }}>희귀 작물 도감 해금!</T>
              </View>
            )}
            <View style={styles.fame}>
              <T style={{ fontSize: 12, color: colors.sageText }}>명성 +{rare.fame} · 소문이 퍼지기 시작합니다</T>
            </View>
            <YellowButton label={first ? '첫 작물 기록하기' : '도감에 기록하기'} onPress={onRecord} />
          </View>
        </Pressable>
      </PopIn>
    </Pressable>
  )
}

/**
 * 레벨 해금. 선택지가 1개면 지급, 2~3개면 하나를 고른다. 배경을 눌러도 닫히지 않는다 (꼭 골라야 함).
 */
export function UnlockModal({ level, options, onChoose }: { level: number; options: CropId[]; onChoose: (c: CropId) => void }) {
  const single = options.length === 1
  return (
    <View style={[StyleSheet.absoluteFill, styles.discoveryBg]} accessibilityViewIsModal>
      <PopIn style={[styles.card, { maxWidth: 560 }]}>
        <View style={[styles.cardInner, { flexDirection: 'column', alignItems: 'center', gap: 12 }]}>
          <T style={styles.kicker}>LV.{level} 달성</T>
          <T bold style={{ fontSize: 17, color: '#5a4024' }}>
            {single ? '새 씨앗을 받았어요!' : `심을 작물을 하나 골라 주세요 (${options.length}개 중 1개)`}
          </T>
          <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch', justifyContent: 'center' }}>
            {options.map((c) => (
              <View key={c} style={styles.option}>
                <View style={styles.optionArt}>
                  <Sprite name={c} style={{ width: 64, height: 64 }} />
                </View>
                <T bold style={{ fontSize: 15 }}>{CROPS[c].name}</T>
                <T style={{ fontSize: 11, color: colors.muted }}>
                  {CROPS[c].days}일 · {CROPS[c].price}G
                </T>
                <YellowButton label={single ? '받기' : '이걸로 할래요'} onPress={() => onChoose(c)} />
              </View>
            ))}
          </View>
          {!single && <T style={{ fontSize: 11, color: colors.muted }}>고르지 않은 작물은 나중에 종자 상점에서 만날 수 있어요.</T>}
        </View>
      </PopIn>
    </View>
  )
}

/** 밭 개간 확인 창. */
export function ExpandModal({
  price,
  gold,
  count,
  onConfirm,
  onClose,
}: {
  price: number
  gold: number
  count: number
  onConfirm: () => void
  onClose: () => void
}) {
  const enough = gold >= price
  return (
    <Pressable style={[StyleSheet.absoluteFill, styles.discoveryBg]} onPress={onClose} accessibilityLabel="닫기">
      <PopIn style={[styles.card, { maxWidth: 320 }]}>
        <Pressable style={[styles.cardInner, { flexDirection: 'column', alignItems: 'center', gap: 10 }]} onPress={() => {}} accessibilityViewIsModal>
          <T style={styles.kicker}>밭 개간</T>
          <T bold style={{ fontSize: 17, color: '#5a4024' }}>밭 {count}칸을 새로 일굴까요?</T>
          <T style={{ fontSize: 13, color: '#6b5a3e' }}>
            비용 {price}G · 보유 {gold}G
          </T>
          <View style={{ alignSelf: 'stretch' }}>
            <YellowButton label={enough ? `${price}G로 개간하기` : '골드가 부족해요'} onPress={enough ? onConfirm : onClose} />
          </View>
        </Pressable>
      </PopIn>
    </Pressable>
  )
}

/** 화면이 까맣게 덮여 있는 동안(=NightTransition 의 show)의 길이. GameScreen 의 연출 타이밍과 맞춰 쓴다. */
export const NIGHT_HOLD_MS = 1000

type StarDef = { x: number; y: number; size: number; delay: number }
/** 고정된 배치 + 지연 시간. 매번 랜덤으로 다시 뽑지 않아 리렌더에도 반짝임이 흐트러지지 않는다. */
const STARS: StarDef[] = [
  { x: 10, y: 16, size: 2.2, delay: 0 },
  { x: 22, y: 46, size: 1.6, delay: 280 },
  { x: 33, y: 10, size: 2, delay: 560 },
  { x: 46, y: 30, size: 1.6, delay: 140 },
  { x: 60, y: 14, size: 2.4, delay: 420 },
  { x: 72, y: 40, size: 1.6, delay: 700 },
  { x: 84, y: 20, size: 2, delay: 210 },
  { x: 16, y: 68, size: 1.6, delay: 490 },
  { x: 90, y: 60, size: 1.8, delay: 630 },
]

/** 밤하늘에 흩뿌려진 별 하나. active 인 동안만 제각각 다른 타이밍으로 반짝인다. */
function Star({ def, active }: { def: StarDef; active: boolean }) {
  const reduce = useReducedMotion()
  const p = useSharedValue(0.35)
  useEffect(() => {
    if (!active || reduce) return
    p.value = withDelay(def.delay, withRepeat(withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.quad) }), -1, true))
    return () => cancelAnimation(p)
  }, [active, reduce, p, def.delay])
  const style = useAnimatedStyle(() => ({ opacity: active ? p.value : 0 }))
  return (
    <Animated.View
      style={[styles.star, { left: `${def.x}%`, top: `${def.y}%`, width: def.size * 2, height: def.size * 2, borderRadius: def.size }, style]}
    />
  )
}

/** 하루가 바뀔 때 화면이 잠깐 밤하늘로 덮였다 돌아오는 전환 연출. bgActive 동안 화면을 덮고, show 동안만 달/글자/로딩바를 보여준다. */
export function NightTransition({ bgActive, show, day, rain }: { bgActive: boolean; show: boolean; day: number; rain: boolean }) {
  const reduce = useReducedMotion()
  const bg = useSharedValue(bgActive ? 1 : 0)
  useEffect(() => {
    bg.value = withTiming(bgActive ? 1 : 0, { duration: reduce ? 0 : 420, easing: Easing.inOut(Easing.quad) })
  }, [bgActive, bg, reduce])
  const bgStyle = useAnimatedStyle(() => ({ opacity: bg.value }))

  const content = useSharedValue(show ? 1 : 0)
  useEffect(() => {
    content.value = withTiming(show ? 1 : 0, { duration: reduce ? 0 : 260, easing: Easing.inOut(Easing.quad) })
  }, [show, content, reduce])
  // 뜰 때 아래에서 살짝 떠오르듯 올라온다 (달이 뜨는 느낌).
  const contentStyle = useAnimatedStyle(() => ({
    opacity: content.value,
    transform: [{ scale: 0.9 + content.value * 0.1 }, { translateY: (1 - content.value) * 14 }],
  }))

  // 화면이 덮여 있는 1초 동안 꽉 차는 로딩바. show 가 꺼지면 다음번을 위해 바로 0으로 되돌린다.
  const bar = useSharedValue(0)
  useEffect(() => {
    if (show) bar.value = withTiming(1, { duration: reduce ? 0 : NIGHT_HOLD_MS, easing: Easing.linear })
    else bar.value = 0
  }, [show, bar, reduce])
  const barStyle = useAnimatedStyle(() => ({ width: `${bar.value * 100}%` }))

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.nightWrap, bgStyle]} pointerEvents="none">
      <LinearGradient colors={['#1b2350', '#0e1230', '#080a1c']} style={StyleSheet.absoluteFill} />
      {STARS.map((s, i) => (
        <Star key={i} def={s} active={bgActive} />
      ))}
      <Animated.View style={[{ alignItems: 'center' }, contentStyle]}>
        <Svg viewBox="0 0 50 50" width={56} height={56} fill="#ffe589">
          <Path d="M22 4A21 21 0 1 0 46 31Q16 37 22 4" stroke="#fff6da" strokeWidth={2} />
          <Path d="M35 4L37 12L44 14L37 16L35 24L32 16L26 14L32 12Z" />
        </Svg>
        <T bold style={styles.nightDay}>Day {day}</T>
        {rain && <T style={styles.nightRain}>밤새 비가 내려요 ☔</T>}
        <View style={styles.nightBarTrack}>
          <Animated.View style={[styles.nightBarFill, barStyle]} />
        </View>
      </Animated.View>
    </Animated.View>
  )
}

/** 일반 알림은 어두운 띠, 고급 이상 발견(grade)·다이아(color)는 등급 색 띠 + 아이콘. */
export function Toast({ message, grade, icon, color }: { message: string; grade?: Grade; icon?: SpriteName; color?: string }) {
  const accent = grade !== undefined ? GRADES[grade].color : color
  return (
    <View pointerEvents="none" style={styles.toastWrap}>
      <PopIn style={[styles.toast, accent ? { backgroundColor: accent, borderColor: '#3e2818', flexDirection: 'row', alignItems: 'center', gap: 6 } : null]}>
        {icon && (
          <View style={styles.toastIcon}>
            <Sprite name={icon} style={{ width: '100%', height: '100%' }} />
          </View>
        )}
        <T bold={!!accent} style={[{ fontSize: 13, color: '#f6e7c0', textAlign: 'center' }, accent ? styles.toastAccentText : null]}>
          {message}
        </T>
      </PopIn>
    </View>
  )
}

const styles = StyleSheet.create({
  discoveryBg: { backgroundColor: 'rgba(11,15,31,0.7)', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 50 },
  nightWrap: { alignItems: 'center', justifyContent: 'center', gap: 6, zIndex: 60, overflow: 'hidden' },
  star: { position: 'absolute', backgroundColor: '#fff6da' },
  nightDay: {
    marginTop: 8,
    fontSize: 22,
    color: '#fff6da',
    letterSpacing: 1,
    textShadowColor: 'rgba(10,8,30,0.7)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  nightRain: { fontSize: 13, color: '#b9c6f0' },
  nightBarTrack: {
    marginTop: 14,
    width: 140,
    height: 6,
    borderRadius: 99,
    overflow: 'hidden',
    backgroundColor: 'rgba(180,195,255,0.18)',
  },
  nightBarFill: { height: '100%', borderRadius: 99, backgroundColor: '#ffe589' },
  card: { width: '100%', maxWidth: 540, maxHeight: '100%' },
  cardInner: {
    flexDirection: 'row',
    gap: 18,
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#694735',
    backgroundColor: '#fff9e9',
    boxShadow: '3px 4px 0 #694735',
  },
  left: { width: 170, alignItems: 'center', justifyContent: 'center' },
  right: { flex: 1, justifyContent: 'center', gap: 10 },
  kicker: { fontSize: 11, letterSpacing: 3, color: colors.muted },
  glowBox: { width: 120, height: 120, marginVertical: 10, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 20, textAlign: 'center' },
  desc: { fontSize: 13, lineHeight: 20, color: '#6b5a3e' },
  unlock: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 8, backgroundColor: '#ffe7a3', paddingVertical: 6 },
  fame: { alignItems: 'center', borderRadius: 8, backgroundColor: colors.sage, paddingVertical: 7 },
  option: {
    flex: 1,
    maxWidth: 160,
    alignItems: 'center',
    gap: 4,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#d6c39a',
    backgroundColor: '#fff3d6',
    padding: 10,
  },
  optionArt: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
  // 밭·툴바와 겹치지 않게 화면 위쪽(헤더 아래, 밭 위)에 띄운다.
  toastIcon: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#fff8e6', borderWidth: 1.5, borderColor: '#3e2818', padding: 2 },
  toastAccentText: { color: '#ffffff', textShadowColor: 'rgba(40,20,10,0.6)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 1 },
  toastWrap: { position: 'absolute', left: 0, right: 0, top: '19%', alignItems: 'center', zIndex: 40 },
  toast: {
    maxWidth: '85%',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#0f160d',
    backgroundColor: '#2c2416',
    paddingHorizontal: 16,
    paddingVertical: 8,
    boxShadow: '0 6px 12px rgba(0,0,0,0.3)',
  },
})
