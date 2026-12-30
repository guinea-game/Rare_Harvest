import { Breeze } from './Breeze'
import type { ReactNode } from 'react'
import { met } from '../game/crowd'
import { Above, WorldHost } from './Above'
import { FOLK_LEVEL, PLAZA_SHOP_LEVEL } from '../game/world'
import { Image } from 'expo-image'
import { personLine } from '../game/people'
import type { Friend, PersonId } from '../game/friends'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated'
import { folk, loops, type FolkId, plazaArtOf, plazaCoins, plazaFesta, plazaLife, type Scene } from '../assets'
import { IsleFront, useIsleLook, useNpc } from './IsleLook'
import type { SkinId } from '../game/shop'
import { FOLK_ERRAND, FOLK_LINES, folkLine, type Errand, type FolkTalk } from '../game/folk'
import type { FarmGame } from '../game/useFarmGame'
import { Modal } from './Orchard'
import { YellowButton } from './panels/Panels'
import Sprite from './Sprite'
import { PlazaBalloon, needName, needSprite } from './SkyIsles'
import { PX, snap } from '../theme'
import { Butterflies, SkyLife } from './Ambience'
import Backdrop, { backdropFrame } from './Backdrop'
import { Walker } from './Farmyard'
import { ROUTES } from './routes'
import { PixelStrip } from './PixelStrip'
import T from './T'
import WishBurst, { WishAura, type Aura, type Burst } from './WishBurst'
import { useLoop } from './useLoop'

const FOLK_W = 16 * PX
const FOLK_H = 24 * PX
/** 광장 사람들: 발 높이 y 에서 x0 ↔ x1 을 오가거나 (ms 한 바퀴), x1 이 없으면 제자리에서 손짓한다. 배경 그림 기준. */
type Person = { id: FolkId; x0: number; x1?: number; y: number; ms: number; phase: number; left?: boolean }
const PEOPLE: Person[] = [
  { id: 'guard', x0: 216, y: 136, ms: 900, phase: 0 },
  { id: 'guard', x0: 264, y: 136, ms: 900, phase: 0.5, left: true },
  { id: 'knight', x0: 194, x1: 286, y: 150, ms: 17000, phase: 0.1 },
  { id: 'merchant', x0: 196, x1: 284, y: 153, ms: 21000, phase: 0.62 },
  { id: 'child', x0: 104, x1: 138, y: 180, ms: 7000, phase: 0.3 },
  { id: 'mage', x0: 340, x1: 376, y: 184, ms: 13000, phase: 0.75 },
  { id: 'smith', x0: 331, y: 169, ms: 700, phase: 0 },
  { id: 'bard', x0: 290, y: 174, ms: 1000, phase: 0.2, left: true },
  { id: 'lady', x0: 198, x1: 282, y: 203, ms: 15000, phase: 0.4 },
]

/** 말풍선이 떠 있는 시간. */
const SAY_MS = 3200

/** 부탁하는 말: {thing} 을 바라는 물건으로. */
export const errandAsk = (e: Errand) => FOLK_ERRAND[e.folk].ask.replace('{thing}', `${needName(e.need)} ${e.need.n}개`)

