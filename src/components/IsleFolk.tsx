// 어장 낚시꾼 · 광산 광부: 섬이 덜 심심하게 돌아다니는 사람들. 사람이니 누르면 말하고, 꾹 누르면 친해지기 창.

import { Above } from './Above'
import { Image } from 'expo-image'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated'
import { isleFolk } from '../assets'
import type { PersonId } from '../game/friends'
import { personName } from '../game/people'
import type { FarmGame } from '../game/useFarmGame'
import { PX, snap } from '../theme'
import { Walker } from './Farmyard'
import { ROUTES, startAt } from './routes'
import { Bubble, useTalk } from './Talk'
import { useLoop } from './useLoop'

const FW = 16 * PX
const FH = 24 * PX
type Friendly = { g: FarmGame; cx: number; cy: number; onFriend: (id: PersonId, line: string) => void }

/** 물가에 서서 낚싯대를 드리운 낚시꾼 (대 끝이 까딱인다). x, y: 발 자리 (섬 그림 기준). */
export function Fisher({ g, cx, cy, onFriend, x = 118, y = 158 }: Friendly & { x?: number; y?: number }) {
  const { say, speak } = useTalk(g, 'fisher')
  const t = useLoop(1400, !useReducedMotion())
  const frame = useAnimatedStyle(() => ({ transform: [{ translateX: -(t.value < 0.5 ? 4 : 5) * FW }] }))
  const box = { position: 'absolute', left: snap(cx + (x - 240) * PX - FW / 2), top: snap(cy + (y - 135) * PX - FH), width: FW, height: FH } as const
  return (
    <View style={[box, { zIndex: y }]}>
      <Pressable onPress={speak} onLongPress={() => onFriend('fisher', say?.text ?? speak())} delayLongPress={400} hitSlop={10} accessibilityRole="button" accessibilityLabel={`${personName('fisher')}에게 말 걸기`} style={StyleSheet.absoluteFill}>
        <View style={styles.shadow} />
        <View style={{ width: FW, height: FH, overflow: 'hidden' }}>
          <Animated.View style={[{ width: FW * 6, height: FH }, frame]}>
            <Image source={isleFolk.fisher} contentFit="fill" style={{ width: '100%', height: '100%' }} />
          </Animated.View>
        </View>
      </Pressable>
      <Above style={box}>{say && <Bubble id="fisher" text={say.text} n={say.n} />}</Above>
    </View>
  )
}

/** 광산 앞마당을 걷다가 멈추면 곡괭이질하는 광부. */
function MinerWalker({ g, cx, cy, onFriend, id, start }: Friendly & { id: 'miner' | 'foreman'; start: number }) {
  const { say, speak } = useTalk(g, id)
  return (
    <Walker cx={cx} cy={cy} route={startAt(ROUTES.mine, start)} sheet={isleFolk[id]} tall={24} label={personName(id)} onPress={speak} onLongPress={() => onFriend(id, say?.text ?? speak())}>
      {say && <Bubble id={id} text={say.text} n={say.n} />}
    </Walker>
  )
}

export function Miners(p: Friendly) {
  return (
    <>
      <MinerWalker {...p} id="miner" start={3} />
      <MinerWalker {...p} id="foreman" start={6} />
    </>
  )
}

const styles = StyleSheet.create({
  shadow: { position: 'absolute', left: FW * 0.2, right: FW * 0.2, bottom: -PX, height: 2 * PX, borderRadius: PX, backgroundColor: 'rgba(40,30,30,0.25)' },
})
