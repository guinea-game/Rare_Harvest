import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import { Pressable, StyleSheet, View, type HostInstance } from 'react-native'
import type { IconName } from '../assets'
import { skinSprite, type SkinId } from '../game/shop'
import { useGender } from '../game/look'
import { MAX_STAMINA } from '../game/data'
import { WEATHER_INFO, type Special } from '../game/weather'
import { PX, colors } from '../theme'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated'
import { Outlined } from './Shows'
import Medallion from './Medallion'
import Sprite, { Icon } from './Sprite'
import T from './T'
import Trim from './Trim'

const chipText = { color: '#fff6da', textShadowColor: '#503427', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 }

type Props = {
  /** 기력 바를 눌렀을 때 (광고 보고 기력 채우기). */
  onEnergy?: () => void
  skin: SkinId
  unit: number
  level: number
  levelXp: number
  levelXpNeed: number
  stamina: number
  /** 지금 레벨의 최대 기력. */
  staminaMax?: number
  /** 기력이 모자랄 때마다 늘어나는 수: 바뀌면 기력 바가 빨갛게 번쩍이며 덜덜. */
  tiredPing?: number
  gold: number
  /** 0 이면 다이아 칸을 숨긴다 (처음 캐면 재산 옆에 나타남). */
  diamonds: number
  fame: number
  onProfile: () => void
  onSettings: () => void
  /** 동전이 날아갈 재산 칸. */
  goldRef: Ref<HostInstance>
  /** 왕궁 작위 단계 (0 이면 배지 없음). */
  rank?: number
  /** 농부 이름 (정하기 전엔 게임 이름). */
  name?: string
  /** 출석 버튼 (재산 왼쪽). attendable: 오늘 받을 게 있으면 점을 띄운다. */
  onAttend?: () => void
  attendable?: boolean
  /** 일기장 버튼 (재산 바로 왼쪽). diaryDot: 새로 써질 장이나 건네줄 수 있는 부탁이 있으면 점. */
  onDiary?: () => void
  diaryDot?: boolean
  /** 광고 선물 버튼 (출석 왼쪽). adDot: 볼 수 있는 광고가 있으면 점. */
  onAdGift?: () => void
  adDot?: boolean
}

