import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native'
import { CROPS, DRAG_UNLOCK_LEVEL, dragSlotCost, type TOOLS, type CropId, type SpriteName, type Tool } from '../game/data'
import { DIG_COST, FRUITS, PICK_COST, PRUNE_COST, TREE_PRICE, fruitsAt, type FruitId } from '../game/orchard'
import { inSeason } from '../game/shop'
import { BAITS, BAIT_IDS, PULL_COST, type BaitId } from '../game/fishery'
import type { OrchardTool } from './Orchard'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated'
import Medallion from './Medallion'
import Sprite, { Icon } from './Sprite'
import T from './T'
import Trim from './Trim'

export function Ribbon({ label, bg = '#895335' }: { label: string; bg?: string }) {
  return (
    <Trim trim={0} style={[styles.ribbon, { backgroundColor: bg }]}>
      <T bold numberOfLines={1} style={styles.ribbonText}>
        {label}
      </T>
    </Trim>
  )
}

/** Medallion + ribbon button (journal tabs and "하루 마치기"). */
export function BadgeButton({
  label,
  onPress,
  unit,
  bg,
  ribbonBg,
  children,
  dot,
  ring,
}: {
  label: string
  onPress: () => void
  unit: number
  bg?: string
  ribbonBg?: string
  children: ReactNode
  /** 새 소식 점 (파스텔 주황, 오른쪽 위). */
  dot?: boolean
  /** 눈에 띄는 노란 테두리 (눌러 보라는 안내). 깜빡인다. */
  ring?: boolean
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.badge, pressed && { transform: [{ scale: 0.95 }] }]}
    >
      <Medallion size={unit} bg={bg}>
        {children}
      </Medallion>
      {ring && <HintRing size={unit} />}
      {dot && <View style={styles.dot} pointerEvents="none" accessibilityLabel="새 소식" />}
      <Ribbon label={label} bg={ribbonBg} />
    </Pressable>
  )
}

export type DragProps = {
  /** 다이아를 처음 캐기 전엔 숨긴다. */
  visible: boolean
  slots: number
  diamonds: number
  onUpgrade: () => void
}

/** 툴바 왼쪽 바깥: 드래그 농사 (Lv.10 해금, 다이아로 칸 늘리기). */
function DragPanel({ slots, diamonds, onUpgrade }: DragProps) {
  const locked = slots === 0
  const cost = locked ? null : dragSlotCost(slots)
  const canUpgrade = cost !== null
  return (
    <Trim lip={4} style={styles.drag}>
      <View style={styles.dragHead}>
        <Icon name="drag" size={20} style={{ opacity: locked ? 0.6 : 1 }} />
        <T bold style={styles.dragTitle}>{locked ? `Lv.${DRAG_UNLOCK_LEVEL} 해금` : `드래그 ${slots}칸`}</T>
      </View>
      {canUpgrade && (
        <Pressable
          onPress={onUpgrade}
          accessibilityRole="button"
          accessibilityLabel={`한 칸 늘리기, 다이아 ${cost}개`}
          style={({ pressed }) => [styles.dragBuy, diamonds < (cost ?? 0) && styles.dragBuyPoor, pressed && { transform: [{ translateY: 1 }] }]}
        >
          <Icon name="gem" size={16} />
          <T bold style={{ fontSize: 10, color: diamonds < (cost ?? 0) ? '#8a7a68' : '#2c1d0e' }}>
            {cost} +1칸
          </T>
        </Pressable>
      )}
    </Trim>
  )
}

type Props = {
  drag: DragProps
  tools: ToolDef[]
  tool: Tool
  setTool: (t: Tool) => void
  season: string
  readyCount: number
  onSleep: () => void
  unit: number
  width: number
  /** 왼쪽 맨 위에 놓는 창고 버튼. */
  bag?: ReactNode
}

/** 씨앗 칸은 3칸만 보이고, 더 있으면 가로로 스크롤한다. */
const SEED_SLOTS = 3
const GAP = 3

