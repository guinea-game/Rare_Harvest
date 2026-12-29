// 별장섬: 잔디밭 칸에 가구를 마음대로 놓아 꾸민다.
// 꾸미기를 켜면 쓸 수 있는 칸이 보이고, 아래 보관함에서 가구를 골라 칸을 누르면 놓인다. 놓인 가구를 누르면 옮기기 · 뒤집기 · 넣기.
// 가구는 발 (밑동) y 로 사람과 앞뒤가 정해진다. 아늑함이 오를수록 혜택이 붙고, 손님이 놀러 와 빈 칸에 서 있다 (누르면 선물).

import { Image } from 'expo-image'
import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated'
import { folk, type FolkId, type Scene } from '../assets'
import type { FarmGame } from '../game/useFarmGame'
import { COMFORT_TIERS, FURN, FURN_CATS, FURN_IDS, GRID, VILLA_LEVEL, VILLA_PRICE, canPlace, cellOk, comfortOf, comfortTier, furnSprite, nextTier, placedAt, type FurnCat, type FurnId } from '../game/villa'
import { personName } from '../game/people'
import { PX, snap } from '../theme'
import { Above, WorldHost } from './Above'
import { SkyLife } from './Ambience'
import Backdrop, { backdropFrame } from './Backdrop'
import { Breeze } from './Breeze'
import { Walker } from './Farmyard'
import { IsleFront, useNpc } from './IsleLook'
import { Modal, type Bridge } from './Orchard'
import { BuyButton, Card } from './panels/ShopPanel'
import { ROUTES } from './routes'
import Sprite from './Sprite'
import T from './T'
import { useLoop } from './useLoop'

export const VILLA_BRIDGE: Bridge = { sprite: 'furn_cabin', name: '별장섬', note: '잔디밭에 가구를 마음대로 놓아 꾸며요. 아늑할수록 판매가 · 아침 기력 혜택이 붙고 손님이 놀러 와요.', need: VILLA_LEVEL, price: VILLA_PRICE }

const T24 = GRID.tile * PX

