import { Sway } from './Breeze'
import { memo, useEffect } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Image } from 'expo-image'
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { loops, tiles, type Scene, type TileKind } from '../assets'
import { CROPS, sproutOf, type CropId, type Plot, type SpriteName } from '../game/data'
import type { Float } from '../game/useFarmGame'
import { PX, snap } from '../theme'
import { Effect, PixelStrip } from './PixelStrip'
import Sprite, { Icon } from './Sprite'
import T from './T'
import { Outlined, SPOT } from './Shows'
import { useIsleLook } from './IsleLook'
import { HeartBurst } from './PinkLife'

/** 타일 원본 36×22px. 일곱 칸이 섬 가운데 빈 잔디에 들어가는 크기. */
export const TILE_W = 36 * PX
export const TILE_H = 22 * PX
/** 작물 밑동이 닿는 흙 높이. */
const SOIL_Y = TILE_H - 10
const CROP = 48

/** 흙은 늘 같고, 잔디 칸만 계절을 탄다. */
function Tile({ kind, index, scene }: { kind: 'dry' | 'wet' | 'dead' | 'grass' | 'lock' | 'next'; index: number; scene: Scene }) {
  const turf = kind === 'grass' || kind === 'lock' || kind === 'next'
  const name: TileKind = turf && scene !== 'green' ? `${kind}_${scene}` : kind
  return <Image source={tiles[name][index % 2]} contentFit="fill" style={StyleSheet.absoluteFill} pointerEvents="none" />
}


/** 밤새 자란 작물이 뿅 하고 튀어 오른다. */
function Hop({ active, children }: { active: boolean; children: React.ReactNode }) {
  const reduce = useReducedMotion()
  const y = useSharedValue(0)
  useEffect(() => {
    if (active && !reduce) y.value = withSequence(withTiming(1, { duration: 130, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 130 }), withTiming(0.35, { duration: 80 }), withTiming(0, { duration: 80 }))
  }, [active, reduce, y])
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: -snap(y.value * 14) }] }))
  return <Animated.View style={a}>{children}</Animated.View>
}

/** 수수께끼 씨앗: 다 자랄 때까지 봉투 · 이름 없는 싹으로만 보인다. */
function MysterySprout({ growth }: { growth: number }) {
  if (!growth) return <Sprite name="mystery" size={CROP} />
  return (
    <View style={{ height: CROP, overflow: 'hidden' }}>
      <Sprite name="sprout" size={CROP} style={{ marginTop: growth < 2 ? 14 : 0 }} />
    </View>
  )
}

export function CropSprite({ crop, growth, index }: { crop: CropId; growth: number; index: number }) {
  const progress = growth / CROPS[crop].days
  if (!growth) return <Sprite name="seeds" size={CROP} />
  if (progress < 1) {
    // 어린 싹은 같은 그림을 흙에 묻어 작게 보인다 (줄여 그리면 px 크기가 어긋난다).
    const buried = progress < 0.5 ? 14 : 0
    return (
      <View style={{ height: CROP, overflow: 'hidden' }}>
        <Sprite name={sproutOf(crop)} size={CROP} style={{ marginTop: buried }} />
      </View>
    )
  }
  // 다 자란 작물은 바람에 윗부분이 살랑인다 (밭 칸 자리마다 바람이 닿는 때가 다르다).
  return (
    <Sway x={140 + (index % 7) * 32} w={CROP} h={CROP} split={0.5}>
      <Sprite name={crop} size={CROP} />
    </Sway>
  )
}

/** 처음 거둔 종류: 작은 도트 빛살이 한 번 터지고, 테두리 글씨 '새 종류! 이름' 이 떠오른다. */
function FreshText({ f }: { f: Float }) {
  const p = useSharedValue(0)
  useEffect(() => {
    p.value = withTiming(1, { duration: 1700, easing: Easing.linear })
  }, [p])
  const burst = useAnimatedStyle(() => ({ opacity: p.value < 0.5 ? 0.9 - p.value * 1.6 : 0 }))
  const a = useAnimatedStyle(() => {
    const pop = p.value < 0.12 ? 0.6 + (p.value / 0.12) * 0.5 : 1.1 - Math.min(0.1, (p.value - 0.12) * 0.4)
    return { opacity: p.value < 0.85 ? 1 : Math.max(0, (1 - p.value) / 0.15), transform: [{ translateY: -snap(10 + 30 * Math.min(1, p.value * 1.4)) }, { scale: pop }] }
  })
  return (
    <>
      <Animated.View pointerEvents="none" style={[styles.freshBurst, burst]}>
        <PixelStrip source={SPOT.rays} frames={8} fps={16} w={80} h={80} loop tint="#ffe27a" />
      </Animated.View>
      <Animated.View pointerEvents="none" style={[styles.floatWrap, { zIndex: 5 }, a]}>
        <Outlined size={14} color="#ffe27a">{f.text}</Outlined>
      </Animated.View>
    </>
  )
}

