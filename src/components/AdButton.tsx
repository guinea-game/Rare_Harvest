// 보상형 광고 버튼: 누르면 광고를 보고, 끝까지 보면 보상. 오늘 남은 횟수를 같이 보여 준다.
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { Easing, Extrapolation, interpolate, interpolateColor, type SharedValue, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { showRewardedAd } from '../ads'
import { AD_BOOST_DAYS, AD_MILEAGE, AD_PLACES, AD_STAMINA, type AdPlace } from '../game/adRewards'
import { GRADES, MAX_STAMINA, RARES, gradeId } from '../game/data'
import Sprite, { Icon } from './Sprite'
import type { FarmGame } from '../game/useFarmGame'
import { Modal } from './Orchard'
import { colors } from '../theme'
import T from './T'
import Trim from './Trim'

export function AdButton({ g, place, onDone, short }: { g: FarmGame; place: AdPlace; /** 보상을 받은 뒤. */ onDone?: () => void; /** 짧은 글씨 (슬레이트 아이콘 + 이 글씨). */ short?: string }) {
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const left = g.adLeft(place)
  const watch = async () => {
    if (busy || left <= 0) return
    setBusy(true)
    setNote(null)
    const r = await showRewardedAd()
    setBusy(false)
    if (r === 'earned') {
      g.adReward(place)
      onDone?.()
    } else setNote(r === 'failed' ? '지금은 광고를 불러올 수 없어요. 잠시 뒤에 다시 해 주세요.' : '광고를 끝까지 봐야 받을 수 있어요.')
  }
  // 짧은 버튼 (출석 창): 팝업의 노란 버튼과 같은 모양에 슬레이트 아이콘 + 짧은 글씨.
  if (short)
    return (
      <View style={styles.wrap}>
        <Pressable onPress={watch} disabled={busy || left <= 0} accessibilityRole="button" accessibilityLabel={`광고 보고 ${AD_PLACES[place].label}`} style={styles.yWrap}>
          {({ pressed }) => (
            <Trim lip={pressed || busy || left <= 0 ? 0 : 4} lipColor={colors.buttonInk} trimColor="#ffe9a8" style={[styles.yBtn, pressed && { transform: [{ translateY: 4 }], backgroundColor: '#ffdf87' }, (busy || left <= 0) && styles.yOff]}>
              {left > 0 && !busy ? (
                <View style={styles.short}>
                  <Icon name="ad" size={30} />
                  <T bold style={styles.yText}>{short}</T>
                </View>
              ) : (
                <T bold style={styles.yText}>{left <= 0 ? '오늘은 다 봤어요' : '광고 불러오는 중…'}</T>
              )}
            </Trim>
          )}
        </Pressable>
        {note && <T style={styles.note}>{note}</T>}
      </View>
    )
  return (
    <View style={styles.wrap}>
      <Pressable onPress={watch} disabled={busy || left <= 0} accessibilityRole="button" accessibilityLabel={`광고 보고 ${AD_PLACES[place].label}`} style={[styles.btn, (busy || left <= 0) && styles.off]}>
        <T bold style={styles.text}>{left <= 0 ? '오늘은 다 봤어요' : busy ? '광고 불러오는 중…' : `▶ 광고 보고 ${AD_PLACES[place].label}`}</T>
        {left > 0 && left !== Infinity && !busy && <T style={styles.left}>오늘 {left}번 남음</T>}
      </Pressable>
      {note && <T style={styles.note}>{note}</T>}
    </View>
  )
}

/**
 * 기력 충전 미리 보기 (작은 하늘 상자): 해가 지고 밤이 됐다가 → 아침이 오면 기력 바 100 끝에서 주황 +25 칸이 늘어난다.
 * "자고 일어나면 기력이 더 차 있다"를 한눈에. 막대 전체가 125, 초록이 100 (헤더 기력 바와 같은 색).
 */
const DEMO_W = 220
const DEMO_IN = DEMO_W - 5 // 테두리 2.5 × 2 를 뺀 안쪽
const BASE_W = Math.round((DEMO_IN * MAX_STAMINA) / (MAX_STAMINA + AD_STAMINA))
const BOX_W = DEMO_W + 20
const BOX_H = 92
const HORIZON = 52 // 땅 윗면: 해 · 달이 이 아래로 내려가면 땅에 가려진다
const ORB = 22 // 해 · 달 아이콘 크기 (게임 아이콘 그대로)
// 해와 달이 도는 길: 상자 가로에 맞춘 납작한 타원 (양 끝에서 땅으로 넘어간다)
const DIAL_RX = BOX_W / 2 - ORB / 2 - 4
const DIAL_RY = 40
const DIAL_X = BOX_W / 2
const DIAL_Y = HORIZON + 8
const LOOP_MS = 8400
/** 해: 가운데 둥근 몸 지름과 빛살 각도 (위부터 시계 방향, 긴 줄 · 짧은 줄 번갈아). 노랑 톤만, 몸에 바짝 붙여 오밀조밀하게. */
const SUN_CORE = 10
const SUN_RAYS = [0, 45, 90, 135, 180, 225, 270, 315]
/** 타원 위 자리: a 는 위(-90°)에서 시작해 시계 방향으로 돈다 (끊기지 않게 소수점 그대로). */
const orbit = (a: number) => {
  'worklet'
  const r = (a * Math.PI) / 180
  return [{ translateX: DIAL_X - ORB / 2 + DIAL_RX * Math.cos(r) }, { translateY: DIAL_Y - ORB / 2 + DIAL_RY * Math.sin(r) }]
}
/** 구름: 하늘 색에 맞춰 낮엔 하양, 노을엔 살구, 밤엔 보라 회색. 네모 조각을 겹친 픽셀 구름. */
// speed 는 정수배여야 바람 시계가 한 바퀴 돌아 처음으로 갈 때 구름이 튀지 않는다.
const CLOUDS = [
  { y: 8, w: 1, speed: 1, from: 0.1 },
  { y: 26, w: 0.75, speed: 2, from: 0.6 },
  { y: 16, w: 0.6, speed: 1, from: 0.55 },
] as const
const WIND_MS = 44000
/** 밤하늘 별 [x, y, 큰 별]. */
const STARS: [number, number, boolean][] = [[18, 10, false], [44, 30, true], [80, 8, false], [118, 20, false], [158, 10, true], [196, 26, false], [222, 8, false]]
/** 땅의 풀 포기 (땅 윗면 기준). */
const TUFTS: [number, number][] = [[14, 6], [52, 18], [92, 8], [140, 20], [176, 6], [214, 16]]
function Cloud({ u, wind, y, w, speed, from }: { u: SharedValue<number>; wind: SharedValue<number>; y: number; w: number; speed: number; from: number }) {
  const cw = Math.round(40 * w)
  const style = useAnimatedStyle(() => {
    // 상자 오른쪽 밖에서 왼쪽 밖까지 천천히 흘러간다
    const p = (from + wind.value * speed) % 1
    return { transform: [{ translateX: BOX_W - p * (BOX_W + cw) }] }
  })
  const tint = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(u.value, [0, 0.16, 0.26, 0.36, 0.64, 0.74, 0.84, 1], ['#ffffff', '#ffffff', '#ffe2c8', '#7a78b0', '#7a78b0', '#ffe6dc', '#ffffff', '#ffffff']),
  }))
  const shade = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(u.value, [0, 0.16, 0.26, 0.36, 0.64, 0.74, 0.84, 1], ['#d6ecf6', '#d6ecf6', '#f0b890', '#5e5c94', '#5e5c94', '#f0c4b8', '#d6ecf6', '#d6ecf6']),
  }))
  const h = Math.round(cw / 4)
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: y, width: cw, height: h + 6 }, style]} pointerEvents="none">
      <Animated.View style={[{ position: 'absolute', left: Math.round(cw * 0.2), top: 0, width: Math.round(cw * 0.3), height: 6 }, tint]} />
      <Animated.View style={[{ position: 'absolute', left: Math.round(cw * 0.45), top: 2, width: Math.round(cw * 0.3), height: 6 }, tint]} />
      <Animated.View style={[{ position: 'absolute', left: 0, top: 5, width: cw, height: h }, tint]} />
      <Animated.View style={[{ position: 'absolute', left: 2, top: 5 + h - 2, width: cw - 4, height: 2 }, shade]} />
    </Animated.View>
  )
}
function BoostDemo() {
  const reduce = useReducedMotion()
  const u = useSharedValue(reduce ? 0.95 : 0)
  const wind = useSharedValue(0)
  // 기력 바는 하늘과 따로: 잠깐 쉼 → 차오름 → 머묾 → 스르르 줄어듦을 끊김 없이 되풀이
  const fill = useSharedValue(reduce ? 1 : 0)
  useEffect(() => {
    if (reduce) return
    fill.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 700 }),
        withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }),
        withTiming(1, { duration: 1500 }),
        withTiming(0, { duration: 700, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
    )
    u.value = withRepeat(withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: LOOP_MS, easing: Easing.linear })), -1)
    wind.value = withRepeat(withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: WIND_MS, easing: Easing.linear })), -1)
  }, [u, wind, fill, reduce])
  // 한 바퀴: 0 해가 꼭대기 → 0.25 해가 짐 (노을) → 0.5 달이 꼭대기 (밤) → 0.75 해가 뜸 → 기력이 늘어남 → 1 다시 낮
  const sky = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(u.value, [0, 0.16, 0.26, 0.36, 0.64, 0.74, 0.84, 1], ['#8fd0f0', '#8fd0f0', '#ffa868', '#4a4a8a', '#4a4a8a', '#ffb8a0', '#8fd0f0', '#8fd0f0']),
  }))
  const sun = useAnimatedStyle(() => ({ transform: orbit(-90 + u.value * 360) }))
  const moon = useAnimatedStyle(() => ({ transform: orbit(90 + u.value * 360) }))
  // 별: 밤에 하나씩 나타났다 사라지고, 반짝이듯 조금씩 깜빡인다
  const stars = useAnimatedStyle(() => ({ opacity: interpolate(u.value, [0.28, 0.38, 0.62, 0.72], [0, 1, 1, 0], Extrapolation.CLAMP) }))
  // 지평선 쪽 하늘은 한 톤 밝게 (낮엔 옅은 하늘, 노을엔 금빛, 밤엔 보랏빛)
  const glow = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(u.value, [0, 0.16, 0.26, 0.36, 0.64, 0.74, 0.84, 1], ['#c4e8f6', '#c4e8f6', '#ffd48a', '#64649e', '#64649e', '#ffd8c0', '#c4e8f6', '#c4e8f6']),
  }))
  const glow2 = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(u.value, [0, 0.16, 0.26, 0.36, 0.64, 0.74, 0.84, 1], ['#ace0f4', '#ace0f4', '#ffbc78', '#58589a', '#58589a', '#ffc8b0', '#ace0f4', '#ace0f4']),
  }))
  // 땅도 밤엔 어둑하게
  const ground = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(u.value, [0, 0.2, 0.36, 0.64, 0.8, 1], ['#76b83e', '#76b83e', '#3f6a52', '#3f6a52', '#76b83e', '#76b83e']),
    borderTopColor: interpolateColor(u.value, [0, 0.2, 0.36, 0.64, 0.8, 1], ['#9ad86a', '#9ad86a', '#58866a', '#58866a', '#9ad86a', '#9ad86a']),
  }))
  const grow = useAnimatedStyle(() => ({ width: (DEMO_IN - BASE_W) * fill.value }))
  // +25 는 거의 다 찼을 때 떠오르고, 줄어들 때 같이 내려가며 사라진다
  const tag = useAnimatedStyle(() => {
    const k = interpolate(fill.value, [0.6, 1], [0, 1], Extrapolation.CLAMP)
    return { opacity: k, transform: [{ translateY: 4 * (1 - k) }] }
  })
  return (
    <View style={styles.demoBox} accessibilityLabel={`자고 일어나면 기력 바가 ${MAX_STAMINA}에서 ${MAX_STAMINA + AD_STAMINA}까지 늘어나요`}>
      <Animated.View style={[StyleSheet.absoluteFill, sky]} />
      <Animated.View style={[styles.glow, { height: 14 }, glow2]} />
      <Animated.View style={[styles.glow, { height: 6 }, glow]} />
      <Animated.View style={[StyleSheet.absoluteFill, stars]} pointerEvents="none">
        {STARS.map(([x, y, big]) =>
          big ? (
            <View key={x} style={{ position: 'absolute', left: x - 2, top: y - 2, width: 6, height: 6 }}>
              <View style={[styles.star, { left: 2, top: 0, height: 6 }]} />
              <View style={[styles.star, { left: 0, top: 2, width: 6 }]} />
            </View>
          ) : (
            <View key={x} style={[styles.star, { left: x, top: y }]} />
          ),
        )}
      </Animated.View>
      {CLOUDS.map((c) => (
        <Cloud key={c.y} u={u} wind={wind} {...c} />
      ))}
      <Animated.View style={[styles.orb, sun]}>
        {/* 해: 둥근 노랑 겹 + 둘레에 바짝 붙은 방사형 빛살 8줄 (노랑 톤만) */}
        {SUN_RAYS.map((r, i) => (
          <View key={i} style={[styles.sunRay, { transform: [{ rotate: `${r}deg` }, { translateY: -(SUN_CORE / 2 + 2.5) }] }, i % 2 ? styles.sunRayShort : null]} />
        ))}
        <View style={styles.sunOuter}>
          <View style={styles.sunInner}>
            <View style={styles.sunLight} />
          </View>
        </View>
      </Animated.View>
      <Animated.View style={[styles.orb, moon]}>
        <Icon name="moonSoft" size={ORB} />
      </Animated.View>
      <Animated.View style={[styles.ground, ground]}>
        {TUFTS.map(([x, y]) => (
          <View key={x} style={[styles.tuft, { left: x, top: y }]}>
            <View style={[styles.tuftBit, { left: 0, top: 2 }]} />
            <View style={[styles.tuftBit, { left: 2, top: 0 }]} />
            <View style={[styles.tuftBit, { left: 4, top: 2 }]} />
          </View>
        ))}
      </Animated.View>
      <View style={styles.demo}>
        <Animated.View style={[styles.demoTag, tag]}>
          <T bold style={styles.demoTagText}>+{AD_STAMINA}</T>
        </Animated.View>
        <View style={styles.demoTrack}>
          <View style={[styles.demoFill, { width: BASE_W }]}>
            <View style={styles.demoShine} />
          </View>
          <Animated.View style={[styles.demoFill, styles.demoOver, { left: BASE_W }, grow]}>
            <View style={[styles.demoShine, { backgroundColor: '#ffd84a' }]} />
          </Animated.View>
          <T bold style={styles.demoText}>기력</T>
        </View>
      </View>
    </View>
  )
}