function Folk({ id, x0, x1, y, ms, phase, left, frame, talk, errand, heard, onErrand, onFriend, friend, onTell, mute }: Person & {
  frame: { left: number; top: number }
  talk: FolkTalk
  /** 이 사람이 부탁할 일이 있는지 (머리 위 !). */
  errand?: Errand
  /** 밖에서 띄우는 말 (부탁을 들어준 뒤 고맙다는 말). */
  heard?: { text: string; n: number }
  onErrand: () => void
  /** 친해지기 창 (오늘 한 말과 함께). */
  onFriend: (id: FolkId, line: string) => void
  friend?: Friend
  onTell: (id: FolkId) => void
  /** 아직 이야기할 수 없는 레벨이면: 누르면 이걸 부르고 말하지 않는다. */
  mute?: () => void
}) {
  const npc = useNpc()
  const t = useLoop(ms, !useReducedMotion())
  const [say, setSay] = useState<{ text: string; n: number } | null>(null)
  useEffect(() => {
    if (!say) return
    const timer = setTimeout(() => setSay(null), SAY_MS)
    return () => clearTimeout(timer)
  }, [say])
  const speak = () => {
    if (mute) return mute()
    if (errand) {
      setSay((s) => ({ text: errandAsk(errand), n: (s?.n ?? 0) + 1 }))
      return onErrand()
    }
    const { text, tell } = personLine(id, friend, talk, say?.text)
    if (tell) onTell(id)
    setSay((s) => ({ text, n: (s?.n ?? 0) + 1 }))
  }
  /** 꾹 누르면 친해지기 창 (방금 한 말 또는 새 말과 함께). */
  const detail = () => (mute ? mute() : onFriend(id, say?.text ?? folkLine(id, talk)))
  const line = heard ?? say
  const walks = x1 !== undefined
  const move = useAnimatedStyle(() => {
    const u = (t.value + phase) % 1
    return { transform: [{ translateX: walks ? snap(interpolate(u, [0, 0.4, 0.5, 0.9, 1], [x0, x1, x1, x0, x0]) * PX) : x0 * PX }] }
  })
  const face = useAnimatedStyle(() => ({ transform: [{ scaleX: (walks ? (t.value + phase) % 1 >= 0.5 : left) ? -1 : 1 }] }))
  const step = useAnimatedStyle(() => {
    const u = (t.value + phase) % 1
    const still = !walks || (u > 0.4 && u < 0.5) || u > 0.9
    const f = still ? 4 + (Math.floor(walks ? (u * ms) / 500 : u * 2) % 2) : Math.floor((u * ms) / 160) % 4
    return { transform: [{ translateX: -f * FOLK_W }] }
  })
  return (
    <Animated.View pointerEvents="box-none" style={[{ position: 'absolute', left: frame.left - FOLK_W / 2, top: frame.top + y * PX - FOLK_H, width: FOLK_W, height: FOLK_H }, { zIndex: y }, move]}>
      <Pressable onPress={speak} onLongPress={detail} delayLongPress={400} hitSlop={8} accessibilityRole="button" accessibilityLabel={`${FOLK_LINES[id].name}에게 말 걸기`} accessibilityHint="꾹 누르면 친해지기 창" style={StyleSheet.absoluteFill}>
        <View style={styles.shadow} />
        <Animated.View style={[{ width: FOLK_W, height: FOLK_H, overflow: 'hidden' }, face]}>
          <Animated.View style={[{ width: FOLK_W * 6, height: FOLK_H }, step]}>
            <Image source={npc(`folk_${id}`, folk[id])} contentFit="fill" style={{ width: '100%', height: '100%' }} />
          </Animated.View>
        </Animated.View>
      </Pressable>
      {/* 말풍선 · 느낌표는 섬 맨 위 층에 그린다. */}
      <Above style={[{ left: frame.left - FOLK_W / 2, top: frame.top + y * PX - FOLK_H, width: FOLK_W, height: FOLK_H }, move]}>
      {errand && !line && (
        <View style={styles.bang} pointerEvents="none">
          <T bold style={styles.bangText}>!</T>
        </View>
      )}
      {line && (
        <View key={line.n} style={styles.say} pointerEvents="none" accessibilityLiveRegion="polite">
          <T bold style={styles.sayName}>{FOLK_LINES[id].name}</T>
          <T style={styles.sayText}>{line.text}</T>
          <View style={styles.sayTail} />
        </View>
      )}
      </Above>
    </Animated.View>
  )
}

export type PlazaShop = 'shop' | 'tools' | 'auction'

