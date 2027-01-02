import { Image } from 'expo-image'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  cancelAnimation,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { LOWER_D, LOWER_TOP, type Island, type Scene } from '../assets'
import { CROPS, GRADES, RARES, spotLevel, type CropId, type Grade, type RareId, type SpriteName } from '../game/data'
import { BG_H, BG_W, CASTLE_UP, PX, colors } from '../theme'
import type { usePan } from '../usePan'
import Backdrop, { backdropFrame } from './Backdrop'
import Dim from './Dim'
import { YellowButton } from './panels/Panels'
import PopIn from './PopIn'
import Sprite, { Icon } from './Sprite'
import T from './T'
import Trim from './Trim'
import { Outlined } from './Shows'

/** '#rrggbb' 를 흰색 쪽으로 섞은 파스텔 'rgb(...)'. k: 흰색 비율. */
function pastel(hex: string, k: number) {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16)
  const mix = (c: number) => Math.round(c + (255 - c) * k)
  return `rgb(${mix((n >> 16) & 255)}, ${mix((n >> 8) & 255)}, ${mix(n & 255)})`
}

/** 반짝이 자리 (가운데 기준, 크기). */
const SPARKS: { x: number; y: number; s: number; delay: number }[] = [
  { x: -44, y: -30, s: 1, delay: 0 },
  { x: 40, y: -40, s: 0.7, delay: 380 },
  { x: 48, y: 18, s: 1, delay: 760 },
  { x: -50, y: 26, s: 0.7, delay: 1140 },
  { x: -10, y: -54, s: 0.6, delay: 570 },
  { x: 14, y: 50, s: 0.8, delay: 950 },
]

/** 오로라 빛: 청록 → 하늘 → 보라 → 분홍 → 다시 청록. 반짝이마다 다른 자리에서 시작해 천천히 돈다. */
const AURORA = ['#2fe0b0', '#4ab4ff', '#a066ff', '#ff5fc0', '#2fe0b0']
const AURORA_CORE = ['#c9fff0', '#d6eeff', '#eadcff', '#ffd9f1', '#c9fff0']
const AURORA_STOPS = [0, 0.25, 0.5, 0.75, 1]

/** 네 갈래로 반짝이는 별 하나: 커졌다 사라졌다를 되풀이하며 오로라 빛으로 색이 바뀐다. */
function Spark({ x, y, s, delay, hue }: (typeof SPARKS)[number] & { hue: number }) {
  const t = useSharedValue(0)
  const c = useSharedValue(hue)
  const still = useReducedMotion()
  useEffect(() => {
    if (still) {
      t.value = 0.7
      return
    }
    t.value = withDelay(delay, withRepeat(withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.quad) }), -1))
    c.value = withRepeat(withTiming(hue + 1, { duration: 4000, easing: Easing.linear }), -1)
    return () => {
      cancelAnimation(t)
      cancelAnimation(c)
    }
  }, [t, c, still, delay, hue])
  const twinkle = useAnimatedStyle(() => {
    const u = Math.sin(t.value * Math.PI)
    return { opacity: u, transform: [{ scale: s * (0.3 + 0.7 * u) }] }
  })
  const bar = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(c.value % 1, AURORA_STOPS, AURORA) }))
  const core = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(c.value % 1, AURORA_STOPS, AURORA_CORE) }))
  return (
    <Animated.View pointerEvents="none" style={[styles.spark, { left: 60 + x - 9, top: 60 + y - 9 }, twinkle]}>
      <Animated.View style={[styles.sparkBar, { width: 18, height: 2, top: 8, left: 0 }, bar]} />
      <Animated.View style={[styles.sparkBar, { width: 2, height: 18, top: 0, left: 8 }, bar]} />
      <Animated.View style={[styles.sparkCore, { width: 6, height: 6, top: 6, left: 6 }, core]} />
    </Animated.View>
  )
}

/** '#rrggbb' 를 검정 쪽으로 섞은 진한 'rgb(...)'. k: 검정 비율. */
function deep(hex: string, k: number) {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16)
  const mix = (c: number) => Math.round(c * (1 - k))
  return `rgb(${mix((n >> 16) & 255)}, ${mix((n >> 8) & 255)}, ${mix(n & 255)})`
}

/** 그림 뒤의 은은한 빛: 천천히 숨쉬듯 커졌다 작아진다. */
function CardGlow({ size, color }: { size: number; color: string }) {
  const still = useReducedMotion()
  const t = useSharedValue(0)
  useEffect(() => {
    if (!still) t.value = withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }), -1, true)
    return () => cancelAnimation(t)
  }, [t, still])
  const a = useAnimatedStyle(() => ({ opacity: 0.7 + t.value * 0.3, transform: [{ scale: 0.9 + t.value * 0.15 }] }))
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', width: size, height: size, backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.95) 0%, ${color} 35%, rgba(255,255,255,0) 70%)` }, a]}
    />
  )
}

