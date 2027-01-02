import { THEMES, THEME_IDS } from '../../game/theme'
import { sfx } from '../../sfx'
import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import { MONSTERS, MONSTER_IDS } from '../../game/monsters'
import Constants from 'expo-constants'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated'
import { Modal, Pressable, ScrollView, StyleSheet, View, type HostInstance, type ScrollViewInstance } from 'react-native'
import { ALL_GRADES, CROPS, DRAG_UNLOCK_LEVEL, FIELD2_LEVEL, WIDE_FIELD_LEVEL, GRADES, START_CROPS, UNLOCKS, HIDDEN_TIERS, MANA_PRICE, PRODUCE, RARES, gradeId, produceName, sellPrice, type CropId, type Grade, type ProduceId, type RareId, type SpriteName } from '../../game/data'
import { NPCS, RUMOR_TABS, npcLabel, type NpcId, type RumorTab } from '../../game/npcs'
import { EVENT_KINDS, EVENT_LABEL } from '../../game/events'
import { VOLUME_STEPS, setSound, useSound } from '../../game/sound'
import { SPECIALS, WEATHER_INFO } from '../../game/weather'
import { MINE_LEVEL, ORES, ORE_IDS } from '../../game/mine'
import { ARTISANS, ARTISAN_IDS, MILL_LEVEL } from '../../game/mill'
import { freshLeft, recipeOf, wholesale } from '../../game/companions'
import { BOOK_STAGES, EGG_PRICE, EGGS, EGG_IDS, eggSprite, bookRow, claimable, cropTitle, seasonOf, skinSprite } from '../../game/shop'
import { DEV_GOLD, DEV_LEVEL, type FarmGame } from '../../game/useFarmGame'
import { FRUIT_IDS, FRUIT_LEVEL, ORCHARD_LEVEL } from '../../game/orchard'
import { FISH, FISH_IDS, FISHERY_LEVEL, type FishId } from '../../game/fishery'
import { CASTLE_LEVEL } from '../../game/castle'
import { PLAZA_LEVEL, PLAZA_SHOP_LEVEL } from '../../game/world'
import { ANIMALS, ANIMAL_IDS, GOOD_IDS, MEATS, MEAT_IDS, RANCH_LEVEL } from '../../game/ranch'
import { sprites, type Island } from '../../assets'
import { Image } from 'expo-image'
import { colors } from '../../theme'
import { GoldCounter } from '../Header'
import { PINK_UI, useUiPink } from '../PinkLife'
import { DiscoveryModal } from '../Overlays'
import PopIn from '../PopIn'
import type { PlazaShop } from '../Plaza'
import Sprite, { GradeSprite } from '../Sprite'
import T from '../T'
import Trim from '../Trim'

export type Tab = 'settings' | 'farmer' | 'bag' | 'book' | 'scroll' | PlazaShop

/** 오른쪽 버튼들. 소문은 앞마당 게시판, 가게는 광장 건물을 눌러서 연다. */
export const TABS: { id: Exclude<Tab, 'settings' | 'scroll' | PlazaShop>; label: string }[] = [
  { id: 'farmer', label: '농부' },
  { id: 'bag', label: '창고' },
  { id: 'book', label: '수첩' },
]

/* ---------- 공용 ---------- */

export function Panel({
  title,
  icon,
  extra,
  header,
  children,
  onClose,
  overlay,
}: {
  title: string
  icon?: SpriteName
  /** 제목줄 오른쪽 (닫기 버튼 왼쪽). */
  extra?: ReactNode
  /** 제목 아래, 스크롤 영역 위에 고정되는 영역 (탭바 등). */
  header?: ReactNode
  children: ReactNode
  onClose: () => void
  /** 패널 전체 위에 덮어 띄우는 팝업 (예: 상세 설명). */
  overlay?: ReactNode
}) {
  // iOS 에서 창이 열린 직후 스크롤이 아래로 밀린 채 시작되는 경우가 있어서, 사용자가 직접
  // 스크롤하기 전까지는 내용 크기가 바뀔 때마다 맨 위로 맞춘다.
  const scrollRef = useRef<ScrollViewInstance>(null)
  const touched = useRef(false)
  const pinkUi = useUiPink()
  const keepTop = () => {
    if (!touched.current) scrollRef.current?.scrollTo({ x: 0, y: 0, animated: false })
  }
  return (
    <Trim corner={2} lip={4} style={[styles.paper, pinkUi && { backgroundColor: PINK_UI.paper }]}>
      <View style={[styles.head, pinkUi && { backgroundColor: PINK_UI.head, borderBottomColor: PINK_UI.headLine }]}>
        {icon && <Sprite name={icon} size={24} />}
        <T bold style={styles.headText}>{title}</T>
        {extra && <View style={styles.headExtra}>{extra}</View>}
      </View>
      {header}
      <ScrollView
        ref={scrollRef}
        onContentSizeChange={keepTop}
        onLayout={keepTop}
        onScrollBeginDrag={() => {
          touched.current = true
        }}
        automaticallyAdjustContentInsets={false}
        contentInsetAdjustmentBehavior="never"
        style={styles.body}
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
      <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="닫기" hitSlop={8} style={styles.close}>
        <Trim style={styles.closeBox}>
          <T bold style={styles.closeText}>×</T>
        </Trim>
      </Pressable>
      {overlay}
    </Trim>
  )
}

/** 제목 아래 탭바. dot: 새 소식 점을 띄울 탭. */
export function PanelTabs<Id extends string>({ tabs, tab, onChange, dot }: { tabs: readonly { id: Id; label: string }[]; tab: Id; onChange: (id: Id) => void; dot?: (id: Id) => boolean }) {
  return (
    <View style={styles.tabBar}>
      {tabs.map((t) => {
        const on = t.id === tab
        return (
          <Pressable key={t.id} onPress={() => onChange(t.id)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={[styles.tabItem, on && styles.tabItemOn]}>
            <T bold={on} style={{ fontSize: 13, color: on ? '#5a3418' : '#8a7458' }}>{t.label}</T>
            {!on && dot?.(t.id) && <NewDot style={{ top: 3, right: 6 }} />}
          </Pressable>
        )
      })}
    </View>
  )
}

function Bar({ value, max, color, label }: { value: number; max: number; color: string; label: string }) {
  return (
    <View>
      <View style={styles.barHead}>
        <T style={styles.barLabel}>{label}</T>
        <T style={styles.barLabel}>
          {value} / {max}
        </T>
      </View>
      <View style={styles.barTrack}>
        <View style={{ height: '100%', width: `${max ? Math.min(100, (value / max) * 100) : 100}%`, backgroundColor: color }} />
      </View>
    </View>
  )
}

export function GradeTag({ grade }: { grade: Grade }) {
  return (
    <View style={[styles.gradeTag, { backgroundColor: GRADES[grade].color }]}>
      <T bold style={styles.gradeTagText}>{GRADES[grade].label}</T>
    </View>
  )
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <View style={styles.stat}>
      <T style={{ fontSize: 10, color: colors.muted }}>{k}</T>
      <T bold style={{ fontSize: 12 }}>{v}</T>
    </View>
  )
}

export function YellowButton({ label, onPress }: { label: string; onPress: () => void }) {
  const pinkUi = useUiPink()
  return (
    <Pressable
      onPress={() => {
        sfx('click')
        onPress()
      }}
      accessibilityRole="button"
      style={styles.buttonWrap}
    >
      {({ pressed }) => (
        <Trim lip={pressed ? 0 : 4} lipColor={pinkUi ? PINK_UI.buttonInk : colors.buttonInk} trimColor={pinkUi ? PINK_UI.buttonTrim : '#ffe9a8'} style={[styles.button, pinkUi && { backgroundColor: PINK_UI.button }, pressed && { transform: [{ translateY: 4 }], backgroundColor: pinkUi ? PINK_UI.buttonPressed : '#ffdf87' }]}>
          <T bold style={{ fontSize: 14, color: '#2c1d0e' }}>{label}</T>
        </Trim>
      )}
    </Pressable>
  )
}