/** sprite: 강화한 도구 그림. */
export type ToolDef = (typeof TOOLS)[number] & { sprite?: SpriteName }
/** 도구 칸 하나. price: 골드도 드는 칸 (묘목 · 미끼). */
type Slot = { id: string; label: string; cost: number; sprite?: SpriteName; price?: number }

/** ripe: 지금이 제철인 작물. */
function ToolButton({ t, on, onPress, width, ripe }: { t: Slot; on: boolean; onPress: () => void; width?: number; ripe?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      accessibilityLabel={`${t.label}, ${[t.price ? `${t.price}G` : '', t.cost ? `기력 ${t.cost}` : ''].filter(Boolean).join(' · ')}${ripe ? ', 제철' : ''}`}
      style={[styles.toolOuter, width ? { width, flexGrow: 0, flexShrink: 0, flexBasis: width } : null, on && styles.toolOuterOn]}
    >
      <Trim trim={on ? 2 : 0} trimColor="#fff6ad" lip={on ? 2 : 0} ink={on ? '#7b3a1d' : '#a8703c'} style={[styles.tool, on ? styles.toolOn : styles.toolOff]}>
        <Sprite name={t.sprite ?? (t.id as SpriteName)} style={styles.toolIcon} />
        <T bold={on} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={styles.toolLabel}>
          {t.label}
        </T>
      </Trim>
      {ripe && (
        <View style={styles.ripe} pointerEvents="none">
          <T bold style={{ fontSize: 8, color: '#ffffff' }}>제철</T>
        </View>
      )}
    </Pressable>
  )
}

function Divider() {
  return <View style={styles.divider} />
}

