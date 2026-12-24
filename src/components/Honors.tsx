// 작위의 보이는 것들: 수여식, 왕실 편지, 상단바 배지, 섬 입구 레드카펫, 성섬 기사들의 경례와 왕실 가족의 마중.

import { Image } from 'expo-image'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { honorArt, royalWalks, type Island } from '../assets'
import { RANKS, RANK_CARPET, RANK_DUKE, type Letter } from '../game/castle'
import { skinSprite, type SkinId } from '../game/shop'
import { PX, colors, snap } from '../theme'
import Dim from './Dim'
import { Modal } from './Orchard'
import { YellowButton } from './panels/Panels'
import PopIn from './PopIn'
import { ROUTES } from './routes'
import Sprite from './Sprite'
import T from './T'
import Trim from './Trim'

const at = (cx: number, cy: number, x: number, y: number) => ({ left: cx + (x - 240) * PX, top: cy + (y - 135) * PX })
export const rankBadge = (rank: number) => (rank >= 1 ? (`rank_${Math.min(6, rank)}` as `rank_${1 | 2 | 3 | 4 | 5 | 6}`) : null)

/** 작위 수여식: 왕이 칼로 어깨를 세 번 두드리고, 새 작위를 선포한다. */
export function RankCeremony({ rank, skin, onClose }: { rank: number; skin: SkinId; onClose: () => void }) {
  const reduce = useReducedMotion()
  const tap = useSharedValue(0)
  useEffect(() => {
    if (reduce) return
    tap.value = withSequence(withTiming(0, { duration: 300 }), withRepeat(withSequence(withTiming(1, { duration: 220, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 260 })), 3, false))
  }, [reduce, tap])
  const blade = useAnimatedStyle(() => ({ transform: [{ rotate: `${-40 + tap.value * 40}deg` }, { translateY: snap(tap.value * 6) }] }))
  const badge = rankBadge(rank)
  const gift = rank === 4 ? ' 귀족 망토를 하사하노라.' : rank === RANK_DUKE ? ' 왕실 예복과 작은 왕관을 하사하노라.' : ''
  return (
    <Dim style={styles.bg} onClose={onClose}>
      <PopIn style={{ width: '100%', maxWidth: 440 }}>
        <Trim corner={2} lip={4} style={styles.card}>
          <T bold style={styles.title}>작위 수여식</T>
          <View style={styles.stage}>
            <View style={styles.frame}>
              <Sprite name="npc_king" size={72} />
            </View>
            <Animated.View style={[styles.sword, blade]}>
              <Sprite name="sword" size={56} />
            </Animated.View>
            <View style={styles.frame}>
              <Sprite name={skinSprite(skin)} size={72} />
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {badge && <Sprite name={badge} size={32} />}
            <T bold style={{ fontSize: 20, color: '#8a2a30' }}>「{RANKS[rank].title}」</T>
          </View>
          <T style={styles.speech}>“그대의 땀과 정성에 감복하여, 오늘부터 {RANKS[rank].title}(으)로 임명하노라.{gift}”</T>
          <T style={styles.line}>다이아 {RANKS[rank].diamonds}개를 하사받았어요.</T>
          <View style={{ alignSelf: 'stretch' }}>
            <YellowButton label="황공하옵니다!" onPress={onClose} />
          </View>
        </Trim>
      </PopIn>
    </Dim>
  )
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
export function LetterIcon({ x, y, onPress }: { x: number; y: number; onPress: () => void }) {
  const t = useSharedValue(0)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!reduce) t.value = withRepeat(withSequence(withTiming(1, { duration: 500 }), withTiming(0, { duration: 500 })), -1, false)
  }, [reduce, t])
  const bob = useAnimatedStyle(() => ({ transform: [{ translateY: -snap(t.value * 2 * PX) }] }))
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel="왕실 편지" style={{ position: 'absolute', left: x - 8 * PX, top: y - 12 * PX, width: 16 * PX, height: 12 * PX }}>
      <Animated.View style={bob}>
        <Sprite name="royal_letter" size={16 * PX} style={{ width: 16 * PX, height: 12 * PX }} />
      </Animated.View>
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
      {rank >= RANK_DUKE &&
        (['king', 'queen', 'prince'] as const).map((who, i) => {
          const p = at(cx, cy, 228 + i * 12, 108)
          return (
            <View key={who} style={{ position: 'absolute', left: p.left - 8 * PX, top: p.top - 24 * PX, width: 16 * PX, height: 24 * PX, overflow: 'hidden' }}>
              <Image source={royalWalks[who]} contentFit="fill" style={{ width: 16 * PX * 6, height: 24 * PX, transform: [{ translateX: -4 * 16 * PX }] }} />
            </View>
          )
        })}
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
  bg: { backgroundColor: 'rgba(30,16,30,0.7)', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 60 },
  card: { alignItems: 'center', gap: 10, padding: 16, backgroundColor: '#fff9e9' },
  title: { fontSize: 18, color: '#5a4024' },
  stage: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  frame: { padding: 3, backgroundColor: '#fff3d6', borderWidth: 3, borderColor: '#c8902a' },
  sword: { width: 56, height: 56 },
  speech: { fontSize: 13, lineHeight: 19, color: '#6b5a3e', textAlign: 'center' },
  line: { fontSize: 11, color: colors.muted },
  bubble: { position: 'absolute', width: 100, alignItems: 'center', paddingHorizontal: 4, paddingVertical: 2, backgroundColor: '#fff9e9', borderWidth: 2, borderColor: '#4a2a2c' },
  bubbleText: { fontSize: 10, color: '#4a2a2c' },
})
