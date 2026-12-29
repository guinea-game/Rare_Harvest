// 시장섬: 가게 세 칸 (진열대 · 값 · 일꾼), 금고, 오늘의 유행, 단골 손님, 일꾼 게시판.

import { Breeze } from './Breeze'
import { Crowd } from './IsleFolk'
import { Above, WorldHost } from './Above'
import { Bubble, useTalk } from './Talk'
import { personName } from '../game/people'
import type { PersonId } from '../game/friends'
import { Image } from 'expo-image'
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { folk, honorArt, type Scene } from '../assets'
import { IsleFront, useNpc } from './IsleLook'
import { TASTE_NAME, freshLeft, recipeOf, type RecipeId } from '../game/companions'
import { MARKET_LEVEL, MARKET_PRICE, PRICES, SHELF_MAX, SKILL_NAME, WORKERS, WORK_DAYS, cashMax, shelfPrice, workerOf } from '../game/market'
import type { FarmGame } from '../game/useFarmGame'
import { PX, colors } from '../theme'
import { SkyLife } from './Ambience'
import Backdrop, { backdropFrame } from './Backdrop'
import { Walker } from './Farmyard'
import { Modal, type Bridge } from './Orchard'
import { YellowButton } from './panels/Panels'
import { ROUTES } from './routes'
import Sprite from './Sprite'
import T from './T'

export const MARKET_BRIDGE: Bridge = { sprite: 'rc_potato_pie', name: '시장섬', note: '동료 마을에서 만든 요리 · 포션을 가게에서 팔아요. 일꾼을 고용하고, 진열대를 채우고, 금고를 걷어야 굴러가요.', need: MARKET_LEVEL, price: MARKET_PRICE }

const at = (cx: number, cy: number, x: number, y: number) => ({ left: cx + (x - 240) * PX, top: cy + (y - 135) * PX })
const STALL_X = [168, 240, 312]
const FOLK_W = 16 * PX
const FOLK_H = 24 * PX

/** 서 있는 사람 하나 (광장 사람 그림의 첫 칸, 쉬는 중이면 앉은 듯 흐리게). */
function Person({ id, x, y, dim }: { id: keyof typeof folk; x: number; y: number; dim?: boolean }) {
  const npc = useNpc()
  return (
    <View style={{ position: 'absolute', left: x - FOLK_W / 2, top: y - FOLK_H, width: FOLK_W, height: FOLK_H, overflow: 'hidden', opacity: dim ? 0.55 : 1 }} pointerEvents="none">
      <Image source={npc(`folk_${id}`, folk[id])} contentFit="fill" style={{ width: FOLK_W * 6, height: FOLK_H, transform: [{ translateX: -4 * FOLK_W }] }} />
    </View>
  )
}

/** 가게 일꾼: 누르면 한마디, 꾹 누르면 친해지기 창. */
function Worker({ g, id, x, y, dim, onFriend }: { g: FarmGame; id: PersonId; x: number; y: number; dim?: boolean; onFriend: (id: PersonId, line: string) => void }) {
  const { say, speak } = useTalk(g, id)
  return (
    <Pressable onPress={speak} onLongPress={() => onFriend(id, say?.text ?? speak())} delayLongPress={400} hitSlop={8} accessibilityRole="button" accessibilityLabel={`${personName(id)}에게 말 걸기`} style={{ position: 'absolute', left: x - FOLK_W / 2, top: y - FOLK_H, width: FOLK_W, height: FOLK_H }}>
      <Person id={workerOf(id).folk} x={FOLK_W / 2} y={FOLK_H} dim={dim} />
      <Above style={{ left: x - FOLK_W / 2, top: y - FOLK_H, width: FOLK_W, height: FOLK_H }}>{say && <Bubble id={id} text={say.text} n={say.n} />}</Above>
    </Pressable>
  )
}

export type MarketOpen = { kind: 'shelf'; slot: number } | { kind: 'hire' } | { kind: 'regular' }

