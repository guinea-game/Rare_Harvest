// 섬의 몬스터: 길들이기 전엔 가끔 나와서 기다리고 (누르면 먹이 주기), 길들인 뒤엔 섬을 걸어 다니며 일한다.

import { Image } from 'expo-image'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated'
import { monsterWalks, type Island } from '../assets'
import { ingName, isOre } from '../game/companions'
import { JOBS, MAX_LEVEL, countsWork, dailySnack, perSnack, workDone, MONSTERS, MONSTER_LEVEL, TAME_HEARTS, UPGRADES, isOn, levelOf, monsterOn, needsSnack, type MonsterId } from '../game/monsters'
import type { OreId } from '../game/mine'
import type { FarmGame } from '../game/useFarmGame'
import { PX, colors, snap } from '../theme'
import { Walker } from './Farmyard'
import { Modal } from './Orchard'
import { YellowButton } from './panels/Panels'
import { ROUTES, startAt } from './routes'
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
  if (!mon.tamed) return mon.wild && g.level >= MONSTER_LEVEL[m] ? <Wild m={m} cx={cx} cy={cy} onPress={() => onOpen(m)} /> : null
  const route = ROUTES[island]
  const start = Math.min(2, route.nodes.length - 1)
  const r = startAt(route, start)
  const off = !isOn(mon)
  const hungry = dailySnack(m) ? needsSnack(mon, g.day + 1) && foodHave(g, m) < 1 : countsWork(m) ? workDone(m, mon) >= perSnack(m, mon) && foodHave(g, m) < 1 : foodHave(g, m) < 1
  return (
    <Walker
      cx={cx}
      cy={cy}
      route={r}
      sheet={monsterWalks[m]}
      tall={24}
      label={MONSTERS[m].name}
      onPress={() => {
        // 수달 도깨비: 누르면 다 찬 통발을 한 번에 걷는다.
        if (m === 'otter' && !off && g.otterCollect() > 0) return setSay((s) => ({ text: '통발 걷어 왔어요! 퐁당!', n: (s?.n ?? 0) + 1 }))
        // 돌멩이 골렘: 누르면 돌덩이를 한 번에 깬다 (한 번에 구리 하나).
        if (m === 'golem' && !off && g.golemBreak() > 0) return setSay((s) => ({ text: '우... 바위... 깼다!', n: (s?.n ?? 0) + 1 }))
        // 구름 양: 누르면 동물들이 내놓은 산물을 한 번에 걷는다.
        if (m === 'fluff' && !off && g.fluffCollect() > 0) return setSay((s) => ({ text: '산물 다 모아 왔어요~ 폭신폭신!', n: (s?.n ?? 0) + 1 }))
        const lines = MONSTERS[m].lines
        setSay((s) => ({ text: off ? '쉬는 중이에요. 쿨쿨...' : hungry ? (dailySnack(m) ? `내일 간식(${ingName(MONSTERS[m].food)})이 없어요... 없으면 쉬어야 해요.` : (m === 'acorn' ? '배고파요... 사과가 있어야 가지치기를 더 할 수 있어요.' : m === 'otter' ? '배고파요... 붕어가 있어야 통발을 더 걷을 수 있어요.' : m === 'golem' ? '우... 구리... 없다... 못 깬다.' : '배고파요... 양털이 있어야 산물을 더 걷을 수 있어요.')) : lines[((s?.n ?? 0) + 1) % lines.length], n: (s?.n ?? 0) + 1 }))
      }}
      onLongPress={() => onOpen(m)}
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
  const lv = levelOf(mon)
  const on = isOn(mon)
  const up = lv < MAX_LEVEL ? UPGRADES[lv - 1] : null
  return (
    <Modal maxWidth={380} onClose={onClose}>
      <View style={{ width: W * 2, height: H * 2, overflow: 'hidden' }}>
        <Image source={monsterWalks[m]} contentFit="fill" style={{ width: W * 12, height: H * 2, transform: [{ translateX: -8 * W }] }} />
      </View>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>{info.name}{mon.tamed ? ` Lv.${lv}` : ''}</T>
      <T style={styles.note}>{mon.tamed ? `아침마다 ${JOBS[m][lv - 1]}` : `${ingName(info.food)}을(를) 좋아하는 것 같아요. ${TAME_HEARTS}번 주면 친구가 되어 ${info.job}`}</T>
      {!mon.tamed && (
        <T style={{ fontSize: 14, color: '#d04870' }}>
          {'♥'.repeat(mon.hearts)}
          <T style={{ color: '#d8c4b0' }}>{'♥'.repeat(Math.max(0, TAME_HEARTS - mon.hearts))}</T>
        </T>
      )}
      {mon.tamed && (
        <View style={styles.row}>
          <T bold style={{ flex: 1, fontSize: 13, color: colors.text }}>일하기</T>
          <T style={{ fontSize: 11, color: colors.muted }}>{on ? '아침마다 일하고 간식을 먹어요' : '쉬는 중 · 간식 안 먹어요'}</T>
          <Pressable onPress={() => g.toggleMonster(m)} accessibilityRole="switch" accessibilityState={{ checked: on }} accessibilityLabel={`${info.name} 일하기`} style={[styles.toggle, on && styles.toggleOn]}>
            <T bold style={{ fontSize: 13, color: on ? '#ffffff' : '#7a6446' }}>{on ? '켜짐' : '꺼짐'}</T>
          </Pressable>
        </View>
      )}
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
      {mon.tamed && up && (
        <View style={[styles.up, { alignSelf: 'stretch' }]}>
          <T bold style={{ fontSize: 13, color: '#5a4024' }}>Lv.{lv + 1}로 올리기</T>
          <T style={styles.note}>{JOBS[m][lv]}{lv + 1 === MAX_LEVEL && dailySnack(m) ? ' 간식은 이틀에 한 번만 먹어요.' : ''}</T>
          <T bold style={{ fontSize: 12, color: g.gold >= up.gold && have >= up.food ? '#4f8a2a' : '#b0452f' }}>
            {up.gold}G (보유 {g.gold}G) · {ingName(info.food)} {up.food}개 (가진 것 {have})
          </T>
          <YellowButton label="레벨 올리기" onPress={() => g.upgradeMonster(m)} />
        </View>
      )}
      {mon.tamed && !up && <T bold style={{ fontSize: 12, color: '#c8902a' }}>최고 레벨!{dailySnack(m) ? ' 간식은 이틀에 한 번만 먹어요.' : ''}</T>}
      {mon.tamed && countsWork(m) && <T style={styles.note}>다음 {ingName(info.food)}까지 {Math.max(0, perSnack(m, mon) - workDone(m, mon))}{m === 'acorn' ? '그루' : m === 'otter' ? '마리' : '개'} 남았어요.</T>}
      {!mon.tamed && <T style={styles.note}>{dailySnack(m) ? '길들이면 아침마다 같은 먹이를 간식으로 하나 먹고 일해요. 간식이 없으면 그날은 쉬어요.' : (m === 'acorn' ? '길들이면 밤마다 가지치기를 대신 해 줘요. 6그루를 칠 때마다 사과를 하나 먹고 (레벨이 오르면 9 · 12그루), 사과가 없으면 멈춰요.' : m === 'golem' ? '길들이면 누를 때마다 바위를 한 번에 2개 깨 줘요 (레벨이 오르면 4 · 6개). 한 번 깰 때마다 구리 광석을 하나 먹어요.' : m === 'otter' ? '길들이면 누를 때마다 다 찬 통발을 한 번에 걷어 줘요. 6마리를 걷을 때마다 붕어를 하나 먹고 (레벨이 오르면 12 · 18마리), 붕어가 없으면 멈춰요.' : '길들이면 누를 때마다 동물들이 내놓은 산물을 한 번에 걷어 줘요. 6개를 걷을 때마다 양털을 하나 먹고 (레벨이 오르면 12 · 18개), 양털이 없으면 멈춰요.')}</T>}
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
  toggle: { minWidth: 56, paddingHorizontal: 10, paddingVertical: 5, alignItems: 'center', borderWidth: 2, borderColor: '#b89a6a', backgroundColor: '#efe2c4' },
  toggleOn: { backgroundColor: '#5ab84a', borderColor: '#3c8a30' },
  up: { gap: 4, padding: 8, borderWidth: 2, borderColor: '#e0c070', backgroundColor: '#fff6d8', alignItems: 'center' },
  note: { fontSize: 12, lineHeight: 18, color: '#6b5a3e', textAlign: 'center' },
})
