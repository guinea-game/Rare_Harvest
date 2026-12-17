import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { CROPS, type TOOLS, type Tool } from '../game/data'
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

type Props = {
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
      style={[styles.toolOuter, width ? { width, flex: 0 } : null, on && styles.toolOuterOn]}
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
            <View style={[styles.more, { left: -2 }]} pointerEvents="none">
              <T bold style={styles.moreText}>‹</T>
            </View>
          )}
          {x < maxX - 2 && (
            <View style={[styles.more, { right: -2 }]} pointerEvents="none">
              <T bold style={styles.moreText}>›</T>
            </View>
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

export default function Toolbar({ tools, tool, setTool, readyCount, onSleep, unit, width }: Props) {
  // CSS: .tool-grid { width: min(70%, 114dvh); max-width: calc(100% - 168px) }
  const gridWidth = Math.min(width * 0.7, width - 168, 445)
  // 괭이 | 씨앗 (3칸, 스크롤) | 물뿌리개 · 비료 · 낫
  const hoe = tools.filter((t) => t.id === 'hoe')
  const seeds = tools.filter((t) => t.id in CROPS)
  const care = tools.filter((t) => t.id !== 'hoe' && !(t.id in CROPS))
  return (
    <View style={styles.bar} pointerEvents="box-none">
      {readyCount > 0 && (
        <Pressable onPress={() => setTool('sickle')} accessibilityRole="button" style={({ pressed }) => [styles.readyWrap, pressed && { transform: [{ scale: 0.96 }] }]}>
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
  ready: { backgroundColor: '#795137', paddingVertical: 5, paddingHorizontal: 9, boxShadow: '0 3px 0 rgba(97,56,30,0.85), 0 5px 8px rgba(76,52,35,0.23)' },
  readyText: { fontSize: 11, color: '#fff6da', textShadowColor: '#503427', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
})
