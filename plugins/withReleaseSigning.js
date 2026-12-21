// 플레이 스토어용 릴리스 서명. android 폴더를 다시 만들어도(prebuild) 서명 설정이 유지되게 한다.
// 키는 저장소 밖에 두지 않고 /rareharvest-keystore/ (git 제외) 에 둔다:
//   keystore.properties: storeFile, storePassword, keyAlias, keyPassword
// 파일이 없으면 릴리스도 디버그 키로 서명된다 (Expo 기본값 그대로).
const { withAppBuildGradle } = require('expo/config-plugins')

const MARK = '// rare-harvest release signing'

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let src = cfg.modResults.contents
    if (src.includes(MARK)) return cfg
    const load = `${MARK}
def releaseKeyDir = new File(rootDir, "../rareharvest-keystore")
def releaseKeyProps = new Properties()
def releaseKeyFile = new File(releaseKeyDir, "keystore.properties")
if (releaseKeyFile.exists()) { releaseKeyFile.withInputStream { releaseKeyProps.load(it) } }
`
    src = src.replace(/^android \{/m, `${load}\nandroid {`)
    src = src.replace(
      /signingConfigs \{\n(\s*)debug \{/,
      (m, indent) => `signingConfigs {
${indent}release {
${indent}    if (releaseKeyFile.exists()) {
${indent}        storeFile new File(releaseKeyDir, releaseKeyProps['storeFile'])
${indent}        storePassword releaseKeyProps['storePassword']
${indent}        keyAlias releaseKeyProps['keyAlias']
${indent}        keyPassword releaseKeyProps['keyPassword']
${indent}    }
${indent}}
${indent}debug {`,
    )
    // buildTypes.release 의 signingConfig 를 release 키로 (키가 없으면 debug).
    src = src.replace(/(buildTypes \{[\s\S]*?release \{[\s\S]*?)signingConfig signingConfigs\.debug/, '$1signingConfig releaseKeyFile.exists() ? signingConfigs.release : signingConfigs.debug')
    cfg.modResults.contents = src
    return cfg
  })
}
