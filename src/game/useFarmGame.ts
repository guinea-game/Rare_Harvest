import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AppState } from 'react-native'
import * as Haptics from 'expo-haptics'
import {
  CROPS,
  MAX_STAMINA,
  RARES,
  RUMORS,
  SEASONS,
  TIERS,
  TOOLS,
  initialPlots,
  tierIndex,
  type CropId,
  type LogEntry,
  type Plot,
  type RareId,
  type Tool,
} from './data'
import { bootSave, writeSave, type SaveData } from './storage'

export type Float = { id: number; idx: number; text: string; rare?: boolean }

const START_LOG: LogEntry[] = [
  { id: 2, day: 1, who: '용사 아렌', text: '농부? 그것도 전직 가능한 직업이었어?', kind: 'rumor' },
  { id: 1, day: 1, who: '길드 접수원', text: '농부님은... 의뢰 게시판 맨 아래쪽을 보세요.', kind: 'rumor' },
]

const haptic = (fn: () => Promise<void>) => {
  fn().catch(() => {})
}

/** All game state + rules, ported 1:1 from the web prototype's App component. */
export function useFarmGame() {
  const [save] = useState(bootSave)
  const [plots, setPlots] = useState<Plot[]>(() => save?.plots ?? initialPlots())
  const [tool, setTool] = useState<Tool>(save?.tool ?? 'hoe')
  const [day, setDay] = useState(save?.day ?? 1)
  const [stamina, setStamina] = useState(save?.stamina ?? MAX_STAMINA)
  const [gold, setGold] = useState(save?.gold ?? 0)
  const [fame, setFame] = useState(save?.fame ?? 0)
  const [rain, setRain] = useState(save?.rain ?? false)
  const [inventory, setInventory] = useState<Record<CropId, number>>(save?.inventory ?? { potato: 0, wheat: 0, turnip: 0 })
  const [found, setFound] = useState<Record<RareId, number>>(
    save?.found ?? { moon_potato: 0, star_wheat: 0, dragon_turnip: 0, mana_mushroom: 0 },
  )
  const [harvests, setHarvests] = useState(save?.harvests ?? 0)
  const [log, setLog] = useState<LogEntry[]>(save?.log ?? START_LOG)
  const [floats, setFloats] = useState<Float[]>([])
  const [discovery, setDiscovery] = useState<RareId | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const uid = useRef(Math.max(10, ...(save?.log ?? []).map((e) => e.id)))
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>())

  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach(clearTimeout)
      clearTimeout(toastTimer.current)
    }
  }, [])

  /* ---------- 자동 저장 ---------- */
  const snapshot = useMemo<SaveData>(
    () => ({ plots, tool, day, stamina, gold, fame, rain, inventory, found, harvests, log }),
    [plots, tool, day, stamina, gold, fame, rain, inventory, found, harvests, log],
  )
  const latest = useRef(snapshot)

  useEffect(() => {
    latest.current = snapshot
    const t = setTimeout(() => writeSave(snapshot), 300)
    return () => clearTimeout(t)
  }, [snapshot])

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') writeSave(latest.current)
    })
    return () => sub.remove()
  }, [])

  /* ---------- 파생 값 ---------- */
  const tIdx = tierIndex(fame)
  const tier = TIERS[tIdx]
  const next = TIERS[tIdx + 1]
  const totalFound = Object.values(found).reduce((sum, count) => sum + count, 0)
  const bookUnlocked = totalFound > 0
  const firstDiscovery = discovery !== null && totalFound === 1
  const rareChance = Math.min(0.22, 0.07 + harvests * 0.002)
  const season = SEASONS[Math.floor((day - 1) / 28) % 4]
  const dayOfSeason = ((day - 1) % 28) + 1
  const readyCount = useMemo(() => plots.filter((p) => p.crop && p.growth >= CROPS[p.crop].days).length, [plots])

  /* ---------- 동작 ---------- */
  const later = (fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      timers.current.delete(t)
      fn()
    }, ms)
    timers.current.add(t)
  }

  const addLog = useCallback((e: Omit<LogEntry, 'id'>) => {
    setLog((l) => [{ ...e, id: ++uid.current }, ...l].slice(0, 30))
  }, [])

  const flash = (msg: string) => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 1800)
  }

  const float = (idx: number, text: string, rare?: boolean) => {
    const id = ++uid.current
    setFloats((f) => [...f, { id, idx, text, rare }])
    later(() => setFloats((f) => f.filter((x) => x.id !== id)), 1000)
  }

  const gainFame = (amount: number) => {
    const after = tierIndex(fame + amount)
    setFame(fame + amount)
    if (after > tIdx) {
      addLog({ day, who: '마을 게시판', text: `칭호 획득 — 「${TIERS[after].title}」`, kind: 'system' })
      const r = RUMORS[after][0]
      addLog({ day, who: r.who, text: r.text, kind: 'rumor' })
    }
  }

  const discover = (id: RareId, idx: number) => {
    setFound((f) => ({ ...f, [id]: f[id] + 1 }))
    setDiscovery(id)
    gainFame(25)
    addLog({ day, who: '발견', text: `${RARES[id].name} 발견!`, kind: 'rare' })
    if (!bookUnlocked) addLog({ day, who: '농사 일지', text: '희귀 작물 도감이 열렸다!', kind: 'system' })
    float(idx, `${RARES[id].name}!`, true)
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
  }

  const act = (idx: number) => {
    const plot = plots[idx]
    const cost = TOOLS.find((t) => t.id === tool)!.cost
    const spend = () => {
      if (stamina < cost) {
        flash('기력이 부족합니다. 오늘은 잠자리에 드세요.')
        return false
      }
      setStamina((s) => s - cost)
      return true
    }
    const update = (v: Partial<Plot>) => setPlots((p) => p.map((x, i) => (i === idx ? { ...x, ...v } : x)))

    if (tool === 'hoe') {
      if (plot.tilled && !(bookUnlocked && plot.harvested)) return flash('이미 갈아둔 땅입니다.')
      if (!spend()) return
      update({ tilled: true, harvested: false })
      if (bookUnlocked && Math.random() < 0.04) discover('mana_mushroom', idx)
      else float(idx, '땅을 갈았다')
      return
    }
    if (tool === 'water') {
      if (!plot.crop) return flash('물을 줄 작물이 없습니다.')
      if (plot.watered) return flash('이미 촉촉합니다.')
      if (!spend()) return
      update({ watered: true })
      return float(idx, '촉촉')
    }
    if (tool === 'sickle') {
      if (!plot.crop) return flash('수확할 작물이 없습니다.')
      const c = CROPS[plot.crop]
      if (plot.growth < c.days) return flash(`아직 덜 자랐습니다. (${plot.growth}/${c.days}일)`)
      if (!spend()) return
      setHarvests((h) => h + 1)
      if (harvests >= 2 && Math.random() < rareChance) {
        discover(c.rare, idx)
      } else {
        setInventory((inv) => ({ ...inv, [plot.crop!]: inv[plot.crop!] + 1 }))
        gainFame(1)
        float(idx, `+1 ${c.name}`)
        haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
      }
      update({ crop: null, growth: 0, watered: false, harvested: true })
      return
    }
    // 씨앗
    if (!plot.tilled) return flash('먼저 괭이로 땅을 갈아야 합니다.')
    if (plot.crop) return flash('이미 무언가 자라고 있습니다.')
    if (!spend()) return
    update({ crop: tool, growth: 0, watered: rain, harvested: false })
    float(idx, `${CROPS[tool].name} 파종`)
  }

  const sleep = () => {
    const tomorrowRain = Math.random() < 0.25
    setPlots((p) =>
      p.map((x) => {
        if (!x.crop) return x
        const c = CROPS[x.crop]
        if (x.growth >= c.days || !x.watered) return { ...x, watered: tomorrowRain }
        const growth = x.growth + 1
        return { ...x, growth, watered: tomorrowRain }
      }),
    )
    setDay((d) => d + 1)
    setStamina(MAX_STAMINA)
    setRain(tomorrowRain)
    const pool = RUMORS[tIdx]
    const r = pool[Math.floor(Math.random() * pool.length)]
    addLog({ day: day + 1, who: r.who, text: r.text, kind: 'rumor' })
    if (tomorrowRain) addLog({ day: day + 1, who: '날씨', text: '밤새 비가 내려 밭이 촉촉해졌다.', kind: 'system' })
  }

  const sell = () => {
    const total = (Object.keys(inventory) as CropId[]).reduce((s, k) => s + inventory[k] * CROPS[k].price, 0)
    const count = Object.values(inventory).reduce((a, b) => a + b, 0)
    if (!count) return flash('팔 작물이 없습니다.')
    setGold((g) => g + total)
    setInventory({ potato: 0, wheat: 0, turnip: 0 })
    addLog({ day, who: '장터', text: `작물 ${count}개를 팔아 ${total}G를 벌었다.`, kind: 'system' })
  }

  return {
    plots,
    tool,
    setTool,
    day,
    stamina,
    gold,
    fame,
    rain,
    inventory,
    found,
    harvests,
    log,
    floats,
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
    act,
    sleep,
    sell,
  }
}

export type FarmGame = ReturnType<typeof useFarmGame>
