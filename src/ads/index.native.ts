// 보상형 광고: Unity LevelPlay (비딩 미디에이션). 앱 키 · 광고 단위 ID 는 platform.ironsrc.com 에서 받는다.
// 키가 아직 없으면 (TODO) SDK 를 건드리지 않고, 광고는 "불러올 수 없음" 으로 끝난다.
import { AppState, Platform } from 'react-native'
import { LevelPlay, LevelPlayInitRequest, LevelPlayInterstitialAd, LevelPlayPrivacySettings, LevelPlayRewardedAd } from 'unity-levelplay-mediation'
import { PermissionStatus, requestTrackingPermissionsAsync } from 'expo-tracking-transparency'

export type AdResult = 'earned' | 'dismissed' | 'failed'

/** platform.ironsrc.com 의 앱 키 · 보상형 광고 단위 ID (Android · iOS 따로). */
const APP_KEY = Platform.select({ ios: '2b04a09c5', default: '2afe475a5' })!
const REWARDED_UNIT = Platform.select({ ios: 'scffmc0x9gsle2ja', default: 'xqxgv7i9nif1u0y1' })!
const READY = !APP_KEY.startsWith('TODO') && !REWARDED_UNIT.startsWith('TODO')
/** 전면 (인터스티셜) 광고 단위 ID (interstitial_weekly). */
const INTERSTITIAL_UNIT = Platform.select({ ios: '7wu7a4v83yjkxont', default: 'fnip7zfog6oy3sm4' })!
/** 배너 광고 단위 ID (320x50). 아직 화면에 띄우지 않는다: 배너 뷰는 iOS 빌드 문제로 pod 에서 빼 두었다 (plugins/withLevelPlay.js). */
export const BANNER_UNIT = Platform.select({ ios: '7b9nymhum8ly951l', default: '3833hebmmti9hrtg' })!
const READY_I = READY && !INTERSTITIAL_UNIT.startsWith('TODO')

/** 버튼을 누른 뒤 광고가 준비되기를 기다리는 시간. */
const LOAD_TIMEOUT_MS = 12000
/** 불러오기에 실패하면 (대개 "채울 광고 없음") 이 간격으로 다시 불러 둔다. */
const RETRY_MS = [5000, 15000, 30000, 60000]

let adsRemoved = false
/** 광고 제거를 샀으면 광고 없이 바로 보상. */
export function setAdsRemoved(removed: boolean) {
  adsRemoved = removed
}

let ad: LevelPlayRewardedAd | null = null
let initPromise: Promise<boolean> | null = null
let initOk = false
let loading = false
let failures = 0
let retry: ReturnType<typeof setTimeout> | null = null
let showing = false
let earned = false
let waitReady: ((ready: boolean) => void) | null = null
let onClosed: ((r: AdResult) => void) | null = null

/** 광고가 떠 있는 동안 배경음 · 게임을 멈추려고 듣는다. */
const listeners = new Set<(showing: boolean) => void>()
export function subscribeAdShowing(f: (showing: boolean) => void) {
  listeners.add(f)
  return () => {
    listeners.delete(f)
  }
}
const setShowing = (v: boolean) => {
  showing = v
  listeners.forEach((f) => f(v))
}

/** iOS: 광고 SDK 를 켜기 전에 추적 허용 (ATT) 을 묻는다. 앱이 막 켜지는 순간엔 팝업이 안 뜨고 넘어갈 때가 있어, 앱이 활성화된 뒤 몇 번 다시 묻는다.
 *  끝내 정해지지 않으면 이번 실행에선 SDK 를 켜지 않는다 (광고 도중 SDK 가 스스로 다시 물어 화면이 멈추는 것을 막는다). */
async function askTracking(): Promise<boolean> {
  if (Platform.OS !== 'ios') return true
  for (let i = 0; i < 3; i++) {
    if (AppState.currentState !== 'active') await new Promise<void>((r) => { const sub = AppState.addEventListener('change', (s) => { if (s === 'active') { sub.remove(); r() } }) })
    const { status } = await requestTrackingPermissionsAsync().catch(() => ({ status: PermissionStatus.UNDETERMINED }))
    if (status !== PermissionStatus.UNDETERMINED) return true
    await new Promise((r) => setTimeout(r, 1200))
  }
  return false
}

function load() {
  if (!initOk || !ad || loading) return
  if (retry) clearTimeout(retry)
  retry = null
  loading = true
  ad.loadAd()
}