export function FloatText({ f }: { f: Float }) {
  if (f.fresh) return <FreshText f={f} />
  return <PlainFloat f={f} />
}
function PlainFloat({ f }: { f: Float }) {
  const p = useSharedValue(0)
  useEffect(() => {
    p.value = withTiming(1, { duration: 1000, easing: Easing.out(Easing.quad) })
  }, [p])
  const a = useAnimatedStyle(() => ({ opacity: p.value < 0.85 ? 1 : 0, transform: [{ translateY: -snap(38 * p.value) }] }))
  return (
    <Animated.View pointerEvents="none" style={[styles.floatWrap, f.fx === 'gem' && styles.floatLow, a]}>
      <View style={[styles.float, f.rare && styles.floatRare]}>
        <T bold numberOfLines={1} style={[styles.floatText, f.rare && { color: '#e4e9ff' }]}>
          {f.text}
        </T>
      </View>
    </Animated.View>
  )
}

/** 수확: 작물이 흙에서 톡 튀어 올라 살짝 돌다 사라지고, 흙 부스러기가 사방으로 튄다. */
function Pluck({ sprite, seed }: { sprite: SpriteName; seed: number }) {
  const p = useSharedValue(0)
  useEffect(() => {
    p.value = withTiming(1, { duration: 620, easing: Easing.linear })
  }, [p])
  const dir = seed % 2 ? 1 : -1
  const a = useAnimatedStyle(() => {
    const u = p.value
    const y = -snap(70 * u - 80 * u * u) - snap(14 * u)
    return {
      opacity: u < 0.8 ? 1 : (1 - u) / 0.2,
      transform: [{ translateX: snap(dir * 14 * u) }, { translateY: y }, { scale: u < 0.12 ? 0.7 + u * 2.5 : 1 }, { rotate: `${Math.round(dir * u * 4) * 10}deg` }],
    }
  })
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <Dirt key={k} k={k} p={p} />
      ))}
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: (TILE_W - 30) / 2, top: SOIL_Y - 30 }, a]}>
        <Sprite name={sprite} size={30} />
      </Animated.View>
    </>
  )
}
/** 물주기: 흙이 가운데부터 젖은 색으로 번지고, 물방울이 사방으로 튄다. */
function Splash() {
  const p = useSharedValue(0)
  useEffect(() => {
    p.value = withTiming(1, { duration: 700, easing: Easing.linear })
  }, [p])
  const wet = useAnimatedStyle(() => {
    const u = p.value
    const k = Math.min(3, Math.floor(u * 8)) // 세 걸음으로 넓어진다
    const w = (8 + k * 8) * PX
    return { opacity: u < 0.6 ? 0.45 : Math.max(0, (1 - u) / 0.4) * 0.45, width: w, height: Math.round(w * 0.45), left: TILE_W / 2 - w / 2, top: SOIL_Y - 6 * PX - Math.round(w * 0.225) }
  })
  return (
    <>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', backgroundColor: '#3a2412' }, wet]} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
        <Drop key={k} k={k} p={p} />
      ))}
    </>
  )
}
const DROP = ['#7cc8f0', '#b8e6ff', '#4aa0d8']
function Drop({ k, p }: { k: number; p: ReturnType<typeof useSharedValue<number>> }) {
  const ang = -Math.PI * (0.08 + (k / 7) * 0.84)
  const sp = 18 + (k % 3) * 7
  const a = useAnimatedStyle(() => {
    const u = Math.min(1, p.value * 1.4)
    return { opacity: u < 1 ? 1 : 0, transform: [{ translateX: snap(Math.cos(ang) * sp * u) }, { translateY: snap(Math.sin(ang) * sp * 0.8 * u + 36 * u * u) }] }
  })
  const sz = (k % 3 === 0 ? 2 : 1) * PX
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: TILE_W / 2 - sz / 2, top: SOIL_Y - 8 * PX, width: sz, height: sz * (k % 2 ? 1 : 1.5), backgroundColor: DROP[k % 3] }, a]} />
}
/** 희귀 수확 예고: 칸이 등급 색으로 두 번 두근 (빛이 커졌다 작아짐), 둘레의 반짝이가 가운데로 모인다. */
function Charge({ color }: { color: string }) {
  const p = useSharedValue(0)
  useEffect(() => {
    p.value = withTiming(1, { duration: 450, easing: Easing.linear })
  }, [p])
  const glow = useAnimatedStyle(() => {
    const u = p.value
    const beat = u < 0.45 ? Math.sin((u / 0.45) * Math.PI) : Math.sin(((u - 0.45) / 0.55) * Math.PI) * 1.3
    const k = Math.round(beat * 3)
    return { opacity: 0.25 + beat * 0.35, transform: [{ scale: 1 + k * 0.06 }] }
  })
  return (
    <>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 2 * PX, right: 2 * PX, top: 2 * PX, bottom: 6 * PX, backgroundColor: color, borderWidth: PX, borderColor: '#ffffff' }, glow]} />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <Gather key={k} k={k} p={p} color={color} />
      ))}
    </>
  )
}
function Gather({ k, p, color }: { k: number; p: ReturnType<typeof useSharedValue<number>>; color: string }) {
  const ang = (k / 6) * Math.PI * 2 + 0.3
  const a = useAnimatedStyle(() => {
    const u = p.value
    const r = (1 - u) * 26
    return { opacity: u < 0.9 ? 1 : 0, transform: [{ translateX: snap(Math.cos(ang) * r) }, { translateY: snap(Math.sin(ang) * r * 0.7) }] }
  })
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: TILE_W / 2 - PX, top: SOIL_Y - 14, width: 2 * PX, height: 2 * PX, backgroundColor: k % 2 ? '#ffffff' : color }, a]} />
}
/** 개간: 흙덩이가 사방으로 펑 터진다 (클수록 멀리). */
function DirtBurst({ n }: { n: number }) {
  const p = useSharedValue(0)
  useEffect(() => {
    p.value = withTiming(1, { duration: 650, easing: Easing.linear })
  }, [p])
  return (
    <>
      {Array.from({ length: n }, (_, k) => (
        <Dirt key={k} k={k} p={p} big />
      ))}
    </>
  )
}
const DIRT = ['#6b4424', '#8a5a30', '#4e3018']
function Dirt({ k, p, big }: { k: number; p: ReturnType<typeof useSharedValue<number>>; big?: boolean }) {
  const ang = big ? -Math.PI * (0.02 + ((k * 0.618) % 1) * 0.96) : -Math.PI * (0.1 + (k / 5) * 0.8)
  const sp = (big ? 34 : 22) + (k % 3) * 8
  const a = useAnimatedStyle(() => {
    const u = Math.min(1, p.value * 1.6)
    return {
      opacity: u < 1 ? 1 : 0,
      transform: [{ translateX: snap(Math.cos(ang) * sp * u) }, { translateY: snap(Math.sin(ang) * sp * u + 40 * u * u) }],
    }
  })
  const sz = (k % 2 ? 1 : 2) * PX * (big && k % 3 === 0 ? 1.5 : 1)
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: TILE_W / 2 - sz / 2, top: SOIL_Y - 4, width: sz, height: sz, backgroundColor: DIRT[k % 3] }, a]} />
}
/** 연속 수확 콤보 숫자: 쾅 찍혔다가 위로 사라진다. 5 의 배수는 금빛으로 더 크게. */
function Combo({ n }: { n: number }) {
  const p = useSharedValue(0)
  useEffect(() => {
    p.value = withTiming(1, { duration: 900, easing: Easing.linear })
  }, [p])
  const big = n % 5 === 0
  const a = useAnimatedStyle(() => {
    const u = p.value
    const pop = u < 0.12 ? 1.8 - (u / 0.12) * 0.8 : 1
    return { opacity: u < 0.75 ? 1 : (1 - u) / 0.25, transform: [{ translateY: -snap(10 + 18 * u) }, { scale: pop }] }
  })
  return (
    <Animated.View pointerEvents="none" style={[styles.comboWrap, a]}>
      <Outlined size={big ? 18 : 14} color={big ? '#ffd23a' : '#ffffff'}>{big ? `콤보 ${n}! 경험치+` : `${n} 콤보`}</Outlined>
    </Animated.View>
  )
}

