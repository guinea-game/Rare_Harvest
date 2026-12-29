// 별장섬: 잔디밭 칸에 가구를 마음대로 놓아 꾸민다.
// 꾸미기: 아래 보관함에서 가구 (또는 바닥 타일) 를 고르고 칸을 누르면 놓인다. 놓인 가구를 끌면 옮겨지고, 누르면 옮기기 · 뒤집기 · 색 · 넣기.
// 되돌리기 · 칸 넓히기 · 조합 보너스 · 방명록. 오두막을 누르면 실내를 꾸민다.
// 가구는 발 (밑동) y 로 사람과 앞뒤가 정해진다. 분수 · 모닥불 · 그네처럼 움직이는 가구, 해 질 녘에 켜지는 불빛, 겨울엔 눈이 쌓인다.

import { Image } from 'expo-image'
import { useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View, type GestureResponderEvent } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated'
import { folk, loops, villaArt, type FolkId, type Scene } from '../assets'
import type { FarmGame } from '../game/useFarmGame'
import {
  COMFORT_TIERS, EXPAND, FLOORS, FLOOR_IDS, FLOOR_PACK, FURN, FURN_CATS, FURN_IDS, GRID, ROOM, SEATS, VARIANTS, VILLA_LEVEL, VILLA_PRICE,
  canPlace, cellCount, cellOk, combosOf, comfortTier, isIndoor, nextTier, placedAt, villaComfort,
  type FloorId, type FurnCat, type FurnId, type Placed,
} from '../game/villa'
import { personName } from '../game/people'
import type { SpriteName } from '../game/data'
import { PX, snap } from '../theme'
import { Above, WorldHost } from './Above'
import { SkyLife } from './Ambience'
import Backdrop, { backdropFrame } from './Backdrop'
import { Breeze } from './Breeze'
import { useDuskGlow } from './Dusk'
import { Walker } from './Farmyard'
import { IsleFront, useNpc } from './IsleLook'
import { Modal, type Bridge } from './Orchard'
import { PixelStrip } from './PixelStrip'
import { BuyButton, Card } from './panels/ShopPanel'
import { ROUTES } from './routes'
import { SPOT } from './Shows'
import Sprite from './Sprite'
import T from './T'
import { useLoop } from './useLoop'

export const VILLA_BRIDGE: Bridge = { sprite: 'furn_cabin', name: '별장섬', note: '잔디밭에 가구를 마음대로 놓아 꾸며요. 아늑할수록 판매가 · 아침 기력 혜택이 붙고 손님이 놀러 와요.', need: VILLA_LEVEL, price: VILLA_PRICE }

const T24 = GRID.tile * PX
const boxOf = (id: FurnId) => (FURN[id].w === 2 || FURN[id].h === 2 ? 48 : 24)

/** 가구 그림 (색이 바뀐 가구 · 겨울 눈 덮개 포함). size: 화면 px. */
function FurnArt({ id, variant = 0, size, snow }: { id: FurnId; variant?: number; size: number; snow?: boolean }) {
  const cover = snow ? villaArt[`furn_${id}_snow`] : undefined
  return (
    <View style={{ width: size, height: size }}>
      {variant ? <Image source={villaArt[`furn_${id}_v${variant}`]} contentFit="fill" style={StyleSheet.absoluteFill} /> : <Sprite name={`furn_${id}` as SpriteName} size={size} />}
      {cover && <Image source={cover} contentFit="fill" style={StyleSheet.absoluteFill} />}
    </View>
  )
}

/** 움직이는 가구: 그림 안 자리 (섬 그림 px, 그림 왼쪽 위 기준). */
type Fx = { smoke?: [number, number]; twinkle?: [number, number, string][]; sway?: boolean; bob?: boolean; glow?: [number, number, number, string] }
const FX: Partial<Record<FurnId, Fx>> = {
  fountain: { twinkle: [[24, 4, '#c8f0ff'], [15, 14, '#ffffff'], [33, 14, '#c8f0ff']] },
  pond: { twinkle: [[20, 30, '#ffffff'], [32, 34, '#c8f0ff']] },
  pool: { twinkle: [[22, 30, '#ffffff'], [34, 36, '#ffffff']] },
  tub: { smoke: [24, -6] },
  campfire: { smoke: [12, -10], glow: [12, 16, 18, '#ffb050'] },
  grill: { smoke: [12, -12] },
  lights: { twinkle: [[11, 18, '#ff5a5a'], [16, 22, '#ffe14a'], [22, 24, '#5ad85a'], [28, 24, '#3ab8ff'], [34, 22, '#ff6ad8'], [38, 18, '#ffb02e']], glow: [24, 22, 26, '#fff0a0'] },
  xmas_tree: { twinkle: [[12, 1, '#ffe14a'], [9, 10, '#ff5a5a'], [15, 15, '#3ab8ff']] },
  swing: { sway: true },
  balloon: { bob: true },
  windmill: { sway: true },
  lamp: { glow: [12, 7, 16, '#fff0a0'] },
  stone_lantern: { glow: [12, 11, 14, '#fff0a0'] },
  pumpkin: { glow: [12, 16, 16, '#ffb050'] },
  floor_lamp: { glow: [12, 5, 16, '#fff0a0'] },
  fireplace: { glow: [24, 36, 22, '#ffb050'] },
  aquarium: { twinkle: [[8, 10, '#ffffff']] },
}