/** 카드가 뒤집히며 나타난다: 옆으로 누운 카드가 돌아 서면서 살짝 지나쳤다 제자리. */
function CardFlip({ children }: { children: ReactNode }) {
  const still = useReducedMotion()
  const t = useSharedValue(still ? 1 : 0)
  useEffect(() => {
    if (!still) t.value = withTiming(1, { duration: 520, easing: Easing.out(Easing.back(1.6)) })
  }, [t, still])
  const a = useAnimatedStyle(() => ({
    opacity: t.value > 0.05 ? 1 : 0,
    transform: [{ perspective: 900 }, { rotateY: `${(1 - t.value) * 100}deg` }, { scale: 0.7 + t.value * 0.3 }],
  }))
  return <Animated.View style={a}>{children}</Animated.View>
}

/** 홀로 카드처럼 그림 창 위로 무지갯빛이 천천히 흘러간다. */
function HoloFoil() {
  const still = useReducedMotion()
  const t = useSharedValue(0)
  useEffect(() => {
    if (!still) t.value = withRepeat(withTiming(1, { duration: 5000, easing: Easing.inOut(Easing.sin) }), -1, true)
    return () => cancelAnimation(t)
  }, [t, still])
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: `${-66 + t.value * 66}%` }] }))
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: '300%',
          opacity: 0.32,
          mixBlendMode: 'overlay',
          backgroundImage:
            'linear-gradient(115deg, #ff6ad5 0%, #ffd36a 12%, #7dff9a 24%, #6ad8ff 36%, #b38bff 48%, #ff6ad5 60%, #ffd36a 72%, #7dff9a 84%, #6ad8ff 100%)',
        },
        a,
      ]}
    />
  )
}

/** 그림 창 안에서 반짝이 가루가 천천히 떠오른다. */
function Glint({ i, w, h }: { i: number; w: number; h: number }) {
  const still = useReducedMotion()
  const t = useSharedValue(0)
  useEffect(() => {
    if (!still) t.value = withDelay(i * 330, withRepeat(withTiming(1, { duration: 2600 + (i % 3) * 500, easing: Easing.linear }), -1))
    return () => cancelAnimation(t)
  }, [t, still, i])
  const x = ((i * 0.37 + 0.11) % 1) * w
  const sz = i % 3 === 0 ? 4 : 2
  const a = useAnimatedStyle(() => ({ opacity: Math.sin(t.value * Math.PI), transform: [{ translateY: h * (0.9 - t.value * 0.8) }] }))
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: x, top: 0, width: sz, height: sz, backgroundColor: '#ffffff', boxShadow: '0 0 4px #ffffff' }, a]} />
}

/** 카드 위를 비스듬히 훑고 지나가는 홀로그램 빛줄기 (몇 초마다). */
function HoloSweep({ w, h }: { w: number; h: number }) {
  const still = useReducedMotion()
  const t = useSharedValue(0)
  useEffect(() => {
    if (!still) t.value = withDelay(500, withRepeat(withSequence(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) }), withTiming(1, { duration: 1800 }), withTiming(0, { duration: 0 })), -1))
    return () => cancelAnimation(t)
  }, [t, still])
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: -w + t.value * w * 2.2 }, { rotate: '22deg' }] }))
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top: -h * 0.3,
          left: 0,
          width: w * 0.45,
          height: h * 1.6,
          backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0), rgba(255,250,220,0.18) 30%, rgba(255,255,255,0.6) 50%, rgba(220,240,255,0.18) 70%, rgba(255,255,255,0))',
        },
        a,
      ]}
    />
  )
}