/** 씨앗 · 묘목 묶음: 3칸 너비, 넘치면 가로 스크롤 + 양 끝 ‹ › 표시. 고른 칸이 안 보이면 그 칸까지 스크롤한다. what: 넘기기 버튼 이름 (씨앗 · 묘목). */
function SeedStrip({ seeds, tool, setTool, ripe, what = '씨앗' }: { seeds: Slot[]; tool: string; setTool: (id: string) => void; ripe: (id: string) => boolean; what?: string }) {
  const [boxW, setBoxW] = useState(0)
  const [x, setX] = useState(0)
  const ref = useRef<ScrollViewInstance>(null)
  const scrolls = seeds.length > SEED_SLOTS
  const itemW = boxW ? (boxW - GAP * (SEED_SLOTS - 1)) / SEED_SLOTS : 0
  const maxX = Math.max(0, seeds.length * (itemW + GAP) - GAP - boxW)

  const selected = seeds.findIndex((t) => t.id === tool)
  useEffect(() => {
    if (!scrolls || !itemW || selected < 0) return
    const left = selected * (itemW + GAP)
    if (left < x) ref.current?.scrollTo({ x: left, animated: true })
    else if (left + itemW > x + boxW) ref.current?.scrollTo({ x: left + itemW - boxW, animated: true })
    // 고른 씨앗이 바뀔 때만 따라간다 (스크롤 위치 x 는 일부러 제외).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, scrolls, itemW, boxW])

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setX(e.nativeEvent.contentOffset.x)

  // 마우스 휠/드래그로 끌기 힘든 환경(데스크톱)을 위한 클릭 이동. 한 번에 보이는 칸 수(SEED_SLOTS)만큼 넘어간다.
  const page = (itemW + GAP) * SEED_SLOTS
  const scrollBy = (dir: -1 | 1) => ref.current?.scrollTo({ x: Math.max(0, Math.min(maxX, x + dir * page)), animated: true })

  return (
    <View style={{ flex: Math.min(seeds.length, SEED_SLOTS) }} onLayout={(e) => setBoxW(e.nativeEvent.layout.width)}>
      {scrolls ? (
        <>
          <ScrollView
            ref={ref}
            horizontal
            showsHorizontalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={32}
            snapToInterval={itemW + GAP}
            decelerationRate="fast"
            style={styles.seedScroll}
            contentContainerStyle={styles.seedContent}
          >
            {itemW > 0 &&
              seeds.map((t) => <ToolButton key={t.id} t={t} on={tool === t.id} onPress={() => setTool(t.id)} width={itemW} ripe={ripe(t.id)} />)}
          </ScrollView>
          {x > 2 && (
            <Pressable onPress={() => scrollBy(-1)} accessibilityRole="button" accessibilityLabel={`이전 ${what}`} style={[styles.more, { left: -2 }]}>
              <T bold style={styles.moreText}>‹</T>
            </Pressable>
          )}
          {x < maxX - 2 && (
            <Pressable onPress={() => scrollBy(1)} accessibilityRole="button" accessibilityLabel={`다음 ${what}`} style={[styles.more, { right: -2 }]}>
              <T bold style={styles.moreText}>›</T>
            </Pressable>
          )}
        </>
      ) : (
        <View style={{ flex: 1, flexDirection: 'row', gap: GAP }}>
          {seeds.map((t) => (
            <ToolButton key={t.id} t={t} on={tool === t.id} onPress={() => setTool(t.id)} ripe={ripe(t.id)} />
          ))}
        </View>
      )}
    </View>
  )
}

/** 처음 기력이 바닥났을 때 '하루 마치기'를 가리키라는 신호. 게임 화면이 내려준다. */
export const SleepHint = createContext(false)

/** 버튼을 두르는 노란 테두리: 진한 갈색 바깥선에 노랑 ↔ 흰색으로 깜빡인다. */
function HintRing({ size }: { size: number }) {
  const v = useSharedValue(0)
  const still = useReducedMotion()
  useEffect(() => {
    if (still) return
    v.value = withRepeat(withTiming(1, { duration: 700 }), -1, true)
  }, [v, still])
  const blink = useAnimatedStyle(() => ({ borderColor: v.value < 0.5 ? '#ffe03a' : '#fffbe0' }))
  return (
    <View pointerEvents="none" style={[styles.ringOut, { width: size + 14, height: size + 14 }]}>
      <Animated.View style={[styles.ring, blink]} />
    </View>
  )
}

/** 버튼 위에서 아래를 가리키며 띠용띠용 튀는 노란 화살표. */
function HintArrow() {
  const y = useSharedValue(0)
  const still = useReducedMotion()
  useEffect(() => {
    if (still) return
    y.value = withRepeat(withSequence(withTiming(-10, { duration: 260 }), withSpring(0, { damping: 4, stiffness: 320 })), -1)
  }, [y, still])
  const bounce = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }))
  return (
    <Animated.View pointerEvents="none" style={[styles.arrow, bounce]}>
      <View style={[styles.arrowPart, { width: 14, height: 12, borderTopWidth: 3 }]}>
        <View style={[styles.arrowLit, { width: 2 }]} />
        <View style={[styles.arrowShade, { width: 3 }]} />
      </View>
      {[30, 24, 18, 12, 6].map((w) => (
        <View key={w} style={[styles.arrowPart, { width: w, height: 4 }]}>
          {w > 6 && <View style={[styles.arrowLit, { width: w > 12 ? 3 : 2 }]} />}
          {w > 6 && <View style={[styles.arrowShade, { width: w > 12 ? 4 : 2 }]} />}
        </View>
      ))}
    </Animated.View>
  )
}

export function SleepButton({ unit, onPress }: { unit: number; onPress: () => void }) {
  const hint = useContext(SleepHint)
  return (
    <View>
      <BadgeButton label="하루 마치기" onPress={onPress} unit={unit} bg="#4f5487" ribbonBg="#545586" ring={hint}>
        <Icon name="moon" size={48} />
      </BadgeButton>
      {hint && <HintArrow />}
    </View>
  )
}

