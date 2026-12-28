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
    // RN 0.88 에서 없어진 옛 브리지 API (RCTBridge · RCTUIManager addUIBlock) 를 쓰는 네이티브 광고 (뷰 · 매니저 · 스타일 전부) 와
    // 배너 뷰 매니저는 iOS 에서 컴파일이 안 된다. 우리는 보상형 광고만 쓰므로 pod 에서 뺀다.
    // 뷰 클래스는 React Native 가 이름으로 찾아서 (NSClassFromString) 빠져도 링크 에러는 나지 않는다.
    const specDir = path.join(c.modRequest.projectRoot, 'node_modules', 'unity-levelplay-mediation')
    for (const name of fs.existsSync(specDir) ? fs.readdirSync(specDir).filter((n) => n.endsWith('.podspec')) : []) {
      const spec = path.join(specDir, name)
      const text = fs.readFileSync(spec, 'utf8')
      if (!text.includes('exclude_files')) {
        fs.writeFileSync(spec, text.replace(/(\s*s\.source_files\s*=.*\n)/, `$1  s.exclude_files = ['ios/LevelPlayNativeAd*.mm', 'ios/LevelPlayBannerAdViewManager.mm']\n`))
      }
    }
    // 단, 새 구조 RN 은 앱을 켤 때 codegen 이 만든 컴포넌트 목록 (RCTThirdPartyComponentsProvider) 에
    // NSClassFromString(@"LevelPlayNativeAdView") 를 넣는데, 클래스가 빠져 nil 이 되면 그 자리에서 앱이 죽는다.
    // 배너 · 네이티브 광고 뷰는 쓰지 않으니 컴포넌트 목록에서도 뺀다 (pod install 의 codegen 이 이 package.json 을 읽는다).
    const pkgFile = path.join(specDir, 'package.json')
    if (fs.existsSync(pkgFile)) {
      const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'))
      if (pkg.codegenConfig?.ios?.componentProvider) {
        delete pkg.codegenConfig.ios.componentProvider
        fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + '\n')
      }
    }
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