/* ---------- 탭 ---------- */

/** 네이티브 Alert는 웹 빌드(react-native-web)에서 빈 함수라 아무 반응도 없다 — 직접 그리는 확인 UI. */
function ResetSaveButton({ onReset }: { onReset: () => void }) {
  const [confirming, setConfirming] = useState(false)
  if (confirming) {
    return (
      <View style={styles.resetConfirm}>
        <T style={{ fontSize: 12, color: '#a33c3c', textAlign: 'center', lineHeight: 17 }}>
          레벨·골드·도감·밭 상태 등 모든 진행 상황이 사라지고 되돌릴 수 없어요. 정말 초기화할까요?
        </T>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          <Pressable onPress={() => setConfirming(false)} accessibilityRole="button" style={styles.cancelButton}>
            <T style={{ fontSize: 12 }}>취소</T>
          </Pressable>
          <Pressable
            onPress={() => {
              setConfirming(false)
              onReset()
            }}
            accessibilityRole="button"
            style={styles.resetConfirmButton}
          >
            <T style={{ fontSize: 12, color: '#fff6da' }}>정말 초기화</T>
          </Pressable>
        </View>
      </View>
    )
  }
  return (
    <Pressable
      onPress={() => setConfirming(true)}
      accessibilityRole="button"
      accessibilityLabel="세이브 초기화"
      style={({ pressed }) => [styles.resetButton, pressed && { opacity: 0.7 }]}
    >
      <T style={{ fontSize: 12, color: '#a33c3c' }}>세이브 초기화</T>
    </Pressable>
  )
}

function FarmerPanel({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  /** 도감을 다 채워 받은 칭호. */
  const titles = g.produce.filter((c) => g.extras.bookRewards[c] === BOOK_STAGES.length)
  return (
    <Panel title="나의 농부" onClose={onClose}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={styles.portrait}>
          <Sprite name={skinSprite(g.extras.skin, g.extras.profile?.gender)} size={72} />
        </View>
        <View style={{ flex: 1, alignItems: 'flex-start' }}>
          <T bold style={{ fontSize: 18 }}>{g.extras.profile?.name ?? '농부'}</T>
          <T style={{ fontSize: 12, color: colors.mutedDark }}>직업 · 농부 (비주류)</T>
          <View style={styles.tierBadge}>
            <T style={{ fontSize: 11, color: colors.sageText }}>{g.tier.title}</T>
          </View>
          {titles.length > 0 && <T style={{ marginTop: 4, fontSize: 11, color: '#9a6a14' }}>{titles.map((c) => `「${cropTitle(c)}」`).join(' ')}</T>}
        </View>
      </View>
      <View style={{ marginTop: 16, gap: 12 }}>
        <View style={styles.tip}>
          <T style={{ fontSize: 12, lineHeight: 18 }}>괭이로 땅을 갈고 씨앗을 심어 보세요. 물을 준 날에만 작물이 자라요. 다 자라면 낫으로 수확하세요.</T>
        </View>
        <Bar label={`레벨 ${g.level} · 경험치`} value={g.levelXp} max={g.levelXpNeed} color="#ffc23a" />
        <LevelRoadmap level={g.level} unlocked={g.unlocked} />
        <Bar
          label={g.next ? `명성 · 다음 칭호 「${g.next.title}」` : '명성 · 최고 칭호'}
          value={g.fame}
          max={g.next ? g.next.min : g.fame}
          color="#ebad49"
        />
      </View>
      <View style={{ marginTop: 16, flexDirection: 'row', gap: 8 }}>
        <Stat k="총 수확" v={`${g.harvests}회`} />
        <Stat k="재배 중" v={`${g.plots.filter((p) => p.crop).length}칸`} />
      </View>
      <T style={{ marginTop: 12, fontSize: 12, lineHeight: 18, color: colors.mutedDark }}>{g.tier.note}</T>
    </Panel>
  )
}

/** 레벨 로드맵: 작물이 나오는 레벨마다 한 칸. 받은 작물은 그림, 아직이면 ?. */
/** 레벨 로드맵에 놓일 한 칸: 작물 · 섬 · 과일 묘목 · 가게 · 동물 … 레벨 순. got: 이미 얻었는지. */
type RoadStep = { key: string; level: number; name: string; sprite: SpriteName; got: boolean; kind: string }
function roadSteps(level: number, unlocked: CropId[]): RoadStep[] {
  const at = (lv: number) => level >= lv
  const steps: RoadStep[] = [
    ...START_CROPS.map((c) => ({ key: c, level: 1, name: CROPS[c].name, sprite: c as SpriteName, got: unlocked.includes(c), kind: '작물' })),
    ...UNLOCKS.map((u) => ({ key: u.options[0], level: u.level, name: CROPS[u.options[0]].name, sprite: u.options[0] as SpriteName, got: unlocked.includes(u.options[0]), kind: '작물' })),
    { key: 'plaza', level: PLAZA_LEVEL, name: '광장섬', sprite: 'shop', got: at(PLAZA_LEVEL), kind: '섬' },
    { key: 'p_shop', level: PLAZA_SHOP_LEVEL.shop, name: '상점', sprite: 'shop', got: at(PLAZA_SHOP_LEVEL.shop), kind: '가게' },
    { key: 'p_tools', level: PLAZA_SHOP_LEVEL.tools, name: '도구상점', sprite: 'hoe', got: at(PLAZA_SHOP_LEVEL.tools), kind: '가게' },
    { key: 'p_auction', level: PLAZA_SHOP_LEVEL.auction, name: '경매장', sprite: 'bag', got: at(PLAZA_SHOP_LEVEL.auction), kind: '가게' },
    { key: 'drag', level: DRAG_UNLOCK_LEVEL, name: '드래그 농사', sprite: 'hoe', got: at(DRAG_UNLOCK_LEVEL), kind: '기능' },
    { key: 'wide', level: WIDE_FIELD_LEVEL, name: '넓은 밭', sprite: 'sprout', got: at(WIDE_FIELD_LEVEL), kind: '기능' },
    { key: 'orchard', level: ORCHARD_LEVEL, name: '과수원섬', sprite: 'orchard', got: at(ORCHARD_LEVEL), kind: '섬' },
    ...FRUIT_IDS.map((f) => ({ key: `f_${f}`, level: FRUIT_LEVEL[f], name: `${PRODUCE[f].name}나무`, sprite: f as SpriteName, got: at(FRUIT_LEVEL[f]), kind: '과수원' })),
    { key: 'fishery', level: FISHERY_LEVEL, name: '어장섬', sprite: 'fishery', got: at(FISHERY_LEVEL), kind: '섬' },
    { key: 'ranch', level: RANCH_LEVEL, name: '목장섬', sprite: 'ranch', got: at(RANCH_LEVEL), kind: '섬' },
    ...ANIMAL_IDS.filter((a) => ANIMALS[a].level > 0).map((a) => ({ key: `a_${a}`, level: ANIMALS[a].level, name: ANIMALS[a].name, sprite: ANIMALS[a].good as SpriteName, got: at(ANIMALS[a].level), kind: '목장' })),
    { key: 'mine', level: MINE_LEVEL, name: '광산섬', sprite: 'mine', got: at(MINE_LEVEL), kind: '섬' },
    { key: 'mill', level: MILL_LEVEL, name: '풍차섬', sprite: 'mill', got: at(MILL_LEVEL), kind: '섬' },
    { key: 'castle', level: CASTLE_LEVEL, name: '성섬', sprite: 'castle', got: at(CASTLE_LEVEL), kind: '섬' },
    { key: 'field2', level: FIELD2_LEVEL, name: '두 번째 밭', sprite: 'sprout', got: at(FIELD2_LEVEL), kind: '기능' },
  ]
  return steps.sort((a, b) => a.level - b.level)
}

function LevelRoadmap({ level, unlocked }: { level: number; unlocked: CropId[] }) {
  const steps = roadSteps(level, unlocked)
  const ref = useRef<ScrollViewInstance>(null)
  const nextIdx = steps.findIndex((s) => !s.got)
  const STEP_W = 64
  return (
    <View style={{ gap: 6 }}>
      <T bold style={{ fontSize: 13, color: '#5a4024' }}>레벨 로드맵</T>
      <ScrollView
        ref={ref}
        horizontal
        showsHorizontalScrollIndicator={false}
        onLayout={() => ref.current?.scrollTo({ x: Math.max(0, (nextIdx < 0 ? steps.length : nextIdx) - 2) * STEP_W, animated: false })}
        contentContainerStyle={{ paddingVertical: 4 }}
      >
        {steps.map((s, i) => {
          const next = i === nextIdx
          const reached = level >= s.level
          return (
            <View key={s.key} style={{ width: STEP_W, alignItems: 'center' }}>
              {i > 0 && <View style={[styles.roadLine, (s.got || reached) && styles.roadLineOn]} />}
              <View style={[styles.roadNode, s.got && styles.roadNodeGot, next && styles.roadNodeNext]}>
                {s.got ? <Sprite name={s.sprite} size={32} /> : <T bold style={styles.roadQ}>?</T>}
              </View>
              <T bold style={[styles.roadLv, next && { color: '#c0502e' }]}>Lv.{s.level}</T>
              <T style={styles.roadName} numberOfLines={1}>{s.got ? s.name : `새 ${s.kind}`}</T>
            </View>
          )
        })}
      </ScrollView>
    </View>
  )
}

/** 배경음 · 효과음 켜기 · 끄기와 다섯 칸 볼륨 (둘이 같이 쓴다). */
function SoundSettings() {
  const { music, sfx: effects, volume } = useSound()
  const any = music || effects
  return (
    <View style={styles.soundBox}>
      <View style={styles.soundRow}>
        <T bold style={styles.soundLabel}>배경음</T>
        <Pressable onPress={() => setSound({ music: !music })} accessibilityRole="switch" accessibilityState={{ checked: music }} accessibilityLabel="배경음" style={[styles.toggle, music && styles.toggleOn]}>
          <T bold style={{ fontSize: 13, color: music ? '#ffffff' : '#7a6446' }}>{music ? '켜짐' : '꺼짐'}</T>
        </Pressable>
      </View>
      <View style={styles.soundRow}>
        <T bold style={styles.soundLabel}>효과음</T>
        <Pressable onPress={() => setSound({ sfx: !effects })} accessibilityRole="switch" accessibilityState={{ checked: effects }} accessibilityLabel="효과음" style={[styles.toggle, effects && styles.toggleOn]}>
          <T bold style={{ fontSize: 13, color: effects ? '#ffffff' : '#7a6446' }}>{effects ? '켜짐' : '꺼짐'}</T>
        </Pressable>
      </View>
      <View style={[styles.soundRow, !any && { opacity: 0.45 }]}>
        <T bold style={styles.soundLabel}>크기</T>
        <Pressable onPress={() => setSound({ volume: Math.max(1, volume - 1) })} disabled={!any} hitSlop={8} accessibilityRole="button" accessibilityLabel="작게" style={styles.step}>
          <T bold style={styles.stepText}>−</T>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 3 }} accessibilityRole="adjustable" accessibilityLabel="소리 크기" accessibilityValue={{ min: 1, max: VOLUME_STEPS, now: volume }}>
          {Array.from({ length: VOLUME_STEPS }, (_, i) => (
            <Pressable key={i} onPress={() => setSound({ volume: i + 1 })} disabled={!any} hitSlop={4} style={[styles.bar, { height: 10 + i * 3 }, i < volume && styles.barOn]} />
          ))}
        </View>
        <Pressable onPress={() => setSound({ volume: Math.min(VOLUME_STEPS, volume + 1) })} disabled={!any} hitSlop={8} accessibilityRole="button" accessibilityLabel="크게" style={styles.step}>
          <T bold style={styles.stepText}>+</T>
        </Pressable>
      </View>
    </View>
  )
}