export function Market({ g, scene, cx, cy, disabled, onOpen, gilded, onFriend }: { g: FarmGame; scene: Scene; cx: number; cy: number; disabled: boolean; onOpen: (o: MarketOpen) => void; onFriend: (id: PersonId, line: string) => void; /** 후작부터 가게 차양이 금색 줄무늬로. */ gilded?: boolean }) {
  const frame = backdropFrame(cx, cy)
  const m = g.extras.market
  const cap = cashMax(m.hires)
  const sign = at(cx, cy, 240, 60)
  const box = at(cx, cy, 240, 186)
  const door = at(cx, cy, 240, 100)
  const bench = at(cx, cy, 340, 190)
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={disabled ? 'none' : 'box-none'}>
      <Backdrop island="market" scene={scene} cx={cx} cy={cy} />
      <View style={frame} pointerEvents="none">
        <SkyLife rain={g.rain} />
        <IsleFront island="market" />
        <Breeze island="market" scene={scene} rain={g.rain} />
      </View>
      {gilded && STALL_X.map((x) => <Image key={x} source={honorArt.awning} contentFit="fill" pointerEvents="none" style={{ position: 'absolute', ...at(cx, cy, x - 30, 98), width: 60 * PX, height: 10 * PX }} />)}
      <View style={[styles.center, { left: sign.left - 100, top: sign.top - 2 }]} pointerEvents="none">
        <View style={[styles.tag, { backgroundColor: '#a8303c' }]}>
          <T bold style={styles.tagText}>오늘의 유행: {TASTE_NAME[m.trend]} 맛 (2배로 팔려요)</T>
        </View>
      </View>
      <Pressable onPress={() => onOpen({ kind: 'hire' })} accessibilityRole="button" accessibilityLabel="일꾼 게시판" style={[styles.center, { left: door.left - 100, top: door.top - 34 }]}>
        <View style={styles.tag}>
          <T bold style={styles.tagText}>일꾼 게시판 ({m.hires.length}/3)</T>
        </View>
      </Pressable>
      {STALL_X.map((x, slot) => {
        const s = m.shelves[slot]
        const h = m.hires.find((q) => q.slot === slot)
        const p = at(cx, cy, x, 150)
        return (
          <View key={slot} style={StyleSheet.absoluteFill} pointerEvents="box-none">
            {h && <Worker g={g} id={h.id as PersonId} x={at(cx, cy, x - 36, 152).left} y={at(cx, cy, x - 36, 152).top} dim={h.resting} onFriend={onFriend} />}
            <Pressable onPress={() => onOpen({ kind: 'shelf', slot })} accessibilityRole="button" accessibilityLabel={`가게 ${slot + 1}`} style={({ pressed }) => [{ position: 'absolute', left: p.left - 30 * PX, top: p.top - 54 * PX, width: 60 * PX, height: 56 * PX }, pressed && { transform: [{ translateY: 2 }] }]}>
              {s && s.n > 0 && (
                <View style={{ position: 'absolute', left: 30 * PX - 14, top: 34 * PX }} pointerEvents="none">
                  <Sprite name={`rc_${s.recipe}`} size={28} />
                </View>
              )}
              <View style={styles.under} pointerEvents="none">
                <View style={[styles.tag, !h && { backgroundColor: 'rgba(120,96,70,0.9)' }, s && s.n === 0 && { backgroundColor: '#b0452f' }]}>
                  <T bold numberOfLines={1} style={styles.tagText}>{!h ? '일꾼 없음' : h.resting ? '일꾼 휴식' : !s || !s.n ? '진열대 비었음' : `${s.n}/${SHELF_MAX} · ${shelfPrice(s, m.prices[slot])}G`}</T>
                </View>
              </View>
            </Pressable>
          </View>
        )
      })}
      <Pressable onPress={g.collectCash} accessibilityRole="button" accessibilityLabel={`금고 ${m.cash}G`} style={[styles.center, { left: box.left - 100, top: box.top + 2 }]}>
        <View style={[styles.tag, m.cash >= cap && { backgroundColor: '#b0452f' }, m.cash > 0 && m.cash < cap && { backgroundColor: '#3f7a22' }]}>
          <T bold style={styles.tagText}>금고 {m.cash}/{cap}G{m.cash >= cap ? ' · 가득! 걷어 주세요' : m.cash ? ' · 눌러서 걷기' : ''}</T>
        </View>
      </Pressable>
      <Walker cx={cx} cy={cy} route={ROUTES.market} skin={g.extras.skin} />
      <WorldHost />
      <Crowd island="market" g={g} cx={cx} cy={cy} onFriend={onFriend} />
      {m.regular && (
        <Pressable onPress={() => onOpen({ kind: 'regular' })} accessibilityRole="button" accessibilityLabel="단골 손님 주문" style={{ zIndex: 1000, position: 'absolute', left: bench.left - FOLK_W / 2, top: bench.top - FOLK_H, width: FOLK_W, height: FOLK_H }}>
          <Person id="mage" x={FOLK_W / 2} y={FOLK_H} />
          <View style={styles.bang} pointerEvents="none">
            <T bold style={styles.bangText}>!</T>
          </View>
        </Pressable>
      )}
    </View>
  )
}