/** 건물 크기와 밑변 가운데 자리 (배경 그림 480×270 기준), 간판 자리 (건물 그림 안). tools/pixel-art/plaza.py 의 AT 와 같다. */
const BUILDINGS: { id: PlazaShop; label: string; w: number; h: number; x: number; y: number; sign: [number, number, number, number] }[] = [
  { id: 'auction', label: '경매장', w: 116, h: 100, x: 240, y: 134, sign: [34, 30, 48, 13] },
  { id: 'shop', label: '상점', w: 84, h: 78, x: 142, y: 169, sign: [22, 20, 40, 13] },
  { id: 'tools', label: '도구상점', w: 84, h: 83, x: 338, y: 169, sign: [22, 26, 40, 13] },
]

const FESTA = { 봄: 'spring', 여름: 'summer', 가을: 'autumn', 겨울: 'winter' } as const

/** 광장섬: 건물을 누르면 가게 창이 열린다. 분수 앞 장식은 계절마다 바뀐다. */
export default function Plaza({ rain, scene, cx, cy, skin, onOpen, fishery, season, coins, burst, aura, wishPrice, onWish, castle, balloon, onBalloon, honor, weather = null, errand, heard, onErrand, onFriend, friends, onTell, rank, rankTitle, farmerName, call, level, onLocked, fame, children }: {
  /** 명성: 광장 사람은 명성이 오를수록 하나둘 나온다. */
  fame: number
  /** 명성으로 온 다른 사람들 (광장 사람과 같은 층에 그린다). */
  children?: ReactNode
  rain: boolean
  scene: Scene
  cx: number
  cy: number
  skin: SkinId
  onOpen: (id: PlazaShop) => void
  /** 농부 레벨: 건물 · 사람들이 레벨마다 하나씩 열린다. */
  level: number
  /** 아직 안 열린 걸 눌렀을 때 (알림 문구). */
  onLocked: (text: string) => void
  /** 어장섬으로 다리를 놓았는지. */
  fishery: boolean
  season: string
  /** 오늘 소원 분수에 동전을 던졌는지. */
  /** 분수 바닥에 쌓인 동전 단계 (0~3). */
  coins: number
  /** 대박 때 분수에서 샘솟는 금화 · 보석. */
  burst: Burst | null
  /** 고급 작물 · 기력 · 내일 희귀 등급 소원 때 분수를 감싸는 빛. */
  aura: Aura | null
  /** 지금 소원 값 (G). */
  wishPrice: number
  onWish: () => void
  /** 성섬행 열기구 표를 샀는지. */
  castle: boolean
  /** 성섬 열기구가 보이는지 (성섬 레벨이 되기 전에는 없다). */
  balloon: boolean
  /** 가장 높은 훈장 이름 (없으면 없음). */
  honor?: string
  /** 왕궁 작위 단계와 이름: 사람들이 작위로 부른다. */
  rank?: number
  rankTitle?: string
  farmerName?: string
  call?: string
  onBalloon: () => void
  /** 오늘의 특별한 날씨: 사람들이 그 얘기를 한다. */
  weather?: FolkTalk['weather']
  /** 광장 사람의 부탁과, 들어준 뒤 그 사람이 하는 말. */
  errand: Errand | null
  heard: { folk: FolkId; text: string; n: number } | null
  onErrand: () => void
  onFriend: (id: FolkId, line: string) => void
  friends: Partial<Record<PersonId, Friend>>
  onTell: (id: FolkId) => void
}) {
  /** 같은 차림이 둘이면 앞사람이 말한다. */
  const first = (id?: FolkId) => (id ? PEOPLE.findIndex((p) => p.id === id) : -1)
  const asker = first(errand?.folk)
  const thanker = first(heard?.folk)
  const talk: FolkTalk = { season, rain, weather, honor, rank: rank && rank >= 1 ? rankTitle : undefined, name: farmerName, call }
  const mute = level < FOLK_LEVEL ? () => onLocked(`광장 사람들과는 Lv.${FOLK_LEVEL}부터 이야기할 수 있어요.`) : undefined
  const festa = FESTA[season as keyof typeof FESTA] ?? 'spring'
  const frame = backdropFrame(cx, cy)
  const { theme } = useIsleLook()
  const art = plazaArtOf(theme, scene === 'winter')
  /** 배경 그림의 (x, y)를 밑동으로 하는 자리. */
  // 던진 동전 (누를 때마다 하나씩 날아가 퐁당).
  const [tosses, setTosses] = useState<number[]>([])
  const at = (x: number, y: number, aw: number, ah: number) => ({ position: 'absolute', left: frame.left + (x - aw / 2) * PX, top: frame.top + (y - ah) * PX, width: aw * PX, height: ah * PX, zIndex: y }) as const
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Backdrop island="plaza" scene={scene} cx={cx} cy={cy} open={{ right: fishery }} />
      <View style={frame} pointerEvents="none">
        <SkyLife rain={rain} />
        <IsleFront island="plaza" />
        <Breeze island="plaza" scene={scene} rain={rain} />
      </View>
      <Walker cx={cx} cy={cy} route={ROUTES.plaza} skin={skin} />
      <WorldHost />
      {BUILDINGS.map((b) => {
        const need = PLAZA_SHOP_LEVEL[b.id]
        const shut = level < need
        return (
        <Pressable
          key={b.id}
          onPress={() => (shut ? onLocked(`${b.label}은 Lv.${need}에 문을 열어요.`) : onOpen(b.id))}
          accessibilityRole="button"
          accessibilityLabel={shut ? `${b.label}, Lv.${need}에 열림` : b.label}
          style={({ pressed }) => [at(b.x, b.y, b.w, b.h), pressed && { transform: [{ translateY: 2 }] }]}
        >
          <Image source={art[b.id]} contentFit="fill" style={StyleSheet.absoluteFill} pointerEvents="none" />
          {b.id === 'tools' && <PixelStrip {...plazaLife.fire} loop style={{ position: 'absolute', left: 17 * PX, top: 61 * PX }} />}
          <View style={[styles.sign, { left: b.sign[0] * PX, top: b.sign[1] * PX, width: b.sign[2] * PX, height: b.sign[3] * PX }]}>
            <T bold numberOfLines={1} style={styles.signText}>{shut ? `Lv.${need}` : b.label}</T>
          </View>
        </Pressable>
        )
      })}
      <View style={[frame, styles.top]} pointerEvents="none">
        {/* 도구상점과 상점 굴뚝. */}
        <PixelStrip {...loops.smoke} loop style={{ position: 'absolute', left: 351 * PX, top: 51 * PX }} />
        <PixelStrip {...loops.smoke} loop phase={0.45} style={{ position: 'absolute', left: 156 * PX, top: 55 * PX }} />
        {!rain && scene !== 'winter' && <Butterflies />}
      </View>
      {PEOPLE.map((p, i) => p.y < 186 && met(p.id, fame) && <Folk key={i} {...p} frame={frame} talk={talk} errand={i === asker ? (errand ?? undefined) : undefined} heard={i === thanker ? (heard ?? undefined) : undefined} onErrand={onErrand} onFriend={onFriend} friend={friends[p.id]} onTell={onTell} mute={mute} />)}
      {balloon && <View style={[StyleSheet.absoluteFill, styles.top]} pointerEvents="box-none"><PlazaBalloon x={frame.left + 418 * PX} y={frame.top + 96 * PX} open={castle} onPress={onBalloon} /></View>}
      {/* 소원 빛 무리는 분수 뒤에서 퍼진다. */}
      <View style={[StyleSheet.absoluteFill, { zIndex: 185 }]} pointerEvents="none"><WishAura aura={aura} cx={frame.left + 240 * PX} cy={frame.top + 168 * PX} w={96 * PX} h={56 * PX} /></View>
      <Image source={art.fountain} contentFit="fill" style={at(240, 186, 64, 48)} pointerEvents="none" />
      {coins > 0 && <Image source={plazaCoins[Math.min(3, coins) - 1]} contentFit="fill" style={at(240, 186, 64, 48)} pointerEvents="none" />}
      {theme === 'west' && <PixelStrip {...plazaLife.water} loop style={at(240, 186, 64, 48)} />}
      {/* 화단은 분수와 같은 깊이: 앞을 걷는 귀부인을 가리지 않게. */}
      <Image source={plazaFesta[festa]} contentFit="fill" style={[at(240, 208, 56, 28), { zIndex: 186 }]} pointerEvents="none" />
      <View style={[StyleSheet.absoluteFill, styles.top]} pointerEvents="none"><WishBurst burst={burst} x0={frame.left + 240 * PX} y0={frame.top + 141 * PX} /></View>
      <View style={[StyleSheet.absoluteFill, styles.top]} pointerEvents="none">
        {tosses.map((id) => <CoinToss key={id} x={frame.left + 240 * PX} y0={frame.top + 236 * PX} y1={frame.top + 162 * PX} />)}
      </View>
      <Pressable onPress={() => { const id = Date.now(); setTosses((t) => [...t.slice(-3), id]); onWish() }} accessibilityRole="button" accessibilityLabel={`소원 ${theme === 'west' ? '분수' : '우물'}, 동전 던지기 ${wishPrice}G`} style={[at(240, 184, 56, 40), styles.top]}>
        <View style={[styles.tag, { backgroundColor: '#2c6a94' }]} pointerEvents="none">
          <T bold numberOfLines={1} style={styles.tagText}>소원 {wishPrice}G</T>
        </View>
      </Pressable>
      {PEOPLE.map((p, i) => p.y >= 186 && met(p.id, fame) && <Folk key={i} {...p} frame={frame} talk={talk} errand={i === asker ? (errand ?? undefined) : undefined} heard={i === thanker ? (heard ?? undefined) : undefined} onErrand={onErrand} onFriend={onFriend} friend={friends[p.id]} onTell={onTell} mute={mute} />)}
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  /** 사람 · 분수보다 늘 위 (연기 · 버튼 · 열기구). */
  top: { zIndex: 1000 },
  bang: { position: 'absolute', bottom: FOLK_H + 2, left: FOLK_W / 2 - 8, width: 16, height: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffcc40', borderWidth: 2, borderColor: '#4a2a2c' },
  bangText: { fontSize: 12, lineHeight: 14, color: '#4a2a2c' },
  errandRow: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'stretch', paddingHorizontal: 8, paddingVertical: 4, backgroundColor: '#fff3d6', borderWidth: 2, borderColor: '#d6c39a' },
  say: { position: 'absolute', bottom: FOLK_H + 6, left: FOLK_W / 2 - 75, width: 150, paddingHorizontal: 6, paddingVertical: 4, backgroundColor: '#fff9e9', borderWidth: 2, borderColor: '#4a2a2c' },
  sayName: { fontSize: 9, lineHeight: 12, color: '#a0603a' },
  sayText: { fontSize: 11, lineHeight: 15, color: '#4a2a2c' },
  sayTail: { position: 'absolute', bottom: -6, left: 69, width: 8, height: 6, backgroundColor: '#4a2a2c' },
  sign: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  shadow: { position: 'absolute', left: 4 * PX, right: 4 * PX, bottom: -PX, height: 2 * PX, backgroundColor: 'rgba(74,42,44,0.25)' },
  signText: { fontSize: 13, lineHeight: 17, color: '#4a2a2c' },
  tag: { position: 'absolute', top: -14, alignSelf: 'center', paddingHorizontal: 4, paddingVertical: 1 },
  tagText: { fontSize: 10, color: '#ffffff' },
})