function SettingsPanel({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  return (
    <Panel title="설정" onClose={onClose}>
      <View style={{ gap: 16 }}>
        <SoundSettings />
        {/* 개발 중에만 보인다. 출시 빌드에서는 이 묶음이 통째로 빠진다. */}
        {__DEV__ && (
          <View style={styles.dev}>
            <T bold style={{ fontSize: 12, color: '#5a4a8a' }}>개발자 전용</T>
            <YellowButton label={`골드 +${DEV_GOLD.toLocaleString()}`} onPress={g.addDevGold} />
            <YellowButton label={g.level >= DEV_LEVEL ? `이미 Lv.${g.level}` : `레벨 ${DEV_LEVEL}로 만들기`} onPress={g.setDevLevel} />
            <YellowButton label="작위 한 단계 올리기 (수여식)" onPress={g.devRankUp} />
            <YellowButton label="몬스터 지금 불러내기" onPress={g.devMonsters} />
            <YellowButton label="도감 다 채우기" onPress={g.devFillBook} />
            <YellowButton label="낚시 대회 지금 열기" onPress={g.devTourney} />
            <YellowButton label="순무 100개 받기" onPress={g.devTurnips} />
            <T style={{ fontSize: 11, color: '#5a4a8a' }}>희귀 발견 시험 (그 등급 작물을 바로 하나)</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {([3, 9, 4, 10, 5, 6, 7, 11, 12] as const).map((gr) => (
                <Pressable key={gr} onPress={() => g.devDiscover(gr)} accessibilityRole="button" style={styles.devChip}>
                  <T bold style={{ fontSize: 11, color: GRADES[gr].color }}>{GRADES[gr].label}</T>
                </Pressable>
              ))}
            </View>
            {MONSTER_IDS.map((m) => (
              <YellowButton key={m} label={g.extras.monsters[m].tamed ? `${MONSTERS[m].name} (길들임)` : `${MONSTERS[m].name} 길들이기`} onPress={() => g.devTame(m)} />
            ))}
            <T style={{ fontSize: 11, color: '#5a4a8a' }}>농장 테마 (지금: {THEMES[g.extras.theme ?? 'west'].name})</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {THEME_IDS.map((t) => (
                <Pressable key={t} onPress={() => g.setTheme(t)} accessibilityRole="button" style={[styles.devChip, !THEMES[t].ready && { opacity: 0.45 }]}>
                  <T bold style={{ fontSize: 11, color: '#3a2a6a' }}>{THEMES[t].name}{THEMES[t].ready ? '' : ' (준비 중)'}</T>
                </Pressable>
              ))}
            </View>
            <T style={{ fontSize: 11, color: '#5a4a8a' }}>오늘 날씨 바꾸기</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {([null, 'rain', ...SPECIALS] as const).map((k) => (
                <Pressable key={k ?? 'clear'} onPress={() => g.setDevWeather(k)} accessibilityRole="button" style={styles.devChip}>
                  <T bold style={{ fontSize: 11, color: '#3a2a6a' }}>{k === null ? '맑음' : k === 'rain' ? '비' : WEATHER_INFO[k].name}</T>
                </Pressable>
              ))}
            </View>
            <T style={{ fontSize: 11, color: '#5a4a8a' }}>돌발 사건 일으키기</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {EVENT_KINDS.map((k) => (
                <Pressable
                  key={k}
                  onPress={() => {
                    g.startDevEvent(k)
                    onClose()
                  }}
                  accessibilityRole="button"
                  style={styles.devChip}
                >
                  <T bold style={{ fontSize: 11, color: '#3a2a6a' }}>{EVENT_LABEL[k]}</T>
                </Pressable>
              ))}
            </View>
          </View>
        )}
        <View style={{ alignItems: 'center' }}>
          <ResetSaveButton onReset={g.resetGame} />
        </View>
        <T style={{ fontSize: 11, color: colors.muted, textAlign: 'center' }}>버전 {Constants.expoConfig?.version ?? '-'}</T>
      </View>
    </Panel>
  )
}

type BagCard = { key: string; sprite: SpriteName; name: string; grade?: Grade; count: number; price?: number; sell?: (qty?: number) => void; bg?: string; /** 팔기 말고 쓰기 (예: 기력 물약 마시기). */ use?: { label: string; run: () => void }; note?: string }

type BagRow = { key: string; label: string; sprite: SpriteName; cards: BagCard[] }
type BagTab = BookPlace | 'etc'

/** 창고: 도감처럼 장소마다 탭 (그 밖의 것은 기타). 작물마다 한 줄, 가진 등급만 아이콘 카드로 (넘치면 가로 스크롤). 카드마다 1개 / 전부 팔기, 다이아는 보관만. */
function BagPanel({ g, place, onClose, goldRef }: { g: FarmGame; /** 지금 있는 섬: 이 섬 탭부터 연다. */ place: Island; onClose: () => void; goldRef: Ref<HostInstance> }) {
  const byTab: Record<BagTab, BagRow[]> = { farm: [], orchard: [], fishery: [], ranch: [], etc: [] }
  const rows: BagRow[] = []
  for (const k of g.produce) {
    const cards: BagCard[] = []
    for (const gr of ALL_GRADES) {
      const count = g.inventory[k][gr]
      if (!count) continue
      cards.push({
        key: `${k}-${gr}`,
        sprite: gr === 0 ? k : gradeId(k, gr as Exclude<Grade, 0>),
        name: produceName(k, gr),
        grade: gr,
        count,
        price: sellPrice(k, gr),
        sell: (qty) => g.sellItem(k, gr, qty),
      })
    }
    if (cards.length) byTab[BOOK_PLACES.find((p) => p.has(k))?.id ?? 'etc'].push({ key: k, label: PRODUCE[k].name, sprite: k, cards })
  }
  const extra: BagCard[] = []
  if (g.manaMushrooms > 0)
    byTab.farm.push({ key: 'mana', label: '마나 송이', sprite: 'mana_mushroom', cards: [{ key: 'mana', sprite: 'mana_mushroom', name: '마나 송이', grade: 3, count: g.manaMushrooms, price: MANA_PRICE, sell: (qty) => g.sellItem('mana_mushroom', undefined, qty) }] })
  if (g.extras.eggs > 0)
    extra.push({ key: 'egg', sprite: 'egg', name: '달걀', count: g.extras.eggs, price: EGG_PRICE, sell: (qty) => g.sellItem('egg', undefined, qty) })
  for (const e of EGG_IDS) {
    const n = g.extras.eggBag?.[e] ?? 0
    if (e !== 'white' && n > 0) extra.push({ key: `egg_${e}`, sprite: eggSprite(e), name: EGGS[e].name, grade: EGGS[e].grade, count: n, price: EGGS[e].price, sell: (qty) => g.sellEgg(e, qty) })
  }
  for (const id of ORE_IDS)
    if (g.extras.mine.ores[id] > 0) extra.push({ key: `ore_${id}`, sprite: `ore_${id}`, name: ORES[id].name, count: g.extras.mine.ores[id], price: ORES[id].price, sell: (qty) => g.sellOre(id, qty) })
  for (const id of MEAT_IDS)
    if ((g.extras.meat?.[id] ?? 0) > 0) extra.push({ key: `meat_${id}`, sprite: `meat_${id}`, name: MEATS[id].name, count: g.extras.meat[id], price: MEATS[id].price, sell: (qty) => g.sellMeat(id, qty) })
  for (const id of ARTISAN_IDS)
    if (g.extras.mill.goods[id] > 0) extra.push({ key: `art_${id}`, sprite: `art_${id}`, name: ARTISANS[id].name, count: g.extras.mill.goods[id], price: ARTISANS[id].price, sell: (qty) => g.sellArtisan(id, qty) })
  const made: BagCard[] = []
  for (const d of g.extras.village.dishes) {
    const k = `dish_${d.recipe}_${d.star}_${d.made}`
    made.push({ key: k, sprite: `rc_${d.recipe}`, name: `${recipeOf(d.recipe).name} ${'★'.repeat(d.star)}`, count: d.n, price: wholesale(d.recipe, d.star), sell: (qty) => g.sellMade('dish', d.recipe, d.star, qty), note: `${freshLeft(d, g.day)}일 뒤 상함` })
  }
  for (const q of g.extras.village.potions)
    made.push({ key: `potion_${q.recipe}_${q.star}`, sprite: `rc_${q.recipe}`, name: `${recipeOf(q.recipe).name} ${'★'.repeat(q.star)}`, count: q.n, price: wholesale(q.recipe, q.star), sell: (qty) => g.sellMade('potion', q.recipe, q.star, qty), use: q.recipe === 'stamina_potion' ? { label: '마시기', run: g.drinkPotion } : undefined })
  if (made.length) byTab.etc.push({ key: 'made', label: '요리 · 포션', sprite: 'rc_potato_pie', cards: made })
  if (g.diamonds > 0) extra.push({ key: 'diamond', sprite: 'diamond', name: '다이아몬드', count: g.diamonds, bg: '#e8f6ff' })
  if (extra.length) byTab.etc.push({ key: 'extra', label: '기타', sprite: 'bag', cards: extra })
  const tabs = [...BOOK_PLACES.filter((p) => g.produce.some(p.has)), { id: 'etc' as const, label: '기타' }]
  const [tab, setTab] = useState<BagTab>(() => tabs.find((t) => t.id === place)?.id ?? 'farm')
  rows.push(...byTab[tab])

  return (
    <Panel
      title="창고"
      icon="bag"
      onClose={onClose}
      header={tabs.length > 1 ? <PanelTabs tabs={tabs} tab={tab} onChange={setTab} /> : undefined}
      extra={
        // 창고 창이 상단바의 재산 칸을 가리므로, 팔 때 동전이 날아올 자리를 여기에 둔다.
        <View ref={goldRef} collapsable={false}>
          <GoldCounter gold={g.gold} />
        </View>
      }
    >
      {rows.length === 0 ? (
        <T style={styles.empty}>{tab === 'etc' ? '광석 · 장인 물품 · 요리 · 다이아몬드가 여기에 쌓여요.' : `${tabs.find((t) => t.id === tab)?.label ?? ''}에서 거둔 것이 여기에 쌓여요.`}</T>
      ) : (
        <View style={{ gap: 10 }}>
          {rows.map((row) => (
            <View key={row.key} style={styles.bagRow}>
              <View style={styles.bagRowHead}>
                <Sprite name={row.sprite} size={24} />
                <T bold style={{ fontSize: 11, color: '#5a4024' }}>{row.label}</T>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bagRowCards}>
                {row.cards.map((c) => (
                  <BagCardView key={c.key} c={c} />
                ))}
              </ScrollView>
            </View>
          ))}
        </View>
      )}
      <View style={{ marginTop: 16 }}>
        <YellowButton label="일반 ~ 최상급 한꺼번에 팔기" onPress={g.sell} />
      </View>
    </Panel>
  )
}

