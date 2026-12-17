import { useEffect, useState } from 'react'
import { Stack } from 'expo-router'
import { useFonts } from 'expo-font'
import * as ScreenOrientation from 'expo-screen-orientation'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { fontAssets } from '../assets'
import { loadSave } from '../game/storage'
import { colors } from '../theme'

SplashScreen.preventAutoHideAsync().catch(() => {})

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets)
  const [saveLoaded, setSaveLoaded] = useState(false)

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {})
    loadSave().finally(() => setSaveLoaded(true))
  }, [])

  const ready = (fontsLoaded || !!fontError) && saveLoaded

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {})
  }, [ready])

  if (!ready) return null

  return (
    <>
      <StatusBar hidden />
      <Stack
        screenOptions={{
          headerShown: false,
          orientation: 'landscape',
          contentStyle: { backgroundColor: colors.sky },
        }}
      />
    </>
  )
}
