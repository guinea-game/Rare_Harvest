// 작위의 보이는 것들: 수여식, 왕실 편지, 상단바 배지, 섬 입구 레드카펫, 성섬 기사들의 경례와 왕실 가족의 마중.

import { Image } from 'expo-image'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming, type SharedValue } from 'react-native-reanimated'
import { farmerWalks, farmerWalksF, honorArt, royalWalks, throneHall, type Island } from '../assets'
import { useStage } from '../useStage'
import { useGender } from '../game/look'
import { RANKS, RANK_CARPET, RANK_DUKE, type Letter } from '../game/castle'
import type { SkinId } from '../game/shop'
import { PX, colors, snap } from '../theme'
import { Modal } from './Orchard'
import { YellowButton } from './panels/Panels'
import { ROUTES } from './routes'
import Sprite from './Sprite'
import T from './T'

const at = (cx: number, cy: number, x: number, y: number) => ({ left: cx + (x - 240) * PX, top: cy + (y - 135) * PX })
export const rankBadge = (rank: number) => (rank >= 1 ? (`rank_${Math.min(6, rank)}` as `rank_${1 | 2 | 3 | 4 | 5 | 6}`) : null)

/** 수여식 무대 (왕좌의 방 320×180) 위의 자리. */
const HALL_W = 320
const HALL_H = 180
const CEREMONY_MS = 6400
const CONFETTI = Array.from({ length: 34 }, (_, i) => ({
  x: 12 + ((i * 73) % 296),
  delay: ((i * 37) % 100) / 100 * 0.12,
  speed: 0.7 + ((i * 53) % 60) / 100,
  sway: (i % 2 ? 1 : -1) * (3 + (i % 5)),
  color: ['#f0c040', '#e03c3c', '#5a86c8', '#8a4ac8', '#ffffff', '#5ab84a'][i % 6],
}))

/**
 * 작위 수여식: 왕좌의 방. 농부가 붉은 융단을 걸어 올라와 무릎을 꿇고, 왕이 칼로 어깨를 세 번 두드린다.
 * 빛이 번쩍이며 작위 문장이 떠오르고 꽃가루가 쏟아진 뒤, 왕이 새 작위를 선포한다.
 */
