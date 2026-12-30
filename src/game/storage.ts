import AsyncStorage from '@react-native-async-storage/async-storage'
import { NPCS, initialNpcs, type NpcId, type NpcState, type Order, type Unseen } from './npcs'
import type { Extras } from './shop'
import {
  PRODUCE,
  PRODUCE_IDS,
  PLOT_COUNT,
  TOTAL_PLOTS,
  START_PLOTS,
  UNLOCKS,
  emptyFound,
  emptyInventory,
  initialPlots,
  xpForLevel,
  type CropId,
  type Inventory,
  type LogEntry,
  type Plot,
  type RareId,
  type Tool,
} from './data'

const KEY = 'rare-harvest/save/v1'
// v2: 희귀도 5단계 — inventory가 작물별 숫자에서 작물별·등급별 개수로 바뀌고, 전설 작물이 도감에 추가됨.
// v3: 레벨(xp)과 작물 해금(unlocked, unlockStage).
// v4: 밭 개간. 처음엔 열린 칸 수(openPlots)였다가 칸 번호 목록(opened)으로 바뀜 — 로드 때 변환.
const VERSION = 4

export type SaveData = {
  plots: Plot[]
  tool: Tool
  day: number
  stamina: number
  gold: number
  fame: number
  /** 비 오는 날. 겨울에는 눈으로 보이지만 밭이 젖는 건 같다. */
  rain: boolean
  inventory: Inventory
  found: Record<RareId, number>
  harvests: number
  log: LogEntry[]
  xp: number
  unlocked: CropId[]
  unlockStage: number
  opened: number[]
  /** 예전 형식 (앞에서부터 열린 칸 수). 로드할 때 opened 로 바꾼다. */
  openPlots?: number
  /** 없으면 false (v4 이후 추가, 기본값으로 처리). */
  fertilizerUnlocked?: boolean
  /** 없으면 0. */
  diamonds?: number
  /** 아래는 없으면 기본값 (손님 전원 익명, 의뢰 없음, 새 소식 없음). */
  npcs?: Partial<Record<NpcId, NpcState>>
  orders?: Order[]
  unseen?: Unseen
  /** 드래그 농사 칸 수 (없으면 0 = 잠김). */
  dragSlots?: number
  /** 창고의 마나 송이 (없으면 도감 개수로 채움). */
  manaMushrooms?: number
  /** 상점 · 도감 보상 · 장식 · 동물 (없으면 빈 값). */
  extras?: Partial<Extras>
}

let loaded: SaveData | null = null
let loading: Promise<SaveData | null> | null = null
/**
 * 이 모듈 인스턴스에서 loadSave() 가 끝났는지. 개발 중 Fast Refresh 로 이 파일이 다시 실행되면
 * loaded 가 비어 새 게임 상태가 뜨는데, 그 상태로 자동 저장하면 기존 저장을 덮어쓴다. 그래서
 * 불러오기를 마친 뒤에만 쓴다 (앱을 다시 켜면 정상 저장).
 */
let hydrated = false

function isSave(v: unknown): v is SaveData {
  const s = v as SaveData
  return (
    !!s &&
    Array.isArray(s.plots) &&
    s.plots.length >= 15 &&
    typeof s.day === 'number' &&
    typeof s.stamina === 'number' &&
    typeof s.gold === 'number' &&
    typeof s.fame === 'number' &&
    typeof s.harvests === 'number' &&
    !!s.inventory &&
    !!s.found &&
    Array.isArray(s.log)
  )
}

/** v1 창고의 작물은 전부 일반 등급으로 옮긴다. */
function migrateV1(data: SaveData): SaveData {
  const old = data.inventory as unknown as Partial<Record<CropId, number>>
  const inventory = emptyInventory()
  for (const k of Object.keys(inventory) as CropId[]) inventory[k][0] = typeof old[k] === 'number' ? old[k] : 0
  return { ...data, inventory, found: { ...emptyFound(), ...data.found } }
}

/** v2 이전 저장은 감자·밀·순무를 이미 쓰던 상태라 중반 단계(Lv6, 순무 선택)까지 끝난 것으로 본다. */
function migrateV2(data: SaveData): SaveData {
  const done = 2
  return {
    ...data,
    xp: Math.max(xpForLevel(UNLOCKS[done - 1].level), data.harvests * 8),
    unlocked: ['potato', 'wheat', 'turnip'],
    unlockStage: done,
  }
}

/** v4 이전엔 15칸이 다 열려 있었다. 쓰고 있던 칸까지는 열린 채로 두고, 나머지는 잠근다. */
function migrateV3(data: SaveData): SaveData {
  const lastUsed = data.plots.reduce((m, p, i) => (p.tilled || p.crop ? i : m), -1)
  const extra = Math.max(0, lastUsed + 1 - START_PLOTS)
  return { ...data, openPlots: Math.min(PLOT_COUNT, START_PLOTS + Math.ceil(extra / 2) * 2) }
}

