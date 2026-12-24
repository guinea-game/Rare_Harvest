// 휴대폰 알림: 게임을 닫아 두면 할 일이 쌓였을 때 알려 준다. 게임을 열면 예약을 모두 지운다.
// 게임 시간은 잠을 자야 흐르므로, 닫을 때 남아 있는 할 일을 몇 시간 뒤에 한 번 알리고, 매일 저녁엔 출석을 알린다.

import * as Notifications from 'expo-notifications'
import { AndroidImportance } from 'expo-notifications'
import { Platform } from 'react-native'
import { getSound } from './sound'

const CHANNEL = 'farm'
/** 닫은 뒤 이만큼 지나면 쌓인 할 일을 알린다. */
const LATER_S = 3 * 60 * 60
/** 매일 저녁 출석 알림 시각. */
const EVENING = { hour: 19, minute: 0 }

const native = Platform.OS !== 'web'
if (native) {
  Notifications.setNotificationHandler({
    // 게임을 켜 둔 동안엔 띄우지 않는다 (어차피 열면 다 지우지만, 혹시 남은 게 울리지 않게).
    handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: false, shouldPlaySound: false, shouldSetBadge: false }),
  })
}

let ready: Promise<boolean> | null = null

/** 채널을 만들고 권한을 묻는다 (안드로이드 13 은 채널이 있어야 권한 창이 뜬다). 한 번만. */
export function askNotify() {
  if (!native) return Promise.resolve(false)
  ready ??= (async () => {
    try {
      if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync(CHANNEL, { name: '농장 소식', importance: AndroidImportance.DEFAULT })
      const now = await Notifications.getPermissionsAsync()
      if (now.granted) return true
      if (!now.canAskAgain) return false
      return (await Notifications.requestPermissionsAsync()).granted
    } catch {
      return false
    } finally {
      ready = null
    }
  })()
  return ready
}

/** 게임을 닫을 때 알릴 거리. */
export type Pending = { crops: number; traps: number; machines: number; pals: number; letter: boolean }

export function laterText(p: Pending) {
  const bits = [
    p.crops ? `거둘 작물 ${p.crops}개` : '',
    p.traps ? `물고기 든 통발 ${p.traps}개` : '',
    p.machines ? `다 만든 풍차 기계 ${p.machines}대` : '',
    p.pals ? '동료가 만든 음식' : '',
    p.letter ? '왕실 편지' : '',
  ].filter(Boolean)
  return bits.length ? `${bits.join(', ')}이(가) 기다리고 있어요.` : null
}

export async function cancelNotify() {
  if (!native) return
  try {
    await Notifications.cancelAllScheduledNotificationsAsync()
    await Notifications.dismissAllNotificationsAsync()
  } catch {}
}

/** 지운 뒤 새로 예약한다: 쌓인 할 일 (있으면) + 매일 저녁 출석. */
export async function scheduleNotify(p: Pending) {
  if (!native) return
  await cancelNotify()
  if (!getSound().notify) return
  try {
    if (!(await Notifications.getPermissionsAsync()).granted) return
    const body = laterText(p)
    if (body)
      await Notifications.scheduleNotificationAsync({
        content: { title: '농장에 할 일이 생겼어요 🌱', body },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: LATER_S, channelId: CHANNEL },
      })
    await Notifications.scheduleNotificationAsync({
      content: { title: '오늘의 출석 보상 🎁', body: '하늘섬 농장에 들러 출석 보상을 받아 가세요!' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, ...EVENING, channelId: CHANNEL },
    })
  } catch {}
}
