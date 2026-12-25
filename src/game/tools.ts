// 광장 도구상점: 괭이 · 물뿌리개 · 낫을 구리 → 은 → 금으로 강화한다.

import { TOOLS, type SpriteName, type Tool } from './data'

export type ToolId = 'hoe' | 'water' | 'sickle'
export type ToolLevels = Record<ToolId, number>
export const TOOL_IDS: ToolId[] = ['hoe', 'water', 'sickle']
export const startTools = (): ToolLevels => ({ hoe: 0, water: 0, sickle: 0 })

const METALS = ['', '구리 ', '은 ', '금 ']
/** 단계마다 쓰는 기력과 덤. keep: 준 물이 다음 날까지 남을 확률. bonus: 일반 작물을 하나 더 거둘 확률. */
type ToolTier = { cost: number; price: number; keep?: number; bonus?: number }
export const TOOL_TIERS: Record<ToolId, ToolTier[]> = {
  hoe: [
    { cost: 4, price: 0 },
    { cost: 3, price: 400 },
    { cost: 2, price: 1200 },
    { cost: 1, price: 3000 },
  ],
  water: [
    { cost: 2, price: 0 },
    { cost: 1, price: 400 },
    { cost: 1, price: 1200, keep: 0.25 },
    { cost: 1, price: 3000, keep: 0.5 },
  ],
  sickle: [
    { cost: 3, price: 0 },
    { cost: 2, price: 400 },
    { cost: 1, price: 1200 },
    { cost: 1, price: 3000, bonus: 0.25 },
  ],
}

const isToolId = (t: Tool): t is ToolId => t in TOOL_TIERS
export const toolCost = (t: Tool, levels: ToolLevels) => (isToolId(t) ? TOOL_TIERS[t][levels[t]].cost : TOOLS.find((x) => x.id === t)!.cost)
export const toolSprite = (t: Tool, level: number): SpriteName => (isToolId(t) && level > 0 ? (`${t}_${level}` as SpriteName) : t)
export const toolName = (t: ToolId, level: number) => `${METALS[level]}${TOOLS.find((x) => x.id === t)!.label}`
export function tierLines(t: ToolId, level: number) {
  const { cost, keep, bonus } = TOOL_TIERS[t][level]
  return [`기력 ${cost}`, ...(keep ? [`다음 날도 촉촉 ${keep * 100}%`] : []), ...(bonus ? [`하나 더 수확 ${bonus * 100}%`] : [])]
}

/* ---------- 섬 도구 ---------- */

/** 광산 곡괭이 · 어장 뜰채 · 과수원 바구니 · 목장 우유 통. 밭 도구처럼 구리 → 은 → 금. 그 섬을 연 뒤에 살 수 있다. */
export type IsleToolId = 'pick' | 'net' | 'basket' | 'pail'
export type IsleTools = Record<IsleToolId, number>
export const ISLE_TOOL_IDS: IsleToolId[] = ['pick', 'net', 'basket', 'pail']
export const startIsleTools = (): IsleTools => ({ pick: 0, net: 0, basket: 0, pail: 0 })
/** cost: 그 일에 드는 기력. bonus: 하나 더 얻을 확률. sub: 곁일(묘목 심기 · 미끼 넣기)에 드는 기력. */
type IsleTier = { cost: number; price: number; bonus?: number; sub?: number }
export const ISLE_TOOLS: Record<IsleToolId, { label: string; isle: 'mine' | 'fishery' | 'orchard' | 'ranch'; sprite: 'pick' | 'net_tool' | 'basket' | 'pail'; work: string; more: string; side?: string; tiers: IsleTier[] }> = {
  pick: {
    label: '곡괭이', isle: 'mine', sprite: 'pick', work: '바위 깨기', more: '광석 하나 더',
    tiers: [{ cost: 3, price: 0 }, { cost: 2, price: 600 }, { cost: 2, price: 1800, bonus: 0.15 }, { cost: 1, price: 4000, bonus: 0.3 }],
  },
  net: {
    label: '뜰채', isle: 'fishery', sprite: 'net_tool', work: '그물 걷기', more: '물고기 10% 더 건질 확률',
    tiers: [{ cost: 2, price: 0, sub: 1 }, { cost: 1, price: 500, sub: 0 }, { cost: 1, price: 1500, bonus: 0.15, sub: 0 }, { cost: 1, price: 3500, bonus: 0.3, sub: 0 }],
  },
  basket: {
    label: '과일 바구니', isle: 'orchard', sprite: 'basket', work: '가지치기', more: '열매 하나 더', side: '묘목 심기',
    tiers: [{ cost: 2, price: 0, sub: 2 }, { cost: 1, price: 500, sub: 1 }, { cost: 1, price: 1500, bonus: 0.15, sub: 1 }, { cost: 1, price: 3500, bonus: 0.3, sub: 1 }],
  },
  pail: {
    label: '우유 통', isle: 'ranch', sprite: 'pail', work: '산물 걷기', more: '산물 하나 더',
    tiers: [{ cost: 2, price: 0 }, { cost: 1, price: 600 }, { cost: 1, price: 1800, bonus: 0.15 }, { cost: 1, price: 4000, bonus: 0.3 }],
  },
}
export const isleTool = (levels: IsleTools | undefined, t: IsleToolId) => ISLE_TOOLS[t].tiers[levels?.[t] ?? 0]
export const isleToolName = (t: IsleToolId, level: number) => `${METALS[level]}${ISLE_TOOLS[t].label}`
export const isleToolSprite = (t: IsleToolId, level: number): SpriteName => (level > 0 ? (`${ISLE_TOOLS[t].sprite}_${level as 1 | 2 | 3}` as const) : ISLE_TOOLS[t].sprite)
export function isleTierLines(t: IsleToolId, level: number) {
  const { cost, bonus, sub } = ISLE_TOOLS[t].tiers[level]
  const { work, more, side } = ISLE_TOOLS[t]
  // 그물 걷기는 늘 하루 기력을 다 쓴다: 뜰채는 더 건질 확률만 오른다.
  if (t === 'net') return [`${work}: 하루 기력 전부`, ...(bonus ? [`${more} ${bonus * 100}%`] : [])]
  return [`${work} 기력 ${cost}`, ...(side && sub !== undefined ? [`${side} 기력 ${sub}`] : []), ...(bonus ? [`${more} ${bonus * 100}%`] : [])]
}

/* ---------- 고급 비료 ---------- */

/** 자라는 작물에 뿌리면 그 작물은 고급 이상으로 거두고, 더 좋은 등급이 나올 확률도 오른다. 하나 값. */
export const FERT_PLUS_PRICE = 30
export const FERT_PLUS_BOOST = 2
