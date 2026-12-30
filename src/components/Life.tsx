// 섬이 살아 움직이게: 물빛 반짝임 · 깃발 · 등불 · 굴뚝 연기 · 날아가는 새, 계절 축제 꾸밈, 농장에 놀러 오는 이웃, 기력이 줄면 지는 노을.

import { TWO_VISITORS_AT } from '../game/crowd'
import { heartsOf, type Friend, type PersonId } from '../game/friends'
import { personLine } from '../game/people'
import { Image } from 'expo-image'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated'
import { festaDecor, folk, lifeLoops, loops, type FolkId, type Island } from '../assets'
import { FOLK_LINES, folkLine, type FolkTalk } from '../game/folk'
import { PX, snap } from '../theme'
import { Walker } from './Farmyard'
import { PixelStrip } from './PixelStrip'
import { ROUTES, startAt } from './routes'
import T from './T'
import { useLoop } from './useLoop'
import { useIsleLook, useNpc } from './IsleLook'

const at = (cx: number, cy: number, x: number, y: number) => ({ left: cx + (x - 240) * PX, top: cy + (y - 135) * PX })

/** 섬마다 움직이는 것: [띠, 섬 그림 위 왼쪽 위 자리, 위상]. */
const LIFE: Partial<Record<Island, { strip: keyof typeof lifeLoops | 'smoke'; x: number; y: number; phase: number }[]>> = {
  // 성섬: 새 성(원경 성 2배)은 깃발을 그림에 갖고 있어 따로 펄럭이는 깃발을 두지 않는다.
  mine: [
    { strip: 'lantern', x: 216, y: 85, phase: 0 },
    { strip: 'lantern', x: 257, y: 85, phase: 0.5 },
  ],
  village: [
    { strip: 'smoke', x: 152, y: 28, phase: 0 },
    { strip: 'smoke', x: 109, y: 108, phase: 0.4 },
    { strip: 'smoke', x: 365, y: 107, phase: 0.7 },
  ],
}

/** 테마 섬 (한옥 · 일본풍 · 중국풍 · 사막): 굴뚝 자리가 다르다 (village-scene/main.js 테마 마을의 K.chimney). */
const THEMED_LIFE: Partial<Record<Island, { strip: keyof typeof lifeLoops | 'smoke'; x: number; y: number; phase: number }[]>> = {
  village: [
    { strip: 'smoke', x: 172, y: 63, phase: 0 },
    { strip: 'smoke', x: 128, y: 139, phase: 0.4 },
    { strip: 'smoke', x: 336, y: 139, phase: 0.7 },
  ],
  mill: [{ strip: 'smoke', x: 368, y: 49, phase: 0.2 }],
}

/** 계절 축제 꾸밈 자리 (밑동 가운데). 팻말 · 다리를 피해 섬 앞 귀퉁이에 둔다. */
const FESTA: Record<Island, [number, number][]> = {
  farm: [[84, 198], [398, 198]],
  plaza: [[96, 118], [400, 190]],
  orchard: [[104, 194], [396, 194]],
  ranch: [[104, 194], [396, 194]],
  fishery: [[104, 194], [396, 194]],
  mine: [[104, 194], [396, 194]],
  mushroom: [[104, 194], [396, 194]],
  village: [[104, 194], [396, 194]],
  market: [[104, 194], [396, 194]],
  mill: [[104, 194], [396, 194]],
  castle: [[96, 190], [392, 192]],
}

/** 하늘을 가로질러 날아가는 새 한 마리. */
function Bird({ cx, cy, y, ms, phase }: { cx: number; cy: number; y: number; ms: number; phase: number }) {
  const t = useLoop(ms, !useReducedMotion())
  const fly = useAnimatedStyle(() => ({ transform: [{ translateX: snap(((t.value + phase) % 1) * 560 * PX) }, { translateY: snap(Math.sin(t.value * 20) * 2) }] }))
  const p = at(cx, cy, -40, y)
  return (
    <Animated.View style={[{ position: 'absolute', left: p.left, top: p.top }, fly]} pointerEvents="none">
      <PixelStrip {...loops.bird} loop phase={phase} />
    </Animated.View>
  )
}

