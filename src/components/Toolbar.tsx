import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { CROPS, DRAG_MAX, DRAG_UNLOCK_COST, dragSlotCost, type TOOLS, type Tool } from '../game/data'
import { colors } from '../theme'
import Medallion from './Medallion'
import Sprite from './Sprite'
import T from './T'
import Trim from './Trim'

export function Ribbon({ label, bg = '#895335', overlap }: { label: string; bg?: string; overlap: number }) {
  return (
    <View style={[styles.ribbon, { backgroundColor: bg, marginTop: -overlap }]}>
      <T bold numberOfLines={1} style={styles.ribbonText}>
        {label}
      </T>
    </View>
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
  overlap = 0.18,
  pad,
  dot,
}: {
  label: string
  onPress: () => void
  unit: number
  bg?: string
  ribbonBg?: string
  children: ReactNode
  overlap?: number
  pad?: number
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
      <Medallion size={unit} bg={bg} pad={pad}>
        {children}
      </Medallion>
      {dot && <View style={styles.dot} pointerEvents="none" accessibilityLabel="새 소식" />}
      <Ribbon label={label} bg={ribbonBg} overlap={unit * overlap} />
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

function DragIcon({ color }: { color: string }) {
  return (
    <Svg viewBox="0 0 32 32" width={22} height={22}>
      <Path d="M4 22 C10 12 20 10 28 12" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeDasharray="1 5" />
      <Path d="M22 7 L28 12 L22 17" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M6 26 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0" fill={color} />
    </Svg>
  )
}

/** 툴바 왼쪽 바깥: 드래그 농사 (다이아로 해금 · 칸 늘리기, 켜고 끄기). */
function DragPanel({ slots, on, diamonds, onToggle, onUpgrade }: DragProps) {
  const locked = slots === 0
  const cost = locked ? DRAG_UNLOCK_COST : dragSlotCost(slots)
  const canUpgrade = cost !== null
  return (
    <Trim radius={12} style={styles.drag}>
      {locked ? (
        <View style={styles.dragHead}>
          <DragIcon color="#d8c3a4" />
          <T bold style={styles.dragTitle}>드래그 농사</T>
        </View>
      ) : (
        <Pressable onPress={onToggle} accessibilityRole="switch" accessibilityState={{ checked: on }} accessibilityLabel={`드래그 농사 ${on ? '켜짐' : '꺼짐'}, 한 번에 ${slots}칸`} style={styles.dragHead}>
          <DragIcon color={on ? '#bff08a' : '#d8c3a4'} />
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
          accessibilityLabel={`${locked ? '해금' : '한 칸 늘리기'}, 다이아 ${cost}개`}
          style={({ pressed }) => [styles.dragBuy, diamonds < (cost ?? 0) && styles.dragBuyPoor, pressed && { transform: [{ translateY: 1 }] }]}
        >
          <Sprite name="diamond" style={{ width: 14, height: 14 }} />
          <T bold style={{ fontSize: 10, color: diamonds < (cost ?? 0) ? '#8a7a68' : '#2c1d0e' }}>
            {cost} {locked ? '해금' : '+1칸'}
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
  readyCount: number
  onSleep: () => void
  unit: number
  width: number
}

/** 씨앗 칸은 3칸만 보이고, 더 있으면 가로로 스크롤한다. */
const SEED_SLOTS = 3
const GAP = 3

type ToolDef = (typeof TOOLS)[number]

function ToolButton({ t, on, onPress, width }: { t: ToolDef; on: boolean; onPress: () => void; width?: number }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      accessibilityLabel={`${t.label}, 기력 ${t.cost}`}
      style={[styles.toolOuter, width ? { width, flexGrow: 0, flexShrink: 0, flexBasis: width } : null, on && styles.toolOuterOn]}
    >
      <View style={[styles.tool, on ? styles.toolOn : styles.toolOff]}>
        <Sprite name={t.id} style={styles.toolIcon} />
        <T bold={on} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={styles.toolLabel}>
          {t.label}
        </T>
      </View>
    </Pressable>
  )
}

function Divider() {
  return <View style={styles.divider} />
}

/** 씨앗 묶음: 3칸 너비, 넘치면 가로 스크롤 + 양 끝 ‹ › 표시. 고른 씨앗이 안 보이면 그 칸까지 스크롤한다. */
function SeedStrip({ seeds, tool, setTool }: { seeds: ToolDef[]; tool: Tool; setTool: (t: Tool) => void }) {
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
              seeds.map((t) => <ToolButton key={t.id} t={t} on={tool === t.id} onPress={() => setTool(t.id)} width={itemW} />)}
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
            <ToolButton key={t.id} t={t} on={tool === t.id} onPress={() => setTool(t.id)} />
          ))}
        </View>
      )}
    </View>
  )
}