export default function Toolbar({ drag, tools, tool, setTool, season, readyCount, onSleep, unit, width, bag }: Props) {
  // CSS: .tool-grid { width: min(70%, 114dvh); max-width: calc(100% - 168px) }
  const gridWidth = Math.min(width * 0.7, width - 168, 445)
  // 괭이 | 씨앗 (3칸, 스크롤) | 물뿌리개 · 비료 · 낫
  const hoe = tools.filter((t) => t.id === 'hoe')
  const seeds = tools.filter((t) => t.id in CROPS)
  const care = tools.filter((t) => t.id !== 'hoe' && !(t.id in CROPS))
  return (
    <View style={styles.bar} pointerEvents="box-none">
      <View style={styles.left} pointerEvents="box-none">
        {bag}
        {readyCount > 0 && (
          <Pressable
            onPress={() => setTool('sickle')}
            accessibilityRole="button"
            style={({ pressed }) => pressed && { transform: [{ scale: 0.96 }] }}
          >
            <Trim lip={4} style={styles.ready}>
              <T bold style={styles.readyText}>수확 가능 {readyCount}</T>
            </Trim>
          </Pressable>
        )}
        {drag.visible && <DragPanel {...drag} />}
      </View>

      <Trim corner={2} lip={4} style={[styles.grid, { width: gridWidth }]}>
        <View style={{ flex: hoe.length, flexDirection: 'row' }}>
          {hoe.map((t) => (
            <ToolButton key={t.id} t={t} on={tool === t.id} onPress={() => setTool(t.id)} />
          ))}
        </View>
        <Divider />
        <SeedStrip seeds={seeds} tool={tool} setTool={(id) => setTool(id as Tool)} ripe={(id) => inSeason(id as CropId, season)} />
        <Divider />
        <View style={{ flex: care.length, flexDirection: 'row', gap: GAP }}>
          {care.map((t) => (
            <ToolButton key={t.id} t={t} on={tool === t.id} onPress={() => setTool(t.id)} />
          ))}
        </View>
      </Trim>

      <View style={styles.sleep}>
        <SleepButton unit={unit} onPress={onSleep} />
      </View>
    </View>
  )
}

const orchardTools = (pruneCost: number): Slot[] => [
  { id: 'shears', label: '가지치기', cost: pruneCost },
  { id: 'picker', label: '과일 따기', cost: PICK_COST },
]

/** 과수원 도구바: 키우는 순서대로 묘목 (3칸, 빈자리나 밑동을 누르면 바로 심는다) | 가지치기 · 과일 따기. */
export function OrchardToolbar({ tool, setTool, season, onSleep, unit, width, bag, level, drag, treePrice = TREE_PRICE, pruneCost = PRUNE_COST, plantCost = 2 }: { /** 농부 레벨: 풀린 묘목만 보인다. */ level: number; /** 드래그 농사 (밭과 같은 칸 수로 나무를 쓸어 심고 딴다). */ drag?: DragProps; treePrice?: number; pruneCost?: number; plantCost?: number; tool: OrchardTool; setTool: (t: OrchardTool) => void; season: string; onSleep: () => void; unit: number; width: number; bag?: ReactNode }) {
  const gridWidth = Math.min(width * 0.7, width - 168, 445)
  return (
    <View style={styles.bar} pointerEvents="box-none">
      <View style={styles.left} pointerEvents="box-none">
        {bag}
        {drag?.visible && <DragPanel {...drag} />}
      </View>
      <Trim corner={2} lip={4} style={[styles.grid, { width: gridWidth }]}>
        <View style={{ flex: 1 }}>
          <ToolButton t={{ id: 'shovel', label: '삽', cost: DIG_COST }} on={tool === 'shovel'} onPress={() => setTool('shovel')} />
        </View>
        <Divider />
        <SeedStrip seeds={fruitsAt(level).map((id) => ({ id, label: FRUITS[id].tree, cost: plantCost, price: treePrice }))} what="묘목" tool={tool} setTool={(id) => setTool(id as OrchardTool)} ripe={(id) => FRUITS[id as FruitId].season === season} />
        <Divider />
        <View style={{ flex: 2, flexDirection: 'row', gap: GAP }}>
          {orchardTools(pruneCost).map((t) => (
            <ToolButton key={t.id} t={t} on={tool === t.id} onPress={() => setTool(t.id as OrchardTool)} />
          ))}
        </View>
      </Trim>
      <View style={styles.sleep}>
        <SleepButton unit={unit} onPress={onSleep} />
      </View>
    </View>
  )
}