function BagCardView({ c }: { c: BagCard }) {
  return (
    <View style={[styles.bagCard, c.bg ? { backgroundColor: c.bg } : null]}>
      {c.grade !== undefined ? <GradeTag grade={c.grade} /> : <View style={{ height: 14 }} />}
      <View style={styles.bagIcon}>
        <GradeSprite name={c.sprite} grade={c.grade} />
        <View style={styles.bagCount}>
          <T bold style={{ fontSize: 10, color: '#fff6da' }}>{c.count}</T>
        </View>
      </View>
      <T bold numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={{ fontSize: 12, textAlign: 'center' }}>
        {c.name}
      </T>
      {c.sell && c.price !== undefined ? (
        <>
          <T style={{ fontSize: 10, color: colors.muted }}>{c.note ? `${c.price}G · ${c.note}` : `개당 ${c.price}G`}</T>
          <View style={styles.bagBtns}>
            <Pressable onPress={() => c.sell?.(1)} accessibilityRole="button" accessibilityLabel={`${c.name} 1개 팔기`} style={styles.bagBtn}>
              <T bold style={styles.bagBtnText}>1개</T>
            </Pressable>
            {c.use ? (
              <Pressable onPress={c.use.run} accessibilityRole="button" accessibilityLabel={`${c.name} ${c.use.label}`} style={[styles.bagBtn, styles.bagBtnAll]}>
                <T bold style={styles.bagBtnText}>{c.use.label}</T>
              </Pressable>
            ) : (
              <Pressable onPress={() => c.sell?.()} accessibilityRole="button" accessibilityLabel={`${c.name} 전부 팔기`} style={[styles.bagBtn, styles.bagBtnAll]}>
                <T bold style={styles.bagBtnText}>전부</T>
              </Pressable>
            )}
          </View>
        </>
      ) : (
        <T style={{ fontSize: 10, color: colors.muted, marginTop: 2 }}>보관 중</T>
      )}
    </View>
  )
}

