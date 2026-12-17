import { memo, useEffect } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Image } from 'expo-image'
import Svg, { Path } from 'react-native-svg'
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'
import { sprites } from '../assets'
import { CROPS, sproutOf, type CropId, type Plot } from '../game/data'
import type { Float } from '../game/useFarmGame'
import Sprite from './Sprite'
import T from './T'

const FLOWER_PLOTS = [0, 3, 6, 9, 12, 14]

// Web used irregular elliptical radii per tile; alternate two hand-drawn-ish shapes.
const SHAPES = [
  { borderTopLeftRadius: 13, borderTopRightRadius: 9, borderBottomRightRadius: 14, borderBottomLeftRadius: 11 },
  { borderTopLeftRadius: 9, borderTopRightRadius: 14, borderBottomRightRadius: 11, borderBottomLeftRadius: 12 },
]

function MeadowPatch({ index }: { index: number }) {
  const flowers = FLOWER_PLOTS.includes(index)
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg viewBox="0 0 120 80" width="100%" height="100%" style={StyleSheet.absoluteFill} fill="none" stroke="#709632" strokeWidth={3.5} strokeLinecap="round">
        <Path d="M17 54q-2-5-6-7m11 6 2-10m3 10 4-4M93 29l-2-6m6 6q2-7 6-8" />
        {!flowers && <Path d="M50 50q-4-10-10-13m18 12q-2-13 3-22m5 23q3-8 11-12" />}
        <Path d="M92 59l4-2m-64-34 3-1" stroke="#ffffdb" strokeWidth={5} />
      </Svg>
      {flowers && <Sprite name="grass" style={{ position: 'absolute', bottom: '18%', left: '25%', height: '60%', width: '50%' }} />}
    </View>
  )
}

export function CropSprite({ crop, growth, tilt = 0 }: { crop: CropId; growth: number; tilt?: number }) {
  const progress = growth / CROPS[crop].days
  const lean = tilt ? { transform: [{ rotate: `${tilt}deg` }, { scaleY: 1.12 }], transformOrigin: 'bottom' as const } : null
  if (!growth) return <Sprite name="seeds" style={[{ position: 'absolute', bottom: '10%', left: '18%', width: '64%', height: '64%' }, lean]} />
  if (progress < 1)
    return (
      <Sprite
        name={sproutOf(crop)}
        style={[
          progress < 0.5
            ? { position: 'absolute', bottom: '12%', left: '24%', width: '52%', height: '52%' }
            : { position: 'absolute', bottom: '14%', left: '18%', width: '64%', height: '64%' },
          lean,
        ]}
      />
    )
  return <Sprite name={crop} style={[{ width: '100%', height: '100%' }, lean]} />
}

function FloatText({ f }: { f: Float }) {
  const p = useSharedValue(0)
  useEffect(() => {
    p.value = withTiming(1, { duration: 1000, easing: Easing.out(Easing.quad) })
  }, [p])
  const a = useAnimatedStyle(() => ({
    opacity: p.value < 0.15 ? p.value / 0.15 : 1 - (p.value - 0.15) / 0.85,
    transform: [{ translateY: -38 * p.value }],
  }))
  return (
    <Animated.View pointerEvents="none" style={[styles.floatWrap, a]}>
      <View style={[styles.float, f.rare && styles.floatRare]}>
        <T bold numberOfLines={1} style={[styles.floatText, f.rare && { color: '#e4e9ff' }]}>
          {f.text}
        </T>
      </View>
    </Animated.View>
  )
}

/** open: 고리가 한쪽으로 풀린 자물쇠 (개간할 수 있는 칸). */
function LockIcon({ open }: { open?: boolean }) {
  const shackle = open ? 'M12 20 V12 C12 2 28 2 28 10' : 'M12 20 V14 C12 4 28 4 28 14 V20'
  return (
    <Svg viewBox="0 0 40 44" width="100%" height="100%">
      <Path d={shackle} fill="none" stroke="#5a3a28" strokeWidth={7} strokeLinecap="round" />
      <Path d={shackle} fill="none" stroke="#c9b48a" strokeWidth={3} strokeLinecap="round" />
      <Path d="M7 20 H33 Q36 20 36 23 V38 Q36 41 33 41 H7 Q4 41 4 38 V23 Q4 20 7 20Z" fill="#ffd86a" stroke="#5a3a28" strokeWidth={3} strokeLinejoin="round" />
      <Path d="M20 27 V33" stroke="#5a3a28" strokeWidth={4} strokeLinecap="round" />
    </Svg>
  )
}

