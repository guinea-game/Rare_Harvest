import AsyncStorage from '@react-native-async-storage/async-storage'
import type { CropId, LogEntry, Plot, RareId, Tool } from './data'

const KEY = 'rare-harvest/save/v1'
const VERSION = 1

export type SaveData = {
  plots: Plot[]
  tool: Tool
  day: number
  stamina: number
  gold: number
  fame: number
  rain: boolean
  inventory: Record<CropId, number>
  found: Record<RareId, number>
  harvests: number
  log: LogEntry[]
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

/** Reads the save once; the root layout awaits this before hiding the splash screen. */
export function loadSave(): Promise<SaveData | null> {
  loading ??= AsyncStorage.getItem(KEY)
    .then((raw) => {
      if (!raw) return null
      const parsed = JSON.parse(raw)
      if (parsed?.version !== VERSION || !isSave(parsed.data)) return null
      return (loaded = parsed.data as SaveData)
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
