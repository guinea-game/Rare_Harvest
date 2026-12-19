import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native'
import { CROPS, DRAG_MAX, DRAG_UNLOCK_LEVEL, dragSlotCost, type TOOLS, type CropId, type Tool } from '../game/data'
import { inSeason } from '../game/shop'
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
}: {
  label: string
  onPress: () => void
  unit: number
  bg?: string
  ribbonBg?: string
  children: ReactNode
  /** 새 소식 점 (파스텔 주황, 오른쪽 위). */
  dot?: boolean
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
      {dot && <View style={styles.dot} pointerEvents="none" accessibilityLabel="새 소식" />}
      <Ribbon label={label} bg={ribbonBg} />
    </Pressable>
  )
}

export type DragProps = {
  /** 다이아를 처음 캐기 전엔 숨긴다. */
  visible: boolean
  slots: number
  on: boolean
  diamonds: number
  onToggle: () => void
  onUpgrade: () => void
}

/** 툴바 왼쪽 바깥: 드래그 농사 (Lv.10 해금, 다이아로 칸 늘리기, 켜고 끄기). */
function DragPanel({ slots, on, diamonds, onToggle, onUpgrade }: DragProps) {
  const locked = slots === 0
  const cost = locked ? null : dragSlotCost(slots)
  const canUpgrade = cost !== null
  return (
    <Trim lip={4} style={styles.drag}>
      {locked ? (
        <View style={styles.dragHead}>
          <Icon name="drag" size={24} style={{ opacity: 0.6 }} />
          <T bold style={styles.dragTitle}>드래그 농사</T>
          <T style={{ fontSize: 9, color: '#d8c3a4' }}>Lv.{DRAG_UNLOCK_LEVEL} 해금</T>
        </View>
      ) : (
        <Pressable onPress={onToggle} accessibilityRole="switch" accessibilityState={{ checked: on }} accessibilityLabel={`드래그 농사 ${on ? '켜짐' : '꺼짐'}, 한 번에 ${slots}칸`} style={styles.dragHead}>
          <Icon name="drag" size={24} style={{ opacity: on ? 1 : 0.6 }} />
          <T bold style={styles.dragTitle}>드래그</T>
          <View style={[styles.dragSwitch, on && styles.dragSwitchOn]}>
            <T bold style={{ fontSize: 9, color: on ? '#24440a' : '#5a4636' }}>{on ? 'ON' : 'OFF'}</T>
          </View>
        </Pressable>
      )}
      {!locked && (
        <View style={styles.pips} accessibilityLabel={`${slots} / ${DRAG_MAX}칸`}>
          {Array.from({ length: DRAG_MAX }, (_, i) => (
            <View key={i} style={[styles.pip, i < slots && styles.pipOn]} />
          ))}
          <T style={{ fontSize: 9, color: '#f3e3c4', marginLeft: 2 }}>{slots}칸</T>
        </View>
      )}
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
  tools: typeof TOOLS
  tool: Tool
  setTool: (t: Tool) => void
  season: string
  readyCount: number
  onSleep: () => void
  unit: number
  width: number
}

/** 씨앗 칸은 3칸만 보이고, 더 있으면 가로로 스크롤한다. */
const SEED_SLOTS = 3
const GAP = 3

type ToolDef = (typeof TOOLS)[number]

/** ripe: 지금이 제철인 작물. */
function ToolButton({ t, on, onPress, width, ripe }: { t: ToolDef; on: boolean; onPress: () => void; width?: number; ripe?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      accessibilityLabel={`${t.label}, 기력 ${t.cost}${ripe ? ', 제철' : ''}`}
      style={[styles.toolOuter, width ? { width, flexGrow: 0, flexShrink: 0, flexBasis: width } : null, on && styles.toolOuterOn]}
    >
      <Trim trim={on ? 2 : 0} trimColor="#fff6ad" lip={on ? 2 : 0} ink={on ? '#7b3a1d' : '#a8703c'} style={[styles.tool, on ? styles.toolOn : styles.toolOff]}>
        <Sprite name={t.id} style={styles.toolIcon} />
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

/** 씨앗 묶음: 3칸 너비, 넘치면 가로 스크롤 + 양 끝 ‹ › 표시. 고른 씨앗이 안 보이면 그 칸까지 스크롤한다. */
function SeedStrip({ seeds, tool, setTool, season }: { seeds: ToolDef[]; tool: Tool; setTool: (t: Tool) => void; season: string }) {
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
              seeds.map((t) => <ToolButton key={t.id} t={t} on={tool === t.id} onPress={() => setTool(t.id)} width={itemW} ripe={inSeason(t.id as CropId, season)} />)}
          </ScrollView>
          {x > 2 && (
            <Pressable onPress={() => scrollBy(-1)} accessibilityRole="button" accessibilityLabel="이전 씨앗" style={[styles.more, { left: -2 }]}>
              <T bold style={styles.moreText}>‹</T>
            </Pressable>
          )}
          {x < maxX - 2 && (
            <Pressable onPress={() => scrollBy(1)} accessibilityRole="button" accessibilityLabel="다음 씨앗" style={[styles.more, { right: -2 }]}>
              <T bold style={styles.moreText}>›</T>
            </Pressable>
          )}
        </>
      ) : (
        <View style={{ flex: 1, flexDirection: 'row', gap: GAP }}>
          {seeds.map((t) => (
            <ToolButton key={t.id} t={t} on={tool === t.id} onPress={() => setTool(t.id)} ripe={inSeason(t.id as CropId, season)} />
          ))}
        </View>
      )}
    </View>
  )
}

