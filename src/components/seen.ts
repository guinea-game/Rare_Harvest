import { createContext } from 'react'
import type { Island } from '../assets'

/** 지금 보이는 섬 (world.ts 의 seenIsles). 없으면 모두 보인다. 배경의 먼 섬 그림이 이걸 보고 숨는다. */
export const SeenIsles = createContext<Record<Island, boolean> | null>(null)
