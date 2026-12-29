import { Breeze } from './Breeze'
import { Crowd } from './IsleFolk'
import { met } from '../game/crowd'
import { Above, WorldHost } from './Above'
import { useEffect } from 'react'
import { GuardRelief } from './Guards'
import { Bubble, useTalk } from './Talk'
import { personName } from '../game/people'
import type { PersonId } from '../game/friends'
import { Pressable, StyleSheet, View } from 'react-native'
import { Image } from 'expo-image'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated'
import { balloonArt, machineStrips, royalWalks, sails, waterwheel, type Scene } from '../assets'
import { IsleFront, useIsleLook, useNpc } from './IsleLook'
import { CASTLE_LEVEL, CASTLE_PRICE, DECREE_DAYS, RANKS, ROYALS, rankOf, royalAsk, type Decree, type Need, type Royal } from '../game/castle'
import { GRADES, PRODUCE, gradeId, type SpriteName } from '../game/data'
import { ARTISANS, MACHINES, MACHINE_IDS, MILL_BATCH, MILL_LEVEL, MILL_PRICE, RECIPES, type MachineId, type Stuff } from '../game/mill'
import { ORES } from '../game/mine'
import { recipeOf as palRecipe } from '../game/companions'
import { DECREE_FLOAT, MILL_FLOAT, type FarmGame, type Float } from '../game/useFarmGame'
import { BG_H, CASTLE_UP, PX, colors, snap } from '../theme'
import { SkyLife } from './Ambience'
import Backdrop, { backdropFrame } from './Backdrop'
import { Walker } from './Farmyard'
import { ROUTES, startAt } from './routes'
import { Modal, type Bridge } from './Orchard'
import { YellowButton } from './panels/Panels'
import { Effect, PixelStrip } from './PixelStrip'
import { FloatText } from './PlotTile'
import Sprite from './Sprite'
import T from './T'
import { useLoop } from './useLoop'

export const MILL_BRIDGE: Bridge = { sprite: 'mill', name: '풍차섬', note: '기계에 재료를 넣어 두면 밤사이 빵 · 버터 · 잼 같은 가공품이 돼요. 바람 센 날엔 풍차가 두 배로 돌아요.', need: MILL_LEVEL, price: MILL_PRICE }
export const CASTLE_BRIDGE: Bridge = { sprite: 'castle', name: '성섬', note: '광장의 열기구를 타고 가요. 왕실 의뢰를 채우면 골드와 신임을 받고, 신임이 쌓이면 작위가 올라요.', need: CASTLE_LEVEL, price: CASTLE_PRICE }

/** 섬 그림 480×270 의 (x, y) 가 화면 어디인지 (섬 한가운데 (cx, cy) 기준). */
const at = (cx: number, cy: number, x: number, y: number) => ({ left: cx + (x - 240) * PX, top: cy + (y - 135) * PX })

const stuffName = (s: Stuff) => (s === 'egg' ? '달걀' : s === 'fruit' ? '과일' : s in ARTISANS ? ARTISANS[s as keyof typeof ARTISANS].name : PRODUCE[s as keyof typeof PRODUCE].name)
const stuffSprite = (s: Stuff): SpriteName => (s === 'fruit' ? 'apple' : s in ARTISANS ? `art_${s as keyof typeof ARTISANS}` : (s as SpriteName))

/* ---------- 풍차섬 ---------- */

const MACH_W = 34 * PX
const MACH_H = 32 * PX
/** 기계 다섯 자리 (마당 위, 발 높이). MACHINE_IDS 순서. */
const MACH_AT: [number, number][] = [
  [164, 142],
  [316, 142],
  [128, 186],
  [240, 182],
  [352, 186],
]