/** 광장 사람의 부탁: 바라는 물건과 사례. */
export function ErrandModal({ g, onGive, onClose }: { g: FarmGame; onGive: (thanks: string) => void; onClose: () => void }) {
  const e = g.extras.errand
  if (!e) return null
  const have = g.needHave(e.need)
  const ok = have >= e.need.n
  return (
    <Modal maxWidth={360} onClose={onClose}>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>{FOLK_LINES[e.folk].name}의 부탁</T>
      <T style={{ fontSize: 13, lineHeight: 19, color: '#6b5a3e', textAlign: 'center' }}>“{errandAsk(e)}”</T>
      <View style={styles.errandRow}>
        <Sprite name={needSprite(e.need)} size={24} />
        <T bold style={{ flex: 1, fontSize: 13, color: '#543b2d' }}>{needName(e.need)}</T>
        <T bold style={{ fontSize: 13, color: ok ? '#4f8a2a' : '#b0452f' }}>
          {Math.min(have, e.need.n)} / {e.need.n}
        </T>
      </View>
      <T bold style={{ fontSize: 13, color: '#5a4024' }}>사례: {e.gold}G · 명성 +3 · {e.daysLeft}일 남음</T>
      <View style={{ alignSelf: 'stretch' }}>
        <YellowButton
          label={ok ? '건네주기' : '구해 올게요'}
          onPress={() => {
            if (!ok) return onClose()
            const thanks = g.doErrand()
            if (thanks) onGive(thanks)
          }}
        />
      </View>
    </Modal>
  )
}

