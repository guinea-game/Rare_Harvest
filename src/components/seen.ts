import { createContext } from 'react'
import type { Island } from '../assets'
import type { Special } from '../game/weather'

/** 지금 보이는 섬 (world.ts 의 seenIsles). 없으면 모두 보인다. 배경의 먼 섬 그림이 이걸 보고 숨는다. */
export const SeenIsles = createContext<Record<Island, boolean> | null>(null)

/** 오늘의 특별한 날씨: 배경이 보고 무지개를 섬 뒤 하늘에 그린다 (섬 안의 것을 가리지 않게). */
export const SkyWeather = createContext<Special | null>(null)