/** 가게 한 칸: 진열할 것 고르기, 값 정하기. */
export function ShelfModal({ g, slot, onClose }: { g: FarmGame; slot: number; onClose: () => void }) {
  const m = g.extras.market
  const v = g.extras.village
  const s = m.shelves[slot]
  const h = m.hires.find((q) => q.slot === slot)
  const stock = [
    ...v.dishes.map((d) => ({ kind: 'dish' as const, recipe: d.recipe, star: d.star, n: d.n, left: freshLeft(d, g.day) })),
    ...v.potions.map((d) => ({ kind: 'potion' as const, recipe: d.recipe, star: d.star, n: d.n, left: undefined })),
  ]
  return (
    <Modal maxWidth={520} onClose={onClose}>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>가게 {slot + 1}</T>
      <T style={styles.note}>{h ? `${workerOf(h.id).name} (${SKILL_NAME[workerOf(h.id).skill]})${h.resting ? ' · 오늘은 쉬는 날' : ` · ${WORK_DAYS - h.streak}일 더 일하고 하루 쉬어요`}` : '일꾼이 없어 팔리지 않아요. 일꾼 게시판에서 고용하세요.'}</T>
      {s && s.n > 0 && (
        <View style={styles.row}>
          <Sprite name={`rc_${s.recipe}`} size={32} />
          <T bold style={{ flex: 1, fontSize: 13, color: colors.text }}>{recipeOf(s.recipe).name} {'★'.repeat(s.star)} · {s.n}/{SHELF_MAX}</T>
        </View>
      )}
      <T bold style={{ fontSize: 13, color: '#5a4024' }}>값</T>
      <View style={{ flexDirection: 'row', gap: 4, alignSelf: 'stretch' }}>
        {PRICES.map((p, i) => (
          <Pressable key={p.label} onPress={() => g.setShelfPrice(slot, i)} style={[styles.chip, m.prices[slot] === i && styles.chipOn]} accessibilityRole="button" accessibilityLabel={p.label}>
            <T bold style={{ fontSize: 11, color: m.prices[slot] === i ? '#fff' : '#8a7458' }}>{p.label}</T>
            <T style={{ fontSize: 10, color: m.prices[slot] === i ? '#fff' : '#8a7458' }}>×{p.mul}</T>
          </Pressable>
        ))}
      </View>
      <T bold style={{ fontSize: 13, color: '#5a4024' }}>진열하기 (창고의 요리 · 포션)</T>
      {stock.length ? (
        <View style={{ alignSelf: 'stretch', gap: 4 }}>
          {stock.map((x, i) => (
            <View key={i} style={styles.row}>
              <Sprite name={`rc_${x.recipe as RecipeId}`} size={28} />
              <T style={{ flex: 1, fontSize: 12, color: colors.text }}>
                {recipeOf(x.recipe).name} {'★'.repeat(x.star)} × {x.n}
                {x.left !== undefined ? ` · ${x.left}일 남음` : ''}
              </T>
              <View style={{ width: 84 }}>
                <YellowButton label="올리기" onPress={() => g.stockShelf(slot, x.kind, x.recipe, x.star)} />
              </View>
            </View>
          ))}
        </View>
      ) : (
        <T style={styles.note}>팔 요리 · 포션이 없어요. 동료 마을에서 만들어 오세요.</T>
      )}
      <T style={styles.note}>칸마다 {SHELF_MAX}개까지. 비싸게 두면 천천히 팔리고, 오늘의 유행 맛이면 2배로 팔려요. 장사는 밤사이에, 돈은 금고에 쌓여요.</T>
    </Modal>
  )
}

