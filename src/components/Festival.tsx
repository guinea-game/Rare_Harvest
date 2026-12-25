// 계절 축제: 광장 위 현수막과 축제 창 (품평회 출품 · 수확제 바구니 · 불꽃놀이 · 눈 축제 안내), 밤 불꽃놀이.

import { useEffect } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated'
import { ALL_GRADES, GRADES, gradeId, produceName, type Grade, type ProduceId, type SpriteName } from '../game/data'
import { FESTIVALS, HARVEST_BONUS, HARVEST_MUL, PRIZES, SNOW_TROPHY_GIFTS, placeOf, prizeOf } from '../game/festival'
import { personName } from '../game/people'
import type { FarmGame } from '../game/useFarmGame'
import { snap } from '../theme'
import { Modal } from './Orchard'
import { YellowButton } from './panels/Panels'
import Sprite from './Sprite'
import T from './T'

const spriteOf = (id: ProduceId, grade: Grade) => (grade ? gradeId(id, grade) : id) as SpriteName

/** 광장 하늘에 걸린 축제 현수막: 누르면 축제 창. */
export function FestivalBanner({ g, x, y, onPress }: { g: FarmGame; x: number; y: number; onPress: () => void }) {
  if (!g.festival) return null
  const f = FESTIVALS[g.festival]
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${f.name}, 눌러서 참가`} style={[styles.banner, { left: x - 110, top: y }]}>
      <T bold style={styles.bannerTitle}>{f.name}</T>
      <T style={styles.bannerSub}>눌러서 참가하기</T>
    </Pressable>
  )
}

/** 축제 창: 축제마다 하는 일. */
export function FestivalModal({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  if (!g.festival) return null
  const f = FESTIVALS[g.festival]
  const fest = g.fest
  return (
    <Modal maxWidth={460} onClose={onClose}>
      <T bold style={{ fontSize: 18, color: '#b8362e' }}>{f.name}</T>
      <T style={styles.note}>{f.desc}</T>
      {g.festival === 'flower' && (fest.entry ? (
        <View style={styles.row}>
          <Sprite name={spriteOf(fest.entry.id as ProduceId, fest.entry.grade)} size={28} />
          <T bold style={styles.text}>
            {produceName(fest.entry.id as ProduceId, fest.entry.grade)} 출품 · {fest.entry.place ? `${fest.entry.place}등!` : '참가상'} (+{prizeOf(fest.entry.place).gold}G)
          </T>
        </View>
      ) : (
        <FlowerEntry g={g} />
      ))}
      {g.festival === 'harvest' && (
        <View style={{ alignSelf: 'stretch', gap: 6 }}>
          {(fest.baskets ?? []).map((b, i) => {
            const have = g.needHave(b)
            return (
              <View key={i} style={styles.row}>
                <T style={[styles.text, { width: 76 }]} numberOfLines={1}>{personName(b.from)}</T>
                <T bold style={[styles.text, { flex: 1 }]} numberOfLines={1}>{g.itemName(b)} {b.n}개 (가진 것 {have})</T>
                {b.done ? <T bold style={[styles.text, { color: '#3f7a22' }]}>채움 ✓</T> : (
                  <View style={{ width: 84 }}>
                    <YellowButton label="채우기" onPress={() => g.giveBasket(i)} />
                  </View>
                )}
              </View>
            )
          })}
          {!fest.baskets?.length && <T style={styles.note}>아직 바구니에 담을 수 있는 게 없어요.</T>}
          <T style={styles.note}>바구니 하나마다 값의 {HARVEST_MUL}배를 사례로 받고, 셋 다 채우면 {HARVEST_BONUS.gold}G · 명성 {HARVEST_BONUS.fame}과 트로피를 더 받아요.</T>
        </View>
      )}
      {g.festival === 'fireworks' && (
        <T style={styles.note}>
          {g.wishPrice === 0 ? '오늘 소원 분수 첫 동전은 공짜예요!' : '오늘의 공짜 소원은 썼어요.'} 하루를 마치면 밤하늘에 불꽃이 터져요.
        </T>
      )}
      {g.festival === 'snow' && (
        <T style={styles.note}>
          오늘 선물한 사람 {fest.gifted?.length ?? 0}명{fest.gifted?.length ? ` (${fest.gifted.map(personName).join(', ')})` : ''}. {SNOW_TROPHY_GIFTS}명에게 선물하면 트로피를 받아요. 사람을 꾹 눌러 선물해 보세요.
        </T>
      )}
      <View style={{ alignSelf: 'stretch' }}>
        <YellowButton label="닫기" onPress={onClose} />
      </View>
    </Modal>
  )
}

/** 품평회: 창고에 있는 것 중 좋은 등급부터 골라 낸다. */
function FlowerEntry({ g }: { g: FarmGame }) {
  const items = (Object.keys(g.inventory) as ProduceId[])
    .flatMap((id) => ALL_GRADES.filter((gr) => g.inventory[id]?.[gr] > 0).map((gr) => ({ id, grade: gr })))
    .sort((a, b) => ALL_GRADES.indexOf(b.grade) - ALL_GRADES.indexOf(a.grade))
    .slice(0, 24)
  return (
    <View style={{ alignSelf: 'stretch', gap: 6 }}>
      <T style={styles.note}>
        희귀 이상 1등 ({PRIZES[0].gold}G) · 최상급 2등 ({PRIZES[1].gold}G) · 고급 3등 ({PRIZES[2].gold}G) · 일반은 참가상. 하나만 낼 수 있고, 낸 것은 돌려받지 못해요.
      </T>
      {items.length ? (
        <ScrollView style={{ maxHeight: 200 }} contentContainerStyle={styles.grid}>
          {items.map(({ id, grade }) => (
            <Pressable key={`${id}${grade}`} onPress={() => g.enterFlower(id, grade)} accessibilityRole="button" accessibilityLabel={`${produceName(id, grade)} 출품, ${placeOf(grade) ? `${placeOf(grade)}등` : '참가상'}`} style={[styles.card, { borderColor: GRADES[grade].color }]}>
              <Sprite name={spriteOf(id, grade)} size={28} />
              <T numberOfLines={1} style={{ fontSize: 9, color: GRADES[grade].color }}>{GRADES[grade].label}</T>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <T style={styles.note}>창고에 낼 것이 없어요.</T>
      )}
    </View>
  )
}

/* ---------- 불꽃놀이 ---------- */

const BURSTS = [
  { x: 0.22, y: 0.2, c: '#ff6a8a', d: 0 },
  { x: 0.7, y: 0.16, c: '#ffd84a', d: 300 },
  { x: 0.46, y: 0.28, c: '#7ad0ff', d: 600 },
  { x: 0.84, y: 0.34, c: '#9aff7a', d: 900 },
  { x: 0.12, y: 0.4, c: '#d8a8ff', d: 1200 },
  { x: 0.58, y: 0.12, c: '#ffffff', d: 150 },
  { x: 0.34, y: 0.1, c: '#ffa64a', d: 750 },
]
const SPARKS = 16

function Burst({ x, y, c, d, w, h }: (typeof BURSTS)[number] & { w: number; h: number }) {
  const reduce = useReducedMotion()
  const t = useSharedValue(0)
  useEffect(() => {
    if (reduce) return
    t.value = withDelay(d, withRepeat(withTiming(1, { duration: 1500, easing: Easing.out(Easing.quad) }), -1, false))
    return () => cancelAnimation(t)
  }, [reduce, t, d])
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x * w, top: y * h }}>
      {Array.from({ length: SPARKS }, (_, i) => (
        <Spark key={i} t={t} a={(i / SPARKS) * Math.PI * 2} c={c} />
      ))}
    </View>
  )
}

function Spark({ t, a, c }: { t: ReturnType<typeof useSharedValue<number>>; a: number; c: string }) {
  const s = useAnimatedStyle(() => {
    const r = t.value * 90
    return {
      opacity: t.value < 0.05 ? 0 : 1 - t.value,
      transform: [{ translateX: snap(Math.cos(a) * r) }, { translateY: snap(Math.sin(a) * r + t.value * t.value * 30) }],
    }
  })
  return <Animated.View style={[{ position: 'absolute', width: 7, height: 7, backgroundColor: c }, s]} />
}

/** 여름 불꽃놀이 밤: 밤 전환 화면 위에 불꽃이 터진다. */
export function Fireworks({ w, h }: { w: number; h: number }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {BURSTS.map((b, i) => (
        <Burst key={i} {...b} w={w} h={h} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  banner: { position: 'absolute', width: 220, alignItems: 'center', paddingVertical: 4, backgroundColor: '#c8463a', borderWidth: 3, borderColor: '#5a1e1a', zIndex: 1000 },
  bannerTitle: { fontSize: 15, color: '#ffe68a', textShadowColor: '#5a1e1a', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 0 },
  bannerSub: { fontSize: 10, color: '#fff2d8' },
  note: { fontSize: 12, lineHeight: 17, color: '#6b5a3e' },
  text: { fontSize: 13, color: '#5a4024' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'stretch', paddingHorizontal: 8, paddingVertical: 6, backgroundColor: '#fff3d6', borderWidth: 2, borderColor: '#d6c39a' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  card: { width: 52, alignItems: 'center', paddingVertical: 4, backgroundColor: '#fffaf0', borderWidth: 2 },
})
