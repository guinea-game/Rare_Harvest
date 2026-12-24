// 농부 성별: 옷 그림(남 · 여)을 고르는 데 쓴다. 여러 화면이 같은 값을 읽도록 작은 저장소에 둔다.

import { useSyncExternalStore } from 'react'
import type { Gender } from './shop'

let gender: Gender | null = null
const subs = new Set<() => void>()

export function setGender(g: Gender | null) {
  if (g === gender) return
  gender = g
  subs.forEach((f) => f())
}

export const useGender = () =>
  useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => gender,
  )
