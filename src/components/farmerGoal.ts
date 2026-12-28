// 농부를 밖에서 부리는 곳: 낚시터에 바로 세우고 (placeFarmer), 선 뒤에 할 일을 한다 (onArrive).
// 낚시하는 동안은 제자리에 붙잡아 둔다 (hold). 농부가 멈춰 선 자리 (rest) 도 여기서 알린다. 좌표는 섬 그림(480×270) 기준.

import { useSyncExternalStore } from 'react'

export type Face = 'left' | 'right'
/** onArrive: 선 뒤에 할 일. taken: 농부가 받았는지 (농부가 없으면 아무도 안 받으니 그냥 한다). */
export type Goal = { x: number; y: number; face?: Face; onArrive?: () => void; n: number; taken?: boolean }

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

/** 농부를 (x, y) 에 바로 세운다 (걷지 않는다). */
export function placeFarmer(x: number, y: number, opts: { face?: Face; onArrive?: () => void } = {}) {
  const g: Goal = { x, y, ...opts, n: (goal?.n ?? 0) + 1 }
  goal = g
  emit()
  // 받아 줄 농부가 없으면 그냥 한다.
  if (opts.onArrive)
    setTimeout(() => {
      if (!g.taken && goal === g) opts.onArrive?.()
    }, 120)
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
