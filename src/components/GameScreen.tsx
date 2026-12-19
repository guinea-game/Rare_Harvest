import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BackHandler, Pressable, StyleSheet, View, type GestureResponderEvent, type HostInstance } from 'react-native'
import * as SplashScreen from 'expo-splash-screen'
import Animated from 'react-native-reanimated'
import { orchardScenes, sceneOf, scenes } from '../assets'
import { isRipe } from '../game/orchard'
import { CROPS, TOOLS, type CropId } from '../game/data'
import { useFarmGame, type Float } from '../game/useFarmGame'
import { BG_H, colors, snap } from '../theme'
import { useStage } from '../useStage'
import Farmyard from './Farmyard'
import { EventChip, EventGuest, GoldenButterfly, MerchantModal } from './Events'
import { BridgeModal, Orchard, PlantModal } from './Orchard'
import { Shows, useShake } from './Shows'
import TitleScreen from './TitleScreen'
import Weather from './Weather'
import { Calendar, Header } from './Header'
import { DiscoveryModal, ExpandModal, NIGHT_HOLD_MS, NightTransition, Toast, UnlockModal } from './Overlays'
import { TABS, TabPanel, type Tab } from './panels/Panels'
import ShopPanel from './panels/ShopPanel'
import PlotTile, { TILE_H, TILE_W, type LockState } from './PlotTile'
import PopIn from './PopIn'
import Sprite from './Sprite'
import SlideIn from './SlideIn'
import Toolbar, { BadgeButton, SleepButton } from './Toolbar'

const NO_FLOATS: Float[] = []

