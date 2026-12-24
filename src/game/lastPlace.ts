// 마지막으로 있던 섬: 앱을 껐다 켜면 그 섬에서 다시 시작한다. 세이브와 따로 기기에 둔다.

import AsyncStorage from '@react-native-async-storage/async-storage'
import type { Island } from '../assets'
import { PLACES } from './world'

const KEY = 'rare-harvest/last-place'

let last: Island = 'farm'
const ready = AsyncStorage.getItem(KEY)
  .then((v) => {
    if (v && (PLACES as readonly string[]).includes(v)) last = v as Island
  })
  .catch(() => {})

/** 불러오기가 끝난 뒤의 마지막 섬 (없으면 농장). */
export const loadLastPlace = () => ready.then(() => last)

export function saveLastPlace(place: Island) {
  if (place === last) return
  last = place
  AsyncStorage.setItem(KEY, place).catch(() => {})
}