/**
 * 바로 다음에 개간할 칸의 상태.
 * level: 레벨 부족 (다른 잠긴 칸처럼 어둡게) · poor: 레벨은 되는데 골드 부족 · ready: 지금 개간 가능 (반짝임)
 */
export type LockState = 'level' | 'poor' | 'ready'

const LOCK_TAG: Record<LockState, { bg: string; color: string }> = {
  level: { bg: '#3c3226', color: '#d8cbb4' },
  poor: { bg: '#9a3b2c', color: '#fff1e6' },
  ready: { bg: '#3f7a22', color: '#ffffff' },
}

function ReadyGlow() {
  const reduce = useReducedMotion()
  const v = useSharedValue(0)
  useEffect(() => {
    if (reduce) return
    v.value = withRepeat(withTiming(1, { duration: 1000, easing: Easing.linear }), -1, false)
    return () => cancelAnimation(v)
  }, [v, reduce])
  const a = useAnimatedStyle(() => ({ opacity: v.value < 0.5 ? 1 : 0 }))
  return <Animated.View pointerEvents="none" style={[styles.readyGlow, a]} />
}

/** 잠긴 밭. `tag`/`state` 는 바로 다음에 개간할 칸에만 붙는다. */
function LockedPlot({ index: i, tag, state, scene, onPress }: { index: number; scene: Scene; tag?: string; state?: LockState; onPress: (i: number) => void }) {
  const reachable = state === 'ready' || state === 'poor'
  return (
    <Pressable
      onPress={() => onPress(i)}
      accessibilityRole="button"
      accessibilityLabel={`잠긴 밭 ${i + 1}${tag ? `, ${tag}` : ''}`}
      style={({ pressed }) => [styles.plot, pressed && styles.pressed]}
    >
      <Tile kind={reachable ? 'next' : 'lock'} index={i} scene={scene} />
      {state === 'ready' && <ReadyGlow />}
      <View style={styles.lockBox} pointerEvents="none">
        <Icon name={reachable ? 'lock_open' : 'lock'} size={24} />
        {tag && state && (
          <View style={[styles.lockTag, { backgroundColor: LOCK_TAG[state].bg }]}>
            <T bold style={{ fontSize: 10, color: LOCK_TAG[state].color }}>{tag}</T>
          </View>
        )}
      </View>
    </Pressable>
  )
}

