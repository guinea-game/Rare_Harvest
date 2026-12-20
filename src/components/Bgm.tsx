import { useEffect, useState } from 'react'
import { createAudioPlayer, type AudioPlayer } from 'expo-audio'
import { bgmSound } from '../assets'

function startLoop(player: AudioPlayer) {
  player.loop = true
  player.volume = 0.5
  player.play()
}

/** 배경음악: 앱이 떠 있는 동안 계속 반복 재생. */
export default function Bgm() {
  const [player] = useState(() => createAudioPlayer(bgmSound))

  useEffect(() => {
    startLoop(player)
    return () => player.pause()
  }, [player])

  return null
}