/** 고급 이상 작물을 처음 찾았을 때만 뜨는 발견 창 — 트럼프 카드 비율 (1 : 1.4): 위에 등급 · 이름, 가운데 그림 창, 아래에 설명. */
export function DiscoveryModal({ id, first, book, onClose }: { id: RareId; first: boolean; /** 도감에서 열었을 때: 리본 없이. */ book?: boolean; onClose: () => void }) {
  const rare = RARES[id]
  const g = GRADES[rare.grade]
  // 카드가 놓이는 칸 크기 (게임 화면은 통째로 확대돼 있어서 창 크기가 아니라 실제 칸을 잰다).
  const [box, setBox] = useState<{ w: number; h: number } | null>(null)
  const H = box ? Math.round(Math.min(box.h - 24, 760, (box.w - 28) * 1.4)) : 0
  // 글씨 · 여백은 카드 높이에 맞춰 키운다 (높이 360 기준).
  const k = Math.max(1, H / 360)
  const f = (n: number) => Math.round(n * k)
  const W = Math.round(H / 1.4)
  const art = Math.round(H * 0.36)
  const ids = Object.keys(RARES)
  const no = String(ids.indexOf(id) + 1).padStart(3, '0')
  const stars = spotLevel(rare.grade) + 1
  const spriteSize = Math.max(48, Math.floor((art * 0.7) / 24) * 24)
  return (
    <Dim style={styles.discoveryBg} onClose={onClose}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} />
      {box && (
      <CardFlip>
        <View accessibilityViewIsModal accessibilityLabel="희귀 작물 발견" style={{ width: W, height: H, boxShadow: `0 0 28px ${pastel(g.color, 0.2)}` }}>
          <Trim
            corner={2}
            lip={4}
            style={[styles.dcardFrame, { backgroundColor: g.color }]}
          >
            <View style={[styles.dfoil, { backgroundImage: `linear-gradient(135deg, ${pastel(g.color, 0.6)}, ${g.color} 25%, ${deep(g.color, 0.25)} 50%, ${g.color} 75%, ${pastel(g.color, 0.6)})` }]}>
            <View style={[styles.dcardInner, { padding: f(8), gap: f(6), borderColor: pastel(g.color, 0.75), backgroundImage: `linear-gradient(to bottom, #fffdf6, ${pastel(g.color, 0.85)})` }]}>
              <View style={styles.dhead}>
                <View style={[styles.gradeTag, { backgroundImage: `linear-gradient(to bottom, ${pastel(g.color, 0.35)}, ${g.color} 55%, ${deep(g.color, 0.2)})` }]}>
                  <T bold style={[styles.gradeText, { fontSize: f(10) }]}>{g.label}</T>
                </View>
                <T bold numberOfLines={1} style={[styles.dname, { fontSize: Math.round(H / 22) }]}>{rare.name}</T>
                <View style={styles.dfame}>
                  <T style={[styles.dfameSmall, { fontSize: f(9) }]}>명성</T>
                  <T bold style={[styles.dfameNum, { fontSize: f(16), color: deep(g.color, 0.2) }]}>+{rare.fame}</T>
                </View>
              </View>
              <View
                style={[
                  styles.dart,
                  {
                    height: art,
                    borderColor: deep(g.color, 0.15),
                    boxShadow: 'inset 0 2px 8px rgba(40,20,10,0.35)',
                    backgroundImage: `radial-gradient(circle at 50% 45%, #ffffff 0%, ${pastel(rare.color, 0.6)} 45%, ${pastel(g.color, 0.25)} 100%)`,
                  },
                ]}
              >
                <CardGlow size={art * 1.3} color={pastel(rare.color, 0.45)} />
                <View style={styles.glow} pointerEvents="none">
                  {SPARKS.map((p, i) => (
                    <Spark key={i} {...p} hue={i / SPARKS.length} />
                  ))}
                </View>
                {Array.from({ length: 9 }, (_, i) => <Glint key={i} i={i} w={W - 40} h={art} />)}
                <View style={[styles.dshadow, { width: spriteSize * 0.8, height: spriteSize * 0.2, top: art / 2 + spriteSize * 0.36 }]} />
                <Sprite name={id} size={spriteSize} />
                <HoloFoil />
                {!book && (
                  <View style={[styles.dribbon, { backgroundColor: deep(g.color, 0.1) }]}>
                    <T bold style={[styles.dribbonText, { fontSize: f(10) }]}>{first ? '첫 발견!' : 'NEW!'}</T>
                  </View>
                )}
                <View style={styles.dno}>
                  <T bold style={[styles.dnoText, { fontSize: f(9) }]}>No.{no}</T>
                </View>
              </View>
              <View style={[styles.dstrip, { backgroundImage: `linear-gradient(to right, ${pastel(g.color, 0.75)}, ${pastel(g.color, 0.35)}, ${pastel(g.color, 0.75)})` }]}>
                <T bold numberOfLines={1} style={[styles.dstripText, { fontSize: f(11) }]}>{first && !book ? '어라? 평소에 키우던 작물과 달라요!' : rare.from}</T>
              </View>
              <View style={[styles.ddesc, { borderColor: pastel(g.color, 0.6) }]}>
                <T style={[styles.ddescText, { fontSize: f(11), lineHeight: f(16) }]} numberOfLines={5}>{rare.desc}</T>
              </View>
              <View style={[styles.dstats, { borderColor: pastel(g.color, 0.5) }]}>
                <View style={styles.dstat}>
                  <T style={[styles.dstatKey, { fontSize: f(9) }]}>등급</T>
                  <T bold style={[styles.dstatVal, { fontSize: f(12), color: g.color }]}>{'★'.repeat(stars)}</T>
                </View>
                <View style={[styles.dstat, styles.dstatMid, { borderColor: pastel(g.color, 0.5) }]}>
                  <T style={[styles.dstatKey, { fontSize: f(9) }]}>종류</T>
                  <T bold style={[styles.dstatVal, { fontSize: f(12) }]}>{g.label}</T>
                </View>
                <View style={styles.dstat}>
                  <T style={[styles.dstatKey, { fontSize: f(9) }]}>도감</T>
                  <T bold style={[styles.dstatVal, { fontSize: f(12) }]}>{first && !book ? '해금!' : '등록'}</T>
                </View>
              </View>
              <View style={styles.dfoot}>
                <T style={[styles.dfootText, { fontSize: f(8) }]}>레어작물 도감</T>
                <T style={[styles.dfootText, { fontSize: f(8) }]}>{no} / {ids.length}</T>
              </View>
              <HoloSweep w={W} h={H} />
            </View>
            </View>
          </Trim>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="닫기" hitSlop={10} style={styles.dclose}>
            <T bold style={{ fontSize: 14, color: '#ffffff' }}>✕</T>
          </Pressable>
        </View>
      </CardFlip>
      )}
    </Dim>
  )
}

