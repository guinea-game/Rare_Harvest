// 섬의 몬스터: 길들이기 전엔 가끔 나와서 기다리고 (누르면 먹이 주기), 길들인 뒤엔 섬을 걸어 다니며 일한다.

import { Image } from 'expo-image'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated'
import { monsterWalks, type Island } from '../assets'
import { ingName, isOre } from '../game/companions'
import { MONSTERS, TAME_HEARTS, monsterOn, type MonsterId } from '../game/monsters'
import type { OreId } from '../game/mine'
import type { FarmGame } from '../game/useFarmGame'
import { PX, colors, snap } from '../theme'
import { Walker } from './Farmyard'
import { Modal } from './Orchard'
import { YellowButton } from './panels/Panels'
import { ROUTES } from './routes'
import Sprite from './Sprite'
import T from './T'
import { useLoop } from './useLoop'
import { ingSprite } from './Village'

const W = 16 * PX
const H = 24 * PX
const at = (cx: number, cy: number, x: number, y: number) => ({ left: cx + (x - 240) * PX, top: cy + (y - 135) * PX })

const foodHave = (g: FarmGame, m: MonsterId) => {
  const f = MONSTERS[m].food
  return isOre(f) ? g.extras.mine.ores[f.slice(4) as OreId] : g.inventory[f][0]
}

/** 길들이기 전: 섬 한쪽에서 통통 튀며 기다린다. */
function Wild({ m, cx, cy, onPress }: { m: MonsterId; cx: number; cy: number; onPress: () => void }) {
  const t = useLoop(900, !useReducedMotion())
  const bob = useAnimatedStyle(() => ({ transform: [{ translateY: -snap(Math.abs(Math.sin(t.value * Math.PI)) * 3 * PX) }] }))
  const [x, y] = ROUTES[MONSTERS[m].island].nodes[1]
  const p = at(cx, cy, x, y)
  return (
    <Pressable onPress={onPress} hitSlop={12} accessibilityRole="button" accessibilityLabel={`${MONSTERS[m].name}, 먹이를 주면 친해져요`} style={{ position: 'absolute', left: p.left - W / 2, top: p.top - H, width: W, height: H }}>
      <Animated.View style={[{ width: W, height: H, overflow: 'hidden' }, bob]}>
        <Image source={monsterWalks[m]} contentFit="fill" style={{ width: W * 6, height: H, transform: [{ translateX: -4 * W }] }} />
      </Animated.View>
      <View style={styles.bang} pointerEvents="none">
        <T bold style={styles.bangText}>?</T>
      </View>
    </Pressable>
  )
}

/** 지금 섬의 몬스터 (없으면 아무것도 안 그린다). */
export function IslandMonster({ g, island, cx, cy, onOpen }: { g: FarmGame; island: Island; cx: number; cy: number; onOpen: (m: MonsterId) => void }) {
  const m = monsterOn(island)
  const [say, setSay] = useState<{ text: string; n: number } | null>(null)
  useEffect(() => {
    if (!say) return
    const t = setTimeout(() => setSay(null), 3000)
    return () => clearTimeout(t)
  }, [say])
  if (!m) return null
  const mon = g.extras.monsters[m]
  if (!mon.tamed) return mon.wild ? <Wild m={m} cx={cx} cy={cy} onPress={() => onOpen(m)} /> : null
  const route = ROUTES[island]
  const start = Math.min(2, route.nodes.length - 1)
  const r = { nodes: [...route.nodes.slice(start), ...route.nodes.slice(0, start)], edges: route.edges.map(([a, b]) => [(a - start + route.nodes.length) % route.nodes.length, (b - start + route.nodes.length) % route.nodes.length] as const) }
  const hungry = foodHave(g, m) < 1
  return (
    <Walker
      cx={cx}
      cy={cy}
      route={r}
      sheet={monsterWalks[m]}
      tall={24}
      label={MONSTERS[m].name}
      onPress={() => {
        const lines = MONSTERS[m].lines
        setSay((s) => ({ text: hungry ? `내일 간식(${ingName(MONSTERS[m].food)})이 없어요... 없으면 쉬어야 해요.` : lines[((s?.n ?? 0) + 1) % lines.length], n: (s?.n ?? 0) + 1 }))
      }}
    >
      {say && (
        <View key={say.n} style={styles.say} pointerEvents="none">
          <T bold style={styles.sayName}>{MONSTERS[m].name}</T>
          <T style={styles.sayText}>{say.text}</T>
        </View>
      )}
    </Walker>
  )
}

/** 먹이 주기 창: 좋아하는 먹이와 친해진 정도, 길들이면 해 줄 일. */
export function TameModal({ g, m, onClose }: { g: FarmGame; m: MonsterId; onClose: () => void }) {
  const info = MONSTERS[m]
  const mon = g.extras.monsters[m]
  const have = foodHave(g, m)
  return (
    <Modal maxWidth={380} onClose={onClose}>
      <View style={{ width: W * 2, height: H * 2, overflow: 'hidden' }}>
        <Image source={monsterWalks[m]} contentFit="fill" style={{ width: W * 12, height: H * 2, transform: [{ translateX: -8 * W }] }} />
      </View>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>{info.name}</T>
      <T style={styles.note}>{mon.tamed ? `친구가 됐어요. ${info.job}` : `${ingName(info.food)}을(를) 좋아하는 것 같아요. ${TAME_HEARTS}번 주면 친구가 되어 ${info.job}`}</T>
      <T style={{ fontSize: 14, color: '#d04870' }}>
        {'♥'.repeat(mon.hearts)}
        <T style={{ color: '#d8c4b0' }}>{'♥'.repeat(Math.max(0, TAME_HEARTS - mon.hearts))}</T>
      </T>
      <View style={styles.row}>
        <Sprite name={ingSprite(info.food)} size={24} />
        <T bold style={{ flex: 1, fontSize: 13, color: colors.text }}>{ingName(info.food)} (일반)</T>
        <T bold style={{ fontSize: 13, color: have ? '#4f8a2a' : '#b0452f' }}>가진 것 {have}</T>
      </View>
      {!mon.tamed && (
        <View style={{ alignSelf: 'stretch' }}>
          <YellowButton label={have ? `${ingName(info.food)} 1개 주기` : '먹이가 없어요'} onPress={() => (have ? g.tameMonster(m) && onClose() : onClose())} />
        </View>
      )}
      <T style={styles.note}>길들이면 아침마다 같은 먹이를 간식으로 하나 먹고 일해요. 간식이 없으면 그날은 쉬어요.</T>
    </Modal>
  )
}

const styles = StyleSheet.create({
  bang: { position: 'absolute', top: 4, left: W / 2 - 8, width: 16, height: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffcc40', borderWidth: 2, borderColor: '#4a2a2c' },
  bangText: { fontSize: 12, lineHeight: 14, color: '#4a2a2c' },
  say: { position: 'absolute', bottom: H + 6, left: W / 2 - 75, width: 150, paddingHorizontal: 6, paddingVertical: 4, backgroundColor: '#fff9e9', borderWidth: 2, borderColor: '#4a2a2c', zIndex: 10 },
  sayName: { fontSize: 9, lineHeight: 12, color: '#a0603a' },
  sayText: { fontSize: 11, lineHeight: 15, color: '#4a2a2c' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 6, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff3d6', alignSelf: 'stretch' },
  note: { fontSize: 12, lineHeight: 18, color: '#6b5a3e', textAlign: 'center' },
})
