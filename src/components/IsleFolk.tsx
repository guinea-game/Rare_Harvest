// 섬 사람들 (낚시꾼 · 광부 · 명성이 오르면 오는 사람들): 섬이 덜 심심하게 돌아다니거나 제자리에서 일한다.
// 사람이니 누르면 말하고, 꾹 누르면 친해지기 창. 명성 기준은 game/crowd.ts.

import { Above } from './Above'
import { Image } from 'expo-image'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated'
import { isleFolk } from '../assets'
import { useNpc } from './IsleLook'
import { met } from '../game/crowd'
import type { PersonId } from '../game/friends'
import { personName } from '../game/people'
import type { FarmGame } from '../game/useFarmGame'
import { PX, snap } from '../theme'
import { Walker } from './Farmyard'
import { ROUTES, startAt, type Route } from './routes'
import type { Island } from '../assets'
import { Bubble, useTalk } from './Talk'
import { useLoop } from './useLoop'

const FW = 16 * PX
const FH = 24 * PX
type Friendly = { g: FarmGame; cx: number; cy: number; onFriend: (id: PersonId, line: string) => void }

type SheetId = keyof typeof isleFolk

/** 제자리에서 일하는 사람 (그림 4 · 5칸을 번갈아). x, y: 발 자리 (섬 그림 기준). */
function Stander({ g, cx, cy, onFriend, id, x, y }: Friendly & { id: SheetId & PersonId; x: number; y: number }) {
  const npc = useNpc()
  const { say, speak } = useTalk(g, id)
  const t = useLoop(1400, !useReducedMotion())
  const frame = useAnimatedStyle(() => ({ transform: [{ translateX: -(t.value < 0.5 ? 4 : 5) * FW }] }))
  const box = { position: 'absolute', left: snap(cx + (x - 240) * PX - FW / 2), top: snap(cy + (y - 135) * PX - FH), width: FW, height: FH } as const
  return (
    <View style={[box, { zIndex: y }]}>
      <Pressable onPress={speak} onLongPress={() => onFriend(id, say?.text ?? speak())} delayLongPress={400} hitSlop={10} accessibilityRole="button" accessibilityLabel={`${personName(id)}에게 말 걸기`} style={StyleSheet.absoluteFill}>
        <View style={styles.shadow} />
        <View style={{ width: FW, height: FH, overflow: 'hidden' }}>
          <Animated.View style={[{ width: FW * 6, height: FH }, frame]}>
            <Image source={npc(`folk_${id}`, isleFolk[id])} contentFit="fill" style={{ width: '100%', height: '100%' }} />
          </Animated.View>
        </View>
      </Pressable>
      <Above style={box}>{say && <Bubble id={id} text={say.text} n={say.n} />}</Above>
    </View>
  )
}

/** 물가에 서서 낚싯대를 드리운 낚시꾼 (대 끝이 까딱인다). */
export function Fisher(p: Friendly) {
  return met('fisher', p.g.fame) ? <Stander {...p} id="fisher" x={118} y={158} /> : null
}

/** 섬 길을 걷다 쉬는 사람. */
function Roamer({ g, cx, cy, onFriend, id, route, start }: Friendly & { id: SheetId & PersonId; route: Route; start: number }) {
  const npc = useNpc()
  const { say, speak } = useTalk(g, id)
  return (
    <Walker cx={cx} cy={cy} route={startAt(route, start)} sheet={npc(`folk_${id}`, isleFolk[id])} tall={24} label={personName(id)} onPress={speak} onLongPress={() => onFriend(id, say?.text ?? speak())}>
      {say && <Bubble id={id} text={say.text} n={say.n} />}
    </Walker>
  )
}

type Spot = { id: SheetId & PersonId } & ({ start: number } | { at: [number, number] })
/** 명성이 오르면 오는 사람들의 자리. start: 섬 길의 몇 번째 갈림목에서 걷기 시작, at: 제자리 (발). */
const CROWD: Partial<Record<Island, Spot[]>> = {
  orchard: [{ id: 'marta', start: 3 }],
  ranch: [{ id: 'shepherd', start: 2 }],
  mill: [{ id: 'otto', start: 3 }],
  fishery: [{ id: 'mira', at: [300, 122] }],
  plaza: [{ id: 'luca', at: [120, 206] }, { id: 'lily', start: 5 }, { id: 'pipi', at: [362, 206] }],
  castle: [{ id: 'elsa', start: 5 }, { id: 'ahmad', at: [232, 142] }],
  mine: [{ id: 'kong', start: 1 }],
  market: [{ id: 'hanna', start: 2 }, { id: 'ben', start: 5 }],
}

/** 이 섬에 명성으로 온 사람들. */
export function Crowd({ island, all, ...p }: Friendly & { island: Island; /** 축제 날: 명성과 상관없이 다 나온다. */ all?: boolean }) {
  return (
    <>
      {(CROWD[island] ?? []).filter((s) => all || met(s.id, p.g.fame)).map((s) =>
        'at' in s ? <Stander key={s.id} {...p} id={s.id} x={s.at[0]} y={s.at[1]} /> : <Roamer key={s.id} {...p} id={s.id} route={ROUTES[island]} start={s.start} />,
      )}
    </>
  )
}

/** 광산 앞마당을 걷다가 멈추면 곡괭이질하는 광부. */
function MinerWalker({ g, cx, cy, onFriend, id, start }: Friendly & { id: 'miner' | 'foreman'; start: number }) {
  const npc = useNpc()
  const { say, speak } = useTalk(g, id)
  return (
    <Walker cx={cx} cy={cy} route={startAt(ROUTES.mine, start)} sheet={npc(`folk_${id}`, isleFolk[id])} tall={24} label={personName(id)} onPress={speak} onLongPress={() => onFriend(id, say?.text ?? speak())}>
      {say && <Bubble id={id} text={say.text} n={say.n} />}
    </Walker>
  )
}

export function Miners(p: Friendly) {
  return (
    <>
      {met('miner', p.g.fame) && <MinerWalker {...p} id="miner" start={3} />}
      {met('foreman', p.g.fame) && <MinerWalker {...p} id="foreman" start={6} />}
    </>
  )
}

const styles = StyleSheet.create({
  shadow: { position: 'absolute', left: FW * 0.2, right: FW * 0.2, bottom: -PX, height: 2 * PX, borderRadius: PX, backgroundColor: 'rgba(40,30,30,0.25)' },
})
