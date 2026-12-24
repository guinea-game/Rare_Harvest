import { Image } from 'expo-image'
import { useEffect, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Animated, { Easing, FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated'
import { auctionHall, auctionTheater } from '../assets'
import { BID_MS, PEDESTALS, ROUNDS, SEATS, roundBids, type Bid } from '../game/auction'
import { ALL_GRADES, gradeId, produceName, sellPrice, type Grade, type ProduceId } from '../game/data'
import type { FarmGame } from '../game/useFarmGame'
import { colors } from '../theme'
import { GoldCounter } from './Header'
import Sprite, { GradeSprite } from './Sprite'
import T from './T'
import Trim from './Trim'
import { GradeTag, YellowButton } from './panels/Panels'

/** 그림 둘레 금테 두께. 테 안쪽이 정확히 그림 크기가 되게 상자를 테만큼 키운다 (안 그러면 그림이 줄어 자리가 어긋난다). */
const FRAME = 3
/** 경매장 그림 원본 크기 (px). 아래 자리는 모두 이 그림 기준. */
const HALL_W = 320
const HALL_H = 180
/** 진열대 가운데 x 와 쿠션 윗면 y. */
const STAND_X = [112, 160, 208]
const CUSHION_Y = 54
/** 극장 그림 원본 크기 (px). 극장 안의 자리는 모두 이 그림 기준. */
const THEATER_W = 480
const THEATER_H = 270
/** 극장: 진열대 쿠션 윗면 가운데, 진행자 연단 위 의사봉 자리, 작물 크기. */
const STAGE_X = 240
const STAGE_CUSHION_Y = 112
const GAVEL_AT = { x: 318, y: 112 }
const LOT_SIZE = 30
/**
 * 팻말을 드는 손님: 극장 그림의 객석에서 고른 머리 (auction_theater.py 가 출력한 자리). r 은 머리 반지름 — 앞줄일수록 크고 팻말도 크다.
 */
const BIDDERS: { name: string; x: number; y: number; r: number }[] = [
  { name: '깃털 모자 부인', x: 76, y: 218, r: 5 },
  { name: '보석 상인', x: 179, y: 235, r: 6.5 },
  { name: '모자 쓴 신사', x: 311, y: 235, r: 6.5 },
  { name: '이웃 마을 촌장', x: 407, y: 256, r: 8.5 },
].slice(0, SEATS)

type Item = { crop: ProduceId; grade: Exclude<Grade, 0> }
type Result = { price: number; who: string } | 'passed'
/** setup: 진열대에 올리기 · ready: 이 작물 부르기 전 · bidding: 팻말이 오르내리는 중 · done: 이 작물 끝 (낙찰/유찰) · end: 모두 끝. */
type Phase = 'setup' | 'ready' | 'bidding' | 'done' | 'end'

/** 객석 손님의 팻말: 머리 뒤에서 쇽 올라가 값을 보이고, 누르면 그 값에 판다. 앞줄일수록 크다. */
function Paddle({ who, k, bid, market, onTake }: { who: (typeof BIDDERS)[number]; k: number; bid: Bid | null; market: number; onTake: (b: Bid) => void }) {
  const y = useSharedValue(0)
  const still = useReducedMotion()
  const up = !!bid
  useEffect(() => {
    // 튀지 않고 부드럽게 올라갔다가 조용히 내려간다.
    y.value = withTiming(up ? 1 : 0, { duration: still ? 0 : up ? 260 : 180, easing: Easing.out(Easing.quad) })
  }, [up, y, still])
  const z = who.r / 5.5
  const bw = 44 * z
  const bh = 24 * z
  const stick = 14 * z
  const lift = useAnimatedStyle(() => ({ opacity: y.value > 0.05 ? 1 : 0, transform: [{ translateY: (1 - y.value) * (bh + stick) * k }] }))
  const good = bid ? bid.price >= market : false
  const pct = bid && market ? Math.round((bid.price / market - 1) * 100) : 0
  // 팻말 상자의 아래 끝을 머리 윗선에 맞춰 잘라, 팻말이 머리 뒤에서 올라오는 것처럼 보이게.
  const top = who.y - who.r * 1.1 - bh - stick
  return (
    <Pressable
      onPress={() => bid && onTake(bid)}
      disabled={!bid}
      accessibilityRole="button"
      accessibilityLabel={bid ? `${who.name} ${bid.price}G, 눌러서 팔기` : who.name}
      hitSlop={10}
      style={{ position: 'absolute', left: (who.x - bw / 2) * k, top: top * k, width: bw * k, height: (bh + stick) * k, overflow: 'hidden' }}
    >
      <Animated.View style={[{ alignItems: 'center' }, lift]} pointerEvents="none">
        <Trim corner={2} lip={3} style={[styles.board, { width: bw * k, height: bh * k, justifyContent: 'center' }, good && styles.boardGood]}>
          <T bold style={{ fontSize: 9 * z * k, color: good ? '#2f6b14' : '#a0381f' }}>{bid?.price ?? 0}G</T>
          <T bold style={{ fontSize: 6 * z * k, color: good ? '#4f8a2a' : '#b0452f' }}>{pct >= 0 ? `+${pct}%` : `${pct}%`}</T>
        </Trim>
        <View style={{ width: 2.5 * z * k, height: stick * k, backgroundColor: '#8a5a32' }} />
      </Animated.View>
    </Pressable>
  )
}

/** 낙찰 때 진행자가 의사봉을 쾅 내리친다. */
function Gavel({ k, hit }: { k: number; hit: number }) {
  const r = useSharedValue(0)
  useEffect(() => {
    if (hit) r.value = withSequence(withTiming(-50, { duration: 140 }), withSpring(0, { damping: 6, stiffness: 500 }))
  }, [hit, r])
  const a = useAnimatedStyle(() => ({ transform: [{ rotate: `${r.value}deg` }] }))
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: GAVEL_AT.x * k, top: GAVEL_AT.y * k, width: 14 * k, height: 14 * k, transformOrigin: 'bottom right' }, a]}>
      <Sprite name="gavel" size={14 * k} />
    </Animated.View>
  )
}

