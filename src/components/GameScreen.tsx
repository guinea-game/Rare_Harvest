import { CloudShadows as CloudShadowsRaw } from './Breeze'
import { FestivalBanner, FestivalModal, Fireworks } from './Festival'
import { festivalOn } from '../game/festival'
import { Crowd } from './IsleFolk'
import { AboveHost, AboveProvider, WorldProvider } from './Above'
import { Image } from 'expo-image'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AppState, BackHandler, Pressable, StyleSheet, View, type GestureResponderEvent, type HostInstance } from 'react-native'
import * as SplashScreen from 'expo-splash-screen'
import Animated, { useReducedMotion } from 'react-native-reanimated'
import { type FolkId, LOWER_D, estateOf, farmLowerOf, icons, isleLook, isleSeasons, lookOf, sceneOf, type Island } from '../assets'
import { IsleLookProvider } from './IsleLook'
import { Mongle as MongleRaw, setUiPink } from './PinkLife'
import { AdButton, BonusBanner, StaminaAdModal } from './AdButton'
import { initAds, showInterstitial } from '../ads'
import { isRipe } from '../game/orchard'
import { FIELD2_GEMS, FIELD2_LEVEL, CROPS, PLOT_COUNT, TOOLS, fieldOf, gradeId, type CropId, type SpriteName } from '../game/data'
import { toolCost, toolSprite } from '../game/tools'
import { WORKSHOP_PRICE, useFarmGame, type Float } from '../game/useFarmGame'
import { PLACES, seenIsles } from '../game/world'
import { loadLastPlace, saveLastPlace } from '../game/lastPlace'
import { SeenIsles, SkyWeather } from './seen'
import { BG_H, BG_W, CASTLE_UP, PX, colors, snap } from '../theme'
import { usePan, type Rect } from '../usePan'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { useStage } from '../useStage'
import Dim from './Dim'
import Farmyard from './Farmyard'
import { EventChip, EventGuest as EventGuestRaw, GoldenButterfly as GoldenButterflyRaw, MerchantModal } from './Events'
import { AnimalModal, ButcherModal, NameModal, FISHERY_BRIDGE, Fishery, LostSheep, MINE_BRIDGE, Mine, RANCH_BRIDGE, Ranch } from './Islands'
import { BridgeModal, Modal, Orchard, TreeExpandModal, orchardBlocks, type OrchardTool } from './Orchard'
import { Shows as ShowsRaw, useShake } from './Shows'
import TitleScreen from './TitleScreen'
import Weather from './Weather'
import { Calendar as CalendarRaw, Header as HeaderRaw } from './Header'
import { WorldPause } from './motion'
import AlchemyModal from './Alchemy'
import { DiscoveryModal, ExpandModal, Field2Modal, NIGHT_HOLD_MS, NightTransition as NightTransitionRaw, Toast, UnlockModal } from './Overlays'
import { TABS, TabPanel, YellowButton, type Tab } from './panels/Panels'
import StoreRoom from './StoreRoom'
import { ToolShopPanel } from './panels/PlazaPanels'
import AuctionRoom from './Auction'
import ShopPanel from './panels/ShopPanel'
import Plaza, { ErrandModal } from './Plaza'
import PlotTile, { PlotFloats, TILE_H, TILE_W, type LockState } from './PlotTile'
import PopIn from './PopIn'
import SignpostRaw from './Signpost'
import Sprite, { Icon } from './Sprite'
import T from './T'
import SlideIn from './SlideIn'
import WorldMap from './WorldMap'
import { FarmVisitor as FarmVisitorRaw, IslandLife as IslandLifeRaw } from './Life'
import { IslandGlow as IslandGlowRaw, setDusk } from './Dusk'
import { CastleHonors, RankCeremony } from './Honors'
import { MailModal } from './Mail'
import { AttendanceModal } from './Daily'
import { FriendModal } from './Friends'
import type { PersonId } from '../game/friends'
import { ProfileSetup } from './Profile'
import { talkOf } from './Talk'
import { personLine } from '../game/people'
import { setGender } from '../game/look'
import { DiaryWriteOverlay, StoryModal, TalesModal } from './Story'
import type { DiaryEntry } from '../game/diary'
import { callOf } from '../game/shop'
import { RANKS, rankOf } from '../game/castle'
import { IslandMonster, TameModal } from './Monsters'
import type { MonsterId } from '../game/monsters'
import { Butterflies as ButterfliesRaw, GoldenBird as GoldenBirdRaw } from './Ambience'
import { Critters as CrittersRaw } from './Critters'
import { fishTap } from './Rod'
import { backdropFrame } from './Backdrop'
import { medalOf } from '../game/medal'
import { AudienceModal, HomeModal, LoadModal, MuleRun, MuleStall, type TributeResult } from './Tribute'
import { setBgmWinter } from './Bgm'
import { CASTLE_BRIDGE, Castle, DecreeModal, MILL_BRIDGE, MachineModal, Mill, canFulfill } from './SkyIsles'
import type { MachineId } from '../game/mill'
import BagDrawer, { useBagDrawer } from './BagDrawer'
import ToolbarRaw, { BadgeButton, OrchardToolbar as OrchardToolbarRaw, SleepButton, SleepHint, RanchToolbar as RanchToolbarRaw, type RanchTool } from './Toolbar'
import { live } from './live'
import { warmSfx } from '../sfx'

// 부모(GameScreen)는 밭을 누를 때마다 다시 그려진다. 값이 그대로인 층은 다시 그리지 않게 감싼다.
const CloudShadows = live(CloudShadowsRaw)
const Mongle = live(MongleRaw)
const EventGuest = live(EventGuestRaw)
const GoldenButterfly = live(GoldenButterflyRaw)
const Shows = live(ShowsRaw)
const Calendar = live(CalendarRaw)
const Header = live(HeaderRaw)
const NightTransition = live(NightTransitionRaw)
const Signpost = live(SignpostRaw)
const FarmVisitor = live(FarmVisitorRaw)
const IslandLife = live(IslandLifeRaw)
const IslandGlow = live(IslandGlowRaw)
const Butterflies = live(ButterfliesRaw)
const GoldenBird = live(GoldenBirdRaw)
const Critters = live(CrittersRaw)
const Toolbar = live(ToolbarRaw)
const OrchardToolbar = live(OrchardToolbarRaw)
const RanchToolbar = live(RanchToolbarRaw)

const NO_FLOATS: Float[] = []


const GAP = 4
/** 밭 한가운데(cy)라고 부르는 높이에서 밭 윗변까지. 배경 그림이 이 자리에 맞춰 그려져 있다. */
const FIELD_UP = 70
/** 밭을 누른 뒤 두 번째 손가락을 기다리는 시간. */
const PINCH_WAIT_MS = 90
/** 툴바가 차지하는 높이 (아래 여백 제외). */
const TOOLBAR_H = 78
/** 과수원 앞줄 나무의 열매 수 표 아래 끝 (cy 에서). 과수원에서는 여기까지 도구바 위로 보이게 한다. */
const ORCHARD_FRONT = 116
const TAB_BG: Partial<Record<Tab, string>> = { book: '#e4eec2' }

/** 불꽃놀이 밤은 밤 화면을 이만큼 오래 보여 준다. */
const FIREWORKS_MS = 3200

