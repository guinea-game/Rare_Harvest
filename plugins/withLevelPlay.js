// Expo 설정 플러그인: LevelPlay 비딩 네트워크 (AdMob · Unity Ads) 어댑터와 AdMob 앱 ID.
// 대시보드에서 비딩을 켜도, 앱에 네트워크 어댑터가 없으면 그 네트워크는 입찰하지 않는다.
// AdMob 어댑터는 AndroidManifest 의 APPLICATION_ID 가 없으면 초기화하다 앱이 죽는다.
const fs = require('fs')
const path = require('path')
const { withAppBuildGradle, withAndroidManifest, withDangerousMod } = require('expo/config-plugins')

const ADMOB_ANDROID_APP_ID = 'ca-app-pub-7612859698236948~2713515866'
const DEPS = `
    // LevelPlay 비딩 네트워크 어댑터 (plugins/withLevelPlay.js)
    implementation 'com.google.android.gms:play-services-appset:16.0.2'
    implementation 'com.google.android.gms:play-services-ads-identifier:18.0.1'
    implementation 'com.unity3d.ads-mediation:unityads-adapter:5.+'
    implementation 'com.unity3d.ads:unity-ads:4.+'
    implementation 'com.unity3d.ads-mediation:admob-adapter:5.21.0'
`

// iOS: 같은 두 네트워크의 CocoaPods 어댑터 (AdMob 앱 ID 는 app.json 의 ios.infoPlist.GADApplicationIdentifier).
const PODS = `
  # LevelPlay 비딩 네트워크 어댑터 (plugins/withLevelPlay.js)
  pod 'IronSourceAdMobAdapter'
  pod 'IronSourceUnityAdsAdapter'
`

module.exports = function withLevelPlay(config) {
  config = withDangerousMod(config, ['ios', (c) => {
    const file = path.join(c.modRequest.platformProjectRoot, 'Podfile')
    if (fs.existsSync(file)) {
      const src = fs.readFileSync(file, 'utf8')
      if (!src.includes('IronSourceAdMobAdapter')) fs.writeFileSync(file, src.replace(/(target ['"][^'"]+['"] do\n)/, `$1${PODS}`))
    }
    return c
  }])
  config = withAppBuildGradle(config, (c) => {
    if (!c.modResults.contents.includes('unityads-adapter')) {
      c.modResults.contents = c.modResults.contents.replace(/dependencies\s*\{/, (m) => m + DEPS)
    }
    return c
  })
  return withAndroidManifest(config, (c) => {
    const manifest = c.modResults.manifest
    manifest['uses-permission'] = manifest['uses-permission'] ?? []
    if (!manifest['uses-permission'].some((p) => p.$['android:name'] === 'android.permission.ACCESS_NETWORK_STATE')) {
      manifest['uses-permission'].push({ $: { 'android:name': 'android.permission.ACCESS_NETWORK_STATE' } })
    }
    const app = manifest.application?.[0]
    if (app) {
      app['meta-data'] = app['meta-data'] ?? []
      if (!app['meta-data'].some((m) => m.$['android:name'] === 'com.google.android.gms.ads.APPLICATION_ID')) {
        app['meta-data'].push({ $: { 'android:name': 'com.google.android.gms.ads.APPLICATION_ID', 'android:value': ADMOB_ANDROID_APP_ID } })
      }
    }
    return c
  })
}
