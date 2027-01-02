import { useEffect, useState } from 'react'
import { Stack } from 'expo-router'
import { useFonts } from 'expo-font'
import * as ScreenOrientation from 'expo-screen-orientation'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { fontAssets } from '../assets'
import Bgm from '../components/Bgm'
import { loadSound } from '../game/sound'
import { loadSave } from '../game/storage'
import { colors } from '../theme'

// 스플래시는 농장 그림이 준비된 뒤 GameScreen 이 걷는다.
SplashScreen.preventAutoHideAsync().catch(() => {})

// 웹: 그림은 도트 크기로 들어 있으니 칸째로 키운다 (폰은 expo-image 패치가 한다).
if (typeof document !== 'undefined') {
  const style = document.createElement('style')
  style.textContent = 'img { image-rendering: pixelated; }'
  document.head.appendChild(style)
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets)
  const [saveLoaded, setSaveLoaded] = useState(false)

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {})
    Promise.all([loadSave(), loadSound()]).finally(() => setSaveLoaded(true))
  }, [])

  const ready = (fontsLoaded || !!fontError) && saveLoaded

  if (!ready) return null

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar hidden />
      <Bgm />
      <Stack
        screenOptions={{
          headerShown: false,
          orientation: 'landscape',
          contentStyle: { backgroundColor: colors.sky },
        }}
      />
    </GestureHandlerRootView>
  )
}
