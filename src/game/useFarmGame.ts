/* eslint-disable react-hooks/purity -- 이 훅의 Math.random · Date.now 는 모두 누를 때 부르는 함수 안에서만 쓴다 (그리는 중에 부르지 않는다). */
import { THEMES, THEME_PRICE, type ThemeId } from './theme'
import { sfx, type Sfx } from '../sfx'
import { FESTIVALS, HARVEST_BONUS, HARVEST_MUL, NOTICE_DAYS, SNOW_GIFT_MUL, SNOW_TROPHY_GIFTS, festivalOn, nextFestival, placeOf, prizeOf, trophyName, yearOf, type FestivalState, type Trophy } from './festival'
import { homeOf, met, newlyMet } from './crowd'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AppState } from 'react-native'
import * as Haptics from 'expo-haptics'
import {
  gradeRank,
  CROPS,
  MAX_STAMINA,
  STAMINA_PER_10,
  maxStamina,
  MERGE_CHANCE,
  mergeNext,
  RARES,
  RUMORS,
  SEASONS,
  seasonFruitGrade,
  TIERS,
  GRADES,
  MANA_PRICE,
  SELL_GRADES,
  DEBRIS_EVERY,
  DEPLETE_CHANCE,
  DEPLETE_EVERY,
  DIAMOND_CHANCE,
  DRAG_START,
  DRAG_UNLOCK_LEVEL,
  dragSlotCost,
  FERTILIZER_PRICE,
  START_CROPS,
  nextExpansion,
  startOpened,
  unlockAt,
  XP,
  WIDE_FIELD_LEVEL,
  levelFromXp,
  xpForLevel,
  emptyFound,
  emptyInventory,
  PRODUCE_IDS,
  gradeId,
  HIDDEN_TIERS,
  initialPlots,
  FIELD2_GEMS,
  field2PlotPrice,
  nextField2,
  FIELD2_LEVEL,
  PLOT_COUNT,
  TOTAL_PLOTS,
  orderDays,
  rollGrade,
  produceName,
  sellPrice,
  tierIndex,
  PRODUCE,
  type CropId,
  type ProduceId,
  type Grade,
  type Inventory,
  type LogEntry,
  type Plot,
  type RareId,
  type SpriteName,
  type Tool,
  SPOT_MS,
  spotLevel,
  HITSTOP_MS,
  INSTANT_MS,
  impactMs,
} from './data'
import {
  HISTORY_MAX,
  NPCS,
  NPC_IDS,
  initialNpcs,
  warmChance,
  type Mood,
  type NpcId,
  type NpcState,
  type Order,
  type RumorTab,
  type Unseen,
} from './npcs'
import { makeToasts, type Toast } from './toasts'
import { FERT_PLUS_BOOST, FERT_PLUS_PRICE, ISLE_TOOLS, TOOL_TIERS, isleTool, isleToolName, isleToolSprite, toolCost, toolName, toolSprite, type IsleToolId, type ToolId } from './tools'
import { wishRank, coinStage, rollWish, wishCost } from './plaza'
import { GEM_DIAMOND, MINE_DIAMOND, MINE_LEVEL, MINE_PRICE, ORES, ORE_YIELD, ROCK_HP, STONE_COPPER, refillRocks, type MineState, type OreId } from './mine'
import { ARTISANS, FRUIT_ORDER, MACHINES, MACHINE_IDS, MILL_BATCH, MILL_LEVEL, MILL_PRICE, RECIPES, nightMill, recipeOf, type ArtisanId, type MachineId, type MillState, type Stuff } from './mill'
import { ERRAND_CHANCE, ERRAND_DAYS, ERRAND_FAME, FOLK_ERRAND, FOLK_LINES, FOLK_WANTS, type Errand } from './folk'
import {
  ALCHEMIST_LEVEL,
  BATCH_MAX,
  PALS,
  STAMINA_POTION,
  VILLAGE_LEVEL,
  VILLAGE_PRICE,
  batchItems,
  finishStar,
  isOre,
  ingName,
  itemPrice,
  wholesale,
  judge,
  masteryLevel,
  recipeOf as palRecipe,
  DISH_DAYS,
  type Ingredient,
  type Item,
  type Taste,
  type Pal,
  type PalId,
  type RecipeId,
  type VillageState,
} from './companions'
import { MARKET_LEVEL, MARKET_PRICE, SHELF_MAX, payDay, sellDay, workerOf, type MarketState } from './market'
import { FIELD2_SLIME_LEVEL, MAX_LEVEL, MONSTERS, MONSTER_IDS, APPEAR_CHANCE, MONSTER_LEVEL, TAME_HEARTS, UPGRADES, slimeWork, isOn, levelOf, needsSnack, type MonsterId } from './monsters'
import { RANK_CAPE, RANK_DUKE, RANK_LETTER, CASTLE_LEVEL, CASTLE_PRICE, RANKS, ROYALS, makeDecree, rankOf, type CastleState, type Need, type PoolId, type Want, type Wish } from './castle'
import { FOG_MAGIC, RAINBOW_BOOST, STORM_BENDS, WEATHER_INFO, rollWeather, type Special } from './weather'
import { BUTTERFLY_GOLD, CROW_GOLD, EVENT_LABEL, GOLDFISH_GOLD, MERCHANT_MUL, SHEEP_WOOL, SNOWMAN_GOLD, WOLF_GOLD, makeEvent, rollEvent, type EventKind, type GameEvent } from './events'
import { rollSig, SIG_GRADE, type SigCtx } from './signature'
import { FISH, FISH_SIZE, FISHERY_LEVEL, FISHERY_PRICE, FISH_IDS, BAITS, HOT_LUCK, HOT_MAGIC, TOURNEY_PRIZES, fishPull, isTourneyDay, makeTourney, rollSize, tourneyRank, type BaitId, hotSpot, rodFish, rodWindow, type FishId, type SpotId, type FisheryState } from './fishery'
import { GROW_DAYS, MEATS, goodCount, growLeft, isGrown, meatOf, meatYield, penName, type MeatId, ANIMALS, GOODS, GOOD_IDS, HAY_PER_WHEAT, HAY_PRICE, LOVE_MAX, RANCH_LEVEL, RANCH_PRICE, loveBoost, newPen, nightPen, type AnimalId, type RanchState } from './ranch'
import { FRUITS, ORCHARD_LEVEL, ORCHARD_PRICE, PICK_COST, PRUNE_AGE, TREE_DAYS, TREE_PRICE, FRUIT_IDS, FRUIT_LEVEL, DIG_COST, needsDig, bearing, canPrune, fruitsAt, treeExpansion, fruitLeft, fruitOrderDays, growTree, isRipe, ripen, type FruitId, type OrchardState, type Tree } from './orchard'
import { decoSlotsOf,
  EGGS,
  EGG_IDS,
  HENS,
  HEN_LUCKY,
  henSprite,
  type EggId,
  type HenId,
  CHICKEN_MAX,
  DECOS,
  DOGS,
  SKINS,
  DOG_MERGE_NEED,
  DOG_PERKS,
  DOG_RANKS,
  dogPerkValue,
  dogRankOf,
  EGG_DAYS,
  EGG_PRICE,
  SEASON_BOOST,
  SEASON_CROPS,
  bookRow,
  claimable,
  cropTitle,
  emptyExtras,
  loadExtras,
  dogSprite,
  skinSprite,
  inSeason,
  type DecoId,
  type DogId,
  type SkinId,
  type Extras,
  type Price,
  type Gender,
  NAME_MAX,
  callOf,
} from './shop'
import type { EffectName, FolkId } from '../assets'
import { bootSave, clearSave, isHydrated, writeSave, type SaveData } from './storage'
import { FOLK_LEVEL, PLACES, PLAZA_LEVEL, PLAZA_SHOP_LEVEL, REVEAL_LEVEL, isleName } from './world'
import { CHILD_GIFT_CHANCE, FRIENDS, giftPoints, perkOf, heartsOf, newFriend, type PersonId, type Gift } from './friends'
import { CHAPTERS, MAIN, chapterNow, taleOf, talesStatus } from './story'
import { DIARY_MAX, STREAK_DAYS, composeDiary, emptyTally, seasonSummary, streakOf } from './diary'
import { personName } from './people'
import { LETTER_EVERY, makeRoyalLetter } from './letters'
import { ASK_POINTS, HELLO_POINTS, MAIL_CHANCE, MAIL_MAX, makeMail, pickSender } from './mail'
import { ATTEND_REWARDS, STREAK_SEED, canAttend, nextAttendDay, nextStreak, rewardText, todayKey, type Reward } from './attendance'
import { AD_BOOST_DAYS, AD_GEMS, AD_MILEAGE, AD_STAMINA, adsLeft, countAd, rollGift, type AdPlace } from './adRewards'
import { MULE_LOAD, dueMedals, isTribute, medalOf, tributeReward, type Load } from './medal'


/** 화면 전체 연출. levelUp: 레벨 업, coins: 돈이 들어옴, shake: 최고 등급 수확. */
export type Show = { id: number; kind: 'levelUp' | 'coins' | 'shake' | 'glory' | 'reward'; /** reward: 크게 찍히는 글자. */ label?: string; /** levelUp: 레벨 · shake: 세기 (1~4). */ level?: number; color?: string; /** glory: 가운데 떠오를 희귀 작물. */ rare?: RareId; /** glory: 몇 개 (2 면 꽂힌 뒤 둘로 갈라진다). */ count?: number; /** glory: 뜸 들이지 않고 바로 꽂힌다 (합성). */ instant?: boolean }

/** 등급별 수확 효과 (0 일반 … 7 태초). */
/** 밭일 · 발견 연출마다 효과음 (희귀는 등급이 높을수록 길고 화려한 소리). */
const FX_SFX: Partial<Record<EffectName, Sfx>> = { till: 'till', sow: 'sow', sprinkle: 'water', harvest: 'pop', unearth: 'dig', burst: 'rare1', beamRare: 'rare2', beamLegend: 'rare3', beamMythic: 'rare4', beamCelestial: 'rare5', beamPrimordial: 'rare5', gem: 'gem' }
const HARVEST_FX: Record<Grade, EffectName> = { 0: 'harvest', 1: 'burst', 2: 'burst', 3: 'beamRare', 4: 'beamLegend', 5: 'beamMythic', 6: 'beamCelestial', 7: 'beamPrimordial', 8: 'burst', 9: 'beamRare', 10: 'beamLegend', 11: 'beamCelestial', 12: 'beamPrimordial', 13: 'beamRare', 14: 'beamRare', 15: 'beamRare', 16: 'beamRare', 17: 'beamRare' }
/** 처음 찾은 작물의 발견 창은 밭의 빛이 보인 뒤에 연다. */
const DISCOVERY_DELAY = 900
/** 밤 화면이 걷힌 뒤 작물이 자라는 연출을 시작한다 (GameScreen 의 밤 길이와 맞춤). */
const GROW_DELAY = 1250
/** 개발용 버튼이 한 번에 주는 골드. */
export const DEV_GOLD = 100000
/** 개발용 버튼이 올려 주는 레벨. */
export const DEV_LEVEL = 100
/** 과수원 나무의 글자는 밭 칸 번호와 겹치지 않게 이 번호부터 쓴다. */
export const TREE_FLOAT = 100
/** 창고 패널에 보이는 방금 거둔 것의 수. */
export const RECENT_MAX = 6
/** count: 같은 작물 · 같은 등급을 거둔 수. 다시 거두면 맨 앞으로 오고 수가 는다. */
export type Recent = { id: number; crop: ProduceId; grade: Grade; count: number }
/** 어장 통발 · 목장 우리의 글자 번호. */
export const TRAP_FLOAT = 200
export const PEN_FLOAT = 300
export const ROCK_FLOAT = 400
/** 풍차섬 기계 · 성섬 의뢰 자리의 떠오르는 글자 번호. */
export const MILL_FLOAT = 420
export const DECREE_FLOAT = 440
/** 어장 낚싯대 찌 자리의 글자 번호. */
export const ROD_FLOAT = 480
/** 낚싯대에 문 것: 던질 때 정해 두고, 제때 당기면 낚는다. */
/** 호수의 물고기 그림자 하나 (헤엄칠 때부터 무엇인지 정해 둔다). */
export type FishShadow = { fish: FishId; grade: Grade }
export type RodBite = FishShadow & { /** 챔질 여유 (ms) · 물고기 힘 · 감는 힘 (배수) · 물때 좋은 낚시터인지 · 크기 (cm). */ window: number; pull: number; reel: number; hot: boolean; size: number }

/** fresh: 처음 거둔 종류 (도감에 새로 오른 일반 등급) — 빛살과 테두리 글씨로 조금 더 크게. */
export type Float = { id: number; idx: number; text: string; rare?: boolean; fx?: EffectName; fresh?: boolean; /** 수확: 칸에서 톡 튀어 오르는 작물 그림. */ pluck?: SpriteName; /** 연속 수확 콤보 수. */ combo?: number; /** 바위: 튀는 돌 조각 수. */ shards?: number; /** 동물을 쓰다듬음: 떠오르는 하트 수. */ hearts?: number; /** 희귀 수확 예고: 칸이 이 색으로 두근두근. */ charge?: string }

const START_LOG: LogEntry[] = [
  { id: 2, day: 1, who: '', npc: 'hero', mood: 'cold', text: NPCS.hero.lines.cold[0], kind: 'rumor' },
  { id: 1, day: 1, who: '길드 접수원', text: '농부님은... 의뢰 게시판 맨 아래쪽을 보세요.', kind: 'rumor' },
]

const startNpcs = (): Record<NpcId, NpcState> => {
  const n = initialNpcs()
  n.hero.history = [{ day: 1, mood: 'cold', text: NPCS.hero.lines.cold[0] }]
  return n
}

const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]
const randInt = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1))
const NO_UNSEEN: Unseen = { town: false, requests: false, trades: false }

/** 희귀 기운: 희귀 이상이 안 나온 수확마다 희귀 확률 +5%, 최대 20번 (2배). 희귀 이상이 나오면 0. */
const PITY_STEP = 0.05
const PITY_MAX = 20
/** 오늘의 행운 작물 희귀 배율. */
const LUCKY_MUL = 2
/** 밤새 깜짝 일이 생길 확률. */
const SURPRISE_CHANCE = 0.25
/** 희귀 수확 예고 (두근두근) 길이 (ms). */
const CHARGE_MS = 450
/** 연속 수확으로 치는 간격 (ms). */
const COMBO_MS = 1200
/** 모든 희귀 배율 (제철 · 행운 작물 · 희귀 기운 · 비료) 을 합쳐도 이 배수까지만. */
const BOOST_CAP = 5
const haptic = (fn: () => Promise<void>) => {
  fn().catch(() => {})
}

/** 연금술 공방을 여는 값. */
export const WORKSHOP_PRICE = 1000

/** 공방 합성 한 번의 결과. */
export type Brew = { crop: ProduceId; grade: Grade; next: Exclude<Grade, 0>; n: 3 | 5; out: number; ok: boolean }

/** 떠돌이 상인이 쳐 주는 값. */
export const merchantPrice = (crop: ProduceId, grade: Grade) => Math.round(sellPrice(crop, grade) * MERCHANT_MUL)

