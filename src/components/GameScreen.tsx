import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BackHandler, Pressable, StyleSheet, View, type GestureResponderEvent, type HostInstance } from 'react-native'
import { CROPS, TOOLS, type CropId } from '../game/data'
import { useFarmGame, type Float } from '../game/useFarmGame'
import { colors } from '../theme'
import { useStage } from '../useStage'
import Farmyard from './Farmyard'
import { Calendar, Header } from './Header'
import { DiscoveryModal, ExpandModal, NIGHT_HOLD_MS, NightTransition, Toast, UnlockModal } from './Overlays'
import { TABS, TabPanel, type Tab } from './panels/Panels'
import PlotTile, { type LockState } from './PlotTile'
import PopIn from './PopIn'
import Sprite from './Sprite'
import Toolbar, { BadgeButton } from './Toolbar'

const NO_FLOATS: Float[] = []

// 밭은 웹처럼 perspective + rotateX(25deg) 로 눕힌다. iOS 는 이 3D 평면과 형제 레이어들을 깊이(z)로
// 정렬하기 때문에, 배경은 z 로 한참 뒤에, HUD·툴바·팝업은 한참 앞에 둬서 그리는 순서를 고정한다.
// (z 이동만 있고 perspective 가 없어서 화면상 크기·위치는 변하지 않는다.)
const zShift = (z: number) => ({ transform: [{ matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, z, 1] }] })
const BACK = zShift(-1000)
const FRONT = zShift(1000)
const TAB_BG: Partial<Record<Tab, string>> = { book: '#e4eec2', scroll: '#d5efff' }

