// 웹 (LevelPlay 네이티브 모듈이 없는 곳): 광고는 늘 "불러올 수 없음". iOS · Android 는 index.native.ts.
export type AdResult = 'earned' | 'dismissed' | 'failed'

let adsRemoved = false
export function setAdsRemoved(removed: boolean) {
  adsRemoved = removed
}
export function initAds(): Promise<boolean> {
  return Promise.resolve(false)
}
export function subscribeAdShowing(f: (showing: boolean) => void) {
  void f
  return () => {}
}
export function showRewardedAd(): Promise<AdResult> {
  return Promise.resolve(adsRemoved ? 'earned' : 'failed')
}
export function showInterstitial(): Promise<boolean> {
  return Promise.resolve(false)
}
export function launchAdTestSuite() {}
