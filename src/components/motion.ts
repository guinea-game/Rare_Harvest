import { createContext, useContext } from 'react'

/** 섬 그림 위의 반복 움직임 (풀 · 연기 · 새 · 걷는 발 …) 을 멈출지. 창이 화면을 덮고 있으면 뒤에서 도는 건 안 보이니 멈춘다 (렉 줄이기). */
export const WorldPause = createContext(false)
export const useWorldPaused = () => useContext(WorldPause)