/**
 * 레벨 해금. 선택지가 1개면 지급, 2~3개면 하나를 고른다. 배경을 눌러도 닫히지 않는다 (꼭 골라야 함).
 */
export function UnlockModal({ level, options, onChoose }: { level: number; options: CropId[]; onChoose: (c: CropId) => void }) {
  const single = options.length === 1
  return (
    <View style={[StyleSheet.absoluteFill, styles.discoveryBg]} accessibilityViewIsModal>
      <PopIn style={[styles.card, { maxWidth: 560 }]}>
        <Trim corner={2} lip={4} style={[styles.cardInner, { flexDirection: 'column', alignItems: 'center', gap: 12 }]}>
          <T style={styles.kicker}>LV.{level} 달성</T>
          <T bold style={{ fontSize: 17, color: '#5a4024' }}>
            {single ? '새 씨앗을 받았어요!' : `심을 작물을 하나 골라 주세요 (${options.length}개 중 1개)`}
          </T>
          <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch', justifyContent: 'center' }}>
            {options.map((c) => (
              <View key={c} style={styles.option}>
                <View style={styles.optionArt}>
                  <Sprite name={c} size={72} />
                </View>
                <T bold style={{ fontSize: 15 }}>{CROPS[c].name}</T>
                <T style={{ fontSize: 11, color: colors.muted }}>
                  {CROPS[c].days}일 · {CROPS[c].price}G
                </T>
                <YellowButton label={single ? '받기' : '이걸로 할래요'} onPress={() => onChoose(c)} />
              </View>
            ))}
          </View>
        </Trim>
      </PopIn>
    </View>
  )
}

/** 밭 개간 확인 창. */
/** 두 번째 밭 28칸을 다이아로 한꺼번에 열지 묻는 창. */
export function Field2Modal({ price, diamonds, onConfirm, onClose }: { price: number; diamonds: number; onConfirm: () => void; onClose: () => void }) {
  const enough = diamonds >= price
  return (
    <Dim style={styles.discoveryBg} onClose={onClose}>
      <PopIn style={[styles.card, { maxWidth: 320 }]}>
        <View accessibilityViewIsModal>
          <Trim corner={2} lip={4} style={[styles.cardInner, { flexDirection: 'column', alignItems: 'center', gap: 10 }]}>
          <T style={styles.kicker}>두 번째 밭</T>
          <T bold style={{ fontSize: 17, color: '#5a4024' }}>섬 아래쪽 밭 땅을 열까요?</T>
          <T style={{ fontSize: 12, color: colors.muted }}>연 뒤에는 칸마다 골드로 일궈요.</T>
          <T style={{ fontSize: 13, color: '#6b5a3e' }}>
            다이아몬드 {price}개 · 보유 {diamonds}개
          </T>
          <View style={{ alignSelf: 'stretch' }}>
            <YellowButton label={enough ? `다이아 ${price}개로 열기` : '다이아몬드가 부족해요'} onPress={enough ? onConfirm : onClose} />
          </View>
          </Trim>
        </View>
      </PopIn>
    </Dim>
  )
}

export function ExpandModal({
  price,
  gold,
  count,
  onConfirm,
  onClose,
}: {
  price: number
  gold: number
  count: number
  onConfirm: () => void
  onClose: () => void
}) {
  const enough = gold >= price
  return (
    <Dim style={styles.discoveryBg} onClose={onClose}>
      <PopIn style={[styles.card, { maxWidth: 320 }]}>
        <View accessibilityViewIsModal>
          <Trim corner={2} lip={4} style={[styles.cardInner, { flexDirection: 'column', alignItems: 'center', gap: 10 }]}>
          <T style={styles.kicker}>밭 개간</T>
          <T bold style={{ fontSize: 17, color: '#5a4024' }}>밭 {count}칸을 새로 일굴까요?</T>
          <T style={{ fontSize: 13, color: '#6b5a3e' }}>
            비용 {price}G · 보유 {gold}G
          </T>
          <View style={{ alignSelf: 'stretch' }}>
            <YellowButton label={enough ? `${price}G로 개간하기` : '골드가 부족해요'} onPress={enough ? onConfirm : onClose} />
          </View>
          </Trim>
        </View>
      </PopIn>
    </Dim>
  )
}