export function initAds(): Promise<boolean> {
  if (!READY) return Promise.resolve(false)
  if (initPromise) return initPromise
  ad = new LevelPlayRewardedAd(REWARDED_UNIT)
  ad.setListener({
    onAdLoaded: () => {
      loading = false
      failures = 0
      waitReady?.(true)
    },
    onAdLoadFailed: () => {
      loading = false
      failures += 1
      retry = setTimeout(load, RETRY_MS[Math.min(failures, RETRY_MS.length) - 1])
    },
    onAdDisplayed: () => {},
    onAdRewarded: () => {
      earned = true
    },
    onAdClosed: () => {
      setShowing(false)
      const done = onClosed
      onClosed = null
      done?.(earned ? 'earned' : 'dismissed')
      load()
    },
    onAdDisplayFailed: () => {
      setShowing(false)
      const done = onClosed
      onClosed = null
      done?.(earned ? 'earned' : 'failed')
      load()
    },
  })
  initPromise = askTracking()
    .then((ok) => (ok ? Promise.all([LevelPlayPrivacySettings.setCOPPA(false), LevelPlayPrivacySettings.setCCPA(false)]).catch(() => null).then(() => true) : false))
    .then(
      (ok) =>
        !ok ? false : new Promise<boolean>((resolve) => {
          LevelPlay.init(LevelPlayInitRequest.builder(APP_KEY).build(), { onInitSuccess: () => resolve(true), onInitFailed: () => resolve(false) })
        }),
    )
    .catch(() => false)
  initPromise.then((ok) => {
    initOk = ok
    if (!ok) return
    load()
    if (READY_I) {
      inter = new LevelPlayInterstitialAd(INTERSTITIAL_UNIT)
      inter.setListener({
        onAdLoaded: () => {
          interFails = 0
        },
        onAdLoadFailed: () => {
          interFails += 1
          setTimeout(() => inter?.loadAd(), RETRY_MS[Math.min(interFails, RETRY_MS.length) - 1])
        },
        onAdDisplayed: () => {},
        onAdClosed: () => {
          setShowing(false)
          interDone?.()
          interDone = null
          inter?.loadAd()
        },
        onAdDisplayFailed: () => {
          setShowing(false)
          interDone?.()
          interDone = null
          inter?.loadAd()
        },
      })
      inter.loadAd()
    }
    // 오래 백그라운드에 있다 돌아오면 미리 불러 둔 광고가 만료됐을 수 있다.
    AppState.addEventListener('change', (s) => {
      if (s === 'active' && !showing) ad?.isAdReady().then((r) => !r && load())
    })
  })
  return initPromise
}

async function ready(timeout: number): Promise<boolean> {
  if (!ad) return false
  if (await ad.isAdReady()) return true
  load()
  return new Promise((resolve) => {
    const timer = setTimeout(() => finish(false), timeout)
    const finish = (r: boolean) => {
      clearTimeout(timer)
      waitReady = null
      resolve(r)
    }
    waitReady = finish
  })
}

/** 보상형 광고 한 편. earned: 끝까지 봐서 보상, dismissed: 중간에 닫음, failed: 불러오지 못함. */
export async function showRewardedAd(): Promise<AdResult> {
  if (adsRemoved) return 'earned'
  if (showing || !READY) return 'failed'
  showing = true                       // 두 번 눌러도 광고가 겹쳐 뜨지 않게 먼저 잡는다
  if (!(await initAds()) || !(await ready(LOAD_TIMEOUT_MS))) {
    showing = false
    return 'failed'
  }
  earned = false
  return new Promise<AdResult>((resolve) => {
    onClosed = resolve
    setShowing(true)
    ad!.showAd()
  })
}

let inter: LevelPlayInterstitialAd | null = null
let interFails = 0
let interDone: (() => void) | null = null
/** 전면 광고 한 편 (보상 없음). 준비가 안 됐으면 건너뛴다. 띄웠으면 true. */
export async function showInterstitial(): Promise<boolean> {
  if (adsRemoved || !READY_I || showing || !inter) return false
  if (!(await inter.isAdReady().catch(() => false))) {
    inter.loadAd()
    return false
  }
  return new Promise<boolean>((resolve) => {
    interDone = () => resolve(true)
    setShowing(true)
    inter!.showAd()
  })
}

/** 개발용: LevelPlay 테스트 화면 (가짜 광고로 연동 확인). */
export function launchAdTestSuite() {
  initAds().then((ok) => {
    if (ok) LevelPlay.launchTestSuite()
  })
}