/** 창 오른쪽 위 닫기 (테두리 없는 ×). */
export function CloseX({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="닫기" hitSlop={8} style={styles.closeX}>
      <T bold style={styles.closeXText}>×</T>
    </Pressable>
  )
}

/** 기력 바를 눌렀을 때: 광고 보고 기력 채우기. */
export function StaminaAdModal({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const left = Math.max(0, (g.extras.boostUntil ?? 0) - g.day + 1)
  return (
    <Modal maxWidth={340} onClose={onClose}>
      <CloseX onPress={onClose} />
      <T bold style={{ fontSize: 16, textAlign: 'center' }}>기력 충전</T>
      <T style={{ fontSize: 12, lineHeight: 18, textAlign: 'center', color: '#806044' }}>
        {AD_BOOST_DAYS}일 동안 매일 기력이 {AD_STAMINA} 더 차요.
        {left > 0 ? `\n지금 ${left}일 남았어요. 보면 ${AD_BOOST_DAYS}일 더 이어져요.` : ''}
      </T>
      <BoostDemo />
      <View style={{ width: BOX_W }}>
        <AdButton g={g} place="stamina" onDone={onClose} short="광고 보기" />
      </View>
    </Modal>
  )
}

/** 섬마다 붙는 광고 (할 일이 있을 때만 광고 선물 창에 뜬다). */
const ISLE_ADS: [AdPlace, string, string][] = [
  ['crow', '까마귀에게서 되찾기', '밤사이 까마귀가 물어 간 작물을 2개로 되찾아요.'],
  ['weather', '날씨 맑게 개기', '비 · 폭풍 · 안개 · 폭염을 걷어 오늘을 맑게 해요.'],
  ['orchard', '과수원 하루치 키우기', '나무가 하루만큼 자라고, 밑동 자리엔 새 묘목이 서요.'],
  ['ranch', '아기 동물 하루치 키우기', '목장의 아기 동물이 모두 하루만큼 커요.'],
  ['rod', '기력 없이 낚싯대 5번', '어장에서 기력을 쓰지 않고 낚싯대를 5번 던져요.'],
  ['rocks', '바위 새로 채우기', '광산의 빈 자리에 새 바위가 굴러 들어와요.'],
  ['mill', '기계 하루치 앞당기기', '풍차섬 기계가 모두 하루만큼 앞당겨 돌아요.'],
  ['pal', '요리 · 포션 바로 완성', '동료 마을에서 만들고 있는 요리 · 포션이 바로 다 돼요.'],
  ['decree', '왕실 의뢰 바꾸기', '성섬 게시판의 의뢰를 모두 새 의뢰로 바꿔요.'],
]

/** 📺 광고 선물: 지금 볼 수 있는 광고를 한 곳에. */
export function AdHubModal({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const row = (title: string, desc: string, place: AdPlace, off?: string) => (
    <View style={styles.row}>
      <T bold style={{ fontSize: 13 }}>{title}</T>
      <T style={styles.desc}>{desc}</T>
      {off ? <T style={styles.offText}>{off}</T> : <AdButton g={g} place={place} />}
    </View>
  )
  return (
    <Modal maxWidth={380} onClose={onClose}>
      <T bold style={{ fontSize: 16, textAlign: 'center', marginBottom: 6 }}>광고 선물</T>
      {row('아침 선물 상자', '하루가 넘어갈 때마다 하나. 골드 · 기력 · 가끔 다이아.', 'gift', g.giftReady ? undefined : '오늘 상자는 열었어요. 내일 아침에 또 와요!')}
      {row('기력 채우기', `기력 +${50}. 몇 번이든 볼 수 있어요.`, 'stamina')}
      {row('다이아 모으기', '다이아 2개 (하루 3번).', 'gems')}
      {row('출석 보상 한 번 더', '오늘 출석 보상을 한 번 더 받아요 (하루 1번).', 'attend', g.extras.attendance.last === g.today ? undefined : '먼저 오늘 출석을 받아요.')}
      {row('어제 번 골드 2배', g.extras.lastIncome > 0 ? `어제 번 ${g.extras.lastIncome}G 를 한 번 더 받아요.` : '어제 번 골드를 한 번 더 받아요.', 'income', g.adLeft('income') > 0 ? undefined : '오늘 받을 몫이 없어요. 내일 아침에 또 와요!')}
      {g.extras.market.open && row('어제 시장 매출 2배', `어제 매출 ${g.extras.market.lastSales}G 만큼 금고에 더 쌓여요.`, 'market', g.adLeft('market') > 0 ? undefined : '오늘 받을 몫이 없어요.')}
      {row('밭 전체 하루치 키우기', '심어 둔 작물이 모두 하루만큼 자라요.', 'grow', g.adLeft('grow') > 0 ? undefined : '자라는 중인 작물이 없어요.')}
      {/* 섬마다: 할 일이 있을 때만 보인다. */}
      {ISLE_ADS.filter(([place]) => g.adLeft(place) > 0).map(([place, title, desc]) => (
        <View key={place}>{row(title, desc, place)}</View>
      ))}
      <View style={styles.row}>
        <T bold style={{ fontSize: 13 }}>광고 마일리지 {g.extras.adTotal % AD_MILEAGE} / {AD_MILEAGE}</T>
        <T style={styles.desc}>광고를 {AD_MILEAGE}편 볼 때마다 농장 장식 하나를 선물해요.</T>
        <View style={styles.mileTrack}><View style={[styles.mileFill, { width: `${((g.extras.adTotal % AD_MILEAGE) / AD_MILEAGE) * 100}%` }]} /></View>
      </View>
    </Modal>
  )
}

/** 전설 이상을 거둔 순간 화면 아래에 뜬다: 광고 보고 한 개 더. */
export function BonusBanner({ g }: { g: FarmGame }) {
  const b = g.bonusAsk
  // 레벨 업 · 축제 상품 · 낙찰: 그 순간 한 번 더.
  const moment: [AdPlace, string] | null = g.levelAsk ? ['level', `Lv.${g.levelAsk} 레벨 업! 선물 ${g.levelAsk * 50}G`] : g.festAsk ? ['fest', `축제 상품 ${g.festAsk}G 를 한 번 더`] : g.auctionAsk ? ['auction', `낙찰 축하! 웃돈 ${g.auctionAsk}G`] : null
  if (!b && !g.wishMiss && moment)
    return (
      <View style={styles.banner} pointerEvents="box-none">
        <View style={{ flex: 1, gap: 2 }}>
          <T bold style={{ fontSize: 12, color: '#c8463a' }}>{moment[1]}</T>
          <AdButton g={g} place={moment[0]} />
        </View>
        <Pressable onPress={g.dismissMoment} accessibilityRole="button" accessibilityLabel="닫기" hitSlop={8} style={styles.close}>
          <T bold style={{ fontSize: 14, color: '#5a4024' }}>✕</T>
        </Pressable>
      </View>
    )
  if (!b && g.wishMiss)
    return (
      <View style={styles.banner} pointerEvents="box-none">
        <View style={{ flex: 1, gap: 2 }}>
          <T bold style={{ fontSize: 12, color: '#3a8ac8' }}>퐁당… 이번 소원은 꽝이에요.</T>
          <AdButton g={g} place="rewish" />
        </View>
        <Pressable onPress={g.dismissWishMiss} accessibilityRole="button" accessibilityLabel="닫기" hitSlop={8} style={styles.close}>
          <T bold style={{ fontSize: 14, color: '#5a4024' }}>✕</T>
        </Pressable>
      </View>
    )
  if (!b) return null
  const id = gradeId(b.crop, b.grade)
  return (
    <View style={styles.banner} pointerEvents="box-none">
      <Sprite name={id} size={28} />
      <View style={{ flex: 1, gap: 2 }}>
        <T bold style={{ fontSize: 12, color: GRADES[b.grade].color }}>{GRADES[b.grade].label} · {RARES[id].name}!</T>
        <AdButton g={g} place="harvest" />
      </View>
      <Pressable onPress={g.dismissBonus} accessibilityRole="button" accessibilityLabel="닫기" hitSlop={8} style={styles.close}>
        <T bold style={{ fontSize: 14, color: '#5a4024' }}>✕</T>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { alignSelf: 'stretch', gap: 3, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#e6d6b0' },
  desc: { fontSize: 11, color: '#806044' },
  offText: { fontSize: 11, color: '#a08a68', textAlign: 'center', paddingVertical: 6 },
  banner: { position: 'absolute', alignSelf: 'center', bottom: 96, width: 300, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, backgroundColor: '#fff8e6', borderWidth: 2, borderColor: '#d6a84a', zIndex: 400 },
  close: { padding: 4 },
  mileTrack: { height: 8, backgroundColor: '#e6d6b0', marginTop: 2 },
  mileFill: { height: 8, backgroundColor: '#8a5ac0' },
  wrap: { alignSelf: 'stretch', gap: 4 },
  btn: { alignItems: 'center', paddingVertical: 8, paddingHorizontal: 10, backgroundColor: '#3a8a5a', borderWidth: 2, borderColor: '#2a5a3a' },
  off: { backgroundColor: '#a8b0a0', borderColor: '#808878' },
  text: { fontSize: 13, color: '#ffffff' },
  left: { fontSize: 10, color: '#e8f4e0', marginTop: 1 },
  note: { fontSize: 11, color: '#a04040', textAlign: 'center' },
  short: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  demoBox: { width: BOX_W, height: BOX_H, overflow: 'hidden', borderWidth: 3, borderColor: '#5a4024', justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 8 },
  orb: { position: 'absolute', left: 0, top: 0, width: ORB, height: ORB, alignItems: 'center', justifyContent: 'center' },
  sunOuter: { width: SUN_CORE, height: SUN_CORE, borderRadius: SUN_CORE / 2, backgroundColor: '#ffdf4a', alignItems: 'center', justifyContent: 'center' },
  sunInner: { width: SUN_CORE - 3, height: SUN_CORE - 3, borderRadius: (SUN_CORE - 3) / 2, backgroundColor: '#ffec7a' },
  sunLight: { position: 'absolute', left: 1.5, top: 1.5, width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#fffad0' },
  sunRay: { position: 'absolute', width: 2, height: 3, borderRadius: 1, backgroundColor: '#ffdf4a' },
  sunRayShort: { height: 2, backgroundColor: '#ffec7a' },
  star: { position: 'absolute', width: 2, height: 2, backgroundColor: '#fff6c8' },
  glow: { position: 'absolute', left: 0, right: 0, bottom: BOX_H - HORIZON },
  tuft: { position: 'absolute', width: 6, height: 4 },
  tuftBit: { position: 'absolute', width: 2, height: 2, backgroundColor: 'rgba(30,70,20,0.35)' },
  ground: { position: 'absolute', left: 0, right: 0, bottom: 0, height: BOX_H - HORIZON, backgroundColor: '#76b83e', borderTopWidth: 2, borderTopColor: '#9ad86a' },
  demo: { width: DEMO_W, paddingTop: 16 },
  demoTag: { position: 'absolute', top: 0, right: 2.5, width: DEMO_IN - BASE_W, alignItems: 'center' },
  demoTagText: { fontSize: 13, color: '#ffe36e', textShadowColor: '#5a4024', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  demoTrack: { height: 18, borderWidth: 2.5, borderColor: '#442d21', backgroundColor: '#4f3827', overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  demoFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: '#76b83e' },
  demoOver: { backgroundColor: '#e8a820' },
  demoShine: { height: 2, backgroundColor: '#b1dc61' },
  demoText: { fontSize: 9, color: '#fff', textShadowColor: '#24440a', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  closeX: { position: 'absolute', top: 0, right: 0, zIndex: 2, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  closeXText: { fontSize: 24, lineHeight: 26, color: colors.ink },
  yWrap: { paddingBottom: 4 },
  yBtn: { alignItems: 'center', justifyContent: 'center', minHeight: 44, paddingVertical: 6, paddingHorizontal: 12, backgroundColor: colors.button },
  yOff: { backgroundColor: '#e8dcc0' },
  yText: { fontSize: 15, color: '#2c1d0e' },
})