/** 화면이 까맣게 덮여 있는 동안(=NightTransition 의 show)의 길이. GameScreen 의 연출 타이밍과 맞춰 쓴다. */
export const NIGHT_HOLD_MS = 1000

type StarDef = { x: number; y: number; size: number; delay: number }
/** 고정된 배치 + 지연 시간. 매번 랜덤으로 다시 뽑지 않아 리렌더에도 반짝임이 흐트러지지 않는다. */
const STARS: StarDef[] = [
  { x: 10, y: 6, size: 2, delay: 3 },
  { x: 22, y: 19, size: 1, delay: 120 },
  { x: 33, y: 4, size: 2, delay: 240 },
  { x: 46, y: 12, size: 1, delay: 60 },
  { x: 60, y: 6, size: 2, delay: 180 },
  { x: 72, y: 17, size: 1, delay: 300 },
  { x: 84, y: 8, size: 2, delay: 90 },
  { x: 16, y: 29, size: 1, delay: 210 },
  { x: 90, y: 25, size: 1, delay: 270 },
]

/** 밤하늘에 흩뿌려진 별 하나. active 인 동안만 제각각 다른 타이밍으로 반짝인다. */
function Star({ def, active }: { def: StarDef; active: boolean }) {
  const reduce = useReducedMotion()
  const p = useSharedValue(0.35)
  useEffect(() => {
    if (!active || reduce) return
    p.value = withDelay(def.delay, withRepeat(withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.quad) }), -1, true))
    return () => cancelAnimation(p)
  }, [active, reduce, p, def.delay])
  const style = useAnimatedStyle(() => ({ opacity: active ? p.value : 0 }))
  return (
    <Animated.View
      style={[styles.star, { left: `${def.x}%`, top: `${def.y}%`, width: def.size * 2, height: def.size * 2,}, style]}
    />
  )
}

/** 밤 전환 화면 아래에 하루에 하나씩 돌아가며 보여 주는 팁. */
const TIPS = [
  '섬에 가끔 나타나는 몬스터에게 좋아하는 먹이를 세 번 주면 길들일 수 있어요. 길들인 뒤엔 간식을 먹고 일을 도와줘요.',
  '몬스터는 간식이 없으면 그날 쉬어요. 간식이 아까우면 꺼 둘 수도 있어요.',
  '명성이 오를수록 섬마다 새 사람들이 찾아와요.',
  '경비병 한스와 친해지면 까마귀가 작물을 훔쳐 가지 못해요.',
  '상인 길버트와 친해지면 창고에서 파는 값이 올라요.',
  '꼬마 단이와 친해지면 가끔 아침에 용돈을 갖다줘요.',
  '대장장이 고든과 친해지면 도구 강화값이 싸져요.',
  '귀부인 로잘린과 친해지면 과수원 묘목값이 싸져요.',
  '사람마다 무척 좋아하는 선물이 있어요. 그걸 주면 세 배로 친해져요.',
  '비 오는 날 심은 작물은 물을 주지 않아도 돼요.',
  '무지개가 뜬 날엔 작물 · 동물 산물이 좋은 등급으로 잘 나와요.',
  '소원 분수는 하루에 몇 번이든 빌 수 있어요. 던질수록 값이 오르고 바닥에 동전이 쌓여요.',
  '목장 동물을 쓰다듬으면 애정이 올라 한 번에 거두는 산물이 늘어나요.',
  '목장 동물을 사흘 내리 굶기면 애정이 떨어져요.',
]

