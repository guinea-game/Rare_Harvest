// 섬이 살아 움직이게: 물빛 반짝임 · 깃발 · 등불 · 굴뚝 연기 · 날아가는 새, 계절 축제 꾸밈, 농장에 놀러 오는 이웃, 기력이 줄면 지는 노을.

import { Image } from 'expo-image'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { festaDecor, folk, lifeLoops, loops, type FolkId, type Island } from '../assets'
import { FOLK_LINES, folkLine, type FolkTalk } from '../game/folk'
import { PX, snap } from '../theme'
import { Walker } from './Farmyard'
import { PixelStrip } from './PixelStrip'
import { ROUTES } from './routes'
import T from './T'
import { useLoop } from './useLoop'

const at = (cx: number, cy: number, x: number, y: number) => ({ left: cx + (x - 240) * PX, top: cy + (y - 135) * PX })

/** 섬마다 움직이는 것: [띠, 섬 그림 위 왼쪽 위 자리, 위상]. */
const LIFE: Partial<Record<Island, { strip: keyof typeof lifeLoops | 'smoke'; x: number; y: number; phase: number }[]>> = {
  fishery: [
    { strip: 'glint', x: 196, y: 148, phase: 0 },
    { strip: 'glint', x: 282, y: 150, phase: 0.35 },
    { strip: 'glint', x: 236, y: 166, phase: 0.6 },
    { strip: 'glint', x: 302, y: 170, phase: 0.15 },
    { strip: 'glint', x: 186, y: 168, phase: 0.8 },
    { strip: 'glint', x: 250, y: 138, phase: 0.5 },
  ],
  castle: [
    { strip: 'flag', x: 125, y: 1, phase: 0 },
    { strip: 'flag', x: 357, y: 1, phase: 0.5 },
  ],
  mine: [
    { strip: 'lantern', x: 216, y: 85, phase: 0 },
    { strip: 'lantern', x: 257, y: 85, phase: 0.5 },
  ],
  village: [
    { strip: 'smoke', x: 152, y: 28, phase: 0 },
    { strip: 'smoke', x: 109, y: 108, phase: 0.4 },
    { strip: 'smoke', x: 365, y: 107, phase: 0.7 },
  ],
}

/** 계절 축제 꾸밈 자리 (밑동 가운데). 팻말 · 다리를 피해 섬 앞 귀퉁이에 둔다. */
const FESTA: Record<Island, [number, number][]> = {
  farm: [[84, 198], [398, 198]],
  plaza: [[96, 118], [400, 190]],
  orchard: [[104, 194], [396, 194]],
  ranch: [[104, 194], [396, 194]],
  fishery: [[104, 194], [396, 194]],
  mine: [[104, 194], [396, 194]],
  village: [[104, 194], [396, 194]],
  market: [[104, 194], [396, 194]],
  mill: [[104, 194], [396, 194]],
  castle: [[96, 190], [392, 192]],
}

/** 하늘을 가로질러 날아가는 새 한 마리. */
function Bird({ cx, cy, y, ms, phase }: { cx: number; cy: number; y: number; ms: number; phase: number }) {
  const t = useLoop(ms, !useReducedMotion())
  const fly = useAnimatedStyle(() => ({ transform: [{ translateX: snap(((t.value + phase) % 1) * 560 * PX) }, { translateY: snap(Math.sin(t.value * 20) * 2) }] }))
  const p = at(cx, cy, -40, y)
  return (
    <Animated.View style={[{ position: 'absolute', left: p.left, top: p.top }, fly]} pointerEvents="none">
      <PixelStrip {...loops.bird} loop phase={phase} />
    </Animated.View>
  )
}