export function Header({ name, skin, unit, level, levelXp, levelXpNeed, stamina, staminaMax = MAX_STAMINA, tiredPing = 0, gold, diamonds, fame, onProfile, onSettings, goldRef, rank = 0, onAttend, attendable, onDiary, diaryDot, onAdGift, adDot, onEnergy }: Props) {
  const gender = useGender()
  return (
    <View style={styles.row} pointerEvents="box-none">
      <Pressable
        onPress={onProfile}
        accessibilityRole="button"
        accessibilityLabel="나의 농부"
        style={({ pressed }) => [{ marginLeft: 4, transform: [{ translateY: pressed ? -2 : 0 }] }]}
      >
        <Trim corner={2} lip={4} style={[styles.chip, { paddingLeft: unit + 4 }]}>
          <View style={styles.titleRow}>
            <View style={styles.levelPill} accessibilityLabel={`레벨 ${level}, 경험치 ${levelXp} / ${levelXpNeed}`}>
              <T bold style={styles.levelText}>Lv.{level}</T>
            </View>
            {rank >= 1 && <Sprite name={`rank_${Math.min(6, rank) as 1 | 2 | 3 | 4 | 5 | 6}`} size={18} />}
            <T bold style={[chipText, styles.title]} numberOfLines={1}>{name || '레어작물 키우기'}</T>
          </View>
          {/* 프로필 버튼 안이라 버튼 태그를 겹치지 않게 터치를 직접 받는다 (웹에서 button 안 button 경고). */}
          <TiredShake ping={tiredPing}>
          <View
            style={styles.energy}
            onStartShouldSetResponder={() => !!onEnergy}
            onResponderRelease={onEnergy}
            accessibilityLabel={`기력 ${stamina} / ${staminaMax}${onEnergy ? ', 눌러서 기력 채우기' : ''}`}
          >
            <View style={[styles.energyFill, { width: `${Math.min(1, stamina / staminaMax) * 100}%` }]}>
              <View style={styles.energyShine} />
            </View>
            {/* 소원으로 최대치를 넘긴 기력: 금빛 띠가 그 위에 덧쌓인다. */}
            {stamina > staminaMax && (
              <View style={[styles.energyFill, styles.energyOver, { width: `${Math.min(1, (stamina - staminaMax) / staminaMax) * 100}%` }]}>
                <View style={[styles.energyShine, styles.energyOverShine]} />
              </View>
            )}
            <T bold style={styles.energyText}>
              기력 {stamina} / {staminaMax}
            </T>
            <TiredFlash ping={tiredPing} />
          </View>
          </TiredShake>
          <View style={styles.xpTrack}>
            <View style={[styles.xpFill, { width: `${Math.min(100, (levelXp / levelXpNeed) * 100)}%` }]} />
          </View>
        </Trim>
        <Medallion size={unit} style={[styles.portrait, { marginTop: -unit / 2 }]}>
          <Sprite name={skinSprite(skin, gender)} />
        </Medallion>
      </Pressable>

      <View style={styles.resources}>
        {onAdGift && (
          <Pressable onPress={onAdGift} hitSlop={6} accessibilityRole="button" accessibilityLabel={adDot ? '광고 선물, 받을 선물 있음' : '광고 선물'} style={({ pressed }) => [styles.attend, styles.gift, pressed && { transform: [{ scale: 0.92 }] }]}>
            <Icon name="adgift" size={32} />
            {adDot && <View style={styles.attendDot} pointerEvents="none" />}
          </Pressable>
        )}
        {onAttend && (
          <Pressable onPress={onAttend} hitSlop={6} accessibilityRole="button" accessibilityLabel={attendable ? '출석, 받을 보상 있음' : '출석'} style={({ pressed }) => [styles.attend, onAdGift && { marginLeft: GAP - ICON_SIDE }, pressed && { transform: [{ scale: 0.92 }] }]}>
            <Icon name="attend" size={32} />
            {attendable && <View style={styles.attendDot} pointerEvents="none" />}
          </Pressable>
        )}
        {onDiary && (
          <Pressable onPress={onDiary} hitSlop={6} accessibilityRole="button" accessibilityLabel={diaryDot ? '일기, 새 소식 있음' : '일기'} style={({ pressed }) => [styles.attend, (onAttend || onAdGift) && { marginLeft: GAP - ICON_SIDE }, pressed && { transform: [{ scale: 0.92 }] }]}>
            <Icon name="diary" size={32} />
            {diaryDot && <View style={styles.attendDot} pointerEvents="none" />}
          </Pressable>
        )}
        <View ref={goldRef} collapsable={false} style={{ marginLeft: GAP + COIN_OUT - COIN_SIDE - (onAttend || onDiary ? ICON_SIDE : 0) - 1 }}>
          <GoldCounter gold={gold} />
        </View>
        {diamonds > 0 && (
          <View style={[styles.afterChip, { marginLeft: GAP + COIN_OUT - CHIP_LIP + 2 }]}>
            <Counter label="다이아" value={diamonds.toLocaleString()} icon="gem" plain />
          </View>
        )}
        <View style={[styles.afterChip, { marginLeft: GAP + COIN_OUT - CHIP_LIP - 1 }]}>
          <Counter label="명성" value={String(fame)} icon="star" />
        </View>
        <Pressable onPress={onSettings} hitSlop={8} accessibilityRole="button" accessibilityLabel="설정" style={({ pressed }) => [styles.settings, pressed && { transform: [{ translateY: 2 }] }]}>
          <Trim lip={4} style={styles.settingsBox}>
            <Icon name="gear" size={16} />
          </Trim>
        </Pressable>
      </View>
    </View>
  )
}

