import { requireOptionalNativeModule } from 'expo'
import type { EventSubscription } from 'expo-modules-core'

export type NotchSide = 'left' | 'right' | 'none'

type Native = { get(): NotchSide; addListener(name: 'onChange', cb: (e: { side: NotchSide }) => void): EventSubscription }

/** 네이티브 모듈이 없는 빌드(웹 · 예전 앱)에서는 null. */
const native = requireOptionalNativeModule<Native>('NotchSide')

/** 지금 노치가 있는 쪽. 모르면 null. */
export const getNotchSide = (): NotchSide | null => native?.get() ?? null

/** 화면을 돌려 노치 쪽이 바뀌면 불린다. */
export function addNotchListener(cb: (side: NotchSide) => void) {
  return native?.addListener('onChange', (e) => cb(e.side)) ?? null
}