/** 하루가 바뀔 때 화면이 잠깐 밤하늘로 덮였다 돌아오는 전환 연출. bgActive 동안 화면을 덮고, show 동안만 달/글자/로딩바를 보여준다. */
export function NightTransition({ bgActive, show, day, rain, scene, island, night, lower, pan, cx, cy, open }: { /** 농장 섬 아래쪽 땅의 밤 그림 (두 번째 밭). */ lower?: number; scene: Scene; island: Island; /** 새로 놓은 다리. */ open?: { left?: boolean; right?: boolean }; /** 지금 있는 섬의 밤 그림. */ night: number; /** 섬을 옮기고 확대한 만큼. */ pan: ReturnType<typeof usePan>['style']; bgActive: boolean; show: boolean; day: number; rain: boolean; cx: number; cy: number }) {
  const reduce = useReducedMotion()
  const bg = useSharedValue(bgActive ? 1 : 0)
  useEffect(() => {
    bg.value = withTiming(bgActive ? 1 : 0, { duration: reduce ? 0 : 420, easing: Easing.inOut(Easing.quad) })
  }, [bgActive, bg, reduce])
  const bgStyle = useAnimatedStyle(() => ({ opacity: bg.value }))

  const content = useSharedValue(show ? 1 : 0)
  useEffect(() => {
    content.value = withTiming(show ? 1 : 0, { duration: reduce ? 0 : 260, easing: Easing.inOut(Easing.quad) })
  }, [show, content, reduce])
  // 뜰 때 아래에서 살짝 떠오르듯 올라온다 (달이 뜨는 느낌).
  const contentStyle = useAnimatedStyle(() => ({
    opacity: content.value,
    transform: [{ scale: 0.9 + content.value * 0.1 }, { translateY: (1 - content.value) * 14 }],
  }))

  // 화면이 덮여 있는 1초 동안 꽉 차는 로딩바. show 가 꺼지면 다음번을 위해 바로 0으로 되돌린다.
  const bar = useSharedValue(0)
  useEffect(() => {
    if (show) bar.value = withTiming(1, { duration: reduce ? 0 : NIGHT_HOLD_MS, easing: Easing.linear })
    else bar.value = 0
  }, [show, bar, reduce])
  const barStyle = useAnimatedStyle(() => ({ width: `${Math.floor(bar.value * 20) * 5}%` }))
  // 달은 숨쉬듯 둥실 (2px 걸음).
  const bob = useSharedValue(0)
  useEffect(() => {
    if (show && !reduce) bob.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) }), -1, true)
    else bob.value = 0
  }, [show, bob, reduce])
  const moonStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -Math.round(bob.value * 3) * 2 }] }))
  // 밤 화면(섬 밤 그림 · 밤하늘 · 먼 섬 · 별)은 하루를 마칠 때만 띄운다. 평소에도 투명하게 떠 있으면
  // 큰 그림이 메모리에 남고, 섬을 끌 때마다 안 보이는 섬 한 벌이 같이 움직여 끊긴다. 걷히는 동안(0.42초)은 남겨 둔다.
  const [prevActive, setPrevActive] = useState(bgActive)
  const [fading, setFading] = useState(false)
  if (prevActive !== bgActive) {
    setPrevActive(bgActive)
    setFading(!bgActive && !reduce)
  }
  useEffect(() => {
    if (!fading) return
    const t = setTimeout(() => setFading(false), 520)
    return () => clearTimeout(t)
  }, [fading])
  const mounted = bgActive || fading
  // 밤이 걷히는 순간 (덮여 있다가 벗겨질 때): 아침 해가 쨍.
  const [morning, setMorning] = useState(0)
  const wasDark = useRef(bgActive)
  useEffect(() => {
    if (wasDark.current && !bgActive) setMorning(Date.now())
    wasDark.current = bgActive
  }, [bgActive])

  return (
    <>
    {morning > 0 && !reduce && <Morning key={morning} day={day} />}
    {mounted && (
    <Animated.View style={[StyleSheet.absoluteFill, styles.nightWrap, bgStyle]} pointerEvents="none">
      {/* 낮 배경과 같은 자리에 놓아, 농장이 그대로 밤이 되는 것처럼 보인다. */}
      <Animated.View style={[StyleSheet.absoluteFill, pan]}>
        <Backdrop island={island} scene={scene} night cx={cx} cy={cy} open={open} />
        <Image source={night} contentFit="fill" style={island === 'castle' ? { ...backdropFrame(cx, cy), top: cy - BG_H / 2 - CASTLE_UP, height: BG_H + CASTLE_UP } : backdropFrame(cx, cy)} />
        {lower !== undefined && <Image source={lower} contentFit="fill" style={{ position: 'absolute', left: cx - BG_W / 2, top: cy - BG_H / 2 + LOWER_TOP * PX, width: BG_W, height: (270 + LOWER_D - LOWER_TOP) * PX }} />}
      </Animated.View>
      {rain && <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(14,18,48,0.35)' }]} />}
      {STARS.map((s, i) => (
        <Star key={i} def={s} active={bgActive} />
      ))}
      <Animated.View style={[{ alignItems: 'center' }, contentStyle]}>
        <Animated.View style={moonStyle}>
          <Icon name="moon" size={72} />
          {show && !reduce && [0, 1, 2].map((k) => <Zzz key={k} k={k} />)}
        </Animated.View>
        <T bold style={styles.nightDay}>Day {day}</T>
        {rain && <T style={styles.nightRain}>밤새 {scene === 'winter' ? '눈이' : '비가'} 내려요</T>}
        <View style={styles.nightBarTrack}>
          <Animated.View style={[styles.nightBarFill, barStyle]} />
        </View>
        <T style={styles.nightTip}>TIP. {TIPS[day % TIPS.length]}</T>
      </Animated.View>
    </Animated.View>
    )}
    </>
  )
}