/**
 * 바로 다음에 개간할 칸의 상태.
 * level: 레벨 부족 (다른 잠긴 칸처럼 어둡게) · poor: 레벨은 되는데 골드 부족 · ready: 지금 개간 가능 (반짝임)
 */
export type LockState = 'level' | 'poor' | 'ready'

const LOCK_TAG: Record<LockState, { bg: string; color: string }> = {
  level: { bg: 'rgba(44,29,14,0.7)', color: '#d8cbb4' },
  poor: { bg: '#9a3b2c', color: '#fff1e6' },
  ready: { bg: '#4f8a2a', color: '#ffffff' },
}

function ReadyGlow({ shape }: { shape: object }) {
  const reduce = useReducedMotion()
  const v = useSharedValue(reduce ? 1 : 0)
  useEffect(() => {
    if (reduce) return
    v.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }), -1, true)
    return () => cancelAnimation(v)
  }, [v, reduce])
  const a = useAnimatedStyle(() => ({ opacity: 0.35 + v.value * 0.65 }))
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, shape, styles.readyGlow, a]} />
}

/** 잠긴 밭. `tag`/`state` 는 바로 다음에 개간할 칸에만 붙는다. */
function LockedPlot({ index: i, tag, state, onPress }: { index: number; tag?: string; state?: LockState; onPress: (i: number) => void }) {
  const shape = SHAPES[i % 2]
  const reachable = state === 'ready' || state === 'poor'
  return (
    <Pressable
      onPress={() => onPress(i)}
      accessibilityRole="button"
      accessibilityLabel={`잠긴 밭 ${i + 1}${tag ? `, ${tag}` : ''}`}
      style={({ pressed }) => [styles.plot, shape, styles.locked, reachable && styles.lockedNext, pressed && { transform: [{ translateY: -2 }] }]}
    >
      <View style={[StyleSheet.absoluteFill, shape, { overflow: 'hidden' }]} pointerEvents="none">
        <MeadowPatch index={i} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: reachable ? 'rgba(255,240,170,0.12)' : 'rgba(70,52,34,0.38)' }]} />
      </View>
      {state === 'ready' && <ReadyGlow shape={shape} />}
      <View style={styles.lockBox} pointerEvents="none">
        <View style={{ width: 22, height: 24 }}>
          <LockIcon open={reachable} />
        </View>
        {tag && state && (
          <View style={[styles.lockTag, { backgroundColor: LOCK_TAG[state].bg }]}>
            <T bold style={[styles.lockTagText, { color: LOCK_TAG[state].color }]}>{tag}</T>
          </View>
        )}
      </View>
    </Pressable>
  )
}

type Props = {
  plot: Plot
  index: number
  floats: Float[]
  onPress: (i: number) => void
  locked?: boolean
  lockTag?: string
  lockState?: LockState
}

function PlotTile({ plot: p, index: i, floats, onPress, locked, lockTag, lockState }: Props) {
  if (locked) return <LockedPlot index={i} tag={lockTag} state={lockState} onPress={onPress} />
  return <OpenPlot plot={p} index={i} floats={floats} onPress={onPress} />
}

