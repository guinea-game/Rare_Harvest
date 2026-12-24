// 소리 · 알림 설정: 배경음 켜기 · 끄기와 크기, 휴대폰 알림. 세이브와 따로 기기에 둔다 (세이브를 초기화해도 남게).

import AsyncStorage from '@react-native-async-storage/async-storage'
import { useSyncExternalStore } from 'react'

export type SoundSettings = { music: boolean; volume: number; notify: boolean }
/** 볼륨은 다섯 칸. */
export const VOLUME_STEPS = 5

const KEY = 'rare-harvest/settings/v1'
let state: SoundSettings = { music: true, volume: 3, notify: true }
const subs = new Set<() => void>()

const publish = () => subs.forEach((f) => f())

export async function loadSound() {
  try {
    const raw = await AsyncStorage.getItem(KEY)
    if (!raw) return
    const v = JSON.parse(raw) as Partial<SoundSettings>
    state = {
      music: typeof v.music === 'boolean' ? v.music : state.music,
      volume: typeof v.volume === 'number' ? Math.min(VOLUME_STEPS, Math.max(1, Math.round(v.volume))) : state.volume,
      notify: typeof v.notify === 'boolean' ? v.notify : state.notify,
    }
    publish()
  } catch {}
}

export function setSound(v: Partial<SoundSettings>) {
  state = { ...state, ...v }
  publish()
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {})
}

export const getSound = () => state

export const useSound = () =>
  useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => state,
  )