/** 달 옆으로 'z' 가 하나씩 커지며 떠오른다. */
function Zzz({ k }: { k: number }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withDelay(k * 450, withRepeat(withTiming(1, { duration: 1350, easing: Easing.linear }), -1))
    return () => cancelAnimation(t)
  }, [t, k])
  const a = useAnimatedStyle(() => ({ opacity: t.value < 0.85 ? 1 : (1 - t.value) / 0.15, transform: [{ translateX: Math.round(t.value * 10) * 2 }, { translateY: -Math.round(t.value * 14) * 2 }, { scale: 0.6 + t.value * 0.6 }] }))
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', right: -14, top: 4 }, a]}>
      <T bold style={{ fontSize: 16, color: '#fff4c8' }}>z</T>
    </Animated.View>
  )
}

/** 아침: 화면이 햇빛으로 번쩍 밝아졌다 걷히고, 해가 위에서 쨍 내려온다. */
function Morning({ day }: { day: number }) {
  const t = useSharedValue(0)
  useEffect(() => {
    t.value = withTiming(1, { duration: 1500, easing: Easing.linear })
  }, [t])
  const glow = useAnimatedStyle(() => ({ opacity: t.value < 0.08 ? (t.value / 0.08) * 0.55 : Math.max(0, 0.55 * (1 - (t.value - 0.08) / 0.5)) }))
  const sun = useAnimatedStyle(() => {
    const u = Math.min(1, t.value / 0.2)
    const out = t.value > 0.8 ? (1 - t.value) / 0.2 : 1
    return { opacity: out, transform: [{ translateY: Math.round((1 - u) * -30) * 2 }, { scale: u < 1 ? 1.6 - u * 0.6 : 1 + (Math.floor(t.value * 10) % 2) * 0.05 }] }
  })
  // 해 아래로 'Day N' 이 쾅 찍힌다.
  const label = useAnimatedStyle(() => {
    const u = (t.value - 0.14) / 0.08
    const out = t.value > 0.8 ? (1 - t.value) / 0.2 : 1
    return { opacity: u <= 0 ? 0 : out, transform: [{ scale: u < 1 ? 1.8 - Math.max(0, u) * 0.8 : 1 }] }
  })
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 60 }]} pointerEvents="none">
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#fff2b8' }, glow]} />
      <Animated.View style={[{ position: 'absolute', top: '14%', left: 0, right: 0, alignItems: 'center' }, sun]}>
        <Icon name="sun" size={72} />
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', top: '14%', marginTop: 80, left: 0, right: 0, alignItems: 'center' }, label]}>
        <Outlined size={28} color="#ffd23a">{`Day ${day}`}</Outlined>
      </Animated.View>
    </View>
  )
}

/** 일반 알림은 어두운 띠, 고급 이상 발견(grade)·다이아(color)는 등급 색 띠 + 아이콘. */
export function Toast({ message, grade, icon, color }: { message: string; grade?: Grade; icon?: SpriteName; color?: string }) {
  const accent = grade !== undefined ? GRADES[grade].color : color
  return (
    <View pointerEvents="none" style={styles.toastWrap}>
      <PopIn style={[styles.toast, accent ? { backgroundColor: accent, borderColor: '#3e2818', flexDirection: 'row', alignItems: 'center', gap: 6 } : null]}>
        {icon && (
          <View style={styles.toastIcon}>
            <Sprite name={icon} size={24} />
          </View>
        )}
        <T bold={!!accent} style={[{ fontSize: 13, color: '#f6e7c0', textAlign: 'center' }, accent ? styles.toastAccentText : null]}>
          {message}
        </T>
      </PopIn>
    </View>
  )
}