/** 고른 칸: 희귀 등급 (RareId) 또는 일반 등급 작물 (`common:작물`). */
type BookPick = { selected: string | null; onSelect: (id: string | null) => void }

/** 이번 실행에서 도감에서 이미 본 칸: 처음 보는 칸만 카드처럼 뒤집히며 나타난다. */
const bookShown = new Set<string>()
let flipOrder = 0
/** 처음 보는 칸: 옆으로 누운 카드가 돌아 서며 나타난다 (차례로). */
function FlipIn({ id, children }: { id: string; children: ReactNode }) {
  const fresh = !bookShown.has(id)
  const [order] = useState(() => (fresh ? flipOrder++ : 0))
  const t = useSharedValue(fresh ? 0 : 1)
  useEffect(() => {
    if (!fresh) return
    bookShown.add(id)
    t.value = withDelay(Math.min(order, 20) * 45, withTiming(1, { duration: 360, easing: Easing.out(Easing.back(1.4)) }))
    const reset = setTimeout(() => (flipOrder = 0), 600)
    return () => clearTimeout(reset)
  }, [fresh, id, order, t])
  const a = useAnimatedStyle(() => ({ opacity: t.value > 0.02 ? 1 : 0, transform: [{ perspective: 400 }, { rotateY: `${(1 - t.value) * 90}deg` }] }))
  return <Animated.View style={a}>{children}</Animated.View>
}
function BookCell({ id, selected, onSelect }: BookPick & { id: RareId }) {
  const r = RARES[id]
  return (
    <FlipIn id={id}>
      <Pressable onPress={() => onSelect(id)} accessibilityRole="button" accessibilityLabel={`${r.name} 설명 보기`} style={[styles.bookCell, selected === id && styles.rareCardActive]}>
        <GradeTag grade={r.grade} />
        <GradeSprite name={id} grade={r.grade} style={{ marginVertical: 4 }} />
        <T bold numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ fontSize: 10, textAlign: 'center' }}>{r.name}</T>
      </Pressable>
    </FlipIn>
  )
}

/** 일반 등급 칸: 한 번이라도 거둔 작물 · 물고기. */
function CommonCell({ crop, selected, onSelect }: BookPick & { crop: ProduceId }) {
  const id = `common:${crop}`
  return (
    <FlipIn id={id}>
      <Pressable onPress={() => onSelect(id)} accessibilityRole="button" accessibilityLabel={`${PRODUCE[crop].name} 설명 보기`} style={[styles.bookCell, selected === id && styles.rareCardActive]}>
        <GradeTag grade={0} />
        <Sprite name={crop} style={{ marginVertical: 4 }} />
        <T bold numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ fontSize: 10, textAlign: 'center' }}>{PRODUCE[crop].name}</T>
      </Pressable>
    </FlipIn>
  )
}
/** 일반 등급 설명 (장소마다 한 줄). */
const commonInfo = (crop: ProduceId) => {
  const name = PRODUCE[crop].name
  const price = sellPrice(crop, 0)
  if ((FISH_IDS as ProduceId[]).includes(crop)) {
    const f = FISH[crop as FishId]
    const how = f.magic ? '아주 드물게 무는 판타지 물고기.' : f.weight >= 10 ? '호수에서 흔히 낚인다.' : f.weight >= 4 ? '가끔 낚싯대에 걸린다.' : '좀처럼 보기 힘든 녀석이다.'
    return { from: `어장 낚시${f.season ? ` · 제철 ${f.season}` : ''}`, desc: `${name}. ${how} 큰 그림자일수록 좋은 등급이다. 팔면 ${price}G.` }
  }
  if ((FRUIT_IDS as ProduceId[]).includes(crop)) return { from: `과수원 · 제철 ${seasonOf(crop)}`, desc: `과수원 나무에서 딴 ${name}. 가지치기를 해 주면 더 좋은 열매가 열린다. 팔면 ${price}G.` }
  if ((GOOD_IDS as ProduceId[]).includes(crop)) return { from: '목장 산물', desc: `목장 동물이 내놓은 ${name}. 아껴 주면 더 좋은 것을 준다. 팔면 ${price}G.` }
  return { from: `농장 밭 · 제철 ${seasonOf(crop)}`, desc: `밭에서 정성껏 키운 ${name}. 제철에 키우면 특별한 녀석이 나오기도 한다. 팔면 ${price}G.` }
}