type Props = {
  plot: Plot
  scene: Scene
  index: number
  floats: Float[]
  onPress: (i: number) => void
  /** 까마귀가 앉아 있다 (누르면 쫓는다). */
  crow?: boolean
  locked?: boolean
  lockTag?: string
  lockState?: LockState
  /** 다 자란 칸: 이 작물의 희귀 기운 (0~4 칸). */
  luck?: number
}

function PlotTile({ plot: p, scene, index: i, floats, onPress, crow, locked, lockTag, lockState, luck }: Props) {
  if (locked) return <LockedPlot scene={scene} index={i} tag={lockTag} state={lockState} onPress={onPress} />
  return <OpenPlot crow={crow} scene={scene} plot={p} index={i} floats={floats} onPress={onPress} luck={luck} />
}

function OpenPlot({ plot: p, scene, index: i, floats, onPress, crow, luck = 0 }: Props) {
  const ready = !!p.crop && p.growth >= CROPS[p.crop].days
  const kind = !p.tilled ? 'grass' : p.depleted ? 'dead' : p.watered ? 'wet' : 'dry'

  return (
    <Pressable onPress={() => onPress(i)} accessibilityRole="button" accessibilityLabel={`밭 ${i + 1}`} accessibilityHint={crow ? '까마귀 쫓기' : undefined} style={({ pressed }) => [styles.plot, pressed && styles.pressed]}>
      <Tile kind={kind} index={i} scene={scene} />
      {p.star && <PixelStrip {...loops.starTile} loop style={StyleSheet.absoluteFill} />}
      {/* 소원 분수 칸: 별 칸과 같은 모양에 색만 (축복은 보라 · 분홍, 고급 한 번 더는 초록). */}
      {p.blessed ? <PixelStrip {...loops.wishTileBless} loop style={StyleSheet.absoluteFill} /> : p.wishRare && <PixelStrip {...loops.wishTileRare} loop style={StyleSheet.absoluteFill} />}
      <View style={[styles.cropBox, p.bent && styles.bent]} pointerEvents="none" accessibilityLabel={p.bent ? '폭풍에 쓰러짐' : undefined}>
        {p.crop ? (
          <Hop active={floats.some((f) => f.fx === 'grow')}>
            {p.mystery && !ready ? <MysterySprout growth={p.growth} /> : <CropSprite crop={p.crop} growth={p.growth} index={i} />}
          </Hop>
        ) : p.debris && <Sprite name={p.debris} size={CROP} />}
      </View>
      {ready && luck > 0 && (
        // 희귀 기운: 일반만 연달아 나올수록 금빛 칸이 찬다 (다음 수확에 희귀가 더 잘 나온다).
        <View style={styles.luckRow} pointerEvents="none" accessibilityLabel={`희귀 기운 ${luck}/4`}>
          {[0, 1, 2, 3].map((k) => (
            <View key={k} style={[styles.luckPip, { backgroundColor: k < luck ? '#ffd23a' : 'rgba(58,32,34,0.6)' }]} />
          ))}
        </View>
      )}
      {p.crop && !ready && (
        <View style={styles.growthRow} pointerEvents="none">
          {Array.from({ length: CROPS[p.crop].days }).map((_, d) => (
            <View key={d} style={[styles.growthPip, { backgroundColor: d < p.growth ? '#b8e468' : '#3a2022' }]} />
          ))}
        </View>
      )}
      {p.crop && !p.watered && !ready && (
        <View style={[styles.drop, p.sip && { opacity: 0.5 }]} pointerEvents="none" accessibilityLabel={p.sip ? '물 한 번 더' : '물 필요'}>
          <Icon name="drop" size={20} />
        </View>
      )}
      {p.rich && <Sprite name="fert_plus" size={14} style={styles.rich} />}
      {crow && <PixelStrip {...loops.crow} loop phase={(i * 0.29) % 1} style={styles.crow} />}
    </Pressable>
  )
}