/** 어장 도구: 미끼를 골라 두고 빈 통발을 누르면 바로 넣는다 (없으면 사서). 통발 걷기는 물고기가 든 통발을 누를 때. */
export type FisheryTool = BaitId | 'net'
const fisheryTools = (pullCost: number): Slot[] => [{ id: 'net', label: '통발 걷기', cost: pullCost }]

/** 어장 도구바: 미끼 셋 (가진 수, 없으면 값) | 통발 걷기. */
export function FisheryToolbar({ tool, setTool, bait, onSleep, unit, width, bag, pullCost = PULL_COST, baitCost = 1 }: { pullCost?: number; baitCost?: number; tool: FisheryTool; setTool: (t: FisheryTool) => void; bait: Record<BaitId, number>; onSleep: () => void; unit: number; width: number; bag?: ReactNode }) {
  const gridWidth = Math.min(width * 0.7, width - 168, 445)
  const baits: Slot[] = BAIT_IDS.map((id) => {
    const p = BAITS[id].price
    return { id, label: `${BAITS[id].name} ${bait[id]}`, cost: baitCost, sprite: `bait_${id}` as SpriteName, price: bait[id] ? undefined : (p.gold ?? 0) || undefined }
  })
  return (
    <View style={styles.bar} pointerEvents="box-none">
      <View style={styles.left} pointerEvents="box-none">
        {bag}
      </View>
      <Trim corner={2} lip={4} style={[styles.grid, { width: gridWidth }]}>
        <SeedStrip seeds={baits} what="미끼" tool={tool} setTool={(id) => setTool(id as FisheryTool)} ripe={() => false} />
        <Divider />
        <View style={{ flex: 1, flexDirection: 'row', gap: GAP }}>
          {fisheryTools(pullCost).map((t) => (
            <ToolButton key={t.id} t={t} on={tool === t.id} onPress={() => setTool(t.id as FisheryTool)} />
          ))}
        </View>
      </Trim>
      <View style={styles.sleep}>
        <SleepButton unit={unit} onPress={onSleep} />
      </View>
    </View>
  )
}

export type RanchTool = 'hand' | 'hay' | 'tag' | 'knife'