export function SleepButton({ unit, onPress }: { unit: number; onPress: () => void }) {
  return (
    <BadgeButton label="하루 마치기" onPress={onPress} unit={unit} bg="#4f5487" ribbonBg="#545586">
      <Icon name="moon" size={48} />
    </BadgeButton>
  )
}

export default function Toolbar({ drag, tools, tool, setTool, season, readyCount, onSleep, unit, width }: Props) {
  // CSS: .tool-grid { width: min(70%, 114dvh); max-width: calc(100% - 168px) }
  const gridWidth = Math.min(width * 0.7, width - 168, 445)
  // 괭이 | 씨앗 (3칸, 스크롤) | 물뿌리개 · 비료 · 낫
  const hoe = tools.filter((t) => t.id === 'hoe')
  const seeds = tools.filter((t) => t.id in CROPS)
  const care = tools.filter((t) => t.id !== 'hoe' && !(t.id in CROPS))
  return (
    <View style={styles.bar} pointerEvents="box-none">
      {drag.visible && (
        <View style={styles.dragWrap}>
          <DragPanel {...drag} />
        </View>
      )}
      {readyCount > 0 && (
        <Pressable
          onPress={() => setTool('sickle')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.readyWrap, drag.visible && { bottom: 94 }, pressed && { transform: [{ scale: 0.96 }] }]}
        >
          <Trim lip={4} style={styles.ready}>
            <T bold style={styles.readyText}>수확 가능 {readyCount}</T>
          </Trim>
        </Pressable>
      )}

      <Trim corner={2} lip={4} style={[styles.grid, { width: gridWidth }]}>
        <View style={{ flex: hoe.length, flexDirection: 'row' }}>
          {hoe.map((t) => (
            <ToolButton key={t.id} t={t} on={tool === t.id} onPress={() => setTool(t.id)} />
          ))}
        </View>
        <Divider />
        <SeedStrip seeds={seeds} tool={tool} setTool={setTool} season={season} />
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

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end' },
  badge: { alignItems: 'center' },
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
  readyWrap: { position: 'absolute', left: 0, bottom: 0 },
  dragWrap: { position: 'absolute', left: 0, bottom: 0 },
  drag: { width: 116, gap: 4, padding: 8, backgroundColor: '#795137' },
  dragHead: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dragTitle: { fontSize: 11, color: '#fff6da', textShadowColor: '#503427', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  dragSwitch: { marginLeft: 'auto', paddingHorizontal: 4, paddingVertical: 1, backgroundColor: '#c9b48a' },
  dragSwitchOn: { backgroundColor: '#9fd86a' },
  pips: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  pip: { width: 8, height: 8, borderWidth: 2.5, borderColor: '#3e2818', backgroundColor: '#5a3f2b' },
  pipOn: { backgroundColor: '#ffd86a' },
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
