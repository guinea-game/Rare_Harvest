import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createAudioPlayer, type AudioPlayer } from 'expo-audio'
import { bgmSound, bgmWinter } from '../assets'
import { subscribeAdShowing } from '../ads'
import { VOLUME_STEPS, useSound } from '../game/sound'

/* 지금 계절이 겨울인지: 게임 화면이 알려 주고, 배경음이 따른다. */
let winter = false
const listeners = new Set<() => void>()
export function setBgmWinter(v: boolean) {
  if (v === winter) return
  winter = v
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
const getWinter = () => winter

function apply(player: AudioPlayer, music: boolean, volume: number) {
  player.loop = true
  player.volume = (volume / VOLUME_STEPS) * 0.8
  if (music) player.play()
  else player.pause()
}
function swap(player: AudioPlayer, cold: boolean) {
  player.replace(cold ? bgmWinter : bgmSound)
}

/** 배경음악: 앱이 떠 있는 동안 반복 재생 (겨울엔 겨울 곡). 설정에서 끄거나 크기를 바꾸면 바로 따른다. */
export default function Bgm() {
  const [player] = useState(() => createAudioPlayer(bgmSound))
  const { music, volume } = useSound()
  const cold = useSyncExternalStore(subscribe, getWinter, getWinter)
  const track = useRef(false)

  useEffect(() => {
    if (track.current !== cold) {
      track.current = cold
      swap(player, cold)
    }
    apply(player, music, volume)
  }, [player, music, volume, cold])
  useEffect(() => () => player.pause(), [player])
  // 광고가 떠 있는 동안은 멈췄다가, 닫히면 설정대로 다시.
  useEffect(() => subscribeAdShowing((on) => (on ? player.pause() : apply(player, music, volume))), [player, music, volume])

  return null
}