const styles = StyleSheet.create({
  discoveryBg: { backgroundColor: 'rgba(11,15,31,0.7)', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 50 },
  nightWrap: { backgroundColor: '#0d1036', alignItems: 'center', justifyContent: 'center', gap: 6, zIndex: 60, overflow: 'hidden' },
  star: { position: 'absolute', backgroundColor: '#fff6da' },
  nightDay: {
    marginTop: 8,
    fontSize: 22,
    color: '#fff6da',
    letterSpacing: 1,
    textShadowColor: 'rgba(10,8,30,0.7)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 0,
  },
  nightRain: { fontSize: 13, color: '#b9c6f0' },
  nightTip: { marginTop: 14, maxWidth: 440, paddingHorizontal: 12, paddingVertical: 6, fontSize: 13, color: '#e6ebff', textAlign: 'center', backgroundColor: 'rgba(10,12,40,0.7)' },
  nightBarTrack: {
    marginTop: 14,
    width: 140,
    height: 8,
    overflow: 'hidden',
    backgroundColor: 'rgba(180,195,255,0.18)',
  },
  nightBarFill: { height: '100%', backgroundColor: '#ffe589' },
  card: { width: '100%', maxWidth: 540, maxHeight: '100%' },
  dcardFrame: { flex: 1, padding: 3 },
  dfoil: { flex: 1, padding: 6 },
  dcardInner: { flex: 1, padding: 8, gap: 6, overflow: 'hidden', borderWidth: 2 },
  dshadow: { position: 'absolute', backgroundImage: 'radial-gradient(ellipse at center, rgba(40,20,10,0.32) 0%, rgba(40,20,10,0) 70%)' },
  dhead: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingRight: 24 },
  dname: { flexShrink: 1, fontSize: 18, color: '#3a2416', textShadowColor: 'rgba(255,255,255,0.9)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  dart: { borderWidth: 3, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  dstrip: { paddingVertical: 3, alignItems: 'center' },
  dstripText: { fontSize: 11, color: '#3a2416' },
  ddesc: { flex: 1, paddingHorizontal: 2, justifyContent: 'center' },
  ddescText: { fontSize: 11, lineHeight: 16, color: '#5a4630' },
  dfame: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  dfameSmall: { fontSize: 9, color: '#7a6448' },
  dfameNum: { fontSize: 16 },
  dribbon: { position: 'absolute', top: 6, left: 0, paddingHorizontal: 8, paddingVertical: 1, boxShadow: '0 1px 2px rgba(0,0,0,0.3)' },
  dribbonText: { fontSize: 10, color: '#ffffff', letterSpacing: 1 },
  dno: { position: 'absolute', right: 4, bottom: 3, paddingHorizontal: 4, backgroundColor: 'rgba(255,255,255,0.6)' },
  dnoText: { fontSize: 9, color: '#5a4630' },
  dstats: { flexDirection: 'row', borderTopWidth: 2, borderBottomWidth: 2, backgroundColor: 'rgba(255,255,255,0.45)' },
  dstat: { flex: 1, alignItems: 'center', paddingVertical: 2 },
  dstatMid: { borderLeftWidth: 2, borderRightWidth: 2 },
  dstatKey: { fontSize: 9, color: '#7a6448' },
  dstatVal: { fontSize: 12, color: '#3a2416' },
  dfoot: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -2 },
  dfootText: { fontSize: 8, color: '#9a8466' },
  dclose: { position: 'absolute', top: 10, right: 10, width: 24, height: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: '#5a4024' },
  cardInner: {
    flexDirection: 'row',
    gap: 18,
    padding: 20,
    backgroundColor: '#fff9e9',
  },
  kicker: { fontSize: 11, letterSpacing: 3, color: colors.muted },
  glow: { position: 'absolute', width: 120, height: 120, alignItems: 'center', justifyContent: 'center' },
  spark: { position: 'absolute', width: 18, height: 18 },
  sparkBar: { position: 'absolute' },
  sparkCore: { position: 'absolute' },
  // 빛 상자 위쪽은 빈 빛이라 끌어올려서, 작물과 이름이 카드 가운데보다 아래로 처져 보이지 않게.
  // 작물 그림 바로 밑에 붙게 빛 상자 아래 여백만큼 끌어올린다.
  // 등급 강조 프레임: 등급 색 바탕에 진한 테두리.
  gradeTag: { paddingHorizontal: 6, paddingVertical: 1, borderWidth: 2, borderColor: '#3a2416' },
  gradeText: { fontSize: 10, color: '#ffffff', letterSpacing: 1, textShadowColor: '#3a2416', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 0 },
  desc: { fontSize: 13, lineHeight: 20, color: '#6b5a3e' },
  unlock: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#ffe7a3', paddingVertical: 6 },
  option: {
    flex: 1,
    maxWidth: 160,
    alignItems: 'center',
    gap: 4,
    borderWidth: 2,
    borderColor: '#d6c39a',
    backgroundColor: '#fff3d6',
    padding: 10,
  },
  optionArt: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
  // 밭·툴바와 겹치지 않게 화면 위쪽(헤더 아래, 밭 위)에 띄운다.
  toastIcon: { width: 28, height: 28, backgroundColor: '#fff8e6', borderWidth: 2.5, borderColor: '#3e2818', padding: 2 },
  toastAccentText: { color: '#ffffff', textShadowColor: 'rgba(40,20,10,0.6)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  toastWrap: { position: 'absolute', left: 0, right: 0, top: '19%', alignItems: 'center', zIndex: 40 },
  toast: {
    maxWidth: '85%',
    borderWidth: 2,
    borderColor: '#0f160d',
    backgroundColor: '#2c2416',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
})