/**
 * 경매장 안. 진열대 셋에 창고의 고급 이상 작물을 올리고 시작하면, 한 작물씩 손님들이 팻말을 빠르게 들어 값을 부른다.
 * 시세와 비교해 마음에 드는 팻말을 누르면 그 값에 팔린다. 한 작물에 부르기는 세 번까지 (다 넘기면 유찰, 작물은 창고에 그대로).
 */
export default function AuctionRoom({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const [box, setBox] = useState({ w: 0, h: 0 })
  const k = Math.min((box.w - 16 - FRAME * 2) / HALL_W, (box.h - 16 - FRAME * 2) / HALL_H)
  const kt = Math.min((box.w - 16 - FRAME * 2) / THEATER_W, (box.h - 16 - FRAME * 2) / THEATER_H)
  const [stands, setStands] = useState<(Item | null)[]>(() => Array(PEDESTALS).fill(null))
  const [results, setResults] = useState<(Result | null)[]>(() => Array(PEDESTALS).fill(null))
  const [picking, setPicking] = useState<number | null>(null)
  const [phase, setPhase] = useState<Phase>('setup')
  const [turn, setTurn] = useState(0)
  const [round, setRound] = useState(0)
  const [bids, setBids] = useState<Bid[]>([])
  const [idx, setIdx] = useState(0)
  /** 의사봉을 내리친 횟수 (낙찰마다 하나씩). */
  const [hit, setHit] = useState(0)
  const item = phase === 'setup' ? null : stands[turn]
  const market = item ? sellPrice(item.crop, item.grade) : 0

  // 팻말이 하나씩 쇽쇽 올라간다. 다 지나가면 이번 부르기는 끝.
  useEffect(() => {
    if (phase !== 'bidding') return
    const t = setTimeout(() => {
      if (idx + 1 < bids.length) return setIdx(idx + 1)
      setRound(round + 1)
      if (round + 1 < ROUNDS) return setPhase('ready')
      setResults((r) => r.map((x, i) => (i === turn ? 'passed' : x)))
      setPhase('done')
    }, BID_MS)
    return () => clearTimeout(t)
  }, [phase, idx, bids.length, round, turn])

  /** 창고에 있는 것 중 진열대에 아직 안 올린 개수. */
  const spare = (crop: ProduceId, grade: Grade) => g.inventory[crop][grade] - stands.filter((s) => s && s.crop === crop && s.grade === grade).length
  const goods = g.produce.flatMap((crop) => ALL_GRADES.filter((gr): gr is Exclude<Grade, 0> => gr > 0 && spare(crop, gr) > 0).map((grade) => ({ crop, grade })))
  const placed = stands.filter(Boolean).length

  const put = (i: number, it: Item | null) => setStands((s) => s.map((x, j) => (j === i ? it : x)))
  /** 다음으로 경매할 진열대 (올려 둔 것만, from 부터). 없으면 -1. */
  const nextFrom = (from: number) => stands.findIndex((s, i) => i >= from && s)
  const start = () => {
    const first = nextFrom(0)
    if (first < 0 || !g.startAuction()) return
    setResults(Array(PEDESTALS).fill(null))
    setTurn(first)
    setRound(0)
    setPhase('ready')
  }
  const call = () => {
    setBids(roundBids(market))
    setIdx(0)
    setPhase('bidding')
  }
  const take = (b: Bid) => {
    if (!item || phase !== 'bidding') return
    const who = BIDDERS[b.seat].name
    if (!g.auctionSell(item.crop, item.grade, b.price, who)) return
    setResults((r) => r.map((x, i) => (i === turn ? { price: b.price, who } : x)))
    setHit((h) => h + 1)
    setPhase('done')
  }
  const next = () => {
    const n = nextFrom(turn + 1)
    if (n < 0) return setPhase('end')
    setTurn(n)
    setRound(0)
    setPhase('ready')
  }
  const again = () => {
    // 팔린 진열대는 비우고, 유찰된 작물은 그대로 둔다 (창고에 남아 있으면).
    setStands((s) => s.map((x, i) => (x && results[i] !== 'passed' ? null : x && g.inventory[x.crop][x.grade] > 0 ? x : null)))
    setResults(Array(PEDESTALS).fill(null))
    setPhase('setup')
  }
  const earned = results.reduce((n, r) => n + (r && r !== 'passed' ? r.price : 0), 0)
  const live = phase === 'bidding' ? bids[idx] : undefined
  const left = ROUNDS - round

  /** 오늘 이미 경매를 했으면 진열대 방은 닫혀 있다 (지금 진행 중인 경매는 끝까지). */
  const closed = g.auctionedToday && phase === 'setup'
  const inTheater = phase === 'ready' || phase === 'bidding' || phase === 'done'
  const result = results[turn]

  return (
    <View style={[StyleSheet.absoluteFill, styles.bg]} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {k > 0 && inTheater && item && (
        // 극장: 객석 뒤에서 본 무대. 스포트라이트 아래 진열대에 지금 작물, 객석 손님들이 팻말을 든다.
        <Animated.View key="theater" entering={FadeIn.duration(450)} style={[styles.frame, { width: THEATER_W * kt + FRAME * 2, height: THEATER_H * kt + FRAME * 2 }]} accessibilityViewIsModal>
          <Image source={auctionTheater} contentFit="fill" style={StyleSheet.absoluteFill} />
          <View pointerEvents="none" style={{ position: 'absolute', left: (STAGE_X - LOT_SIZE / 2) * kt, top: (STAGE_CUSHION_Y - LOT_SIZE + 3) * kt, width: LOT_SIZE * kt, height: LOT_SIZE * kt, opacity: result === 'passed' ? 0.5 : 1 }}>
            <Sprite name={gradeId(item.crop, item.grade)} size={LOT_SIZE * kt} />
          </View>
          <Gavel k={kt} hit={hit} />
          {BIDDERS.map((b, s) => (
            <Paddle key={b.name} who={b} k={kt} bid={live && live.seat === s ? live : null} market={market} onTake={take} />
          ))}

          {/* 위: 지금 작물 · 시세 · 남은 기회 (무대 아치 위 어두운 천장에) */}
          <View style={[styles.plaque, { top: 3 * kt }]} pointerEvents="none">
            <T bold style={styles.plaqueText}>{`${stands.slice(0, turn + 1).filter(Boolean).length}/${placed}  ${produceName(item.crop, item.grade)} · 시세 ${market}G`}</T>
            <View style={styles.chances} accessibilityLabel={`남은 기회 ${left}번`}>
              {Array.from({ length: ROUNDS }, (_, i) => (
                <View key={i} style={[styles.chance, i < left && styles.chanceOn]} />
              ))}
            </View>
          </View>

          {/* 아래 가운데: 지금 할 일 */}
          <View style={[styles.foot, { left: 140 * kt, right: 140 * kt, bottom: 8 * kt }]} pointerEvents="box-none">
            {phase === 'ready' && <YellowButton label={round === 0 ? '값 부르기!' : `한 번 더 부르기`} onPress={call} />}
            {phase === 'bidding' && <T bold style={styles.call}>좋은 팻말을 누르세요!</T>}
            {phase === 'done' && (
              <>
                <T bold style={styles.say}>{result === 'passed' ? '유찰! 창고에 그대로 있어요' : result ? `낙찰! ${result.who}에게 ${result.price}G` : ''}</T>
                <YellowButton label={nextFrom(turn + 1) < 0 ? '경매 마치기' : '다음 작물'} onPress={next} />
              </>
            )}
          </View>
        </Animated.View>
      )}
      {k > 0 && !inTheater && (
        // 진열대 방: 경매에 올릴 작물을 고르고, 끝나면 결과를 본다.
        <Animated.View key="hall" entering={FadeIn.duration(350)} style={[styles.frame, { width: HALL_W * k + FRAME * 2, height: HALL_H * k + FRAME * 2 }]} accessibilityViewIsModal>
          <Image source={auctionHall} contentFit="fill" style={StyleSheet.absoluteFill} />

          {STAND_X.map((x, i) => {
            const st = stands[i]
            const r = results[i]
            const size = 22 * k
            return (
              <Pressable
                key={i}
                disabled={phase !== 'setup' || closed}
                onPress={() => (st ? put(i, null) : setPicking(i))}
                accessibilityRole="button"
                accessibilityLabel={st ? `${produceName(st.crop, st.grade)} 내리기` : `진열대 ${i + 1}에 작물 올리기`}
                style={{ position: 'absolute', left: (x - 16) * k, top: (CUSHION_Y - 26) * k, width: 32 * k, height: 60 * k, alignItems: 'center' }}
              >
                {st && r && r !== 'passed' ? (
                  <View style={[styles.soldTag, { marginTop: 8 * k }]}>
                    <T bold style={{ fontSize: 5 * k, color: '#fff' }}>낙찰</T>
                    <T bold style={{ fontSize: 5.5 * k, color: '#fff6c8' }}>{r.price}G</T>
                  </View>
                ) : st ? (
                  <View style={{ alignItems: 'center', opacity: r === 'passed' ? 0.5 : 1 }}>
                    <Sprite name={gradeId(st.crop, st.grade)} size={size} style={{ marginTop: 26 * k - size + 2 * k }} />
                  </View>
                ) : phase === 'setup' && !closed ? (
                  <View style={[styles.plus, { marginTop: 12 * k, width: 14 * k, height: 14 * k }]}>
                    <T bold style={{ fontSize: 8 * k, color: '#7b3a1d', lineHeight: 10 * k }}>+</T>
                  </View>
                ) : null}
              </Pressable>
            )
          })}

          <View style={[styles.topBar, { padding: 4 * k }]} pointerEvents="box-none">
            <View style={styles.titleRow}>
              <Sprite name="gavel" size={12 * k} />
              <T bold style={[styles.title, { fontSize: 7 * k }]}>경매장</T>
            </View>
            <View style={styles.titleRow}>
              <GoldCounter gold={g.gold} />
              <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="경매장 나가기" hitSlop={8} style={styles.exit}>
                <T bold style={{ fontSize: 12, color: '#fff6ea' }}>나가기</T>
              </Pressable>
            </View>
          </View>

          <View style={[styles.foot, { left: 90 * k, right: 90 * k, bottom: 8 * k }]} pointerEvents="box-none">
            {phase === 'setup' && closed ? (
              <T bold style={styles.say}>오늘 경매는 끝났어요. 내일 또 와요!</T>
            ) : phase === 'setup' ? (
              <>
                <T bold style={styles.say}>{placed ? `진열대 ${placed}/${PEDESTALS} · 준비되면 경매장으로!` : `작물을 ${PEDESTALS}개까지 올릴 수 있어요 (하루 한 번)`}</T>
                {placed > 0 && <YellowButton label="경매 시작!" onPress={start} />}
              </>
            ) : (
              <>
                <T bold style={styles.say}>{earned ? `오늘 경매로 ${earned}G 벌었어요!` : '이번엔 아무것도 안 팔렸어요'}</T>
                <YellowButton label="진열대로 돌아가기" onPress={again} />
              </>
            )}
          </View>

          {picking !== null && (
            <View style={[StyleSheet.absoluteFill, styles.pickBg]}>
              <Pressable onPress={() => setPicking(null)} accessibilityRole="button" accessibilityLabel="닫기" style={StyleSheet.absoluteFill} />
              <Trim corner={2} lip={4} style={styles.pick}>
                <T bold style={styles.head}>진열대에 올릴 작물 (고급 이상)</T>
                {goods.length ? (
                  <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={styles.grid}>
                    {goods.map(({ crop, grade }) => (
                      <Pressable
                        key={`${crop}-${grade}`}
                        onPress={() => {
                          put(picking, { crop, grade })
                          setPicking(null)
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`${produceName(crop, grade)} 올리기`}
                        style={({ pressed }) => [styles.good, pressed && { transform: [{ translateY: 2 }] }]}
                      >
                        <GradeTag grade={grade} />
                        <GradeSprite name={gradeId(crop, grade)} grade={grade} style={{ marginVertical: 2 }} />
                        <T bold numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ fontSize: 11 }}>{produceName(crop, grade)}</T>
                        <T style={styles.line}>{spare(crop, grade)}개 · 시세 {sellPrice(crop, grade)}G</T>
                      </Pressable>
                    ))}
                  </ScrollView>
                ) : (
                  <T style={styles.note}>올릴 수 있는 고급 이상 작물이 없어요.</T>
                )}
              </Trim>
            </View>
          )}
        </Animated.View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  bg: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#1a0e0c' },
  frame: { overflow: 'hidden', borderWidth: FRAME, borderColor: '#c8902a' },
  plaque: { position: 'absolute', alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 3, backgroundColor: 'rgba(26,12,16,0.85)', borderWidth: 2, borderColor: '#c8902a' },
  plaqueText: { fontSize: 12, color: '#ffe680' },
  topBar: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { color: '#ffe680', textShadowColor: '#3a2416', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 0 },
  exit: { paddingHorizontal: 10, paddingVertical: 4, backgroundColor: '#7b3a1d', borderWidth: 2, borderColor: '#3a2416' },
  foot: { position: 'absolute', alignItems: 'center', gap: 6 },
  say: { fontSize: 13, color: '#fff6ea', textAlign: 'center', textShadowColor: '#2a1618', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 0 },
  call: { fontSize: 14, color: '#ffe680', textAlign: 'center', textShadowColor: '#2a1618', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 0 },
  chances: { flexDirection: 'row', gap: 4 },
  chance: { width: 12, height: 12, borderWidth: 2, borderColor: '#3a2416', backgroundColor: '#8a7a64' },
  chanceOn: { backgroundColor: '#ffcc40' },
  board: { alignItems: 'center', paddingHorizontal: 3, backgroundColor: '#fffaf0' },
  boardGood: { backgroundColor: '#e8f8cc' },
  soldTag: { alignItems: 'center', paddingHorizontal: 4, paddingVertical: 1, backgroundColor: '#c83040', borderWidth: 2, borderColor: '#3a2416' },
  plus: { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,246,200,0.85)', borderWidth: 2, borderColor: '#7b3a1d' },
  pickBg: { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(20,14,8,0.55)' },
  pick: { width: '86%', maxHeight: '86%', backgroundColor: '#fff3d6', padding: 12, gap: 8 },
  head: { fontSize: 13, color: '#5a4024', textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  good: { width: 104, alignItems: 'center', gap: 2, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff8e6', padding: 6 },
  line: { fontSize: 10, color: colors.muted },
  note: { fontSize: 11, lineHeight: 16, color: colors.muted, textAlign: 'center' },
})
