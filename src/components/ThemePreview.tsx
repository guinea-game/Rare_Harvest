// 상점 테마 미리보기: 그 테마의 성섬 (궁궐) 을 봄 · 여름 · 가을 · 겨울 · 밤으로 넘겨 본다. 판매는 곧.
import { Image } from 'expo-image'
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { isleLook, isleSeasons, type Island, type Look } from '../assets'
import { THEMES, type ThemeId } from '../game/theme'
import { colors } from '../theme'
import { Modal } from './Orchard'
import T from './T'

export type Shot = { source: number; night: boolean; caption: string }
const SHOTS: { island: Island; look: Look; night?: boolean; tier?: number; caption: string }[] = [
  { island: 'castle', look: 'green', caption: '성섬 · 여름' },
  { island: 'castle', look: 'spring', caption: '성섬 · 봄' },
  { island: 'castle', look: 'autumn', caption: '성섬 · 가을' },
  { island: 'castle', look: 'winter', caption: '성섬 · 겨울' },
  { island: 'castle', look: 'green', night: true, caption: '성섬 · 밤' },
]
/** 성섬 그림 비율 (위로 늘린 그림 480×382). */
const RATIO = 382 / 480

/** 테마의 미리보기 사진들 (섬 그림을 하늘색 · 밤하늘 위에 얹는다). */
export const themeShots = (theme: ThemeId): Shot[] =>
  SHOTS.map((s) => {
    const art = isleLook(isleSeasons(s.island, theme, s.tier ?? 0), s.look)
    return { source: s.night ? art.night : art.front, night: !!s.night, caption: s.caption }
  })

/** 사진 한 장 (성섬 비율).  */
export function ThemeShot({ shot, width }: { shot: Shot; width: number }) {
  return (
    <View style={[styles.shot, { width, height: Math.round(width * RATIO), backgroundColor: shot.night ? '#141a4c' : '#7cc4f6' }]}>
      <Image source={shot.source} contentFit="contain" style={StyleSheet.absoluteFill} />
    </View>
  )
}

export function ThemePreview({ theme, onClose }: { theme: ThemeId; onClose: () => void }) {
  const shots = themeShots(theme)
  const [i, setI] = useState(0)
  const go = (d: number) => setI((v) => (v + d + shots.length) % shots.length)
  return (
    <Modal maxWidth={520} onClose={onClose}>
      <T bold style={styles.title}>{THEMES[theme].name}</T>
      <View>
        <ThemeShot shot={shots[i]} width={380} />
        <Pressable onPress={() => go(-1)} accessibilityRole="button" accessibilityLabel="이전 사진" style={[styles.arrow, { left: 4 }]}>
          <T bold style={styles.arrowText}>‹</T>
        </Pressable>
        <Pressable onPress={() => go(1)} accessibilityRole="button" accessibilityLabel="다음 사진" style={[styles.arrow, { right: 4 }]}>
          <T bold style={styles.arrowText}>›</T>
        </Pressable>
      </View>
      <T style={styles.caption}>{shots[i].caption}</T>
      <View style={styles.dots}>
        {shots.map((_, k) => (
          <Pressable key={k} onPress={() => setI(k)} accessibilityLabel={`${k + 1}번째 사진`} hitSlop={6} style={[styles.dot, k === i && styles.dotOn]} />
        ))}
      </View>
      <T style={styles.blurb}>{THEMES[theme].blurb}</T>
      <T style={styles.note}>모든 섬의 집 · 건물 · 나무 · 울타리 · 사람들의 옷이 바뀌어요. 능력치는 그대로예요.</T>
      <View style={styles.soon}>
        <T bold style={{ fontSize: 13, color: '#75654f' }}>곧 출시</T>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  title: { fontSize: 18, textAlign: 'center', marginBottom: 8 },
  shot: { overflow: 'hidden', borderWidth: 2, borderColor: '#d6c39a', alignSelf: 'center' },
  arrow: { position: 'absolute', top: '40%', width: 32, height: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(44,29,14,0.55)' },
  arrowText: { fontSize: 24, color: '#ffffff' },
  caption: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 6 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginVertical: 8 },
  dot: { width: 8, height: 8, backgroundColor: '#d6c39a' },
  dotOn: { backgroundColor: '#8a5a2a' },
  blurb: { fontSize: 13, lineHeight: 19, textAlign: 'center' },
  note: { fontSize: 11, lineHeight: 16, color: colors.muted, textAlign: 'center', marginTop: 6 },
  soon: { alignSelf: 'stretch', alignItems: 'center', marginTop: 10, paddingVertical: 8, backgroundColor: '#e6dcc6' },
})