export function RankCeremony({ rank, skin, onClose }: { rank: number; skin: SkinId; onClose: () => void }) {
  const gender = useGender()
  const reduce = useReducedMotion()
  const { w, h } = useStage()
  const k = Math.min(PX, (w - 24) / HALL_W, (h - 24) / HALL_H)
  const t = useSharedValue(reduce ? 1 : 0)
  const [done, setDone] = useState(reduce)
  useEffect(() => {
    if (reduce) return
    t.value = withTiming(1, { duration: CEREMONY_MS, easing: Easing.linear })
    const timer = setTimeout(() => setDone(true), CEREMONY_MS * 0.82)
    return () => clearTimeout(timer)
  }, [reduce, t])
  const P = (x: number, y: number) => ({ left: x * k, top: y * k })
  // 농부: 걸어 올라와 (0~0.3) 무릎 꿇기 (0.3~).
  const farmer = useAnimatedStyle(() => {
    const u = Math.min(1, t.value / 0.3)
    // 발 높이 182 → 136, 그림 높이 22 × 1.5. 무릎을 꿇으면 조금 낮아진다.
    return { transform: [{ translateY: (182 - 46 * u - 33 + (t.value > 0.3 ? 4 : 0)) * k }] }
  })
  const farmerFrame = useAnimatedStyle(() => {
    const walking = t.value < 0.3
    const f = walking ? Math.floor(t.value * 60) % 4 : 4
    return { transform: [{ translateX: -f * 24 * k }] }
  })
  // 칼: 0.34 에 나타나 0.38~0.7 동안 세 번 어깨를 두드린다.
  const blade = useAnimatedStyle(() => {
    const on = t.value > 0.34 && t.value < 0.76
    const u = Math.max(0, Math.min(1, (t.value - 0.38) / 0.32))
    const swing = Math.abs(Math.sin(u * Math.PI * 3))
    return { opacity: on ? 1 : 0, transform: [{ rotate: `${-95 - swing * 50}deg` }] }
  })
  // 번쩍이는 빛 (0.72) 과 문장 (0.72~).
  const flash = useAnimatedStyle(() => ({ opacity: t.value > 0.7 && t.value < 0.8 ? 1 - Math.abs(t.value - 0.74) / 0.06 : 0 }))
  const crest = useAnimatedStyle(() => {
    const u = Math.max(0, Math.min(1, (t.value - 0.72) / 0.08))
    return { opacity: u > 0 ? 1 : 0, transform: [{ translateY: (1 - u) * 20 }, { scale: 0.4 + u * 0.6 + (u >= 1 ? 0.04 * Math.sin(t.value * 40) : 0) }] }
  })
  const rays = useAnimatedStyle(() => ({ opacity: t.value > 0.72 ? 0.55 : 0, transform: [{ rotate: `${t.value * 120}deg` }] }))
  const badge = rankBadge(rank)
  const gift = rank === 4 ? ' 이 귀족 망토를 하사하노라.' : rank === RANK_DUKE ? ' 왕실 예복과 왕관을 하사하노라.' : ''
  return (
    <View style={[StyleSheet.absoluteFill, styles.bg]}>
      <Pressable onPress={() => (done ? onClose() : setDone(true))} accessibilityRole="button" accessibilityLabel={done ? '수여식 닫기' : '수여식 건너뛰기'} style={{ width: HALL_W * k, height: HALL_H * k, overflow: 'hidden', borderWidth: 3, borderColor: '#c8902a' }}>
        <Image source={throneHall} contentFit="fill" style={StyleSheet.absoluteFill} />
        {/* 왕: 계단을 내려와 융단 오른쪽에 선다. */}
        <View style={[{ position: 'absolute', width: 16 * k * 1.5, height: 24 * k * 1.5, overflow: 'hidden' }, P(186 - 12, 126 - 36)]}>
          <Image source={royalWalks.king} contentFit="fill" style={{ width: 16 * k * 1.5 * 6, height: 24 * k * 1.5, transform: [{ translateX: -4 * 16 * k * 1.5 }, { scaleX: -1 }] }} />
        </View>
        {/* 칼: 왕의 손에서 농부의 어깨로. */}
        <Animated.View style={[{ position: 'absolute', width: 24 * k, height: 24 * k, transformOrigin: 'bottom left' }, P(178, 108 - 24), blade]}>
          <Sprite name="sword" size={24 * k} />
        </Animated.View>
        {/* 농부: 융단을 걸어 올라온다. */}
        <Animated.View style={[{ position: 'absolute', left: (156 - 12) * k, top: 0, width: 24 * k, height: 33 * k, overflow: 'hidden' }, farmer]}>
          <Animated.View style={[{ width: 24 * k * 6, height: 33 * k }, farmerFrame]}>
            <Image source={(gender === 'f' ? farmerWalksF : farmerWalks)[skin]} contentFit="fill" style={{ width: '100%', height: '100%' }} />
          </Animated.View>
        </Animated.View>
        {/* 꽃가루 */}
        {!reduce && CONFETTI.map((c, i) => <Confetti key={i} c={c} t={t} k={k} />)}
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#fff8e0' }, flash]} pointerEvents="none" />
        {/* 작위 문장과 빛줄기 */}
        <View style={[styles.crestWrap, { top: 14 * k }]} pointerEvents="none">
          <Animated.View style={[styles.rays, { width: 90 * k, height: 90 * k, marginTop: -26 * k }, rays]}>
            {Array.from({ length: 8 }, (_, i) => (
              <View key={i} style={[styles.ray, { width: 4 * k, height: 90 * k, left: 43 * k, transform: [{ rotate: `${i * 22.5}deg` }] }]} />
            ))}
          </Animated.View>
          <Animated.View style={[{ alignItems: 'center' }, crest]}>
            {badge && <Sprite name={badge} size={30 * k} />}
            <View style={styles.ribbon}>
              <T bold style={[styles.ribbonText, { fontSize: 9 * k }]}>「{RANKS[rank].title}」</T>
            </View>
          </Animated.View>
        </View>
        {done && (
          <View style={[styles.scroll, { left: 20 * k, right: 20 * k, bottom: 8 * k }]}>
            <T bold style={{ fontSize: 12, color: '#8a2a30' }}>왕 레오폴트</T>
            <T style={styles.speech}>“그대의 땀과 정성에 감복하여, 오늘부터 그대를 {RANKS[rank].title}(으)로 임명하노라.{gift}”</T>
            <T style={styles.line}>다이아 {RANKS[rank].diamonds}개를 하사받았어요 · 눌러서 닫기</T>
          </View>
        )}
      </Pressable>
    </View>
  )
}

function Confetti({ c, t, k }: { c: (typeof CONFETTI)[number]; t: SharedValue<number>; k: number }) {
  const a = useAnimatedStyle(() => {
    const u = t.value - 0.72 - c.delay
    if (u <= 0) return { opacity: 0 }
    const y = -6 + u * 520 * c.speed
    return { opacity: y < HALL_H ? 1 : 0, transform: [{ translateX: (c.x + Math.sin(u * 30) * c.sway) * k }, { translateY: y * k }, { rotate: `${u * 900}deg` }] }
  })
  return <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: 3 * k, height: 2 * k, backgroundColor: c.color }, a]} pointerEvents="none" />
}

/** 집 앞 왕실 편지. */
export function LetterModal({ letter, onRead, onClose }: { letter: Letter; onRead: () => void; onClose: () => void }) {
  return (
    <Modal maxWidth={360} onClose={onClose}>
      <Sprite name="royal_letter" size={56} style={{ width: 56, height: 42 }} />
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>왕실에서 온 편지</T>
      <T style={styles.speech}>“{letter.text}”</T>
      <T bold style={{ fontSize: 13, color: '#5a4024' }}>동봉한 선물: {letter.gold}G{letter.diamonds ? ` · 💎${letter.diamonds}` : ''}</T>
      <View style={{ alignSelf: 'stretch' }}>
        <YellowButton
          label="선물 받기"
          onPress={() => {
            onRead()
            onClose()
          }}
        />
      </View>
    </Modal>
  )
}

