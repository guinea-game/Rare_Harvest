// 농부 움직임을 밖에서 부리는 곳: 땅 · 밭 · 호수 · 팻말을 누르면 그쪽으로 뛰어가고 (walkTo), 도착하면 할 일을 한다 (onArrive).
// 낚시하는 동안은 제자리에 붙잡아 둔다 (hold). 농부가 멈춰 선 자리 (rest) 도 여기서 알린다. 좌표는 섬 그림(480×270) 기준.

import { useSyncExternalStore } from 'react'
import { PX } from '../theme'

export type Face = 'left' | 'right'
/**
 * direct: 길(갈림목) 대신 곧장 간다 (밭 칸처럼 탁 트인 곳). onArrive: 도착하면 할 일.
 * taken: 농부가 이 목표를 받았는지 (농부가 없는 섬이면 아무도 안 받으니 바로 도착한 셈 친다).
 */
export type Goal = { x: number; y: number; face?: Face; direct?: boolean; onArrive?: () => void; n: number; taken?: boolean }

let goal: Goal | null = null
let hold = false
let rest: { x: number; y: number } | null = null
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())
const subscribe = (f: () => void) => {
  subs.add(f)
  return () => {
    subs.delete(f)
  }
}

/** 농부를 (x, y) 로 뛰어가게 한다. */
export function walkTo(x: number, y: number, opts: { face?: Face; direct?: boolean; onArrive?: () => void } = {}) {
  const g: Goal = { x, y, ...opts, n: (goal?.n ?? 0) + 1 }
  goal = g
  emit()
  // 받아 줄 농부가 없으면 (움직임 줄이기 · 농부 없는 섬) 바로 한다.
  if (opts.onArrive)
    setTimeout(() => {
      if (!g.taken && goal === g) opts.onArrive?.()
    }, 120)
}

/** 화면(섬 층) 좌표 → 섬 그림 좌표. 지금 섬의 한가운데 (cx, cy) 는 게임 화면이 알려 준다. */
let frame = { cx: 0, cy: 0 }
export const setFrame = (cx: number, cy: number) => {
  frame = { cx, cy }
}
export const toArt = (x: number, y: number) => ({ x: 240 + (x - frame.cx) / PX, y: 135 + (y - frame.cy) / PX })
/** 화면 좌표의 (x, y) 로 뛰어갔다가 then. */
export function walkToScreen(x: number, y: number, then: () => void) {
  const p = toArt(x, y)
  walkTo(p.x, p.y, { onArrive: then })
}

/** 붙잡아 두면 농부가 제멋대로 돌아다니지 않는다. */
export function holdFarmer(on: boolean) {
  if (hold === on) return
  hold = on
  emit()
}
export const isHeld = () => hold
/** 농부가 멈춰 선 자리 (걷는 중이면 null). */
export function setRest(p: { x: number; y: number } | null) {
  if (p === rest || (p && rest && p.x === rest.x && p.y === rest.y)) return
  rest = p
  emit()
}
export const useFarmerGoal = () => useSyncExternalStore(subscribe, () => goal, () => goal)
export const useFarmerRest = () => useSyncExternalStore(subscribe, () => rest, () => rest)
export const currentGoal = () => goal
/** 농부가 목표를 받았다고 표시한다 (받은 농부가 도착하면 onArrive 를 부른다). */
export const takeGoal = (g: Goal) => {
  g.taken = true
}