/** 돈이 늘면 동전이 닿을 즈음부터 숫자가 차르륵 올라간다. 쓸 때는 바로 줄어든다. */
export function GoldCounter({ gold }: { gold: number }) {
  const [shown, setShown] = useState(gold)
  const [gain, setGain] = useState<{ id: number; n: number } | null>(null)
  const from = useRef(gold)
  const hop = useSharedValue(0)
  useEffect(() => {
    const start = from.current
    from.current = gold
    if (start === gold) return
    // 늘어날 때: 동전이 닿는 때에 맞춰 칸이 톡톡 튀고 '+N' 이 떠오른다.
    if (gold > start) {
      setGain({ id: Date.now(), n: gold - start })
      hop.value = withDelay(800, withSequence(withTiming(1, { duration: 60 }), withTiming(0, { duration: 90 }), withTiming(1, { duration: 60 }), withTiming(0, { duration: 120 })))
    }
    const steps = gold > start ? 12 : 1
    let n = 0
    let tick: ReturnType<typeof setInterval>
    const wait = setTimeout(() => {
      tick = setInterval(() => {
        n++
        setShown(Math.round(start + ((gold - start) * n) / steps))
        if (n >= steps) clearInterval(tick)
      }, 40)
    }, gold > start ? 800 : 0)
    return () => {
      clearTimeout(wait)
      clearInterval(tick)
      setShown(gold)
    }
  }, [gold, hop])
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: -Math.round(hop.value * 2) * PX }] }))
  return (
    <View>
      <Animated.View style={a}>
        <Counter label="재산" value={shown.toLocaleString()} icon="coin" plain />
      </Animated.View>
      {gain && <GainPop key={gain.id} n={gain.n} />}
    </View>
  )
}
/** 기력이 모자랄 때: 바가 좌우로 덜덜 (px 단위). */
function TiredShake({ ping, children }: { ping: number; children: ReactNode }) {
  const s = useSharedValue(0)
  useEffect(() => {
    if (ping) s.value = withSequence(withTiming(1, { duration: 40 }), withTiming(-1, { duration: 60 }), withTiming(1, { duration: 60 }), withTiming(-1, { duration: 60 }), withTiming(0, { duration: 50 }))
  }, [ping, s])
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: Math.round(s.value * 2) * PX }] }))
  return <Animated.View style={a}>{children}</Animated.View>
}
/** 기력이 모자랄 때: 바 위로 빨간 빛이 두 번 번쩍. */
function TiredFlash({ ping }: { ping: number }) {
  const s = useSharedValue(0)
  useEffect(() => {
    if (ping) s.value = withSequence(withTiming(1, { duration: 0 }), withTiming(0.2, { duration: 120 }), withTiming(1, { duration: 60 }), withTiming(0, { duration: 240 }))
  }, [ping, s])
  const a = useAnimatedStyle(() => ({ opacity: s.value * 0.75 }))
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#ff3a3a' }, a]} />
}
/** 재산 칸 아래로 떠올랐다 사라지는 '+N'. */
function GainPop({ n }: { n: number }) {
  const p = useSharedValue(0)
  useEffect(() => {
    p.value = withDelay(780, withTiming(1, { duration: 1000, easing: Easing.out(Easing.quad) }))
  }, [p])
  const a = useAnimatedStyle(() => ({ opacity: p.value > 0 && p.value < 0.85 ? 1 : 0, transform: [{ translateY: Math.round(p.value * -10) * 2 }, { scale: p.value < 0.1 ? 1.5 - p.value * 5 : 1 }] }))
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: '100%', left: 0, right: 0, alignItems: 'center' }, a]}>
      <Outlined size={n >= 500 ? 18 : 14} color="#ffd23a">{`+${n.toLocaleString()}`}</Outlined>
    </Animated.View>
  )
}

/** plain: 아이콘만으로 알아보는 칸은 글자 이름을 빼고 숫자만 보인다 (읽어 주는 이름은 남김). */
function Counter({ label, value, icon, plain }: { label: string; value: string; icon: IconName; plain?: boolean }) {
  return (
    <View accessible accessibilityLabel={`${label} ${value}`}>
      <Trim lip={4} style={styles.counter}>
        {!plain && <T bold style={[chipText, styles.counterLabel]}>{label}</T>}
        <T bold style={[chipText, styles.counterValue]}>{value}</T>
      </Trim>
      <Icon name={icon} size={32} style={styles.counterIcon} />
    </View>
  )
}