function MachineSlot({ g, m, floats, onOpen }: { g: FarmGame; m: MachineId; floats: Float[]; onOpen: () => void }) {
  const reduce = useReducedMotion()
  const owned = g.extras.mill.owned.includes(m)
  const b = g.extras.mill.slots[m]
  const working = Boolean(b && b.left > 0)
  const done = Boolean(b && b.left === 0)
  const t = useLoop(700, working && !reduce)
  const shake = useAnimatedStyle(() => ({ transform: [{ translateY: working ? -snap(Math.abs(Math.sin(t.value * Math.PI * 2)) * PX) : 0 }] }))
  const press = () => (done ? g.takeMachine(m) : onOpen())
  const tag = !owned ? `${MACHINES[m].name} ${MACHINES[m].price}G` : b ? (done ? '꺼내기' : `${ARTISANS[b.out].name} · ${b.left}일`) : `${MACHINES[m].name} · 비었음`
  return (
    <View style={{ width: MACH_W, height: MACH_H }} pointerEvents="box-none">
      <Pressable onPress={press} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${MACHINES[m].name}, ${tag}`} style={StyleSheet.absoluteFill}>
        <View style={styles.shadow} />
        <Animated.View style={[{ width: MACH_W, height: MACH_H, overflow: 'hidden', opacity: owned ? 1 : 0.55 }, shake]}>
          <Image source={machineStrips[m]} contentFit="fill" style={{ width: MACH_W * 2, height: MACH_H, transform: [{ translateX: working ? -MACH_W : 0 }] }} />
        </Animated.View>
        <View style={styles.under} pointerEvents="none">
          <View style={[styles.tag, done && { backgroundColor: '#3f7a22' }, !owned && { backgroundColor: 'rgba(120,96,70,0.9)' }]}>
            <T bold numberOfLines={1} style={styles.tagText}>{tag}</T>
          </View>
        </View>
      </Pressable>
      {done && b && (
        <View style={[styles.bubble, { left: MACH_W / 2 - 13 }]} pointerEvents="none">
          <Sprite name={`art_${b.out}`} size={20} />
        </View>
      )}
      {floats.map((f) => f.fx && <Effect key={`fx${f.id}`} name={f.fx} x={MACH_W / 2} y={MACH_H} />)}
      {floats.map((f) => (
        <FloatText key={f.id} f={f} />
      ))}
    </View>
  )
}

export function Mill({ g, scene, cx, cy, disabled, onMachine, onFriend }: { onFriend: (id: PersonId, line: string) => void; g: FarmGame; scene: Scene; cx: number; cy: number; disabled: boolean; onMachine: (m: MachineId) => void }) {
  const frame = backdropFrame(cx, cy)
  const storm = g.weather === 'storm'
  const hub = at(cx, cy, 210, 18)
  // 테마 풍차섬은 풍차 대신 방앗간 앞 물레방아 (축 (240, 74)).
  const { theme } = useIsleLook()
  const wheel = at(cx, cy, 210, 44)
  const tally = at(cx, cy, 240, 214)
  const { goods } = g.extras.mill
  const made = RECIPES.filter((r) => goods[r.out] > 0)
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={disabled ? 'none' : 'box-none'}>
      <Backdrop island="mill" scene={scene} cx={cx} cy={cy} />
      <View style={frame} pointerEvents="none">
        <SkyLife rain={g.rain} />
        <IsleFront island="mill" />
        <Breeze island="mill" scene={scene} rain={g.rain} />
      </View>
      {theme === 'west' ? <PixelStrip {...sails.day} fps={storm ? 12 : 5} loop style={{ position: 'absolute', left: hub.left, top: hub.top }} /> : <PixelStrip {...waterwheel.day} fps={storm ? 10 : 4} loop style={{ position: 'absolute', left: wheel.left, top: wheel.top }} />}
      <Walker cx={cx} cy={cy} route={ROUTES.mill} skin={g.extras.skin} />
      <WorldHost />
      <Crowd island="mill" g={g} cx={cx} cy={cy} onFriend={onFriend} />
      {MACHINE_IDS.map((m, i) => {
        const p = at(cx, cy, ...MACH_AT[i])
        return (
          <View key={m} style={{ position: 'absolute', left: p.left - MACH_W / 2, top: p.top - MACH_H, zIndex: MACH_AT[i][1] }} pointerEvents="box-none">
            <MachineSlot g={g} m={m} floats={g.floats.filter((f) => f.idx === MILL_FLOAT + i)} onOpen={() => onMachine(m)} />
          </View>
        )
      })}
      <View style={[styles.tally, { left: tally.left - 150, top: tally.top - 4, zIndex: 1000 }]} pointerEvents="none">
        <View style={styles.tag}>
          {made.length ? (
            made.map((r) => (
              <View key={r.out} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                <Sprite name={`art_${r.out}`} size={16} />
                <T bold style={styles.tagText}>{goods[r.out]}</T>
              </View>
            ))
          ) : (
            <T bold style={styles.tagText}>기계를 눌러 재료를 넣어 보세요</T>
          )}
          {storm && <T bold style={styles.tagText}>· 바람이 세서 풍차가 두 배로 돌아요!</T>}
        </View>
      </View>
    </View>
  )
}

/** 기계 하나: 들이기, 또는 만들 것 고르기. */
export function MachineModal({ g, m, onClose }: { g: FarmGame; m: MachineId; onClose: () => void }) {
  const owned = g.extras.mill.owned.includes(m)
  const price = MACHINES[m].price ?? 0
  const recipes = RECIPES.filter((r) => r.machine === m)
  return (
    <Modal maxWidth={recipes.length > 1 ? 560 : 340} onClose={onClose}>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>{owned ? `${MACHINES[m].name}에 무엇을 넣을까요?` : `${MACHINES[m].name}을 들일까요?`}</T>
      <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch' }}>
        {recipes.map((r) => {
          const n = g.canMake(r.out)
          return (
            <View key={r.out} style={styles.card}>
              <Sprite name={`art_${r.out}`} />
              <T bold style={{ fontSize: 13 }}>{ARTISANS[r.out].name}</T>
              <T style={styles.line}>개당 {ARTISANS[r.out].price}G · {r.nights}일</T>
              {r.needs.map((x) => (
                <View key={x.what} style={styles.need}>
                  <Sprite name={stuffSprite(x.what)} size={16} />
                  <T style={[styles.line, g.stock(x.what) < x.n && { color: '#b0452f' }]}>
                    {stuffName(x.what)} {x.n} (보유 {g.stock(x.what)})
                  </T>
                </View>
              ))}
              {owned && (
                <View style={{ alignSelf: 'stretch', marginTop: 4 }}>
                  <YellowButton label={n ? `${n}개 만들기` : '재료 부족'} onPress={() => n > 0 && g.loadMachine(m, r.out) && onClose()} />
                </View>
              )}
            </View>
          )
        })}
      </View>
      {!owned && (
        <View style={{ alignSelf: 'stretch' }}>
          <YellowButton label={g.gold >= price ? `${price}G로 들이기` : `골드가 부족해요 (${price}G)`} onPress={() => (g.gold >= price ? g.buyMachine(m) && onClose() : onClose())} />
        </View>
      )}
      <T style={styles.note}>
        한 번에 최대 {MILL_BATCH}개까지 만들어요. 재료는 창고의 일반 등급만 써요. 다 되면 기계를 눌러 꺼내세요.
      </T>
    </Modal>
  )
}

/* ---------- 성섬 ---------- */

/** 게시판에 붙는 의뢰서 세 장 (밑동). */
const DECREE_AT: [number, number][] = [
  [219, 189],
  [240, 189],
  [261, 189],
]
const SCROLL_W = 14 * PX
const SCROLL_H = 18 * PX

export const needName = (x: Need) => (x.kind === 'produce' ? `${PRODUCE[x.id].name}${x.grade ? ` (${GRADES[x.grade].label})` : ''}` : x.kind === 'ore' ? ORES[x.id].name : x.kind === 'art' ? ARTISANS[x.id].name : palRecipe(x.id).name)
export const needSprite = (x: Need): SpriteName => (x.kind === 'produce' ? (x.grade ? (gradeId(x.id, x.grade) as SpriteName) : x.id) : x.kind === 'ore' ? `ore_${x.id}` : x.kind === 'art' ? `art_${x.id}` : `rc_${x.id}`)
export const canFulfill = (g: FarmGame, d: Decree) => d.needs.every((x) => g.needHave(x) >= x.n)

function Scroll({ from, ready, floats, onPress, label }: { from: Royal; ready: boolean; floats: Float[]; onPress: () => void; label: string }) {
  const reduce = useReducedMotion()
  const sway = useSharedValue(0)
  useEffect(() => {
    if (ready && !reduce) sway.value = withSequence(withTiming(1, { duration: 160 }), withTiming(0, { duration: 200 }))
  }, [ready, reduce, sway])
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: -snap(sway.value * 3 * PX) }] }))
  return (
    <View style={{ width: SCROLL_W, height: SCROLL_H }} pointerEvents="box-none">
      <Pressable onPress={onPress} hitSlop={6} accessibilityRole="button" accessibilityLabel={label} style={StyleSheet.absoluteFill}>
        <Animated.View style={a}>
          <Sprite name={`decree_${from}`} size={SCROLL_W} style={{ width: SCROLL_W, height: SCROLL_H }} />
        </Animated.View>
      </Pressable>
      {ready && <View style={styles.ready} pointerEvents="none" />}
      {floats.map((f) => f.fx && <Effect key={`fx${f.id}`} name={f.fx} x={SCROLL_W / 2} y={SCROLL_H} />)}
      {floats.map((f) => (
        <FloatText key={f.id} f={f} />
      ))}
    </View>
  )
}

/** 왕과 여왕이 그날 정원을 돌아다닐 확률. */
const ROYAL_WALK_CHANCE = 0.2
/** 날짜마다 정해지는 0~1 (다시 그려도 같은 값). */
const dayRoll = (day: number, salt: number) => {
  const v = Math.sin(day * 12.9898 + salt * 78.233) * 43758.5453
  return v - Math.floor(v)
}

/** 성섬 왕실 사람: 길을 걷다가 누르면 한마디, 꾹 누르면 친해지기 창. */
function RoyalWalker({ g, who, cx, cy, start, onFriend }: { g: FarmGame; who: 'king' | 'queen' | 'prince'; cx: number; cy: number; start: number; onFriend: (id: PersonId, line: string) => void }) {
  const npc = useNpc()
  const { say, speak } = useTalk(g, who)
  return (
    <Walker cx={cx} cy={cy} route={startAt(ROUTES.castle, start)} sheet={npc(`pal_${who}`, royalWalks[who])} tall={24} label={personName(who)} onPress={speak} onLongPress={() => onFriend(who, say?.text ?? speak())}>
      {say && <Bubble id={who} text={say.text} n={say.n} />}
    </Walker>
  )
}

/** 성문 근위병 (성 그림 속 두 줄): 누르면 한마디, 꾹 누르면 친해지기 창. */
function Gate({ g, cx, cy, onFriend }: { g: FarmGame; cx: number; cy: number; onFriend: (id: PersonId, line: string) => void }) {
  const { say, speak } = useTalk(g, 'gate')
  return (
    <>
      {[203, 254].map((x) => {
        const p = at(cx, cy, x, 98)
        return (
          <Pressable key={x} onPress={speak} onLongPress={() => onFriend('gate', say?.text ?? speak())} delayLongPress={400} accessibilityRole="button" accessibilityLabel={`${personName('gate')}에게 말 걸기`} style={{ position: 'absolute', left: p.left, top: p.top, width: 23 * PX, height: 37 * PX, zIndex: 98 + 37 }}>
            {x === 203 && <Above style={{ left: p.left, top: p.top, width: 23 * PX, height: 37 * PX }}>{say && <Bubble id="gate" text={say.text} n={say.n} width={170} />}</Above>}
          </Pressable>
        )
      })}
    </>
  )
}

export function Castle({ g, scene, cx, cy, disabled, onDecree, onFriend }: { g: FarmGame; scene: Scene; cx: number; cy: number; disabled: boolean; onDecree: (slot: number) => void; onFriend: (id: PersonId, line: string) => void }) {
  const frame = backdropFrame(cx, cy)
  const { decrees, favor } = g.extras.castle
  const rank = rankOf(favor)
  const next = RANKS[rank + 1]
  const tally = at(cx, cy, 240, 214)
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={disabled ? 'none' : 'box-none'}>
      <Backdrop island="castle" scene={scene} cx={cx} cy={cy} />
      <View style={frame} pointerEvents="none">
        <SkyLife rain={g.rain} />
        {/* 성이 장면보다 높아서 그림이 위로 CASTLE_UP 만큼 더 길다. */}
        <IsleFront island="castle" style={{ position: 'absolute', left: 0, right: 0, top: -CASTLE_UP, height: BG_H + CASTLE_UP }} />
        <Breeze island="castle" scene={scene} rain={g.rain} />
      </View>
      <Gate g={g} cx={cx} cy={cy} onFriend={onFriend} />
      <Walker cx={cx} cy={cy} route={ROUTES.castle} skin={g.extras.skin} />
      <WorldHost />
      <GuardRelief cx={cx} cy={cy} />
      {/* 왕자는 늘 정원을 돌아다니고, 왕과 여왕은 날마다 각각 20% 확률로 나온다. */}
      {(['king', 'queen', 'prince'] as const).filter((who) => met(who, g.fame) && (who === 'prince' || dayRoll(g.day, who === 'king' ? 1 : 2) < ROYAL_WALK_CHANCE)).map((who, k) => (
        <RoyalWalker key={who} g={g} who={who} cx={cx} cy={cy} start={k + 1} onFriend={onFriend} />
      ))}
      <Crowd island="castle" g={g} cx={cx} cy={cy} onFriend={onFriend} />
      {decrees.map((d, i) => {
        const p = at(cx, cy, ...DECREE_AT[i])
        if (!d) return null
        return (
          <View key={d.id} style={{ position: 'absolute', left: p.left - SCROLL_W / 2, top: p.top - SCROLL_H, zIndex: DECREE_AT[i][1] }} pointerEvents="box-none">
            <Scroll from={d.from ?? 'king'} ready={canFulfill(g, d)} label={`${ROYALS[d.from ?? 'king'].name}의 의뢰`} floats={g.floats.filter((f) => f.idx === DECREE_FLOAT + i)} onPress={() => onDecree(i)} />
          </View>
        )
      })}
      <View style={[styles.tally, { left: tally.left - 150, top: tally.top - 4, zIndex: 1000 }]} pointerEvents="none">
        <View style={[styles.tag, { backgroundColor: 'rgba(40,52,110,0.9)' }]}>
          <T bold style={styles.tagText}>
            작위 「{RANKS[rank].title}」 · 신임 {favor}
            {next ? ` / ${next.favor} (다음: ${next.title})` : ' (최고 작위)'}
          </T>
          {decrees.every((d) => !d) && <T bold style={styles.tagText}>· 새 의뢰는 내일 아침에 붙어요</T>}
        </View>
      </View>
    </View>
  )
}

/** 왕실 의뢰 한 장: 바칠 것과 상. */
export function DecreeModal({ g, slot, onClose }: { g: FarmGame; slot: number; onClose: () => void }) {
  const d = g.extras.castle.decrees[slot]
  if (!d) return null
  const ok = canFulfill(g, d)
  const from = d.from ?? 'king'
  return (
    <Modal maxWidth={380} onClose={onClose}>
      <View style={styles.royal}>
        <View style={styles.frame}>
          <Sprite name={`npc_${from}`} size={72} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <T bold style={{ fontSize: 16, color: '#5a4024' }}>{ROYALS[from].name}의 의뢰</T>
          <T style={{ fontSize: 13, lineHeight: 19, color: '#6b5a3e' }}>“{royalAsk(d)}”</T>
        </View>
      </View>
      <View style={{ alignSelf: 'stretch', gap: 4 }}>
        {d.needs.map((x, i) => {
          const have = g.needHave(x)
          return (
            <View key={i} style={styles.needRow}>
              <Sprite name={needSprite(x)} size={24} />
              <T bold style={{ flex: 1, fontSize: 13, color: colors.text }}>{needName(x)}</T>
              <T bold style={{ fontSize: 13, color: have >= x.n ? '#4f8a2a' : '#b0452f' }}>
                {Math.min(have, x.n)} / {x.n}
              </T>
            </View>
          )
        })}
      </View>
      <T bold style={{ fontSize: 13, color: '#5a4024' }}>
        상: {d.gold}G · 신임 +{d.favor}
        {d.diamonds ? ` · 💎${d.diamonds}` : ''}
      </T>
      <T style={styles.line}>게시판에서 {d.daysLeft}일 더 기다려요 (처음 {DECREE_DAYS}일)</T>
      <View style={{ alignSelf: 'stretch' }}>
        <YellowButton label={ok ? '바치기' : '아직 모자라요'} onPress={() => (ok ? g.fulfill(slot) && onClose() : onClose())} />
      </View>
    </Modal>
  )
}

/** 광장 오른쪽 뒤에 매어 둔 성섬행 열기구. */
export function PlazaBalloon({ x, y, open, onPress }: { x: number; y: number; open: boolean; onPress: () => void }) {
  const reduce = useReducedMotion()
  const t = useLoop(4200, !reduce)
  const bob = useAnimatedStyle(() => ({ transform: [{ translateY: snap(Math.sin(t.value * Math.PI * 2) * 2 * PX) }] }))
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={open ? '열기구 타고 성섬으로' : '성섬행 열기구'} style={{ position: 'absolute', left: x - 14 * PX, top: y - 44 * PX, width: 28 * PX, height: 44 * PX }}>
      <Animated.View style={bob}>
        <Image source={balloonArt} contentFit="fill" style={{ width: 28 * PX, height: 44 * PX }} />
      </Animated.View>
      <View style={styles.balloonTag} pointerEvents="none">
        <View style={[styles.tag, { backgroundColor: open ? '#2c4a94' : 'rgba(120,96,70,0.9)' }]}>
          <T bold numberOfLines={1} style={styles.tagText}>{open ? '성섬' : '성섬 열기구'}</T>
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  royal: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch' },
  frame: { padding: 3, backgroundColor: '#fff3d6', borderWidth: 3, borderColor: '#c8902a' },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 4, paddingVertical: 1, backgroundColor: 'rgba(58,32,34,0.85)' },
  tagText: { fontSize: 10, color: '#ffffff' },
  under: { position: 'absolute', top: MACH_H + 2, left: -30, right: -30, alignItems: 'center' },
  tally: { position: 'absolute', width: 300, alignItems: 'center' },
  bubble: { position: 'absolute', top: -26, padding: 2, backgroundColor: '#fff9e9', borderWidth: 2, borderColor: '#4a2a2c' },
  shadow: { position: 'absolute', left: 4 * PX, right: 4 * PX, bottom: -PX, height: 2 * PX, backgroundColor: 'rgba(74,42,44,0.25)' },
  card: { flex: 1, alignItems: 'center', gap: 2, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff3d6', padding: 8 },
  need: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  needRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: '#fff3d6', borderWidth: 2, borderColor: '#d6c39a' },
  line: { fontSize: 11, color: colors.muted, textAlign: 'center' },
  note: { fontSize: 12, lineHeight: 18, color: '#6b5a3e', textAlign: 'center' },
  ready: { position: 'absolute', right: -4, top: -4, width: 10, height: 10, backgroundColor: '#5ac84a', borderWidth: 2, borderColor: '#fff6ea' },
  balloonTag: { position: 'absolute', top: 44 * PX + 2, left: -30, right: -30, alignItems: 'center' },
})