export default function GameScreen() {
  const g = useFarmGame()
  const { scale, w, h, edges, unit } = useStage()
  // 밭은 고정 크기. 배경 그림의 빈 잔디가 밭 자리와 맞아야 해서 배경도 밭 한가운데를 기준으로 놓는다.
  // 배경보다 높은 화면(태블릿)에서는 배경을 바닥에 붙이고 위는 하늘색으로 잇는다.
  const cx = snap(w / 2)
  const cy = snap(Math.min(Math.max(h * 0.5 + 24, h - BG_H / 2), h - edges.bottom - TOOLBAR_H - 4 - FIELD_UP))
  const [place, setPlace] = useState<Island>('farm')
  /** 성섬에서는 높은 성을 올려다볼 수 있게 위로 더 끌 수 있다. */
  // 어장에서 호수를 톡 누르면 낚시한다 (섬 그림 좌표로 바꿔 넘긴다).
  const { cols, rows } = fieldOf(g.level)
  const fieldW = TILE_W * cols + GAP * (cols - 1)
  const fieldH = TILE_H * rows + GAP * (rows - 1)
  const fishTapAt = useCallback((x: number, y: number) => fishTap(240 + (x - cx) / PX, 135 + (y - cy) / PX), [cx, cy])
  // 드래그 농사가 열려 있으면 농장 밭 위에서 시작한 한 손가락 끌기는 섬을 옮기지 않는다 (밭을 쓸어야 하니까).
  const dragOn = place === 'farm' && g.dragSlots > 0
  // 과수원도 같다: 나무 · 빈자리에서 시작한 끌기는 나무를 쓸고 지나가는 손길이다.
  const orchardTrees = g.extras.orchard.trees
  const panBlocks = useMemo<Rect[]>(() => {
    if (place === 'orchard' && g.dragSlots > 0) return orchardBlocks(orchardTrees, cx, cy)
    if (!dragOn) return []
    const top = cy - FIELD_UP
    const r: Rect[] = [[cx - fieldW / 2, top, cx + fieldW / 2, top + fieldH]]
    if (g.level >= FIELD2_LEVEL) {
      const f2w = TILE_W * 7 + GAP * 6
      const f2t = top + LOWER_D * PX
      r.push([cx - f2w / 2, f2t, cx + f2w / 2, f2t + TILE_H * 4 + GAP * 3])
    }
    return r
  }, [dragOn, place, g.dragSlots, orchardTrees, cx, cy, fieldW, fieldH, g.level])
  const pan = usePan({
    w, h, cx, cy, scale, up: place === 'castle' ? CASTLE_UP : 0, down: place === 'farm' && g.level >= FIELD2_LEVEL ? LOWER_D * PX : 0,
    onTap: place === 'fishery' ? fishTapAt : undefined,
    blocks: panBlocks,
  })
  /** 화면 고정을 켜면 끌기 · 확대를 끈다 (톡 누르기는 그대로). */
  const panGesture = useMemo(() => (g.extras.viewLock ? Gesture.Tap().enabled(false) : pan.gesture), [g.extras.viewLock, pan.gesture])
  /** 두 번째 밭 (Lv.40): 섬 아래쪽 땅에 7×4, 첫 번째 밭 자리에서 LOWER_D 아래. 칸 번호는 28~55. */
  const field2 = g.level >= FIELD2_LEVEL
  const F2_COLS = 7
  const F2_ROWS = 4
  const f2W = TILE_W * F2_COLS + GAP * (F2_COLS - 1)
  const f2H = TILE_H * F2_ROWS + GAP * (F2_ROWS - 1)
  const f2Top = cy - FIELD_UP + LOWER_D * PX
  /** 농장의 처음 자리. 좁은 밭은 원래 크기로 다 보이고, 넓은 밭은 앞줄이 도구 막대에 가리지 않게 조금 줄인다. */
  const seeFarm = (ms?: number) => (rows > 3 ? pan.showField(fieldH - FIELD_UP, h - edges.bottom - TOOLBAR_H - 4, ms) : pan.reset(ms))
  const [tab, setTab] = useState<Tab | null>(null)
  const bagDrawer = useBagDrawer()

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
  /** 잠들기 전 오늘 축제, 그리고 깰 때 할 일 (축제 날 아침은 광장에서 눈을 뜬다). */
  const festRef = useRef(g.festival)
  const wakeRef = useRef(() => {})
  useLayoutEffect(() => {
    sleepRef.current = g.sleep
    festRef.current = g.festival
  })
  /** 여름 불꽃놀이 밤인지 (밤 전환 화면 위에 불꽃). */
  const [fireworks, setFireworks] = useState(false)
  /** 잠들기 전에 써지는 오늘 일기 (끝나면 밤으로). */
  const [writing, setWriting] = useState<DiaryEntry | null>(null)
  const reduceMotion = useReducedMotion()
  const startNight = useCallback(() => {
    setWriting(null)
    if (nightBg) return
    setNightBg(true)
    nightTimers.current.push(
      setTimeout(() => {
        const boom = festRef.current === 'fireworks'
        setFireworks(boom)
        sleepRef.current()
        wakeRef.current()
        setNightShow(true)
        nightTimers.current.push(
          setTimeout(() => {
            setNightShow(false)
            setNightBg(false)
          }, boom ? FIREWORKS_MS : NIGHT_HOLD_MS),
        )
      }, 420),
    )
  }, [nightBg])
  const handleSleep = useCallback(() => {
    if (nightBg || writing) return
    if (reduceMotion) return startNight()
    setWriting(g.todayEntry())
  }, [nightBg, writing, reduceMotion, startNight, g])
  const scene = sceneOf(g.season)
  const look = lookOf(g.season)
  // 기력을 쓸수록 해가 기운다 (노을).
  useEffect(() => setDusk(1 - Math.min(1, g.stamina / g.staminaMax)), [g.stamina, g.staminaMax])
  const gender = g.extras.profile?.gender ?? null
  useLayoutEffect(() => setGender(gender), [gender])
  // 겨울이면 배경음을 겨울 곡으로.
  useEffect(() => setBgmWinter(g.season === '겨울'), [g.season])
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
  const { orchard, fishery, ranch, mine, mill, castle, village, market } = g.extras
  /** 왕궁 작위 단계 (0 평민 ~ 6 공작): 보이는 혜택이 단계마다 열린다. */
  const rank = rankOf(castle.favor)
  const [staminaAd, setStaminaAd] = useState(false)
  // 기력이 모자랄 때마다 광고로 채우기 창 (본 적 없는 tiredAsk 가 있으면 연다).
  const [tiredSeen, setTiredSeen] = useState(0)
  const staminaOpen = staminaAd || g.tiredAsk > tiredSeen
  const closeStamina = () => {
    setStaminaAd(false)
    setTiredSeen(g.tiredAsk)
  }
  // 한 개 더 띄움은 15초 뒤 저절로 닫힌다.
  const dismissBonus = g.dismissBonus
  useEffect(() => {
    if (!g.bonusAsk) return
    const t = setTimeout(dismissBonus, 15000)
    return () => clearTimeout(t)
  }, [g.bonusAsk]) // eslint-disable-line react-hooks/exhaustive-deps
  const dismissMoment = g.dismissMoment
  const momentOn = g.levelAsk || g.festAsk || g.auctionAsk
  useEffect(() => {
    if (!momentOn) return
    const t = setTimeout(dismissMoment, 15000)
    return () => clearTimeout(t)
  }, [momentOn]) // eslint-disable-line react-hooks/exhaustive-deps
  // 보상형 광고 SDK 는 처음 한 번 미리 켜 둔다 (광고를 미리 불러 놓는다).
  useEffect(() => {
    initAds()
    warmSfx()
  }, [])
  // 게임 날짜로 7일마다 (7 · 14 · 21 … 일째) 밤이 걷혀 아침이 될 때 전면 광고 한 편.
  const wasNight = useRef(false)
  useEffect(() => {
    if (wasNight.current && !nightBg && g.day > 0 && g.day % 7 === 0) showInterstitial()
    wasNight.current = nightBg
  }, [nightBg, g.day])
  // 핑크 테마면 창 · 버튼도 핑크로.
  useEffect(() => {
    setUiPink(g.extras.theme === 'pink')
  }, [g.extras.theme])
  const isleCtx = useMemo(() => ({ theme: g.extras.theme, look, tier: estateOf(rank) }), [g.extras.theme, look, rank])
  // 세이브를 초기화하면 다리도 사라지므로 농장으로 돌아온다.
  // 처음엔 농장섬만 보이고, 레벨이 오르면 섬마다 팻말 · 다리 · 지도가 하나씩 생긴다.
  const seen = seenIsles(g.level, { orchard: orchard.open, fishery: fishery.open, ranch: ranch.open, mine: mine.open, mill: mill.open, castle: castle.open, village: village.open, market: market.open })
  const reachable = { ranch: orchard.open && ranch.open, orchard: orchard.open, farm: true, plaza: seen.plaza, fishery: fishery.open, mine: fishery.open && mine.open, mill: fishery.open && mine.open && mill.open, castle: castle.open, village: village.open, market: seen.plaza && market.open }
  const here = reachable[place] ? place : 'farm'
  /** 어장 · 목장 창: 다리 놓기, 또는 미끼를 넣을 통발 / 동물을 들일 우리 번호. */
  const [fishAsk, setFishAsk] = useState<'bridge' | null>(null)
  const [ranchAsk, setRanchAsk] = useState<'bridge' | number | null>(null)
  /** 도축 창 (우리 번호). */
  const [butcherAsk, setButcherAsk] = useState<number | null>(null)
  const [nameAsk, setNameAsk] = useState<number | null>(null)
  const [mineAsk, setMineAsk] = useState(false)
  const [mapOpen, setMapOpen] = useState(false)
  /** 풍차섬 · 성섬 창: 다리 놓기 / 열기구 표, 기계 하나, 의뢰 한 장. */
  const [millAsk, setMillAsk] = useState(false)
  const [castleAsk, setCastleAsk] = useState(false)
  /** 왕궁 납품: 짐 싣기 창, 걷는 중인 노새(바친 결과), 알현 창. 집 안 진열장. */
  const [loadOpen, setLoadOpen] = useState(false)
  const [muleRun, setMuleRun] = useState<TributeResult | null>(null)
  const [audience, setAudience] = useState<TributeResult | null>(null)
  const [homeOpen, setHomeOpen] = useState(false)
  const [machine, setMachine] = useState<MachineId | null>(null)
  const [decree, setDecree] = useState<number | null>(null)
  /** 동료 마을 · 시장섬 창: 다리 놓기, 동료 가게 · 서재 · 집, 가게 칸 · 일꾼 · 단골. */
  const [monsterAsk, setMonsterAsk] = useState<MonsterId | null>(null)
  const [letterOpen, setLetterOpen] = useState(false)
  /** 농장 연금술 공방 창. */
  const [alchemyOpen, setAlchemyOpen] = useState(false)
  /** 공방을 아직 안 열었을 때: 1000G 로 열기 창. */
  const [workshopAsk, setWorkshopAsk] = useState(false)
  /** 광장 친구 · 왕국 이야기 창. */
  const [friend, setFriend] = useState<{ id: PersonId; line: string } | null>(null)
  const [storyOpen, setStoryOpen] = useState(false)
  const [talesOpen, setTalesOpen] = useState(false)
  // 처음 시작하면 그림일기가 펼쳐진 채로 시작한다 (첫 장이 아직 안 써졌을 때, 이름을 정한 뒤 한 번).
  const diaryShown = useRef(false)
  useEffect(() => {
    if (started && g.extras.profile && g.mainNow === 0 && !diaryShown.current) {
      diaryShown.current = true
      setTalesOpen(true)
    }
  }, [started, g.extras.profile, g.mainNow])
  /** 출석 창. 출석은 받을 게 있으면 켜자마자 연다 (처음 며칠은 빼고). */
  const [attendOpen, setAttendOpen] = useState(() => g.attendable && g.level >= 3 && g.extras.profile !== null)
  /** 광장 사람의 부탁 창, 들어준 뒤 그 사람이 하는 고맙다는 말. */
  const [errandOpen, setErrandOpen] = useState(false)
  const [heard, setHeard] = useState<{ folk: FolkId; text: string; n: number } | null>(null)
  useEffect(() => {
    if (!heard) return
    const t = setTimeout(() => setHeard(null), 3200)
    return () => clearTimeout(t)
  }, [heard])
  const away = here !== 'farm'
  const millDone = Object.values(mill.slots).some((b) => b?.left === 0)
  const castleReady = castle.decrees.some((d) => d && canFulfill(g, d))
  /** 앱으로 돌아오면 출석 날짜를 새로 본다 (자정을 넘겨 켜 둔 경우). */
  const { refreshToday } = g
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') refreshToday()
    })
    return () => sub.remove()
  }, [refreshToday])
  /** 과수원 창: 다리 놓기, 또는 묘목을 심을 자리 번호. */
  const [orchardAsk, setOrchardAsk] = useState<'bridge' | 'expand' | null>(null)
  const [orchardTool, setOrchardTool] = useState<OrchardTool>('picker')
  const [ranchTool, setRanchTool] = useState<RanchTool>('hand')
  const { event } = g.extras
  const [merchantOpen, setMerchantOpen] = useState(false)
  const goldRef = useRef<HostInstance>(null)
  const panelGoldRef = useRef<HostInstance>(null)
  /** 상단바의 재산 칸을 가리는 넓은 창. 제목줄에 재산 칸이 따로 있다. */
  const wide = tab === 'shop' || tab === 'tools' || (tab === 'book' && g.bookUnlocked)
  // 흔들림 세기: 떠 있는 흔들림 중 가장 센 것 (희귀 발견이 꽂히는 순간, 등급만큼).
  const shakes = g.shows.filter((s) => s.kind === 'shake')
  const shake = useShake(shakes.length > 0 ? shakes[shakes.length - 1].id : 0, Math.max(0, ...shakes.map((s) => s.level ?? 2)))
  /** 섬을 한 번이라도 옮겼는지. 처음 켤 때는 미끄러져 들어오지 않는다. */
  const [moved, setMoved] = useState(false)
  /** 새 섬이 들어오는 쪽: 1 이면 오른쪽에서. */
  const [side, setSide] = useState(1)
  const go = (to: Island) => {
    setMoved(true)
    setSide(PLACES.indexOf(to) > PLACES.indexOf(here) ? 1 : -1)
    if (to === 'farm') seeFarm()
    else if (to === 'orchard') pan.showField(ORCHARD_FRONT, h - edges.bottom - TOOLBAR_H - 4)
    // 성섬은 높은 성이 보이게 조금 올려다본 자리에서 시작한다.
    else if (to === 'castle') pan.lift(CASTLE_UP * 0.75)
    else pan.reset()
    setPlace(to)
  }
  useLayoutEffect(() => {
    wakeRef.current = () => {
      if (festivalOn(g.day + 1) && reachable.plaza && here !== 'plaza') go('plaza')
    }
  })
  const [festOpen, setFestOpen] = useState(false)
  // 소원 분수 대박 · 초대박: 금화 · 보석이 샘솟는 동안 분수를 크게 들여다봤다가 돌아온다.
  const burstId = g.wishBurst?.id
  useEffect(() => {
    if (burstId && place === 'plaza') pan.peek(0, (150 - 135) * PX, 1.8, 3600)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 대박이 새로 터질 때만
  }, [burstId])
  // 껐다 켜도 마지막 섬에서 다시 시작하도록 기억해 둔다 (시작 화면을 지난 뒤부터).
  useEffect(() => {
    if (started) saveLastPlace(here)
  }, [started, here])
  /** 시작 화면에서 들어갈 때: 마지막으로 있던 섬으로 (미끄러지지 않고 바로). 못 가는 섬이면 농장. */
  const enter = async () => {
    const to = await loadLastPlace()
    setStarted(true)
    if (to === 'farm' || !reachable[to]) return seeFarm(500)
    if (to === 'orchard') pan.showField(ORCHARD_FRONT, h - edges.bottom - TOOLBAR_H - 4)
    else pan.reset()
    setPlace(to)
  }
  /** 왼쪽 아래 '방금 거둔 것' 버튼 (어느 섬에서나). 펼친 패널에서 창고를 연다. */
  const { open: bagOpen, seen: bagSeen, setOpen: setBagOpen, setSeen: setBagSeen } = bagDrawer
  const bag = useMemo(
    () => <BagDrawer recent={g.recent} state={{ open: bagOpen, seen: bagSeen, setOpen: setBagOpen, setSeen: setBagSeen }} onOpenBag={() => setTab('bag')} />,
    [g.recent, bagOpen, bagSeen, setBagOpen, setBagSeen],
  )
  const menuOpen = Boolean(talesOpen || tab || g.discovery || showUnlock || g.expandAsk !== null || g.field2Ask !== null || orchardAsk !== null || fishAsk !== null || ranchAsk !== null || butcherAsk !== null || nameAsk !== null || festOpen || mineAsk || mapOpen || millAsk || castleAsk || machine !== null || decree !== null || errandOpen || monsterAsk !== null || letterOpen || alchemyOpen || workshopAsk || attendOpen || (started && !g.extras.profile) || friend !== null || storyOpen || g.ceremony !== null || merchantOpen || nightBg)
  const ex = g.expansion
  // 다음 개간 칸 표시: 레벨 부족 / 골드 부족 / 지금 가능 을 확실히 구분한다.
  const lockState: LockState | undefined = ex ? (g.level < ex.level ? 'level' : g.gold < ex.price ? 'poor' : 'ready') : undefined
  const lockTag = !ex ? undefined : lockState === 'level' ? `Lv.${ex.level} 필요` : lockState === 'poor' ? `${ex.price}G 부족` : `${ex.price}G 개간`
  const { seedBag, tools: toolLv, fertPlus } = g.extras
  const tools = useMemo(
    () =>
      TOOLS.filter((t) =>
        t.id in CROPS ? g.unlocked.includes(t.id as CropId) || (seedBag?.[t.id as CropId] ?? 0) > 0 : t.id !== 'fertilizer' || g.fertilizerUnlocked,
      ).map((t) => (t.id in CROPS && !g.unlocked.includes(t.id as CropId) ? { ...t, label: `${t.label} ${seedBag?.[t.id as CropId] ?? 0}` } : t.id === 'hoe' || t.id === 'water' || t.id === 'sickle' ? { ...t, cost: toolCost(t.id, toolLv), sprite: toolSprite(t.id, toolLv[t.id]) } : t.id === 'fertilizer' && fertPlus > 0 ? { ...t, label: `${t.label} (고급 ${fertPlus})` } : t)),
    [g.unlocked, g.fertilizerUnlocked, seedBag, toolLv, fertPlus],
  )
  const upgradeRef = useRef(g.upgradeDrag)
  useLayoutEffect(() => {
    upgradeRef.current = g.upgradeDrag
  })
  const onUpgrade = useCallback(() => upgradeRef.current(), [])
  const dragShow = g.diamonds > 0 || g.dragSlots > 0
  const drag = useMemo(() => ({ visible: dragShow, slots: g.dragSlots, diamonds: g.diamonds, onUpgrade }), [dragShow, g.dragSlots, g.diamonds, onUpgrade])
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
      setMapOpen(false)
      setMineAsk(false)
      setMillAsk(false)
      setCastleAsk(false)
      setMachine(null)
      setDecree(null)
      setMonsterAsk(null)
      setLetterOpen(false)
      setErrandOpen(false)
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
  const dragState = useRef({ slots: 0, opened: [] as number[] })
  useLayoutEffect(() => {
    dragState.current = { slots: g.dragSlots, opened: g.opened }
  })
  /** 창 좌표에 있는 밭 칸 번호 (없으면 -1). */
  const plotAt = (px: number, py: number) => {
    const at = pan.locate(px, py)
    const x = at.x - (cx - fieldW / 2)
    const y = at.y - (cy - FIELD_UP)
    const c = Math.floor(x / (TILE_W + GAP))
    const r = Math.floor(y / (TILE_H + GAP))
    if (!(c < 0 || c >= cols || r < 0 || r >= rows || x - c * (TILE_W + GAP) > TILE_W || y - r * (TILE_H + GAP) > TILE_H)) return r * cols + c
    if (!field2) return -1
    const x2 = at.x - (cx - f2W / 2)
    const y2 = at.y - f2Top
    const c2 = Math.floor(x2 / (TILE_W + GAP))
    const r2 = Math.floor(y2 / (TILE_H + GAP))
    if (c2 < 0 || c2 >= F2_COLS || r2 < 0 || r2 >= F2_ROWS || x2 - c2 * (TILE_W + GAP) > TILE_W || y2 - r2 * (TILE_H + GAP) > TILE_H) return -1
    return PLOT_COUNT + r2 * F2_COLS + c2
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
  /** 첫 칸은 두 번째 손가락(확대)이 오지 않는지 잠깐 보고 일한다. 움직이거나 떼면 바로 일한다. */
  const firstTouch = useRef<{ x: number; y: number; timer: ReturnType<typeof setTimeout> } | null>(null)
  const dropFirst = () => {
    const f = firstTouch.current
    if (f) clearTimeout(f.timer)
    firstTouch.current = null
    return f
  }
  const workFirst = () => {
    const f = dropFirst()
    if (f) touchPlot(f.x, f.y)
  }
  // 밭 모양이 바뀌면(레벨 업 · 초기화) 다시 맞춰 보인다. 쓸던 중이면 칸이 옮겨 갔으므로 그 드래그는 멈춘다.
  // 다음 손가락 움직임보다 먼저 멈춰야 해서 useLayoutEffect 를 쓴다.
  const shape = useRef(cols)
  useLayoutEffect(() => {
    if (shape.current === cols) return
    shape.current = cols
    worked.current = Infinity
    if (started && here === 'farm') seeFarm(500)
  })
  const onDragStart = (e: GestureResponderEvent) => {
    visited.current = new Set()
    worked.current = 0
    dropFirst()
    const { pageX: x, pageY: y } = e.nativeEvent
    firstTouch.current = { x, y, timer: setTimeout(workFirst, PINCH_WAIT_MS) }
  }
  const onDragMove = (e: GestureResponderEvent) => {
    const { pageX: x, pageY: y } = e.nativeEvent
    const f = firstTouch.current
    if (f && Math.hypot(x - f.x, y - f.y) < 8) return
    workFirst()
    touchPlot(x, y)
  }

  const boardCrops = g.orders.map((o) => (o.grade === 0 ? o.crop : (gradeId(o.crop, o.grade) as SpriteName)))

  // 출렁다리 옆 (좁은 화면에서는 왼쪽 끝에 붙인다). 다리를 놓기 전에는 낡은 팻말이고, 누르면 다리 놓기 창이 뜬다.
  // 광장은 오른쪽 다리 옆, 오른쪽 버튼들 바로 위.
  const signs = (
    <>
      {seen.orchard && <Signpost label="과수원" left x={Math.max(cx - 350, edges.left + 18)} y={cy - 10} old={!orchard.open} dot={orchard.trees.some((t) => t && isRipe(t))} onPress={() => (orchard.open ? go('orchard') : setOrchardAsk('bridge'))} />}
      {/* 과수원 팻말과 마주 보게 오른쪽 다리 어귀에 선다. */}
      {seen.plaza && <Signpost label="광장" x={Math.min(cx + 350, w - edges.right - 18)} y={cy - 10} onPress={() => go('plaza')} />}
    </>
  )

  if (!started)
    return (
      <SeenIsles.Provider value={seen}>
      <SkyWeather.Provider value={g.weather}>
      <View style={styles.root}>
        <View style={{ width: w, height: h, transform: [{ scale }] }}>
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <Farmyard lower={field2} field={{ w: fieldW, h: fieldH, up: FIELD_UP }} theme={g.extras.theme} rank={rank} rain={g.rain} scene={scene} cx={cx} cy={cy} decoSlots={g.extras.decoSlots} chickens={g.extras.chickens.length} hens={g.extras.hens} dog={g.extras.dog ? g.extras.dogNow : null} skin={g.extras.skin} bridge={orchard.open} plaza={seen.plaza} boardCrops={boardCrops} onReady={() => setSceneReady(true)} />
            {signs}
            <Weather rain={g.rain} special={g.weather} season={g.season} w={w} h={h} cx={cx} cy={cy} island="farm" />
          </View>
          {!sceneReady ? (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.sky }]} />
          ) : (
          <TitleScreen cy={cy} info={g.day > 1 ? `Lv.${g.level} · ${g.season} ${g.dayOfSeason}일째` : undefined} onStart={enter} />
          )}
        </View>
      </View>
      </SkyWeather.Provider>
    </SeenIsles.Provider>
    )

  return (
    <SeenIsles.Provider value={seen}>
      <SkyWeather.Provider value={g.weather}>
    <View style={styles.root}>
      <View style={{ width: w, height: h, transform: [{ scale }] }}>
        <Animated.View style={[StyleSheet.absoluteFill, shake]} pointerEvents="box-none">
        <GestureDetector gesture={panGesture}>
        <Animated.View style={[StyleSheet.absoluteFill, pan.style]} pointerEvents={menuOpen ? 'none' : 'auto'}>
        <SlideIn key={here} from={side * w} skip={!moved}>
        <IsleLookProvider value={isleCtx}>
        <AboveProvider>
        <WorldProvider>
        <WorldPause.Provider value={menuOpen}>
        {here === 'plaza' ? (
          <>
            <Plaza rain={g.rain} scene={scene} cx={cx} cy={cy} skin={g.extras.skin} onOpen={setTab} level={g.level} onLocked={g.flash} fishery={fishery.open} season={g.season} coins={g.coins} burst={g.wishBurst} aura={g.wishAura} wishPrice={g.wishPrice} onWish={g.wish} weather={g.weather} errand={g.extras.errand} heard={heard} onErrand={() => setErrandOpen(true)} onFriend={(id, line) => setFriend({ id, line })} friends={g.extras.friends} onTell={g.tellLine} castle={castle.open} balloon={seen.castle} rank={rank} rankTitle={RANKS[rank].title} farmerName={g.extras.profile?.name} call={callOf(g.extras.profile)} honor={g.extras.medals.length ? medalOf(g.extras.medals[g.extras.medals.length - 1]).name : undefined} onBalloon={() => (castle.open ? go('castle') : setCastleAsk(true))}  fame={g.festival ? Infinity : g.fame}>
              <Crowd island="plaza" all={!!g.festival} g={g} cx={cx} cy={cy} onFriend={(id, line) => setFriend({ id, line })} />
            </Plaza>
            <FestivalBanner g={g} x={cx} y={cy + (34 - 135) * PX} onPress={() => setFestOpen(true)} />
            <Signpost label="농장" left x={Math.max(cx - 300, edges.left + 26)} y={cy + 40} onPress={() => go('farm')} />
            {/* 어장으로 가는 오른쪽 다리 앞. 다리를 놓기 전에는 낡은 팻말. */}
            {seen.fishery && <Signpost label="어장" x={Math.min(cx + 300, w - edges.right - unit - 36)} y={cy + 4} old={!fishery.open} onPress={() => (fishery.open ? go('fishery') : setFishAsk('bridge'))} />}
          </>
        ) : here === 'orchard' ? (
          <>
            <Orchard onFriend={(id, line) => setFriend({ id, line })} g={g} scene={scene} cx={cx} cy={cy} disabled={menuOpen} tool={orchardTool} onBag={() => setTab('bag')} onExpand={() => setOrchardAsk('expand')} locate={pan.locate} />
            {/* 농장으로 건너가는 줄다리 앞. */}
            <Signpost label="농장" x={Math.min(cx + 290, w - edges.right - unit - 36)} y={cy + 32} onPress={() => go('farm')} />
            {seen.ranch && <Signpost label="목장" left x={Math.max(cx - 300, edges.left + 26)} y={cy + 4} old={!ranch.open} dot={ranch.pens.some((p) => p?.ready)} onPress={() => (ranch.open ? go('ranch') : setRanchAsk('bridge'))} />}
          </>
        ) : here === 'fishery' ? (
          <>
            <Fishery g={g} scene={scene} cx={cx} cy={cy} disabled={menuOpen} onBag={() => setTab('bag')} onFriend={(id, line) => setFriend({ id, line })} />
            <Signpost label="광장" left x={Math.max(cx - 300, edges.left + 26)} y={cy + 4} onPress={() => go('plaza')} />
            {/* 광산으로 가는 오른쪽 다리 앞. 다리를 놓기 전에는 낡은 팻말. */}
            {seen.mine && <Signpost label="광산" x={Math.min(cx + 300, w - edges.right - unit - 36)} y={cy + 4} old={!mine.open} onPress={() => (mine.open ? go('mine') : setMineAsk(true))} />}
          </>
        ) : here === 'mine' ? (
          <>
            <Mine g={g} scene={scene} cx={cx} cy={cy} disabled={menuOpen} onBag={() => setTab('bag')} onFriend={(id, line) => setFriend({ id, line })} />
            <Signpost label="어장" left x={Math.max(cx - 300, edges.left + 26)} y={cy + 4} onPress={() => go('fishery')} />
            {/* 풍차섬으로 가는 오른쪽 다리 앞. */}
            {seen.mill && <Signpost label="풍차섬" x={Math.min(cx + 300, w - edges.right - unit - 36)} y={cy + 4} old={!mill.open} dot={millDone} onPress={() => (mill.open ? go('mill') : setMillAsk(true))} />}
          </>
        ) : here === 'mill' ? (
          <>
            <Mill g={g} scene={scene} cx={cx} cy={cy} disabled={menuOpen} onMachine={setMachine} onFriend={(id, line) => setFriend({ id, line })} />
            <Signpost label="광산" left x={Math.max(cx - 300, edges.left + 26)} y={cy + 4} onPress={() => go('mine')} />
          </>
        ) : here === 'castle' ? (
          <>
            <Castle g={g} scene={scene} cx={cx} cy={cy} disabled={menuOpen} onDecree={setDecree} onFriend={(id, line) => setFriend({ id, line })} />
            <CastleHonors rank={rank} cx={cx} cy={cy} />
            {!muleRun && !audience && <MuleStall cx={cx} cy={cy} rested={g.extras.tributeDay === g.day} onPress={() => setLoadOpen(true)} />}
            {muleRun && !audience && <MuleRun cx={cx} cy={cy} onArrive={() => setAudience(muleRun)} />}
            {/* 열기구 선착장 앞: 광장으로 돌아간다. */}
            <Signpost label="광장" left x={Math.max(cx - 290, edges.left + 26)} y={cy + 30} onPress={() => go('plaza')} />
          </>
        ) : here === 'ranch' ? (
          <>
            <Ranch onFriend={(id, line) => setFriend({ id, line })} g={g} scene={scene} cx={cx} cy={cy} disabled={menuOpen} onBuy={setRanchAsk} onBag={() => setTab('bag')} onPen={(i) => (ranchTool === 'hay' ? g.feedOne(i) : ranchTool === 'tag' ? setNameAsk(i) : ranchTool === 'knife' ? setButcherAsk(i) : g.tapPen(i))} />
            <Signpost label="과수원" x={Math.min(cx + 290, w - edges.right - unit - 36)} y={cy + 32} onPress={() => go('orchard')} />
          </>
        ) : (
        <>
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <Farmyard lower={field2} field={{ w: fieldW, h: fieldH, up: FIELD_UP }} theme={g.extras.theme} rank={rank} rain={g.rain} scene={scene} cx={cx} cy={cy} decoSlots={g.extras.decoSlots} chickens={g.extras.chickens.length} hens={g.extras.hens} dog={g.extras.dog ? g.extras.dogNow : null} skin={g.extras.skin} bridge={orchard.open} plaza={seen.plaza} boardCrops={boardCrops} boardDot={g.unseen.requests || g.unseen.trades} onBoard={() => setTab('scroll')} onBag={() => setTab('bag')} onWorkshop={() => (g.extras.workshop ? setAlchemyOpen(true) : setWorkshopAsk(true))} workshopOpen={!!g.extras.workshop} onHouse={() => setHomeOpen(true)} onLetter={() => setLetterOpen(true)} letterRoyal={Boolean(castle.letter)} letterCount={g.extras.mail.filter((m) => !m.read).length + (castle.letter ? 1 : 0)} />
        </View>

        {/* 밭 */}
        <View style={StyleSheet.absoluteFill} pointerEvents={menuOpen ? 'none' : 'box-none'} accessibilityLabel="바람개비 언덕 3번지 밭">
          <View style={[styles.meadow, { left: cx - fieldW / 2, top: cy - FIELD_UP, width: fieldW, height: fieldH }]}>
            {g.plots.slice(0, cols * rows).map((p, i) => {
              const fl = g.floats.some((f) => f.idx === i) ? g.floats.filter((f) => f.idx === i) : NO_FLOATS
              const locked = !g.opened.includes(i)
              const tag = locked && ex?.plots.includes(i) ? lockTag : undefined
              return (
                <View key={i} style={{ position: 'absolute', left: (i % cols) * (TILE_W + GAP), top: Math.floor(i / cols) * (TILE_H + GAP) }}>
                  <PlotTile crow={event?.kind === 'crow' && event.plots.includes(i)} scene={scene} index={i} plot={p} floats={fl} onPress={onPlot} locked={locked} lockTag={tag} lockState={tag ? lockState : undefined} />
                </View>
              )
            })}
            {/* 떠오르는 글자 · 효과는 모든 칸 위에 따로 그린다 (칸을 올리면 아랫줄 작물 머리를 가린다). */}
            {g.plots.slice(0, cols * rows).map((_, i) => {
              const fl = g.floats.filter((f) => f.idx === i)
              return fl.length > 0 && (
                <View key={`f${i}`} pointerEvents="none" style={{ position: 'absolute', left: (i % cols) * (TILE_W + GAP), top: Math.floor(i / cols) * (TILE_H + GAP) }}>
                  <PlotFloats floats={fl} />
                </View>
              )
            })}
          </View>
          {/* 두 번째 밭 (Lv.40, 섬 아래쪽 땅). */}
          {field2 && !g.extras.field2 && (
            <Pressable
              onPress={() => g.setField2Ask(true)}
              accessibilityRole="button"
              accessibilityLabel={`두 번째 밭 땅 열기, 다이아몬드 ${FIELD2_GEMS}개`}
              style={[styles.field2Lock, { left: cx - f2W / 2, top: f2Top, width: f2W, height: f2H }]}
            >
              <View style={styles.field2Sign}>
                <Icon name="lock" size={24} />
                <T bold style={{ fontSize: 13, color: '#fff6da' }}>두 번째 밭</T>
                <View style={styles.field2Price}>
                  <Icon name="gem" size={16} />
                  <T bold style={{ fontSize: 13, color: '#ffffff' }}>{FIELD2_GEMS}</T>
                </View>
              </View>
            </Pressable>
          )}
          {field2 && g.extras.field2 && (
            <View style={[styles.meadow, { left: cx - f2W / 2, top: f2Top, width: f2W, height: f2H }]}>
              {g.plots.slice(PLOT_COUNT, PLOT_COUNT * 2).map((p, k) => {
                const i = PLOT_COUNT + k
                const fl = g.floats.some((f) => f.idx === i) ? g.floats.filter((f) => f.idx === i) : NO_FLOATS
                return (
                  <View key={i} style={{ position: 'absolute', left: (k % F2_COLS) * (TILE_W + GAP), top: Math.floor(k / F2_COLS) * (TILE_H + GAP) }}>
                    <PlotTile crow={event?.kind === 'crow' && event.plots.includes(i)} scene={scene} index={i} plot={p} floats={fl} onPress={onPlot} locked={!g.opened.includes(i)} lockTag={g.field2Next.includes(i) ? `${g.field2Price.toLocaleString()}G 개간` : undefined} lockState={g.gold >= g.field2Price ? 'ready' : 'poor'} />
                  </View>
                )
              })}
              {g.plots.slice(PLOT_COUNT, PLOT_COUNT * 2).map((_, k) => {
                const i = PLOT_COUNT + k
                const fl = g.floats.filter((f) => f.idx === i)
                return fl.length > 0 && (
                  <View key={`f${i}`} pointerEvents="none" style={{ position: 'absolute', left: (k % F2_COLS) * (TILE_W + GAP), top: Math.floor(k / F2_COLS) * (TILE_H + GAP) }}>
                    <PlotFloats floats={fl} />
                  </View>
                )
              })}
            </View>
          )}
          {/* 드래그 농사가 열려 있으면 밭 위 터치를 이 층이 받아, 쓸고 지나간 칸에 지금 도구를 적용한다. 밭 밖을 잡으면 섬이 움직인다. */}
          {g.dragSlots > 0 && !menuOpen && (
            <View
              style={{ position: 'absolute', left: cx - fieldW / 2, top: cy - FIELD_UP, width: fieldW, height: fieldH }}
              // 밭 칸이 아닌 곳은 흘려보내 섬을 잡게 한다.
              onStartShouldSetResponder={(e) => plotAt(e.nativeEvent.pageX, e.nativeEvent.pageY) >= 0}
              // 두 손가락이면 확대 · 축소에 넘긴다.
              onResponderTerminationRequest={(e) => e.nativeEvent.touches.length > 1}
              onResponderTerminate={dropFirst}
              onResponderRelease={workFirst}
              onResponderGrant={onDragStart}
              onResponderMove={onDragMove}
              accessibilityLabel="드래그 농사 영역"
            />
          )}
          {field2 && g.extras.field2 && g.dragSlots > 0 && !menuOpen && (
            <View
              style={{ position: 'absolute', left: cx - f2W / 2, top: f2Top, width: f2W, height: f2H }}
              // 밭 칸이 아닌 곳은 흘려보내 섬을 잡게 한다.
              onStartShouldSetResponder={(e) => plotAt(e.nativeEvent.pageX, e.nativeEvent.pageY) >= 0}
              // 두 손가락이면 확대 · 축소에 넘긴다.
              onResponderTerminationRequest={(e) => e.nativeEvent.touches.length > 1}
              onResponderTerminate={dropFirst}
              onResponderRelease={workFirst}
              onResponderGrant={onDragStart}
              onResponderMove={onDragMove}
              accessibilityLabel="두 번째 밭 드래그 농사 영역"
            />
          )}
        </View>

        {/* 나비는 밭 위로 날아다닌다 (배경 층에 두면 밭 칸 밑으로 지나간다). 풀밭 생물도 같은 층. */}
        {!g.rain && scene !== 'winter' && (
          <View style={backdropFrame(cx, cy)} pointerEvents="none">
            <Butterflies />
          </View>
        )}
        {/* 풀밭 생물은 농장 월드 층에서 사람 · 창고와 함께 발 위치로 앞뒤가 정해진다. */}
        <Critters scene={look} rain={g.rain} ox={cx - BG_W / 2} oy={cy - BG_H / 2} />
        {/* 핑크 테마 마스코트 몽글이: 농장 풀밭을 통통 뛰어다닌다. */}
        {g.extras.theme === 'pink' && (
          <View style={StyleSheet.absoluteFill} pointerEvents={menuOpen ? 'none' : 'box-none'}>
            <Mongle cx={cx} cy={cy} />
          </View>
        )}

        {/* 팻말과 손님은 드래그 층보다 위에 있어야 눌린다. */}
        <View style={StyleSheet.absoluteFill} pointerEvents={menuOpen ? 'none' : 'box-none'}>
          {signs}
          <EventGuest event={event} cx={cx} cy={cy} onPress={() => (event?.kind === 'merchant' ? setMerchantOpen(true) : g.greetSnowman())} onLongPress={event?.kind === 'merchant' ? () => setFriend({ id: 'peddler', line: personLine('peddler', g.extras.friends.peddler, talkOf(g)).text }) : undefined} />
          {event?.kind === 'lostSheep' && <LostSheep cx={cx} cy={cy} onPress={g.returnSheep} />}
        </View>
        </>
        )}
        <View style={StyleSheet.absoluteFill} pointerEvents={menuOpen ? 'none' : 'box-none'}>
          <IslandLife island={here} season={g.season} cx={cx} cy={cy} />
          {here === 'farm' && <FarmVisitor fame={g.fame} friends={g.extras.friends} onTell={g.tellLine} onFriend={(id, line) => setFriend({ id, line })} day={g.day} cx={cx} cy={cy} talk={{ season: g.season, rain: g.rain, weather: g.weather, rank: rank >= 1 ? RANKS[rank].title : undefined, name: g.extras.profile?.name, call: callOf(g.extras.profile) }} />}
          <IslandMonster g={g} island={here} cx={cx} cy={cy} onOpen={setMonsterAsk} />
        </View>
        <CloudShadows frame={backdropFrame(cx, cy)} rain={g.rain} />
        {/* 말풍선은 모든 층 위. */}
        <AboveHost />
        </WorldPause.Provider>
        </WorldProvider>
        </AboveProvider>
        </IsleLookProvider>
        </SlideIn>
        </Animated.View>
        </GestureDetector>

        <Weather rain={g.rain} special={g.weather} season={g.season} w={w} h={h} cx={cx} cy={cy} island={here} />
        <IslandGlow />
        </Animated.View>

        {event?.kind === 'butterfly' && !away && !nightBg && (
          <View style={StyleSheet.absoluteFill} pointerEvents={menuOpen ? 'none' : 'box-none'}>
            <GoldenButterfly w={w} cy={cy} onCatch={g.catchButterfly} onGone={g.missButterfly} />
          </View>
        )}

        {/* HUD · 툴바 · 팝업 */}
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <View style={[styles.header, { top: edges.top + 5, left: edges.left, right: edges.right }]} pointerEvents={menuOpen ? 'none' : 'box-none'}>
            <Header name={g.extras.profile?.name} rank={rank} skin={g.extras.skin} unit={unit} level={g.level} levelXp={g.levelXp} levelXpNeed={g.levelXpNeed} stamina={g.stamina} staminaMax={g.staminaMax} tiredPing={g.tiredPing} gold={g.gold} diamonds={g.diamonds} fame={g.fame} onProfile={() => setTab('farmer')} onSettings={() => setTab('settings')} goldRef={goldRef} onAttend={() => setAttendOpen(true)} attendable={g.attendable} onDiary={() => setTalesOpen(true)} diaryDot={g.talesNews || (g.storyNow !== null && g.storyNow >= 0)} onEnergy={() => setStaminaAd(true)} />
          </View>
          <View style={{ position: 'absolute', top: edges.top + unit + 14, left: edges.left, flexDirection: 'row', gap: 6 }} pointerEvents="none">
            <Calendar season={g.season} dayOfSeason={g.dayOfSeason} rain={g.rain} weather={g.weather} />
            <EventChip event={event} />
            {/* 오늘의 행운 작물: 그날 그 작물은 희귀가 2배 잘 나온다. */}
            <View style={styles.lucky} accessibilityLabel={`오늘의 행운 작물 ${CROPS[g.luckyCrop].name}, 희귀 2배`}>
              <Sprite name={g.luckyCrop} size={24} />
              <T bold style={{ fontSize: 10, color: '#7a4a14' }}>행운 ×2</T>
            </View>
          </View>

          <View
            style={[styles.journal, { right: edges.right, top: 0, bottom: 16, gap: 3 }]}
            pointerEvents={menuOpen ? 'none' : 'box-none'}
          >
            {TABS.slice(1).filter((t) => t.id !== 'bag').map(({ id, label }) => (
              <BadgeButton
              key={id}
              label={id === 'book' && g.bookUnlocked ? '도감' : label}
              onPress={() => setTab(id)}
              unit={unit}
              bg={TAB_BG[id]}
              dot={id === 'book' && g.canClaim}
            >
                <Sprite name={id} />
              </BadgeButton>
            ))}
            <BadgeButton
              label={g.extras.viewLock ? '고정됨' : '화면 고정'}
              onPress={() => {
                g.setViewLock(!g.extras.viewLock)
                g.flash(g.extras.viewLock ? '이제 화면을 끌거나 확대할 수 있어요.' : '화면을 고정했어요. 밭을 만져도 움직이지 않아요.')
              }}
              unit={unit}
              bg={g.extras.viewLock ? '#ffe08a' : '#f6e6c0'}
            >
              <Image source={icons[g.extras.viewLock ? 'lock' : 'lock_open']} contentFit="fill" style={{ width: unit * 0.5, height: unit * 0.5 }} />
            </BadgeButton>
            {seen.plaza && (
              <BadgeButton label="지도" onPress={() => setMapOpen(true)} unit={unit} bg="#f6e6c0">
                <Sprite name="map" />
              </BadgeButton>
            )}
          </View>

          <SleepHint.Provider value={g.sleepHint}>
          <View style={[styles.toolbar, { left: edges.left, right: edges.right, bottom: edges.bottom }]} pointerEvents={menuOpen ? 'none' : 'box-none'}>
            {here === 'orchard' ? (
              <OrchardToolbar drag={drag} level={g.level} treePrice={g.treePrice} pruneCost={g.isleCost('basket')} plantCost={g.plantCost} tool={orchardTool} setTool={setOrchardTool} season={g.season} onSleep={handleSleep} unit={unit} width={w - edges.left - edges.right} bag={bag} />
            ) : here === 'ranch' ? (
              <RanchToolbar tool={ranchTool} setTool={setRanchTool} hay={ranch.hay} collectCost={g.isleCost('pail')} onSleep={handleSleep} unit={unit} width={w - edges.left - edges.right} bag={bag} />
            ) : away ? (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingBottom: 1 }} pointerEvents="box-none">
                {bag}
                <SleepButton unit={unit} onPress={handleSleep} />
              </View>
            ) : (
            <Toolbar
              drag={drag}
              tools={tools}
              tool={g.tool}
              season={g.season}
              setTool={g.setTool}
              readyCount={g.readyCount}
              bag={bag}
              onSleep={handleSleep}
              unit={unit}
              width={w - edges.left - edges.right}
            />
            )}
          </View>
          </SleepHint.Provider>

          {/* 메뉴 패널 */}
          {/* 경매장은 창이 아니라 경매장 안으로 들어간다. */}
          {tab === 'auction' && (
            <View style={[StyleSheet.absoluteFill, { paddingTop: edges.top, paddingBottom: edges.bottom, paddingLeft: edges.left, paddingRight: edges.right }]}>
              <AuctionRoom g={g} onClose={() => setTab(null)} />
            </View>
          )}
          {/* 창고도 창이 아니라 창고 안으로 들어간다. */}
          {tab === 'bag' && (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: '#2a1a10', paddingTop: edges.top, paddingBottom: edges.bottom, paddingLeft: edges.left, paddingRight: edges.right }]}>
              <StoreRoom g={g} place={here} onClose={() => setTab(null)} goldRef={panelGoldRef} />
            </View>
          )}
          {tab && tab !== 'auction' && tab !== 'bag' && (
            <Dim style={[styles.menuBg, { paddingTop: edges.top, paddingBottom: edges.bottom, paddingLeft: edges.left, paddingRight: edges.right }]} onClose={() => setTab(null)}>
              <PopIn style={[styles.menuCard, wide && styles.menuCardWide]}>
                <View accessibilityViewIsModal style={{ maxHeight: '100%' }}>
                  {tab === 'shop' ? (
                    <ShopPanel g={g} onClose={() => setTab(null)} goldRef={panelGoldRef} />
                  ) : tab === 'tools' ? (
                    <ToolShopPanel g={g} onClose={() => setTab(null)} goldRef={panelGoldRef} />
                  ) : (
                    <TabPanel tab={tab} g={g} place={here} onClose={() => setTab(null)} panelGoldRef={panelGoldRef} />
                  )}
                </View>
              </PopIn>
            </Dim>
          )}

          {g.toast && <Toast key={g.toast.id ?? g.toast.msg} message={g.toast.msg} grade={g.toast.grade} icon={g.toast.icon} color={g.toast.color} />}

          {g.field2Ask === true && <Field2Modal price={FIELD2_GEMS} diamonds={g.diamonds} onConfirm={g.openField2} onClose={() => g.setField2Ask(null)} />}
          {typeof g.field2Ask === 'number' && <ExpandModal price={g.field2Price} gold={g.gold} count={1} onConfirm={g.buyField2Plot} onClose={() => g.setField2Ask(null)} />}
          {g.expandAsk !== null && ex && (
            <ExpandModal price={ex.price} gold={g.gold} count={1} onConfirm={g.expand} onClose={() => g.setExpandAsk(null)} />
          )}

          {mapOpen && (
            <WorldMap
              here={here}
              open={reachable}
              seen={seen}
              dots={{ farm: g.readyCount > 0, orchard: orchard.trees.some((t) => t && isRipe(t)), fishery: false, ranch: ranch.pens.some((p) => p?.ready), mill: millDone, castle: castleReady, village: false, market: false }}
              onGo={(to) => {
                setMapOpen(false)
                go(to)
              }}
              onBridge={(to) => {
                setMapOpen(false)
                if (to === 'orchard') setOrchardAsk('bridge')
                else if (to === 'ranch') setRanchAsk('bridge')
                else if (to === 'fishery') setFishAsk('bridge')
                else if (to === 'mine') setMineAsk(true)
                else if (to === 'mill') setMillAsk(true)
                else if (to === 'castle') setCastleAsk(true)
              }}
              onClose={() => setMapOpen(false)}
            />
          )}
          {merchantOpen && <MerchantModal g={g} onClose={() => setMerchantOpen(false)} />}
          {loadOpen && (
            <LoadModal
              g={g}
              onClose={() => setLoadOpen(false)}
              onGo={(load) => {
                const res = g.tribute(load)
                if (!res) return
                setLoadOpen(false)
                setMuleRun(res)
              }}
            />
          )}
          {audience && (
            <AudienceModal
              result={audience}
              onClose={() => {
                setAudience(null)
                setMuleRun(null)
              }}
            />
          )}
          {homeOpen && <HomeModal g={g} onClose={() => setHomeOpen(false)} />}
          {festOpen && <FestivalModal g={g} onClose={() => setFestOpen(false)} />}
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
          {fishAsk === 'bridge' && (
            <BridgeModal
              to={FISHERY_BRIDGE}
              level={g.level}
              gold={g.gold}
              onClose={() => setFishAsk(null)}
              onConfirm={() => {
                setFishAsk(null)
                if (g.openFishery()) go('fishery')
              }}
            />
          )}
          {mineAsk && (
            <BridgeModal
              to={MINE_BRIDGE}
              level={g.level}
              gold={g.gold}
              onClose={() => setMineAsk(false)}
              onConfirm={() => {
                setMineAsk(false)
                if (g.openMine()) go('mine')
              }}
            />
          )}
          {millAsk && (
            <BridgeModal
              to={MILL_BRIDGE}
              level={g.level}
              gold={g.gold}
              onClose={() => setMillAsk(false)}
              onConfirm={() => {
                setMillAsk(false)
                if (g.openMill()) go('mill')
              }}
            />
          )}
          {castleAsk && (
            <BridgeModal
              to={CASTLE_BRIDGE}
              level={g.level}
              gold={g.gold}
              onClose={() => setCastleAsk(false)}
              onConfirm={() => {
                setCastleAsk(false)
                if (g.openCastle()) go('castle')
              }}
            />
          )}
          {machine && <MachineModal g={g} m={machine} onClose={() => setMachine(null)} />}
          {errandOpen && g.extras.errand && (
            <ErrandModal
              g={g}
              onClose={() => setErrandOpen(false)}
              onGive={(text) => {
                const folk = g.extras.errand!.folk
                setErrandOpen(false)
                setHeard((h) => ({ folk, text, n: (h?.n ?? 0) + 1 }))
              }}
            />
          )}
          {started && !g.extras.profile && <ProfileSetup onDone={g.setProfile} />}
          {friend && <FriendModal key={friend.id} g={g} id={friend.id} line={friend.line} onClose={() => setFriend(null)} />}
          {storyOpen && <StoryModal g={g} onClose={() => setStoryOpen(false)} />}
          {talesOpen && !storyOpen && <TalesModal g={g} onClose={() => setTalesOpen(false)} onRoyal={() => setStoryOpen(true)} />}
          {attendOpen && <AttendanceModal attendance={g.extras.attendance} date={g.today} onAttend={g.attend} onClose={() => setAttendOpen(false)} extra={<AdButton g={g} place="attend" short="한 번 더" />} />}
          {staminaOpen && <StaminaAdModal g={g} onClose={closeStamina} />}
          <BonusBanner g={g} />
          {letterOpen && <MailModal g={g} onClose={() => setLetterOpen(false)} />}
          {g.ceremony !== null && <RankCeremony rank={g.ceremony} skin={g.extras.skin} onClose={g.endCeremony} />}
          {monsterAsk && <TameModal g={g} m={monsterAsk} onClose={() => setMonsterAsk(null)} />}
          {decree !== null && <DecreeModal g={g} slot={decree} onClose={() => setDecree(null)} />}
          {ranchAsk === 'bridge' && (
            <BridgeModal
              to={RANCH_BRIDGE}
              level={g.level}
              gold={g.gold}
              onClose={() => setRanchAsk(null)}
              onConfirm={() => {
                setRanchAsk(null)
                if (g.openRanch()) go('ranch')
              }}
            />
          )}
          {butcherAsk !== null && <ButcherModal g={g} slot={butcherAsk} onClose={() => setButcherAsk(null)} />}
          {nameAsk !== null && <NameModal g={g} slot={nameAsk} onClose={() => setNameAsk(null)} />}
          {typeof ranchAsk === 'number' && <AnimalModal g={g} onClose={() => setRanchAsk(null)} onPick={(a) => g.buyAnimal(ranchAsk, a) && setRanchAsk(null)} />}
          {orchardAsk === 'expand' && <TreeExpandModal level={g.level} gold={g.gold} open={g.extras.orchard.trees.length} onClose={() => setOrchardAsk(null)} onConfirm={() => g.expandOrchard() && setOrchardAsk(null)} />}

          {showUnlock && g.pendingUnlock && (
            <UnlockModal level={g.pendingUnlock.level} options={g.pendingUnlock.options} onChoose={g.chooseUnlock} />
          )}

          {alchemyOpen && <AlchemyModal g={g} onClose={() => setAlchemyOpen(false)} />}
          {workshopAsk && (
            <Modal maxWidth={340} onClose={() => setWorkshopAsk(false)}>
              <T bold style={{ fontSize: 17, color: '#5a4024' }}>연금술 공방을 열까요?</T>
              <T style={{ fontSize: 13, color: '#6b5a3e', textAlign: 'center' }}>같은 등급 작물 3 · 5 개를 맡기면 한 등급 위로 합성해 줘요.</T>
              <T bold style={{ fontSize: 13, color: g.gold >= WORKSHOP_PRICE ? '#4f8a2a' : '#b0452f' }}>{WORKSHOP_PRICE}G (보유 {g.gold}G)</T>
              <View style={{ alignSelf: 'stretch' }}>
                <YellowButton label={g.gold >= WORKSHOP_PRICE ? `${WORKSHOP_PRICE}G로 열기` : '골드가 부족해요'} onPress={() => (g.gold >= WORKSHOP_PRICE ? g.openWorkshop() && (setWorkshopAsk(false), setAlchemyOpen(true)) : setWorkshopAsk(false))} />
              </View>
            </Modal>
          )}
          {g.discovery && (
            <DiscoveryModal
              id={g.discovery}
              first={g.firstDiscovery}
              onClose={() => g.setDiscovery(null)}
            />
          )}

          <NightTransition bgActive={nightBg} show={nightShow} day={g.day} rain={g.rain} scene={scene} island={here} pan={pan.style} night={isleLook(isleSeasons(here, g.extras.theme, estateOf(rank)), look).night} lower={here === 'farm' && field2 ? isleLook(farmLowerOf(g.extras.theme), look).night : undefined} cx={cx} cy={cy} open={here === 'orchard' ? { left: ranch.open } : here === 'plaza' ? { right: fishery.open } : here === 'fishery' ? { right: mine.open } : here === 'mine' ? { right: mill.open } : undefined} />
          {fireworks && nightShow && (
            <View style={[StyleSheet.absoluteFill, { zIndex: 61 }]} pointerEvents="none">
              <Fireworks w={w} h={h} />
            </View>
          )}
          <Shows shows={g.shows} onDismiss={g.dismissShow} w={w} h={h} cx={cx} cy={cy} scale={scale} goldRef={wide ? panelGoldRef : goldRef} />
          {writing && <DiaryWriteOverlay entry={writing} onDone={startNight} />}
          {started && !menuOpen && !nightBg && (
            <View style={[StyleSheet.absoluteFill, { zIndex: 54 }]} pointerEvents="box-none">
              <GoldenBird w={w} h={h} onCatch={g.catchGoldBird} />
            </View>
          )}
        </View>
      </View>
    </View>
    </SkyWeather.Provider>
    </SeenIsles.Provider>
  )
}

const styles = StyleSheet.create({
  lucky: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 4, paddingVertical: 1, backgroundColor: '#fff4c8', borderWidth: 2, borderColor: '#d8a040' },
  root: { flex: 1, backgroundColor: colors.sky, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  // zIndex 0: 밭 안의 층(떠오르는 글자 등)이 이 안에서만 겹치게 가둔다. 드래그 층 위로 올라와 터치를 가로채지 않게.
  meadow: { position: 'absolute', zIndex: 0 },
  field2Lock: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  field2Sign: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: '#a8703c', borderWidth: 3, borderColor: '#6a4024' },
  field2Price: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#6a4024', paddingHorizontal: 6, paddingVertical: 2 },
  header: { position: 'absolute' },
  journal: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  toolbar: { position: 'absolute' },
  menuBg: { backgroundColor: 'rgba(40,24,40,0.5)', alignItems: 'center', justifyContent: 'center', zIndex: 30 },
  menuCard: { width: '100%', maxWidth: 390, maxHeight: '100%' },
  // 창고 · 도감 · 상점은 카드 줄을 넓게 보여준다.
  menuCardWide: { maxWidth: 640 },
})
