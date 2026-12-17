import { useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

// The web landscape layout was tuned for a ~390px-tall viewport. The stage is laid out at
// that fixed design height (width follows the screen's aspect ratio) and then uniformly
// scaled, so every hand-tuned px value from index.css carries over 1:1.
export const DESIGN_HEIGHT = 390
const MIN_DESIGN_WIDTH = 700

export function useStage() {
  const { width, height } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const scale = Math.min(height / DESIGN_HEIGHT, width / MIN_DESIGN_WIDTH)
  const w = width / scale
  const h = height / scale
  const margin = 14
  const edges = {
    top: Math.max(8, insets.top / scale) + margin * 0.6,
    bottom: Math.max(8, insets.bottom / scale) + margin * 0.6,
    left: Math.max(8, insets.left / scale) + margin,
    right: Math.max(8, insets.right / scale) + margin,
  }
  /** CSS `--unit: clamp(36px, 10.5dvh, 60px)` */
  const unit = Math.min(60, Math.max(36, h * 0.105))
  return { scale, w, h, edges, unit }
}

export type Stage = ReturnType<typeof useStage>
