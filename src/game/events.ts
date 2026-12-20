// 돌발 사건: 아침에 가끔 하나씩 일어나고 그날로 끝난다. 놓쳐도 크게 손해 보지 않는다.

import { CROPS, type Inventory, type Plot, type ProduceId } from './data'

export type GameEvent =
  /** plots: 아직 쫓지 않은 까마귀가 앉은 칸. */
  | { kind: 'crow'; plots: number[] }
  | { kind: 'butterfly' }
  /** plot: 별이 떨어진 칸. 빛나는 효과는 밭 칸(Plot.star)에 남아 수확할 때까지 간다. */
  | { kind: 'meteor'; plot: number }
  /** crop: 오늘 비싸게 사 가는 것. */
  | { kind: 'merchant'; crop: ProduceId }
  /** given: 선물을 이미 받았는지. */
  | { kind: 'snowman'; given: boolean }
  /** 어장 물 위로 뛰어오르는 황금 물고기. */
  | { kind: 'goldfish' }
  /** 목장 울타리 밖 늑대. 밤까지 안 쫓으면 우리 하나의 먹이를 훔쳐 먹는다. */
  | { kind: 'wolf' }
  /** 목장에서 빠져나와 농장으로 온 양. */
  | { kind: 'lostSheep' }
export type EventKind = GameEvent['kind']

export const EVENT_LABEL: Record<EventKind, string> = {
  crow: '까마귀',
  butterfly: '황금 나비',
  meteor: '별똥별',
  merchant: '떠돌이 상인',
  snowman: '눈사람',
  goldfish: '황금 물고기',
  wolf: '늑대',
  lostSheep: '길 잃은 양',
}
export const EVENT_KINDS = Object.keys(EVENT_LABEL) as EventKind[]

/** 첫날부터 일이 터지면 헷갈리므로 이날부터 일어난다. */
export const EVENT_FROM_DAY = 4
/** 아침마다 사건이 일어날 확률. 4일에 한 번쯤이다. */
export const EVENT_CHANCE = 0.26

export const CROWS = 3
export const CROW_GOLD = 5
export const BUTTERFLY_GOLD = 50
export const SNOWMAN_GOLD = 30
export const MERCHANT_MUL = 1.5
export const GOLDFISH_GOLD = 60
export const WOLF_GOLD = 20
/** 길 잃은 양을 돌려보내면 받는 양털. */
export const SHEEP_WOOL = 2

const isGrown = (p: Plot) => !!p.crop && p.growth >= CROPS[p.crop].days

export type Morning = {
  day: number
  winter: boolean
  /** 하룻밤 자란 뒤의 밭. */
  plots: Plot[]
  opened: number[]
  produce: ProduceId[]
  inventory: Inventory
  scarecrow: boolean
  dog: boolean
  /** 어장 다리를 놓았는지, 목장에 동물이 있는지, 양이 있는지. */
  fishery?: boolean
  ranch?: boolean
  sheep?: boolean
}

type Rnd = () => number
const pick = <T>(a: readonly T[], rnd: Rnd) => a[Math.floor(rnd() * a.length)]

/** 오늘 아침 일어날 사건의 종류. 없으면 null. */
export function rollEvent(m: Morning, rnd: Rnd = Math.random): EventKind | null {
  if (m.day < EVENT_FROM_DAY) return null
  if (rnd() >= EVENT_CHANCE) return null
  const pool: EventKind[] = ['butterfly', 'meteor', 'merchant']
  if (m.plots.some(isGrown)) pool.push('crow')
  if (m.winter) pool.push('snowman')
  if (m.fishery) pool.push('goldfish')
  if (m.ranch) pool.push('wolf')
  if (m.sheep) pool.push('lostSheep')
  const kind = pick(pool, rnd)
  // 허수아비가 서 있으면 까마귀는 절반만 온다.
  return kind === 'crow' && m.scarecrow && rnd() < 0.5 ? null : kind
}

/** 사건을 실제로 꾸민다. 일어날 수 없는 상황이면 null (다 자란 작물이 없는데 까마귀 등). */
export function makeEvent(kind: EventKind, m: Pick<Morning, 'plots' | 'opened' | 'produce' | 'inventory' | 'dog'>, rnd: Rnd = Math.random): GameEvent | null {
  if (kind === 'crow') {
    const ripe = m.plots.flatMap((p, i) => (isGrown(p) ? [i] : []))
    for (let i = ripe.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1))
      ;[ripe[i], ripe[j]] = [ripe[j], ripe[i]]
    }
    // 강아지가 한 마리를 대신 쫓아 준다.
    const plots = ripe.slice(0, CROWS).slice(m.dog ? 1 : 0)
    return plots.length ? { kind, plots } : null
  }
  if (kind === 'meteor') {
    const free = m.opened.filter((i) => !m.plots[i].star)
    return free.length ? { kind, plot: pick(free, rnd) } : null
  }
  if (kind === 'merchant') {
    // 가진 것이 있으면 그중에서, 없으면 키울 수 있는 것 중에서.
    const held = m.produce.filter((k) => Object.values(m.inventory[k]).some((n) => n > 0))
    return { kind, crop: pick(held.length ? held : m.produce, rnd) }
  }
  return kind === 'snowman' ? { kind, given: false } : { kind }
}
