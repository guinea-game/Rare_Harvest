import { useEffect, useState } from 'react'
import { createAudioPlayer, type AudioPlayer } from 'expo-audio'
import { bgmSound } from '../assets'
import { VOLUME_STEPS, useSound } from '../game/sound'

function apply(player: AudioPlayer, music: boolean, volume: number) {
  player.loop = true
  player.volume = (volume / VOLUME_STEPS) * 0.8
  if (music) player.play()
  else player.pause()
}

/** 배경음악: 앱이 떠 있는 동안 반복 재생. 설정에서 끄거나 크기를 바꾸면 바로 따른다. */
export default function Bgm() {
  const [player] = useState(() => createAudioPlayer(bgmSound))
  const { music, volume } = useSound()

  useEffect(() => apply(player, music, volume), [player, music, volume])
  useEffect(() => () => player.pause(), [player])

  return null
}