/** 소원 동전: 앞에서 포물선으로 날아가 분수에 퐁당, 물방울과 물결이 인다 (모두 px 조각). */
function CoinToss({ x, y0, y1 }: { x: number; y0: number; y1: number }) {
  const p = useSharedValue(0)
  useEffect(() => {
    p.value = withTiming(1, { duration: 900, easing: Easing.linear })
  }, [p])
  const coin = useAnimatedStyle(() => {
    const u = Math.min(1, p.value / 0.45)
    const y = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 46 * PX
    const spin = Math.floor(u * 10) % 2
    return { opacity: p.value < 0.45 ? 1 : 0, transform: [{ translateX: x - 2 * PX }, { translateY: Math.round(y / PX) * PX }, { scaleX: spin ? 0.5 : 1 }] }
  })
  const ring = useAnimatedStyle(() => {
    const u = (p.value - 0.45) / 0.55
    const k = Math.min(3, Math.floor(u * 4))
    const w = (6 + k * 6) * PX
    return { opacity: u > 0 && u < 1 ? 1 : 0, width: w, height: Math.round(w * 0.4 / PX) * PX, transform: [{ translateX: x - w / 2 }, { translateY: y1 - Math.round(w * 0.2 / PX) * PX }] }
  })
  return (
    <>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: 4 * PX, height: 3 * PX }, coin]}>
        <View style={{ position: 'absolute', left: 0, top: 0, width: 4 * PX, height: 2 * PX, backgroundColor: '#ffd23c' }} />
        <View style={{ position: 'absolute', left: 0, top: 0, width: PX, height: PX, backgroundColor: '#fff4b0' }} />
        <View style={{ position: 'absolute', left: 0, top: 2 * PX, width: 4 * PX, height: PX, backgroundColor: '#9a6414' }} />
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, borderWidth: PX, borderColor: '#e0f6ff' }, ring]} />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <TossDrop key={k} k={k} p={p} x={x} y={y1} />
      ))}
    </>
  )
}
function TossDrop({ k, p, x, y }: { k: number; p: SharedValue<number>; x: number; y: number }) {
  const ang = -Math.PI * (0.15 + (k / 5) * 0.7)
  const sp = (10 + (k % 3) * 4) * PX
  const a = useAnimatedStyle(() => {
    const u = (p.value - 0.45) / 0.4
    if (u <= 0 || u >= 1) return { opacity: 0 }
    return { opacity: 1, transform: [{ translateX: Math.round((x + Math.cos(ang) * sp * u) / PX) * PX }, { translateY: Math.round((y + Math.sin(ang) * sp * u + 24 * PX * u * u) / PX) * PX }] }
  })
  return <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: PX, height: (k % 2 ? 1 : 2) * PX, backgroundColor: k % 2 ? '#b8e6ff' : '#7cc8f0' }, a]} />
}
