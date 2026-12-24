// 사람(NPC) 말 걸기 공용: 누르면 말풍선 (친해졌으면 속 얘기부터), 꾹 누르면 친해지기 창은 부르는 쪽이 연다.

import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { RANKS, rankOf } from '../game/castle'
import type { FolkTalk } from '../game/folk'
import type { PersonId } from '../game/friends'
import { medalOf } from '../game/medal'
import { personLine, personName } from '../game/people'
import { callOf } from '../game/shop'
import type { FarmGame } from '../game/useFarmGame'
import T from './T'

/** 지금 게임 상태로 만든 말 거리 (날씨 · 계절 · 훈장 · 작위 · 이름 · 호칭). */
export function talkOf(g: FarmGame): FolkTalk {
  const rank = rankOf(g.extras.castle.favor)
  const medals = g.extras.medals
  return {
    season: g.season,
    rain: g.rain,
    weather: g.weather,
    honor: medals.length ? medalOf(medals[medals.length - 1]).name : undefined,
    rank: rank >= 1 ? RANKS[rank].title : undefined,
    name: g.extras.profile?.name,
    call: callOf(g.extras.profile),
  }
}

/** 말풍선 상태와 말 걸기. 3.2초 뒤에 사라진다. */
export function useTalk(g: FarmGame, id: PersonId) {
  const [say, setSay] = useState<{ text: string; n: number } | null>(null)
  useEffect(() => {
    if (!say) return
    const t = setTimeout(() => setSay(null), 3200)
    return () => clearTimeout(t)
  }, [say])
  const speak = () => {
    const { text, tell } = personLine(id, g.extras.friends[id], talkOf(g), say?.text)
    if (tell) g.tellLine(id)
    setSay((s) => ({ text, n: (s?.n ?? 0) + 1 }))
    return text
  }
  return { say, speak }
}

export function Bubble({ id, text, n, width = 150 }: { id: PersonId; text: string; n: number; width?: number }) {
  return (
    <View key={n} style={[styles.say, { width, left: 16 - width / 2 }]} pointerEvents="none" accessibilityLiveRegion="polite">
      <T bold style={styles.name}>{personName(id)}</T>
      <T style={styles.text}>{text}</T>
    </View>
  )
}

const styles = StyleSheet.create({
  say: { position: 'absolute', bottom: '100%', marginBottom: 6, paddingHorizontal: 6, paddingVertical: 4, backgroundColor: '#fff9e9', borderWidth: 2, borderColor: '#4a2a2c', zIndex: 10 },
  name: { fontSize: 9, lineHeight: 12, color: '#a0603a' },
  text: { fontSize: 11, lineHeight: 15, color: '#4a2a2c' },
})