export default function Toolbar({ drag, tools, tool, setTool, readyCount, onSleep, unit, width }: Props) {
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
          style={({ pressed }) => [styles.readyWrap, drag.visible && { bottom: 78 }, pressed && { transform: [{ scale: 0.96 }] }]}
        >
          <Trim radius={20} style={styles.ready}>
            <T bold style={styles.readyText}>수확 가능 {readyCount}</T>
          </Trim>
        </Pressable>
      )}

      <Trim radius={14} border={3} trim={3} style={[styles.grid, { width: gridWidth }]}>
        <View style={{ flex: hoe.length, flexDirection: 'row' }}>
          {hoe.map((t) => (
            <ToolButton key={t.id} t={t} on={tool === t.id} onPress={() => setTool(t.id)} />
          ))}
        </View>
        <Divider />
        <SeedStrip seeds={seeds} tool={tool} setTool={setTool} />
        <Divider />
        <View style={{ flex: care.length, flexDirection: 'row', gap: GAP }}>
          {care.map((t) => (
            <ToolButton key={t.id} t={t} on={tool === t.id} onPress={() => setTool(t.id)} />
          ))}
        </View>
      </Trim>

      <View style={styles.sleep}>
        <BadgeButton label="하루 마치기" onPress={onSleep} unit={unit} bg="#4f5487" ribbonBg="#545586" overlap={0.1} pad={0.12}>
          <Svg viewBox="0 0 50 50" width="100%" height="100%" fill="#ffe589">
            <Path d="M22 4A21 21 0 1 0 46 31Q16 37 22 4" stroke="#814e32" strokeWidth={2.5} />
            <Path d="M35 4L37 12L44 14L37 16L35 24L32 16L26 14L32 12Z" />
          </Svg>
        </BadgeButton>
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
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#ff8a3d',
    borderWidth: 2,
    borderColor: '#fff6ea',
    boxShadow: '0 1px 0 #b85a1c',
  },
  ribbon: {
    zIndex: 1,
    alignSelf: 'stretch',
    paddingVertical: 1,
    paddingHorizontal: 6,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.ink,
    boxShadow: '0 2px 0 #603b27',
    alignItems: 'center',
  },
  ribbonText: { fontSize: 10, color: '#fff6da', textShadowColor: '#503427', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  grid: {
    flexDirection: 'row',
    alignItems: 'stretch',
    padding: 5,
    backgroundColor: '#b8743c',
    boxShadow: '0 4px 0 #603922, 0 7px 13px rgba(53,36,16,0.33)',
  },
  toolOuter: { flex: 1, borderRadius: 10, borderWidth: 2, borderColor: 'transparent' },
  divider: { width: 3, marginHorizontal: 5, marginVertical: 4, borderRadius: 2, backgroundColor: '#7a4a24', opacity: 0.55 },
  // 고른 칸이 살짝 떠오르는 효과가 잘리지 않게 위쪽 여유를 준다.
  seedScroll: { marginTop: -5, flexGrow: 0 },
  seedContent: { gap: GAP, paddingTop: 5 },
  more: {
    position: 'absolute',
    top: '50%',
    marginTop: -10,
    width: 16,
    height: 20,
    borderRadius: 8,
    backgroundColor: 'rgba(96,57,34,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreText: { fontSize: 14, lineHeight: 16, color: '#fff6da' },
  toolOuterOn: { borderColor: '#7b3a1d', transform: [{ translateY: -3 }, { rotate: '-2deg' }] },
  tool: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 1, paddingVertical: 2, borderRadius: 8, borderWidth: 2 },
  toolOff: { borderColor: '#ac764c', backgroundColor: '#fff5da' },
  toolOn: { borderColor: '#fff6ad', backgroundColor: '#ffdb6c', boxShadow: '1px 2px 0 #694735' },
  toolIcon: { width: 30, height: 30 },
  toolLabel: { fontSize: 10 },
  sleep: { position: 'absolute', right: 0, bottom: 1 },
  readyWrap: { position: 'absolute', left: 0, bottom: 0 },
  dragWrap: { position: 'absolute', left: 0, bottom: 0 },
  drag: { width: 108, gap: 4, padding: 6, backgroundColor: '#795137', boxShadow: '0 3px 0 rgba(97,56,30,0.85), 0 5px 8px rgba(76,52,35,0.23)' },
  dragHead: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dragTitle: { fontSize: 11, color: '#fff6da', textShadowColor: '#503427', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  dragSwitch: { marginLeft: 'auto', borderRadius: 6, paddingHorizontal: 4, paddingVertical: 1, backgroundColor: '#c9b48a' },
  dragSwitchOn: { backgroundColor: '#9fd86a' },
  pips: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  pip: { width: 9, height: 9, borderRadius: 3, borderWidth: 1.5, borderColor: '#3e2818', backgroundColor: '#5a3f2b' },
  pipOn: { backgroundColor: '#ffd86a' },
  dragBuy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#3e2818',
    backgroundColor: '#ffd86a',
    paddingVertical: 2,
  },
  dragBuyPoor: { backgroundColor: '#d8c8ac' },
  ready: { backgroundColor: '#795137', paddingVertical: 5, paddingHorizontal: 9, boxShadow: '0 3px 0 rgba(97,56,30,0.85), 0 5px 8px rgba(76,52,35,0.23)' },
  readyText: { fontSize: 11, color: '#fff6da', textShadowColor: '#503427', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
})