export function Villa({ g, scene, cx, cy, disabled }: { g: FarmGame; scene: Scene; cx: number; cy: number; disabled: boolean }) {
  const v = g.extras.villa
  const [edit, setEdit] = useState(false)
  const [shop, setShop] = useState(false)
  /** 보관함에서 고른 가구 (칸을 누르면 놓인다). */
  const [pick, setPick] = useState<FurnId | null>(null)
  /** 고른 놓인 가구 · 옮기는 중인지. */
  const [sel, setSel] = useState<number | null>(null)
  const [moving, setMoving] = useState(false)
  const frame = backdropFrame(cx, cy)
  const cellX = (c: number) => cx + (GRID.x0 + c * GRID.tile - 240) * PX
  const cellY = (r: number) => cy + (GRID.y0 + r * GRID.tile - 135) * PX
  const comfort = comfortOf(v.placed)
  const tier = comfortTier(comfort)
  const next = nextTier(comfort)
  const stock = FURN_IDS.filter((id) => g.furnLeft(id) > 0)
  const selected = v.placed.find((p) => p.id === sel) ?? null

  const tap = (c: number, r: number) => {
    if (selected && moving) {
      if (g.moveFurn(selected.id, c, r)) {
        setMoving(false)
        setSel(null)
      } else g.flash('거기엔 놓을 수 없어요.')
      return
    }
    if (pick) {
      if (!g.placeFurn(pick, c, r)) return g.flash('거기엔 놓을 수 없어요.')
      if (g.furnLeft(pick) <= 1) setPick(null)
      return
    }
    const p = placedAt(v.placed, c, r)
    setSel(p ? p.id : null)
    setMoving(false)
  }
  const done = () => {
    setEdit(false)
    setPick(null)
    setSel(null)
    setMoving(false)
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={disabled ? 'none' : 'box-none'}>
      <Backdrop island="villa" scene={scene} cx={cx} cy={cy} />
      <View style={frame} pointerEvents="none">
        <SkyLife rain={g.rain} />
        <IsleFront island="villa" />
        <Breeze island="villa" scene={scene} rain={g.rain} />
      </View>
      {/* 가구: 차지한 칸의 왼쪽 아래에 그림 아래쪽을 맞춘다. zIndex = 밑동 y. */}
      {v.placed.map((p) => {
        const f = FURN[p.furn]
        const size = (f.w === 2 || f.h === 2 ? 48 : 24) * PX
        const bottom = GRID.y0 + (p.r + f.h) * GRID.tile
        return (
          <View key={p.id} pointerEvents="none" style={{ position: 'absolute', left: cellX(p.c), top: cy + (bottom - 135) * PX - size, width: size, height: size, zIndex: bottom, transform: [{ scaleX: p.flip ? -1 : 1 }] }}>
            <Sprite name={furnSprite(p.furn)} size={size} />
            {edit && sel === p.id && <View style={[StyleSheet.absoluteFill, styles.picked]} />}
          </View>
        )
      })}
      <Walker cx={cx} cy={cy} route={ROUTES.villa} skin={g.extras.skin} />
      {v.guest && v.guest.day === g.day && !edit && <Guest g={g} who={v.guest.who as FolkId} x={cellX(v.guest.c) + T24 / 2} y={cellY(v.guest.r) + T24} z={GRID.y0 + (v.guest.r + 1) * GRID.tile} />}
      <WorldHost />

      {/* 꾸미기: 쓸 수 있는 칸 (누르면 놓기 · 고르기 · 옮기기). */}
      {edit &&
        Array.from({ length: GRID.rows }, (_, r) =>
          Array.from({ length: GRID.cols }, (_, c) => {
            if (!cellOk(c, r)) return null
            const goal = pick ?? (selected && moving ? selected.furn : null)
            const ok = goal ? canPlace(v.placed, goal, c, r, moving ? selected?.id : undefined) : true
            return (
              <Pressable key={`${c}-${r}`} onPress={() => tap(c, r)} accessibilityRole="button" accessibilityLabel={`칸 ${c + 1}, ${r + 1}`} style={[styles.cell, { left: cellX(c), top: cellY(r), width: T24, height: T24 }, goal && !ok && styles.cellNo]} />
            )
          }),
        )}

      {/* 아늑함 · 혜택 */}
      <View pointerEvents="none" style={[styles.panel, { left: cx + (112 - 240) * PX, top: cy + (30 - 135) * PX }]}>
        <T bold style={{ fontSize: 13, color: '#ffe27a' }}>아늑함 {comfort}</T>
        <T style={{ fontSize: 11, color: '#ffffff' }}>{tier.label}</T>
        {next && <T style={{ fontSize: 10, color: '#d8c8b8' }}>{next.at}점: {next.label}</T>}
      </View>
      <View style={[styles.buttons, { left: cx + (300 - 240) * PX, top: cy + (30 - 135) * PX }]}>
        <Pressable onPress={() => (edit ? done() : setEdit(true))} accessibilityRole="button" style={[styles.btn, edit && styles.btnOn]}>
          <T bold style={styles.btnText}>{edit ? '꾸미기 끝' : '꾸미기'}</T>
        </Pressable>
        <Pressable onPress={() => setShop(true)} accessibilityRole="button" style={styles.btn}>
          <T bold style={styles.btnText}>가구 상점</T>
        </Pressable>
      </View>

      {/* 꾸미기: 보관함 (가진 것 중 아직 안 놓은 가구) */}
      {edit && !selected && (
        <View style={[styles.tray, { left: cx - 210, top: cy + (206 - 135) * PX, width: 420 }]}>
          {stock.length ? (
            <ScrollView horizontal contentContainerStyle={{ gap: 6, paddingHorizontal: 4 }}>
              {stock.map((id) => (
                <Pressable key={id} onPress={() => setPick(pick === id ? null : id)} accessibilityRole="button" accessibilityLabel={`${FURN[id].name} 고르기`} style={[styles.slot, pick === id && styles.slotOn]}>
                  <Sprite name={furnSprite(id)} size={36} />
                  <T bold style={{ fontSize: 10, color: '#ffffff' }}>{g.furnLeft(id)}</T>
                </Pressable>
              ))}
            </ScrollView>
          ) : (
            <T style={{ fontSize: 12, color: '#ffffff', textAlign: 'center' }}>보관함이 비었어요. 가구 상점에서 사 오세요.</T>
          )}
          {pick && <T style={{ fontSize: 11, color: '#ffe27a', textAlign: 'center' }}>{FURN[pick].name}: 놓을 칸을 누르세요 (빨간 칸은 못 놓아요)</T>}
        </View>
      )}
      {/* 꾸미기: 고른 가구로 할 일 */}
      {edit && selected && (
        <View style={[styles.tray, styles.actions, { left: cx - 210, top: cy + (206 - 135) * PX, width: 420 }]}>
          <T bold style={{ fontSize: 12, color: '#ffe27a' }}>{FURN[selected.furn].name}</T>
          {moving ? (
            <T style={{ fontSize: 11, color: '#ffffff' }}>옮길 칸을 누르세요</T>
          ) : (
            <>
              <Act label="옮기기" onPress={() => setMoving(true)} />
              <Act label="뒤집기" onPress={() => g.flipFurn(selected.id)} />
              <Act
                label="넣기"
                onPress={() => {
                  g.stowFurn(selected.id)
                  setSel(null)
                }}
              />
            </>
          )}
          <Act
            label="닫기"
            onPress={() => {
              setSel(null)
              setMoving(false)
            }}
          />
        </View>
      )}
      {shop && <FurnShop g={g} onClose={() => setShop(false)} />}
    </View>
  )
}

function Act({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.act}>
      <T bold style={{ fontSize: 11, color: '#2c1d0e' }}>{label}</T>
    </Pressable>
  )
}

