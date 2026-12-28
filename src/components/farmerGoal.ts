// 농부 움직임을 밖에서 부리는 곳: 땅을 누르면 그쪽으로 걸어가고 (walkTo), 낚시하는 동안은 제자리에 붙잡아 둔다 (hold).
// 농부가 멈춰 선 자리 (rest) 도 여기서 알린다 (낚시터에 섰는지 보려고). 좌표는 섬 그림(480×270) 기준.

import { useSyncExternalStore } from 'react'

export type Face = 'left' | 'right'
export type Goal = { x: number; y: number; face?: Face; n: number }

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

/** 농부를 (x, y) 로 걸어가게 한다. face: 도착해서 바라볼 쪽. */
export function walkTo(x: number, y: number, face?: Face) {
  goal = { x, y, face, n: (goal?.n ?? 0) + 1 }
  emit()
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
