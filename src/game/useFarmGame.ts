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
  GRADES,
  SELL_GRADES,
  DEBRIS_EVERY,
  DEPLETE_CHANCE,
  DEPLETE_EVERY,
  START_CROPS,
  nextExpansion,
  startOpened,
  UNLOCKS,
  XP,
  levelFromXp,
  xpForLevel,
  emptyFound,
  emptyInventory,
  gradeId,
  initialPlots,
  rollGrade,
  sellPrice,
  tierIndex,
  type CropId,
  type Inventory,
  type LogEntry,
  type Plot,
  type RareId,
  type SellGrade,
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
  const [xp, setXp] = useState(save?.xp ?? 0)
  /** 열린 밭 칸 번호. 같은 단계 안에서는 어느 칸부터 사도 된다. */
  const [opened, setOpened] = useState<number[]>(save?.opened ?? startOpened)
  /** 개간 확인 창을 띄운 칸 번호 (없으면 null). */
  const [expandAsk, setExpandAsk] = useState<number | null>(null)
  /** 황폐한 땅을 한 번이라도 겪으면 툴바에 비료가 생긴다. */
  const [fertilizerUnlocked, setFertilizerUnlocked] = useState(save?.fertilizerUnlocked ?? false)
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
  const [found, setFound] = useState<Record<RareId, number>>(save?.found ?? emptyFound)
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
    () => ({ plots, tool, day, stamina, gold, fame, rain, inventory, found, harvests, log, xp, unlocked, unlockStage, opened, fertilizerUnlocked }),
    [plots, tool, day, stamina, gold, fame, rain, inventory, found, harvests, log, xp, unlocked, unlockStage, opened, fertilizerUnlocked],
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
  const season = SEASONS[Math.floor((day - 1) / 28) % 4]
  const dayOfSeason = ((day - 1) % 28) + 1
  const level = levelFromXp(xp)
  const levelXp = xp - xpForLevel(level)
  const levelXpNeed = xpForLevel(level + 1) - xpForLevel(level)
  /** 레벨이 닿았는데 아직 고르지 않은 해금 단계 (발견 창이 먼저). */
  const pendingUnlock = unlockStage < UNLOCKS.length && level >= UNLOCKS[unlockStage].level ? UNLOCKS[unlockStage] : null
  const nextUnlock = UNLOCKS[unlockStage] ?? null
  const expansion = nextExpansion(opened)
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

  /** 고급 이상 발견. 처음 찾은 항목만 발견 창(도감 기록)을 띄우고, 이후엔 알림만 띄운다. */
  const gainXp = (amount: number) => {
    const before = levelFromXp(xp)
    const after = levelFromXp(xp + amount)
    setXp(xp + amount)
    if (after > before) {
      addLog({ day, who: '농사 일지', text: `레벨 업! Lv.${after}`, kind: 'system' })
      flash(`레벨 업! Lv.${after}`)
    }
  }

  const setTool = (t: Tool) => {
    if (t in CROPS && !unlocked.includes(t as CropId)) return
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

  const discover = (id: RareId, idx: number) => {
    const r = RARES[id]
    const label = GRADES[r.grade].label
    setFound((f) => ({ ...f, [id]: f[id] + 1 }))
    gainFame(r.fame)
    addLog({ day, who: '발견', text: `${label} · ${r.name} 발견!`, kind: 'rare' })
    if (!bookUnlocked) addLog({ day, who: '농사 일지', text: '희귀 작물 도감이 열렸다!', kind: 'system' })
    float(idx, `${r.name}!`, true)
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
    if (!found[id]) setDiscovery(id)
    else flash(`${label} · ${r.name} 발견! (명성 +${r.fame})`)
  }

  /** 잠긴 밭을 눌렀을 때: 바로 다음 칸이면 개간 창, 아니면 안내. */
  const tapLocked = (idx: number) => {
    if (!expansion) return
    if (!expansion.plots.includes(idx)) return flash('앞쪽 밭부터 차례로 개간할 수 있어요.')
    if (level < expansion.level) return flash(`Lv.${expansion.level}부터 개간할 수 있어요. (칸당 ${expansion.price}G)`)
    setExpandAsk(idx)
  }

  /** 확인 창에서 고른 한 칸만 산다. */
  const expand = () => {
    const idx = expandAsk
    if (!expansion || idx === null || !expansion.plots.includes(idx)) return setExpandAsk(null)
    if (level < expansion.level) return flash(`Lv.${expansion.level}부터 개간할 수 있어요.`)
    if (gold < expansion.price) return flash(`골드가 부족합니다. (${expansion.price}G 필요)`)
    setGold((g) => g - expansion.price)
    setOpened((o) => (o.includes(idx) ? o : [...o, idx]))
    setExpandAsk(null)
    addLog({ day, who: '농사 일지', text: `밭 한 칸을 새로 개간했다. (-${expansion.price}G)`, kind: 'system' })
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
  }

  const act = (idx: number) => {
    if (!opened.includes(idx)) return tapLocked(idx)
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
      if (plot.debris) {
        if (!spend()) return
        update({ debris: undefined })
        gainXp(XP.hoe)
        return float(idx, plot.debris === 'stone' ? '돌을 치웠다' : '뿌리를 캐냈다')
      }
      if (plot.tilled && !(bookUnlocked && plot.harvested)) return flash('이미 갈아둔 땅입니다.')
      if (!spend()) return
      update({ tilled: true, harvested: false })
      gainXp(XP.hoe)
      if (bookUnlocked && Math.random() < 0.04) discover('mana_mushroom', idx)
      else float(idx, '땅을 갈았다')
      return
    }
    if (tool === 'fertilizer') {
      if (!plot.depleted) return flash('비료가 필요 없는 땅입니다.')
      if (!spend()) return
      update({ depleted: false })
      gainXp(XP.fertilizer)
      return float(idx, '땅이 기름져졌다')
    }
    if (tool === 'water') {
      if (!plot.crop) return flash('물을 줄 작물이 없습니다.')
      if (plot.watered) return flash('이미 촉촉합니다.')
      if (!spend()) return
      update({ watered: true })
      gainXp(XP.water)
      return float(idx, '촉촉')
    }
    if (tool === 'sickle') {
      if (!plot.crop) return flash('수확할 작물이 없습니다.')
      const c = CROPS[plot.crop]
      if (plot.growth < c.days) return flash(`아직 덜 자랐습니다. (${plot.growth}/${c.days}일)`)
      if (!spend()) return
      setHarvests((h) => h + 1)
      gainXp(XP.harvest)
      const crop = plot.crop
      const grade = rollGrade(harvests)
      // 일반 · 고급 · 최상급은 창고로 (장터에서 판매)
      if (grade <= 2) setInventory((inv) => ({ ...inv, [crop]: { ...inv[crop], [grade]: inv[crop][grade as SellGrade] + 1 } }))
      if (grade === 0) {
        gainFame(1)
        float(idx, `+1 ${c.name}`)
        haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
      } else {
        discover(gradeId(crop, grade), idx)
      }
      // 칸마다 수확 횟수를 세서 5번째마다 돌/뿌리, 4번째마다 반반 확률로 황폐화.
      const cycles = (plot.cycles ?? 0) + 1
      const debris = cycles % DEBRIS_EVERY === 0 ? (Math.random() < 0.5 ? 'stone' : 'root') : undefined
      const depleted = cycles % DEPLETE_EVERY === 0 && Math.random() < DEPLETE_CHANCE
      update({ crop: null, growth: 0, watered: false, harvested: true, cycles, ...(debris && { debris }), ...(depleted && { depleted }) })
      if (debris) later(() => flash(debris === 'stone' ? '밭에 돌이 남았어요. 괭이로 치워 주세요.' : '억센 뿌리가 남았어요. 괭이로 캐내 주세요.'), 900)
      if (depleted) {
        if (!fertilizerUnlocked) {
          setFertilizerUnlocked(true)
          addLog({ day, who: '농사 일지', text: '땅이 황폐해졌다. 이제 비료를 쓸 수 있다!', kind: 'system' })
        }
        later(() => flash('땅이 황폐해졌어요. 비료를 뿌려 주세요.'), debris ? 2700 : 900)
      }
      return
    }
    // 씨앗
    if (!plot.tilled) return flash('먼저 괭이로 땅을 갈아야 합니다.')
    if (plot.crop) return flash('이미 무언가 자라고 있습니다.')
    if (plot.debris) return flash(plot.debris === 'stone' ? '돌이 있어요. 괭이로 먼저 치워 주세요.' : '뿌리가 있어요. 괭이로 먼저 캐내 주세요.')
    if (plot.depleted) return flash('땅이 황폐해요. 비료를 먼저 뿌려 주세요.')
    if (!unlocked.includes(tool)) return flash('아직 심을 수 없는 작물입니다.')
    if (!spend()) return
    update({ crop: tool, growth: 0, watered: rain, harvested: false })
    gainXp(XP.plant)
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
    let total = 0
    let count = 0
    for (const k of Object.keys(inventory) as CropId[]) {
      for (const gr of SELL_GRADES) {
        total += inventory[k][gr] * sellPrice(k, gr)
        count += inventory[k][gr]
      }
    }
    if (!count) return flash('팔 작물이 없습니다.')
    setGold((g) => g + total)
    setInventory(emptyInventory())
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
    xp,
    level,
    levelXp,
    levelXpNeed,
    unlocked,
    fertilizerUnlocked,
    opened,
    expansion,
    expandAsk,
    setExpandAsk,
    expand,
    pendingUnlock,
    nextUnlock,
    chooseUnlock,
    act,
    sleep,
    sell,
  }
}

export type FarmGame = ReturnType<typeof useFarmGame>
