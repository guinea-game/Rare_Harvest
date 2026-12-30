import { useSyncExternalStore } from 'react'
import { AppState, PixelRatio, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as ScreenOrientation from 'expo-screen-orientation'
import { addNotchListener, getNotchSide, type NotchSide } from '../modules/notch-side'

// 가로 화면에서 iOS 는 노치(다이내믹 아일랜드)가 없는 쪽도 같은 여백을 준다. 노치가 어느 쪽인지 알아내
// 반대쪽은 화면 끝까지 쓴다. 노치 쪽은 우리 네이티브 모듈(modules/notch-side)이 창의 실제 방향에서 읽고,
// 그 모듈이 없는 예전 빌드에서는 expo-screen-orientation 으로 짐작한다 (가로 → 반대쪽 가로를 놓칠 때가 있다).
type Side = NotchSide | 'unknown'
const fromOrientation = (o: ScreenOrientation.Orientation): Side =>
  o === ScreenOrientation.Orientation.LANDSCAPE_LEFT ? 'right' : o === ScreenOrientation.Orientation.LANDSCAPE_RIGHT ? 'left' : 'unknown'
let side: Side = getNotchSide() ?? 'unknown'
const subs = new Set<() => void>()
const setSide = (s: Side) => {
  if (s === side) return
  side = s
  subs.forEach((cb) => cb())
}
if (getNotchSide() !== null) {
  addNotchListener(setSide)
  // 앱으로 돌아왔을 때 (다른 앱에서 돌린 경우) 다시 읽는다.
  AppState.addEventListener('change', (st) => st === 'active' && setSide(getNotchSide() ?? 'unknown'))
} else {
  ScreenOrientation.getOrientationAsync().then((o) => setSide(fromOrientation(o)), () => {})
  ScreenOrientation.addOrientationChangeListener((e) => setSide(fromOrientation(e.orientationInfo.orientation)))
}
const useNotchSide = () =>
  useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => side,
  )

// The web landscape layout was tuned for a ~390px-tall viewport. The stage is laid out at
// that fixed design height (width follows the screen's aspect ratio) and then uniformly
// scaled, so every hand-tuned px value from index.css carries over 1:1.
export const DESIGN_HEIGHT = 390
const MIN_DESIGN_WIDTH = 700

export function useStage() {
  const { width, height } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const notch = useNotchSide()
  /** 노치가 없는 쪽은 안전 여백 없이 화면 끝까지 (손가락 닿을 틈만). 노치 쪽을 모르면 양쪽 다 띄운다. */
  const bare = { left: notch === 'right', right: notch === 'left' }
  const fit = Math.min(height / DESIGN_HEIGHT, width / MIN_DESIGN_WIDTH)
  // 원본 1px(설계 단위 2)이 기기 px 로 정수가 되게 배율을 내림한다 — 안 그러면 px 크기가 들쭉날쭉해진다.
  const step = PixelRatio.get() * 2
  const scale = Math.max(1, Math.floor(fit * step + 0.001)) / step
  const w = width / scale
  const h = height / scale
  const margin = 14
  const edges = {
    top: Math.max(8, insets.top / scale) + margin * 0.6,
    bottom: Math.max(8, insets.bottom / scale) + margin * 0.6,
    left: bare.left ? margin : Math.max(8, insets.left / scale) + margin,
    right: bare.right ? margin : Math.max(8, insets.right / scale) + margin,
  }
  /** 둥근 버튼 지름. 24px 스프라이트(48)가 살짝 넘치게 얹힌다. */
  const unit = 44
  return { scale, w, h, edges, unit }
}

export type Stage = ReturnType<typeof useStage>
