import { useEffect, useRef } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Image } from 'expo-image'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { loops, snowmanImage } from '../assets'
import { ALL_GRADES, PRODUCE, gradeId, produceName } from '../game/data'
import { MERCHANT_MUL, type GameEvent } from '../game/events'
import { merchantPrice, type FarmGame } from '../game/useFarmGame'
import { PX, colors, snap } from '../theme'
import { Modal } from './Orchard'
import { GradeTag } from './panels/Panels'
import { PixelStrip } from './PixelStrip'
import { GradeSprite } from './Sprite'
import T from './T'
import Trim from './Trim'

const FLY_MS = 9000
const FLY_W = 25 * PX
const FLY_H = 21 * PX

/** 화면을 한 번 가로지르는 황금 나비. 다 지나가면 onGone. */
export function GoldenButterfly({ w, cy, onCatch, onGone }: { w: number; cy: number; onCatch: () => void; onGone: () => void }) {
  const still = useReducedMotion()
  const t = useSharedValue(0)
  useEffect(() => {
    if (!still) t.value = withTiming(1, { duration: FLY_MS, easing: Easing.linear })
  }, [t, still])
  useEffect(() => {
    const timer = setTimeout(onGone, FLY_MS)
    return () => clearTimeout(timer)
    // 나비 한 마리에 시계 하나: onGone 이 새로 만들어져도 다시 재지 않는다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // 누르는 순간 잡히되, 아주 짧게 톡 쳐서 onPressIn 이 생략돼도 잡힌다. 한 마리는 한 번만.
  const caught = useRef(false)
  const grab = () => {
    if (caught.current) return
    caught.current = true
    onCatch()
  }
  const a = useAnimatedStyle(() => {
    const u = still ? 0.5 : t.value
    return { transform: [{ translateX: snap(-FLY_W + u * (w + FLY_W)) }, { translateY: snap(cy - 40 + Math.sin(u * 15) * 46 + Math.sin(u * 47) * 10) }] }
  })
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: FLY_W, height: FLY_H }, a]}>
      <Pressable onPressIn={grab} onPress={grab} hitSlop={14} accessibilityRole="button" accessibilityLabel="황금 나비 잡기">
        <PixelStrip {...loops.goldButterfly} loop />
      </Pressable>
    </Animated.View>
  )
}

/** 앞마당에 하루 머무는 손님: 상인 수레, 눈사람. (cx, cy) 는 밭 한가운데. */
export function EventGuest({ event, cx, cy, onPress, onLongPress }: { event: GameEvent | null; cx: number; cy: number; onPress: () => void; /** 떠돌이 상인: 꾹 누르면 친해지기 창. */ onLongPress?: () => void }) {
  if (event?.kind === 'merchant')
    return (
      <Pressable onPress={onPress} onLongPress={onLongPress} delayLongPress={400} accessibilityRole="button" accessibilityLabel="떠돌이 상인" accessibilityHint="꾹 누르면 친해지기 창" style={({ pressed }) => [{ position: 'absolute', left: cx - 180, top: cy - 84 - 46 * PX }, pressed && styles.pressed]}>
        <PixelStrip {...loops.merchant} loop />
      </Pressable>
    )
  if (event?.kind === 'snowman')
    return (
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="눈사람" style={({ pressed }) => [{ position: 'absolute', left: cx - 178, top: cy - 88 - 34 * PX }, pressed && styles.pressed]}>
        <Image source={snowmanImage} contentFit="fill" style={{ width: 28 * PX, height: 34 * PX }} />
      </Pressable>
    )
  return null
}

function chipText(event: GameEvent | null) {
  switch (event?.kind) {
    case 'crow':
      return `까마귀 ${event.plots.length}마리!`
    case 'meteor':
      return '별이 떨어졌어요'
    case 'merchant':
      return `상인 · ${PRODUCE[event.crop].name} ${MERCHANT_MUL}배`
    case 'snowman':
      return event.given ? null : '눈사람이 왔어요'
    case 'goldfish':
      return '어장에 황금 물고기!'
    case 'wolf':
      return '목장에 늑대!'
    case 'lostSheep':
      return '길 잃은 양'
    default:
      return null
  }
}

/** 달력 옆에 하루 동안 붙어 있는 오늘의 사건. */
export function EventChip({ event }: { event: GameEvent | null }) {
  const text = chipText(event)
  return text ? (
    <Trim lip={4} style={styles.chip}>
      <T bold style={{ fontSize: 11, color: '#5a3478' }}>{text}</T>
    </Trim>
  ) : null
}

/** 상인이 오늘 찾는 것을 등급별로 판다. */
export function MerchantModal({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const { event } = g.extras
  if (event?.kind !== 'merchant') return null
  const { crop } = event
  const have = ALL_GRADES.filter((gr) => g.inventory[crop][gr] > 0)
  return (
    <Modal maxWidth={560} onClose={onClose}>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>떠돌이 상인</T>
      <T style={styles.say}>{`"오늘은 ${PRODUCE[crop].name} 값을 ${MERCHANT_MUL}배로 쳐 드리죠. 해가 지면 떠납니다."`}</T>
      {have.length ? (
        <View style={styles.cards}>
          {have.map((gr) => (
            <View key={gr} style={styles.card}>
              <GradeTag grade={gr} />
              <GradeSprite name={gr === 0 ? crop : gradeId(crop, gr)} grade={gr} style={{ marginVertical: 4 }} />
              <T bold numberOfLines={1} style={{ fontSize: 11 }}>{produceName(crop, gr)}</T>
              <T style={{ fontSize: 10, color: '#9a5a14' }}>
                {merchantPrice(crop, gr)}G · {g.inventory[crop][gr]}개
              </T>
              <View style={{ flexDirection: 'row', gap: 4, marginTop: 4, alignSelf: 'stretch' }}>
                {([1, undefined] as const).map((qty) => (
                  <Pressable key={qty ?? 'all'} onPress={() => g.sellToMerchant(gr, qty)} accessibilityRole="button" accessibilityLabel={`상인에게 ${produceName(crop, gr)} ${qty ? '1개' : '전부'} 팔기`} style={styles.sell}>
                    <T bold style={{ fontSize: 10, color: '#2c1d0e' }}>{qty ? '1개' : '전부'}</T>
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </View>
      ) : (
        <T style={styles.say}>창고에 {PRODUCE[crop].name} 종류가 없어요. 오늘 안에 거두면 팔 수 있어요.</T>
      )}
    </Modal>
  )
}

const styles = StyleSheet.create({
  pressed: { transform: [{ translateY: -PX }] },
  chip: { paddingVertical: 8, paddingHorizontal: 10, backgroundColor: '#f0e2ff' },
  say: { fontSize: 13, lineHeight: 19, color: '#6b5a3e', textAlign: 'center' },
  cards: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  card: { width: 96, alignItems: 'center', borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff3d6', padding: 6 },
  sell: { flex: 1, alignItems: 'center', paddingVertical: 4, borderWidth: 2, borderColor: colors.buttonInk, backgroundColor: colors.button },
})