function OpenPlot({ plot: p, index: i, floats, onPress }: Props) {
  const ready = !!p.crop && p.growth >= CROPS[p.crop].days
  const tilt = i % 2 === 0 ? -6 : 6
  const shape = SHAPES[i % 2]
  const soil = !p.tilled ? null : p.depleted ? DEPLETED : p.watered ? WET : DRY

  return (
    <Pressable
      onPress={() => onPress(i)}
      accessibilityRole="button"
      accessibilityLabel={`밭 ${i + 1}`}
      style={({ pressed }) => [
        styles.plot,
        shape,
        soil ? { borderColor: soil.border, backgroundColor: soil.bg, boxShadow: undefined } : styles.unplowed,
        pressed && { transform: [{ translateY: -2 }], borderColor: '#fff9b4' },
      ]}
    >
      <View style={[StyleSheet.absoluteFill, shape, { overflow: 'hidden' }]} pointerEvents="none">
        {soil ? (
          <>
            <View style={[styles.soilLip, { backgroundColor: soil.lip }]} />
            <Svg viewBox="0 0 100 100" width="100%" height="100%" style={StyleSheet.absoluteFill} fill="none" stroke="rgba(105,57,28,0.5)" strokeWidth={2.5} strokeLinecap="round" preserveAspectRatio="none">
              <Path d="M12 28q11-5 30-3m21 1 14 1M20 50q19-5 62-2M14 72q12-4 28-3m13 0q18-2 30 2M17 37h2m59 21h3M36 79h1" />
            </Svg>
          </>
        ) : (
          <>
            <Image source={sprites.paper} contentFit="cover" style={[StyleSheet.absoluteFill, { opacity: 0.22 }]} />
            <View style={styles.grassLip} />
            <MeadowPatch index={i} />
          </>
        )}
      </View>

      {p.depleted && (
        <View style={[StyleSheet.absoluteFill, shape, { overflow: 'hidden' }]} pointerEvents="none">
          <Svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="#7a6a58" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" preserveAspectRatio="none">
            <Path d="M22 30 l8 10 l-4 8 l9 9 M70 24 l-6 12 l7 7 M60 70 l10 -6 l6 10 M30 78 l8 -6" />
          </Svg>
        </View>
      )}
      {p.debris && !p.crop && (
        <View style={styles.cropBox} pointerEvents="none">
          <Sprite name={p.debris} style={{ width: '100%', height: '100%' }} />
        </View>
      )}
      {p.crop && (
        <View style={styles.cropBox} pointerEvents="none">
          <CropSprite crop={p.crop} growth={p.growth} tilt={tilt} />
        </View>
      )}
      {p.crop && !ready && (
        <View style={styles.growthRow} pointerEvents="none">
          {Array.from({ length: CROPS[p.crop].days }).map((_, d) => (
            <View key={d} style={[styles.growthPip, { backgroundColor: d < p.growth ? '#b6e06a' : 'rgba(0,0,0,0.3)' }]} />
          ))}
        </View>
      )}
      {p.crop && !p.watered && !ready && <View style={styles.drop} accessibilityLabel="물 필요" />}
      {floats.map((f) => (
        <FloatText key={f.id} f={f} />
      ))}
    </Pressable>
  )
}

export default memo(PlotTile)

const WET = { border: '#805055', bg: '#c78573', lip: '#b46e63' }
const DRY = { border: '#946057', bg: '#edb48a', lip: '#df9273' }
/** 황폐한 땅: 물기 없는 잿빛 흙 + 갈라진 금. */
const DEPLETED = { border: '#7d6f60', bg: '#cbbba3', lip: '#b3a38b' }

const styles = StyleSheet.create({
  plot: { flex: 1, borderWidth: 2 },
  unplowed: {
    backgroundColor: 'rgba(184,215,91,0.52)',
    borderColor: '#82a747',
    boxShadow: '0 3px 0 #719242',
  },
  soilLip: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 6 },
  grassLip: { position: 'absolute', left: 0, right: 0, top: 0, height: 3, backgroundColor: 'rgba(241,250,159,0.58)' },
  cropBox: { position: 'absolute', top: '10%', left: '10%', right: '10%', bottom: '10%' },
  growthRow: { position: 'absolute', bottom: '8%', left: '12%', right: '12%', flexDirection: 'row', gap: 2 },
  growthPip: { flex: 1, height: 4, borderRadius: 2 },
  drop: {
    position: 'absolute',
    right: '10%',
    top: '10%',
    width: 10,
    height: 10,
    borderRadius: 5,
    borderTopRightRadius: 0,
    backgroundColor: '#7fc6ff',
    borderWidth: 2,
    borderColor: '#2c1d0e',
    transform: [{ rotate: '-45deg' }],
  },
  floatWrap: { position: 'absolute', top: 4, left: -40, right: -40, alignItems: 'center', zIndex: 5 },
  float: { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, backgroundColor: 'rgba(44,29,14,0.85)' },
  floatRare: { backgroundColor: '#2b2f5c' },
  floatText: { fontSize: 11, color: '#f6e7c0' },
  locked: { backgroundColor: 'rgba(150,170,90,0.5)', borderColor: '#6b7a45', borderStyle: 'dashed' },
  lockedNext: { borderColor: '#ffd84a', borderStyle: 'solid', borderWidth: 2.5, backgroundColor: 'rgba(190,215,110,0.75)' },
  readyGlow: { borderWidth: 3, borderColor: '#fff6a8', boxShadow: '0 0 10px #ffe27a' },
  lockBox: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', gap: 2 },
  lockTag: { borderRadius: 6, backgroundColor: 'rgba(44,29,14,0.85)', paddingHorizontal: 5, paddingVertical: 1 },
  lockTagText: { fontSize: 10, color: '#ffe27a' },
})