export function Calendar({ season, dayOfSeason, rain, weather }: { season: string; dayOfSeason: number; rain: boolean; weather: Special | null }) {
  return (
    <Trim lip={4} style={styles.calendar}>
      <Icon name={weather ?? (!rain ? 'sun' : season === '겨울' ? 'snow_cloud' : 'rain_cloud')} size={32} style={{ marginVertical: -4 }} />
      <T bold style={styles.calendarText}>
        {season} {dayOfSeason}일째 · {weather ? WEATHER_INFO[weather].name : !rain ? '맑음' : season === '겨울' ? '눈' : '비'}
      </T>
    </Trim>
  )
}

/** 상단 오른쪽 버튼 · 칸 사이에 보이는 틈 (모두 같게). 그림 안 투명 여백까지 빼고 맞춘다. */
const GAP = 12
/** 재산 · 다이아 · 명성 아이콘이 칸 왼쪽으로 삐져나온 만큼. */
const COIN_OUT = 12
/** 출석 달력 그림 좌우의 투명 여백 (18px 중 1px, 32 크기에서). */
const ICON_SIDE = 2
/** 칸 오른쪽의 그림자 턱 + 다이아 · 별 그림의 뾰족한 왼쪽 끝 때문에 실제 틈이 넓어 보이는 만큼. */
const CHIP_LIP = 5
/** 동전 그림 왼쪽 투명 여백. */
const COIN_SIDE = 2

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  chip: {
    backgroundColor: colors.chip,
    paddingTop: 6,
    paddingBottom: 6,
    paddingRight: 12,
    justifyContent: 'center',
    gap: 2,
  },
  title: { fontSize: 12, color: '#fff4c4' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  levelPill: { backgroundColor: '#ffd86a', borderWidth: 2.5, borderColor: '#442d21', paddingHorizontal: 4 },
  levelText: { fontSize: 9, color: '#5a3418' },
  xpTrack: { height: 4, marginTop: 1, backgroundColor: '#4f3827', overflow: 'hidden' },
  xpFill: { height: '100%', backgroundColor: '#ffd04a' },
  energy: {
    minWidth: 112,
    height: 16,
    borderWidth: 2.5,
    borderColor: '#442d21',
    backgroundColor: '#4f3827',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  energyFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: '#76b83e' },
  energyShine: { height: 2, backgroundColor: '#b1dc61' },
  energyOver: { backgroundColor: '#e8a820' },
  energyOverShine: { backgroundColor: '#ffd84a' },
  energyText: {
    fontSize: 9,
    color: '#fff',
    textShadowColor: '#24440a',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 0,
  },
  portrait: { position: 'absolute', left: -6, top: '50%' },
  resources: { flexDirection: 'row', paddingTop: 6 },
  /** 재산 · 다이아 · 명성: 동전 아이콘이 왼쪽으로 COIN_OUT 만큼 삐져나와서, 보이는 틈이 GAP 이 되게 그만큼 더 띄운다. */
  afterChip: { marginLeft: GAP + COIN_OUT - CHIP_LIP },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingLeft: 24,
    paddingRight: 10,
    backgroundColor: '#5c4234',
  },
  counterLabel: { fontSize: 11 },
  counterValue: { fontSize: 12, minWidth: 16, textAlign: 'right' },
  settings: { marginLeft: GAP - 2 },
  attend: { marginTop: -2 },
  /** 선물 상자는 달력보다 아래 여백이 없어 1pt 올려 가운데를 맞춘다. */
  gift: { marginTop: -3 },
  attendDot: { position: 'absolute', top: -2, right: -4, width: 10, height: 10, backgroundColor: '#ff8a3d', borderWidth: 2, borderColor: '#fff6ea' },
  settingsBox: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: '#5c4234' },
  counterIcon: { position: 'absolute', left: -COIN_OUT, top: -2 },
  calendar: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingVertical: 4,
    paddingLeft: 6,
    paddingRight: 10,
    backgroundColor: '#fff1c8',
  },
  calendarText: { fontSize: 11, color: '#70412a' },
})