/** 가구 한 점: 칸에 맞춰 그리고, 움직임 · 불빛 · 눈. */
function FurnPiece({ p, x, y, z, unit, snow, picked, glow }: { p: Placed; x: number; y: number; z: number; unit: number; snow: boolean; picked: boolean; glow: ReturnType<typeof useDuskGlow> }) {
  const box = boxOf(p.furn)
  const size = box * unit
  const fx = FX[p.furn]
  const reduce = useReducedMotion()
  const t = useLoop(1600 + (p.id % 5) * 130, !reduce && Boolean(fx?.sway || fx?.bob))
  const move = useAnimatedStyle(() => {
    const u = Math.sin(t.value * Math.PI * 2)
    return { transform: [{ translateX: fx?.sway ? Math.round(u) * unit : 0 }, { translateY: fx?.bob ? Math.round(u * 1.5) * unit : 0 }] }
  })
  const light = useAnimatedStyle(() => ({ opacity: Math.min(1, glow.value * 1.3) }))
  const at = (ax: number, ay: number) => ({ left: (p.flip ? box - ax : ax) * unit, top: ay * unit })
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x, top: y - size, width: size, height: size, zIndex: z }}>
      {fx?.glow && (
        <Animated.View style={[{ position: 'absolute', marginLeft: -fx.glow[2] * unit, marginTop: -fx.glow[2] * unit }, at(fx.glow[0], fx.glow[1]), light]}>
          <PixelStrip source={SPOT.halo} frames={1} fps={1} w={(fx.glow[2] * 2 * unit) / PX} h={(fx.glow[2] * 2 * unit) / PX} tint={fx.glow[3]} />
        </Animated.View>
      )}
      <Animated.View style={[{ width: size, height: size, transform: [{ scaleX: p.flip ? -1 : 1 }] }, move]}>
        <FurnArt id={p.furn} variant={p.variant} size={size} snow={snow} />
      </Animated.View>
      {fx?.smoke && <PixelStrip {...loops.smoke} loop phase={(p.id % 7) / 7} tint="#f4f4f4" style={{ position: 'absolute', ...at(fx.smoke[0] - 6.5, fx.smoke[1] - 20), transform: [{ scale: 0.5 }] }} />}
      {fx?.twinkle?.map(([ax, ay, c], i) => (
        <PixelStrip key={i} source={SPOT.twinkle} frames={4} fps={6} w={(9 * unit) / PX} h={(9 * unit) / PX} loop phase={((p.id + i) * 0.31) % 1} tint={c} style={{ position: 'absolute', marginLeft: -4.5 * unit, marginTop: -4.5 * unit, ...at(ax, ay) }} />
      ))}
      {picked && <View style={[StyleSheet.absoluteFill, styles.picked]} />}
    </View>
  )
}

type Snap = { placed: Placed[]; room: Placed[]; floor: Record<string, FloorId> }