/** 집 앞에서 살랑이는 편지 봉투. */
export function LetterIcon({ x, y, onPress, royal = true, count = 0 }: { x: number; y: number; onPress: () => void; /** 왕실 편지가 있으면 왕실 봉투, 아니면 이웃 편지 봉투. */ royal?: boolean; /** 안 읽은 편지 수. */ count?: number }) {
  const t = useSharedValue(0)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!reduce) t.value = withRepeat(withSequence(withTiming(1, { duration: 500 }), withTiming(0, { duration: 500 })), -1, false)
  }, [reduce, t])
  const bob = useAnimatedStyle(() => ({ transform: [{ translateY: -snap(t.value * 2 * PX) }] }))
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={`편지함${count ? `, 새 편지 ${count}통` : ''}`} style={{ position: 'absolute', left: x - 8 * PX, top: y - 12 * PX, width: 16 * PX, height: 12 * PX }}>
      <Animated.View style={bob}>
        <Sprite name={royal ? 'royal_letter' : 'mail_letter'} size={16 * PX} style={{ width: 16 * PX, height: 12 * PX }} />
      </Animated.View>
      {count > 0 && (
        <View style={styles.mailCount} pointerEvents="none">
          <T bold style={{ fontSize: 10, lineHeight: 12, color: '#ffffff' }}>{count}</T>
        </View>
      )}
    </Pressable>
  )
}

/** 후작부터: 섬 입구에 깔린 레드카펫 (섬 길의 첫 갈림목 앞). */
export function RedCarpet({ island, cx, cy }: { island: Island; cx: number; cy: number }) {
  const [x, y] = ROUTES[island].nodes[0]
  const p = at(cx, cy, x, y + 6)
  return <Image source={honorArt.carpet} contentFit="fill" style={{ position: 'absolute', left: p.left - 24 * PX, top: p.top - 6 * PX, width: 48 * PX, height: 12 * PX }} pointerEvents="none" />
}

/** 성섬: 기사단의 경례 말풍선이 가끔 오르고, 공작이면 왕실 가족이 성문 앞에서 마중한다. */
export function CastleHonors({ rank, cx, cy }: { rank: number; cx: number; cy: number }) {
  const [shout, setShout] = useState(0)
  useEffect(() => {
    if (rank < 1) return
    const t = setInterval(() => setShout((n) => n + 1), 6000)
    return () => clearInterval(t)
  }, [rank])
  if (rank < 1) return null
  const left = at(cx, cy, 212, 112)
  const right = at(cx, cy, 268, 112)
  const title = RANKS[rank].title
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {shout % 2 === 1 && (
        <>
          <View style={[styles.bubble, { left: left.left - 50, top: left.top - 24 }]}>
            <T bold style={styles.bubbleText}>충성! {title}님!</T>
          </View>
          <View style={[styles.bubble, { left: right.left - 50, top: right.top - 24 }]}>
            <T bold style={styles.bubbleText}>{title}님께 경례!</T>
          </View>
        </>
      )}
      {rank >= RANK_DUKE && (
        <View style={[styles.bubble, { left: at(cx, cy, 240, 70).left - 60, top: at(cx, cy, 240, 70).top, width: 120 }]}>
          <T bold style={styles.bubbleText}>어서 오게, 공작!</T>
        </View>
      )}
    </View>
  )
}

export const carpetFrom = RANK_CARPET

const styles = StyleSheet.create({
  bg: { backgroundColor: 'rgba(16,8,20,0.88)', alignItems: 'center', justifyContent: 'center', zIndex: 60 },
  crestWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  rays: { position: 'absolute' },
  ray: { position: 'absolute', top: 0, backgroundColor: 'rgba(255,240,160,0.55)' },
  ribbon: { marginTop: 2, paddingHorizontal: 10, paddingVertical: 2, backgroundColor: '#a8303c', borderWidth: 2, borderColor: '#f0c040' },
  ribbonText: { color: '#fff6da' },
  scroll: { position: 'absolute', alignItems: 'center', gap: 2, padding: 8, backgroundColor: 'rgba(255,249,233,0.96)', borderWidth: 3, borderColor: '#8a5a2a' },
  speech: { fontSize: 13, lineHeight: 19, color: '#6b5a3e', textAlign: 'center' },
  line: { fontSize: 11, color: colors.muted },
  mailCount: { position: 'absolute', right: -8, top: -8, minWidth: 16, height: 16, paddingHorizontal: 3, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e8503c', borderWidth: 1, borderColor: '#ffffff' },
  bubble: { position: 'absolute', width: 100, alignItems: 'center', paddingHorizontal: 4, paddingVertical: 2, backgroundColor: '#fff9e9', borderWidth: 2, borderColor: '#4a2a2c' },
  bubbleText: { fontSize: 10, color: '#4a2a2c' },
})