/** All game state + rules, ported 1:1 from the web prototype's App component. */
export function useFarmGame() {
  const [save] = useState(bootSave)
  // 화면이 처음 그려질 때 저장 불러오기가 끝나 있었을 때만 자동 저장한다. 개발 중 Fast Refresh 로
  // 불러오기 전에 빈 새 게임 상태로 다시 그려지면, 그 상태가 기존 저장을 덮어쓰지 않게 막는다.
  const [canSave] = useState(isHydrated)
  const [plots, setPlots] = useState<Plot[]>(() => save?.plots ?? initialPlots())
  const [xp, setXp] = useState(save?.xp ?? 0)
  /** 열린 밭 칸 번호. 같은 단계 안에서는 어느 칸부터 사도 된다. */
  const [ownOpened, setOpened] = useState<number[]>(save?.opened ?? startOpened)
  /** 개간 확인 창을 띄운 칸 번호 (없으면 null). */
  const [expandAsk, setExpandAsk] = useState<number | null>(null)
  /** 두 번째 밭: 땅을 다이아로 열지 묻는 창 (true), 칸 하나를 골드로 일굴지 묻는 창 (칸 번호). */
  const [field2Ask, setField2Ask] = useState<true | number | null>(null)
  /** 황폐한 땅을 한 번이라도 겪으면 툴바에 비료가 생긴다. */
  const [fertilizerUnlocked, setFertilizerUnlocked] = useState(save?.fertilizerUnlocked ?? false)
  /** 돌·뿌리를 치우다 캔 다이아몬드 (아직 쓰임새 없음, 창고에 보관). */
  const [diamonds, setDiamonds] = useState(save?.diamonds ?? 0)
  /** 창고의 마나 송이 (땅 갈다 나오는 희귀물). */
  const [manaMushrooms, setManaMushrooms] = useState(save?.manaMushrooms ?? 0)
  /** 드래그 농사로 한 번에 적용할 수 있는 칸 수. 0 이면 아직 잠김. */
  const [dragSlots, setDragSlots] = useState(save?.dragSlots || (levelFromXp(save?.xp ?? 0) >= DRAG_UNLOCK_LEVEL ? DRAG_START : 0))
  /** 상점 · 도감 보상 · 장식 · 동물. */
  const [extras, setExtras] = useState<Extras>(() => loadExtras(save?.extras, save?.harvests, save?.unlocked))
  const [unlocked, setUnlocked] = useState<CropId[]>(save?.unlocked ?? START_CROPS)
  /** 끝낸 해금 단계 수 (UNLOCKS 앞에서부터). */
  const [unlockStage, setUnlockStage] = useState(save?.unlockStage ?? 0)
  const [tool, setToolRaw] = useState<Tool>(() => {
    const t = save?.tool ?? 'hoe'
    return t in CROPS && !(save?.unlocked ?? START_CROPS).includes(t as CropId) ? 'hoe' : t
  })
  const [day, setDay] = useState(save?.day ?? 1)
  const [stamina, setStamina] = useState(save?.stamina ?? MAX_STAMINA)
  const [gold, setGold] = useState(save?.gold ?? 0)
  const [fame, setFame] = useState(save?.fame ?? 0)
  const [rain, setRain] = useState(save?.rain ?? false)
  const [inventory, setInventory] = useState<Inventory>(save?.inventory ?? emptyInventory)
  // 작물이 새로 생기면 (켜 둔 채로 코드가 바뀐 경우 포함) 빠진 창고 칸을 0으로 채운다.
  if (PRODUCE_IDS.some((k) => !inventory[k])) setInventory({ ...emptyInventory(), ...inventory })
  const [found, setFound] = useState<Record<RareId, number>>(save?.found ?? emptyFound)
  // 도감 항목이 새로 생기면 (켜 둔 채로 코드가 바뀐 경우) 빠진 칸을 0으로 채운다.
  if (found.golden_saffron === undefined) setFound({ ...emptyFound(), ...found })
  const [harvests, setHarvests] = useState(save?.harvests ?? 0)
  /** 출석에 쓰는 실제 날짜. 켤 때, 다시 열 때 (refreshToday) 바뀐다. */
  const [today, setToday] = useState(todayKey)
  const refreshToday = useCallback(() => setToday(todayKey()), [])
  const [log, setLog] = useState<LogEntry[]>(save?.log ?? START_LOG)
  /** 오늘 한 일 (매일 일기용): 잠들 때 일기 한 장으로 쓰고 비운다. */
  const daily = useRef(emptyTally())
  /** 오늘 거둔 수 (고유 등급 '그날 첫 수확' 조건). 잠들면 비운다. */
  const [todo, setTodo] = useState({ harvest: 0 })
  const doodle = (s: SpriteName) => {
    if (!daily.current.doodles.includes(s)) daily.current.doodles.push(s)
  }
  const [npcs, setNpcs] = useState<Record<NpcId, NpcState>>(() => (save ? { ...initialNpcs(), ...save.npcs } : startNpcs()))
  const [orders, setOrders] = useState<Order[]>(save?.orders ?? [])
  /** 소문 창 탭별 새 내용 표시 (게시판의 주황 점). */
  const [unseen, setUnseen] = useState<Unseen>(save?.unseen ?? NO_UNSEEN)
  const [floats, setFloats] = useState<Float[]>([])
  const [shows, setShows] = useState<Show[]>([])
  const [discovery, setDiscovery] = useState<RareId | null>(null)
  /** 토스트. grade/icon 이 있으면 등급 색과 작물 아이콘을 넣은 발견 알림으로 보인다. */
  const [toast, setToast] = useState<Toast | null>(null)
  /** 빨리 이어서 와도 하나씩 읽을 수 있게 줄 세워 보여 준다. 같은 발견은 하나로 합친다. */
  const [toasts] = useState(() => makeToasts(setToast))
  useEffect(() => toasts.clear, [toasts])

  const uid = useRef(Math.max(10, ...(save?.log ?? []).map((e) => e.id)))
  const combo = useRef({ n: 0, at: 0 })
  /** 방금 거둔 것 (최신이 앞, 종류별로 묶어 RECENT_MAX 종까지). 창고 패널에 미니 아이콘으로 보인다. 저장하지 않는다. */
  const [recent, setRecent] = useState<Recent[]>([])
  /** 작위 수여식: 방금 오른 작위 단계 (보여 준 뒤 null). */
  const [ceremony, setCeremony] = useState<number | null>(null)
  const addRecent = (crop: ProduceId, grades: Grade[]) =>
    setRecent((r) => {
      let id = r[0]?.id ?? 0
      let list = r
      // grades 는 최신이 앞이므로 오래된 것부터 앞에 쌓는다.
      for (const grade of [...grades].reverse()) {
        const same = list.find((e) => e.crop === crop && e.grade === grade)
        list = [{ id: ++id, crop, grade, count: (same?.count ?? 0) + 1 }, ...list.filter((e) => e !== same)]
      }
      return list.slice(0, RECENT_MAX)
    })
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>())

  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach(clearTimeout)
    }
  }, [])

  /* ---------- 자동 저장 ---------- */
  const snapshot = useMemo<SaveData>(
    () => ({ plots, tool, day, stamina, gold, fame, rain, inventory, found, harvests, log, xp, unlocked, unlockStage, opened: ownOpened, fertilizerUnlocked, diamonds, npcs, orders, unseen, dragSlots, manaMushrooms, extras }),
    [plots, tool, day, stamina, gold, fame, rain, inventory, found, harvests, log, xp, unlocked, unlockStage, ownOpened, fertilizerUnlocked, diamonds, npcs, orders, unseen, dragSlots, manaMushrooms, extras],
  )
  const latest = useRef(snapshot)

  // 손을 멈추고 2.5초 뒤에 한 번 저장한다 (연달아 누르는 동안 매번 저장하면 터치가 밀린다).
  // 계속 누르고 있어도 10초에 한 번은 저장한다. 앱을 내리면 바로 저장한다 (아래).
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const saveDue = useRef(0)
  useEffect(() => {
    latest.current = snapshot
    if (!canSave) return
    const now = Date.now()
    if (!saveDue.current) saveDue.current = now + 10000
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(
      () => {
        saveTimer.current = null
        saveDue.current = 0
        writeSave(latest.current)
      },
      Math.max(0, Math.min(2500, saveDue.current - now)),
    )
  }, [snapshot, canSave])
  useEffect(
    () => () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    },
    [],
  )

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active' && canSave) writeSave(latest.current)
    })
    return () => sub.remove()
  }, [canSave])

  /* ---------- 파생 값 ---------- */
  const tIdx = tierIndex(fame)
  const tier = TIERS[tIdx]
  const next = TIERS[tIdx + 1]
  const totalFound = Object.values(found).reduce((sum, count) => sum + count, 0)
  const bookUnlocked = totalFound > 0
  const firstDiscovery = discovery !== null && totalFound === 1
  const season = SEASONS[Math.floor((day - 1) / 28) % 4]
  /** 고유 등급 조건을 볼 때 쓰는 오늘의 형편. */
  const sigCtx = (more: Partial<SigCtx> = {}): SigCtx => ({ season, dayOfSeason: ((day - 1) % 28) + 1, rain, weather: weather ?? null, stamina, lucky: false, ...more })
  /** 오늘의 특별한 날씨 (폭풍 · 무지개 · 폭염 · 안개). */
  const weather = extras.weather
  /** 창고와 도감에 줄이 있는 것: 해금한 작물 + (다리를 놓았으면) 과일. */
  const produce = useMemo<ProduceId[]>(
    () => [...unlocked, ...(extras.orchard.open ? fruitsAt(levelFromXp(xp)) : []), ...(extras.fishery.open ? FISH_IDS : []), ...(extras.ranch.open ? GOOD_IDS : [])],
    [unlocked, extras.orchard.open, extras.fishery.open, extras.ranch.open, xp],
  )
  /** 받을 수 있는 도감 보상이 있는지 (도감 버튼의 점). */
  const canClaim = produce.some((c) => claimable(c, found, extras.bookRewards[c] ?? 0))
  const dayOfSeason = ((day - 1) % 28) + 1
  const level = levelFromXp(xp)
  /** 지금 레벨의 최대 기력. */
  const staminaMax = maxStamina(level)
  /** 광장 사람과 친해져 받는 도움: 0 · 0.5 (♥3) · 1 (♥5). */
  const perk = (id: FolkId) => perkOf(extras.friends[id])
  /** 상인: 창고에서 파는 값. 대장장이: 도구 강화값. 귀부인: 묘목값. */
  const merch = (n: number) => Math.round(n * (1 + 0.1 * perk('merchant')))
  const toolPrice = (n: number) => Math.round(n * (1 - 0.2 * perk('smith')))
  const treePrice = Math.round(TREE_PRICE * (1 - 0.3 * perk('lady')))
  /** 섬 도구: 지금 단계의 기력 · 덤 확률. */
  const tool2 = (t: IsleToolId) => isleTool(extras.isleTools, t)
  /** 묘목 심기 · 미끼 넣기 기력 (바구니 · 뜰채를 강화하면 준다). */
  const plantCost = tool2('basket').sub ?? 2
  const extra = (t: IsleToolId) => Math.random() < (tool2(t).bonus ?? 0)
  const levelXp = xp - xpForLevel(level)
  const levelXpNeed = xpForLevel(level + 1) - xpForLevel(level)
  /** 레벨이 닿았는데 아직 고르지 않은 해금 단계 (발견 창이 먼저). */
  const nextUnlock = unlockAt(unlocked)
  const pendingUnlock = nextUnlock && level >= nextUnlock.level ? nextUnlock : null
  const opened = ownOpened
  // 두 번째 밭 칸은 땅을 연 뒤(extras.field2)에만 열려 있을 수 있다. 예전 코드가 미리 열어 둔 칸은 다시 잠근다.
  if (!extras.field2 && ownOpened.some((i) => i >= PLOT_COUNT)) setOpened(ownOpened.filter((i) => i < PLOT_COUNT))
  const expansion = nextExpansion(opened)
  // 밭 칸 수가 늘었으면 (켜 둔 채로 코드가 바뀐 경우 포함) 빈 칸을 이어 붙인다.
  if (plots.length < TOTAL_PLOTS) setPlots([...plots, ...initialPlots().slice(plots.length)])
  const readyCount = useMemo(() => plots.filter((p) => p.crop && p.growth >= CROPS[p.crop].days).length, [plots])

  /* ---------- 동작 ---------- */
  const later = (fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      timers.current.delete(t)
      fn()
    }, ms)
    timers.current.add(t)
  }

  const setViewLock = (on: boolean) => setExtras((x) => ({ ...x, viewLock: on }))
  const setOrchard = (v: Partial<OrchardState>) => setExtras((x) => ({ ...x, orchard: { ...x.orchard, ...v } }))
  const setFishery = (v: Partial<FisheryState>) => setExtras((x) => ({ ...x, fishery: { ...x.fishery, ...v } }))
  const setMine = (v: Partial<MineState>) => setExtras((x) => ({ ...x, mine: { ...x.mine, ...v } }))
  const setMill = (v: Partial<MillState>) => setExtras((x) => ({ ...x, mill: { ...x.mill, ...v } }))
  const setCastle = (v: Partial<CastleState>) => setExtras((x) => ({ ...x, castle: { ...x.castle, ...v } }))
  const setVillage = (v: Partial<VillageState>) => setExtras((x) => ({ ...x, village: { ...x.village, ...v } }))
  const setMarket = (v: Partial<MarketState>) => setExtras((x) => ({ ...x, market: { ...x.market, ...v } }))
  const setPal = (who: PalId, v: Partial<Pal>) => setExtras((x) => ({ ...x, village: { ...x.village, [who]: { ...x.village[who], ...v } } }))
  const setRanch = (v: Partial<RanchState>) => setExtras((x) => ({ ...x, ranch: { ...x.ranch, ...v } }))

  const setEvent = (event: GameEvent | null) => setExtras((x) => ({ ...x, event }))

  const addLog = useCallback((e: Omit<LogEntry, 'id'>) => {
    // 마을소문은 새 소식 점을 띄우지 않는다 (거래신청 · 작물거래만).
    setLog((l) => [{ ...e, id: ++uid.current }, ...l].slice(0, 30))
  }, [])

  const markSeen = useCallback((tab: RumorTab) => setUnseen((u) => (u[tab] ? { ...u, [tab]: false } : u)), [])

  const flash = toasts.flash
  /** 처음으로 심은 작물에 물을 다 줬을 때: '하루 마치기' 버튼에 테두리와 화살표를 띄운다 (잠들면 꺼진다). */
  const [sleepHint, setSleepHint] = useState(false)
  /** 오늘 물을 준 칸: 드래그로 여러 칸을 한 번에 주면 밭 상태가 아직 안 바뀌어 있어서 따로 센다. 잠들면 비운다. */
  const wateredToday = useRef(new Set<number>())
  /** 그 순간 광고: 레벨 업 선물 (레벨), 축제 상품 한 번 더 (골드), 낙찰가 50% 더 (골드). */
  const [levelAsk, setLevelAsk] = useState(0)
  const [festAsk, setFestAsk] = useState(0)
  const [auctionAsk, setAuctionAsk] = useState(0)
  /** 기력이 모자랄 때마다 늘어난다 (값이 바뀌면 화면이 기력 충전 창을 연다). */
  const [tiredAsk, setTiredAsk] = useState(0)
  /** 기력이 모자랄 때마다 늘어난다: 기력 바가 빨갛게 번쩍이며 덜덜. */
  const [tiredPing, setTiredPing] = useState(0)
  const tired = () => {
    setTiredPing((n) => n + 1)
    sfx('error')
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error))
    // 기력이 모자랄 때마다 기력 충전 창을 연다.
    setTiredAsk((n) => n + 1)
  }

  /** 다음 float 소리의 높이 (콤보). */
  const pitch = useRef(1)
  /** 밭일을 연달아 (쓸어서) 하면 소리가 칸마다 조금씩 올라간다. */
  const chain = useRef({ n: 0, at: 0 })
  const float = (idx: number, text: string, fx?: EffectName, rare?: boolean, fresh?: boolean, more?: Pick<Float, 'pluck' | 'combo' | 'shards' | 'hearts' | 'charge'>) => {
    const id = ++uid.current
    const s = fx && FX_SFX[fx]
    if (pitch.current === 1 && (fx === 'till' || fx === 'sow' || fx === 'sprinkle')) {
      const now = Date.now()
      chain.current = now - chain.current.at < 450 ? { n: chain.current.n + 1, at: now } : { n: 1, at: now }
      pitch.current = 1 + Math.min(chain.current.n - 1, 10) * 0.05
    }
    if (s) sfx(s, pitch.current)
    pitch.current = 1
    // 밭일 (갈기 · 씨뿌리기 · 물주기 · 개간) 은 손에 톡 하고 가볍게.
    if (fx === 'till' || fx === 'sow' || fx === 'sprinkle') haptic(() => Haptics.selectionAsync())
    if (fx === 'unearth') haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium))
    setFloats((f) => [...f, { id, idx, text, rare, fx, fresh, ...more }])
    later(() => setFloats((f) => f.filter((x) => x.id !== id)), fresh ? 1800 : 1400)
  }

  /** 희귀 작물 연출이 떠 있는 동안 (그동안 나온 다른 희귀 작물은 번쩍임만). */
  const spotlightUntil = useRef(0)
  const show = (kind: Show['kind'], level?: number, color?: string, rareId?: RareId, label?: string, more?: Pick<Show, 'count' | 'instant'>) => {
    const id = ++uid.current
    const rare = rareId && Date.now() >= spotlightUntil.current ? rareId : undefined
    setShows((s) => [...s, { id, kind, level, color, rare, label, ...more }])
    // 희귀 작물 연출은 등급이 높을수록 오래 머문다 (신화 이상 3초).
    const hold = rare ? SPOT_MS[Math.max(level ?? 0, spotLevel(RARES[rare].grade))] : 1600
    // 합성 성공 (instant) 은 터치해야 닫힌다 (dismissShow).
    if (more?.instant && rare) {
      // 끝없이 막지 않는다: 보통 연출 길이만큼만 (그 뒤 희귀가 또 나오면 그 연출도 뜬다).
      spotlightUntil.current = Date.now() + hold
      return
    }
    if (rare) spotlightUntil.current = Date.now() + hold
    later(() => setShows((s) => s.filter((x) => x.id !== id)), hold)
  }

  /** 돈이 들어오는 모든 곳: 동전이 재산 칸으로 날아간다. */
  /** 오늘 번 골드 (밤에 extras.lastIncome 으로 넘겨 아침에 2배 광고). */
  const earnedToday = useRef(0)
  const earn = (amount: number) => {
    setGold((g) => g + amount)
    // 많이 벌수록 동전이 많이 쏟아진다 (1~4단계). 동전이 재산 칸에 닿을 때마다 짤랑 소리가 올라가고, 큰돈은 진동.
    const lv = amount >= 2000 ? 4 : amount >= 500 ? 3 : amount >= 100 ? 2 : 1
    if (amount > 0) {
      earnedToday.current += amount
      sfx('coin')
      for (let k = 0; k < lv + 2; k++) later(() => sfx('coin', 1 + k * 0.07), 520 + k * 70)
      if (lv >= 3) later(() => haptic(() => Haptics.impactAsync(lv >= 4 ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Medium)), 600)
    }
    show('coins', lv)
  }

  const gainFame = (amount: number) => {
    const after = tierIndex(fame + amount)
    // 같은 순간 · 늦게 오는 발견(히든 품종)이 겹쳐도 앞의 명성을 덮어쓰지 않게.
    setFame((f) => f + amount)
    for (const id of newlyMet(fame, fame + amount)) addLog({ day, who: homeOf(id), text: `새 얼굴이 왔다 — ${personName(id)}`, kind: 'system' })
    if (after > tIdx) {
      addLog({ day, who: '마을 게시판', text: `칭호 획득 — 「${TIERS[after].title}」`, kind: 'system' })
      const r = RUMORS[after][0]
      addLog({ day, who: r.who, text: r.text, kind: 'rumor' })
    }
  }

  /* ---------- 계절 축제 ---------- */

  /** 오늘 열린 축제 (없으면 null)와 그 진행. */
  const festival = festivalOn(day)
  const fest: FestivalState = extras.festival?.day === day ? extras.festival : { day }
  /** 트로피를 진열장에 올린다. */
  const award = (t: Trophy) => {
    setExtras((x) => ({ ...x, trophies: [...(x.trophies ?? []), t] }))
    addLog({ day, who: '광장', text: `${trophyName(t)} 트로피를 받았다! 집 진열장에 올렸다.`, kind: 'system' })
  }
  /** 봄 꽃 축제: 작물 하나를 출품한다 (하루 한 번, 출품한 것은 돌려받지 않는다). */
  const enterFlower = (id: ProduceId, grade: Grade) => {
    if (festival !== 'flower' || fest.entry || inventory[id][grade] < 1) return
    const place = placeOf(grade)
    const prize = prizeOf(place)
    setInventory((inv) => ({ ...inv, [id]: { ...inv[id], [grade]: inv[id][grade] - 1 } }))
    setExtras((x) => ({ ...x, festival: { ...fest, entry: { id, grade, place } } }))
    earn(prize.gold)
    if (prize.gold > 0) setFestAsk(prize.gold)
    gainFame(prize.fame)
    if (place) award({ festival: 'flower', year: yearOf(day), place: place as 1 | 2 | 3 })
    addLog({ day, who: '광장', text: `꽃 축제 품평회에 ${produceName(id, grade)}을(를) 냈다. ${place ? `${place}등!` : '참가상.'} +${prize.gold}G · 명성 +${prize.fame}`, kind: 'system' })
    flash(place ? `품평회 ${place}등! +${prize.gold}G · 명성 +${prize.fame}` : `참가상! +${prize.gold}G · 명성 +${prize.fame}`, { color: '#c8463a' })
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
  }
  /** 가을 수확제: 바구니 하나를 채운다. 셋 다 채우면 덤과 트로피. */
  const giveBasket = (i: number) => {
    const b = fest.baskets?.[i]
    if (festival !== 'harvest' || !b || b.done) return
    if (needHave(b) < b.n) return flash(`${itemName(b)}이(가) ${b.n}개 필요해요. (가진 것 ${needHave(b)}개)`)
    give(b)
    const gold = Math.round((wantPrice(b) * b.n * HARVEST_MUL) / 10) * 10
    const baskets = fest.baskets!.map((x, j) => (j === i ? { ...x, done: true } : x))
    const all = baskets.every((x) => x.done)
    earn(gold + (all ? HARVEST_BONUS.gold : 0))
    if (all) gainFame(HARVEST_BONUS.fame)
    setExtras((x) => ({ ...x, festival: { ...fest, baskets, bonus: all || fest.bonus } }))
    addLog({ day, who: '광장', text: `수확제 바구니에 ${itemName(b)} ${b.n}개를 채웠다. +${gold}G`, kind: 'system' })
    if (gold > 0) setFestAsk(gold)
    if (all) award({ festival: 'harvest', year: yearOf(day), place: 1 })
    flash(all ? `바구니를 다 채웠어요! +${gold + HARVEST_BONUS.gold}G · 명성 +${HARVEST_BONUS.fame}` : `바구니 하나 채움! +${gold}G`, { color: '#c8463a' })
  }

  /** 고급 이상 발견. 처음 찾은 항목만 발견 창(도감 기록)을 띄우고, 이후엔 알림만 띄운다. */
  /** 출석 보상 주기. */
  const grant = (r: Reward) => {
    if (r.gold) earn(r.gold)
    if (r.diamonds) {
      setDiamonds((d) => d + r.diamonds!)
      sfx('gem')
    }
  }
  const gainXp = (amount: number) => {
    const before = levelFromXp(xp)
    const after = levelFromXp(xp + amount)
    setXp(xp + amount)
    if (after > before) {
      addLog({ day, who: '농사 일지', text: `레벨 업! Lv.${after}`, kind: 'system' })
      show('levelUp', after)
      // 10레벨마다 최대 기력 +5 (늘어난 만큼 바로 채워 준다).
      const grow = (Math.floor(after / 10) - Math.floor(before / 10)) * STAMINA_PER_10
      if (grow > 0) {
        setStamina((v) => v + grow)
        later(() => flash(`최대 기력 +${grow}! 이제 ${maxStamina(after)}`, { color: '#3f9a5a' }), 1400)
      }
      daily.current.badges.push(`Lv.${after}`)
      sfx('levelup')
      // 제목이 쾅 찍히는 순간에 맞춰 흔들림 · 진동.
      later(() => {
        show('shake', 1)
        haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
      }, 120)
      later(() => haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)), 380)
      if (before < WIDE_FIELD_LEVEL && after >= WIDE_FIELD_LEVEL) {
        addLog({ day, who: '농사 일지', text: '밭터가 넓어졌다! (7칸씩 4줄)', kind: 'system' })
        flash('밭터가 넓어졌어요! 새 칸을 개간해 보세요.')
      }
      if (after >= DRAG_UNLOCK_LEVEL && dragSlots === 0) {
        setDragSlots(DRAG_START)
        addLog({ day, who: '농사 일지', text: `드래그 농사가 열렸다! (한 번에 ${DRAG_START}칸)`, kind: 'system' })
        flash('드래그 농사가 열렸어요! (밭을 쓸어 보세요)')
      }
      // 새 섬이 보이기 시작한다: 팻말이 서고, 광장은 다리와 지도까지 생긴다.
      for (const id of PLACES) {
        const at = REVEAL_LEVEL[id]
        if (id === 'farm' || before >= at || after < at) continue
        const text = id === 'plaza' ? '광장으로 가는 다리가 놓였다! 하늘섬 지도도 생겼다.' : `${isleName(id)}(으)로 가는 팻말이 섰다.`
        addLog({ day, who: '농사 일지', text, kind: 'system' })
        flash(id === 'plaza' ? '광장으로 가는 다리가 생겼어요! 지도도 열렸어요.' : `${isleName(id)} 팻말이 생겼어요! 다리를 놓으면 건너갈 수 있어요.`)
      }
      // 광장 건물 · 광장 사람들 · 섬 몬스터가 레벨마다 하나씩 풀린다.
      const opens = (at: number) => before < at && after >= at
      for (const [id, name] of [['tools', '도구상점'], ['auction', '경매장']] as const) {
        if (!opens(PLAZA_SHOP_LEVEL[id])) continue
        addLog({ day, who: '광장', text: `${name}이 문을 열었다.`, kind: 'system' })
        flash(`광장에 ${name}이 문을 열었어요!`)
      }
      if (opens(FOLK_LEVEL)) {
        addLog({ day, who: '광장', text: '광장 사람들과 이야기를 나눌 수 있게 됐다.', kind: 'system' })
        flash('광장 사람들에게 말을 걸어 보세요! 부탁도 해 올 거예요.')
      }
      // 과수원 묘목도 레벨마다 하나씩 풀린다 (과수원이 열리는 첫 묘목은 다리 놓을 때 안내).
      for (const f of FRUIT_IDS) {
        if (f === 'cherry' || !opens(FRUIT_LEVEL[f])) continue
        addLog({ day, who: '과수원', text: `새 묘목: ${FRUITS[f].tree}를 심을 수 있게 됐다. (제철 ${FRUITS[f].season})`, kind: 'system' })
        flash(`과수원에 새 묘목! ${FRUITS[f].tree}를 심을 수 있어요.`, { icon: f })
      }
      for (const m of MONSTER_IDS) {
        if (!opens(MONSTER_LEVEL[m])) continue
        const where = MONSTERS[m].island === 'farm' ? '농장' : isleName(MONSTERS[m].island)
        addLog({ day, who: '농사 일지', text: `${where}에 ${MONSTERS[m].name}이(가) 나타나기 시작했다.`, kind: 'system' })
        flash(`${where}에 ${MONSTERS[m].name}이(가) 나타나기 시작해요!`)
      }
    }
  }

  /**
   * 작물마다 거둔 횟수를 센다 (과일은 딴 개수). 히든 품종의 수(777 · 3220)의 배수를 넘을 때마다 그 작물의 히든 품종을 하나씩 준다.
   */
  /** common: 이번에 거둔 것 중 제일 좋은 게 일반 등급 (처음 거둔 종류면 '새 종류!' 를 띄운다. 희귀 이상은 희귀 연출이 대신한다). */
  const countGrown = (crop: ProduceId, n: number, idx: number, common = false) => {
    const before = extras.grown[crop] ?? 0
    const after = before + n
    if (before === 0 && common) {
      daily.current.badges.push(`첫 ${PRODUCE[crop].name}`)
      later(() => {
        sfx('reward')
        float(idx, `새 종류! ${PRODUCE[crop].name}`, undefined, false, true)
      }, 250)
    }
    setExtras((x) => ({ ...x, grown: { ...x.grown, [crop]: (x.grown[crop] ?? 0) + n } }))
    for (const t of HIDDEN_TIERS) {
      const times = Math.floor(after / t.at) - Math.floor(before / t.at)
      if (times <= 0) continue
      const id = gradeId(crop, t.grade)
      setInventory((inv) => ({ ...inv, [crop]: { ...inv[crop], [t.grade]: (inv[crop][t.grade] ?? 0) + times } }))
      addRecent(crop, Array(times).fill(t.grade))
      addLog({ day, who: '농사 일지', text: `${PRODUCE[crop].name}을(를) ${Math.floor(after / t.at) * t.at}번 거두었다. 히든 품종이 찾아왔다!`, kind: 'system' })
      for (let k = 0; k < times; k++) later(() => discover(id, idx), 700 + k * 300)
    }
  }

  const setTool = (t: Tool) => {
    if (t in CROPS && !unlocked.includes(t as CropId) && !(extras.seedBag?.[t as CropId] ?? 0)) return
    setToolRaw(t)
  }

  /** 해금 단계에서 작물 하나를 받는다/고른다. */
  const chooseUnlock = (crop: CropId) => {
    if (!pendingUnlock || !pendingUnlock.options.includes(crop)) return
    setUnlocked((u) => (u.includes(crop) ? u : [...u, crop]))
    setUnlockStage((n) => n + 1)
    setToolRaw(crop)
    addLog({ day, who: '농사 일지', text: `${CROPS[crop].name} 씨앗을 얻었다!`, kind: 'system' })
  }

  /** 전설 이상을 거뒀을 때: 광고 보고 같은 것 한 개 더 (화면 아래에 뜬다). */
  const [bonusAsk, setBonusAsk] = useState<{ crop: ProduceId; grade: Exclude<Grade, 0> } | null>(null)
  const askBonus = (crop: ProduceId, grade: Grade) => {
    // 발견 연출이 다 끝난 뒤에 띄운다 (이름 패널을 가리지 않게).
    if (grade !== 0 && gradeRank(grade) >= gradeRank(4)) later(() => setBonusAsk({ crop, grade }), SPOT_MS[spotLevel(grade)] + 400)
  }

  /** bonusFame: 같은 순간에 함께 나온 다른 발견의 명성. */
  /** force: 합성 성공처럼 매번 크게 (등급이 낮아도 픽셀 '발견!!' 연출, 카드는 안 띄움). */
  const discover = (id: RareId, idx: number, bonusFame = 0, force = false, count = 1) => {
    daily.current.rare.push(RARES[id].name)
    doodle(id as SpriteName)
    const r = RARES[id]
    const label = GRADES[r.grade].label
    setFound((f) => ({ ...f, [id]: f[id] + count }))
    gainFame(r.fame * count + bonusFame)
    addLog({ day, who: '발견', text: `${label} · ${r.name} 발견!`, kind: 'rare' })
    if (!bookUnlocked) addLog({ day, who: '농사 일지', text: '희귀 작물 도감이 열렸다!', kind: 'system' })
    float(idx, `${r.name}!`, HARVEST_FX[r.grade], true)
    // 희귀 이상: 화면이 어두워지고 작물이 위에서 떨어져 '쾅' 꽂힌다. 꽂히는 그 순간에 화면 흔들림 · 강한 진동 · 타격음이 한꺼번에,
    // 높은 등급일수록 세게 흔들리고 진동 여운이 길다.
    const lv = force ? Math.max(1, spotLevel(r.grade)) : spotLevel(r.grade)
    haptic(() => Haptics.selectionAsync())
    if (lv >= 1) {
      later(() => show('glory', lv, GRADES[r.grade].color, id, undefined, force ? { count, instant: true } : undefined), force ? 0 : 250)
      later(() => {
        show('shake', lv)
        sfx('hit')
        haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
      }, force ? INSTANT_MS : 250 + impactMs(lv))
      // 진동 여운: 꽂힌 뒤 점점 약하게.
      for (let k = 1; k <= lv + 1; k++) later(() => haptic(() => Haptics.impactAsync(k <= 1 ? Haptics.ImpactFeedbackStyle.Heavy : k <= 3 ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light)), (force ? INSTANT_MS : 250 + impactMs(lv)) + HITSTOP_MS[lv] + k * 110)
      later(() => haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)), (force ? INSTANT_MS : 250 + impactMs(lv)) + HITSTOP_MS[lv] + (lv + 2) * 110)
    } else haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
    // 합성 성공 (force) 은 카드 없이 픽셀 '발견!!' 연출만. 표면에 정전기가 파직파직 (작은 딸깍 · 아주 약한 진동).
    if (force) {
      for (let k = 0; k < 6; k++)
        later(() => {
          sfx('click', 1.3 + (k % 3) * 0.15)
          haptic(() => Haptics.selectionAsync())
        }, INSTANT_MS + 120 + k * 140 + (k % 2) * 40)
      return
    }
    if (!found[id]) later(() => setDiscovery(id), DISCOVERY_DELAY)
    else flash(`${label} · ${r.name} 발견! (명성 +${r.fame + bonusFame})`, { grade: r.grade, icon: id, key: `found:${id}`, add: r.fame + bonusFame, merge: (n, sum) => `${label} · ${r.name} ${n}개 발견! (명성 +${sum})` })
  }

  /** 잠긴 밭을 눌렀을 때: 바로 다음 칸이면 개간 창, 아니면 안내. */
  const tapLocked = (idx: number) => {
    if (idx >= PLOT_COUNT) {
      if (level < FIELD2_LEVEL) return flash(`Lv.${FIELD2_LEVEL}부터 열 수 있어요.`)
      if (!extras.field2) return setField2Ask(true)
      if (!nextField2(opened).includes(idx)) return flash('앞쪽 밭부터 차례로 개간할 수 있어요.')
      return setField2Ask(idx)
    }
    if (!expansion) return
    if (!expansion.plots.includes(idx)) return flash('앞쪽 밭부터 차례로 개간할 수 있어요.')
    if (level < expansion.level) return flash(`Lv.${expansion.level}부터 개간할 수 있어요. (칸당 ${expansion.price}G)`)
    setExpandAsk(idx)
  }

  /** 두 번째 밭에서 이미 일군 칸 수 · 다음 칸 값. */
  const field2Count = opened.filter((i) => i >= PLOT_COUNT).length
  const field2Price = field2PlotPrice(field2Count)
  /** 두 번째 밭 땅을 다이아로 연다 (칸은 아직 잠겨 있다). */
  const openField2 = () => {
    setField2Ask(null)
    if (level < FIELD2_LEVEL || extras.field2) return
    if (diamonds < FIELD2_GEMS) return flash(`다이아몬드가 부족해요. (${FIELD2_GEMS}개 필요)`)
    setDiamonds((d) => d - FIELD2_GEMS)
    setExtras((x) => ({ ...x, field2: true }))
    sfx('levelup')
    flash('두 번째 밭 땅이 열렸어요! 칸마다 골드로 일굴 수 있어요.')
    addLog({ day, who: '농사 일지', text: `다이아몬드 ${FIELD2_GEMS}개로 섬 아래쪽 두 번째 밭 땅을 열었다.`, kind: 'system' })
  }
  /** 두 번째 밭 칸 하나를 골드로 일군다. */
  const buyField2Plot = () => {
    const idx = field2Ask
    setField2Ask(null)
    if (typeof idx !== 'number' || !extras.field2 || !nextField2(opened).includes(idx)) return
    if (gold < field2Price) return flash(`골드가 부족합니다. (${field2Price.toLocaleString()}G 필요)`)
    setGold((g) => g - field2Price)
    setOpened((o) => (o.includes(idx) ? o : [...o, idx]))
    sfx('coin')
    float(idx, '새 밭!', 'till', false, false, { shards: 12 })
    show('shake', 1)
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
  }

  /** 확인 창에서 고른 한 칸만 산다. */
  const expand = () => {
    const idx = expandAsk
    if (!expansion || idx === null || !expansion.plots.includes(idx)) return setExpandAsk(null)
    if (level < expansion.level) return flash(`Lv.${expansion.level}부터 개간할 수 있어요.`)
    if (gold < expansion.price) return flash(`골드가 부족합니다. (${expansion.price}G 필요)`)
    setGold((g) => g - expansion.price)
    setOpened((o) => (o.includes(idx) ? o : [...o, idx]))
    float(idx, '새 밭!', 'unearth', false, false, { shards: 12 })
    show('shake', 1)
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
    setExpandAsk(null)
    addLog({ day, who: '농사 일지', text: `밭 한 칸을 새로 개간했다. (-${expansion.price}G)`, kind: 'system' })
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
  }

  /* ---------- 돌발 사건 ---------- */

  /** 사건을 시작하고 알림 문구를 돌려준다. 일어날 수 없는 상황이면 null. */
  const startEvent = (kind: EventKind, field: Plot[], on: number, wait: number) => {
    const ev = makeEvent(kind, { plots: field, opened, produce, inventory, dog: extras.dog })
    if (!ev) return null
    setEvent(ev)
    if (ev.kind === 'meteor') {
      setPlots((p) => p.map((x, i) => (i === ev.plot ? { ...x, star: true } : x)))
      later(() => float(ev.plot, '별똥별!', 'beamRare', true), wait)
    }
    const text = {
      crow: `까마귀가 작물을 노려요! 탭해서 쫓아 주세요.${extras.dog ? ' (한 마리는 강아지가 쫓았어요)' : ''}`,
      butterfly: '황금 나비가 날아왔어요! 잡아 보세요.',
      meteor: '밤사이 밭에 별똥별이 떨어졌어요!',
      merchant: ev.kind === 'merchant' ? `떠돌이 상인이 왔어요! 오늘은 ${PRODUCE[ev.crop].name} 값이 ${MERCHANT_MUL}배!` : '',
      snowman: '눈사람이 놀러 왔어요!',
      goldfish: '어장에 황금 물고기가 나타났어요! 잡아 보세요.',
      wolf: '목장 울타리 밖에 늑대가 어슬렁거려요! 쫓아 주세요.',
      lostSheep: '목장 양 한 마리가 농장까지 걸어왔어요!',
    }[kind]
    addLog({ day: on, who: EVENT_LABEL[kind], text, kind: 'system' })
    return text
  }

  const chaseCrow = (idx: number) => {
    // 쓸어서 연달아 쫓아도 맞도록, 남은 까마귀는 늘 최신 상태에서 뺀다.
    setExtras((x) => {
      if (x.event?.kind !== 'crow') return x
      const left = x.event.plots.filter((i) => i !== idx)
      return { ...x, event: left.length ? { kind: 'crow', plots: left } : null }
    })
    setGold((v) => v + CROW_GOLD)
    float(idx, `훠이! +${CROW_GOLD}G`, 'crowFly')
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
  }

  const catchButterfly = () => {
    if (extras.event?.kind !== 'butterfly') return
    setEvent(null)
    earn(BUTTERFLY_GOLD)
    flash(`황금 나비를 잡았어요! +${BUTTERFLY_GOLD}G`, { color: '#c98a1e' })
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
  }
  const missButterfly = useCallback(() => setExtras((x) => (x.event?.kind === 'butterfly' ? { ...x, event: null } : x)), [])

  const greetSnowman = () => {
    if (extras.event?.kind !== 'snowman') return
    if (extras.event.given) return flash('눈사람이 웃고 있어요.')
    setEvent({ kind: 'snowman', given: true })
    earn(SNOWMAN_GOLD)
    flash(`눈사람이 선물을 줬어요! +${SNOWMAN_GOLD}G`, { color: '#4a86c8' })
  }

  const sellToMerchant = (grade: Grade, qty?: number) => {
    if (extras.event?.kind !== 'merchant') return
    const { crop } = extras.event
    const have = inventory[crop][grade]
    const n = Math.min(qty ?? have, have)
    if (!n) return
    const total = n * merchantPrice(crop, grade)
    earn(total)
    setInventory((inv) => ({ ...inv, [crop]: { ...inv[crop], [grade]: inv[crop][grade] - n } }))
    addLog({ day, who: EVENT_LABEL.merchant, text: `${produceName(crop, grade)} ${n}개를 팔아 ${total}G를 벌었다.`, kind: 'system' })
    flash(`+${total}G`)
  }

  const catchGoldfish = () => {
    if (extras.event?.kind !== 'goldfish') return
    setEvent(null)
    if (Math.random() < 0.2) {
      setDiamonds((d) => d + 1)
      flash('황금 물고기가 다이아를 뱉었어요! +1', { icon: 'diamond', color: '#4aa8e0' })
    } else {
      earn(GOLDFISH_GOLD)
      flash(`황금 물고기를 잡았어요! +${GOLDFISH_GOLD}G`, { color: '#c98a1e' })
    }
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
  }
  const chaseWolf = () => {
    if (extras.event?.kind !== 'wolf') return
    setEvent(null)
    earn(WOLF_GOLD)
    flash(`늑대를 쫓았어요! 동물들이 고마워해요. +${WOLF_GOLD}G`, { color: '#6a7a9a' })
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium))
  }
  const returnSheep = () => {
    if (extras.event?.kind !== 'lostSheep') return
    setEvent(null)
    setInventory((inv) => ({ ...inv, wool: { ...inv.wool, 0: inv.wool[0] + SHEEP_WOOL } }))
    addRecent('wool', [0])
    flash(`양을 목장으로 돌려보냈어요! 양털 +${SHEEP_WOOL}`, { icon: 'wool', color: '#8a7a5a' })
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
  }

  /** 개발용: 사건을 바로 일으킨다. */
  const startDevEvent = (kind: EventKind) => {
    if (!__DEV__) return
    flash(startEvent(kind, plots, day, 300) ?? '지금은 일으킬 수 없어요. (까마귀는 다 자란 작물이 있어야 해요)')
  }

  /** 지금 도구를 한 칸에 쓴다. 실제로 일을 했으면 true. quiet 면 '할 일이 없는 칸' 안내를 띄우지 않는다. */
  const act = (idx: number, quiet = false): boolean => {
    let worked = false
    work(idx, quiet, () => {
      worked = true
    })
    return worked
  }

  const work = (idx: number, quiet: boolean, onWork: () => void) => {
    if (!opened.includes(idx)) return tapLocked(idx)
    if (extras.event?.kind === 'crow' && extras.event.plots.includes(idx)) {
      onWork()
      return chaseCrow(idx)
    }
    const skip = (msg: string) => {
      if (!quiet) flash(msg)
    }
    const plot = plots[idx]
    const cost = toolCost(tool, extras.tools)
    const spend = () => {
      if (stamina < cost) {
        tired()
        return false
      }
      setStamina((s) => s - cost)
      onWork()
      return true
    }
    const update = (v: Partial<Plot>) => setPlots((p) => p.map((x, i) => (i === idx ? { ...x, ...v } : x)))

    if (tool === 'hoe') {
      if (plot.debris) {
        if (!spend()) return
        update({ debris: undefined })
        gainXp(XP.hoe)
        if (Math.random() < DIAMOND_CHANCE) {
          setDiamonds((d) => d + 1)
          addLog({ day, who: '발견', text: `${plot.debris === 'stone' ? '돌' : '뿌리'} 밑에서 다이아몬드를 캤다!`, kind: 'rare' })
          flash('반짝! 다이아몬드를 캤어요!', { icon: 'diamond', color: '#4aa8e0' })
          haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
          return float(idx, '다이아몬드!', 'gem', true)
        }
        return float(idx, plot.debris === 'stone' ? '돌을 치웠다' : '뿌리를 캐냈다', 'till')
      }
      if (plot.tilled && !(bookUnlocked && plot.harvested)) return skip('이미 갈아둔 땅입니다.')
      if (!spend()) return
      update({ tilled: true, harvested: false })
      gainXp(XP.hoe)
      if (bookUnlocked && Math.random() < 0.04 * (1 + perk('mage'))) {
        setManaMushrooms((n) => n + 1)
        discover('mana_mushroom', idx)
      }
      else {
        daily.current.tilled++
        float(idx, '땅을 갈았다', 'till')
      }
      return
    }
    if (tool === 'fertilizer') {
      // 고급 비료: 자라는 작물에 뿌린다.
      if (!plot.depleted && plot.crop && !plot.rich && plot.growth < CROPS[plot.crop].days) {
        if (extras.fertPlus < 1) return skip('고급 비료가 없어요. 도구상점에서 살 수 있어요.')
        if (!spend()) return
        setExtras((x) => ({ ...x, fertPlus: x.fertPlus - 1 }))
        update({ rich: true })
        gainXp(XP.fertilizer)
        return float(idx, '고급 비료!', 'sow')
      }
      if (!plot.depleted) return skip(plot.rich ? '벌써 고급 비료를 뿌렸어요.' : '비료가 필요 없는 땅입니다. (고급 비료는 자라는 작물에)')
      if (gold < FERTILIZER_PRICE) return flash(`비료 값이 부족합니다. (${FERTILIZER_PRICE}G 필요)`)
      if (!spend()) return
      setGold((g) => g - FERTILIZER_PRICE)
      update({ depleted: false })
      gainXp(XP.fertilizer)
      return float(idx, `땅이 기름져졌다 (-${FERTILIZER_PRICE}G)`, 'sow')
    }
    if (tool === 'water') {
      if (!plot.crop) return skip('물을 줄 작물이 없습니다.')
      if (plot.watered) return skip('이미 촉촉합니다.')
      if (!spend()) return
      if (weather === 'heat' && !plot.sip) {
        update({ sip: true })
        gainXp(XP.water)
        daily.current.watered++
        return float(idx, '금방 말라요! 한 번 더', 'sprinkle')
      }
      update({ watered: true, sip: undefined })
      wateredToday.current.add(idx)
      if (!extras.waterHint && !wateredToday.current.has(-1) && plots.every((x, i) => !x.crop || x.growth >= CROPS[x.crop].days || x.watered || wateredToday.current.has(i))) {
        wateredToday.current.add(-1) // 같은 드래그 안에서 두 번 띄우지 않게
        setExtras((x) => ({ ...x, waterHint: true }))
        setSleepHint(true)
        flash('물을 다 줬어요! 하루 마치기를 누르면 밤사이 작물이 자라요.')
      }
      gainXp(XP.water)
      daily.current.watered++
      return float(idx, '촉촉', 'sprinkle')
    }
    if (tool === 'sickle') {
      if (!plot.crop) return skip('수확할 작물이 없습니다.')
      const c = CROPS[plot.crop]
      if (plot.growth < c.days) return skip(`아직 덜 자랐습니다. (${plot.growth}/${c.days}일)`)
      if (!spend()) return
      setHarvests((h) => h + 1)
      gainXp(XP.harvest)
      // 연속 수확 콤보: 1.2초 안에 이어 거두면 올라간다. 소리가 점점 높아지고, 5번마다 경험치 덤.
      const now = Date.now()
      combo.current = now - combo.current.at < COMBO_MS ? { n: combo.current.n + 1, at: now } : { n: 1, at: now }
      const cn = combo.current.n
      pitch.current = 1 + Math.min(cn - 1, 12) * 0.045
      if (cn % 5 === 0) gainXp(XP.harvest)
      const crop = plot.crop
      const boost = (inSeason(crop, season) ? SEASON_BOOST : 1) * (weather === 'rainbow' ? RAINBOW_BOOST : 1)
      // 폭풍에 쓰러진 작물은 일반 등급만 (별똥별이 떨어진 칸은 고급).
      const floor = plot.star || plot.rich ? 1 : 0
      // 소원 분수 축복을 받고 심은 작물은 희귀 · 전설 · 신화 중 하나 (셋 중 하나 같은 확률).
      // 희귀 기운 (일반만 연달아 나오면 쌓인다, 최대 2배) · 오늘의 행운 작물 (2배).
      const pity = extras.pity?.[crop] ?? 0
      const luck = (1 + Math.min(pity, PITY_MAX) * PITY_STEP) * (crop === luckyCrop ? LUCKY_MUL : 1)
      // 모든 희귀 배율을 합쳐도 BOOST_CAP 배까지 (희귀가 너무 흔해지지 않게).
      const allBoost = Math.min(BOOST_CAP, boost * luck * (plot.rich ? FERT_PLUS_BOOST : 1))
      const rolled = (plot.blessed ? ([3, 4, 5] as const)[Math.floor(Math.random() * 3)] : plot.bent ? floor : Math.max(floor, rollGrade(crop, harvests, extras.grown[crop] ?? 0, undefined, allBoost, level))) as Grade
      // 고유 등급: 그 작물만의 조건일 때 가끔 (희귀 미만이 나올 자리만 바꾼다).
      const sig = !plot.blessed && !plot.bent && spotLevel(rolled) < 1 && rollSig(crop, extras.grown[crop] ?? 0, sigCtx({ combo: cn, rich: !!plot.rich, watered: !!plot.watered, cycles: plot.cycles ?? 0, lucky: crop === luckyCrop, firstToday: todo.harvest === 0 }))
      const grade: Grade = sig ? SIG_GRADE : rolled
      // 기록: 희귀 기운 쌓기 · 이 작물 최고 등급 갱신.
      setTodo((t) => ({ harvest: t.harvest + 1 }))
      const bestBefore = extras.best?.[crop]
      const newBest = bestBefore !== undefined && gradeRank(grade) > bestBefore
      setExtras((x) => ({ ...x, pity: { ...x.pity, [crop]: spotLevel(grade) >= 1 ? 0 : Math.min(PITY_MAX, (x.pity?.[crop] ?? 0) + 1) }, best: bestBefore === undefined || newBest ? { ...x.best, [crop]: gradeRank(grade) } : x.best }))
      if (newBest && grade !== 0) {
        daily.current.badges.push(`${c.name} 최고 기록`)
        later(() => float(idx, '최고 기록 갱신!', undefined, true), 300)
      }
      countGrown(crop, 1, idx, grade === 0)
      // 일반 · 고급 · 최상급은 창고로 (장터에서 판매)
      // 모든 등급이 창고로 간다 (고급 이상은 도감에도 기록).
      // 금 낫은 가끔 일반 작물을 하나 더 거둔다.
      const bonus = Math.random() < (TOOL_TIERS.sickle[extras.tools.sickle].bonus ?? 0) ? 1 : 0
      // 소원 분수 덤: '고급 작물 한 번 더' 를 받고 심은 칸은 고급을 하나 더 거둔다.
      const wishRare = plot.wishRare ? 1 : 0
      setInventory((inv) => {
        const row = { ...inv[crop] }
        row[grade]++
        row[0] += bonus
        row[1] += wishRare
        return { ...inv, [crop]: row }
      })
      addRecent(crop, [grade, ...(bonus ? [0 as Grade] : []), ...(wishRare ? [1 as Grade] : [])])
      if (wishRare) {
        setFound((f) => ({ ...f, [gradeId(crop, 1)]: f[gradeId(crop, 1)] + 1 }))
        later(() => flash(`소원 덤! 고급 ${c.name}을(를) 하나 더 거뒀어요.`, { icon: gradeId(crop, 1), color: '#3f9a5a', key: 'wish:rare-got', merge: (n) => `소원 덤! 고급 작물을 ${n}개 더 거뒀어요.` }), 600)
      }
      if (grade === 0) {
        gainFame(1)
        daily.current.harvested[c.name] = (daily.current.harvested[c.name] ?? 0) + 1 + bonus
        doodle(crop as SpriteName)
        float(idx, `+${1 + bonus} ${c.name}`, 'harvest', false, false, { pluck: crop as SpriteName, combo: cn >= 3 ? cn : undefined })
        haptic(() => Haptics.impactAsync(cn % 5 === 0 ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light))
      } else if (spotLevel(grade) >= 1) {
        // 희귀 이상: 바로 터뜨리지 않고 칸이 등급 색으로 두근두근 (쿵 · 쿵) 한 뒤 연출.
        float(idx, '', undefined, false, false, { charge: GRADES[grade].color })
        haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
        later(() => haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)), 220)
        later(() => {
          discover(gradeId(crop, grade), idx)
          askBonus(crop, grade)
        }, CHARGE_MS)
      } else {
        discover(gradeId(crop, grade), idx)
        askBonus(crop, grade)
      }
      // 칸마다 수확 횟수를 세서 5번째마다 돌/뿌리, 4번째마다 반반 확률로 황폐화.
      const cycles = (plot.cycles ?? 0) + 1
      const debris = cycles % DEBRIS_EVERY === 0 ? (Math.random() < 0.5 ? 'stone' : 'root') : undefined
      const depleted = cycles % DEPLETE_EVERY === 0 && Math.random() < DEPLETE_CHANCE
      update({ crop: null, growth: 0, watered: false, harvested: true, star: undefined, bent: undefined, sip: undefined, rich: undefined, blessed: undefined, wishRare: undefined, cycles, ...(debris && { debris }), ...(depleted && { depleted }) })
      // 돌 · 뿌리 · 황폐화는 처음 한 번만 알린다. 그 뒤로는 밭 칸 그림과 눌렀을 때 안내로 충분하다.
      const firstDebris = debris && !extras.seen.includes(debris)
      if (firstDebris) {
        setExtras((x) => (x.seen.includes(debris) ? x : { ...x, seen: [...x.seen, debris] }))
        later(() => flash(debris === 'stone' ? '밭에 돌이 남았어요. 괭이로 치워 주세요.' : '억센 뿌리가 남았어요. 괭이로 캐내 주세요.'), 900)
      }
      if (depleted && !fertilizerUnlocked) {
        setFertilizerUnlocked(true)
        addLog({ day, who: '농사 일지', text: '땅이 황폐해졌다. 이제 비료를 쓸 수 있다!', kind: 'system' })
        later(() => flash('땅이 황폐해졌어요. 비료를 뿌려 주세요.'), firstDebris ? 2700 : 900)
      }
      return
    }
    // 씨앗
    if (!plot.tilled) return skip('먼저 괭이로 땅을 갈아야 합니다.')
    if (plot.crop) return skip('이미 무언가 자라고 있습니다.')
    if (plot.debris) return skip(plot.debris === 'stone' ? '돌이 있어요. 괭이로 먼저 치워 주세요.' : '뿌리가 있어요. 괭이로 먼저 캐내 주세요.')
    if (plot.depleted) return skip('땅이 황폐해요. 비료를 먼저 뿌려 주세요.')
    // 출석 씨앗 (멜론 등): 받은 씨앗이 있을 때만 심고, 하나씩 쓴다.
    const bagged = !unlocked.includes(tool) && (extras.seedBag?.[tool] ?? 0) > 0
    if (!unlocked.includes(tool) && !bagged) return skip(tool === STREAK_SEED.crop ? `${CROPS[tool].name} 씨앗은 ${STREAK_SEED.every}일 연속 출석하면 받을 수 있어요.` : '아직 심을 수 없는 작물입니다.')
    if (!spend()) return
    if (bagged) {
      setExtras((x) => ({ ...x, seedBag: { ...x.seedBag, [tool]: Math.max(0, (x.seedBag?.[tool] ?? 0) - 1) } }))
      // 마지막 씨앗을 심으면 도구바에서 사라지므로 괭이로 돌려 둔다.
      if ((extras.seedBag?.[tool] ?? 0) <= 1) setToolRaw('hoe')
    }
    // 소원 '고급 작물 한 번 더' 가 오늘 남아 있으면 이 칸에 붙인다 (남은 횟수 하나를 쓴다).
    const wishRare = extras.wishRareDay === day && extras.wishRareLeft > 0
    if (wishRare) setExtras((x) => ({ ...x, wishRareLeft: Math.max(0, x.wishRareLeft - 1) }))
    update({ crop: tool, growth: 0, watered: rain, harvested: false, rich: undefined, blessed: extras.wishBlessDay === day || undefined, wishRare: wishRare || undefined })
    gainXp(XP.plant)
    daily.current.planted[CROPS[tool].name] = (daily.current.planted[CROPS[tool].name] ?? 0) + 1
    doodle(tool as SpriteName)
    float(idx, `${CROPS[tool].name} 파종`, 'sow')
  }

  /** 왕실이 바랄 만한 것: 지금 기르고 · 캐고 · 만들 수 있는 것만. */
  const decreePools = (): Partial<Record<PoolId, Wish[]>> => {
    const { orchard, fishery, ranch, mine, mill } = extras
    const crops: Wish[] = unlocked.map((c) => ({ need: { kind: 'produce', id: c, grade: 0 }, price: sellPrice(c, 0), n: [4, 8] }))
    const cropsHigh: Wish[] = unlocked.flatMap((c) =>
      ([1, 2] as const).filter((gr) => found[gradeId(c, gr)] > 0).map((gr): Wish => ({ need: { kind: 'produce', id: c, grade: gr }, price: sellPrice(c, gr), n: gr === 1 ? [1, 3] : [1, 1] })),
    )
    const fruits: Wish[] = FRUIT_IDS.filter((f) => orchard.trees.some((t) => t?.fruit === f)).map((f) => ({ need: { kind: 'produce', id: f, grade: 0 }, price: sellPrice(f, 0), n: [3, 6] }))
    const fish: Wish[] = fishery.open ? FISH_IDS.filter((f) => !FISH[f].magic).map((f) => ({ need: { kind: 'produce', id: f, grade: 0 }, price: sellPrice(f, 0), n: [2, 4] })) : []
    const goods: Wish[] = GOOD_IDS.filter((gd) => ranch.pens.some((p) => p && ANIMALS[p.animal].good === gd)).map((gd) => ({ need: { kind: 'produce', id: gd, grade: 0 }, price: sellPrice(gd, 0), n: [2, 4] }))
    const ore = (o: OreId, n: [number, number]): Wish => ({ need: { kind: 'ore', id: o }, price: ORES[o].price, n })
    const art = (ids: ArtisanId[]): Wish[] => (mill.open ? RECIPES.filter((r) => ids.includes(r.out) && mill.owned.includes(r.machine)).map((r) => ({ need: { kind: 'art', id: r.out }, price: ARTISANS[r.out].price, n: [1, 3] })) : [])
    return {
      crops,
      cropsHigh,
      fruits,
      fish,
      goods,
      oresBase: mine.open ? [ore('copper', [5, 10]), ore('iron', [3, 6])] : [],
      oresRich: mine.open ? [ore('gold', [2, 4]), ore('gem', [1, 2])] : [],
      gems: mine.open ? [ore('gem', [1, 2])] : [],
      artPlain: art(['flour', 'yarn']),
      artFood: art(['bread', 'pie']),
      artFine: art(['butter', 'cheese', 'jam']),
      potions: extras.village.known.filter((r) => palRecipe(r).who === 'alchemist').map((r): Wish => ({ need: { kind: 'potion', id: r }, price: itemPrice(r, 1), n: [1, 2] })),
    }
  }
  /** 지금 가질 수 있는 것인지: 해금한 작물 (고급 이상은 한 번이라도 거둔 것), 심은 과일, 연 섬의 산물. */
  const canGet = (w: Want) => {
    const { orchard, fishery, ranch, mine, mill } = extras
    if (w.kind === 'ore') return mine.open
    if (w.kind === 'dish' || w.kind === 'potion') return extras.village.known.includes(w.id)
    if (w.kind === 'art') return mill.open && RECIPES.some((r) => r.out === w.id && mill.owned.includes(r.machine))
    if (w.grade !== 0 && !(found[gradeId(w.id, w.grade)] > 0)) return false
    if (w.id in CROPS) return unlocked.includes(w.id as CropId)
    if (w.id in FRUITS) return orchard.trees.some((t) => t?.fruit === w.id)
    if (w.id in FISH) return fishery.open && !FISH[w.id as keyof typeof FISH].magic
    return GOOD_IDS.includes(w.id as (typeof GOOD_IDS)[number]) && ranch.pens.some((p) => p && ANIMALS[p.animal].good === w.id)
  }
  /** 편지 · 일지에 쓰는 물건 이름. */
  const itemName = (x: Need) => (x.kind === 'produce' ? produceName(x.id, x.grade) : x.kind === 'ore' ? ORES[x.id].name : x.kind === 'art' ? ARTISANS[x.id].name : palRecipe(x.id).name)
  const wantPrice = (w: Want) => (w.kind === 'produce' ? sellPrice(w.id, w.grade) : w.kind === 'ore' ? ORES[w.id].price : w.kind === 'art' ? ARTISANS[w.id].price : itemPrice(w.id, 1))
  /** 광장 사람 하나가 제 성격에 맞는 부탁을 한다 (가질 수 있는 것이 없으면 다른 사람). */
  const makeErrand = (): Errand | null => {
    const who = (Object.keys(FOLK_WANTS) as FolkId[]).filter((f) => met(f, fame)).sort(() => Math.random() - 0.5)
    for (const folk of who) {
      const opts = FOLK_WANTS[folk].filter((o) => canGet(o.want))
      if (!opts.length) continue
      const o = pick(opts)
      const n = randInt(o.n[0], o.n[1])
      return { folk, need: { ...o.want, n }, gold: Math.max(20, Math.round((wantPrice(o.want) * n * 2.5) / 5) * 5), daysLeft: ERRAND_DAYS }
    }
    return null
  }

  /** 오늘의 행운 작물: 날마다 해금한 작물 중 하나 (그날 그 작물은 희귀가 2배 잘 나온다). */
  const luckyCrop = unlocked[(day * 7919 + 13) % unlocked.length]
  /** 지금까지 한 일로 오늘 일기 한 장 (저장하지 않는다: 잠들기 전 일기 쓰기 연출에도 쓴다). */
  const todayEntry = () => {
    const events = log.filter((e) => e.day === day && e.kind !== 'rumor').map((e) => ({ who: e.who, text: e.text }))
    const badges = [...daily.current.badges, ...(day % 100 === 0 ? [`${day}일째`] : [])]
    const entry = composeDiary({ ...daily.current, badges }, { day, rain, winter: SEASONS[Math.floor(day / 28) % 4] === '겨울', special: extras.weather ? WEATHER_INFO[extras.weather].name : null, earned: earnedToday.current, events })
    return { ...entry, day, doodles: daily.current.doodles.slice(0, 6) }
  }
  const sleep = () => {
    // 오늘 일기: 한 일을 모아 한 장 쓰고, 내일을 위해 비운다. 7일 연속 부지런하면 상, 계절 마지막 날엔 결산 한 장.
    {
      const entry = todayEntry()
      const prev = extras.diary ?? []
      const busy = entry.mood !== 'sleepy'
      const streak = streakOf(prev, busy)
      const lines = streak > 0 && streak % STREAK_DAYS === 0 ? [...entry.lines.slice(0, -1), `${streak}일 연속으로 부지런히 일기를 썼다! 다이아를 ${streak % 30 === 0 ? 10 : streak % 14 === 0 ? 3 : 1}개 받았다.`, entry.lines[entry.lines.length - 1]] : entry.lines
      if (streak > 0 && streak % STREAK_DAYS === 0) setDiamonds((v) => v + (streak % 30 === 0 ? 10 : streak % 14 === 0 ? 3 : 1))
      const today = { ...entry, lines }
      const seasonEnd = day % 28 === 0
      const thisSeason = SEASONS[Math.floor((day - 1) / 28) % 4]
      const pages = [...prev, today]
      const season = seasonEnd ? [seasonSummary(pages.filter((e) => e.day > day - 28), thisSeason, day)] : []
      setExtras((x) => ({ ...x, diary: [...(x.diary ?? []), today, ...season].slice(-DIARY_MAX) }))
      daily.current = emptyTally()
      setTodo({ harvest: 0 })
    }
    setSleepHint(false)
    sfx('night')
    wateredToday.current.clear()
    const sky = rollWeather(SEASONS[Math.floor(day / 28) % 4], rain)
    const tomorrowRain = sky.rain
    const next = day + 1
    // 길들인 몬스터: 켜 둔 몬스터가 아침 간식을 먹을 수 있으면 오늘 일한다 (먹이는 일반 등급 하나, 골렘은 구리 광석).
    // Lv.3 부터는 간식을 이틀에 한 번만 먹는다. 꺼 두면 일도 안 하고 간식도 안 먹는다.
    const mons = extras.monsters
    const lv = (m: MonsterId) => levelOf(mons[m]) - 1
    const islandOpen: Record<MonsterId, boolean> = { slime: true }
    const foodLeft = (f: Ingredient) => (isOre(f) ? extras.mine.ores[f.slice(4) as OreId] : inventory[f][0])
    const eats = Object.fromEntries(MONSTER_IDS.map((m) => [m, needsSnack(mons[m], next)])) as Record<MonsterId, boolean>
    const works = Object.fromEntries(MONSTER_IDS.map((m) => [m, mons[m].tamed && isOn(mons[m]) && islandOpen[m] && (!eats[m] || foodLeft(MONSTERS[m].food) > 0)])) as Record<MonsterId, boolean>
    const keep = TOOL_TIERS.water[extras.tools.water].keep ?? 0
    // 폭염 날 물을 두 번 준 작물은 밤새 두 단계 자란다.
    const step = extras.weather === 'heat' ? 2 : 1
    const field = plots.map((x) => {
      if (!x.crop) return x
      const c = CROPS[x.crop]
      if (x.growth >= c.days || !x.watered) return { ...x, watered: tomorrowRain, sip: undefined, soak: undefined }
      // 슬라임이 물을 두 번 준 칸(soak)은 폭염 날 두 번 준 것처럼 밤새 두 단계 자란다.
      const growth = Math.min(c.days, x.growth + (x.soak ? Math.max(step, 2) : step))
      return { ...x, growth, watered: tomorrowRain || Math.random() < keep, sip: undefined, soak: undefined }
    })
    // 쫓지 않은 까마귀는 밤사이 작물 하나를 물어 간다.
    const { event } = extras
    const prey = event?.kind === 'crow' ? event.plots.filter((i) => field[i].crop) : []
    // 경비병과 친하면 까마귀를 쫓아 준다.
    const stolen = prey.length && Math.random() >= perk('guard') ? pick(prey) : null
    const stolenCrop = stolen === null ? null : field[stolen].crop
    setExtras((x) => ({ ...x, crowLost: stolenCrop }))
    if (stolen !== null) field[stolen] = { ...field[stolen], crop: null, growth: 0, watered: false, harvested: true, rich: undefined }
    // 폭풍: 다 자란 작물 몇 개가 쓰러진다. 울타리 장식이 있으면 하나만.
    let bentN = 0
    if (sky.special === 'storm') {
      const grown = field.flatMap((x, i) => (x.crop && x.growth >= CROPS[x.crop].days && !x.bent ? [i] : []))
      const n = Math.min(grown.length, extras.decoSlots.includes('deco_fence') ? 1 : STORM_BENDS)
      for (let k = 0; k < n; k++) {
        const i = grown.splice(Math.floor(Math.random() * grown.length), 1)[0]
        field[i] = { ...field[i], bent: true }
      }
      bentN = n
    }
    // 꼬마 슬라임: 마른 밭에 물을 준다.
    if (works.slime) {
      // 밭마다 따로: 마른 칸 n 개에 물, 그중 앞의 soak 개는 물을 두 번 (밤새 두 단계 자란다).
      slimeWork(lv('slime')).forEach((w, f) => {
        if (!w || (f === 1 && !extras.field2)) return
        let n = w.n
        let soak = w.soak
        for (let i = f * PLOT_COUNT; i < (f + 1) * PLOT_COUNT && i < field.length && n > 0; i++) {
          const x = field[i]
          if (!(x.crop && !x.watered && x.growth < CROPS[x.crop].days)) continue
          field[i] = { ...x, watered: true, ...(soak > 0 && { soak: true }) }
          n--
          soak--
        }
      })
    }
    // 밤새 깜짝 일 (가끔): 작물 하나가 쑥 자람 · 이슬이 내려 밭이 다 젖음 · 반짝이는 씨앗 봉투를 주움.
    if (Math.random() < SURPRISE_CHANCE) {
      const kinds = ['grow', 'dew'] as const
      const kind = kinds[Math.floor(Math.random() * kinds.length)]
      const growing = field.map((x, i) => (x.crop && x.growth < CROPS[x.crop].days ? i : -1)).filter((i) => i >= 0)
      if (kind === 'grow' && growing.length) {
        const i = growing[Math.floor(Math.random() * growing.length)]
        const x = field[i]
        field[i] = { ...x, growth: Math.min(CROPS[x.crop!].days, x.growth + 1) }
        addLog({ day: next, who: '농사 일지', text: `밤사이 ${CROPS[x.crop!].name}이(가) 쑥 자랐다.`, kind: 'system' })
        later(() => flash(`밤사이 ${CROPS[x.crop!].name}이(가) 쑥 자랐어요!`, { color: '#4f8a2a' }), 2200)
      } else if (kind === 'dew' && growing.length) {
        for (const i of growing) field[i] = { ...field[i], watered: true }
        addLog({ day: next, who: '농사 일지', text: '새벽 이슬이 내려 밭이 촉촉해졌다.', kind: 'system' })
        later(() => flash('새벽 이슬이 내려 밭이 다 젖었어요! 오늘은 물 안 줘도 돼요.', { color: '#3a8ac8' }), 2200)
      }
    }
    setPlots(field)
    setExtras((x) => ({ ...x, weather: sky.special }))
    if (sky.special) addLog({ day: next, who: '날씨', text: `${WEATHER_INFO[sky.special].name}! ${bentN ? `다 자란 작물 ${bentN}개가 쓰러졌다.` : WEATHER_INFO[sky.special].note}`, kind: 'system' })
    if (stolenCrop) addLog({ day: next, who: EVENT_LABEL.crow, text: `까마귀가 ${CROPS[stolenCrop].name} 하나를 물어 갔다.`, kind: 'system' })
    plots.forEach((x, i) => {
      if (x.crop && x.watered && x.growth < CROPS[x.crop].days) later(() => float(i, '', 'grow'), GROW_DELAY + i * 50)
    })
    setDay(next)
    const income = earnedToday.current
    earnedToday.current = 0
    setExtras((x) => ({ ...x, lastIncome: income }))
    // 밤새 기력은 가득 차고, 소원으로 넘치게 쌓인 기력은 사라진다. 기력 광고 효과가 남아 있으면 그만큼 더 찬다.
    // 허스키가 함께 있으면 아침 기력이 조금 더 찬다.
    const dogId = extras.dog ? extras.dogNow : null
    const dogV = dogId ? dogPerkValue(dogId, dogRankOf(extras, dogId)) : 0
    setStamina(staminaMax + (next <= (extras.boostUntil ?? 0) ? AD_STAMINA : 0) + (dogId === 'husky' ? dogV : 0))
    setRain(tomorrowRain)
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))

    // 밤사이 소문: 아직 익명인 손님이 무시/관심 소문을 남기거나, 마을 사람 소문.
    const anon = NPC_IDS.filter((id) => npcs[id].status === 'anon')
    const nextNpcs = { ...npcs }
    if (anon.length && Math.random() < 0.75) {
      const id = pick(anon)
      const mood: Mood = Math.random() < warmChance(id, fame) ? 'warm' : 'cold'
      const text = pick(NPCS[id].lines[mood])
      addLog({ day: next, who: '', npc: id, mood, text, kind: 'rumor' })
      nextNpcs[id] = { ...nextNpcs[id], history: [...nextNpcs[id].history, { day: next, mood, text }].slice(-HISTORY_MAX) }
    } else {
      const r = pick(RUMORS[tIdx])
      addLog({ day: next, who: r.who, text: r.text, kind: 'rumor' })
    }

    // 명성이 기준에 닿은 손님 하나가 거래를 신청한다 (하루에 한 명).
    const asker = NPC_IDS.find((id) => nextNpcs[id].status === 'anon' && fame >= NPCS[id].fame)
    if (asker) {
      nextNpcs[asker] = { ...nextNpcs[asker], status: 'requested' }
      addLog({ day: next, who: '우편함', text: `${NPCS[asker].name}에게서 거래 신청 편지가 왔다.`, kind: 'system' })
      setUnseen((u) => ({ ...u, requests: true }))
      later(() => flash(`${NPCS[asker].name}의 거래 신청이 왔어요! (게시판 → 거래신청)`), 600)
    }
    setNpcs(nextNpcs)

    // 과수원: 하루 자란다. 열매가 열리면 열매마다 등급을 정해 둔다 (새 날의 계절로).
    const daySeason = SEASONS[Math.floor(day / 28) % 4]
    let trees = extras.orchard.trees.map((t) => t && ripen(growTree(t), daySeason, (boost) => seasonFruitGrade(rollGrade(t.fruit, harvests, extras.grown[t.fruit] ?? 0, Math.random(), boost, level), FRUITS[t.fruit].season === daySeason, daySeason, boost, Math.random(), level)))
    let monsterSpent = 0
    if (trees.some(Boolean)) setOrchard({ trees })
    // 어장: 통발에 물고기가 든다. 목장: 먹은 동물이 산물을 내놓는다 (못 쫓은 늑대가 먹이 하나를 훔쳐 먹었다).
    // 광산: 깨진 자리에 새 바위가 솟는다.
    if (extras.mine.open) {
      setMine({ rocks: refillRocks(extras.mine.rocks) })
    }
    // 풍차섬: 기계가 밤새 일한다 (폭풍이 분 날은 이틀 몫). 성섬: 비었거나 기한이 지난 의뢰 자리에 새 의뢰가 붙는다.
    // 동료 마을: 밤새 연구 판정 · 생산, 사흘 지난 요리는 상한다, 안 들른 동료는 기분이 조금 상한다. 연구가는 ALCHEMIST_LEVEL 에 이사 온다.
    if (extras.village.open) {
      const v = extras.village
      let known = v.known
      const night = (who: PalId): Pal => {
        const p = v[who]
        if (!p.here) return who === 'alchemist' && level >= ALCHEMIST_LEVEL ? { ...p, here: true } : p
        const finding = p.research ? judge(who, p.research, known, p.mastery) : p.finding
        if (p.research && finding?.recipe) known = [...known, finding.recipe]
        const batch = p.batch && { ...p.batch, left: Math.max(0, p.batch.left - 1) }
        return { ...p, research: null, finding, batch, mood: p.talked < day ? Math.max(0, p.mood - 1) : p.mood }
      }
      const cook = night('cook')
      const alchemist = night('alchemist')
      const spoiled = v.dishes.filter((d) => next - d.made >= DISH_DAYS).reduce((n, d) => n + d.n, 0)
      setVillage({ cook, alchemist, known, dishes: v.dishes.filter((d) => next - d.made < DISH_DAYS) })
      for (const who of ['cook', 'alchemist'] as const) {
        const f = (who === 'cook' ? cook : alchemist).finding
        if (v[who].research && f) addLog({ day: next, who: PALS[who].name, text: f.recipe ? `새 레시피를 알아냈다! 「${palRecipe(f.recipe).name}」` : '연구 결과를 알려 주고 싶어 한다.', kind: f.recipe ? 'rare' : 'system' })
      }
      if (!v.alchemist.here && alchemist.here) {
        addLog({ day: next, who: '동료 마을', text: '포션 연구가 리라가 마을로 이사 왔다! 포션 공방이 열렸다.', kind: 'system' })
        later(() => flash('포션 연구가 리라가 동료 마을에 이사 왔어요!'), 900)
      }
      if (spoiled) addLog({ day: next, who: '동료 마을', text: `요리 ${spoiled}개가 상해서 버렸다.`, kind: 'system' })
    }
    // 시장섬: 하루 장사 → 아침 일당 · 휴식, 오늘의 유행, 단골 손님, 진열대 요리도 상한다.
    if (extras.market.open) {
      const m = extras.market
      const sales = sellDay(m, (r) => palRecipe(r).taste, Math.random, festivalOn(day) === 'fireworks' ? 2 : 1)
      const pay = payDay(m.hires, gold)
      const tastes: Taste[] = ['warm', 'sweet', 'hearty', 'sea', 'mystic']
      const dishesKnown = extras.village.known.filter((r) => palRecipe(r).who === 'cook')
      const kept = m.regular && m.regular.daysLeft > 1 ? { ...m.regular, daysLeft: m.regular.daysLeft - 1 } : null
      const regular = kept ?? (dishesKnown.length && Math.random() < 0.4 ? (() => { const r = pick(dishesKnown); const n = randInt(1, 2); return { recipe: r, n, gold: itemPrice(r, 1) * n * 3, daysLeft: 2 } })() : null)
      const shelves = sales.shelves.map((sh) => (sh && sh.kind === 'dish' && sh.made !== undefined && next - sh.made >= DISH_DAYS ? null : sh))
      setMarket({ shelves, cash: sales.cash, hires: pay.hires, trend: pick(tastes), regular, lastSales: sales.income })
      if (pay.spent) setGold((g) => g - pay.spent)
      if (sales.sold) addLog({ day: next, who: '시장섬', text: `어제 가게에서 ${sales.sold}개를 팔아 금고에 ${sales.income}G가 쌓였다.`, kind: 'system' })
      for (const id of pay.quit) addLog({ day: next, who: '시장섬', text: `일당이 밀려 ${workerOf(id).name}이(가) 그만두었다.`, kind: 'system' })
      if (regular && !kept) addLog({ day: next, who: '시장섬', text: `단골 손님이 ${palRecipe(regular.recipe).name}을(를) 찾는다.`, kind: 'system' })
    }
    if (extras.mill.open) {
      const slots = nightMill(extras.mill.slots, extras.weather === 'storm')
      const done = MACHINE_IDS.filter((m) => slots[m]?.left === 0 && extras.mill.slots[m]?.left !== 0).length
      setMill({ slots })
      if (done) addLog({ day: next, who: '풍차섬', text: `기계 ${done}대의 가공품이 다 됐다.`, kind: 'system' })
    }
    // 광장 사람의 부탁: 기한이 지나면 사라지고, 없으면 가끔 새로 생긴다.
    {
      const e = extras.errand
      const kept = e && e.daysLeft > 1 ? { ...e, daysLeft: e.daysLeft - 1 } : null
      const errand = kept ?? (level >= FOLK_LEVEL && Math.random() < ERRAND_CHANCE ? makeErrand() : null)
      setExtras((x) => ({ ...x, errand }))
      if (errand && !kept) addLog({ day: next, who: '광장', text: '광장에서 누군가 부탁할 일이 있는 눈치다. (머리 위 !)', kind: 'system' })
    }
    if (extras.castle.open) {
      const pools = decreePools()
      const decrees = extras.castle.decrees.map((d) => (d && d.daysLeft > 1 ? { ...d, daysLeft: d.daysLeft - 1 } : makeDecree(++uid.current, pools)))
      const fresh = decrees.filter((d, i) => d && d.id !== extras.castle.decrees[i]?.id).length
      setCastle({ decrees })
      if (fresh) addLog({ day: next, who: '성섬', text: `왕실 게시판에 새 의뢰 ${fresh}장이 붙었다.`, kind: 'system' })
    }
    // 편지함: 부탁 편지는 하루씩 기한이 줄고, 친해진 사람이 가끔 새 편지를 보낸다.
    {
      const kept = extras.mail.flatMap((m) => {
        if (m.kind !== 'ask') return [m]
        const daysLeft = (m.daysLeft ?? 1) - 1
        if (daysLeft <= 0) {
          addLog({ day: next, who: personName(m.from), text: '부탁한 편지의 기한이 지났다.', kind: 'system' })
          return []
        }
        return [{ ...m, daysLeft }]
      })
      // 보낼 수 있는 사람: 섬에서 만난 사람 (명성으로 왔고, 사는 섬이 열렸고, 시장 일꾼은 고용했을 때).
      const isleOpen: Partial<Record<PersonId, boolean>> = {
        king: extras.castle.open, queen: extras.castle.open, prince: extras.castle.open, gate: extras.castle.open, elsa: extras.castle.open, ahmad: extras.castle.open,
        fisher: extras.fishery.open, mira: extras.fishery.open, miner: extras.mine.open, foreman: extras.mine.open, kong: extras.mine.open,
        marta: extras.orchard.open, shepherd: extras.ranch.open, otto: extras.mill.open, hanna: extras.market.open, ben: extras.market.open,
        toby: extras.market.hires.some((h) => h.id === 'toby'), bram: extras.market.hires.some((h) => h.id === 'bram'), ella: extras.market.hires.some((h) => h.id === 'ella'), finn: extras.market.hires.some((h) => h.id === 'finn'),
      }
      const people = (Object.keys(FRIENDS) as PersonId[]).filter((id) => met(id, fame) && isleOpen[id] !== false)
      const from = kept.length < MAIL_MAX && Math.random() < MAIL_CHANCE ? pickSender(people, extras.friends, Math.random) : null
      // 부탁 편지는 지금 구할 수 있는 것만 바란다 (해금한 작물 · 다리를 놓은 섬의 산물 · 광산을 열었으면 광석 · 풍차섬을 열었으면 가공품).
      const canGet = (w: Want) => (w.kind === 'produce' ? produce.includes(w.id) : w.kind === 'ore' ? extras.mine.open : w.kind === 'art' ? extras.mill.open : false)
      const fresh = from ? makeMail(Math.max(0, ...kept.map((m) => m.id)) + 1, from, extras.friends[from], daySeason, itemName, wantPrice, Math.random, undefined, canGet) : null
      if (fresh) {
        addLog({ day: next, who: '편지함', text: `${personName(fresh.from)}에게서 편지가 왔다.`, kind: 'system' })
        daily.current.mail.push({ from: personName(fresh.from), line: (fresh.text.split(/(?<=[.!?…])\s/)[0] ?? fresh.text).slice(0, 40) })
      }
      // 눈 축제 다음 날: 선물 받은 사람들이 답례를 보낸다.
      const gifted = festivalOn(day) === 'snow' && extras.festival?.day === day ? (extras.festival.gifted ?? []) : []
      const base = [...kept, ...(fresh ? [fresh] : [])]
      const thanks = gifted.map((id, k) => makeMail(Math.max(0, ...base.map((m) => m.id)) + 1 + k, id, extras.friends[id], daySeason, itemName, wantPrice, Math.random, 'gift'))
      if (thanks.length) addLog({ day: next, who: '편지함', text: `눈 축제 답례 편지 ${thanks.length}통이 왔다.`, kind: 'system' })
      setExtras((x) => ({ ...x, mail: [...base, ...thanks] }))
    }
    // 낚시 대회: 끝난 대회는 아침에 상을 주고, 대회 날 아침엔 새 대회를 연다 (전날 예고).
    {
      const t = extras.fishery.tourney
      if (t && t.day < next) {
        const rank = tourneyRank(t)
        const prize = rank < 0 ? null : TOURNEY_PRIZES[Math.min(rank, 3)]
        if (prize) {
          earn(prize.gold)
          if (prize.diamonds) setDiamonds((d) => d + prize.diamonds)
          addLog({ day: next, who: '낚시 대회', text: `${FISH[t.fish].name} ${t.best}cm로 ${prize.label}! 상금 ${prize.gold}G${prize.diamonds ? ` · 다이아 ${prize.diamonds}개` : ''}`, kind: rank === 0 ? 'rare' : 'system' })
          later(() => flash(`낚시 대회 ${prize.label}! ${FISH[t.fish].name} ${t.best}cm · 상금 ${prize.gold}G${prize.diamonds ? ` · 💎${prize.diamonds}` : ''}`, { color: '#2c6a94' }), 1600)
        } else addLog({ day: next, who: '낚시 대회', text: `${FISH[t.fish].name} 대회가 끝났다. 1등은 ${t.rivals[0].who} (${t.rivals[0].size}cm).`, kind: 'system' })
      }
      if (extras.fishery.open && isTourneyDay(next)) {
        const nt = makeTourney(next, SEASONS[Math.floor(day / 28) % 4])
        setFishery({ tourney: nt })
        addLog({ day: next, who: '어장', text: `오늘은 낚시 대회! 가장 큰 ${FISH[nt.fish].name}을(를) 낚은 사람이 이긴다. 오늘은 ${FISH[nt.fish].name}이(가) 잘 문다.`, kind: 'system' })
        later(() => flash(`오늘은 낚시 대회! 대상: ${FISH[nt.fish].name}`, { color: '#2c6a94' }), 1300)
      } else if (t && t.day < next) setFishery({ tourney: null })
      if (extras.fishery.open && isTourneyDay(next + 1)) addLog({ day: next, who: '어장', text: '내일은 낚시 대회가 열린다. 낚싯대를 손질해 두자.', kind: 'system' })
    }
    // 계절 축제: 사흘 전 예고, 그날 아침 알림 (수확제는 바구니 셋을 정한다).
    {
      const soon = nextFestival(next)
      if (soon.left === NOTICE_DAYS) {
        const f = FESTIVALS[soon.id]
        addLog({ day: next, who: '마을 게시판', text: `사흘 뒤 계절 마지막 날, 광장에서 ${f.name}가 열린다. ${f.notice}`, kind: 'system' })
        later(() => flash(`사흘 뒤 ${f.name}! ${f.notice}`, { color: '#c8463a' }), 1200)
      }
      const fest = festivalOn(next)
      if (fest) {
        const f = FESTIVALS[fest]
        addLog({ day: next, who: '광장', text: `오늘은 ${f.name}! ${f.desc}`, kind: 'system' })
        later(() => flash(`오늘은 ${f.name}! 광장에 축제가 열렸어요.`, { color: '#c8463a' }), 1200)
        let baskets: FestivalState['baskets']
        if (fest === 'harvest') {
          const folks = (Object.keys(FOLK_WANTS) as FolkId[]).sort(() => Math.random() - 0.5)
          baskets = folks.flatMap((folk) => {
            const opts = FOLK_WANTS[folk].filter((o) => canGet(o.want))
            if (!opts.length) return []
            const o = pick(opts)
            return [{ ...o.want, n: randInt(o.n[0], o.n[1]) * 2, from: folk } as Need & { from: PersonId }]
          }).slice(0, 3)
        }
        setExtras((x) => ({ ...x, festival: { day: next, baskets } }))
      }
    }
    // 자작부터: 사흘마다 집 앞에 왕실 편지 (작은 선물, 가끔 다이아).
    const rankNow = rankOf(extras.castle.favor)
    if (rankNow >= RANK_LETTER && !extras.castle.letter && next - (extras.castle.letterDay ?? -LETTER_EVERY) >= LETTER_EVERY) {
      const letter = { ...makeRoyalLetter(RANKS[rankNow].title, daySeason, Math.random), gold: Math.round((20 + Math.random() * 40) * rankNow / 10) * 10, diamonds: Math.random() < 0.1 ? 1 : 0 }
      setExtras((x) => ({ ...x, castle: { ...x.castle, letter, letterDay: next } }))
    }
    const robbed = extras.event?.kind === 'wolf' ? extras.ranch.pens.findIndex((p) => p?.fed) : -1
    let pens = extras.ranch.pens.map((p, i) => p && nightPen(i === robbed ? { ...p, fed: false } : p))
    const laidGoods = pens.filter((p, i) => p?.ready && !extras.ranch.pens[i]?.ready).length
    // 구름 양: 배고픈 동물에게 창고의 건초를 먹인다.
    let hay = extras.ranch.hay
    if (pens.some(Boolean)) setRanch({ pens, hay })
    if (monsterSpent) {
      setGold((g) => g - monsterSpent)
    }
    // 꼬마와 친하면 가끔 아침에 용돈을 갖다준다.
    if (Math.random() < CHILD_GIFT_CHANCE * perk('child')) {
      const tip = randInt(3, 8) * 10
      setGold((g) => g + tip)
      addLog({ day: next, who: FOLK_LINES.child.name, text: `"주웠어! 농부 ${callOf(extras.profile)} 줄게!" 꼬마가 ${tip}G를 갖다줬다.`, kind: 'system' })
    }
    // 몬스터 간식을 먹이고, 길들이기 전인 몬스터는 가끔 섬에 나타난다.
    for (const m of MONSTER_IDS) {
      const f = MONSTERS[m].food
      if (works[m] && eats[m]) {
        if (isOre(f)) setExtras((x) => ({ ...x, mine: { ...x.mine, ores: { ...x.mine.ores, [f.slice(4)]: x.mine.ores[f.slice(4) as OreId] - 1 } } }))
        else setInventory((inv) => ({ ...inv, [f]: { ...inv[f], 0: inv[f][0] - 1 } }))
      } else if (!works[m] && mons[m].tamed && isOn(mons[m]) && islandOpen[m]) addLog({ day: next, who: MONSTERS[m].name, text: `간식(${ingName(f)})이 없어서 오늘은 쉬었다.`, kind: 'system' })
    }
    setExtras((x) => ({ ...x, monsters: Object.fromEntries(MONSTER_IDS.map((m) => [m, { ...x.monsters[m], fed: works[m] && eats[m] ? next : x.monsters[m].fed, wild: !x.monsters[m].tamed && islandOpen[m] && level >= MONSTER_LEVEL[m] && Math.random() < APPEAR_CHANCE }])) as typeof x.monsters }))
    if (robbed >= 0) addLog({ day: next, who: '목장', text: `늑대가 ${ANIMALS[pens[robbed]!.animal].name}의 먹이를 훔쳐 먹었다.`, kind: 'system' })
    if (laidGoods) addLog({ day: next, who: '목장', text: `동물 ${laidGoods}마리가 산물을 내놓았다.`, kind: 'system' })
    // 의뢰: 기한을 하루 줄이고, 거래 중인 손님은 의뢰가 없으면 새로 보낼 수 있다.
    const kept = orders.map((o) => ({ ...o, daysLeft: o.daysLeft - 1 })).filter((o) => {
      if (o.daysLeft > 0) return true
      addLog({ day: next, who: NPCS[o.npc].name, text: '의뢰 기한이 지나 취소되었다.', kind: 'system' })
      return false
    })
    const fresh: Order[] = []
    for (const id of NPC_IDS) {
      if (nextNpcs[id].status !== 'accepted' || kept.some((o) => o.npc === id) || Math.random() > 0.6) continue
      const pref = NPCS[id].order
      // 스포 방지: 이미 아는 것만 요청한다. 일반은 해금한 작물, 고급·최상급은 한 번이라도 발견한 것만.
      const known = unlocked.flatMap((c) => pref.grades.filter((gr) => gr === 0 || found[gradeId(c, gr)] > 0).map((gr) => ({ crop: c, grade: gr })))
      if (!known.length) continue
      // 섬 산물도 일반 등급으로: 심어 둔 나무의 과일, 통발을 놓은 어장의 물고기, 기르는 동물의 산물.
      const side: { crop: ProduceId; days: (qty: number) => number }[] = !pref.grades.includes(0)
        ? []
        : [
            ...FRUIT_IDS.filter((f) => bearing(trees, f) > 0).map((f) => ({ crop: f, days: (q: number) => fruitOrderDays(q, bearing(trees, f)) })),
            ...GOOD_IDS.filter((gd) => pens.some((p) => p && ANIMALS[p.animal].good === gd)).map((gd) => ({ crop: gd, days: (q: number) => q * 2 + 3 })),
          ]
      if (side.length && Math.random() < side.length / (side.length + known.length)) {
        const s = pick(side)
        const qty = randInt(1, 3)
        fresh.push({ id: ++uid.current, npc: id, crop: s.crop, grade: 0, qty, reward: Math.round(sellPrice(s.crop, 0) * qty * pref.rewardMul), fame: 2, daysLeft: s.days(qty) })
        continue
      }
      const { crop, grade } = pick(known)
      // 확률이 걸린 등급은 많이 달라고 하면 기한이 터무니없이 길어지니 수량도 함께 줄인다.
      const qty = grade === 0 ? randInt(pref.qty[0], pref.qty[1]) : grade === 1 ? Math.min(3, randInt(pref.qty[0], pref.qty[1])) : 1
      fresh.push({
        id: ++uid.current,
        npc: id,
        crop,
        grade,
        qty,
        reward: Math.round(sellPrice(crop, grade) * qty * pref.rewardMul),
        fame: 2 + grade * 2,
        daysLeft: orderDays(grade, qty, harvests, opened.length / 4, level),
      })
    }
    if (fresh.length) setUnseen((u) => ({ ...u, trades: true }))
    setOrders([...kept, ...fresh])

    // 동물: 닭은 EGG_DAYS 밤마다 달걀 하나, 강아지는 가끔 다이아.
    const aged = extras.chickens.map((d) => d + 1)
    const laid = aged.filter((d) => d >= EGG_DAYS).length
    // 코기: 닭이 있으면 가끔 달걀을 하나 더 찾는다.
    const corgiEgg = dogId === 'corgi' && aged.length > 0 && Math.random() < dogV ? 1 : 0
    // 품종마다 제 등급 달걀, 가끔 한 등급 위.
    const bag: Partial<Record<EggId, number>> = {}
    aged.forEach((d, i) => {
      if (d < EGG_DAYS) return
      const h = HENS.find((x) => x.id === (extras.hens?.[i] ?? 'white'))!
      const g = Math.min(4, h.grade + (Math.random() < HEN_LUCKY ? 1 : 0))
      const e = EGG_IDS.find((k) => EGGS[k].grade === g)!
      bag[e] = (bag[e] ?? 0) + 1
    })
    const whites = (bag.white ?? 0) + corgiEgg
    if (aged.length)
      setExtras((x) => {
        const eb = { ...x.eggBag }
        for (const k of EGG_IDS) if (k !== 'white' && bag[k]) eb[k] = (eb[k] ?? 0) + bag[k]!
        return { ...x, chickens: aged.map((d) => (d >= EGG_DAYS ? 0 : d)), eggs: x.eggs + whites, eggBag: eb }
      })
    if (laid) addLog({ day: next, who: '닭장', text: `달걀 ${laid}개를 주웠다.`, kind: 'system' })
    // 강아지마다 밤사이 하는 일. dogNews: 아침 알림.
    let dogNews: { text: string; icon: SpriteName } | null = null
    if (dogId) {
      const who = DOGS.find((d) => d.id === dogId)?.name ?? '강아지'
      if (dogId === 'mutt' && Math.random() < dogV) {
        setDiamonds((d) => d + 1)
        addLog({ day: next, who, text: '다이아몬드를 물어 왔다!', kind: 'rare' })
        dogNews = { text: `${who}가 다이아몬드를 물어 왔어요!`, icon: 'diamond' }
      } else if (dogId === 'shiba' && Math.random() < 0.3) {
        const tip = randInt(dogV, dogV * 3)
        setGold((g) => g + tip)
        addLog({ day: next, who, text: `동전 ${tip}G를 주워 왔다.`, kind: 'system' })
        dogNews = { text: `${who}가 동전 ${tip}G를 주워 왔어요!`, icon: dogSprite(dogId) }
      } else if (corgiEgg) addLog({ day: next, who, text: '닭장 뒤에서 달걀을 하나 더 찾았다.', kind: 'system' })
      else if (dogId === 'dalmatian' && Math.random() < 0.4) {
        const crop = pick(unlocked)
        const n = randInt(1, dogV)
        setInventory((inv) => ({ ...inv, [crop]: { ...inv[crop], 0: inv[crop][0] + n } }))
        addLog({ day: next, who, text: `${CROPS[crop].name} ${n}개를 물어 왔다.`, kind: 'system' })
        dogNews = { text: `${who}가 ${CROPS[crop].name} ${n}개를 물어 왔어요! (창고)`, icon: crop }
      } else if (dogId === 'poodle' && Math.random() < 0.4) {
        gainFame(dogV)
        addLog({ day: next, who, text: `마을 사람들에게 귀여움을 받아 명성 +${dogV}.`, kind: 'system' })
      }
    }
    // 경매장이 그 자리에서 파는 방식으로 바뀌었다: 옛 방식으로 맡겨 둔 작물은 창고로 돌려준다.
    const lots = extras.auction
    if (lots.length) {
      setInventory((inv) => {
        const n = { ...inv }
        for (const l of lots) n[l.crop] = { ...n[l.crop], [l.grade]: n[l.crop][l.grade] + 1 }
        return n
      })
      setExtras((x) => ({ ...x, auction: [] }))
      addLog({ day: next, who: '경매장', text: `경매 방식이 바뀌어 맡겨 둔 작물 ${lots.length}개를 창고로 돌려받았다.`, kind: 'system' })
    }
    // 새로 열매가 열린 나무가 있으면 알린다.
    const bore = trees.filter((t, i) => t && isRipe(t) && !isRipe(extras.orchard.trees[i]!)).length
    if (bore) addLog({ day: next, who: '과수원', text: `나무 ${bore}그루에 열매가 열렸다.`, kind: 'system' })
    // 아침 알림은 하나만: 도둑맞음 → 계절 바뀜 → 돌발 사건 → 경매 → 다이아 → 열매 → 달걀. 거래 신청 알림이 있으면 그 뒤에.
    const nextSeason = SEASONS[Math.floor(day / 28) % 4]
    const turned = day % 28 === 0
    if (turned) addLog({ day: next, who: '날씨', text: `${nextSeason}이 왔다. 제철 작물: ${SEASON_CROPS[nextSeason].map((c) => CROPS[c].name).join(', ')}`, kind: 'system' })
    const morning = asker ? 2500 : 1300
    const rolled = rollEvent({ day: next, winter: nextSeason === '겨울', plots: field, opened, produce, inventory, scarecrow: extras.decoSlots.includes('deco_scarecrow'), dog: extras.dog, fishery: extras.fishery.open, ranch: pens.some(Boolean), sheep: pens.some((p) => p?.animal === 'sheep') })
    // 블랙탄: 까마귀 · 늑대를 막아 준다.
    const guarded = dogId === 'night' && (rolled === 'crow' || rolled === 'wolf') && Math.random() < dogV
    if (guarded) addLog({ day: next, who: '블랙탄', text: rolled === 'crow' ? '밤새 까마귀를 쫓아냈다.' : '밤새 늑대를 쫓아냈다.', kind: 'system' })
    const kind = guarded ? null : rolled
    const news = kind && startEvent(kind, field, next, GROW_DELAY)
    if (!news) setEvent(null)
    if (stolenCrop) later(() => flash(`까마귀가 ${CROPS[stolenCrop].name} 하나를 물어 갔어요!`, { icon: stolenCrop, color: '#5c5a86' }), morning)
    else if (turned) later(() => flash(`${nextSeason}이 왔어요! 제철 작물은 좋은 등급이 더 잘 나와요.`, { color: '#5d9a3a' }), morning)
    else if (sky.special) {
      const info = WEATHER_INFO[sky.special]
      later(() => flash(bentN ? `폭풍이 몰아쳐 작물 ${bentN}개가 쓰러졌어요! (거두면 일반 등급)` : info.note, { color: info.color }), morning)
    }
    else if (news) later(() => flash(news, { color: '#8a5ac0' }), morning)
    else if (dogNews) {
      const d = dogNews
      later(() => flash(d.text, { icon: d.icon, color: '#4aa8e0' }), morning)
    }
    else if (bore) later(() => flash('과수원에 열매가 열렸어요!', { icon: 'orchard', color: '#5d9a3a' }), morning)
    else if (laidGoods) later(() => flash('목장 동물들이 산물을 내놓았어요!', { icon: 'ranch', color: '#c8503c' }), morning)
    else if (laid) later(() => flash(`달걀 ${laid}개를 주웠어요! (창고)`, { icon: 'egg', color: '#b87a2a' }), morning)

    if (tomorrowRain) addLog({ day: next, who: '날씨', text: `밤새 ${nextSeason === '겨울' ? '눈이' : '비가'} 내려 밭이 촉촉해졌다.`, kind: 'system' })
  }

  /** 드래그 농사 한 칸 늘리기 (다이아). 해금은 Lv.10에 자동. */
  const upgradeDrag = () => {
    if (dragSlots === 0) return flash(`드래그 농사는 Lv.${DRAG_UNLOCK_LEVEL}에 열려요.`)
    const cost = dragSlotCost(dragSlots)
    if (cost === null) return
    if (diamonds < cost) return flash(`다이아가 부족해요. (${cost}개 필요, 보유 ${diamonds}개)`)
    setDiamonds((d) => d - cost)
    const next = dragSlots + 1
    setDragSlots(next)
    addLog({ day, who: '농사 일지', text: `드래그 농사가 ${next}칸으로 늘었다.`, kind: 'system' })
    flash(`드래그 농사 ${next}칸!`)
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
  }

  const respondTrade = (id: NpcId, accept: boolean) => {
    if (npcs[id].status !== 'requested') return
    setNpcs((n) => ({ ...n, [id]: { ...n[id], status: accept ? 'accepted' : 'declined' } }))
    addLog({
      day,
      who: '우편함',
      text: accept ? `${NPCS[id].name}와(과) 거래를 시작했다. 곧 작물 의뢰가 올 거예요.` : `${NPCS[id].name}의 거래 신청을 거절했다.`,
      kind: 'system',
    })
  }

  const deliver = (orderId: number) => {
    const o = orders.find((x) => x.id === orderId)
    if (!o) return
    if (inventory[o.crop][o.grade] < o.qty) return flash('창고에 작물이 모자라요.')
    setInventory((inv) => ({ ...inv, [o.crop]: { ...inv[o.crop], [o.grade]: inv[o.crop][o.grade] - o.qty } }))
    earn(o.reward)
    gainFame(o.fame)
    setOrders((os) => os.filter((x) => x.id !== orderId))
    addLog({ day, who: NPCS[o.npc].name, text: `의뢰 납품 완료! ${o.reward}G를 받았다.`, kind: 'system' })
    flash(`납품 완료! +${o.reward}G · 명성 +${o.fame}`)
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
  }

  /* ---------- 상점 · 도감 보상 ---------- */

  /** 값을 치른다. 모자라면 알려 주고 false. */
  const pay = ({ gold: g = 0, diamonds: d = 0 }: Price) => {
    if (gold < g) {
      sfx('error')
      flash(`골드가 부족해요. (${g}G 필요, 보유 ${gold}G)`)
      return false
    }
    if (diamonds < d) {
      sfx('error')
      flash(`다이아가 부족해요. (${d}개 필요, 보유 ${diamonds}개)`)
      return false
    }
    if (g) setGold((v) => v - g)
    if (g) daily.current.spent += g
    if (d) setDiamonds((v) => v - d)
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
    return true
  }

  /** 장식 하나를 빈자리에 놓는다. 자리가 없으면 보관한다. fromStock: 보관하던 것을 꺼내 쓴다. */
  const settleDeco = (id: DecoId, slot: number, fromStock: boolean) =>
    setExtras((x) => {
      const slots = decoSlotsOf(x.decoSlots)
      const free = slot >= 0 && slots[slot] === null
      const change = (free ? 0 : 1) - (fromStock ? 1 : 0)
      return {
        ...x,
        decoSlots: free ? slots.map((d, i) => (i === slot ? id : d)) : x.decoSlots,
        decoStock: { ...x.decoStock, [id]: (x.decoStock[id] ?? 0) + change },
      }
    })

  const buyDeco = (id: DecoId, slot: number) => {
    const deco = DECOS.find((d) => d.id === id)
    if (!deco || !pay(deco.price)) return
    sfx('buy')
    settleDeco(id, slot, false)
    addLog({ day, who: '상점', text: `장식을 샀다: ${deco.name}`, kind: 'system' })
    if (slot < 0) flash('놓을 자리가 없어 보관했어요.')
  }

  const placeDeco = (id: DecoId, slot: number) => {
    if (!extras.decoStock[id]) return
    if (slot < 0) return flash('빈자리가 없어요. 놓은 장식을 먼저 거둬 주세요.')
    settleDeco(id, slot, true)
  }

  const takeDeco = (slot: number) =>
    setExtras((x) => {
      const slots = decoSlotsOf(x.decoSlots)
      const id = slots[slot]
      if (!id) return x
      return { ...x, decoSlots: slots.map((d, i) => (i === slot ? null : d)), decoStock: { ...x.decoStock, [id]: (x.decoStock[id] ?? 0) + 1 } }
    })

  /** 닭 데려오기: 품종마다 값 · 레벨이 다르다. 마당에 최대 CHICKEN_MAX 마리. */
  const buyChicken = (hen: HenId = 'white') => {
    const h = HENS.find((x) => x.id === hen)!
    if (extras.chickens.length >= CHICKEN_MAX) return flash(`닭은 ${CHICKEN_MAX}마리까지 키울 수 있어요.`)
    if (level < h.level) return flash(`${h.name}은 Lv.${h.level}부터 데려올 수 있어요.`)
    if (!pay(h.price)) return
    sfx('buy')
    setExtras((x) => {
      const hens = x.chickens.map((_, i) => x.hens?.[i] ?? 'white')
      return { ...x, chickens: [...x.chickens, 0], hens: [...hens, hen] }
    })
    addLog({ day, who: '상점', text: `${h.name} 한 마리를 데려왔다.`, kind: 'system' })
    flash(`${h.name}이 마당에 왔어요!`, { icon: henSprite(hen), color: '#b87a2a' })
  }

  const buyDog = (id: DogId) => {
    const dog = DOGS.find((d) => d.id === id)
    if (!dog || extras.dogs.includes(id) || !pay(dog.price)) return
    sfx('buy')
    setExtras((x) => ({ ...x, dog: true, dogs: [...x.dogs, id], dogNow: id }))
    addLog({ day, who: '상점', text: `강아지를 데려왔다: ${dog.name}`, kind: 'system' })
    flash(`새 식구가 왔어요! (${dog.name})`, { icon: dogSprite(id), color: '#b87a2a' })
  }

  /** 이미 데려온 강아지를 한 마리 더: 공방에서 합쳐 희귀도를 올린다. */
  const buyDogSpare = (id: DogId) => {
    const dog = DOGS.find((d) => d.id === id)
    if (!dog || !extras.dogs.includes(id) || dogRankOf(extras, id) >= 2 || !pay(dog.price)) return
    sfx('buy')
    setExtras((x) => ({ ...x, dogSpare: { ...x.dogSpare, [id]: (x.dogSpare?.[id] ?? 0) + 1 } }))
    addLog({ day, who: '상점', text: `${dog.name}를 한 마리 더 데려왔다. 공방에서 합칠 수 있다.`, kind: 'system' })
    flash(`${dog.name} 한 마리 더! 공방에서 합쳐 보세요.`, { icon: dogSprite(id), color: '#b87a2a' })
  }
  /** 공방: 같은 강아지를 합쳐 희귀도를 한 단계 올린다. */
  const mergeDog = (id: DogId) => {
    const r = dogRankOf(extras, id)
    if (r >= 2) return false
    const need: number = DOG_MERGE_NEED[r as 0 | 1]
    if ((extras.dogSpare?.[id] ?? 0) < need) return false
    const next = (r + 1) as 1 | 2
    setExtras((x) => ({ ...x, dogRank: { ...x.dogRank, [id]: next }, dogSpare: { ...x.dogSpare, [id]: (x.dogSpare?.[id] ?? 0) - need } }))
    const name = DOGS.find((d) => d.id === id)?.name ?? '강아지'
    addLog({ day, who: '연금술 공방', text: `${name}가 ${DOG_RANKS[next].label} 강아지가 되었다! (${DOG_PERKS[id].name})`, kind: 'rare' })
    return true
  }

  /** 데려온 강아지 중 함께 다닐 강아지를 고른다. */
  const callDog = (id: DogId) => {
    if (extras.dogs.includes(id)) setExtras((x) => ({ ...x, dogNow: id }))
  }

  const buySkin = (id: SkinId) => {
    const skin = SKINS.find((k) => k.id === id)
    if (!skin || skin.rank || skin.theme || extras.skins.includes(id) || !pay(skin.price)) return
    sfx('buy')
    setExtras((x) => ({ ...x, skins: [...x.skins, id], skin: id }))
    addLog({ day, who: '상점', text: `옷을 샀다: ${skin.name}`, kind: 'system' })
    flash(`새 옷으로 갈아입었어요! (${skin.name})`, { icon: skinSprite(id, extras.profile?.gender), color: '#8a5ac0' })
  }

  /** 처음 켤 때 이름과 성별을 정한다 (성별에 따라 옷 그림이 남 · 여로 나온다). */
  const setProfile = (name: string, gender: Gender) => {
    const clean = name.trim().slice(0, NAME_MAX)
    if (!clean) return false
    setExtras((x) => ({ ...x, profile: { name: clean, gender } }))
    return true
  }
  const wearSkin = (id: SkinId) => {
    if (extras.skins.includes(id)) setExtras((x) => ({ ...x, skin: id }))
  }

  /* ---------- 광장섬 ---------- */

  const upgradeTool = (t: ToolId) => {
    const lv = extras.tools[t] + 1
    const tier = TOOL_TIERS[t][lv]
    if (!tier || !pay({ gold: toolPrice(tier.price) })) return
    sfx('buy')
    setExtras((x) => ({ ...x, tools: { ...x.tools, [t]: lv } }))
    addLog({ day, who: '도구상점', text: `${toolName(t, lv)}${t === 'sickle' ? '으로' : '로'} 강화했다. (-${toolPrice(tier.price)}G)`, kind: 'system' })
    flash(`${toolName(t, lv)} 완성!`, { icon: toolSprite(t, lv), color: '#5a86c8' })
  }

  /** 섬 도구 강화 (그 섬을 연 뒤에). */
  const upgradeIsleTool = (t: IsleToolId) => {
    const lv = (extras.isleTools?.[t] ?? 0) + 1
    const tier = ISLE_TOOLS[t].tiers[lv]
    if (!tier || !extras[ISLE_TOOLS[t].isle].open || !pay({ gold: toolPrice(tier.price) })) return
    sfx('buy')
    setExtras((x) => ({ ...x, isleTools: { ...x.isleTools, [t]: lv } }))
    addLog({ day, who: '도구상점', text: `${isleToolName(t, lv)}(으)로 강화했다. (-${toolPrice(tier.price)}G)`, kind: 'system' })
    flash(`${isleToolName(t, lv)} 완성!`, { icon: isleToolSprite(t, lv), color: '#5a86c8' })
  }
  /** 고급 비료 사기. 처음 사면 밭 도구바에 비료가 생긴다. */
  const buyFertPlus = (n: number) => {
    if (!pay({ gold: FERT_PLUS_PRICE * n })) return
    setExtras((x) => ({ ...x, fertPlus: x.fertPlus + n }))
    if (!fertilizerUnlocked) setFertilizerUnlocked(true)
    flash(`고급 비료 ${n}개! 비료를 들고 자라는 작물을 누르세요.`, { icon: 'fert_plus', color: '#8a62c0' })
  }

  /** 다리를 놓았을 때: 판자가 하나씩 깔리는 소리와 '다리 개통!'. */
  /** 오늘 경매에 참여했는지 (하루 한 번). */
  const auctionedToday = extras.auctionDay === day
  /** 경매를 시작한다: 오늘 참여한 것으로 적어 둔다. 이미 했으면 false. */
  const startAuction = () => {
    if (auctionedToday) return false
    setExtras((x) => ({ ...x, auctionDay: day }))
    return true
  }
  /** 경매에서 고른 팻말 값에 창고의 작물 하나를 판다. */
  const auctionSell = (crop: ProduceId, grade: Exclude<Grade, 0>, price: number, bidder: string) => {
    if (!inventory[crop][grade]) return false
    setInventory((inv) => ({ ...inv, [crop]: { ...inv[crop], [grade]: inv[crop][grade] - 1 } }))
    earn(price)
    addLog({ day, who: '경매장', text: `${produceName(crop, grade)} 낙찰! +${price}G (${bidder})`, kind: 'system' })
    // 망치가 쾅: 타격음 · 흔들림 · 금빛 터짐에 '낙찰!'.
    sfx('hit')
    show('shake', 2)
    show('reward', undefined, '#ffd23a', undefined, '낙찰!')
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
    setAuctionAsk(Math.round(price * 0.5))
    return true
  }

  /* ---------- 과수원섬 ---------- */

  const openOrchard = () => {
    if (extras.orchard.open || level < ORCHARD_LEVEL || !pay({ gold: ORCHARD_PRICE })) return false
    setOrchard({ open: true })
    addLog({ day, who: '농사 일지', text: `과수원섬으로 다리를 놓았다! (-${ORCHARD_PRICE}G)`, kind: 'system' })
    return true
  }

  /** 빈자리나 밑동에 묘목을 심는다. */
  /** 과수원 나무 자리를 한 칸 늘린다 (밭 개간처럼 레벨이 되면 골드를 낸다). */
  const expandOrchard = () => {
    const ex = treeExpansion(extras.orchard.trees.length)
    if (!ex) return false
    if (level < ex.level) {
      flash(`Lv.${ex.level}부터 나무 자리를 늘릴 수 있어요.`)
      return false
    }
    if (!pay({ gold: ex.price })) return false
    setOrchard({ trees: [...extras.orchard.trees, null], grass: [...(extras.orchard.grass ?? []), extras.orchard.trees.length] })
    addLog({ day, who: '과수원', text: `나무 자리를 하나 더 일궜다. (${extras.orchard.trees.length + 1}자리, -${ex.price}G)`, kind: 'system' })
    flash(`나무 자리가 늘었어요! 삽으로 풀밭을 일궈 주세요. (${extras.orchard.trees.length + 1}자리)`, { color: '#4f8a2a' })
    return true
  }

  /** 삽질: 풀밭은 흙으로 일구고, 밑동은 파내서 빈자리로 만든다. */
  const digTree = (slot: number) => {
    const o = extras.orchard
    const grass = !!o.grass?.includes(slot)
    const t = o.trees[slot]
    if (!grass && !t?.stump) {
      flash(t ? '나무가 자라는 자리는 팔 수 없어요.' : '이미 일군 자리예요. 묘목을 심어 보세요.', { key: 'orchard:dig' })
      return false
    }
    if (stamina < DIG_COST) {
      tired()
      return false
    }
    setStamina((v) => v - DIG_COST)
    if (grass) setOrchard({ grass: o.grass!.filter((i) => i !== slot) })
    else setOrchard({ trees: o.trees.map((x, i) => (i === slot ? null : x)) })
    // 밑동을 파내면 농장 돌 · 뿌리처럼 가끔 다이아가 나온다.
    if (!grass && Math.random() < DIAMOND_CHANCE) {
      setDiamonds((d) => d + 1)
      addLog({ day, who: '발견', text: `${FRUITS[t!.fruit].tree} 밑동 아래에서 다이아몬드를 캤다!`, kind: 'rare' })
      flash('반짝! 다이아몬드를 캤어요!', { icon: 'diamond', color: '#4aa8e0' })
      haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
      float(TREE_FLOAT + slot, '다이아몬드!', 'gem', true)
      return true
    }
    float(TREE_FLOAT + slot, grass ? '땅을 일궜다!' : '밑동을 파냈다!')
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
    return true
  }

  const plantTree = (slot: number, fruit: FruitId) => {
    if (needsDig(extras.orchard, slot)) {
      flash(extras.orchard.trees[slot]?.stump ? '밑동을 먼저 삽으로 파내야 심을 수 있어요.' : '풀밭은 먼저 삽으로 일궈야 심을 수 있어요.', { key: 'orchard:need-dig' })
      return false
    }
    if (extras.orchard.trees[slot]) return false
    if (level < FRUIT_LEVEL[fruit]) {
      flash(`${FRUITS[fruit].tree}는 Lv.${FRUIT_LEVEL[fruit]}부터 심을 수 있어요.`)
      return false
    }
    if (stamina < plantCost) {
      tired()
      return false
    }
    if (!pay({ gold: treePrice })) return false
    setStamina((v) => v - plantCost)
    // 드래그로 여러 그루를 한 번에 심어도 앞에 심은 나무를 덮어쓰지 않게 최신 상태에서 바꾼다.
    setExtras((x) => ({ ...x, orchard: { ...x.orchard, trees: x.orchard.trees.map((t, i) => (i === slot ? { fruit, age: 0, rest: 0 } : t)) } }))
    addLog({ day, who: '과수원', text: `${FRUITS[fruit].tree}를 심었다. (-${treePrice}G)`, kind: 'system' })
    return true
  }

  /** 열매를 한 알 딴다 (열매마다 등급이 정해져 있다). 마지막 한 알을 따면 밑동만 남는다. 안 익었으면 며칠 남았는지 알려 준다. */
  const pickTree = (slot: number) => {
    const { trees } = extras.orchard
    const t0 = trees[slot]
    if (!t0 || t0.stump) return
    const f = FRUITS[t0.fruit]
    if (!isRipe(t0)) return flash(`${f.tree}에 열매가 열리려면 ${TREE_DAYS - t0.age}일 남았어요.`)
    if (stamina < PICK_COST) return tired()
    // 옛 세이브처럼 등급이 아직 없으면 지금 정한다.
    const t = ripen(t0, season, (boost) => seasonFruitGrade(rollGrade(t0.fruit, harvests, extras.grown[t0.fruit] ?? 0, Math.random(), boost, level), FRUITS[t0.fruit].season === season, season, boost, Math.random(), level))
    const planned = t.grades![t.picked ?? 0]
    // 고유 등급: 그 과일만의 조건일 때 가끔 (희귀 미만이 열린 자리만).
    const grade: Grade = spotLevel(planned) < 1 && rollSig(t0.fruit, extras.grown[t0.fruit] ?? 0, sigCtx({ pruned: !!t0.pruned })) ? SIG_GRADE : planned
    const last = fruitLeft(t) <= 1
    const next: Tree = last ? { fruit: t.fruit, age: 0, stump: true } : { ...t, picked: (t.picked ?? 0) + 1 }
    setStamina((v) => v - PICK_COST)
    setOrchard({ trees: trees.map((x, i) => (i === slot ? next : x)) })
    setHarvests((h) => h + 1)
    gainXp(XP.harvest)
    countGrown(t.fruit, 1, TREE_FLOAT + slot, grade === 0)
    // 좋은 바구니는 가끔 일반 열매 하나를 더 담는다.
    const more = extra('basket') ? 1 : 0
    setInventory((inv) => {
      const row = { ...inv[t.fruit] }
      row[grade]++
      row[0] += more
      return { ...inv, [t.fruit]: row }
    })
    addRecent(t.fruit, more ? [grade, 0] : [grade])
    if (last) addLog({ day, who: '과수원', text: `${f.tree}의 열매를 다 땄다. 밑동을 삽으로 파내면 새 묘목을 심을 수 있다.`, kind: 'system' })
    if (grade === 0) {
      gainFame(1)
      float(TREE_FLOAT + slot, `+${1 + more} ${f.name}`, 'harvest')
      return haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
    }
    discover(gradeId(t.fruit, grade), TREE_FLOAT + slot)
    askBonus(t.fruit, grade)
  }

  /** 가지치기: 자라는 동안 한 번. 열매가 더 많이 열리고 좋은 등급이 더 잘 나온다. */
  const pruneTree = (slot: number) => {
    const t = extras.orchard.trees[slot]
    if (!t || t.stump) return
    if (isRipe(t)) return flash('열매가 열린 나무는 가지치기를 할 수 없어요.')
    if (t.pruned) return flash('이미 가지치기를 했어요.')
    if (!canPrune(t)) return flash(`가지치기는 심고 ${PRUNE_AGE}일이 지나야 할 수 있어요.`)
    const pruneCost = tool2('basket').cost
    if (stamina < pruneCost) return tired()
    setStamina((v) => v - pruneCost)
    setOrchard({ trees: extras.orchard.trees.map((x, i) => (i === slot ? { ...t, pruned: true } : x)) })
    gainXp(XP.harvest)
    float(TREE_FLOAT + slot, '가지치기!')
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
  }

  /** 섬에서 거둔 것 (물고기 · 산물): 등급마다 창고에 넣고, 고급 이상은 도감에 기록한다. */
  const gather = (crop: ProduceId, grades: Grade[], idx: number, label: string) => {
    setHarvests((h) => h + 1)
    gainXp(XP.harvest)
    grades.sort((a, b) => gradeRank(b) - gradeRank(a))
    countGrown(crop, grades.length, idx, grades[0] === 0)
    setInventory((inv) => {
      const row = { ...inv[crop] }
      for (const gr of grades) row[gr]++
      return { ...inv, [crop]: row }
    })
    addRecent(crop, [...grades].reverse())
    const [best, ...rest] = grades
    if (best === 0) {
      gainFame(1)
      float(idx, `+${grades.length} ${label}`, 'harvest', false, false, idx >= PEN_FLOAT && idx < ROCK_FLOAT ? { pluck: crop as SpriteName } : undefined)
      return haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
    }
    let bonus = 0
    for (const gr of rest) {
      if (gr === 0) continue
      const id = gradeId(crop, gr)
      bonus += RARES[id].fame
      setFound((x) => ({ ...x, [id]: x[id] + 1 }))
      addLog({ day, who: '발견', text: `${GRADES[gr].label} · ${RARES[id].name} 발견!`, kind: 'rare' })
    }
    discover(gradeId(crop, best), idx, bonus)
    askBonus(crop, best)
  }

  /* ---------- 어장섬 ---------- */

  /* ---------- 광산섬 ---------- */

  const openMine = () => {
    if (extras.mine.open || level < MINE_LEVEL || !pay({ gold: MINE_PRICE })) return false
    setMine({ open: true, rocks: refillRocks(extras.mine.rocks) })
    addLog({ day, who: '농사 일지', text: `광산섬으로 다리를 놓았다! (-${MINE_PRICE}G)`, kind: 'system' })
    return true
  }
  /** 바위를 한 번 두드린다. 다 두드리면 깨지며 광석이 나온다 (돌덩이는 가끔 구리, 어느 바위든 드물게 다이아). */
  const hitRock = (slot: number) => {
    const { rocks, ores } = extras.mine
    const rock = rocks[slot]
    if (!rock) return
    const hitCost = tool2('pick').cost
    if (stamina < hitCost) return tired()
    setStamina((v) => v - hitCost)
    const hit = rock.hit + 1
    if (hit < ROCK_HP[rock.kind]) {
      setMine({ rocks: rocks.map((r, i) => (i === slot ? { ...rock, hit } : r)) })
      // 두드릴수록 소리가 높아지고 진동이 세진다 (깨지기 직전이 제일 셈).
      sfx('hit', 1 + hit * 0.1)
      float(ROCK_FLOAT + slot, '쩡!', undefined, false, false, { shards: 5 })
      return haptic(() => Haptics.impactAsync(hit >= ROCK_HP[rock.kind] - 1 ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light))
    }
    const ore: OreId | null = rock.kind === 'stone' ? (Math.random() < STONE_COPPER ? 'copper' : null) : rock.kind
    const [lo, hi] = rock.kind === 'stone' ? [1, 1] : ORE_YIELD[rock.kind]
    const n = ore ? randInt(lo, hi) + (extra('pick') ? 1 : 0) : 0
    const gem = Math.random() < (rock.kind === 'gem' ? GEM_DIAMOND : MINE_DIAMOND)
    sfx('break')
    setMine({ rocks: rocks.map((r, i) => (i === slot ? null : r)), ores: ore ? { ...ores, [ore]: ores[ore] + n } : ores })
    gainXp(XP.harvest)
    if (gem) {
      setDiamonds((d) => d + 1)
      addLog({ day, who: '광산', text: '바위 속에서 다이아몬드를 캤다!', kind: 'rare' })
      flash('반짝! 바위 속에서 다이아몬드를 캤어요!', { icon: 'diamond', color: '#4aa8e0' })
    }
    float(ROCK_FLOAT + slot, ore ? `+${n} ${ORES[ore].name}` : '돌덩이뿐이네', ore === 'gem' || gem ? 'gem' : 'unearth', ore === 'gem' || ore === 'gold', false, { shards: 14 })
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
    if (ore === 'gem' || ore === 'gold' || gem) show('shake', 1)
  }
  /** 광석을 판다. qty 를 주면 그만큼, 없으면 전부. */
  const sellOre = (id: OreId, qty?: number) => {
    const have = extras.mine.ores[id]
    const n = Math.min(qty ?? have, have)
    if (!n) return
    const total = merch(n * ORES[id].price)
    earn(total)
    setMine({ ores: { ...extras.mine.ores, [id]: have - n } })
    addLog({ day, who: '장터', text: `${ORES[id].name} ${n}개를 팔아 ${total}G를 벌었다.`, kind: 'system' })
    flash(`+${total}G`)
  }

  /* ---------- 풍차섬 ---------- */

  /* ---------- 동료 마을섬 ---------- */

  const openVillage = () => {
    if (extras.village.open || level < VILLAGE_LEVEL || !pay({ gold: VILLAGE_PRICE })) return false
    setExtras((x) => ({ ...x, village: { ...x.village, open: true, alchemist: { ...x.village.alchemist, here: level >= ALCHEMIST_LEVEL } } }))
    addLog({ day, who: '농사 일지', text: `동료 마을섬으로 다리를 놓았다! (-${VILLAGE_PRICE}G)`, kind: 'system' })
    return true
  }
  /** 재료 하나의 창고 수 (광석은 등급이 없다). */
  const itemHave = (x: Item) => (isOre(x.id) ? extras.mine.ores[x.id.slice(4) as OreId] : inventory[x.id][x.grade])
  const spendItems = (items: Item[], times = 1) => {
    for (const x of items) {
      if (isOre(x.id)) {
        const o = x.id.slice(4) as OreId
        setExtras((e) => ({ ...e, mine: { ...e.mine, ores: { ...e.mine.ores, [o]: e.mine.ores[o] - times } } }))
      } else {
        const id = x.id
        setInventory((inv) => ({ ...inv, [id]: { ...inv[id], [x.grade]: inv[id][x.grade] - times } }))
      }
    }
  }
  /** 동료에게 재료 2~3개를 건네 하룻밤 연구를 맡긴다 (하루 한 번, 재료는 하나씩 쓴다). */
  const startResearch = (who: PalId, items: Item[]) => {
    const p = extras.village[who]
    if (!p.here || p.research || items.length < 2 || items.length > 3) return false
    if (items.some((x) => itemHave(x) < 1)) {
      flash('재료가 모자라요.')
      return false
    }
    spendItems(items)
    setPal(who, { research: items, finding: null, mastery: p.mastery + 1 })
    addLog({ day, who: PALS[who].name, text: '재료를 받아 연구를 시작했다. 내일 아침 결과를 알려 준다.', kind: 'system' })
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
    return true
  }
  /** 아침에 받은 연구 결과를 읽었다. */
  const readFinding = (who: PalId) => setPal(who, { finding: null })
  /** 하루 첫 대화: 기분이 오른다. */
  const talkTo = (who: PalId) => {
    const p = extras.village[who]
    if (p.talked >= day) return false
    setPal(who, { talked: day, mood: Math.min(5, p.mood + 1) })
    return true
  }
  /** 이 레시피를 이 품질로 몇 묶음 만들 수 있는지. */
  const canBatch = (id: RecipeId, star: 1 | 2 | 3) => Math.min(BATCH_MAX, ...batchItems(palRecipe(id), star).map((x) => itemHave(x)))
  const startBatch = (who: PalId, id: RecipeId, star: 1 | 2 | 3, n: number) => {
    const p = extras.village[who]
    const r = palRecipe(id)
    if (!p.here || p.batch || r.who !== who || !extras.village.known.includes(id)) return false
    if (n < 1 || canBatch(id, star) < n) {
      flash('재료가 모자라요.')
      return false
    }
    spendItems(batchItems(r, star), n)
    setPal(who, { batch: { recipe: id, n, star: finishStar(star, p.mood), left: 1 }, mastery: p.mastery + 1 })
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
    return true
  }
  /** 다 만든 요리 · 포션을 받는다. */
  const takeBatch = (who: PalId) => {
    const b = extras.village[who].batch
    if (!b || b.left > 0) return
    setExtras((x) => {
      const v = x.village
      const dish = who === 'cook'
      return {
        ...x,
        village: {
          ...v,
          [who]: { ...v[who], batch: null },
          dishes: dish ? [...v.dishes, { recipe: b.recipe, star: b.star, n: b.n, made: day }] : v.dishes,
          potions: dish ? v.potions : [...v.potions.filter((q) => !(q.recipe === b.recipe && q.star === b.star)), { recipe: b.recipe, star: b.star, n: b.n + (v.potions.find((q) => q.recipe === b.recipe && q.star === b.star)?.n ?? 0) }],
        },
      }
    })
    gainXp(XP.harvest * b.n)
    flash(`${palRecipe(b.recipe).name} ★${b.star} ${b.n}개를 받았어요!`)
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium))
  }
  /** 만든 것을 꺼낸다: 요리는 오래된 것부터, 포션은 낮은 품질부터. */
  const takeMade = (kind: 'dish' | 'potion', id: RecipeId, n: number) =>
    setExtras((x) => {
      const v = x.village
      let left = n
      const cut = <T extends { recipe: RecipeId; star: number; n: number }>(list: T[], order: (a: T, b: T) => number) =>
        [...list].sort(order).map((d) => {
          if (d.recipe !== id || !left) return d
          const k = Math.min(left, d.n)
          left -= k
          return { ...d, n: d.n - k }
        }).filter((d) => d.n > 0)
      return { ...x, village: kind === 'dish' ? { ...v, dishes: cut(v.dishes, (a, b) => a.made - b.made) } : { ...v, potions: cut(v.potions, (a, b) => a.star - b.star) } }
    })
  /** 요리 · 포션 팔기 (같은 레시피 · 품질 묶음). */
  const sellMade = (kind: 'dish' | 'potion', id: RecipeId, star: 1 | 2 | 3, qty?: number) => {
    const v = extras.village
    const have = (kind === 'dish' ? v.dishes : v.potions).filter((d) => d.recipe === id && d.star === star).reduce((s, d) => s + d.n, 0)
    const n = Math.min(qty ?? have, have)
    if (!n) return
    const total = merch(n * wholesale(id, star))
    setExtras((x) => {
      const w = x.village
      let left = n
      const cut = <T extends { recipe: RecipeId; star: number; n: number }>(list: T[]) =>
        list.map((d) => {
          if (d.recipe !== id || d.star !== star || !left) return d
          const k = Math.min(left, d.n)
          left -= k
          return { ...d, n: d.n - k }
        }).filter((d) => d.n > 0)
      return { ...x, village: kind === 'dish' ? { ...w, dishes: cut(w.dishes) } : { ...w, potions: cut(w.potions) } }
    })
    earn(total)
    addLog({ day, who: '장터', text: `${palRecipe(id).name} ${n}개를 팔아 ${total}G를 벌었다.`, kind: 'system' })
    flash(`+${total}G`)
  }
  /** 기력 물약을 마신다. */
  const drinkPotion = () => {
    const have = extras.village.potions.filter((q) => q.recipe === 'stamina_potion').reduce((s, q) => s + q.n, 0)
    if (!have) return
    if (stamina >= staminaMax) return flash('기력이 이미 가득 찼어요.')
    takeMade('potion', 'stamina_potion', 1)
    setStamina((v) => Math.min(staminaMax, v + STAMINA_POTION))
    flash(`꿀꺽! 기력 +${STAMINA_POTION}`)
  }
  const palLevel = (who: PalId) => masteryLevel(extras.village[who].mastery)

  /** 집 앞 왕실 편지를 읽고 선물을 받는다. */
  const readLetter = () => {
    const l = extras.castle.letter
    if (!l) return
    setExtras((x) => ({ ...x, castle: { ...x.castle, letter: null } }))
    earn(l.gold)
    if (l.diamonds) setDiamonds((d) => d + l.diamonds)
    addLog({ day, who: '왕실 편지', text: `편지와 함께 ${l.gold}G${l.diamonds ? ` · 다이아 ${l.diamonds}개` : ''}를 받았다.`, kind: 'system' })
  }

  /* ---------- 길들인 몬스터 ---------- */

  /** 나와 있는 몬스터에게 좋아하는 먹이를 준다. 세 번 받으면 길들여진다. */
  /** 몬스터 레벨 올리기: 골드 + 좋아하는 먹이(일반). */
  const upgradeMonster = (m: MonsterId) => {
    const mon = extras.monsters[m]
    const lvNow = levelOf(mon)
    if (!mon.tamed || lvNow >= MAX_LEVEL) return false
    const cost = UPGRADES[lvNow - 1]
    if (lvNow + 1 >= FIELD2_SLIME_LEVEL && !extras.field2) {
      flash('두 번째 밭 땅을 열어야 올릴 수 있어요.')
      return false
    }
    const f = MONSTERS[m].food
    const gName = ['일반', '고급', '최상급'][cost.grade]
    if ((isOre(f) ? (cost.grade ? 0 : extras.mine.ores[f.slice(4) as OreId]) : inventory[f][cost.grade]) < cost.food) {
      flash(`${ingName(f)}(${gName})이 ${cost.food}개 있어야 해요.`)
      return false
    }
    if (!pay({ gold: cost.gold })) return false
    spendItems([{ id: f, grade: cost.grade }], cost.food)
    setExtras((x) => ({ ...x, monsters: { ...x.monsters, [m]: { ...x.monsters[m], level: lvNow + 1 } } }))
    addLog({ day, who: MONSTERS[m].name, text: `Lv.${lvNow + 1}이 되었다!`, kind: 'rare' })
    flash(`${MONSTERS[m].name} Lv.${lvNow + 1}! 더 많이 도와줘요.`)
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
    return true
  }
  /** 몬스터 일 켜기 · 끄기 (끄면 간식도 안 먹는다). */
  const toggleMonster = (m: MonsterId) => {
    const on = !isOn(extras.monsters[m])
    setExtras((x) => ({ ...x, monsters: { ...x.monsters, [m]: { ...x.monsters[m], on } } }))
    flash(on ? `${MONSTERS[m].name}이(가) 내일 아침부터 다시 일해요.` : `${MONSTERS[m].name}은(는) 쉬어요. 간식도 먹지 않아요.`)
  }
  const tameMonster = (m: MonsterId) => {
    const mon = extras.monsters[m]
    const f = MONSTERS[m].food
    if (mon.tamed || !mon.wild) return false
    if ((isOre(f) ? extras.mine.ores[f.slice(4) as OreId] : inventory[f][0]) < 1) {
      flash(`${ingName(f)}(일반)이 있어야 해요.`)
      return false
    }
    spendItems([{ id: f, grade: 0 }])
    const hearts = mon.hearts + 1
    const tamed = hearts >= TAME_HEARTS
    setExtras((x) => ({ ...x, monsters: { ...x.monsters, [m]: { ...x.monsters[m], hearts, tamed, wild: false, fed: tamed ? day : x.monsters[m].fed } } }))
    if (tamed) {
      addLog({ day, who: MONSTERS[m].name, text: '길들여져 함께 지내게 되었다!', kind: 'rare' })
      flash(`${MONSTERS[m].name}이(가) 친구가 됐어요! 내일 아침부터 일을 도와줘요.`)
      show('reward', undefined, '#ff7ab0')
      sfx('reward')
      haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
    } else flash(`${MONSTERS[m].name}이(가) 맛있게 먹고 돌아갔어요. (마음 ${hearts}/${TAME_HEARTS})`)
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
    return true
  }

  /* ---------- 시장섬 ---------- */

  const openMarket = () => {
    if (extras.market.open || level < MARKET_LEVEL || !pay({ gold: MARKET_PRICE })) return false
    setMarket({ open: true })
    addLog({ day, who: '농사 일지', text: `시장섬으로 다리를 놓았다! (-${MARKET_PRICE}G)`, kind: 'system' })
    return true
  }
  /** 진열대 칸을 채운다: 같은 물건이면 8개까지 더 얹고, 다른 물건이면 있던 것은 창고로 돌려놓는다. */
  const stockShelf = (slot: number, kind: 'dish' | 'potion', recipe: RecipeId, star: 1 | 2 | 3) => {
    const v = extras.village
    const cur = extras.market.shelves[slot]
    const same = cur && cur.recipe === recipe && cur.star === star
    const room = SHELF_MAX - (same ? cur.n : 0)
    const pool = (kind === 'dish' ? v.dishes : v.potions).filter((d) => d.recipe === recipe && d.star === star)
    const have = pool.reduce((s2, d) => s2 + d.n, 0)
    const n = Math.min(room, have)
    if (n < 1) return false
    const made = kind === 'dish' ? Math.min(...v.dishes.filter((d) => d.recipe === recipe && d.star === star).map((d) => d.made)) : undefined
    setExtras((x) => {
      const w = x.village
      let left = n
      const cut = <T extends { recipe: RecipeId; star: number; n: number }>(list: T[]) =>
        list.map((d) => {
          if (d.recipe !== recipe || d.star !== star || !left) return d
          const k = Math.min(left, d.n)
          left -= k
          return { ...d, n: d.n - k }
        }).filter((d) => d.n > 0)
      let dishes = kind === 'dish' ? cut(w.dishes) : w.dishes
      let potions = kind === 'potion' ? cut(w.potions) : w.potions
      // 바꿔 놓으면 있던 물건은 창고로.
      if (cur && !same && cur.n) {
        if (cur.kind === 'dish') dishes = [...dishes, { recipe: cur.recipe, star: cur.star, n: cur.n, made: cur.made ?? day }]
        else potions = [...potions, { recipe: cur.recipe, star: cur.star, n: cur.n }]
      }
      const shelf = { kind, recipe, star, n: (same ? cur.n : 0) + n, made: same ? cur.made : made }
      return { ...x, village: { ...w, dishes, potions }, market: { ...x.market, shelves: x.market.shelves.map((s2, i) => (i === slot ? shelf : s2)) } }
    })
    return true
  }
  const setShelfPrice = (slot: number, price: number) => setMarket({ prices: extras.market.prices.map((p, i) => (i === slot ? price : p)) })
  const hireWorker = (id: string, slot: number) => {
    const m = extras.market
    if (m.hires.some((h) => h.id === id)) return setMarket({ hires: m.hires.map((h) => (h.id === id ? { ...h, slot } : h.slot === slot ? { ...h, slot: m.hires.find((x) => x.id === id)!.slot } : h)) })
    setMarket({ hires: [...m.hires.filter((h) => h.slot !== slot), { id, slot, streak: 0, resting: false, unpaid: 0 }] })
    flash(`${workerOf(id).name}을(를) 고용했어요. 일당 ${workerOf(id).wage}G는 아침마다 나가요.`)
  }
  const fireWorker = (id: string) => setMarket({ hires: extras.market.hires.filter((h) => h.id !== id) })
  const collectCash = () => {
    const c = extras.market.cash
    if (!c) return
    earn(c)
    setMarket({ cash: 0 })
    addLog({ day, who: '시장섬', text: `금고에서 ${c}G를 걷었다.`, kind: 'system' })
    flash(`금고 +${c}G`)
  }
  /** 단골 주문을 건넨다: 큰 보상과 명성. */
  const serveRegular = () => {
    const r = extras.market.regular
    if (!r) return false
    if (needHave({ kind: 'dish', id: r.recipe, n: r.n }) < r.n) {
      flash('주문한 요리가 모자라요.')
      return false
    }
    takeMade('dish', r.recipe, r.n)
    setMarket({ regular: null })
    earn(r.gold)
    gainFame(5)
    addLog({ day, who: '시장섬', text: `단골 손님에게 ${palRecipe(r.recipe).name}을(를) 건넸다. +${r.gold}G · 명성 +5`, kind: 'system' })
    flash(`단골 손님이 크게 기뻐해요! +${r.gold}G · 명성 +5`)
    return true
  }

  const openMill = () => {
    if (extras.mill.open || level < MILL_LEVEL || !pay({ gold: MILL_PRICE })) return false
    setMill({ open: true })
    addLog({ day, who: '농사 일지', text: `풍차섬으로 다리를 놓았다! (-${MILL_PRICE}G)`, kind: 'system' })
    return true
  }
  const buyMachine = (m: MachineId) => {
    const price = MACHINES[m].price
    if (!price || extras.mill.owned.includes(m) || !pay({ gold: price })) return false
    setMill({ owned: [...extras.mill.owned, m] })
    addLog({ day, who: '풍차섬', text: `${MACHINES[m].name}을 들였다. (-${price}G)`, kind: 'system' })
    flash(`${MACHINES[m].name}을 들였어요!`)
    return true
  }
  /** 가진 재료 수: 산물은 일반 등급만 센다. */
  const stock = (what: Stuff) =>
    what === 'egg' ? extras.eggs : what === 'fruit' ? FRUIT_ORDER.reduce((n, f) => n + inventory[f][0], 0) : what in ARTISANS ? extras.mill.goods[what as ArtisanId] : inventory[what as ProduceId][0]
  /** 이 가공품을 지금 몇 묶음 넣을 수 있는지. */
  const canMake = (out: ArtisanId) => Math.min(MILL_BATCH, ...recipeOf(out).needs.map((x) => Math.floor(stock(x.what) / x.n)))
  /** 재료를 쓴다 (일반 등급 산물, 달걀, 가공품. 과일은 싼 것부터). */
  const spend = (what: Stuff, n: number) => {
    if (what === 'egg') return setExtras((x) => ({ ...x, eggs: x.eggs - n }))
    if (what in ARTISANS) return setExtras((x) => ({ ...x, mill: { ...x.mill, goods: { ...x.mill.goods, [what]: x.mill.goods[what as ArtisanId] - n } } }))
    const ids = what === 'fruit' ? FRUIT_ORDER : [what as ProduceId]
    setInventory((inv) => {
      let left = n
      const next = { ...inv }
      for (const id of ids) {
        const take = Math.min(left, next[id][0])
        if (take) next[id] = { ...next[id], 0: next[id][0] - take }
        left -= take
      }
      return next
    })
  }
  const loadMachine = (m: MachineId, out: ArtisanId) => {
    const r = recipeOf(out)
    if (r.machine !== m || extras.mill.slots[m] || !extras.mill.owned.includes(m)) return false
    const n = canMake(out)
    if (n < 1) {
      flash('재료가 모자라요. (창고의 일반 등급만 써요)')
      return false
    }
    for (const x of r.needs) spend(x.what, x.n * n)
    setExtras((x) => ({ ...x, mill: { ...x.mill, slots: { ...x.mill.slots, [m]: { out, n, left: r.nights } } } }))
    float(MILL_FLOAT + MACHINE_IDS.indexOf(m), `${ARTISANS[out].name} ${n}개 만드는 중`, 'till')
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
    return true
  }
  /** 다 된 가공품을 꺼낸다. */
  const takeMachine = (m: MachineId) => {
    const b = extras.mill.slots[m]
    if (!b || b.left > 0) return
    setExtras((x) => {
      const slots = { ...x.mill.slots }
      delete slots[m]
      return { ...x, mill: { ...x.mill, slots, goods: { ...x.mill.goods, [b.out]: x.mill.goods[b.out] + b.n } } }
    })
    gainXp(XP.harvest * b.n)
    float(MILL_FLOAT + MACHINE_IDS.indexOf(m), `+${b.n} ${ARTISANS[b.out].name}`, 'harvest', b.out === 'pie' || b.out === 'cheese')
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium))
  }
  const sellArtisan = (id: ArtisanId, qty?: number) => {
    const have = extras.mill.goods[id]
    const n = Math.min(qty ?? have, have)
    if (!n) return
    const total = merch(n * ARTISANS[id].price)
    earn(total)
    setMill({ goods: { ...extras.mill.goods, [id]: have - n } })
    addLog({ day, who: '장터', text: `${ARTISANS[id].name} ${n}개를 팔아 ${total}G를 벌었다.`, kind: 'system' })
    flash(`+${total}G`)
  }

  /* ---------- 성섬 ---------- */

  const needHave = (x: Need) =>
    x.kind === 'produce'
      ? inventory[x.id][x.grade]
      : x.kind === 'ore'
        ? extras.mine.ores[x.id]
        : x.kind === 'art'
          ? extras.mill.goods[x.id]
          : (x.kind === 'dish' ? extras.village.dishes : extras.village.potions).filter((d) => d.recipe === x.id).reduce((n, d) => n + d.n, 0)
  const openCastle = () => {
    if (extras.castle.open || level < CASTLE_LEVEL || !pay({ gold: CASTLE_PRICE })) return false
    const pools = decreePools()
    setCastle({ open: true, decrees: extras.castle.decrees.map((d) => d ?? makeDecree(++uid.current, pools)) })
    addLog({ day, who: '농사 일지', text: `성섬으로 가는 열기구 표를 샀다! (-${CASTLE_PRICE}G)`, kind: 'system' })
    return true
  }
  /** 왕실 의뢰를 채운다. 신임이 쌓여 작위가 오르면 다이아를 하사받는다. */
  /** 바라는 것을 창고에서 꺼내 건넨다. */
  const give = (x: Need) => {
    if (x.kind === 'produce') setInventory((inv) => ({ ...inv, [x.id]: { ...inv[x.id], [x.grade]: inv[x.id][x.grade] - x.n } }))
    else if (x.kind === 'ore') setExtras((e) => ({ ...e, mine: { ...e.mine, ores: { ...e.mine.ores, [x.id]: e.mine.ores[x.id] - x.n } } }))
    else if (x.kind === 'art') spend(x.id, x.n)
    else takeMade(x.kind, x.id, x.n)
  }
  /** 광장 사람의 부탁을 들어준다. 고맙다는 말이 돌아온다 (없으면 null). */
  const doErrand = () => {
    const e = extras.errand
    if (!e) return null
    if (needHave(e.need) < e.need.n) {
      flash('건네줄 물건이 모자라요.')
      return null
    }
    give(e.need)
    setExtras((x) => ({ ...x, errand: null }))
    // 음유시인과 친하면 부탁한 사람이 더 후하게 갚는다.
    const paid = Math.round(e.gold * (1 + 0.5 * perk('bard')))
    earn(paid)
    gainFame(ERRAND_FAME)
    addLog({ day, who: '광장', text: `광장 사람의 부탁을 들어주었다. +${paid}G · 명성 +${ERRAND_FAME}`, kind: 'system' })
    flash(`부탁 완료! +${paid}G · 명성 +${ERRAND_FAME}`)
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
    return FOLK_ERRAND[e.folk].thanks
  }
  const fulfill = (slot: number) => {
    const d = extras.castle.decrees[slot]
    if (!d) return false
    if (!d.needs.every((x) => needHave(x) >= x.n)) {
      flash('바칠 물건이 모자라요.')
      return false
    }
    for (const x of d.needs) give(x)
    const before = rankOf(extras.castle.favor)
    // 기사와 친하면 신임이 더 쌓인다.
    const favor = extras.castle.favor + Math.round(d.favor * (1 + 0.2 * perk('knight')))
    const after = rankOf(favor)
    const gift = d.diamonds + RANKS.slice(before + 1, after + 1).reduce((n, r) => n + r.diamonds, 0)
    setExtras((e) => ({ ...e, castle: { ...e.castle, favor, decrees: e.castle.decrees.map((x, i) => (i === slot ? null : x)) } }))
    earn(d.gold)
    if (gift) setDiamonds((v) => v + gift)
    gainFame(d.favor)
    addLog({ day, who: '성섬', text: `왕실 의뢰를 채웠다! +${d.gold}G · 신임 +${d.favor}${d.diamonds ? ` · 다이아 ${d.diamonds}개` : ''}`, kind: 'system' })
    if (after > before) {
      // 백작에는 귀족 망토, 공작에는 왕실 예복을 하사받는다.
      const gifts = [...(after >= RANK_CAPE && before < RANK_CAPE ? (['noble'] as const) : []), ...(after >= RANK_DUKE && before < RANK_DUKE ? (['royal'] as const) : [])]
      if (gifts.length) setExtras((x) => ({ ...x, skins: [...x.skins, ...gifts.filter((k) => !x.skins.includes(k))] }))
      later(() => setCeremony(after), 400)
      addLog({ day, who: '왕실', text: `「${RANKS[after].title}」 작위를 받았다! 다이아 ${RANKS[after].diamonds}개를 하사받았다.`, kind: 'rare' })
      later(() => flash(`작위 수여! 이제 「${RANKS[after].title}」이에요. (다이아 +${RANKS[after].diamonds})`, { icon: 'diamond', color: '#c89a2a' }), 700)
    }
    flash(`${ROYALS[d.from ?? 'king'].name}: “${ROYALS[d.from ?? 'king'].thanks}” +${d.gold}G · 신임 +${d.favor}`)
    float(DECREE_FLOAT + slot, `+${d.gold}G`, 'gem', true)
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
    return true
  }

  /**
   * 왕궁 납품: 노새에 실은 특상품(최상급 이상)을 바친다. 하루에 한 번.
   * 받는 것: 골드 · 다이아, 그리고 명성이 넘은 훈장 (훈장마다 상이 따로 붙는다). 결과를 돌려주고, 연출은 화면에서 한다.
   */
  const tribute = (load: Load[]) => {
    const items = load.filter((l) => l.n > 0)
    const count = items.reduce((s, l) => s + l.n, 0)
    if (!extras.castle.open || count === 0) return null
    if (extras.tributeDay === day) {
      flash('노새가 오늘은 쉬어야 해요. 내일 다시 다녀올 수 있어요.')
      return null
    }
    if (count > MULE_LOAD || items.some((l) => !isTribute(l.grade) || inventory[l.crop][l.grade] < l.n)) {
      flash('실을 물건이 모자라요.')
      return null
    }
    const reward = tributeReward(items)
    const medals = dueMedals(fame, extras.medals)
    const bonus = medals.reduce((s, id) => ({ gold: s.gold + medalOf(id).gold, diamonds: s.diamonds + medalOf(id).diamonds }), { gold: 0, diamonds: 0 })
    setInventory((inv) => {
      const next = { ...inv }
      for (const l of items) next[l.crop] = { ...next[l.crop], [l.grade]: next[l.crop][l.grade] - l.n }
      return next
    })
    setExtras((x) => ({ ...x, tributeDay: day, medals: [...x.medals, ...medals] }))
    earn(reward.gold + bonus.gold)
    if (reward.diamonds + bonus.diamonds) setDiamonds((v) => v + reward.diamonds + bonus.diamonds)
    addLog({ day, who: '왕궁', text: `노새에 특상품 ${count}개를 실어 왕께 바쳤다. +${reward.gold}G${reward.diamonds ? ` · 다이아 ${reward.diamonds}개` : ''}`, kind: 'system' })
    for (const id of medals) addLog({ day, who: '왕궁', text: `「${medalOf(id).name}」을 받았다! +${medalOf(id).gold}G · 다이아 ${medalOf(id).diamonds}개`, kind: 'rare' })
    return { ...reward, medals, bonus }
  }

  const openFishery = () => {
    if (extras.fishery.open || level < FISHERY_LEVEL || !pay({ gold: FISHERY_PRICE })) return false
    setFishery({ open: true })
    addLog({ day, who: '농사 일지', text: `어장섬으로 다리를 놓았다! (-${FISHERY_PRICE}G)`, kind: 'system' })
    return true
  }
  /** 호수에 새 그림자 하나: 무엇이 될지 정한다. hot: 물때 좋은 자리에 생긴 그림자 (좋은 등급 1.5배, 판타지 물고기 더). */
  const rollShadow = (hot: boolean, bait?: BaitId): FishShadow => {
    const rod = tool2('rod')
    const b = bait ? BAITS[bait] : null
    // 낚시 대회 날엔 대상 어종이 더 잘 문다.
    const t = extras.fishery.tourney
    const fish = rodFish(season, Math.random, (weather === 'fog' ? FOG_MAGIC : 0) + (hot ? HOT_MAGIC : 0) + (b?.magic ?? 0), b?.rare ?? 1, t && t.day === day ? t.fish : undefined)
    return { fish, grade: rollGrade(fish, harvests, extras.grown[fish] ?? 0, undefined, (weather === 'rainbow' ? RAINBOW_BOOST : 1) * (rod.luck ?? 1) * (hot ? HOT_LUCK : 1) * (b?.luck ?? 1), level) }
  }
  /** 낚싯대 던지기: 기력을 쓰고 (무료 던지기가 있으면 그것부터), 다가올 그림자 (target) 를 무는 것으로 정한다. 못 던지면 null. */
  const castRod = (spot: SpotId, shadow: FishShadow): RodBite | null => {
    if (!extras.fishery.open) return null
    const rod = tool2('rod')
    // 미끼를 끼웠으면 하나 쓰고, 미끼 냄새에 더 좋은 물고기가 끼어든다 (그림자보다 좋으면 그 녀석이 문다).
    const bait = extras.fishery.baitOn && (extras.fishery.baits?.[extras.fishery.baitOn] ?? 0) > 0 ? extras.fishery.baitOn : null
    let target = shadow
    if (bait) {
      const alt = rollShadow(spot === hotSpot(day), bait)
      if (gradeRank(alt.grade) > gradeRank(shadow.grade) || FISH[alt.fish].weight < FISH[shadow.fish].weight) target = alt
    }
    // 고유 등급: 그 물고기만의 조건일 때 가끔 (희귀 미만이 물 자리만).
    if (spotLevel(target.grade) < 1 && rollSig(target.fish, extras.grown[target.fish] ?? 0, sigCtx({ hot: spot === hotSpot(day), bait, tourney: !!extras.fishery.tourney && extras.fishery.tourney.day === day }))) target = { ...target, grade: SIG_GRADE }
    const free = extras.fishery.rodFree ?? 0
    if (free > 0) setFishery({ rodFree: free - 1 })
    else {
      if (stamina < rod.cost) {
        tired()
        return null
      }
      setStamina((v) => v - rod.cost)
    }
    if (bait) {
      const left = (extras.fishery.baits?.[bait] ?? 0) - 1
      setFishery({ baits: { ...extras.fishery.baits, [bait]: left }, baitOn: left > 0 ? bait : null })
      if (left <= 0) flash(`${BAITS[bait].name}를 다 썼어요.`)
    }
    const rank = gradeRank(target.grade)
    return { ...target, window: rodWindow(rank) + (rod.window ?? 0), pull: fishPull(rank) * (FISH[target.fish].power ?? 1), reel: 1 + (rod.power ?? 0), hot: spot === hotSpot(day), size: rollSize(target.fish, rank) }
  }
  /** 미끼 사기 (한 묶음). */
  const buyBait = (id: BaitId) => {
    const b = BAITS[id]
    if (!pay({ gold: b.price })) return false
    setFishery({ baits: { ...extras.fishery.baits, [id]: (extras.fishery.baits?.[id] ?? 0) + b.pack }, baitOn: extras.fishery.baitOn ?? id })
    sfx('buy')
    flash(`${b.name} ${b.pack}개를 샀어요!`)
    return true
  }
  /** 끼울 미끼 고르기 (null: 미끼 없이). */
  const pickBait = (id: BaitId | null) => setFishery({ baitOn: id })

  /** 찌가 가라앉았을 때 당겼다: 물고기를 거둔다 (고급 이상은 발견 연출). */
  const landFish = (b: RodBite) => {
    daily.current.fish.push(`${FISH[b.fish].name} ${b.size}cm`)
    doodle(b.fish as SpriteName)
    sfx('pop')
    gather(b.fish, [b.grade, ...(extra('rod') ? [0 as Grade] : [])], ROD_FLOAT, `${FISH[b.fish].name} ${b.size}cm`)
    // 크기 기록: 어종마다 가장 큰 것. 낚시 대회 날 대상 어종이면 대회 기록도.
    const best = extras.fishery.records?.[b.fish] ?? 0
    const t = extras.fishery.tourney
    const inTourney = t && t.day === day && t.fish === b.fish && b.size > t.best
    if (b.size > best || inTourney) {
      setFishery({
        records: b.size > best ? { ...extras.fishery.records, [b.fish]: b.size } : extras.fishery.records,
        tourney: inTourney ? { ...t, best: b.size } : t,
      })
      later(() => {
        if (inTourney) float(ROD_FLOAT, `대회 기록! ${b.size}cm`, undefined, true)
        else if (best > 0) float(ROD_FLOAT, `신기록! ${b.size}cm`, undefined, true)
      }, 600)
      if (best > 0 && b.size > best) addLog({ day, who: '어장', text: `${FISH[b.fish].name} 신기록! ${b.size}cm (전 기록 ${best}cm)`, kind: 'system' })
    }
    // 대물 (그 어종 크기 범위의 위쪽 15%): 화면이 흔들리고 진동이 세게, '대물!' 이 찍힌다.
    const [lo, hi] = FISH_SIZE[b.fish]
    if (b.size >= lo + (hi - lo) * 0.85) {
      sfx('splash')
      show('shake', 2)
      show('reward', undefined, '#4aa8e0', undefined, `대물! ${b.size}cm`)
      haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
      later(() => haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)), 160)
    } else haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium))
  }

  /* ---------- 목장섬 ---------- */

  const openRanch = () => {
    if (extras.ranch.open || level < RANCH_LEVEL || !pay({ gold: RANCH_PRICE })) return false
    setRanch({ open: true })
    addLog({ day, who: '농사 일지', text: `목장섬으로 다리를 놓았다! (-${RANCH_PRICE}G)`, kind: 'system' })
    return true
  }
  const buyAnimal = (slot: number, animal: AnimalId) => {
    const a = ANIMALS[animal]
    if (extras.ranch.pens[slot]) return false
    if (level < a.level) {
      flash(`${a.name}는 Lv.${a.level}부터 들일 수 있어요.`)
      return false
    }
    if (!pay(a.price)) return false
    setRanch({ pens: extras.ranch.pens.map((p, i) => (i === slot ? newPen(animal) : p)) })
    addLog({ day, who: '목장', text: `아기 ${a.name}를 들였다. ${GROW_DAYS}일 뒤에 다 자란다.`, kind: 'system' })
    float(PEN_FLOAT + slot, '반가워요!')
    return true
  }
  const buyHay = (n = 10) => {
    if (!pay({ gold: HAY_PRICE * n })) return
    setRanch({ hay: extras.ranch.hay + n })
    flash(`건초 ${n}개를 샀어요.`, { icon: 'hay', color: '#b8902a' })
  }
  /** 밀 하나를 건초 셋으로 바꾼다. */
  const wheatToHay = () => {
    if (!inventory.wheat[0]) return flash('창고에 밀이 없어요.')
    setInventory((inv) => ({ ...inv, wheat: { ...inv.wheat, 0: inv.wheat[0] - 1 } }))
    setRanch({ hay: extras.ranch.hay + HAY_PER_WHEAT })
    flash(`밀 1개로 건초 ${HAY_PER_WHEAT}개를 만들었어요.`, { icon: 'hay', color: '#b8902a' })
  }
  /** 도축: 우리의 동물을 고기로 (젖소 · 양 · 염소만). 우리는 비고, 고기는 창고로. */
  const butcher = (slot: number) => {
    const p = extras.ranch.pens[slot]
    const m = p && meatOf(p.animal)
    if (!p || !m || !isGrown(p)) return false
    const n = meatYield(p.love)
    setRanch({ pens: extras.ranch.pens.map((x, i) => (i === slot ? null : x)) })
    setExtras((x) => ({ ...x, meat: { ...x.meat, [m]: (x.meat?.[m] ?? 0) + n } }))
    addLog({ day, who: '목장', text: `${penName(p)}를 도축해 ${MEATS[m].name} ${n}개를 얻었다.`, kind: 'system' })
    flash(`${MEATS[m].name} ${n}개를 얻었어요.`)
    return true
  }
  const sellMeat = (id: MeatId, qty?: number) => {
    const have = extras.meat?.[id] ?? 0
    const n = Math.min(qty ?? have, have)
    if (!n) return
    const total = merch(n * MEATS[id].price)
    earn(total)
    setExtras((x) => ({ ...x, meat: { ...x.meat, [id]: (x.meat?.[id] ?? 0) - n } }))
    addLog({ day, who: '장터', text: `${MEATS[id].name} ${n}개를 팔아 ${total}G를 벌었다.`, kind: 'system' })
    flash(`+${total}G`)
  }
  /** 여물통: 오늘 아직 안 먹은 동물 모두에게 건초를 하나씩 준다. */
  const feed = () => {
    const { pens, hay } = extras.ranch
    const hungry = pens.flatMap((p, i) => (p && !p.fed ? [i] : []))
    if (!hungry.length) return flash(pens.some(Boolean) ? '모두 배불러요. 내일 또 주세요.' : '우리에 동물이 없어요.')
    if (hay < hungry.length) return flash(`건초가 모자라요. (${hungry.length}개 필요, 보유 ${hay}개) 광장 상점에서 사거나 밀로 만들 수 있어요.`)
    setRanch({ hay: hay - hungry.length, pens: pens.map((p) => p && { ...p, fed: true }) })
    for (const i of hungry) float(PEN_FLOAT + i, '냠냠')
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
  }
  /** 동물을 누르면: 산물이 있으면 거두고, 아니면 쓰다듬는다 (하루 한 번 애정 +1). */
  const tapPen = (slot: number) => {
    const { pens } = extras.ranch
    const p = pens[slot]
    if (!p) return
    const a = ANIMALS[p.animal]
    if (p.ready) {
      const collectCost = tool2('pail').cost
      if (stamina < collectCost) return tired()
      setStamina((v) => v - collectCost)
      setRanch({ pens: pens.map((x, i) => (i === slot ? { ...p, ready: false } : x)) })
      const good = a.good
      const roll = () => rollGrade(good, harvests, extras.grown[good] ?? 0, undefined, loveBoost(p) * (weather === 'rainbow' ? RAINBOW_BOOST : 1), level)
      gather(good, [...Array.from({ length: goodCount(p) }, roll), ...(extra('pail') ? [0 as Grade] : [])], PEN_FLOAT + slot, GOODS[good].name)
      return
    }
    if (!p.petted) {
      sfx('pet')
      setRanch({ pens: pens.map((x, i) => (i === slot ? { ...p, petted: true, love: Math.min(LOVE_MAX, p.love + 1) } : x)) })
      float(PEN_FLOAT + slot, p.love + 1 >= LOVE_MAX ? '최고예요!' : '', undefined, false, false, { hearts: p.love + 1 >= LOVE_MAX ? 5 : 3 })
      haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
      return later(() => haptic(() => Haptics.selectionAsync()), 140)
    }
    if (!isGrown(p)) return flash(`${penName(p)}${p.fed ? '' : '가 배고파 보여요.'} ${growLeft(p)}일 뒤에 다 자라요.`)
    flash(p.fed ? `${penName(p)}가 배불러요. 내일 아침 산물을 내놓아요.` : `${penName(p)}가 배고파 보여요. 건초를 주세요.`)
  }
  /** 건초 도구로 동물 하나에게 건초를 준다. */
  const feedOne = (slot: number) => {
    const { pens, hay } = extras.ranch
    const p = pens[slot]
    if (!p) return
    if (p.fed) return flash(`${penName(p)}는 오늘 이미 먹었어요.`)
    if (hay < 1) return flash('건초가 없어요. 광장 상점에서 사거나 밀로 만들 수 있어요.')
    setRanch({ hay: hay - 1, pens: pens.map((x, i) => (i === slot ? { ...p, fed: true } : x)) })
    float(PEN_FLOAT + slot, '냠냠')
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
  }
  /** 이름 짓기 (빈 이름이면 원래대로). */
  const namePen = (slot: number, name: string) => {
    const p = extras.ranch.pens[slot]
    if (!p) return
    const n = name.trim().slice(0, NAME_MAX)
    setRanch({ pens: extras.ranch.pens.map((x, i) => (i === slot ? { ...p, name: n || undefined } : x)) })
    if (n) float(PEN_FLOAT + slot, `${n}!`)
  }

  /* ---------- 광장: 소원 분수 ---------- */

  /** 대박 · 초대박 때 분수에서 금화 · 보석이 샘솟는 연출 (id 가 바뀔 때마다 한 번). */
  const [wishBurst, setWishBurst] = useState<{ kind: 'gold' | 'diamond'; n: number; id: number } | null>(null)
  /** 고급 작물 · 기력 · 내일 희귀 등급이 나왔을 때 분수를 감싸는 빛 무리 (결과마다 다른 색). */
  const [wishAura, setWishAura] = useState<{ kind: 'rare' | 'stamina' | 'bless'; id: number } | null>(null)
  const glow = (kind: 'rare' | 'stamina' | 'bless') => setWishAura((a) => ({ kind, id: (a?.id ?? 0) + 1 }))
  // 소원은 하루 몇 번이든 빌 수 있다. 던진 동전은 분수 바닥에 쌓여 횟수마다 단계가 오른다.
  /** 오늘 던진 동전 수. 쌓인 동전과 소원 값은 하루가 지나면 처음부터. */
  const wishToday = extras.wishDay === day ? extras.wishToday : 0
  const coins = coinStage(wishToday)
  const wish = () => {
    // 여름 불꽃놀이 날은 첫 동전이 공짜.
    const cost = (festivalOn(day) === 'fireworks' && wishToday === 0) ? 0 : wishCost(wishToday)
    if (cost && !pay({ gold: cost })) return
    const count = wishToday + 1
    setExtras((x) => ({ ...x, wishDay: day, wishToday: (x.wishDay === day ? x.wishToday : 0) + 1, wishCount: x.wishCount + 1 }))
    if (coinStage(count) > coinStage(count - 1)) {
      const stage = coinStage(count)
      addLog({ day, who: '소원 분수', text: `오늘 동전 ${count}개째. 분수 바닥에 동전이 ${stage === 3 ? '수북이 쌓였다' : stage === 2 ? '더미를 이뤘다' : '반짝이기 시작했다'}.`, kind: 'system' })
      setTimeout(() => flash(stage === 3 ? `분수 바닥이 동전으로 수북해요! (오늘 ${count}번째 소원)` : stage === 2 ? `분수 바닥에 동전 더미가 생겼어요! (오늘 ${count}번째 소원)` : `분수 바닥에 동전이 반짝여요! (오늘 ${count}번째 소원)`, { color: '#c98a1e' }), 1400)
    }
    // 불꽃놀이 날은 두 번 굴려 더 좋은 쪽 (대박이 잘 나온다).
    const w = festivalOn(day) === 'fireworks' ? [rollWish(), rollWish()].sort((a, b) => wishRank(b) - wishRank(a))[0] : rollWish()
    // 연달아 빌어 같은 결과가 나오면 작물 알림처럼 하나로 모아 보여 준다 (×횟수, 합계).
    sfx(w.kind === 'gold' && w.jackpot ? 'jackpot' : w.kind === 'diamond' ? 'gem' : 'splash')
    if (w.kind === 'none') return flash(`퐁당! 소원이 이루어지길… (-${cost}G)`, { color: '#3a8ac8', key: 'wish:none', add: cost, merge: (n, sum) => `퐁당! 퐁당! ×${n} 소원이 이루어지길… (-${sum}G)` })
    if (w.kind === 'gold') {
      earn(w.n)
      flash(w.jackpot ? `대박! 분수에서 금화가 쏟아져요! +${w.n}G` : `분수가 반짝! 동전이 되돌아왔어요. +${w.n}G`, {
        color: '#c98a1e',
        key: `wish:gold${w.n}`,
        add: w.n,
        merge: (n, sum) => (w.jackpot ? `대박! 금화가 쏟아져요! ×${n} +${sum}G` : `분수가 반짝! 동전이 되돌아왔어요 ×${n}. +${sum}G`),
      })
      if (w.jackpot) {
        haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
        setWishBurst((b) => ({ kind: 'gold', n: w.n, id: (b?.id ?? 0) + 1 }))
      }
    } else if (w.kind === 'bless') {
      setExtras((x) => ({ ...x, wishBlessDay: day + 1 }))
      glow('bless')
      haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
      flash('분수에 무지갯빛이 어려요! 내일 심는 작물은 희귀 · 전설 · 신화 중 하나로 자라요.', { color: '#7a4fd8', key: 'wish:bless' })
    } else if (w.kind === 'rare') {
      glow('rare')
      setExtras((x) => ({ ...x, wishRareDay: day, wishRareLeft: (x.wishRareDay === day ? x.wishRareLeft : 0) + 1 }))
      flash('분수가 은은하게 빛나요! 오늘 심는 작물 하나는 고급이 한 번 더 나와요.', { color: '#3f9a5a', key: 'wish:rare', merge: (n) => `분수가 은은하게 빛나요! ×${n} 오늘 심는 작물 ${n}칸은 고급이 한 번 더 나와요.` })
    } else if (w.kind === 'stamina') {
      // 소원 기력만은 최대치(100)를 넘어 쌓인다 (하루가 지나면 넘친 만큼은 사라진다).
      setStamina((v) => v + w.n)
      glow('stamina')
      flash(`물보라에 기운이 나요! 기력 +${w.n}`, { color: '#5d9a3a', key: 'wish:stamina', add: w.n, merge: (n, sum) => `물보라에 기운이 나요! ×${n} 기력 +${sum}` })
    } else {
      setDiamonds((d) => d + w.n)
      flash(w.jackpot ? `초대박! 분수 바닥이 다이아로 가득해요! +${w.n}` : `분수 바닥에서 다이아를 찾았어요! +${w.n}`, {
        icon: 'diamond',
        color: '#4aa8e0',
        key: `wish:dia${w.n}`,
        add: w.n,
        merge: (n, sum) => (w.jackpot ? `초대박! 다이아가 가득해요! ×${n} +${sum}` : `분수 바닥에서 다이아를 찾았어요 ×${n}. +${sum}`),
      })
      if (w.jackpot) {
        haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
        setWishBurst((b) => ({ kind: 'diamond', n: w.n, id: (b?.id ?? 0) + 1 }))
      }
    }
    addLog({ day, who: '소원 분수', text: w.kind === 'gold' ? (w.jackpot ? `금화가 쏟아졌다! +${w.n}G` : `동전이 되돌아왔다. +${w.n}G`) : w.kind === 'stamina' ? `기력이 ${w.n} 올랐다.` : w.kind === 'rare' ? '오늘 심는 작물 하나는 고급이 한 번 더 나온다.' : w.kind === 'bless' ? '내일 심는 작물은 희귀 · 전설 · 신화 중 하나로 자란다.' : `다이아몬드를 ${w.n}개 찾았다!`, kind: w.kind === 'diamond' || w.kind === 'bless' || (w.kind === 'gold' && w.jackpot) ? 'rare' : 'system' })
  }

  const claimBook = (crop: ProduceId) => {
    const claimed = extras.bookRewards[crop] ?? 0
    const stage = claimable(crop, found, claimed)
    if (!stage) return
    const { gold: g = 0, diamonds: d = 0, title } = stage
    setExtras((x) => ({ ...x, bookRewards: { ...x.bookRewards, [crop]: claimed + 1 } }))
    if (g) earn(g)
    if (d) setDiamonds((v) => v + d)
    addLog({ day, who: '도감', text: `${PRODUCE[crop].name} 도감 보상: ${stage.reward}${title ? ` 「${cropTitle(crop)}」` : ''}`, kind: 'rare' })
    flash(title ? `칭호 획득! 「${cropTitle(crop)}」` : `도감 보상 ${stage.reward}!`, { icon: crop, color: '#b87a1c' })
    show('reward', undefined, title ? '#ffd23a' : '#b87a1c')
    sfx('reward')
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium))
    later(() => haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)), 160)
  }

  /** 세이브 초기화: 저장된 내용을 지우고 지금 이 화면도 새 게임 상태로 되돌린다. */
  const resetGame = () => {
    clearSave()
    setPlots(initialPlots())
    setXp(0)
    setOpened(startOpened())
    setExpandAsk(null)
    setFertilizerUnlocked(false)
    setUnlocked(START_CROPS)
    setUnlockStage(0)
    setToolRaw('hoe')
    setDay(1)
    setStamina(staminaMax)
    setGold(0)
    setFame(0)
    setRain(false)
    setInventory(emptyInventory())
    setFound(emptyFound())
    setHarvests(0)
    setLog(START_LOG)
    setFloats([])
    setShows([])
    setDiscovery(null)
    setRecent([])
    toasts.clear()
    setDiamonds(0)
    setManaMushrooms(0)
    setDragSlots(0)
    setExtras(emptyExtras())
    setNpcs(startNpcs())
    setOrders([])
    setUnseen(NO_UNSEEN)
  }

  /** 개발용: 오늘 날씨를 바로 바꾼다 (폭풍 · 그냥 비는 비가 오고, 나머지는 갠다). */
  /** 개발용: 다음 작위까지 신임을 채워 수여식을 본다. */
  const devRankUp = () => {
    if (!__DEV__) return
    const r = rankOf(extras.castle.favor)
    const nxt = RANKS[r + 1]
    if (!nxt) return flash('이미 공작이에요.')
    const gifts = [...(r + 1 === RANK_CAPE ? (['noble'] as const) : []), ...(r + 1 === RANK_DUKE ? (['royal'] as const) : [])]
    setExtras((x) => ({ ...x, castle: { ...x.castle, favor: nxt.favor }, skins: [...x.skins, ...gifts.filter((k) => !x.skins.includes(k))] }))
    setDiamonds((d) => d + nxt.diamonds)
    setCeremony(r + 1)
  }
  /** 개발용: 그 등급 작물을 바로 하나 찾은 것처럼 (발견 연출 · 한 개 더 광고까지). */
  /** 개발용: 도감을 다 채운다 (모든 작물 · 과일 · 물고기 · 산물의 모든 등급, 히든 품종, 마나 송이, 일반 등급도 한 번씩 거둔 셈). */
  const devFillBook = () => {
    const all = Object.keys(PRODUCE) as ProduceId[]
    setFound((f) => {
      const next = { ...f }
      for (const c of all) for (const id of [...bookRow(c), ...HIDDEN_TIERS.map((t) => gradeId(c, t.grade))] as RareId[]) next[id] = Math.max(1, next[id] ?? 0)
      next.mana_mushroom = Math.max(1, next.mana_mushroom ?? 0)
      return next
    })
    setExtras((x) => ({ ...x, grown: { ...Object.fromEntries(all.map((c) => [c, Math.max(1, x.grown[c] ?? 0)])) } }))
    flash('도감을 다 채웠어요!')
  }
  /** 개발용: 오늘 낚시 대회를 연다 (내일 아침 상을 준다). */
  /** 황금 새를 잡았다: 골드 (가끔 다이아). 하루 3마리까지. */
  const goldBirds = useRef({ day: -1, n: 0 })
  const catchGoldBird = () => {
    if (goldBirds.current.day !== day) goldBirds.current = { day, n: 0 }
    if (goldBirds.current.n >= 3) {
      flash('황금 새가 휙 날아가 버렸어요. (하루 3마리까지)')
      return false
    }
    goldBirds.current.n++
    sfx('jackpot')
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))
    later(() => haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)), 150)
    if (Math.random() < 0.15) {
      setDiamonds((d) => d + 1)
      flash('황금 새가 다이아몬드를 떨어뜨렸어요!', { icon: 'diamond', color: '#4aa8e0' })
    } else {
      const gold = 20 + level * 2
      earn(gold)
      flash(`황금 새가 금화를 떨어뜨렸어요! +${gold}G`, { color: '#c8901a' })
    }
    return true
  }

  /** 개발용: 일반 순무 100개를 창고에 (합성 시험). */
  const devTurnips = () => {
    if (!__DEV__) return
    setInventory((inv) => ({ ...inv, turnip: { ...inv.turnip, 0: inv.turnip[0] + 100 } }))
    flash('순무 100개를 창고에 넣었어요.')
  }
  const devTourney = () => {
    const t = makeTourney(day, season)
    setFishery({ tourney: t })
    flash(`낚시 대회를 열었어요! 대상: ${FISH[t.fish].name}`, { color: '#2c6a94' })
  }
  const devDiscover = (grade: Exclude<Grade, 0>) => {
    if (!__DEV__) return
    const crop: ProduceId = grade >= 8 && grade <= 10 ? 'potato' : grade >= 13 && grade <= 16 ? 'apple' : pick(unlocked)
    setInventory((inv) => ({ ...inv, [crop]: { ...inv[crop], [grade]: (inv[crop][grade] ?? 0) + 1 } }))
    discover(gradeId(crop, grade), 0)
    askBonus(crop, grade)
  }
  /** 개발용: 몬스터를 지금 섬에 불러낸다 (길들이기 전인 것만). */
  const devMonsters = () => {
    if (!__DEV__) return
    setExtras((x) => ({ ...x, monsters: Object.fromEntries(MONSTER_IDS.map((m) => [m, { ...x.monsters[m], wild: !x.monsters[m].tamed && level >= MONSTER_LEVEL[m] }])) as typeof x.monsters }))
  }
  /** 개발자: 몬스터 하나를 바로 길들인다 (오늘부터 일한다). */
  /** 농장 테마 바꾸기 (지금은 개발자 메뉴에서만). */
  const setTheme = (t: ThemeId) => {
    if (!THEMES[t].ready) return flash(`${THEMES[t].name} 테마는 아직 준비 중이에요.`)
    setExtras((x) => ({ ...x, theme: t }))
    flash(`농장 테마: ${THEMES[t].name}`)
  }
  /** 상점: 테마를 다이아몬드로 사고 바로 입힌다. */
  const buyTheme = (t: ThemeId) => {
    if (!THEMES[t].ready || extras.themes.includes(t) || !pay(THEME_PRICE)) return
    sfx('jackpot')
    const outfits = SKINS.filter((k) => k.theme === t).map((k) => k.id)
    setExtras((x) => ({ ...x, themes: [...x.themes, t], theme: t, skins: [...x.skins, ...outfits.filter((o) => !x.skins.includes(o))] }))
    addLog({ day, who: '상점', text: `테마를 샀다: ${THEMES[t].name} (옷 ${outfits.length}벌과 함께)`, kind: 'system' })
    flash(`${THEMES[t].name} 테마로 섬이 바뀌었어요! 테마 옷 ${outfits.length}벌도 생겼어요.`, { color: '#8a5ac0' })
  }
  /** 상점: 산 테마로 갈아입힌다. */
  const wearTheme = (t: ThemeId) => {
    if (!extras.themes.includes(t) && t !== 'west') return
    setExtras((x) => ({ ...x, theme: t }))
    flash(`${THEMES[t].name} 테마로 바꿨어요.`)
  }
  const devTame = (m: MonsterId) => {
    if (!__DEV__) return
    setExtras((x) => ({ ...x, monsters: { ...x.monsters, [m]: { ...x.monsters[m], hearts: TAME_HEARTS, tamed: true, wild: false, fed: day } } }))
    flash(`${MONSTERS[m].name}을(를) 길들였어요.`)
  }
  const setDevWeather = (k: Special | 'rain' | null) => {
    if (!__DEV__) return
    setExtras((x) => ({ ...x, weather: k === 'rain' ? null : k }))
    setRain(k === 'storm' || k === 'rain')
  }

  /** 개발용: 출시 빌드(__DEV__ = false)에서는 아무 일도 하지 않는다. */
  const addDevGold = () => {
    if (__DEV__) earn(DEV_GOLD)
  }
  /** 개발용: 레벨을 바로 올린다. 넘어가는 레벨의 보상(넓은 밭, 드래그 농사, 작물 해금)은 그대로 받는다. */
  const setDevLevel = () => {
    if (!__DEV__ || level >= DEV_LEVEL) return
    gainXp(xpForLevel(DEV_LEVEL) - xp)
    flash(`Lv.${DEV_LEVEL}이 되었어요!`)
  }

  const sell = () => {
    daily.current.sold++
    let total = 0
    let count = 0
    for (const k of Object.keys(inventory) as ProduceId[]) {
      for (const gr of SELL_GRADES) {
        total += inventory[k][gr] * sellPrice(k, gr)
        count += inventory[k][gr]
      }
    }
    if (!count) return flash('팔 작물이 없습니다.')
    total = merch(total)
    earn(total)
    // 희귀 이상은 남겨 두고 (줄마다 따로 판다) 일반 · 고급 · 최상급만 비운다.
    setInventory((inv) => {
      const next = { ...inv }
      for (const k of Object.keys(next) as ProduceId[]) next[k] = { ...next[k], 0: 0, 1: 0, 2: 0 }
      return next
    })
    addLog({ day, who: '장터', text: `작물 ${count}개를 팔아 ${total}G를 벌었다.`, kind: 'system' })
  }

  /**
   * 창고 카드 하나를 판다: 작물·등급 또는 마나 송이. qty 를 주면 그만큼, 없으면 전부.
   * 장터 소리 없이 조용히 팔고 로그만 남긴다 (연달아 눌러도 알림이 쌓이지 않게).
   */
  /** 연금술 공방 열기 (WORKSHOP_PRICE). */
  const openWorkshop = () => {
    if (extras.workshop) return true
    if (!pay({ gold: WORKSHOP_PRICE })) return false
    setExtras((x) => ({ ...x, workshop: true }))
    addLog({ day, who: '농사 일지', text: `연금술 공방 문을 열었다! (-${WORKSHOP_PRICE}G)`, kind: 'system' })
    sfx('reward')
    return true
  }
  /** 연금술 공방 합성: 같은 등급 n 개 (3 또는 5) 를 솥에 넣고 결과를 정한다. 성공하면 한 등급 위 1 · 2 개, 실패하면 같은 등급 1 · 2 개만 남는다.
   * 창고에는 바로 반영하고, 연출 (룰렛) 은 공방 창이 맡는다. 연출이 끝나면 brewDone. */
  const brew = (crop: ProduceId, grade: Grade, n: 3 | 5): Brew | null => {
    const next = mergeNext(crop, grade)
    const chance = MERGE_CHANCE[grade]
    if (next === null || chance === undefined || inventory[crop][grade] < n) return null
    const out = n === 5 ? 2 : 1
    const ok = Math.random() < chance
    setInventory((inv) => {
      const row = { ...inv[crop], [grade]: inv[crop][grade] - n + (ok ? 0 : out) }
      if (ok) row[next] = (row[next] ?? 0) + out
      return { ...inv, [crop]: row }
    })
    addLog({ day, who: '연금술 공방', text: ok ? `${produceName(crop, grade)} ${n}개로 ${produceName(crop, next)} ${out}개를 만들었다!` : `${produceName(crop, grade)} 합성 실패. ${out}개만 남았다.`, kind: ok && spotLevel(next) >= 1 ? 'rare' : 'system' })
    return { crop, grade, next, n, out, ok }
  }
  /** 공방 룰렛이 멈춘 뒤: 성공이면 발견 연출 (희귀 이상은 화면 가득). */
  /** 공방 실패 뒤 광고 보고 다시 시도: 실패한 그 판을 없던 일로 하고 같은 재료로 한 번 더 굴린다. */
  const rebrew = (b: Brew): Brew => {
    const chance = MERGE_CHANCE[b.grade] ?? 0
    const ok = Math.random() < chance
    // 실패한 판 뒤에는 같은 등급이 out 개 남아 있다. 성공이면 그 out 개가 한 등급 위로 바뀐다.
    if (ok)
      setInventory((inv) => {
        const row = { ...inv[b.crop], [b.grade]: inv[b.crop][b.grade] - b.out }
        row[b.next] = (row[b.next] ?? 0) + b.out
        return { ...inv, [b.crop]: row }
      })
    addLog({ day, who: '연금술 공방', text: ok ? `${produceName(b.crop, b.grade)} ${b.n}개로 ${produceName(b.crop, b.next)} ${b.out}개를 만들었다!` : `${produceName(b.crop, b.grade)} 합성 실패. ${b.out}개만 남았다.`, kind: ok && spotLevel(b.next) >= 1 ? 'rare' : 'system' })
    return { ...b, ok }
  }
  const brewDone = (b: Brew) => {
    if (!b.ok) return
    const id = gradeId(b.crop, b.next)
    // 성공할 때마다 픽셀 '발견!!' 연출이 바로 크게 터진다 (두 개면 꽂힌 뒤 둘로 갈라진다).
    discover(id, -1, 0, true, b.out)
  }
  /** 등급 달걀 팔기 (흰 달걀은 sellItem('egg')). */
  const sellEgg = (e: EggId, qty?: number) => {
    if (e === 'white') return sellItem('egg', undefined, qty)
    const have = extras.eggBag?.[e] ?? 0
    const n = Math.min(qty ?? have, have)
    if (!n) return
    const total = merch(n * EGGS[e].price)
    earn(total)
    setExtras((x) => ({ ...x, eggBag: { ...x.eggBag, [e]: (x.eggBag?.[e] ?? 0) - n } }))
    addLog({ day, who: '장터', text: `${EGGS[e].name} ${n}개를 팔아 ${total}G를 벌었다.`, kind: 'system' })
    flash(`+${total}G`)
  }
  const sellItem = (crop: ProduceId | 'mana_mushroom' | 'egg', grade?: Grade, qty?: number) => {
    if (crop === 'egg') {
      const n = Math.min(qty ?? extras.eggs, extras.eggs)
      if (!n) return
      earn(merch(n * EGG_PRICE))
      setExtras((x) => ({ ...x, eggs: x.eggs - n }))
      addLog({ day, who: '장터', text: `달걀 ${n}개를 팔아 ${merch(n * EGG_PRICE)}G를 벌었다.`, kind: 'system' })
      return flash(`+${merch(n * EGG_PRICE)}G`)
    }
    if (crop === 'mana_mushroom') {
      const n = Math.min(qty ?? manaMushrooms, manaMushrooms)
      if (!n) return
      const total = merch(n * MANA_PRICE)
      earn(total)
      setManaMushrooms((m) => m - n)
      addLog({ day, who: '장터', text: `마나 송이 ${n}개를 팔아 ${total}G를 벌었다.`, kind: 'system' })
      return flash(`+${total}G`)
    }
    if (grade === undefined) return
    const have = inventory[crop][grade]
    const n = Math.min(qty ?? have, have)
    if (!n) return
    const total = merch(n * sellPrice(crop, grade))
    earn(total)
    setInventory((inv) => ({ ...inv, [crop]: { ...inv[crop], [grade]: inv[crop][grade] - n } }))
    addLog({ day, who: '장터', text: `${produceName(crop, grade)} ${n}개를 팔아 ${total}G를 벌었다.`, kind: 'system' })
    flash(`+${total}G`)
  }

  /* ---------- 광장 친구 · 왕국 이야기 ---------- */

  /** 광장 사람에게 하루 한 번 선물. 돌려주는 값: 얻은 마음 점수 (못 주면 0). */
  const giveGift = (folk: PersonId, gift: Gift) => {
    const f = extras.friends[folk] ?? newFriend()
    if (f.giftDay === day) {
      flash('오늘은 벌써 선물했어요. 내일 또 와요!')
      return 0
    }
    const snow = festivalOn(day) === 'snow'
    const pts = giftPoints(folk, gift) * (snow ? SNOW_GIFT_MUL : 1)
    if (!pts || needHave({ ...gift, n: 1 }) < 1) return 0
    give({ ...gift, n: 1 })
    if (snow) {
      const gifted = [...new Set([...(fest.gifted ?? []), folk])]
      setExtras((x) => ({ ...x, festival: { ...fest, gifted } }))
      if (gifted.length === SNOW_TROPHY_GIFTS) award({ festival: 'snow', year: yearOf(day), place: 1 })
    }
    const before = heartsOf(f)
    const next = { ...f, points: f.points + pts, giftDay: day }
    setExtras((x) => ({ ...x, friends: { ...x.friends, [folk]: next } }))
    if (heartsOf(next) > before) addLog({ day, who: personName(folk), text: `사이가 더 가까워졌다. (♥ ${heartsOf(next)})`, kind: 'system' })
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
    return pts
  }
  /** 친해져서 꺼낸 속 얘기 하나를 셌다 (다음엔 그다음 대사). */
  /** 마음 점수 더하기 (♥가 오르면 일지에). */
  const addPoints = (id: PersonId, n: number) => {
    const f = extras.friends[id] ?? newFriend()
    const next = { ...f, points: f.points + n }
    setExtras((x) => ({ ...x, friends: { ...x.friends, [id]: { ...(x.friends[id] ?? newFriend()), points: (x.friends[id]?.points ?? 0) + n } } }))
    if (heartsOf(next) > heartsOf(f)) addLog({ day, who: personName(id), text: `사이가 더 가까워졌다. (♥ ${heartsOf(next)})`, kind: 'system' })
  }
  /** 받은 물건을 창고에 넣는다 (작물 · 광석 · 가공품). */
  const receive = (x: Need) => {
    if (x.kind === 'produce') setInventory((inv) => ({ ...inv, [x.id]: { ...inv[x.id], [x.grade]: inv[x.id][x.grade] + x.n } }))
    else if (x.kind === 'ore') setExtras((e) => ({ ...e, mine: { ...e.mine, ores: { ...e.mine.ores, [x.id]: e.mine.ores[x.id] + x.n } } }))
    else if (x.kind === 'art') setExtras((e) => ({ ...e, mill: { ...e.mill, goods: { ...e.mill.goods, [x.id]: e.mill.goods[x.id] + x.n } } }))
  }
  const dropMail = (id: number) => setExtras((x) => ({ ...x, mail: x.mail.filter((m) => m.id !== id) }))
  /** 편지를 읽었다: 안부 편지는 처음 읽을 때 마음 +1. */
  const readMail = (id: number) => {
    daily.current.mailRead++
    const m = extras.mail.find((x) => x.id === id)
    if (!m || m.read) return
    setExtras((x) => ({ ...x, mail: x.mail.map((y) => (y.id === id ? { ...y, read: true } : y)) }))
    if (m.kind === 'hello') addPoints(m.from, HELLO_POINTS)
  }
  /** 선물 편지: 동봉한 것을 받는다. */
  const takeMailGift = (id: number) => {
    const m = extras.mail.find((x) => x.id === id)
    if (!m?.gift) return
    receive(m.gift)
    dropMail(id)
    addLog({ day, who: personName(m.from), text: `편지에 동봉한 ${itemName(m.gift)} ${m.gift.n}개를 받았다.`, kind: 'system' })
    flash(`${itemName(m.gift)} ${m.gift.n}개를 받았어요!`)
  }
  /** 부탁 편지: 바라는 것을 보내고 사례를 받는다. */
  const answerMail = (id: number) => {
    const m = extras.mail.find((x) => x.id === id)
    if (!m?.need) return false
    if (needHave(m.need) < m.need.n) {
      flash('보낼 물건이 모자라요.')
      return false
    }
    give(m.need)
    dropMail(id)
    earn(m.gold ?? 0)
    addPoints(m.from, ASK_POINTS)
    addLog({ day, who: personName(m.from), text: `부탁한 ${itemName(m.need)}을(를) 보내 주었다. +${m.gold}G`, kind: 'system' })
    flash(`${personName(m.from)}에게 보냈어요! +${m.gold}G`)
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
    return true
  }
  const tellLine = (id: PersonId) => {
    if (!daily.current.talked.includes(personName(id))) daily.current.talked.push(personName(id))
    tellSave(id)
  }
  const tellSave = (id: PersonId) => setExtras((x) => ({ ...x, friends: { ...x.friends, [id]: { ...(x.friends[id] ?? newFriend()), told: (x.friends[id]?.told ?? 0) + 1 } } }))
  const storyNow = extras.castle.open ? chapterNow(extras.story, rankOf(extras.castle.favor)) : null
  /* ---------- 하늘섬 이야기 ---------- */
  const { mainNow, talesOpen } = talesStatus({ level, plaza: PLAZA_LEVEL, opened: { orchard: extras.orchard.open, fishery: extras.fishery.open, ranch: extras.ranch.open, mine: extras.mine.open, mill: extras.mill.open, castle: extras.castle.open, village: extras.village.open, market: extras.market.open }, rare: Object.values(found).some((v) => v > 0), tales: extras.tales })
  const talesNews = mainNow !== null || talesOpen.some((t) => !extras.tales.done.includes(t.id) && t.needs.every((x) => needHave(x) >= x.n))
  const readMain = () => {
    if (mainNow === null) return
    const b = MAIN[mainNow]
    grant({ gold: b.gold, diamonds: b.diamonds })
    // 써진 날을 적어 둔다: 일기장이 이 날 자리에 그림이 든 한 장으로 끼워 보여 준다.
    setExtras((x) => ({ ...x, tales: { ...x.tales, main: x.tales.main + 1, days: [...(x.tales.days ?? []), day] } }))
    addLog({ day, who: '하늘섬 이야기', text: `「${b.title}」를 읽었다. +${b.gold}G · 다이아 ${b.diamonds}개`, kind: 'rare' })
    sfx('reward')
  }
  /** 섬 소동극: 부탁한 것을 준다. */
  const finishTale = (id: string) => {
    const t = taleOf(id)
    if (!t || extras.tales.done.includes(id)) return false
    if (!t.needs.every((x) => needHave(x) >= x.n)) {
      flash('줄 물건이 모자라요.')
      return false
    }
    for (const x of t.needs) give(x)
    grant({ gold: t.gold, diamonds: t.diamonds })
    setExtras((x) => ({ ...x, tales: { ...x.tales, done: [...x.tales.done, id] } }))
    addLog({ day, who: '하늘섬 이야기', text: `「${t.title}」 해결! +${t.gold}G · 다이아 ${t.diamonds}개`, kind: 'rare' })
    show('reward', undefined, '#ff9a4a', undefined, '해결!')
    sfx('reward')
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
    return true
  }

  /** 왕국 이야기: 지금 장의 부탁을 바친다. */
  const finishChapter = () => {
    if (storyNow === null || storyNow < 0) return false
    const ch = CHAPTERS[storyNow]
    if (!ch.needs.every((x) => needHave(x) >= x.n)) {
      flash('바칠 물건이 모자라요.')
      return false
    }
    for (const x of ch.needs) give(x)
    grant({ gold: ch.gold, diamonds: ch.diamonds })
    setExtras((x) => ({ ...x, story: x.story + 1 }))
    addLog({ day, who: '왕국 이야기', text: `「${ch.title}」을 마쳤다. +${ch.gold}G · 다이아 ${ch.diamonds}개`, kind: 'rare' })
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
    return true
  }


  /* ---------- 출석 ---------- */

  const attendable = canAttend(extras.attendance, today)
  /** 보상형 광고: 오늘 이 자리에서 더 볼 수 있는 횟수. */
  const adLeft = (place: AdPlace) =>
    (place === 'attend' && extras.attendance.last !== today) || (place === 'gift' && extras.giftDay >= day) || (place === 'harvest' && !bonusAsk) ||
    (place === 'grow' && !plots.some((p) => p.crop && p.growth < CROPS[p.crop].days)) ||
    (place === 'income' && (extras.lastIncome <= 0 || extras.incomeDay >= day)) ||
    (place === 'market' && (!extras.market.open || extras.market.lastSales <= 0 || extras.marketAdDay >= day)) ||
    (place === 'orchard' && !(extras.orchard.open && extras.orchard.trees.some((t) => t && (t.stump || !isRipe(t))))) ||
    (place === 'ranch' && !(extras.ranch.open && extras.ranch.pens.some((p) => p && !isGrown(p)))) ||
    (place === 'rod' && !extras.fishery.open) ||
    (place === 'rocks' && !(extras.mine.open && extras.mine.rocks.some((r) => !r))) ||
    (place === 'mill' && !(extras.mill.open && Object.values(extras.mill.slots).some((b) => b && b.left > 0))) ||
    (place === 'pal' && !(extras.village.open && (['cook', 'alchemist'] as const).some((w) => (extras.village[w].batch?.left ?? 0) > 0))) ||
    (place === 'decree' && !(extras.castle.open && extras.castle.decrees.some((d) => d))) ||
    (place === 'level' && !levelAsk) ||
    (place === 'fest' && !festAsk) ||
    (place === 'auction' && !auctionAsk) ||
    (place === 'weather' && !(rain || (extras.weather && extras.weather !== 'rainbow'))) ||
    (place === 'crow' && !extras.crowLost)
      ? 0
      : adsLeft(extras.ads, place, today)
  /** 광고를 끝까지 본 뒤 보상 (횟수를 센다). */
  const adReward = (place: AdPlace) => {
    const now = todayKey()
    setToday(now)
    if (adsLeft(extras.ads, place, now) <= 0) return
    const total = extras.adTotal + 1
    sfx('reward')
    setExtras((x) => ({ ...x, ads: countAd(x.ads, place, now), adTotal: x.adTotal + 1 }))
    // 광고 마일리지: 10편마다 장식 하나.
    if (total % AD_MILEAGE === 0) {
      const d = pick(DECOS)
      setExtras((x) => ({ ...x, decoStock: { ...x.decoStock, [d.id]: (x.decoStock[d.id] ?? 0) + 1 } }))
      later(() => flash(`광고 마일리지 ${total}편! 선물로 ${d.name} 장식을 받았어요.`, { color: '#8a5ac0' }), 1200)
    }
    if (place === 'stamina') {
      // 오늘부터 5일: 이미 효과 중이면 남은 날 뒤로 5일을 더 잇고, 오늘 기력은 처음 켤 때만 더한다.
      const on = (extras.boostUntil ?? 0) >= day
      const until = (on ? extras.boostUntil! : day - 1) + AD_BOOST_DAYS
      setExtras((x) => ({ ...x, boostUntil: until }))
      if (!on) setStamina((s) => s + AD_STAMINA)
      flash(on ? `기력 충전이 ${AD_BOOST_DAYS}일 늘었어요! (${until - day + 1}일 남음)` : `${AD_BOOST_DAYS}일 동안 기력이 ${AD_STAMINA} 더 차요!`, { color: '#4f8a2a' })
    } else if (place === 'gems') {
      setDiamonds((d) => d + AD_GEMS)
      flash(`다이아 ${AD_GEMS}개를 받았어요!`, { color: '#3a8ac8' })
    } else if (place === 'harvest' && bonusAsk) {
      const { crop, grade } = bonusAsk
      const id = gradeId(crop, grade)
      setInventory((inv) => ({ ...inv, [crop]: { ...inv[crop], [grade]: (inv[crop][grade] ?? 0) + 1 } }))
      setFound((f) => ({ ...f, [id]: f[id] + 1 }))
      setBonusAsk(null)
      flash(`${GRADES[grade].label} · ${RARES[id].name}을(를) 하나 더 받았어요!`, { grade, icon: id })
    } else if (place === 'grow') {
      setPlots((ps) => ps.map((p) => (p.crop && p.growth < CROPS[p.crop].days ? { ...p, growth: p.growth + 1 } : p)))
      flash('밭의 작물이 하루만큼 쑥 자랐어요!', { color: '#4f8a2a' })
    } else if (place === 'income' && extras.lastIncome > 0 && extras.incomeDay < day) {
      const n = extras.lastIncome
      setExtras((x) => ({ ...x, incomeDay: day }))
      earn(n)
      flash(`어제 번 만큼 한 번 더! +${n}G`, { color: '#c98a1e' })
    } else if (place === 'market' && extras.market.lastSales > 0 && extras.marketAdDay < day) {
      const n = extras.market.lastSales
      setExtras((x) => ({ ...x, marketAdDay: day, market: { ...x.market, cash: x.market.cash + n } }))
      flash(`시장 금고에 어제 매출만큼 더 쌓였어요! +${n}G`, { color: '#c98a1e' })
    } else if (place === 'orchard') {
      setOrchard({ trees: extras.orchard.trees.map((t) => (!t ? t : t.stump ? { fruit: t.fruit, age: 0 } : growTree(t))) })
      flash('과수원 나무가 하루만큼 자라고, 밑동엔 새 묘목이 섰어요!', { color: '#4f8a2a' })
    } else if (place === 'ranch') {
      setRanch({ pens: extras.ranch.pens.map((p) => (p && !isGrown(p) ? { ...p, age: (p.age ?? 0) + 1 } : p)) })
      flash('아기 동물들이 하루만큼 컸어요!', { color: '#4f8a2a' })
    } else if (place === 'rod') {
      setFishery({ rodFree: (extras.fishery.rodFree ?? 0) + 5 })
      flash('기력 없이 낚싯대를 5번 던질 수 있어요!', { color: '#2c6a94' })
    } else if (place === 'rocks') {
      setMine({ rocks: refillRocks(extras.mine.rocks) })
      flash('광산에 새 바위가 굴러 들어왔어요!', { color: '#8a6a48' })
    } else if (place === 'mill') {
      setExtras((x) => ({ ...x, mill: { ...x.mill, slots: Object.fromEntries(Object.entries(x.mill.slots).map(([m, b]) => [m, b && { ...b, left: Math.max(0, b.left - 1) }])) } }))
      flash('풍차섬 기계가 하루만큼 앞당겨 돌았어요!', { color: '#8a6a48' })
    } else if (place === 'pal') {
      for (const w of ['cook', 'alchemist'] as const) {
        const b = extras.village[w].batch
        if (b && b.left > 0) setPal(w, { batch: { ...b, left: 0 } })
      }
      flash('요리 · 포션이 다 됐어요! 마을에서 받아 가세요.', { color: '#8a5ac0' })
    } else if (place === 'decree') {
      const pools = decreePools()
      setCastle({ decrees: extras.castle.decrees.map((d) => (d ? (makeDecree(++uid.current, pools) ?? d) : d)) })
      flash('왕실 의뢰가 새로 바뀌었어요!', { color: '#c8463a' })
    } else if (place === 'level' && levelAsk) {
      const n = levelAsk * 50
      setLevelAsk(0)
      earn(n)
      flash(`레벨 업 선물! +${n}G`, { color: '#c98a1e' })
    } else if (place === 'fest' && festAsk) {
      const n = festAsk
      setFestAsk(0)
      earn(n)
      flash(`축제 상품을 한 번 더! +${n}G`, { color: '#c8463a' })
    } else if (place === 'auction' && auctionAsk) {
      const n = auctionAsk
      setAuctionAsk(0)
      earn(n)
      flash(`낙찰가에 웃돈이 붙었어요! +${n}G`, { color: '#c98a1e' })
    } else if (place === 'weather') {
      setRain(false)
      setExtras((x) => ({ ...x, weather: null }))
      flash('구름이 걷히고 하늘이 맑게 개었어요!', { color: '#3a8ac8' })
    } else if (place === 'crow' && extras.crowLost) {
      const crop = extras.crowLost
      setInventory((inv) => ({ ...inv, [crop]: { ...inv[crop], 0: inv[crop][0] + 2 } }))
      setExtras((x) => ({ ...x, crowLost: null }))
      flash(`까마귀 둥지에서 ${PRODUCE[crop].name} 2개를 되찾았어요!`, { icon: crop })
    } else if (place === 'gift' && extras.giftDay < day) {
      const g = rollGift(level)
      setExtras((x) => ({ ...x, giftDay: day }))
      if (g.kind === 'gold') setGold((v) => v + g.n)
      else if (g.kind === 'gems') setDiamonds((d) => d + g.n)
      else setStamina((s) => Math.min(staminaMax, s + g.n))
      flash(`선물 상자: ${g.kind === 'gold' ? `${g.n}G` : g.kind === 'gems' ? `다이아 ${g.n}개` : `기력 +${g.n}`}!`, { color: '#c8463a' })
    } else if (place === 'attend' && extras.attendance.last === now) {
      const r = ATTEND_REWARDS[extras.attendance.day - 1]
      grant(r)
      flash(`출석 보상을 한 번 더 받았어요! ${rewardText(r)}`, { color: '#8a5ac0' })
    }
    addLog({ day, who: '광고', text: `광고 보상: ${{ stamina: `${AD_BOOST_DAYS}일 동안 기력 +${AD_STAMINA}`, gems: `다이아 ${AD_GEMS}개`, attend: '출석 보상 한 번 더', harvest: '희귀 작물 한 개 더', gift: '아침 선물 상자', grow: '밭 하루치 키우기', income: '어제 번 골드 2배', market: '시장 매출 2배', orchard: '과수원 하루치', ranch: '아기 동물 하루치', rod: '기력 없이 낚싯대 5번', rocks: '바위 채우기', mill: '기계 앞당기기', pal: '요리 · 포션 완성', decree: '왕실 의뢰 바꾸기', level: '레벨 업 선물', fest: '축제 상품 한 번 더', auction: '낙찰가 웃돈', weather: '날씨 맑게', crow: '까마귀에게서 되찾기', brew: '공방 다시 시도' }[place]}`, kind: 'system' })
  }
  const attend = () => {
    const now = todayKey()
    setToday(now)
    if (!canAttend(extras.attendance, now)) return null
    const n = nextAttendDay(extras.attendance, now)
    const streak = nextStreak(extras.attendance, now)
    const r = ATTEND_REWARDS[n - 1]
    grant(r)
    // 21일 연속 출석할 때마다 출석으로만 받는 씨앗.
    const seed = streak % STREAK_SEED.every === 0
    setExtras((x) => ({
      ...x,
      attendance: { last: now, day: n, streak },
      seedBag: seed ? { ...x.seedBag, [STREAK_SEED.crop]: (x.seedBag?.[STREAK_SEED.crop] ?? 0) + STREAK_SEED.n } : x.seedBag,
    }))
    addLog({ day, who: '출석', text: `${n}일째 출석! ${rewardText(r)}`, kind: 'system' })
    if (seed) {
      addLog({ day, who: '출석', text: `${streak}일 연속 출석! ${CROPS[STREAK_SEED.crop].name} 씨앗 ${STREAK_SEED.n}개를 받았다.`, kind: 'rare' })
      flash(`${streak}일 연속 출석! ${CROPS[STREAK_SEED.crop].name} 씨앗 ${STREAK_SEED.n}개를 받았어요.`, { color: '#4f8a2a' })
    }
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
    return n
  }

  return {
    adLeft,
    adReward,
    tiredAsk,
    tiredPing,
    bonusAsk,
    dismissBonus: () => setBonusAsk(null),
    giftReady: extras.giftDay < day,
    levelAsk,
    festAsk,
    auctionAsk,
    dismissMoment: () => {
      setLevelAsk(0)
      setFestAsk(0)
      setAuctionAsk(0)
    },
    butcher,
    festival,
    fest,
    enterFlower,
    giveBasket,
    feedOne,
    namePen,
    sellMeat,
    readMail,
    takeMailGift,
    answerMail,
    dropMail,
    upgradeIsleTool,
    buyFertPlus,
    isleCost: (t: IsleToolId) => tool2(t).cost,
    plantCost,
    setProfile,
    toolPrice,
    treePrice,
    giveGift,
    tellLine,
    storyNow,
    mainNow,
    readMain,
    talesOpen,
    talesNews,
    finishTale,
    luckyCrop,
    todayEntry,
    finishChapter,
    today,
    refreshToday,
    attendable,
    attend,
    plots,
    tool,
    setTool,
    day,
    stamina,
    staminaMax,
    gold,
    fame,
    rain,
    inventory,
    found,
    harvests,
    log,
    floats,
    shows,
    dismissShow: (id: number) => {
      spotlightUntil.current = 0
      setShows((s) => s.filter((x) => x.id !== id))
    },
    discovery,
    setDiscovery,
    toast,
    tier,
    next,
    bookUnlocked,
    firstDiscovery,
    season,
    dayOfSeason,
    readyCount,
    xp,
    level,
    levelXp,
    levelXpNeed,
    unlocked,
    fertilizerUnlocked,
    diamonds,
    dragSlots,
    upgradeDrag,
    npcs,
    orders,
    unseen,
    markSeen,
    respondTrade,
    deliver,
    opened,
    expansion,
    expandAsk,
    setExpandAsk,
    field2Ask,
    setField2Ask,
    openField2,
    buyField2Plot,
    field2Price,
    field2Next: nextField2(opened),
    expand,
    pendingUnlock,
    nextUnlock,
    chooseUnlock,
    act,
    sleep,
    sleepHint,
    sell,
    sellItem,
    sellEgg,
    brew,
    openWorkshop,
    brewDone,
    rebrew,
    manaMushrooms,
    unlockStage,
    extras,
    setViewLock,
    tribute,
    canClaim,
    produce,
    buyDeco,
    placeDeco,
    takeDeco,
    buyChicken,
    buyDog,
    buyDogSpare,
    mergeDog,
    callDog,
    buySkin,
    wearSkin,
    claimBook,
    upgradeTool,
    auctionSell,
    auctionedToday,
    startAuction,
    openOrchard,
    plantTree,
    digTree,
    expandOrchard,
    pickTree,
    openFishery,
    castRod,
    rollShadow,
    buyBait,
    pickBait,
    landFish,
    openRanch,
    buyAnimal,
    buyHay,
    wheatToHay,
    feed,
    tapPen,
    catchGoldfish,
    chaseWolf,
    returnSheep,
    pruneTree,
    recent,
    flash,
    resetGame,
    addDevGold,
    setDevLevel,
    startDevEvent,
    catchButterfly,
    missButterfly,
    greetSnowman,
    sellToMerchant,
    coins,
    wishBurst,
    wishAura,
    wishPrice: festivalOn(day) === 'fireworks' && wishToday === 0 ? 0 : wishCost(wishToday),
    wish: () => wish(),
    weather,
    setDevWeather,
    devRankUp,
    devMonsters,
    devDiscover,
    devFillBook,
    devTourney,
    devTurnips,
    catchGoldBird,
    devTame,
    setTheme,
    buyTheme,
    wearTheme,
    openMine,
    hitRock,
    sellOre,
    openMill,
    buyMachine,
    canMake,
    stock,
    loadMachine,
    takeMachine,
    sellArtisan,
    openCastle,
    fulfill,
    needHave,
    itemName,
    doErrand,
    openVillage,
    itemHave,
    startResearch,
    readFinding,
    talkTo,
    canBatch,
    startBatch,
    takeBatch,
    sellMade,
    drinkPotion,
    palLevel,
    tameMonster,
    upgradeMonster,
    toggleMonster,
    readLetter,
    ceremony,
    endCeremony: () => setCeremony(null),
    openMarket,
    stockShelf,
    setShelfPrice,
    hireWorker,
    fireWorker,
    collectCash,
    serveRegular,
  }
}

export type FarmGame = ReturnType<typeof useFarmGame>
