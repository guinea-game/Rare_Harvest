import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BackHandler, Pressable, StyleSheet, View } from 'react-native'
import { CROPS, EXPAND_STEP, TOOLS, type CropId } from '../game/data'
import { useFarmGame, type Float } from '../game/useFarmGame'
import { colors } from '../theme'
import { useStage } from '../useStage'
import Farmyard from './Farmyard'
import { Calendar, Header } from './Header'
import { DiscoveryModal, ExpandModal, Toast, UnlockModal } from './Overlays'
import { TABS, TabPanel, type Tab } from './panels/Panels'
import PlotTile from './PlotTile'
import PopIn from './PopIn'
import Sprite from './Sprite'
import Toolbar, { BadgeButton } from './Toolbar'

const NO_FLOATS: Float[] = []
const TAB_BG: Partial<Record<Tab, string>> = { book: '#e4eec2', scroll: '#d5efff' }

export default function GameScreen() {
  const g = useFarmGame()
  const { scale, w, h, edges, unit } = useStage()
  const [tab, setTab] = useState<Tab | null>(null)

  const showUnlock = Boolean(g.pendingUnlock && !g.discovery)
  const menuOpen = Boolean(tab || g.discovery || showUnlock || g.expandAsk)
  const ex = g.expansion
  const lockTag = ex ? (g.level >= ex.level ? `${ex.price}G` : `Lv.${ex.level}`) : undefined
  const tools = TOOLS.filter((t) => !(t.id in CROPS) || g.unlocked.includes(t.id as CropId))
  const { setDiscovery, setExpandAsk } = g

  // Android back = the web build's Escape key.
  useEffect(() => {
    if (!menuOpen) return
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setTab(null)
      setDiscovery(null)
      setExpandAsk(false)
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

  const meadowBottom = Math.max(h * 0.27, edges.bottom + 68)
  const meadowH = h - h * 0.32 - meadowBottom
  // The web tilts the field around its centre. On iOS a plane that crosses z=0 gets depth-sorted
  // against the flat farmyard/HUD layers and hides everything above its axis, so tilt around the
  // top edge instead (the whole plane stays at z >= 0) and shrink/shift to match the web look.
  const fieldTilt = [{ translateY: meadowH * 0.065 }, { scale: 0.96 }, { perspective: 800 }, { rotateX: '25deg' }]
  const rows = [0, 1, 2].map((r) => g.plots.slice(r * 5, r * 5 + 5).map((p, c) => ({ p, i: r * 5 + c })))

  return (
    <View style={styles.root}>
      <View style={{ width: w, height: h, transform: [{ scale }] }}>
        {/* 밭 */}
        <View style={StyleSheet.absoluteFill} pointerEvents={menuOpen ? 'none' : 'box-none'} accessibilityLabel="바람개비 언덕 3번지 밭">
          <Farmyard rain={g.rain} w={w} h={h} />
          <View style={[styles.meadow, { top: h * 0.32, left: w * 0.23, right: w * 0.23, bottom: meadowBottom }]}>
            <View style={[styles.fields, { gap: Math.max(4, h * 0.009), transform: fieldTilt }]}>
              {rows.map((row, r) => (
                <View key={r} style={[styles.fieldRow, { gap: Math.max(4, h * 0.009) }]}>
                  {row.map(({ p, i }) => {
                    const fl = g.floats.some((f) => f.idx === i) ? g.floats.filter((f) => f.idx === i) : NO_FLOATS
                    const locked = i >= g.openPlots
                    const tag = locked && i < g.openPlots + EXPAND_STEP ? lockTag : undefined
                    return <PlotTile key={i} index={i} plot={p} floats={fl} onPress={onPlot} locked={locked} lockTag={tag} />
                  })}
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* HUD */}
        <View style={[styles.header, { top: edges.top + 5, left: edges.left, right: edges.right }]} pointerEvents={menuOpen ? 'none' : 'box-none'}>
          <Header unit={unit} level={g.level} levelXp={g.levelXp} levelXpNeed={g.levelXpNeed} stamina={g.stamina} gold={g.gold} fame={g.fame} onProfile={() => setTab('farmer')} />
        </View>
        <View style={{ position: 'absolute', top: edges.top + unit + 14, left: edges.left }} pointerEvents="none">
          <Calendar season={g.season} dayOfSeason={g.dayOfSeason} rain={g.rain} />
        </View>

        <View
          style={[styles.journal, { right: edges.right, top: 0, bottom: 16, gap: h * 0.014 }]}
          pointerEvents={menuOpen ? 'none' : 'box-none'}
        >
          {TABS.slice(1).map(({ id, label }) => (
            <BadgeButton key={id} label={id === 'book' && g.bookUnlocked ? '도감' : label} onPress={() => setTab(id)} unit={unit} bg={TAB_BG[id]}>
              <Sprite name={id} style={{ width: '100%', height: '100%' }} />
            </BadgeButton>
          ))}
        </View>

        <View style={[styles.toolbar, { left: edges.left, right: edges.right, bottom: edges.bottom }]} pointerEvents={menuOpen ? 'none' : 'box-none'}>
          <Toolbar
            tools={tools}
            tool={g.tool}
            setTool={g.setTool}
            readyCount={g.readyCount}
            onSleep={g.sleep}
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
            <PopIn style={styles.menuCard}>
              <Pressable onPress={() => {}} accessibilityViewIsModal style={{ maxHeight: '100%' }}>
                <TabPanel tab={tab} g={g} onClose={() => setTab(null)} />
              </Pressable>
            </PopIn>
          </Pressable>
        )}

        {g.toast && <Toast key={g.toast} message={g.toast} />}

        {g.expandAsk && ex && (
          <ExpandModal price={ex.price} gold={g.gold} count={EXPAND_STEP} onConfirm={g.expand} onClose={() => g.setExpandAsk(false)} />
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
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sky, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  meadow: { position: 'absolute' },
  fields: { flex: 1, transformOrigin: 'top' },
  fieldRow: { flex: 1, flexDirection: 'row' },
  header: { position: 'absolute' },
  journal: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  toolbar: { position: 'absolute' },
  menuBg: { backgroundColor: 'rgba(48,33,25,0.35)', alignItems: 'center', justifyContent: 'center', zIndex: 30 },
  menuCard: { width: '100%', maxWidth: 390, maxHeight: '100%' },
})