/** 작물 하나의 도감 줄: 찾은 것 + 아직 못 찾은 칸 (검은 실루엣 · 얻는 곳 힌트) + 모은 만큼 받는 보상. */
function BookRow({ g, crop, selected, onSelect }: BookPick & { g: FarmGame; crop: ProduceId }) {
  const ids = bookRow(crop).filter((id) => g.found[id] > 0)
  const common = (g.extras.grown[crop] ?? 0) > 0
  // 히든 품종은 찾은 뒤에만 줄 끝에 붙는다. 'N종 발견'과 보상에는 세지 않는다.
  const hidden = HIDDEN_TIERS.map((t) => gradeId(crop, t.grade)).filter((id) => g.found[id] > 0)
  const claimed = g.extras.bookRewards[crop] ?? 0
  const ready = claimable(crop, g.found, claimed)
  const stage = BOOK_STAGES[claimed]
  return (
    <View style={{ gap: 6 }}>
      <View style={styles.bookHead}>
        <T bold style={{ fontSize: 14, color: '#5a4024' }}>{PRODUCE[crop].name}</T>
        <T style={{ flex: 1, fontSize: 11, color: colors.muted }}>
          {ids.length + (common ? 1 : 0)}종 발견{(FISH_IDS as ProduceId[]).includes(crop) && !FISH[crop as FishId].season ? '' : ` · 제철 ${seasonOf(crop)}`}
          {g.extras.fishery.records?.[crop as FishId] ? ` · 최고 ${g.extras.fishery.records[crop as FishId]}cm` : ''}
        </T>
        {ready ? (
          <Pressable onPress={() => g.claimBook(crop)} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${PRODUCE[crop].name} 도감 보상 받기`} style={styles.claim}>
            <T bold style={{ fontSize: 11, color: '#2c1d0e' }}>{ready.reward} 받기</T>
          </Pressable>
        ) : (
          <T style={{ fontSize: 11, color: stage ? colors.muted : '#9a6a14' }}>{stage ? `${stage.hint} ${stage.reward}` : `칭호 「${cropTitle(crop)}」`}</T>
        )}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {common && (
          <View style={styles.bookSlot}>
            <CommonCell crop={crop} selected={selected} onSelect={onSelect} />
          </View>
        )}
        {[...ids, ...hidden].map((id) => (
          <View key={id} style={styles.bookSlot}>
            <BookCell id={id} selected={selected} onSelect={onSelect} />
          </View>
        ))}
        {/* 아직 못 찾은 칸: 검은 실루엣과 얻는 곳 힌트 (어떤 모습인지는 찾아야 안다). 이 작물을 한 번이라도 거뒀을 때만. */}
        {common &&
          bookRow(crop)
            .filter((id) => !(g.found[id] > 0))
            .map((id) => (
              <View key={id} style={styles.bookSlot}>
                <View style={[styles.bookCell, { opacity: 0.85 }]} accessibilityLabel={`아직 못 찾음: ${RARES[id].from}`}>
                  <GradeTag grade={RARES[id].grade} />
                  <Image source={sprites[id as SpriteName]} contentFit="contain" tintColor="#3a2a2a" style={{ width: 48, height: 48, marginVertical: 4, opacity: 0.55 }} />
                  <T numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.6} style={{ fontSize: 9, color: colors.muted, textAlign: 'center' }}>{RARES[id].from}</T>
                </View>
              </View>
            ))}
      </View>
    </View>
  )
}

/** 도감 탭: 장소마다 거기서 나는 것. 광장에서 열면 농장 탭. */
type BookPlace = 'farm' | 'orchard' | 'fishery' | 'ranch'
const BOOK_PLACES: { id: BookPlace; label: string; has: (c: ProduceId) => boolean }[] = [
  { id: 'farm', label: '농장', has: (c) => c in CROPS },
  { id: 'orchard', label: '과수원', has: (c) => (FRUIT_IDS as ProduceId[]).includes(c) },
  { id: 'fishery', label: '어장', has: (c) => (FISH_IDS as ProduceId[]).includes(c) },
  { id: 'ranch', label: '목장', has: (c) => (GOOD_IDS as ProduceId[]).includes(c) },
]

function BookPanel({ g, place, onClose, goldRef }: { g: FarmGame; place: Island; onClose: () => void; goldRef: Ref<HostInstance> }) {
  const [selected, setSelected] = useState<string | null>(null)
  const places = BOOK_PLACES.filter((p) => g.produce.some(p.has))
  const [tab, setTab] = useState<BookPlace>(() => places.find((p) => p.id === place)?.id ?? 'farm')
  if (g.bookUnlocked) {
    const here = places.find((p) => p.id === tab) ?? BOOK_PLACES[0]
    const crops = g.produce.filter(here.has)
    const mana = tab === 'farm' && g.found.mana_mushroom > 0
    const found = [...crops.flatMap(bookRow), ...(mana ? (['mana_mushroom'] as RareId[]) : [])].filter((id) => g.found[id] > 0)
    // 고른 칸의 설명: 희귀 등급이면 도감 글, 일반 등급이면 장소 · 값.
    const pickCommon = selected?.startsWith('common:') ? (selected.slice(7) as ProduceId) : null
    // 희귀 등급은 발견했을 때와 같은 카드로 크게 띄운다.
    const pickRare = !pickCommon && selected && found.includes(selected as RareId) ? (selected as RareId) : null
    const detail = pickCommon ? { grade: 0 as Grade, name: PRODUCE[pickCommon].name, sprite: pickCommon as SpriteName, ...commonInfo(pickCommon) } : null
    return (
      <Panel
        title="도감"
        icon="book"
        onClose={onClose}
        header={places.length > 1 ? <PanelTabs tabs={places} tab={tab} onChange={setTab} dot={(id) => g.produce.some((c) => BOOK_PLACES.find((p) => p.id === id)!.has(c) && claimable(c, g.found, g.extras.bookRewards[c] ?? 0))} /> : undefined}
        extra={
          <View ref={goldRef} collapsable={false}>
            <GoldCounter gold={g.gold} />
          </View>
        }
        overlay={
          detail && (
            <Pressable style={styles.detailBackdrop} onPress={() => setSelected(null)} accessibilityRole="button" accessibilityLabel="설명 닫기">
              {/* 안쪽을 눌러도 배경 클릭으로 처리돼 닫히지 않게 막는다. */}
              <Pressable onPress={() => {}} style={styles.detailCard}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Sprite name={detail.sprite} />
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <GradeTag grade={detail.grade} />
                      <T bold style={{ fontSize: 15 }}>{detail.name}</T>
                    </View>
                    <T style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>{detail.from}</T>
                  </View>
                </View>
                <T style={{ marginTop: 10, fontSize: 13, lineHeight: 19, color: colors.mutedDark }}>{detail.desc}</T>
                <Pressable onPress={() => setSelected(null)} accessibilityRole="button" style={styles.detailClose}>
                  <T bold style={{ fontSize: 12, color: '#2c1d0e' }}>닫기</T>
                </Pressable>
              </Pressable>
            </Pressable>
          )
        }
      >
        {pickRare && (
          <Modal transparent visible animationType="none" supportedOrientations={['landscape', 'landscape-left', 'landscape-right', 'portrait']} onRequestClose={() => setSelected(null)}>
            <DiscoveryModal id={pickRare} first={false} book onClose={() => setSelected(null)} />
          </Modal>
        )}
        <T style={{ fontSize: 12, color: colors.muted, marginBottom: 10 }}>{here.label}에서 수집한 {found.length + crops.filter((c) => (g.extras.grown[c] ?? 0) > 0).length}종</T>
        <View style={{ gap: 14 }}>
          {crops.filter((crop) => (g.extras.grown[crop] ?? 0) > 0 || bookRow(crop).some((id) => g.found[id] > 0)).map((crop) => (
            <BookRow key={crop} g={g} crop={crop} selected={selected} onSelect={setSelected} />
          ))}
          {found.length === 0 && !crops.some((c) => (g.extras.grown[c] ?? 0) > 0) && <T style={{ fontSize: 12, color: colors.muted }}>아직 여기서 거둔 게 없어요.</T>}
          {mana && (
            <View style={styles.bookSlot}>
              <BookCell id="mana_mushroom" selected={selected} onSelect={setSelected} />
            </View>
          )}
        </View>
      </Panel>
    )
  }
  return (
    <Panel title="재배 수첩" icon="sprout" onClose={onClose}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {g.unlocked.map((id) => (
          <View key={id} style={styles.cropCard}>
            <Sprite name={id}  />
            <T bold style={{ fontSize: 14 }}>{CROPS[id].name}</T>
            <T style={{ fontSize: 12, color: '#806044' }}>{CROPS[id].days}일 · 제철 {seasonOf(id)}</T>
          </View>
        ))}
      </View>
      <T style={{ marginTop: 12, fontSize: 12, lineHeight: 18, color: '#806044' }}>
        파란 물방울이 보이면 물을 주세요. 비나 눈이 오는 날은 물뿌리개를 쉬게 해도 돼요. 제철에 거두면 좋은 등급이 더 잘 나와요.
      </T>
    </Panel>
  )
}

const LOG_STYLE = {
  rare: { borderLeftColor: '#6b7fd6', backgroundColor: '#e6e9fb' },
  system: { borderLeftColor: '#c98f3e', backgroundColor: '#f7e8c6' },
  rumor: { borderLeftColor: '#8a6a3e', backgroundColor: '#fff3d9' },
}

/** 새 소식 점 (파스텔 주황). */
export function NewDot({ style }: { style?: object }) {
  return <View style={[styles.newDot, style]} pointerEvents="none" accessibilityLabel="새 소식" />
}

/** 손님 얼굴. 거래를 신청하기 전(익명)엔 두건으로 가린다. */
function Face({ g, id }: { g: FarmGame; id: NpcId }) {
  return (
    <View style={styles.face}>
      <Sprite name={g.npcs[id].status === 'anon' ? 'npc_anon' : `npc_${id}`} />
    </View>
  )
}

const MOOD_TAG = {
  cold: { label: '무시', bg: '#e6ded2', color: '#7a6a58' },
  warm: { label: '관심', bg: '#ffe2c6', color: '#b86a2a' },
}

function TownTab({ g }: { g: FarmGame }) {
  return (
    <View style={{ gap: 10 }}>
      {g.log.map((e) => (
        <PopIn key={e.id} style={[styles.logItem, LOG_STYLE[e.kind]]}>
          {e.npc && <Face g={g} id={e.npc} />}
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 }}>
              <T bold style={{ fontSize: 11, color: '#5a4024' }}>
                {e.npc && e.mood ? npcLabel(e.npc, e.mood, g.npcs[e.npc].status) : e.who}
              </T>
              <T style={{ fontSize: 11, color: colors.muted }}>DAY {e.day}</T>
            </View>
            <T style={{ fontSize: 14, lineHeight: 19 }}>{e.kind === 'rumor' ? `"${e.text}"` : e.text}</T>
          </View>
        </PopIn>
      ))}
    </View>
  )
}

function RequestCard({ g, id }: { g: FarmGame; id: NpcId }) {
  const [open, setOpen] = useState(false)
  const npc = NPCS[id]
  const st = g.npcs[id]
  return (
    <View style={styles.card}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Face g={g} id={id} />
        <T bold style={{ flex: 1, fontSize: 15, color: '#5a4024' }}>{npc.name}</T>
        {st.status !== 'requested' && (
          <T style={{ fontSize: 11, color: st.status === 'accepted' ? '#4f8a2a' : colors.muted }}>{st.status === 'accepted' ? '거래 중' : '거절함'}</T>
        )}
      </View>
      <T style={{ fontSize: 13, lineHeight: 19, color: '#5a4a36' }}>{`"${npc.letter}"`}</T>
      {st.history.length > 0 && (
        <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" style={styles.historyToggle}>
          <T bold style={{ fontSize: 12, color: '#8a5a2a' }}>
            {open ? '▾' : '▸'} 그동안 내가 보낸 소문 {st.history.length}개
          </T>
        </Pressable>
      )}
      {open && (
        <View style={{ gap: 6 }}>
          {st.history.map((h, i) => (
            <View key={i} style={styles.historyItem}>
              <View style={[styles.moodTag, { backgroundColor: MOOD_TAG[h.mood].bg }]}>
                <T bold style={{ fontSize: 9, color: MOOD_TAG[h.mood].color }}>{MOOD_TAG[h.mood].label}</T>
              </View>
              <T style={{ flex: 1, fontSize: 12, lineHeight: 17 }}>{`"${h.text}"`}</T>
              <T style={{ fontSize: 10, color: colors.muted }}>D{h.day}</T>
            </View>
          ))}
        </View>
      )}
      {st.status === 'requested' && (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
          <Pressable onPress={() => g.respondTrade(id, false)} accessibilityRole="button" style={styles.declineButton}>
            <T bold style={{ fontSize: 14, color: '#6b5a3e' }}>거절</T>
          </Pressable>
          <View style={{ flex: 1 }}>
            <YellowButton label="수락" onPress={() => g.respondTrade(id, true)} />
          </View>
        </View>
      )}
    </View>
  )
}

function RequestsTab({ g }: { g: FarmGame }) {
  const order = { requested: 0, accepted: 1, declined: 2, anon: 3 }
  const ids = (Object.keys(NPCS) as NpcId[]).filter((id) => g.npcs[id].status !== 'anon').sort((a, b) => order[g.npcs[a].status] - order[g.npcs[b].status])
  if (!ids.length) return <T style={styles.empty}>아직 거래 신청이 없어요. 명성이 오르면 소문을 내던 손님들이 편지를 보내요.</T>
  return (
    <View style={{ gap: 10 }}>
      {ids.map((id) => (
        <RequestCard key={id} g={g} id={id} />
      ))}
    </View>
  )
}

function TradesTab({ g }: { g: FarmGame }) {
  const partners = (Object.keys(NPCS) as NpcId[]).filter((id) => g.npcs[id].status === 'accepted')
  if (!partners.length) return <T style={styles.empty}>거래하는 손님이 아직 없어요. 거래신청을 수락하면 작물 의뢰가 들어와요.</T>
  if (!g.orders.length) return <T style={styles.empty}>지금은 들어온 의뢰가 없어요. 하루가 지나면 새 의뢰가 올 수 있어요.</T>
  return (
    <View style={{ gap: 10 }}>
      {g.orders.map((o) => {
        const have = g.inventory[o.crop][o.grade]
        const ok = have >= o.qty
        return (
          <View key={o.id} style={styles.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Face g={g} id={o.npc} />
              <T bold style={{ flex: 1, fontSize: 13, color: '#5a4024' }}>{NPCS[o.npc].name}</T>
              <T style={{ fontSize: 11, color: o.daysLeft <= 1 ? '#b0452f' : colors.muted }}>{o.daysLeft}일 남음</T>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ width: 48, height: 48 }}>
                <Sprite name={o.grade === 0 ? o.crop : (gradeId(o.crop, o.grade) as SpriteName)} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <GradeTag grade={o.grade} />
                  <T bold style={{ fontSize: 14 }}>
                    {produceName(o.crop, o.grade)} × {o.qty}
                  </T>
                </View>
                <T style={{ fontSize: 11, color: colors.muted }}>{`"${NPCS[o.npc].order.say}"`}</T>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <T style={{ fontSize: 12, color: ok ? '#4f8a2a' : '#b0452f' }}>
                창고 {have} / {o.qty}
              </T>
              <T bold style={{ fontSize: 12, color: '#8a5a2a' }}>
                보상 {o.reward}G · 명성 +{o.fame}
              </T>
            </View>
            <YellowButton label={ok ? '납품하기' : '작물이 모자라요'} onPress={() => g.deliver(o.id)} />
          </View>
        )
      })}
    </View>
  )
}

function RumorPanel({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  // 새 소식이 있는 탭부터 연다.
  const [tab, setTab] = useState<RumorTab>(() => (g.unseen.requests ? 'requests' : g.unseen.trades ? 'trades' : 'town'))
  const { markSeen } = g
  // 보고 있는 탭에 새 소식이 오면 바로 읽음 처리.
  const viewingUnseen = g.unseen[tab]
  useEffect(() => {
    markSeen(tab)
  }, [tab, markSeen, viewingUnseen])
  const header = <PanelTabs tabs={RUMOR_TABS} tab={tab} onChange={setTab} dot={(id) => id !== 'town' && g.unseen[id]} />
  return (
    <Panel title="마을의 소문" icon="scroll" header={header} onClose={onClose}>
      {tab === 'town' ? <TownTab g={g} /> : tab === 'requests' ? <RequestsTab g={g} /> : <TradesTab g={g} />}
    </Panel>
  )
}

/** 상점은 ShopPanel 이 따로 그린다. */
export function TabPanel({ tab, g, place, onClose, panelGoldRef }: { tab: Exclude<Tab, 'shop'>; g: FarmGame; /** 지금 있는 섬: 도감이 이 섬 탭부터 연다. */ place: Island; onClose: () => void; panelGoldRef: Ref<HostInstance> }) {
  if (tab === 'settings') return <SettingsPanel g={g} onClose={onClose} />
  if (tab === 'farmer') return <FarmerPanel g={g} onClose={onClose} />
  if (tab === 'bag') return <BagPanel g={g} place={place} onClose={onClose} goldRef={panelGoldRef} />
  if (tab === 'book') return <BookPanel g={g} place={place} onClose={onClose} goldRef={panelGoldRef} />
  return <RumorPanel g={g} onClose={onClose} />
}

const styles = StyleSheet.create({
  paper: {
    width: '100%',
    maxHeight: '100%',
    padding: 4,
    backgroundColor: colors.paper,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#f8dfaa',
    borderBottomWidth: 2,
    borderBottomColor: '#d8ac6b',
  },
  headExtra: { marginLeft: 'auto', marginRight: 40, marginVertical: -6 },
  headText: { fontSize: 16, color: colors.sage, letterSpacing: 0.5 },
  body: { flexGrow: 0, flexShrink: 1 },
  close: { position: 'absolute', top: 8, right: 12, zIndex: 2 },
  closeBox: { width: 32, height: 32, backgroundColor: '#fffbeb', alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 20, lineHeight: 22, color: colors.ink },
  barHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  barLabel: { fontSize: 12, color: '#6b5a3e' },
  barTrack: { height: 10, overflow: 'hidden', backgroundColor: '#fff5da', borderWidth: 2.5, borderColor: '#774731' },
  newDot: {
    position: 'absolute',
    width: 10,
    height: 10,
    backgroundColor: '#ff8a3d',
    borderWidth: 2.5,
    borderColor: '#fff6ea',
  },
  tabBar: {
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: '#f8dfaa',
    borderBottomWidth: 2,
    borderBottomColor: '#d8ac6b',
  },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: 7,},
  tabItemOn: { backgroundColor: '#fff3d6' },
  card: { gap: 8, borderWidth: 2.5, borderColor: '#d6c39a', backgroundColor: '#fff8e6', padding: 12 },
  historyToggle: { alignSelf: 'flex-start', paddingVertical: 2 },
  historyItem: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fbf1dc', padding: 6 },
  moodTag: { paddingHorizontal: 5, paddingVertical: 1 },
  declineButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderWidth: 2,
    borderColor: '#b9a27a',
    backgroundColor: '#f3ead6',
  },
  empty: { fontSize: 13, lineHeight: 20, color: '#806044', textAlign: 'center', paddingVertical: 16 },
  bagRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bagRowHead: { width: 44, alignItems: 'center', gap: 2 },
  bagRowCards: { gap: 8, paddingRight: 4 },
  bagCard: {
    width: 112,
    alignItems: 'center',
    gap: 2,
    borderWidth: 2.5,
    borderColor: '#d6c39a',
    backgroundColor: '#fff8e6',
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  bagIcon: { width: 48, height: 48, marginVertical: 2 },
  bagCount: {
    position: 'absolute',
    right: -8,
    bottom: -4,
    minWidth: 20,
    paddingHorizontal: 4,
    backgroundColor: '#795137',
    borderWidth: 2.5,
    borderColor: '#fff6da',
    alignItems: 'center',
  },
  bagBtns: { flexDirection: 'row', gap: 4, marginTop: 4, alignSelf: 'stretch' },
  bagBtn: { flex: 1, alignItems: 'center', borderWidth: 2.5, borderColor: '#b9a27a', backgroundColor: '#f3ead6', paddingVertical: 2 },
  bagBtnAll: { borderColor: '#3e2818', backgroundColor: '#ffd86a' },
  bagBtnText: { fontSize: 10, color: '#2c1d0e' },
  gradeTag: { paddingHorizontal: 5, paddingVertical: 1 },
  gradeTagText: { fontSize: 9, color: '#fff' },
  stat: { flex: 1, backgroundColor: '#e9efd4', paddingHorizontal: 8, paddingVertical: 6 },
  portrait: {
    width: 80,
    height: 80,
    backgroundColor: '#fff2ac',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  tierBadge: { marginTop: 4, backgroundColor: colors.sage, paddingHorizontal: 8, paddingVertical: 2 },
  resetButton: {
    borderWidth: 2,
    borderColor: '#d9a9a9',
    backgroundColor: '#fbe9e9',
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  resetConfirm: {
    width: '100%',
    borderWidth: 2,
    borderColor: '#d9a9a9',
    backgroundColor: '#fbe9e9',
    padding: 12,
  },
  cancelButton: {
    flex: 1,
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: '#b8a788',
    backgroundColor: '#fff8e6',
    paddingVertical: 8,
  },
  resetConfirmButton: {
    flex: 1,
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: '#7a2626',
    backgroundColor: '#c23c3c',
    paddingVertical: 8,
  },
  tip: { backgroundColor: '#fbebc9', padding: 12 },
  roadLine: { position: 'absolute', top: 21, right: 32 + 21, width: 64 - 42, height: 4, backgroundColor: '#e0cfa8' },
  roadLineOn: { backgroundColor: '#9bc45a' },
  roadNode: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', backgroundColor: '#efe1bf', borderWidth: 2, borderColor: '#cdb588' },
  roadNodeGot: { backgroundColor: '#e4f1c8', borderColor: '#8fb35a' },
  roadNodeNext: { backgroundColor: '#fff3cf', borderColor: '#d8503c' },
  roadQ: { fontSize: 20, color: '#a88a5c' },
  roadLv: { marginTop: 4, fontSize: 11, color: '#5a4024' },
  roadName: { fontSize: 10, color: colors.mutedDark },
  buttonWrap: { paddingBottom: 4 },
  button: { alignItems: 'center', paddingVertical: 10, paddingHorizontal: 12, backgroundColor: colors.button },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rareCard: {
    width: '48%',
    minHeight: 92,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#d6c39a',
    backgroundColor: '#fff8e6',
    padding: 8,
  },
  cropCard: { flex: 1, alignItems: 'center', gap: 4, backgroundColor: '#fff5da', paddingVertical: 12 },
  rareCardActive: { borderColor: '#ebad49', borderWidth: 2, backgroundColor: '#fff2cf' },
  detailBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(44,29,14,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    zIndex: 10,
  },
  detailCard: {
    width: '100%',
    maxWidth: 360,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: '#fff8e6',
    padding: 16,
  },
  detailClose: {
    marginTop: 14,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderWidth: 2,
    borderColor: colors.buttonInk,
    backgroundColor: colors.button,
  },
  face: { width: 52, height: 52, alignItems: 'center', justifyContent: 'flex-end', borderWidth: 2, borderColor: '#b9a27a', backgroundColor: '#d5efff', overflow: 'hidden' },
  devChip: { paddingHorizontal: 10, paddingVertical: 6, borderWidth: 2, borderColor: '#8a78c8', backgroundColor: '#ffffff' },
  dev: { gap: 8, padding: 12, borderWidth: 2, borderColor: '#b0a2dc', backgroundColor: '#eee8ff' },
  soundBox: { gap: 10, padding: 12, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff3d6' },
  soundRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  soundLabel: { width: 52, fontSize: 13, color: '#5a4024' },
  toggle: { minWidth: 64, alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderWidth: 2, borderColor: '#b8a27a', backgroundColor: '#f4e6c4' },
  toggleOn: { borderColor: '#3f7a22', backgroundColor: '#5d9a3a' },
  step: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#b8a27a', backgroundColor: '#ffffff' },
  stepText: { fontSize: 16, lineHeight: 20, color: '#5a4024' },
  bar: { width: 12, alignSelf: 'flex-end', borderWidth: 2, borderColor: '#b8a27a', backgroundColor: '#f4e6c4' },
  barOn: { borderColor: '#3f7a22', backgroundColor: '#7cc04a' },
  bookHead: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 24 },
  bookCell: { height: 94, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff8e6' },
  // 한 줄에 일곱 칸. 넘치면 다음 줄로.
  bookSlot: { width: '13%' },
  claim: { borderWidth: 2, borderColor: colors.buttonInk, backgroundColor: colors.button, paddingHorizontal: 10, paddingVertical: 3 },
  logItem: { flexDirection: 'row', alignItems: 'center', gap: 10, borderLeftWidth: 4, paddingHorizontal: 12, paddingVertical: 8 },
})
