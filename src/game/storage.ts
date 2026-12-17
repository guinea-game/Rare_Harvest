import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  CROP_IDS,
  PLOT_COUNT,
  START_PLOTS,
  UNLOCKS,
  emptyFound,
  emptyInventory,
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
// v4: 밭 개간(openPlots).
const VERSION = 4

export type SaveData = {
  plots: Plot[]
  tool: Tool
  day: number
  stamina: number
  gold: number
  fame: number
  rain: boolean
  inventory: Inventory
  found: Record<RareId, number>
  harvests: number
  log: LogEntry[]
  xp: number
  unlocked: CropId[]
  unlockStage: number
  openPlots: number
  /** 없으면 false (v4 이후 추가, 기본값으로 처리). */
  fertilizerUnlocked?: boolean
}

let loaded: SaveData | null = null
let loading: Promise<SaveData | null> | null = null

function isSave(v: unknown): v is SaveData {
  const s = v as SaveData
  return (
    !!s &&
    Array.isArray(s.plots) &&
    s.plots.length === 15 &&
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

/** v4 이전엔 15칸이 다 열려 있었다. 쓰고 있던 칸까지는 열린 채로 두고 (2칸 단위로 올림), 나머지는 잠근다. */
function migrateV3(data: SaveData): SaveData {
  const lastUsed = data.plots.reduce((m, p, i) => (p.tilled || p.crop ? i : m), -1)
  const extra = Math.max(0, lastUsed + 1 - START_PLOTS)
  return { ...data, openPlots: Math.min(PLOT_COUNT, START_PLOTS + Math.ceil(extra / 2) * 2) }
}

/** Reads the save once; the root layout awaits this before hiding the splash screen. */
export function loadSave(): Promise<SaveData | null> {
  loading ??= AsyncStorage.getItem(KEY)
    .then((raw) => {
      if (!raw) return null
      const parsed = JSON.parse(raw)
      if (!isSave(parsed?.data)) return null
      let data = parsed.data as SaveData
      if (parsed.version === 1) data = migrateV1(data)
      if (parsed.version <= 2) data = migrateV2(data)
      if (parsed.version <= 3) data = migrateV3(data)
      else if (parsed.version !== VERSION) return null
      // 작물·도감 항목이 늘어나도 예전 저장의 빠진 칸은 0으로 채운다.
      const inventory = emptyInventory()
      for (const k of CROP_IDS) inventory[k] = { ...inventory[k], ...data.inventory[k] }
      return (loaded = { ...data, inventory, found: { ...emptyFound(), ...data.found } })
    })
    .catch(() => null)
  return loading
}

/** Synchronous access to whatever loadSave() resolved with (null = new game). */
export function bootSave(): SaveData | null {
  return loaded
}

export function writeSave(data: SaveData) {
  return AsyncStorage.setItem(KEY, JSON.stringify({ version: VERSION, data })).catch(() => {})
}