/** 손님: 빈 칸에 서서 꼼지락 (그림 4 · 5칸을 번갈아), 머리 위 느낌표. 누르면 선물을 두고 떠난다. */
function Guest({ g, who, x, y, z }: { g: FarmGame; who: FolkId; x: number; y: number; z: number }) {
  const npc = useNpc()
  const t = useLoop(1400, !useReducedMotion())
  const step = useAnimatedStyle(() => ({ transform: [{ translateX: -(t.value < 0.5 ? 4 : 5) * 16 * PX }] }))
  const W = 16 * PX
  const H = 24 * PX
  const box = { position: 'absolute', left: snap(x - W / 2), top: snap(y - H), width: W, height: H } as const
  return (
    <>
      <Pressable onPress={g.greetGuest} hitSlop={10} accessibilityRole="button" accessibilityLabel={`${personName(who)}, 선물 받기`} style={[box, { zIndex: z }]}>
        <View style={{ width: W, height: H, overflow: 'hidden' }}>
          <Animated.View style={[{ width: W * 6, height: H }, step]}>
            <Image source={npc(`folk_${who}`, folk[who])} contentFit="fill" style={{ width: '100%', height: '100%' }} />
          </Animated.View>
        </View>
      </Pressable>
      <Above style={box}>
        <View style={styles.bang} pointerEvents="none">
          <T bold style={styles.bangText}>!</T>
        </View>
      </Above>
    </>
  )
}

/** 가구 상점: 골드 가구 · 다이아 가구. 산 가구는 꾸미기 보관함으로. */
function FurnShop({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const [cat, setCat] = useState<FurnCat>('garden')
  return (
    <Modal maxWidth={660} onClose={onClose}>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>가구 상점</T>
      <View style={styles.tabs}>
        {FURN_CATS.map((c) => (
          <Pressable key={c.id} onPress={() => setCat(c.id)} accessibilityRole="button" style={[styles.tab, cat === c.id && styles.tabOn]}>
            <T bold style={{ fontSize: 12, color: cat === c.id ? '#ffffff' : '#5a4024' }}>{c.label}</T>
          </Pressable>
        ))}
      </View>
      <ScrollView style={{ alignSelf: 'stretch', maxHeight: 280 }} contentContainerStyle={styles.grid}>
        {FURN_IDS.filter((id) => FURN[id].cat === cat).map((id) => {
          const f = FURN[id]
          return (
            <Card key={id} art={<Sprite name={furnSprite(id)} size={48} />} name={f.name} lines={[`아늑함 +${f.comfort} · ${f.w}×${f.h}칸`, f.note, `가진 것 ${g.extras.villa.owned[id] ?? 0}개`]}>
              <BuyButton name={f.name} price={f.price} g={g} onPress={() => g.buyFurn(id)} />
            </Card>
          )
        })}
      </ScrollView>
      <T style={{ fontSize: 11, color: '#806044', textAlign: 'center' }}>
        아늑함 단계: {COMFORT_TIERS.slice(1).map((t) => `${t.at}`).join(' · ')}점마다 혜택이 늘어요.
      </T>
    </Modal>
  )
}

const styles = StyleSheet.create({
  cell: { position: 'absolute', borderWidth: 1, borderColor: 'rgba(255,255,255,0.55)', backgroundColor: 'rgba(255,255,255,0.08)', zIndex: 1000 },
  cellNo: { backgroundColor: 'rgba(232,80,60,0.28)' },
  picked: { borderWidth: PX, borderColor: '#ffe27a' },
  panel: { position: 'absolute', padding: 6, gap: 1, backgroundColor: 'rgba(58,32,34,0.88)', borderWidth: PX, borderColor: '#2a1618', zIndex: 1100 },
  buttons: { position: 'absolute', flexDirection: 'row', gap: 6, zIndex: 1100 },
  btn: { paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#5a8ae8', borderWidth: PX, borderColor: '#2a1618' },
  btnOn: { backgroundColor: '#4f8a2a' },
  btnText: { fontSize: 12, color: '#ffffff' },
  tray: { position: 'absolute', padding: 6, gap: 4, backgroundColor: 'rgba(58,32,34,0.92)', borderWidth: PX, borderColor: '#2a1618', zIndex: 1100 },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  act: { paddingHorizontal: 10, paddingVertical: 5, backgroundColor: '#ffd23a', borderWidth: PX, borderColor: '#2a1618' },
  slot: { width: 52, alignItems: 'center', padding: 2, borderWidth: PX, borderColor: 'rgba(255,255,255,0.3)' },
  slotOn: { borderColor: '#ffe27a', backgroundColor: 'rgba(255,226,122,0.2)' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'center' },
  tab: { paddingHorizontal: 10, paddingVertical: 5, borderWidth: PX, borderColor: '#d6c39a', backgroundColor: '#fff8e6' },
  tabOn: { backgroundColor: '#5a8ae8', borderColor: '#2a1618' },
  bang: { position: 'absolute', bottom: 24 * PX + 2, left: 8, width: 16, height: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffcc40', borderWidth: 2, borderColor: '#4a2a2c' },
  bangText: { fontSize: 12, lineHeight: 14, color: '#4a2a2c' },
})