/** 목장 도구바: 손 (쓰다듬기 · 거두기) | 건초 주기 | 이름 짓기 | 도축. */
export function RanchToolbar({ tool, setTool, hay, collectCost, onSleep, unit, width, bag }: { tool: RanchTool; setTool: (t: RanchTool) => void; hay: number; collectCost: number; onSleep: () => void; unit: number; width: number; bag?: ReactNode }) {
  const gridWidth = Math.min(width * 0.7, width - 168, 445)
  const tools: Slot[] = [
    { id: 'hand', label: '쓰다듬기', cost: collectCost, sprite: 'ranch_hand' },
    { id: 'hay', label: `건초 ${hay}`, cost: 0, sprite: 'hay' },
    { id: 'tag', label: '이름 짓기', cost: 0, sprite: 'ranch_tag' },
    { id: 'knife', label: '도축', cost: 0, sprite: 'ranch_knife' },
  ]
  return (
    <View style={styles.bar} pointerEvents="box-none">
      <View style={styles.left} pointerEvents="box-none">
        {bag}
      </View>
      <Trim corner={2} lip={4} style={[styles.grid, { width: gridWidth }]}>
        <View style={{ flex: 1, flexDirection: 'row', gap: GAP }}>
          {tools.map((t) => (
            <ToolButton key={t.id} t={t} on={tool === t.id} onPress={() => setTool(t.id as RanchTool)} />
          ))}
        </View>
      </Trim>
      <View style={styles.sleep}>
        <SleepButton unit={unit} onPress={onSleep} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end' },
  badge: { alignItems: 'center' },
  ringOut: { position: 'absolute', top: -7, borderWidth: 2, borderColor: '#4a2a10' },
  ring: { flex: 1, borderWidth: 4, borderColor: '#ffe03a' },
  arrow: { position: 'absolute', bottom: '100%', left: 0, right: 0, alignItems: 'center', marginBottom: 8 },
  arrowPart: { backgroundColor: '#ffe03a', borderLeftWidth: 3, borderRightWidth: 3, borderColor: '#4a2a10' },
  // 화살표 왼쪽은 빛을 받아 밝고 (하이라이트), 오른쪽은 그늘이 진다 (음영).
  arrowLit: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: '#fff7b8' },
  arrowShade: { position: 'absolute', right: 0, top: 0, bottom: 0, backgroundColor: '#e0a21a' },
  dot: {
    position: 'absolute',
    top: 0,
    right: -2,
    width: 12,
    height: 12,
    backgroundColor: '#ff8a3d',
    borderWidth: 2,
    borderColor: '#fff6ea',
  },
  ribbon: { zIndex: 1, alignSelf: 'stretch', marginTop: -8, paddingVertical: 3, paddingHorizontal: 8, alignItems: 'center' },
  ribbonText: { fontSize: 10, color: '#fff6da', textShadowColor: '#503427', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  grid: {
    flexDirection: 'row',
    alignItems: 'stretch',
    padding: 8,
    paddingBottom: 6,
    backgroundColor: '#b8743c',
  },
  toolOuter: { flex: 1 },
  divider: { width: 2, marginHorizontal: 5, marginVertical: 4, backgroundColor: '#7a4a24' },
  // 고른 칸이 살짝 떠오르는 효과가 잘리지 않게 위쪽 여유를 준다.
  seedScroll: { marginTop: -5, flexGrow: 0 },
  seedContent: { gap: GAP, paddingTop: 5 },
  more: {
    position: 'absolute',
    top: '50%',
    marginTop: -10,
    width: 16,
    height: 24,
    backgroundColor: '#603922',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreText: { fontSize: 14, lineHeight: 16, color: '#fff6da' },
  ripe: { position: 'absolute', left: 2, top: 2, paddingHorizontal: 2, backgroundColor: '#4f8a2a' },
  toolOuterOn: { transform: [{ translateY: -4 }] },
  tool: { alignItems: 'center', paddingTop: 2, paddingBottom: 4 },
  toolOff: { backgroundColor: '#fff5da' },
  toolOn: { backgroundColor: '#ffdb6c' },
  toolIcon: { marginBottom: -2 },
  toolLabel: { fontSize: 10 },
  sleep: { position: 'absolute', right: 0, bottom: 1 },
  left: { position: 'absolute', left: 0, bottom: 0, alignItems: 'flex-start', gap: 6 },
  drag: { gap: 4, padding: 6, backgroundColor: '#795137' },
  dragHead: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dragTitle: { fontSize: 11, color: '#fff6da', textShadowColor: '#503427', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  dragBuy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    borderWidth: 2.5,
    borderColor: '#3e2818',
    backgroundColor: '#ffd86a',
    paddingVertical: 2,
  },
  dragBuyPoor: { backgroundColor: '#d8c8ac' },
  ready: { backgroundColor: '#795137', paddingVertical: 7, paddingHorizontal: 10 },
  readyText: { fontSize: 11, color: '#fff6da', textShadowColor: '#503427', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
})