export function Villa({ g, scene, cx, cy, disabled }: { g: FarmGame; scene: Scene; cx: number; cy: number; disabled: boolean }) {
  const v = g.extras.villa
  const level = v.level ?? 0
  const [edit, setEdit] = useState(false)
  const [shop, setShop] = useState(false)
  const [book, setBook] = useState(false)
  const [room, setRoom] = useState(false)
  /** 보관함 칸: 가구 · 바닥. */
  const [tray, setTray] = useState<'furn' | 'floor'>('furn')
  /** 보관함에서 고른 가구 · 바닥 타일 (지우개 = 'erase'). */
  const [pick, setPick] = useState<FurnId | null>(null)
  const [paint, setPaint] = useState<FloorId | 'erase' | null>(null)
  /** 고른 놓인 가구 · 옮기는 중 · 끌고 있는 칸. */
  const [sel, setSel] = useState<number | null>(null)
  const [moving, setMoving] = useState(false)
  const [ghost, setGhost] = useState<[number, number] | null>(null)
  /** 손님이 남긴 한마디 (잠깐 말풍선). */
  const [say, setSay] = useState<{ text: string; x: number; y: number; n: number } | null>(null)
  const history = useRef<Snap[]>([])
  const drag = useRef<{ c: number; r: number; item: number | null; moved: boolean } | null>(null)
  const glow = useDuskGlow()
  const snow = scene === 'winter'
  useEffect(() => {
    if (!say) return
    const id = setTimeout(() => setSay(null), 3000)
    return () => clearTimeout(id)
  }, [say])

  const frame = backdropFrame(cx, cy)
  const cellX = (c: number) => cx + (GRID.x0 + c * GRID.tile - 240) * PX
  const cellY = (r: number) => cy + (GRID.y0 + r * GRID.tile - 135) * PX
  const comfort = villaComfort(v)
  const tier = comfortTier(comfort)
  const next = nextTier(comfort)
  const combos = combosOf(v.placed)
  const stock = FURN_IDS.filter((id) => !isIndoor(id) && g.furnLeft(id) > 0)
  const selected = v.placed.find((p) => p.id === sel) ?? null
  const nextExpand = EXPAND[level + 1]

  /** 바꾸기 전 모습을 기억해 둔다 (되돌리기). */
  const remember = () => {
    history.current = [...history.current.slice(-19), { placed: v.placed, room: v.room ?? [], floor: v.floor ?? {} }]
  }
  const undo = () => {
    const last = history.current.pop()
    if (last) g.setVillaLayout(last.placed, last.room, last.floor)
  }
  const tap = (c: number, r: number) => {
    if (paint) {
      remember()
      if (!g.paintFloor(c, r, paint === 'erase' ? null : paint)) history.current.pop()
      return
    }
    if (selected && moving) {
      remember()
      if (g.moveFurn(selected.id, c, r)) {
        setMoving(false)
        setSel(null)
      } else {
        history.current.pop()
        g.flash('거기엔 놓을 수 없어요.')
      }
      return
    }
    if (pick) {
      remember()
      if (!g.placeFurn(pick, c, r)) {
        history.current.pop()
        return g.flash('거기엔 놓을 수 없어요.')
      }
      if (g.furnLeft(pick) <= 1) setPick(null)
      return
    }
    const p = placedAt(v.placed, c, r)
    setSel(p ? p.id : null)
    setMoving(false)
  }
  // 칸 판 위에서: 누르면 tap, 가구를 끌면 옮기기, 바닥 타일을 고른 채 끌면 지나간 칸을 칠한다.
  const cellOf = (e: GestureResponderEvent) => [Math.floor(e.nativeEvent.locationX / T24), Math.floor(e.nativeEvent.locationY / T24)] as [number, number]
  const onGrant = (e: GestureResponderEvent) => {
    const [c, r] = cellOf(e)
    const item = !pick && !paint && !moving ? (placedAt(v.placed, c, r)?.id ?? null) : null
    drag.current = { c, r, item, moved: false }
    if (paint) tap(c, r)
  }
  const onMove = (e: GestureResponderEvent) => {
    const d = drag.current
    if (!d) return
    const [c, r] = cellOf(e)
    if (c === d.c && r === d.r) return
    d.moved = true
    d.c = c
    d.r = r
    if (paint) return tap(c, r)
    if (d.item != null) {
      const p = v.placed.find((x) => x.id === d.item)!
      setSel(p.id)
      setGhost([c, r])
    }
  }
  const onRelease = (e: GestureResponderEvent) => {
    const d = drag.current
    drag.current = null
    setGhost(null)
    if (!d) return
    const [c, r] = cellOf(e)
    if (paint) return
    if (d.item != null && d.moved) {
      remember()
      if (!g.moveFurn(d.item, c, r)) {
        history.current.pop()
        g.flash('거기엔 놓을 수 없어요.')
      }
      return
    }
    if (!d.moved) tap(c, r)
  }
  const done = () => {
    setEdit(false)
    setPick(null)
    setPaint(null)
    setSel(null)
    setMoving(false)
  }
  const cabin = v.placed.find((p) => p.furn === 'cabin')
  const gst = v.guest && v.guest.day === g.day ? v.guest : null
  const seat = gst?.seat ? v.placed.find((p) => p.id === gst.seat) : undefined
  // 손님 자리: 앉은 가구의 앉을 자리, 없으면 서 있는 칸 가운데 아래.
  const guestAt = seat
    ? { x: cellX(seat.c) + (seat.flip ? boxOf(seat.furn) - SEATS[seat.furn]![0] : SEATS[seat.furn]![0]) * PX, y: cy + (GRID.y0 + (seat.r + FURN[seat.furn].h) * GRID.tile - boxOf(seat.furn) + SEATS[seat.furn]![1] - 135) * PX + 12 * PX, z: GRID.y0 + (seat.r + FURN[seat.furn].h) * GRID.tile + 1 }
    : gst
      ? { x: cellX(gst.c) + T24 / 2, y: cellY(gst.r) + T24, z: GRID.y0 + (gst.r + 1) * GRID.tile }
      : null

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={disabled ? 'none' : 'box-none'}>
      <Backdrop island="villa" scene={scene} cx={cx} cy={cy} />
      <View style={frame} pointerEvents="none">
        <SkyLife rain={g.rain} />
        <IsleFront island="villa" />
        <Breeze island="villa" scene={scene} rain={g.rain} />
      </View>
      {/* 바닥 타일 (가구 · 사람보다 아래) */}
      {Object.entries(v.floor ?? {}).map(([key, id]) => {
        const [c, r] = key.split(',').map(Number)
        return <Image key={key} source={villaArt[`floor_${id}`]} contentFit="fill" style={{ position: 'absolute', left: cellX(c), top: cellY(r), width: T24, height: T24, zIndex: 1 }} pointerEvents="none" />
      })}
      {/* 가구: 차지한 칸의 왼쪽 아래에 그림 아래쪽을 맞춘다. zIndex = 밑동 y. */}
      {v.placed.map((p) => {
        const bottom = GRID.y0 + (p.r + FURN[p.furn].h) * GRID.tile
        return <FurnPiece key={p.id} p={p} x={cellX(p.c)} y={cy + (bottom - 135) * PX} z={bottom} unit={PX} snow={snow} picked={edit && sel === p.id} glow={glow} />
      })}
      {/* 끄는 중: 놓일 자리 미리 보기 */}
      {ghost && selected && (
        <View pointerEvents="none" style={[styles.ghost, { left: cellX(ghost[0]), top: cellY(ghost[1]), width: FURN[selected.furn].w * T24, height: FURN[selected.furn].h * T24 }, !canPlace(v.placed, selected.furn, ghost[0], ghost[1], selected.id, level) && styles.cellNo]} />
      )}
      {/* 오두막을 누르면 실내 (꾸미기 중이 아닐 때) */}
      {cabin && !edit && (
        <Pressable onPress={() => setRoom(true)} accessibilityRole="button" accessibilityLabel="오두막 안으로" style={{ position: 'absolute', left: cellX(cabin.c), top: cellY(cabin.r), width: 2 * T24, height: 2 * T24, zIndex: 999 }} />
      )}
      <Walker cx={cx} cy={cy} route={ROUTES.villa} skin={g.extras.skin} />
      {gst && guestAt && !edit && (
        <Guest
          who={gst.who as FolkId}
          x={guestAt.x}
          y={guestAt.y}
          z={guestAt.z}
          onPress={() => {
            const text = g.greetGuest()
            if (text) setSay({ text, x: guestAt.x, y: guestAt.y - 24 * PX, n: Date.now() })
          }}
        />
      )}
      <WorldHost />
      {say && (
        <Above style={{ left: say.x - 80, top: say.y - 40, width: 160, height: 40 }}>
          <View style={styles.say}>
            <T style={{ fontSize: 11, color: '#4a2a2c' }}>{say.text}</T>
          </View>
        </Above>
      )}

      {/* 꾸미기: 쓸 수 있는 칸 + 칸 판 (누르기 · 끌기) */}
      {edit &&
        Array.from({ length: GRID.rows }, (_, r) =>
          Array.from({ length: GRID.cols }, (_, c) => {
            if (!cellOk(c, r, level)) return null
            const goal = pick ?? (selected && moving ? selected.furn : null)
            const ok = goal ? canPlace(v.placed, goal, c, r, moving ? selected?.id : undefined, level) : true
            return <View key={`${c}-${r}`} pointerEvents="none" style={[styles.cell, { left: cellX(c), top: cellY(r), width: T24, height: T24 }, goal && !ok && styles.cellNo]} />
          }),
        )}
      {edit && (
        <View
          style={{ position: 'absolute', left: cellX(0), top: cellY(0), width: GRID.cols * T24, height: GRID.rows * T24, zIndex: 1001 }}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderTerminationRequest={() => false}
          onResponderGrant={onGrant}
          onResponderMove={onMove}
          onResponderRelease={onRelease}
        />
      )}

      {/* 아늑함 · 혜택 · 조합 */}
      <View style={[styles.panel, { left: cx + (100 - 240) * PX, top: cy + (22 - 135) * PX }]}>
        <T bold style={{ fontSize: 13, color: '#ffe27a' }}>아늑함 {comfort}</T>
        <T style={{ fontSize: 11, color: '#ffffff' }}>{tier.label}</T>
        {next && <T style={{ fontSize: 10, color: '#d8c8b8' }}>{next.at}점: {next.label}</T>}
        {combos.length > 0 && <T style={{ fontSize: 10, color: '#9af09a' }}>조합: {combos.map((k) => `${k.name} +${k.bonus}`).join(' · ')}</T>}
        <View style={{ flexDirection: 'row', gap: 4, marginTop: 2 }}>
          {nextExpand && (
            <Pressable onPress={g.expandVilla} accessibilityRole="button" style={styles.mini}>
              <T bold style={styles.miniText}>칸 넓히기 {nextExpand.price.toLocaleString()}G ({cellCount(level)}→{cellCount(level + 1)}칸)</T>
            </Pressable>
          )}
          <Pressable onPress={() => setBook(true)} accessibilityRole="button" style={styles.mini}>
            <T bold style={styles.miniText}>방명록 {(v.book ?? []).length}</T>
          </Pressable>
        </View>
      </View>
      <View style={[styles.buttons, { left: cx + (300 - 240) * PX, top: cy + (22 - 135) * PX }]}>
        <Pressable onPress={() => (edit ? done() : setEdit(true))} accessibilityRole="button" style={[styles.btn, edit && styles.btnOn]}>
          <T bold style={styles.btnText}>{edit ? '꾸미기 끝' : '꾸미기'}</T>
        </Pressable>
        <Pressable onPress={() => setShop(true)} accessibilityRole="button" style={styles.btn}>
          <T bold style={styles.btnText}>가구 상점</T>
        </Pressable>
      </View>

      {/* 꾸미기: 보관함 (가구 · 바닥) */}
      {edit && !selected && (
        <View style={[styles.tray, { left: cx - 230, top: cy + (206 - 135) * PX, width: 460 }]}>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {(['furn', 'floor'] as const).map((k) => (
              <Pressable
                key={k}
                onPress={() => {
                  setTray(k)
                  setPick(null)
                  setPaint(null)
                }}
                style={[styles.mini, tray === k && styles.miniOn]}
              >
                <T bold style={styles.miniText}>{k === 'furn' ? '가구' : '바닥'}</T>
              </Pressable>
            ))}
            <View style={{ flex: 1 }} />
            <Pressable onPress={undo} accessibilityRole="button" style={styles.mini}>
              <T bold style={styles.miniText}>되돌리기</T>
            </Pressable>
          </View>
          {tray === 'furn' ? (
            stock.length ? (
              <ScrollView horizontal contentContainerStyle={{ gap: 6, paddingHorizontal: 4 }}>
                {stock.map((id) => (
                  <Pressable key={id} onPress={() => setPick(pick === id ? null : id)} accessibilityRole="button" accessibilityLabel={`${FURN[id].name} 고르기`} style={[styles.slot, pick === id && styles.slotOn]}>
                    <Sprite name={`furn_${id}` as SpriteName} size={36} />
                    <T bold style={{ fontSize: 10, color: '#ffffff' }}>{g.furnLeft(id)}</T>
                  </Pressable>
                ))}
              </ScrollView>
            ) : (
              <T style={{ fontSize: 12, color: '#ffffff', textAlign: 'center' }}>보관함이 비었어요. 가구 상점에서 사 오세요.</T>
            )
          ) : (
            <ScrollView horizontal contentContainerStyle={{ gap: 6, paddingHorizontal: 4 }}>
              {FLOOR_IDS.map((id) => (
                <Pressable key={id} onPress={() => setPaint(paint === id ? null : id)} accessibilityRole="button" accessibilityLabel={`${FLOORS[id].name} 칠하기`} style={[styles.slot, paint === id && styles.slotOn]}>
                  <Image source={villaArt[`floor_${id}`]} contentFit="fill" style={{ width: 32, height: 32 }} />
                  <T bold style={{ fontSize: 10, color: '#ffffff' }}>{v.floors?.[id] ?? 0}</T>
                </Pressable>
              ))}
              <Pressable onPress={() => setPaint(paint === 'erase' ? null : 'erase')} style={[styles.slot, paint === 'erase' && styles.slotOn]}>
                <T bold style={{ fontSize: 11, color: '#ffffff', marginVertical: 8 }}>지우개</T>
              </Pressable>
            </ScrollView>
          )}
          {pick && <T style={styles.hint}>{FURN[pick].name}: 놓을 칸을 누르세요 (빨간 칸은 못 놓아요)</T>}
          {paint && <T style={styles.hint}>{paint === 'erase' ? '지울 칸을 누르거나 쓸어요' : `${FLOORS[paint].name}: 칸을 누르거나 쓸어서 칠해요`}</T>}
          {!pick && !paint && <T style={styles.hint}>가구를 끌어서 옮기거나, 눌러서 고르세요</T>}
        </View>
      )}
      {/* 꾸미기: 고른 가구로 할 일 */}
      {edit && selected && (
        <View style={[styles.tray, styles.actions, { left: cx - 230, top: cy + (206 - 135) * PX, width: 460 }]}>
          <T bold style={{ fontSize: 12, color: '#ffe27a' }}>{FURN[selected.furn].name}</T>
          {moving ? (
            <T style={{ fontSize: 11, color: '#ffffff' }}>옮길 칸을 누르세요</T>
          ) : (
            <>
              <Act label="옮기기" onPress={() => setMoving(true)} />
              <Act
                label="뒤집기"
                onPress={() => {
                  remember()
                  g.flipFurn(selected.id)
                }}
              />
              {VARIANTS[selected.furn] && (
                <Act
                  label="색 바꾸기"
                  onPress={() => {
                    remember()
                    g.recolorFurn(selected.id)
                  }}
                />
              )}
              <Act
                label="넣기"
                onPress={() => {
                  remember()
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
      {book && <GuestBook g={g} onClose={() => setBook(false)} />}
      {room && <RoomModal g={g} snow={snow} glow={glow} onClose={() => setRoom(false)} />}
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

/** 손님: 앉은 자리 (또는 빈 칸) 에서 꼼지락 (그림 4 · 5칸을 번갈아), 머리 위 느낌표. 누르면 한마디와 선물을 두고 떠난다. */
function Guest({ who, x, y, z, onPress }: { who: FolkId; x: number; y: number; z: number; onPress: () => void }) {
  const npc = useNpc()
  const t = useLoop(1400, !useReducedMotion())
  const step = useAnimatedStyle(() => ({ transform: [{ translateX: -(t.value < 0.5 ? 4 : 5) * 16 * PX }] }))
  const W = 16 * PX
  const H = 24 * PX
  const box = { position: 'absolute', left: snap(x - W / 2), top: snap(y - H), width: W, height: H } as const
  return (
    <>
      <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={`${personName(who)}, 이야기 듣고 선물 받기`} style={[box, { zIndex: z }]}>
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

/** 오두막 실내: 방 그림 위 6×3 칸에 실내 가구를 놓는다 (누르면 놓기 · 고르기 · 옮기기). */
function RoomModal({ g, snow, glow, onClose }: { g: FarmGame; snow: boolean; glow: ReturnType<typeof useDuskGlow>; onClose: () => void }) {
  const v = g.extras.villa
  const list = v.room ?? []
  const [pick, setPick] = useState<FurnId | null>(null)
  const [sel, setSel] = useState<number | null>(null)
  const [moving, setMoving] = useState(false)
  const K = 3 // 방 그림 한 px = 화면 3px
  const OX = 8
  const OY = 34
  const stock = FURN_IDS.filter((id) => isIndoor(id) && g.furnLeft(id) > 0)
  const selected = list.find((p) => p.id === sel) ?? null
  const at = (c: number, r: number) => {
    if (selected && moving) {
      if (g.moveFurn(selected.id, c, r, true)) {
        setMoving(false)
        setSel(null)
      } else g.flash('거기엔 놓을 수 없어요.')
      return
    }
    if (pick) {
      if (!g.placeFurn(pick, c, r, true)) return g.flash('거기엔 놓을 수 없어요.')
      if (g.furnLeft(pick) <= 1) setPick(null)
      return
    }
    const p = list.find((q) => c >= q.c && c < q.c + FURN[q.furn].w && r >= q.r && r < q.r + FURN[q.furn].h)
    setSel(p ? p.id : null)
  }
  const combos = combosOf(list)
  return (
    <Modal maxWidth={520} onClose={onClose}>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>오두막 안</T>
      <View style={{ width: 160 * K, height: 112 * K }}>
        <Image source={villaArt.villa_room} contentFit="fill" style={StyleSheet.absoluteFill} />
        {list.map((p) => {
          const bottom = OY + (p.r + FURN[p.furn].h) * 24
          return <FurnPiece key={p.id} p={p} x={(OX + p.c * 24) * K} y={bottom * K} z={bottom} unit={K} snow={snow && false} picked={sel === p.id} glow={glow} />
        })}
        {Array.from({ length: ROOM.rows }, (_, r) =>
          Array.from({ length: ROOM.cols }, (_, c) => (
            <Pressable key={`${c}-${r}`} onPress={() => at(c, r)} style={[styles.cell, { left: (OX + c * 24) * K, top: (OY + r * 24) * K, width: 24 * K, height: 24 * K }]} />
          )),
        )}
      </View>
      {combos.length > 0 && <T style={{ fontSize: 11, color: '#4f8a2a' }}>조합: {combos.map((k) => `${k.name} +${k.bonus}`).join(' · ')}</T>}
      {selected ? (
        <View style={styles.actionsLight}>
          <T bold style={{ fontSize: 12, color: '#5a4024' }}>{FURN[selected.furn].name}</T>
          {moving ? <T style={{ fontSize: 11 }}>옮길 칸을 누르세요</T> : <Act label="옮기기" onPress={() => setMoving(true)} />}
          <Act label="뒤집기" onPress={() => g.flipFurn(selected.id, true)} />
          <Act
            label="넣기"
            onPress={() => {
              g.stowFurn(selected.id, true)
              setSel(null)
            }}
          />
          <Act label="닫기" onPress={() => setSel(null)} />
        </View>
      ) : stock.length ? (
        <ScrollView horizontal style={{ alignSelf: 'stretch' }} contentContainerStyle={{ gap: 6 }}>
          {stock.map((id) => (
            <Pressable key={id} onPress={() => setPick(pick === id ? null : id)} style={[styles.slotLight, pick === id && styles.slotOn]}>
              <Sprite name={`furn_${id}` as SpriteName} size={36} />
              <T bold style={{ fontSize: 10 }}>{g.furnLeft(id)}</T>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <T style={{ fontSize: 12, color: '#806044' }}>{"실내 가구는 가구 상점 '오두막 실내' 칸에서 사요."}</T>
      )}
    </Modal>
  )
}

/** 방명록: 손님들이 남긴 별점 · 한마디 (새것부터). */
function GuestBook({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const notes = g.extras.villa.book ?? []
  return (
    <Modal maxWidth={460} onClose={onClose}>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>별장 방명록</T>
      <ScrollView style={{ alignSelf: 'stretch', maxHeight: 280 }} contentContainerStyle={{ gap: 6 }}>
        {notes.length ? (
          notes.map((n, i) => (
            <View key={i} style={styles.note}>
              <T bold style={{ fontSize: 12, color: '#5a4024' }}>
                {personName(n.who)} · {'★'.repeat(n.stars)}
                {'☆'.repeat(5 - n.stars)} · {n.day}일째
              </T>
              <T style={{ fontSize: 12, color: '#4a2a2c' }}>{`"${n.text}"`}</T>
            </View>
          ))
        ) : (
          <T style={{ fontSize: 12, color: '#806044', textAlign: 'center' }}>아직 손님이 남긴 글이 없어요. 아늑함이 30을 넘으면 손님이 놀러 와요.</T>
        )}
      </ScrollView>
    </Modal>
  )
}

/** 가구 상점: 칸마다 가구, 바닥 타일. 산 것은 꾸미기 보관함으로. */
function FurnShop({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const [cat, setCat] = useState<FurnCat | 'floor'>('garden')
  return (
    <Modal maxWidth={680} onClose={onClose}>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>가구 상점</T>
      <View style={styles.tabs}>
        {[...FURN_CATS, { id: 'floor' as const, label: '바닥' }].map((c) => (
          <Pressable key={c.id} onPress={() => setCat(c.id)} accessibilityRole="button" style={[styles.tab, cat === c.id && styles.tabOn]}>
            <T bold style={{ fontSize: 12, color: cat === c.id ? '#ffffff' : '#5a4024' }}>{c.label}</T>
          </Pressable>
        ))}
      </View>
      <ScrollView style={{ alignSelf: 'stretch', maxHeight: 280 }} contentContainerStyle={styles.grid}>
        {cat === 'floor'
          ? FLOOR_IDS.map((id) => (
              <Card key={id} art={<Image source={villaArt[`floor_${id}`]} contentFit="fill" style={{ width: 48, height: 48 }} />} name={`${FLOORS[id].name} ${FLOOR_PACK}칸`} lines={['칠한 칸마다 아늑함 +1', `가진 것 ${g.extras.villa.floors?.[id] ?? 0}칸`]}>
                <BuyButton name={FLOORS[id].name} price={{ gold: FLOORS[id].price }} g={g} onPress={() => g.buyFloor(id)} />
              </Card>
            ))
          : FURN_IDS.filter((id) => FURN[id].cat === cat).map((id) => {
              const f = FURN[id]
              return (
                <Card key={id} art={<Sprite name={`furn_${id}` as SpriteName} size={48} />} name={f.name} lines={[`아늑함 +${f.comfort} · ${f.w}×${f.h}칸${VARIANTS[id] ? ' · 색 바꾸기' : ''}`, f.note, `가진 것 ${g.extras.villa.owned[id] ?? 0}개`]}>
                  <BuyButton name={f.name} price={f.price} g={g} onPress={() => g.buyFurn(id)} />
                </Card>
              )
            })}
      </ScrollView>
      <T style={{ fontSize: 11, color: '#806044', textAlign: 'center' }}>
        아늑함 단계: {COMFORT_TIERS.slice(1).map((t) => `${t.at}`).join(' · ')}점마다 혜택이 늘어요. 붙여 놓으면 조합 보너스!
      </T>
    </Modal>
  )
}

const styles = StyleSheet.create({
  cell: { position: 'absolute', borderWidth: 1, borderColor: 'rgba(255,255,255,0.55)', backgroundColor: 'rgba(255,255,255,0.08)', zIndex: 1000 },
  cellNo: { backgroundColor: 'rgba(232,80,60,0.28)' },
  ghost: { position: 'absolute', borderWidth: PX, borderColor: '#ffe27a', backgroundColor: 'rgba(255,226,122,0.25)', zIndex: 1000 },
  picked: { borderWidth: PX, borderColor: '#ffe27a' },
  panel: { position: 'absolute', padding: 6, gap: 1, maxWidth: 300, backgroundColor: 'rgba(58,32,34,0.88)', borderWidth: PX, borderColor: '#2a1618', zIndex: 1100 },
  buttons: { position: 'absolute', flexDirection: 'row', gap: 6, zIndex: 1100 },
  btn: { paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#5a8ae8', borderWidth: PX, borderColor: '#2a1618' },
  btnOn: { backgroundColor: '#4f8a2a' },
  btnText: { fontSize: 12, color: '#ffffff' },
  mini: { paddingHorizontal: 6, paddingVertical: 3, backgroundColor: 'rgba(255,255,255,0.15)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
  miniOn: { backgroundColor: '#5a8ae8' },
  miniText: { fontSize: 10, color: '#ffffff' },
  tray: { position: 'absolute', padding: 6, gap: 4, backgroundColor: 'rgba(58,32,34,0.92)', borderWidth: PX, borderColor: '#2a1618', zIndex: 1100 },
  hint: { fontSize: 11, color: '#ffe27a', textAlign: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  actionsLight: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap' },
  act: { paddingHorizontal: 10, paddingVertical: 5, backgroundColor: '#ffd23a', borderWidth: PX, borderColor: '#2a1618' },
  slot: { width: 52, alignItems: 'center', padding: 2, borderWidth: PX, borderColor: 'rgba(255,255,255,0.3)' },
  slotLight: { width: 52, alignItems: 'center', padding: 2, borderWidth: PX, borderColor: '#d6c39a', backgroundColor: '#fff8e6' },
  slotOn: { borderColor: '#ffe27a', backgroundColor: 'rgba(255,226,122,0.2)' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'center' },
  tab: { paddingHorizontal: 10, paddingVertical: 5, borderWidth: PX, borderColor: '#d6c39a', backgroundColor: '#fff8e6' },
  tabOn: { backgroundColor: '#5a8ae8', borderColor: '#2a1618' },
  bang: { position: 'absolute', bottom: 24 * PX + 2, left: 8, width: 16, height: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffcc40', borderWidth: 2, borderColor: '#4a2a2c' },
  bangText: { fontSize: 12, lineHeight: 14, color: '#4a2a2c' },
  say: { padding: 5, backgroundColor: '#fff9e9', borderWidth: 2, borderColor: '#4a2a2c' },
  note: { padding: 6, borderWidth: PX, borderColor: '#d6c39a', backgroundColor: '#fff8e6' },
})
