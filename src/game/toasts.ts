// 화면 위 알림 (토스트). 빨리 이어서 와도 하나씩 읽을 수 있게 줄 세우고, 같은 알림은 하나로 합친다.

import type { Grade, SpriteName } from './data'

/** grade/icon 이 있으면 등급 색과 작물 아이콘을 넣은 발견 알림으로 보인다. id 가 바뀌면 새로 튀어 오른다. */
export type Toast = { msg: string; grade?: Grade; icon?: SpriteName; color?: string; id: number }
/** key 가 같은 알림이 보이거나 기다리는 중에 또 오면 하나로 합친다. merge(n, sum): 합친 n 개 (add 의 합 sum) 를 알리는 글. */
export type ToastExtra = Omit<Toast, 'msg' | 'id'> & { key?: string; add?: number; merge?: (n: number, sum: number) => string }
type Queued = Toast & { key: string; n: number; sum: number; merge?: (n: number, sum: number) => string }

/** 뒤에 기다리는 알림이 있을 때 적어도 머무는 시간, 혼자일 때 머무는 시간, 기다릴 수 있는 수. */
export const TOAST_MIN = 1300
export const TOAST_MS = 2200
export const TOAST_QUEUE = 3

export function makeToasts(show: (t: Toast | null) => void, clock = () => Date.now()) {
  let now: Queued | null = null
  let queue: Queued[] = []
  let at = 0
  let id = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  const render = (t: Queued) => show({ msg: t.n > 1 && t.merge ? t.merge(t.n, t.sum) : t.msg, grade: t.grade, icon: t.icon, color: t.color, id: t.id })
  /** 지금 알림을 내릴 때를 다시 잡는다: 뒤에 기다리는 알림이 있으면 최소 시간만, 없으면 넉넉히. */
  const plan = () => {
    clearTimeout(timer)
    const wait = (queue.length ? TOAST_MIN : TOAST_MS) - (clock() - at)
    timer = setTimeout(next, Math.max(0, wait))
  }
  const start = (t: Queued | null) => {
    now = t
    if (!t) return show(null)
    at = clock()
    render(t)
    plan()
  }
  const next = () => start(queue.shift() ?? null)
  const flash = (msg: string, extra?: ToastExtra) => {
    const { key = msg, add = 0, merge, ...look } = extra ?? {}
    const same = [now, ...queue].find((t) => t?.key === key)
    if (same) {
      same.n += 1
      same.sum += add
      same.msg = msg
      // 보이는 중이면 글만 바꾸고 조금 더 머문다.
      if (same === now) {
        render(same)
        at = Math.max(at, clock() - TOAST_MIN / 2)
        plan()
      }
      return
    }
    const item: Queued = { msg, ...look, id: ++id, key, n: 1, sum: add, merge }
    if (!now) return start(item)
    queue.push(item)
    // 너무 많이 쌓이면 등급 · 색 · 아이콘 없는 평범한 알림부터, 없으면 가장 오래된 것부터 버린다.
    if (queue.length > TOAST_QUEUE) {
      const plain = queue.findIndex((t) => t.grade === undefined && !t.color && !t.icon)
      queue.splice(plain >= 0 ? plain : 0, 1)
    }
    plan()
  }
  const clear = () => {
    clearTimeout(timer)
    now = null
    queue = []
    show(null)
  }
  return { flash, clear }
}