/** 일꾼 게시판: 고용 · 맡길 칸 · 내보내기. */
export function HireModal({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const m = g.extras.market
  const [slot, setSlot] = useState(0)
  return (
    <Modal maxWidth={560} onClose={onClose}>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>일꾼 게시판</T>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {[0, 1, 2].map((i) => (
          <Pressable key={i} onPress={() => setSlot(i)} style={[styles.chip, slot === i && styles.chipOn]} accessibilityRole="button" accessibilityLabel={`가게 ${i + 1}에 맡기기`}>
            <T bold style={{ fontSize: 11, color: slot === i ? '#fff' : '#8a7458' }}>가게 {i + 1}</T>
          </Pressable>
        ))}
      </View>
      <View style={{ alignSelf: 'stretch', gap: 4 }}>
        {WORKERS.map((w) => {
          const h = m.hires.find((q) => q.id === w.id)
          return (
            <View key={w.id} style={styles.row}>
              <View style={{ width: FOLK_W, height: FOLK_H }}>
                <Person id={w.folk} x={FOLK_W / 2} y={FOLK_H} />
              </View>
              <View style={{ flex: 1 }}>
                <T bold style={{ fontSize: 13, color: colors.text }}>{w.name} · {SKILL_NAME[w.skill]} · 일당 {w.wage}G</T>
                <T style={styles.line}>{w.note}</T>
                {h && <T style={[styles.line, { color: '#3f7a22' }]}>가게 {h.slot + 1}에서 일하는 중{h.unpaid ? ` · 일당 ${h.unpaid}일 밀림!` : ''}</T>}
              </View>
              <View style={{ width: 96, gap: 4 }}>
                <YellowButton label={h ? (h.slot === slot ? '맡는 중' : `가게 ${slot + 1}로`) : `가게 ${slot + 1}에 고용`} onPress={() => g.hireWorker(w.id, slot)} />
                {h && <YellowButton label="내보내기" onPress={() => g.fireWorker(w.id)} />}
              </View>
            </View>
          )
        })}
      </View>
      <T style={styles.note}>일당은 아침마다 골드에서 나가요. 모자라면 밀리고, 이틀 밀리면 그만둬요. {WORK_DAYS}일 일하면 하루 쉬어요.</T>
    </Modal>
  )
}

/** 단골 손님의 주문. */
export function RegularModal({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const r = g.extras.market.regular
  if (!r) return null
  const have = g.needHave({ kind: 'dish', id: r.recipe, n: r.n })
  const ok = have >= r.n
  return (
    <Modal maxWidth={360} onClose={onClose}>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>단골 손님의 주문</T>
      <T style={{ fontSize: 13, lineHeight: 19, color: '#6b5a3e', textAlign: 'center' }}>“{recipeOf(r.recipe).name} {r.n}개만 부탁해요. 넉넉히 드릴게요!”</T>
      <View style={styles.row}>
        <Sprite name={`rc_${r.recipe}`} size={28} />
        <T bold style={{ flex: 1, fontSize: 13, color: colors.text }}>{recipeOf(r.recipe).name}</T>
        <T bold style={{ fontSize: 13, color: ok ? '#4f8a2a' : '#b0452f' }}>{Math.min(have, r.n)} / {r.n}</T>
      </View>
      <T bold style={{ fontSize: 13, color: '#5a4024' }}>사례: {r.gold}G · 명성 +5 · {r.daysLeft}일 남음</T>
      <View style={{ alignSelf: 'stretch' }}>
        <YellowButton label={ok ? '건네주기' : '만들어 올게요'} onPress={() => (ok ? g.serveRegular() && onClose() : onClose())} />
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  center: { position: 'absolute', width: 200, alignItems: 'center' },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 4, paddingVertical: 1, backgroundColor: 'rgba(58,32,34,0.85)' },
  tagText: { fontSize: 10, color: '#ffffff' },
  under: { position: 'absolute', top: 56 * PX + 2, left: -20, right: -20, alignItems: 'center' },
  bang: { position: 'absolute', top: -20, left: FOLK_W / 2 - 8, width: 16, height: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffcc40', borderWidth: 2, borderColor: '#4a2a2c' },
  bangText: { fontSize: 12, lineHeight: 14, color: '#4a2a2c' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 6, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff3d6', alignSelf: 'stretch' },
  chip: { flex: 1, alignItems: 'center', paddingHorizontal: 6, paddingVertical: 3, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fffaf0' },
  chipOn: { backgroundColor: '#c8902a', borderColor: '#a06a1a' },
  line: { fontSize: 11, color: colors.muted },
  note: { fontSize: 12, lineHeight: 18, color: '#6b5a3e', textAlign: 'center' },
})
