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