/** 칸 위로 떠오르는 효과 · 글자. 밭 전체 위의 따로 된 층에 그려서, 칸을 올리지 않아도 이웃 칸에 가리지 않는다. */
export function PlotFloats({ floats }: { floats: Float[] }) {
  // 핑크 테마: 수확하면 하트가 팡.
  const pink = useIsleLook().theme === 'pink'
  return (
    <View pointerEvents="none" style={styles.plot}>
      {floats.map((f) => f.fx && <Effect key={`fx${f.id}`} name={f.fx} x={TILE_W / 2} y={SOIL_Y} />)}
      {floats.map((f) => f.fx === 'sprinkle' && <Splash key={`sp${f.id}`} />)}
      {pink && floats.map((f) => (f.fx === 'harvest' || f.fx === 'burst') && <HeartBurst key={`hb${f.id}`} x={TILE_W / 2} y={SOIL_Y - 16} />)}
      {floats.map((f) => f.pluck && <Pluck key={`pl${f.id}`} sprite={f.pluck} seed={f.id} />)}
      {floats.map((f) => !!f.shards && <DirtBurst key={`db${f.id}`} n={f.shards} />)}
      {floats.map((f) => f.charge && <Charge key={`ch${f.id}`} color={f.charge} />)}
      {floats.map((f) => f.text !== '' && <FloatText key={f.id} f={f} />)}
      {floats.map((f) => f.combo && <Combo key={`cb${f.id}`} n={f.combo} />)}
    </View>
  )
}

export default memo(PlotTile)

const styles = StyleSheet.create({
  freshBurst: { position: 'absolute', left: '50%', top: '50%', marginLeft: -80, marginTop: -100, width: 160, height: 160 },
  plot: { width: TILE_W, height: TILE_H },
  pressed: { transform: [{ translateY: -PX }] },
  bent: { transformOrigin: 'bottom', transform: [{ rotate: '24deg' }] },
  cropBox: { position: 'absolute', left: (TILE_W - CROP) / 2, top: SOIL_Y - CROP + 2, width: CROP, height: CROP },
  rich: { position: 'absolute', left: 2, bottom: 8 },
  crow: { position: 'absolute', left: TILE_W / 2 - 2, top: -14 },
  growthRow: { position: 'absolute', bottom: 4, left: 10, right: 10, flexDirection: 'row', gap: 2 },
  growthPip: { flex: 1, height: 4 },
  luckRow: { position: 'absolute', top: 2, left: 12, right: 12, flexDirection: 'row', gap: 2 },
  luckPip: { flex: 1, height: 3 },
  drop: { position: 'absolute', right: 0, top: 0 },
  comboWrap: { position: 'absolute', top: -22, left: -60, right: -60, alignItems: 'center', zIndex: 6 },
  floatWrap: { position: 'absolute', top: 4, left: -40, right: -40, alignItems: 'center', zIndex: 5 },
  // 보석이 떠오르는 동안 글자가 가리지 않게 아래에서 시작한다.
  floatLow: { top: 52 },
  float: { paddingHorizontal: 6, paddingVertical: 2, backgroundColor: '#3a2022' },
  floatRare: { backgroundColor: '#2b2f5c' },
  floatText: { fontSize: 11, color: '#fff0c8' },
  readyGlow: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderWidth: 2, borderColor: '#fff6a8' },
  lockBox: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 4, alignItems: 'center', justifyContent: 'center', gap: 2 },
  lockTag: { paddingHorizontal: 4, paddingVertical: 1 },
})