const GAP = 4
const FIELD_W = TILE_W * 5 + GAP * 4
const FIELD_H = TILE_H * 3 + GAP * 2
/** 툴바가 차지하는 높이 (아래 여백 제외). */
const TOOLBAR_H = 78
const TAB_BG: Partial<Record<Tab, string>> = { book: '#e4eec2', shop: '#ffe0d0', scroll: '#d5efff' }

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
  const scene = sceneOf(g.season)
  /** 대기 화면(터치하여 시작)을 지났는지. 앱을 켤 때마다 한 번 보인다. */
  const [started, setStarted] = useState(false)
  // 농장 그림이 준비될 때까지 스플래시를 걷지 않는다. 그림이 안 와도 3초 뒤에는 연다.
  const [sceneReady, setSceneReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setSceneReady(true), 3000)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => {
    if (sceneReady) SplashScreen.hideAsync().catch(() => {})
  }, [sceneReady])
  const { orchard } = g.extras
  const [place, setPlace] = useState<'farm' | 'orchard'>('farm')
  // 세이브를 초기화하면 다리도 사라지므로 농장으로 돌아온다.
  const away = place === 'orchard' && orchard.open
  /** 과수원 창: 다리 놓기, 또는 묘목을 심을 자리 번호. */
  const [orchardAsk, setOrchardAsk] = useState<'bridge' | number | null>(null)
  const { event } = g.extras
  const [merchantOpen, setMerchantOpen] = useState(false)
  const goldRef = useRef<HostInstance>(null)
  const panelGoldRef = useRef<HostInstance>(null)
  /** 상단바의 재산 칸을 가리는 넓은 창. 제목줄에 재산 칸이 따로 있다. */
  const wide = tab === 'bag' || tab === 'shop' || (tab === 'book' && g.bookUnlocked)
  const shake = useShake(g.shows.some((s) => s.kind === 'shake'))
  /** 섬을 한 번이라도 옮겼는지. 처음 켤 때는 미끄러져 들어오지 않는다. */
  const [moved, setMoved] = useState(false)
  const go = (to: 'farm' | 'orchard') => {
    setMoved(true)
    setPlace(to)
  }
  const menuOpen = Boolean(tab || g.discovery || showUnlock || g.expandAsk !== null || orchardAsk !== null || merchantOpen || nightBg)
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
      setOrchardAsk(null)
      setMerchantOpen(false)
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
  // 칸마다 화면상 위치(창 좌표)를 재 두고 손가락 위치와 비교한다.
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
  /** 이번 드래그에서 실제로 일한 칸 수. 할 일이 없던 칸은 세지 않는다. */
  const worked = useRef(0)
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
    if (worked.current >= slots) return
    visited.current.add(i)
    if (actRef.current(i, !first)) worked.current += 1
  }
  const onDragStart = (e: GestureResponderEvent) => {
    visited.current = new Set()
    worked.current = 0
    plotNodes.current.forEach((_, i) => measurePlot(i))
    touchPlot(e.nativeEvent.pageX, e.nativeEvent.pageY)
  }
  const onDragMove = (e: GestureResponderEvent) => touchPlot(e.nativeEvent.pageX, e.nativeEvent.pageY)

  // 밭은 고정 크기. 배경 그림의 빈 잔디가 밭 자리와 맞아야 해서 배경도 밭 한가운데를 기준으로 놓는다.
  // 배경보다 높은 화면(태블릿)에서는 배경을 바닥에 붙이고 위는 하늘색으로 잇는다.
  const cx = snap(w / 2)
  const cy = snap(Math.min(Math.max(h * 0.5 + 24, h - BG_H / 2), h - edges.bottom - TOOLBAR_H - 4 - FIELD_H / 2))
  const rows = [0, 1, 2].map((r) => g.plots.slice(r * 5, r * 5 + 5).map((p, c) => ({ p, i: r * 5 + c })))

  if (!started)
    return (
      <View style={styles.root}>
        <View style={{ width: w, height: h, transform: [{ scale }] }}>
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <Farmyard rain={g.rain} scene={scene} w={w} cx={cx} cy={cy} decoSlots={g.extras.decoSlots} chickens={g.extras.chickens.length} dog={g.extras.dog ? g.extras.dogNow : null} skin={g.extras.skin} onReady={() => setSceneReady(true)} />
            <Weather rain={g.rain} season={g.season} w={w} h={h} cx={cx} cy={cy} />
          </View>
          {!sceneReady ? (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.sky }]} />
          ) : (
          <TitleScreen cy={cy} info={g.day > 1 ? `Lv.${g.level} · ${g.season} ${g.dayOfSeason}일째` : undefined} onStart={() => setStarted(true)} />
          )}
        </View>
      </View>
    )

  return (
    <View style={styles.root}>
      <View style={{ width: w, height: h, transform: [{ scale }] }}>
        <Animated.View style={[StyleSheet.absoluteFill, shake]} pointerEvents="box-none">
        <SlideIn key={away ? 'orchard' : 'farm'} from={away ? w : -w} skip={!moved}>
        {away ? (
          <Orchard g={g} scene={scene} w={w} cx={cx} cy={cy} disabled={menuOpen} onPlant={setOrchardAsk} />
        ) : (
        <>
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <Farmyard rain={g.rain} scene={scene} w={w} cx={cx} cy={cy} decoSlots={g.extras.decoSlots} chickens={g.extras.chickens.length} dog={g.extras.dog ? g.extras.dogNow : null} skin={g.extras.skin} />
        </View>

        {/* 밭 */}
        <View style={StyleSheet.absoluteFill} pointerEvents={menuOpen ? 'none' : 'box-none'} accessibilityLabel="바람개비 언덕 3번지 밭">
          <View style={[styles.meadow, { left: cx - FIELD_W / 2, top: cy - FIELD_H / 2 }]}>
            <View style={styles.fields}>
              {rows.map((row, r) => (
                <View key={r} style={[styles.fieldRow, g.floats.some((f) => Math.floor(f.idx / 5) === r) && styles.raised]}>
                  {row.map(({ p, i }) => {
                    const fl = g.floats.some((f) => f.idx === i) ? g.floats.filter((f) => f.idx === i) : NO_FLOATS
                    const locked = !g.opened.includes(i)
                    const tag = locked && ex?.plots.includes(i) ? lockTag : undefined
                    return (
                      <View
                        key={i}
                        style={fl.length > 0 && styles.raised}
                        ref={(el) => {
                          plotNodes.current[i] = el
                        }}
                        onLayout={() => measurePlot(i)}
                      >
                        <PlotTile crow={event?.kind === 'crow' && event.plots.includes(i)} scene={scene} index={i} plot={p} floats={fl} onPress={onPlot} locked={locked} lockTag={tag} lockState={tag ? lockState : undefined} />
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

        {/* 손님은 드래그 층보다 위에 있어야 눌린다. */}
        <View style={StyleSheet.absoluteFill} pointerEvents={menuOpen ? 'none' : 'box-none'}>
          <EventGuest event={event} cx={cx} cy={cy} onPress={() => (event?.kind === 'merchant' ? setMerchantOpen(true) : g.greetSnowman())} />
        </View>
        </>
        )}
        </SlideIn>

        <Weather rain={g.rain} season={g.season} w={w} h={h} cx={cx} cy={cy} />
        </Animated.View>

        {event?.kind === 'butterfly' && !away && !nightBg && (
          <View style={StyleSheet.absoluteFill} pointerEvents={menuOpen ? 'none' : 'box-none'}>
            <GoldenButterfly w={w} cy={cy} onCatch={g.catchButterfly} onGone={g.missButterfly} />
          </View>
        )}

        {/* HUD · 툴바 · 팝업 */}
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <View style={[styles.header, { top: edges.top + 5, left: edges.left, right: edges.right }]} pointerEvents={menuOpen ? 'none' : 'box-none'}>
            <Header skin={g.extras.skin} unit={unit} level={g.level} levelXp={g.levelXp} levelXpNeed={g.levelXpNeed} stamina={g.stamina} gold={g.gold} diamonds={g.diamonds} fame={g.fame} onProfile={() => setTab('farmer')} onSettings={() => setTab('settings')} goldRef={goldRef} />
          </View>
          <View style={{ position: 'absolute', top: edges.top + unit + 14, left: edges.left, flexDirection: 'row', gap: 6 }} pointerEvents="none">
            <Calendar season={g.season} dayOfSeason={g.dayOfSeason} rain={g.rain} />
            <EventChip event={event} />
          </View>

          <View style={{ position: 'absolute', left: edges.left, top: edges.top + unit + 56 }} pointerEvents={menuOpen ? 'none' : 'box-none'}>
            {away ? (
              <BadgeButton label="농장" onPress={() => go('farm')} unit={unit} bg="#e4eec2">
                <Sprite name="hoe" />
              </BadgeButton>
            ) : (
              <BadgeButton label="과수원" onPress={() => (orchard.open ? go('orchard') : setOrchardAsk('bridge'))} unit={unit} bg={orchard.open ? '#e4eec2' : '#d8ccb8'} dot={orchard.trees.some((t) => t && isRipe(t))}>
                <Sprite name="orchard" style={!orchard.open && { opacity: 0.55 }} />
              </BadgeButton>
            )}
          </View>

          <View
            style={[styles.journal, { right: edges.right, top: 0, bottom: 16, gap: 3 }]}
            pointerEvents={menuOpen ? 'none' : 'box-none'}
          >
            {TABS.slice(1).map(({ id, label }) => (
              <BadgeButton
              key={id}
              label={id === 'book' && g.bookUnlocked ? '도감' : label}
              onPress={() => setTab(id)}
              unit={unit}
              bg={TAB_BG[id]}
              dot={id === 'scroll' ? g.unseen.requests || g.unseen.trades : id === 'book' && g.canClaim}
            >
                <Sprite name={id} />
              </BadgeButton>
            ))}
          </View>

          <View style={[styles.toolbar, { left: edges.left, right: edges.right, bottom: edges.bottom }]} pointerEvents={menuOpen ? 'none' : 'box-none'}>
            {away ? (
              <View style={{ alignItems: 'flex-end', paddingBottom: 1 }} pointerEvents="box-none">
                <SleepButton unit={unit} onPress={handleSleep} />
              </View>
            ) : (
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
              season={g.season}
              setTool={g.setTool}
              readyCount={g.readyCount}
              onSleep={handleSleep}
              unit={unit}
              width={w - edges.left - edges.right}
            />
            )}
          </View>

          {/* 메뉴 패널 */}
          {tab && (
            <Pressable
              style={[StyleSheet.absoluteFill, styles.menuBg, { paddingTop: edges.top, paddingBottom: edges.bottom, paddingLeft: edges.left, paddingRight: edges.right }]}
              onPress={() => setTab(null)}
              accessibilityLabel="닫기"
            >
              <PopIn style={[styles.menuCard, wide && styles.menuCardWide]}>
                <Pressable onPress={() => {}} accessibilityViewIsModal style={{ maxHeight: '100%' }}>
                  {tab === 'shop' ? (
                    <ShopPanel g={g} onClose={() => setTab(null)} goldRef={panelGoldRef} />
                  ) : (
                    <TabPanel tab={tab} g={g} onClose={() => setTab(null)} panelGoldRef={panelGoldRef} />
                  )}
                </Pressable>
              </PopIn>
            </Pressable>
          )}

          {g.toast && <Toast key={g.toast.msg} message={g.toast.msg} grade={g.toast.grade} icon={g.toast.icon} color={g.toast.color} />}

          {g.expandAsk !== null && ex && (
            <ExpandModal price={ex.price} gold={g.gold} count={1} onConfirm={g.expand} onClose={() => g.setExpandAsk(null)} />
          )}

          {merchantOpen && <MerchantModal g={g} onClose={() => setMerchantOpen(false)} />}
          {orchardAsk === 'bridge' && (
            <BridgeModal
              level={g.level}
              gold={g.gold}
              onClose={() => setOrchardAsk(null)}
              onConfirm={() => {
                setOrchardAsk(null)
                if (g.openOrchard()) go('orchard')
              }}
            />
          )}
          {typeof orchardAsk === 'number' && (
            <PlantModal gold={g.gold} season={g.season} onClose={() => setOrchardAsk(null)} onPlant={(f) => g.plantTree(orchardAsk, f) && setOrchardAsk(null)} />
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

          <NightTransition bgActive={nightBg} show={nightShow} day={g.day} rain={g.rain} scene={scene} night={(away ? orchardScenes : scenes)[scene].night} w={w} cx={cx} cy={cy} />
          <Shows shows={g.shows} w={w} h={h} cx={cx} cy={cy} scale={scale} goldRef={wide ? panelGoldRef : goldRef} />
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sky, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  // zIndex 0: 앞으로 올린 줄(raised)이 이 안에서만 겹치게 가둔다. 없으면 글자가 떠 있는 동안 드래그 층 위로 올라와 터치를 가로챈다.
  meadow: { position: 'absolute', zIndex: 0 },
  fields: { gap: GAP },
  fieldRow: { flexDirection: 'row', gap: GAP },
  // 효과와 글자가 옆 칸에 가리지 않게.
  raised: { zIndex: 5 },
  header: { position: 'absolute' },
  journal: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  toolbar: { position: 'absolute' },
  menuBg: { backgroundColor: 'rgba(40,24,40,0.5)', alignItems: 'center', justifyContent: 'center', zIndex: 30 },
  menuCard: { width: '100%', maxWidth: 390, maxHeight: '100%' },
  // 창고 · 도감 · 상점은 카드 줄을 넓게 보여준다.
  menuCardWide: { maxWidth: 640 },
})