/** 섬 위의 작은 움직임과 계절 꾸밈 (섬 그림 바로 위, 사람 · 건물 태그보다 아래에 깐다). */
export function IslandLife({ island, season, cx, cy }: { island: Island; season: string; cx: number; cy: number }) {
  const decor = festaDecor[season as keyof typeof festaDecor]
  const { theme } = useIsleLook()
  const life = theme === 'west' ? LIFE[island] : (THEMED_LIFE[island] ?? LIFE[island])
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {(life ?? []).map((l, i) => {
        const p = at(cx, cy, l.x, l.y)
        const s = l.strip === 'smoke' ? loops.smoke : lifeLoops[l.strip]
        return <PixelStrip key={i} {...s} loop phase={l.phase} style={{ position: 'absolute', left: p.left, top: p.top }} />
      })}
      {(island === 'market' || island === 'orchard' || island === 'ranch') && (
        <>
          <Bird cx={cx} cy={cy} y={34} ms={21000} phase={0} />
          <Bird cx={cx} cy={cy} y={44} ms={24000} phase={0.12} />
        </>
      )}
      {decor &&
        FESTA[island].map(([x, y], i) => {
          const p = at(cx, cy, x, y)
          return <Image key={i} source={decor.source} contentFit="fill" style={{ position: 'absolute', left: p.left - (decor.w * PX) / 2, top: p.top - decor.h * PX, width: decor.w * PX, height: decor.h * PX }} />
        })}
    </View>
  )
}

/** 농장에 놀러 온 이웃: 마음(♥)이 하나 이상인 광장 사람 중 하루에 한 명. 오솔길을 걷다가 누르면 한마디. 친한 사람이 없으면 아무도 안 온다. */
type VisitProps = { day: number; cx: number; cy: number; talk: FolkTalk; friends: Partial<Record<PersonId, Friend>>; onTell: (id: PersonId) => void; onFriend: (id: PersonId, line: string) => void }

/** 친해진(♥1 이상) 광장 사람이 농장에 놀러 온다. 명성이 높으면 둘. */
export function FarmVisitor({ fame, ...p }: VisitProps & { fame: number }) {
  const ids = (Object.keys(folk) as FolkId[]).filter((f) => heartsOf(p.friends[f]) >= 1)
  if (!ids.length) return null
  const a = (p.day * 5 + 3) % ids.length
  const b = (a + 1 + (p.day % Math.max(1, ids.length - 1))) % ids.length
  return (
    <>
      <Visitor {...p} id={ids[a]} start={4} />
      {fame >= TWO_VISITORS_AT && ids.length > 1 && b !== a && <Visitor {...p} id={ids[b]} start={1} />}
    </>
  )
}

function Visitor({ cx, cy, talk, friends, onTell, onFriend, id, start }: VisitProps & { id: FolkId; start: number }) {
  const npc = useNpc()
  const [say, setSay] = useState<{ text: string; n: number } | null>(null)
  useEffect(() => {
    if (!say) return
    const t = setTimeout(() => setSay(null), 3200)
    return () => clearTimeout(t)
  }, [say])
  const r = startAt(ROUTES.farm, start)
  return (
    <Walker cx={cx} cy={cy} route={r} sheet={npc(`folk_${id}`, folk[id])} tall={24} label={`놀러 온 ${FOLK_LINES[id].name}`} onPress={() => {
        const { text, tell } = personLine(id, friends[id], talk, say?.text)
        if (tell) onTell(id)
        setSay((s) => ({ text, n: (s?.n ?? 0) + 1 }))
      }} onLongPress={() => onFriend(id, say?.text ?? folkLine(id, talk))}>
      {say && (
        <View key={say.n} style={styles.say} pointerEvents="none">
          <T bold style={styles.sayName}>{FOLK_LINES[id].name} (놀러 옴)</T>
          <T style={styles.sayText}>{say.text}</T>
        </View>
      )}
    </Walker>
  )
}

const styles = StyleSheet.create({
  say: { position: 'absolute', bottom: 24 * PX + 6, left: 16 - 75, width: 150, paddingHorizontal: 6, paddingVertical: 4, backgroundColor: '#fff9e9', borderWidth: 2, borderColor: '#4a2a2c', zIndex: 10 },
  sayName: { fontSize: 9, lineHeight: 12, color: '#a0603a' },
  sayText: { fontSize: 11, lineHeight: 15, color: '#4a2a2c' },
})