/** 손님 시스템 이전 소문은 실명(who)으로 저장돼 있다. 이 이름들을 손님으로 되돌린다. */
const OLD_WHO: Record<string, NpcId> = { '주점 주인': 'innkeeper', '마법사 셀린': 'mage', '힐러 미라': 'healer', '용사 아렌': 'hero' }

/**
 * 예전 소문 중 손님이 한 말을 찾아 npc/mood 를 붙인다 (신청 전엔 익명으로 보이게).
 * 무시 대사 목록에 있으면 무시, 아니면 관심으로 본다. 손님별 '그동안 보낸 소문'에도 넣는다.
 */
function adoptOldRumors(data: SaveData): SaveData {
  const npcs = { ...initialNpcs(), ...data.npcs } as Record<NpcId, NpcState>
  const log = data.log.map((e) => {
    const id = e.kind === 'rumor' && !e.npc ? OLD_WHO[e.who] : undefined
    if (!id) return e
    const mood = NPCS[id].lines.cold.includes(e.text) ? ('cold' as const) : ('warm' as const)
    const h = npcs[id].history
    if (!h.some((x) => x.day === e.day && x.text === e.text)) {
      npcs[id] = { ...npcs[id], history: [...h, { day: e.day, mood, text: e.text }].sort((a, b) => a.day - b.day) }
    }
    return { ...e, who: '', npc: id, mood }
  })
  return { ...data, log, npcs }
}

/** 알아볼 수 없는 저장은 지우지 않고 따로 옮겨 둔 뒤 새 게임을 시작한다. */
async function setAside(raw: string) {
  await AsyncStorage.setItem(`${KEY}/unreadable`, raw)
  return null
}

/** Reads the save once; the root layout awaits this before hiding the splash screen. */
export function loadSave(): Promise<SaveData | null> {
  loading ??= AsyncStorage.getItem(KEY)
    .then((raw) => {
      if (!raw) return null
      const parsed = JSON.parse(raw)
      if (!isSave(parsed?.data)) return setAside(raw)
      let data = parsed.data as SaveData
      if (parsed.version === 1) data = migrateV1(data)
      if (parsed.version <= 2) data = migrateV2(data)
      if (parsed.version <= 3) data = migrateV3(data)
      else if (parsed.version !== VERSION) return setAside(raw)
      // 작물·도감 항목이 늘어나도 예전 저장의 빠진 칸은 0으로 채운다.
      const inventory = emptyInventory()
      for (const k of PRODUCE_IDS) {
        const had = data.inventory[k]
        inventory[k] = { ...inventory[k], ...had }
        // 예전엔 희귀 · 전설이 창고에 안 들어갔다. 처음 한 번, 도감에 기록된 개수만큼 창고에 넣어 준다.
        if (had && had[3] === undefined) {
          inventory[k][3] = data.found[PRODUCE[k].rare] ?? 0
          inventory[k][4] = data.found[PRODUCE[k].legend] ?? 0
        }
      }
      if (data.manaMushrooms === undefined) data = { ...data, manaMushrooms: data.found.mana_mushroom ?? 0 }
      data = adoptOldRumors(data)
      const opened = (data.opened ?? Array.from({ length: data.openPlots ?? START_PLOTS }, (_, i) => i)).filter((i) => i < TOTAL_PLOTS)
      // 밭 칸 수가 달라졌으면 맞춘다. 늘어난 칸은 잠겨 있어 개간해야 쓴다.
      const plots = [...data.plots, ...initialPlots().slice(data.plots.length)].slice(0, TOTAL_PLOTS)
      return (loaded = { ...data, plots, inventory, found: { ...emptyFound(), ...data.found }, opened })
    })
    .then((v) => {
      hydrated = true
      return v
    })
    // 읽다가 실패하면 hydrated 를 켜지 않는다. 새 게임으로 열리더라도 남아 있는 저장을 덮어쓰지 않는다.
    .catch(() => null)
  return loading
}

/** 이 모듈 인스턴스에서 불러오기가 끝났는지. */
export function isHydrated() {
  return hydrated
}

/** Synchronous access to whatever loadSave() resolved with (null = new game). */
export function bootSave(): SaveData | null {
  return loaded
}

export function writeSave(data: SaveData) {
  if (!hydrated) return Promise.resolve()
  // 개발 중 Fast Refresh 로 화면이 다시 뜰 때 앱을 켠 시점으로 되돌아가지 않게, 최신 저장을 들고 있는다.
  loaded = data
  return AsyncStorage.setItem(KEY, JSON.stringify({ version: VERSION, data })).catch(() => {})
}

/** 저장된 내용을 완전히 지운다 (세이브 초기화). 메모리 상의 게임 상태는 호출한 쪽에서 새로 시작해야 한다. */
export function clearSave() {
  loaded = null
  return AsyncStorage.removeItem(KEY).catch(() => {})
}