/** 섬 위의 작은 움직임과 계절 꾸밈 (섬 그림 바로 위, 사람 · 건물 태그보다 아래에 깐다). */
export function IslandLife({ island, season, cx, cy }: { island: Island; season: string; cx: number; cy: number }) {
  const decor = festaDecor[season as keyof typeof festaDecor]
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {(LIFE[island] ?? []).map((l, i) => {
        const p = at(cx, cy, l.x, l.y)
        const s = l.strip === 'smoke' ? loops.smoke : lifeLoops[l.strip]
        return <PixelStrip key={i} {...s} loop phase={l.phase} style={{ position: 'absolute', left: p.left, top: p.top }} />
      })}
      {(island === 'market' || island === 'orchard' || island === 'ranch') && (
        <>
          <Bird cx={cx} cy={cy} y={34} ms={21000} phase={0} />
          <Bird cx={cx} cy={cy} y={44} ms={24000} phase={0.12} />
        </>
      )}
      {decor &&
        FESTA[island].map(([x, y], i) => {
          const p = at(cx, cy, x, y)
          return <Image key={i} source={decor.source} contentFit="fill" style={{ position: 'absolute', left: p.left - (decor.w * PX) / 2, top: p.top - decor.h * PX, width: decor.w * PX, height: decor.h * PX }} />
        })}
    </View>
  )
}

/** 농장에 놀러 온 이웃 (광장 사람 중 하루에 한 명): 오솔길을 걷다가 누르면 한마디. */
export function FarmVisitor({ day, cx, cy, talk }: { day: number; cx: number; cy: number; talk: FolkTalk }) {
  const ids = Object.keys(folk) as FolkId[]
  const id = ids[(day * 5 + 3) % ids.length]
  const [say, setSay] = useState<{ text: string; n: number } | null>(null)
  useEffect(() => {
    if (!say) return
    const t = setTimeout(() => setSay(null), 3200)
    return () => clearTimeout(t)
  }, [say])
  const route = ROUTES.farm
  const start = 4
  const r = { nodes: [...route.nodes.slice(start), ...route.nodes.slice(0, start)], edges: route.edges.map(([a, b]) => [(a - start + route.nodes.length) % route.nodes.length, (b - start + route.nodes.length) % route.nodes.length] as const) }
  return (
    <Walker cx={cx} cy={cy} route={r} sheet={folk[id]} tall={24} label={`놀러 온 ${FOLK_LINES[id].name}`} onPress={() => setSay((s) => ({ text: folkLine(id, talk, s?.text), n: (s?.n ?? 0) + 1 }))}>
      {say && (
        <View key={say.n} style={styles.say} pointerEvents="none">
          <T bold style={styles.sayName}>{FOLK_LINES[id].name} (놀러 옴)</T>
          <T style={styles.sayText}>{say.text}</T>
        </View>
      )}
    </Walker>
  )
}

/** 노을: 기력이 반 아래면 오후 볕, 4분의 1 아래면 붉은 노을이 하늘부터 번진다 (위에서 아래로 계단처럼 옅어지는 띠). */
export function Dusk({ stamina, max, h }: { stamina: number; max: number; h: number }) {
  const reduce = useReducedMotion()
  const level = stamina / max <= 0.25 ? 2 : stamina / max <= 0.5 ? 1 : 0
  const o = useSharedValue(level)
  useEffect(() => {
    o.value = withTiming(level, { duration: reduce ? 0 : 1800, easing: Easing.inOut(Easing.quad) })
  }, [level, o, reduce])
  const warm = useAnimatedStyle(() => ({ opacity: Math.min(1, o.value) }))
  const red = useAnimatedStyle(() => ({ opacity: Math.max(0, o.value - 1) }))
  const bands = 6
  const band = (color: string, k: number) =>
    Array.from({ length: bands }, (_, i) => <View key={i} style={{ position: 'absolute', left: 0, right: 0, top: (i * h) / bands, height: h / bands + 1, backgroundColor: color, opacity: k * (1 - i / bands) }} />)
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View style={[StyleSheet.absoluteFill, warm]}>{band('#ffb050', 0.22)}</Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, red]}>
        {band('#ff5a48', 0.3)}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: '#3a1a40', opacity: 0.12 }]} />
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  say: { position: 'absolute', bottom: 24 * PX + 6, left: 16 - 75, width: 150, paddingHorizontal: 6, paddingVertical: 4, backgroundColor: '#fff9e9', borderWidth: 2, borderColor: '#4a2a2c', zIndex: 10 },
  sayName: { fontSize: 9, lineHeight: 12, color: '#a0603a' },
  sayText: { fontSize: 11, lineHeight: 15, color: '#4a2a2c' },
})
