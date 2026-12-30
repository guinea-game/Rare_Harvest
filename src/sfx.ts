// 효과음: 짧은 소리를 미리 만들어 둔 플레이어로 바로 튼다 (자주 나는 소리는 두 개씩 돌려 겹쳐도 끊기지 않게).
// 소리 파일은 tools/sfx/make_sfx.py 가 합성한 것. 설정의 효과음 켜기 · 크기를 따른다.
import { createAudioPlayer, type AudioPlayer } from 'expo-audio'
import * as Haptics from 'expo-haptics'
import { getSound, VOLUME_STEPS } from './game/sound'

const FILES = {
  click: require('../assets/audio/sfx_click.wav'),
  open: require('../assets/audio/sfx_open.wav'),
  close: require('../assets/audio/sfx_close.wav'),
  error: require('../assets/audio/sfx_error.wav'),
  till: require('../assets/audio/sfx_till.wav'),
  dig: require('../assets/audio/sfx_dig.wav'),
  sow: require('../assets/audio/sfx_sow.wav'),
  water: require('../assets/audio/sfx_water.wav'),
  pop: require('../assets/audio/sfx_pop.wav'),
  coin: require('../assets/audio/sfx_coin.wav'),
  gem: require('../assets/audio/sfx_gem.wav'),
  buy: require('../assets/audio/sfx_buy.wav'),
  jackpot: require('../assets/audio/sfx_jackpot.wav'),
  reward: require('../assets/audio/sfx_reward.wav'),
  rare1: require('../assets/audio/sfx_rare1.wav'),
  rare2: require('../assets/audio/sfx_rare2.wav'),
  rare3: require('../assets/audio/sfx_rare3.wav'),
  rare4: require('../assets/audio/sfx_rare4.wav'),
  rare5: require('../assets/audio/sfx_rare5.wav'),
  levelup: require('../assets/audio/sfx_levelup.wav'),
  splash: require('../assets/audio/sfx_splash.wav'),
  net: require('../assets/audio/sfx_net.wav'),
  hit: require('../assets/audio/sfx_hit.wav'),
  break: require('../assets/audio/sfx_break.wav'),
  pet: require('../assets/audio/sfx_pet.wav'),
  night: require('../assets/audio/sfx_night.wav'),
}
export type Sfx = keyof typeof FILES

/** 자주 나는 소리는 플레이어 두 개를 번갈아 쓴다. */
const POOL: Partial<Record<Sfx, number>> = { click: 2, pop: 3, coin: 2, till: 2, sow: 2, water: 2, hit: 2 }
const players: Partial<Record<Sfx, AudioPlayer[]>> = {}
const turn: Partial<Record<Sfx, number>> = {}
const last: Partial<Record<Sfx, number>> = {}
/** 같은 소리가 이보다 빨리 겹치면 건너뛴다 (드래그 수확 · 연달아 들어오는 돈). */
const GAP_MS = 45

function get(name: Sfx): AudioPlayer | null {
  try {
    const list = (players[name] ??= Array.from({ length: POOL[name] ?? 1 }, () => createAudioPlayer(FILES[name])))
    const i = (turn[name] = ((turn[name] ?? -1) + 1) % list.length)
    return list[i]
  } catch {
    return null
  }
}

/** rate: 1 보다 크면 높고 빠르게 (연속 수확할수록 음이 올라간다). */
/** 버튼 · 창 소리는 소리를 꺼 둬도 손에 톡 하고 온다. */
const TAP: Partial<Record<Sfx, 'select' | 'light'>> = { click: 'select', open: 'light', close: 'select', buy: 'light' }

export function sfx(name: Sfx, rate = 1) {
  const tap = TAP[name]
  if (tap) {
    try {
      ;(tap === 'select' ? Haptics.selectionAsync() : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)).catch(() => {})
    } catch {}
  }
  const { sfx: on, volume } = getSound()
  if (!on) return
  const now = Date.now()
  if (now - (last[name] ?? 0) < GAP_MS) return
  last[name] = now
  const p = get(name)
  if (!p) return
  p.volume = (volume / VOLUME_STEPS) * 0.9
  try {
    p.shouldCorrectPitch = false
    p.setPlaybackRate(rate)
  } catch {}
  p.seekTo(0).catch(() => {})
  p.play()
}