export default function GameScreen() {
  const g = useFarmGame()
  const { scale, w, h, edges, unit } = useStage()
  const [tab, setTab] = useState<Tab | null>(null)

  const showUnlock = Boolean(g.pendingUnlock && !g.discovery)
  // 밤 전환: 하루 마치기를 누르면 화면이 까매졌다가(nightBg), 그 뒤에 실제로 하루를 넘기고
  // (g.sleep), 'Day N' 을 잠깐 보여준 뒤(nightShow) 다시 밝아진다.
  const [nightBg, setNightBg] = useState(false)
  const [nightShow, setNightShow] = useState(false)
  const nightTimers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => {
    const timers = nightTimers.current
    return () => timers.forEach(clearTimeout)
  }, [])
  const sleepRef = useRef(g.sleep)
  useLayoutEffect(() => {
    sleepRef.current = g.sleep
  })
  const handleSleep = useCallback(() => {
    if (nightBg) return
    setNightBg(true)
    nightTimers.current.push(
      setTimeout(() => {
        sleepRef.current()
        setNightShow(true)
        nightTimers.current.push(
          setTimeout(() => {
            setNightShow(false)
            setNightBg(false)
          }, NIGHT_HOLD_MS),
        )
      }, 420),
    )
  }, [nightBg])
  const menuOpen = Boolean(tab || g.discovery || showUnlock || g.expandAsk !== null || nightBg)
  const ex = g.expansion
  // 다음 개간 칸 표시: 레벨 부족 / 골드 부족 / 지금 가능 을 확실히 구분한다.
  const lockState: LockState | undefined = ex ? (g.level < ex.level ? 'level' : g.gold < ex.price ? 'poor' : 'ready') : undefined
  const lockTag = !ex ? undefined : lockState === 'level' ? `Lv.${ex.level} 필요` : lockState === 'poor' ? `${ex.price}G 부족` : `${ex.price}G 개간`
  const tools = TOOLS.filter((t) =>
    t.id in CROPS ? g.unlocked.includes(t.id as CropId) : t.id !== 'fertilizer' || g.fertilizerUnlocked,
  )
  const { setDiscovery, setExpandAsk } = g

  // Android back = the web build's Escape key.
  useEffect(() => {
    if (!menuOpen) return
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setTab(null)
      setDiscovery(null)
      setExpandAsk(null)
      return true
    })
    return () => sub.remove()
  }, [menuOpen, setDiscovery, setExpandAsk])

  // Plot tiles are memoized; give them a stable press handler that always sees fresh state.
  const actRef = useRef(g.act)
  useLayoutEffect(() => {
    actRef.current = g.act
  })
  const onPlot = useCallback((i: number) => actRef.current(i), [])

  /* ---------- 드래그 농사 ---------- */
  // 밭이 3D 로 기울어져 있어서, 칸마다 화면상 위치(창 좌표)를 재 두고 손가락 위치와 비교한다.
  const plotNodes = useRef<(HostInstance | null)[]>([])
  const plotRects = useRef<{ x: number; y: number; w: number; h: number }[]>([])
  const measurePlot = useCallback((i: number) => {
    plotNodes.current[i]?.measureInWindow((x, y, w, h) => {
      plotRects.current[i] = { x, y, w, h }
    })
  }, [])
  const dragState = useRef({ slots: 0, opened: [] as number[] })
  useLayoutEffect(() => {
    dragState.current = { slots: g.dragSlots, opened: g.opened }
  })
  const plotAt = (px: number, py: number) => {
    let best = -1
    let bestD = Infinity
    plotRects.current.forEach((r, i) => {
      if (!r || px < r.x || px > r.x + r.w || py < r.y || py > r.y + r.h) return
      const d = (px - r.x - r.w / 2) ** 2 + (py - r.y - r.h / 2) ** 2
      if (d < bestD) {
        bestD = d
        best = i
      }
    })
    return best
  }
  const visited = useRef(new Set<number>())
  const touchPlot = (px: number, py: number) => {
    const i = plotAt(px, py)
    if (i < 0 || visited.current.has(i)) return
    const { slots, opened } = dragState.current
    const first = visited.current.size === 0
    // 잠긴 칸: 처음 누른 칸이면 평소처럼(개간 안내), 쓸면서 지나가면 건너뛴다.
    if (!opened.includes(i)) {
      if (first) {
        visited.current.add(i)
        actRef.current(i)
      }
      return
    }
    if (visited.current.size >= slots) return
    visited.current.add(i)
    actRef.current(i)
  }
  const onDragStart = (e: GestureResponderEvent) => {
    visited.current = new Set()
    plotNodes.current.forEach((_, i) => measurePlot(i))
    touchPlot(e.nativeEvent.pageX, e.nativeEvent.pageY)
  }
  const onDragMove = (e: GestureResponderEvent) => touchPlot(e.nativeEvent.pageX, e.nativeEvent.pageY)

  const meadowBottom = Math.max(h * 0.27, edges.bottom + 68)
  const rows = [0, 1, 2].map((r) => g.plots.slice(r * 5, r * 5 + 5).map((p, c) => ({ p, i: r * 5 + c })))

  return (
    <View style={styles.root}>
      <View style={{ width: w, height: h, transform: [{ scale }] }}>
        <View style={[StyleSheet.absoluteFill, BACK]} pointerEvents="box-none">
          <Farmyard rain={g.rain} w={w} h={h} />
        </View>

        {/* 밭 */}
        <View style={StyleSheet.absoluteFill} pointerEvents={menuOpen ? 'none' : 'box-none'} accessibilityLabel="바람개비 언덕 3번지 밭">
          <View style={[styles.meadow, { top: h * 0.32, left: w * 0.23, right: w * 0.23, bottom: meadowBottom }]}>
            <View style={[styles.fields, { gap: Math.max(4, h * 0.009) }]}>
              {rows.map((row, r) => (
                <View key={r} style={[styles.fieldRow, { gap: Math.max(4, h * 0.009) }]}>
                  {row.map(({ p, i }) => {
                    const fl = g.floats.some((f) => f.idx === i) ? g.floats.filter((f) => f.idx === i) : NO_FLOATS
                    const locked = !g.opened.includes(i)
                    const tag = locked && ex?.plots.includes(i) ? lockTag : undefined
                    return (
                      <View
                        key={i}
                        style={styles.plotSlot}
                        ref={(el) => {
                          plotNodes.current[i] = el
                        }}
                        onLayout={() => measurePlot(i)}
                      >
                        <PlotTile index={i} plot={p} floats={fl} onPress={onPlot} locked={locked} lockTag={tag} lockState={tag ? lockState : undefined} />
                      </View>
                    )
                  })}
                </View>
              ))}
            </View>
          </View>
          {/* 드래그 농사가 켜져 있으면 밭 위 터치를 이 층이 받아, 쓸고 지나간 칸에 지금 도구를 적용한다. */}
          {g.dragOn && g.dragSlots > 0 && !menuOpen && (
            <View
              style={StyleSheet.absoluteFill}
              onStartShouldSetResponder={() => true}
              onMoveShouldSetResponder={() => true}
              onResponderGrant={onDragStart}
              onResponderMove={onDragMove}
              accessibilityLabel="드래그 농사 영역"
            />
          )}
        </View>

        {/* HUD · 툴바 · 팝업 (전부 z 앞쪽) */}
        <View style={[StyleSheet.absoluteFill, FRONT]} pointerEvents="box-none">
          <View style={[styles.header, { top: edges.top + 5, left: edges.left, right: edges.right }]} pointerEvents={menuOpen ? 'none' : 'box-none'}>
            <Header unit={unit} level={g.level} levelXp={g.levelXp} levelXpNeed={g.levelXpNeed} stamina={g.stamina} gold={g.gold} diamonds={g.diamonds} fame={g.fame} onProfile={() => setTab('farmer')} />
          </View>
          <View style={{ position: 'absolute', top: edges.top + unit + 14, left: edges.left }} pointerEvents="none">
            <Calendar season={g.season} dayOfSeason={g.dayOfSeason} rain={g.rain} />
          </View>

          <View
            style={[styles.journal, { right: edges.right, top: 0, bottom: 16, gap: h * 0.014 }]}
            pointerEvents={menuOpen ? 'none' : 'box-none'}
          >
            {TABS.slice(1).map(({ id, label }) => (
              <BadgeButton
              key={id}
              label={id === 'book' && g.bookUnlocked ? '도감' : label}
              onPress={() => setTab(id)}
              unit={unit}
              bg={TAB_BG[id]}
              dot={id === 'scroll' && (g.unseen.requests || g.unseen.trades)}
            >
                <Sprite name={id} style={{ width: '100%', height: '100%' }} />
              </BadgeButton>
            ))}
          </View>

          <View style={[styles.toolbar, { left: edges.left, right: edges.right, bottom: edges.bottom }]} pointerEvents={menuOpen ? 'none' : 'box-none'}>
            <Toolbar
              drag={{
                visible: g.diamonds > 0 || g.dragSlots > 0,
                slots: g.dragSlots,
                on: g.dragOn,
                diamonds: g.diamonds,
                onToggle: g.toggleDrag,
                onUpgrade: g.upgradeDrag,
              }}
              tools={tools}
              tool={g.tool}
              setTool={g.setTool}
              readyCount={g.readyCount}
              onSleep={handleSleep}
              unit={unit}
              width={w - edges.left - edges.right}
            />
          </View>

          {/* 메뉴 패널 */}
          {tab && (
            <Pressable
              style={[StyleSheet.absoluteFill, styles.menuBg, { paddingTop: edges.top, paddingBottom: edges.bottom, paddingLeft: edges.left, paddingRight: edges.right }]}
              onPress={() => setTab(null)}
              accessibilityLabel="닫기"
            >
              <PopIn style={[styles.menuCard, tab === 'bag' && styles.menuCardWide]}>
                <Pressable onPress={() => {}} accessibilityViewIsModal style={{ maxHeight: '100%' }}>
                  <TabPanel tab={tab} g={g} onClose={() => setTab(null)} />
                </Pressable>
              </PopIn>
            </Pressable>
          )}

          {g.toast && <Toast key={g.toast.msg} message={g.toast.msg} grade={g.toast.grade} icon={g.toast.icon} color={g.toast.color} />}

          {g.expandAsk !== null && ex && (
            <ExpandModal price={ex.price} gold={g.gold} count={1} onConfirm={g.expand} onClose={() => g.setExpandAsk(null)} />
          )}

          {showUnlock && g.pendingUnlock && (
            <UnlockModal level={g.pendingUnlock.level} options={g.pendingUnlock.options} onChoose={g.chooseUnlock} />
          )}

          {g.discovery && (
            <DiscoveryModal
              id={g.discovery}
              first={g.firstDiscovery}
              onClose={() => g.setDiscovery(null)}
              onRecord={() => {
                g.setDiscovery(null)
                setTab('book')
              }}
            />
          )}

          <NightTransition bgActive={nightBg} show={nightShow} day={g.day} rain={g.rain} />
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sky, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  meadow: { position: 'absolute' },
  fields: { flex: 1, transform: [{ perspective: 800 }, { rotateX: '25deg' }] },
  fieldRow: { flex: 1, flexDirection: 'row' },
  plotSlot: { flex: 1 },
  header: { position: 'absolute' },
  journal: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  toolbar: { position: 'absolute' },
  menuBg: { backgroundColor: 'rgba(48,33,25,0.35)', alignItems: 'center', justifyContent: 'center', zIndex: 30 },
  menuCard: { width: '100%', maxWidth: 390, maxHeight: '100%' },
  // 창고는 작물별 카드 줄을 넓게 보여준다.
  menuCardWide: { maxWidth: 640 },
})
