// 동료 마을섬: 요리사의 주방 · 포션 공방 · 레시피 서재 · 동료 집. 요리사와 연구가가 마을을 걸어 다닌다.

import { Image } from 'expo-image'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { palWalks, villageScenes, type Scene } from '../assets'
import {
  ALCHEMIST_LEVEL,
  BATCH_MAX,
  MASTERY_STEPS,
  PALS,
  RECIPES,
  VILLAGE_LEVEL,
  VILLAGE_PRICE,
  batchItems,
  ingName,
  isOre,
  itemPrice,
  palLine,
  recipeOf,
  tierLabel,
  type Ingredient,
  type Item,
  type PalId,
  type Recipe,
  type RecipeId,
} from '../game/companions'
import { GRADES, PRODUCE_IDS, gradeId, type Grade, type SpriteName } from '../game/data'
import { ORE_IDS } from '../game/mine'
import type { FarmGame } from '../game/useFarmGame'
import { PX, colors } from '../theme'
import { SkyLife } from './Ambience'
import Backdrop, { backdropFrame } from './Backdrop'
import { Walker } from './Farmyard'
import { Modal, type Bridge } from './Orchard'
import { PanelTabs, YellowButton } from './panels/Panels'
import { ROUTES } from './routes'
import Sprite from './Sprite'
import T from './T'

export const VILLAGE_BRIDGE: Bridge = { sprite: 'npc_cook', name: '동료 마을섬', note: '요리사가 기다리는 마을이에요. 재료를 건네면 밤새 연구해서 요리 레시피를 알아내요. Lv.14 엔 포션 연구가도 이사 와요.', need: VILLAGE_LEVEL, price: VILLAGE_PRICE }

const at = (cx: number, cy: number, x: number, y: number) => ({ left: cx + (x - 240) * PX, top: cy + (y - 135) * PX })
export const ingSprite = (id: Ingredient, grade: Grade = 0): SpriteName => (isOre(id) ? id : grade ? (gradeId(id, grade) as SpriteName) : id)
const stars = (n: number) => '★'.repeat(n)

export type VillageOpen = { kind: 'pal'; who: PalId } | { kind: 'book' } | { kind: 'house'; who: PalId }

/** 건물 자리 (밑동 한가운데, 폭 · 높이). */
const BUILDINGS: { id: string; label: string; x: number; y: number; w: number; h: number; open: VillageOpen }[] = [
  { id: 'kitchen', label: '요리사의 주방', x: 148, y: 116, w: 62, h: 50, open: { kind: 'pal', who: 'cook' } },
  { id: 'lab', label: '포션 공방', x: 332, y: 116, w: 64, h: 56, open: { kind: 'pal', who: 'alchemist' } },
  { id: 'library', label: '레시피 서재', x: 240, y: 108, w: 60, h: 80, open: { kind: 'book' } },
  { id: 'house_cook', label: '마르코의 집', x: 112, y: 186, w: 44, h: 42, open: { kind: 'house', who: 'cook' } },
  { id: 'house_alc', label: '리라의 집', x: 368, y: 186, w: 44, h: 42, open: { kind: 'house', who: 'alchemist' } },
]

/** 마을을 걷는 동료: 누르면 말풍선 (하루 첫 대화엔 기분이 오른다). */
function Pal({ g, who, cx, cy, start, onOpen }: { g: FarmGame; who: PalId; cx: number; cy: number; start: number; onOpen: (o: VillageOpen) => void }) {
  const p = g.extras.village[who]
  const [say, setSay] = useState<{ text: string; n: number } | null>(null)
  useEffect(() => {
    if (!say) return
    const t = setTimeout(() => setSay(null), 3200)
    return () => clearTimeout(t)
  }, [say])
  const route = ROUTES.village
  const r = { ...route, nodes: [...route.nodes.slice(start), ...route.nodes.slice(0, start)], edges: route.edges.map(([a, b]) => [(a - start + route.nodes.length) % route.nodes.length, (b - start + route.nodes.length) % route.nodes.length] as const) }
  const ready = Boolean(p.finding || p.batch?.left === 0)
  return (
    <Walker
      cx={cx}
      cy={cy}
      route={r}
      sheet={palWalks[who]}
      tall={24}
      label={`${PALS[who].job} ${PALS[who].name}`}
      onPress={() => {
        g.talkTo(who)
        setSay((s) => ({ text: ready ? '아침에 알려 드릴 게 있어요! 제 가게로 와 주세요.' : palLine(who, p.mood), n: (s?.n ?? 0) + 1 }))
      }}
      onLongPress={() => onOpen({ kind: 'house', who })}
    >
      {ready && !say && (
        <View style={styles.bang} pointerEvents="none">
          <T bold style={styles.bangText}>!</T>
        </View>
      )}
      {say && (
        <View key={say.n} style={styles.say} pointerEvents="none">
          <T bold style={styles.sayName}>{PALS[who].name}</T>
          <T style={styles.sayText}>{say.text}</T>
        </View>
      )}
    </Walker>
  )
}

export function Village({ g, scene, cx, cy, disabled, onOpen }: { g: FarmGame; scene: Scene; cx: number; cy: number; disabled: boolean; onOpen: (o: VillageOpen) => void }) {
  const frame = backdropFrame(cx, cy)
  const v = g.extras.village
  const news = (who: PalId) => Boolean(v[who].finding || v[who].batch?.left === 0)
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={disabled ? 'none' : 'box-none'}>
      <Backdrop island="village" scene={scene} cx={cx} cy={cy} />
      <View style={frame} pointerEvents="none">
        <SkyLife rain={g.rain} />
        <Image source={villageScenes[scene].front} contentFit="fill" style={StyleSheet.absoluteFill} />
      </View>
      {BUILDINGS.map((b) => {
        const p = at(cx, cy, b.x, b.y)
        const locked = b.id === 'lab' && !v.alchemist.here
        const dot = b.open.kind === 'pal' && news(b.open.who)
        return (
          <Pressable key={b.id} onPress={() => (locked ? g.flash(`포션 연구가는 Lv.${ALCHEMIST_LEVEL}에 이사 와요.`) : onOpen(b.open))} accessibilityRole="button" accessibilityLabel={b.label} style={({ pressed }) => [{ position: 'absolute', left: p.left - (b.w * PX) / 2, top: p.top - b.h * PX, width: b.w * PX, height: b.h * PX }, pressed && { transform: [{ translateY: 2 }] }]}>
            <View style={styles.signWrap} pointerEvents="none">
              <View style={[styles.tag, locked && { backgroundColor: 'rgba(120,96,70,0.9)' }, dot && { backgroundColor: '#3f7a22' }]}>
                <T bold numberOfLines={1} style={styles.tagText}>{locked ? `${b.label} (Lv.${ALCHEMIST_LEVEL})` : dot ? `${b.label} · 소식!` : b.label}</T>
              </View>
            </View>
          </Pressable>
        )
      })}
      <Walker cx={cx} cy={cy} route={ROUTES.village} skin={g.extras.skin} />
      <Pal g={g} who="cook" cx={cx} cy={cy} start={4} onOpen={onOpen} />
      {v.alchemist.here && <Pal g={g} who="alchemist" cx={cx} cy={cy} start={5} onOpen={onOpen} />}
    </View>
  )
}

/* ---------- 창 ---------- */

function Hearts({ mood }: { mood: number }) {
  return <T style={{ fontSize: 12, color: '#d04870' }}>{'♥'.repeat(mood)}<T style={{ color: '#d8c4b0' }}>{'♥'.repeat(5 - mood)}</T></T>
}

function PalHead({ g, who }: { g: FarmGame; who: PalId }) {
  const p = g.extras.village[who]
  const lv = g.palLevel(who)
  const next = lv < 3 ? (MASTERY_STEPS as readonly number[])[lv] : undefined
  return (
    <View style={styles.head}>
      <View style={styles.frame}>
        <Sprite name={`npc_${who}`} size={56} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T bold style={{ fontSize: 16, color: '#5a4024' }}>{PALS[who].job} {PALS[who].name}</T>
        <T style={styles.line}>숙련도 {lv}단계{next !== undefined ? ` (${p.mastery}/${next})` : ' (최고)'}</T>
        <Hearts mood={p.mood} />
      </View>
    </View>
  )
}

/** 재료 고르기 칸: 창고의 산물(등급별)과, 연구가라면 광석. */
function Picker({ g, who, pick, onToggle }: { g: FarmGame; who: PalId; pick: Item[]; onToggle: (x: Item) => void }) {
  const items: (Item & { have: number })[] = [
    ...PRODUCE_IDS.flatMap((id) => (Object.keys(g.inventory[id]) as unknown as Grade[]).map((gr) => Number(gr) as Grade).filter((gr) => g.inventory[id][gr] > 0).map((grade) => ({ id: id as Ingredient, grade, have: g.inventory[id][grade] }))),
    ...(who === 'alchemist' ? ORE_IDS.filter((o) => g.extras.mine.ores[o] > 0).map((o) => ({ id: `ore_${o}` as Ingredient, grade: 0 as Grade, have: g.extras.mine.ores[o] })) : []),
  ]
  if (!items.length) return <T style={styles.note}>창고에 재료가 없어요. 작물을 거둬 오세요!</T>
  return (
    <View style={styles.grid}>
      {items.map((x) => {
        const on = pick.some((q) => q.id === x.id && q.grade === x.grade)
        return (
          <Pressable key={`${x.id}:${x.grade}`} onPress={() => onToggle(x)} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`${ingName(x.id)} ${GRADES[x.grade].label}`} style={[styles.cell, on && styles.cellOn, { borderColor: on ? '#3f7a22' : GRADES[x.grade].color }]}>
            <Sprite name={ingSprite(x.id, x.grade)} size={28} />
            <T style={styles.cellText}>{x.have}</T>
          </Pressable>
        )
      })}
    </View>
  )
}

function RecipeRow({ g, r, who }: { g: FarmGame; r: Recipe; who: PalId }) {
  const [star, setStar] = useState<1 | 2 | 3>(1)
  const id = r.id as RecipeId
  const n = g.canBatch(id, star)
  return (
    <View style={styles.row}>
      <Sprite name={`rc_${id}`} size={32} />
      <View style={{ flex: 1, gap: 2 }}>
        <T bold style={{ fontSize: 13, color: colors.text }}>{r.name} <T style={styles.line}>{itemPrice(id, star)}G</T></T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          {batchItems(r, star).map((x) => (
            <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Sprite name={ingSprite(x.id, x.grade)} size={16} />
              <T style={[styles.line, g.itemHave(x) < 1 && { color: '#b0452f' }]}>{g.itemHave(x)}</T>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {([1, 2, 3] as const).map((s) => (
            <Pressable key={s} onPress={() => setStar(s)} style={[styles.chip, star === s && styles.chipOn]} accessibilityRole="button" accessibilityLabel={tierLabel(s)}>
              <T bold style={{ fontSize: 10, color: star === s ? '#fff' : '#8a7458' }}>{stars(s)}</T>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={{ width: 92 }}>
        <YellowButton label={n ? `${n}개 만들기` : '재료 부족'} onPress={() => n > 0 && g.startBatch(who, id, star, n)} />
      </View>
    </View>
  )
}

/** 동료의 가게: 아침 결과 · 연구 맡기기 · 만들기. */
export function PalModal({ g, who, onClose }: { g: FarmGame; who: PalId; onClose: () => void }) {
  const p = g.extras.village[who]
  const [tab, setTab] = useState<'research' | 'make'>(p.finding || !g.extras.village.known.some((r) => recipeOf(r).who === who) ? 'research' : 'make')
  const [pick, setPick] = useState<Item[]>([])
  const toggle = (x: Item) => setPick((cur) => (cur.some((q) => q.id === x.id && q.grade === x.grade) ? cur.filter((q) => !(q.id === x.id && q.grade === x.grade)) : cur.length >= 3 || cur.some((q) => q.id === x.id) ? cur : [...cur, { id: x.id, grade: x.grade }]))
  const known = g.extras.village.known.filter((r) => recipeOf(r).who === who)
  return (
    <Modal maxWidth={600} onClose={onClose}>
      <PalHead g={g} who={who} />
      {p.finding && (
        <View style={styles.finding}>
          {p.finding.recipe ? (
            <>
              <Sprite name={`rc_${p.finding.recipe}`} size={56} />
              <T bold style={{ fontSize: 15, color: '#3f7a22' }}>새 레시피! 「{recipeOf(p.finding.recipe).name}」</T>
              <T style={styles.note}>{recipeOf(p.finding.recipe).desc}</T>
            </>
          ) : (
            <>
              <View style={{ flexDirection: 'row', gap: 4 }}>
                {p.finding.items.map((x) => (
                  <Sprite key={`${x.id}${x.grade}`} name={ingSprite(x.id, x.grade)} size={24} />
                ))}
              </View>
              {p.finding.hints.map((h) => (
                <T key={h} style={{ fontSize: 13, color: '#5a4024' }}>“{h}”</T>
              ))}
            </>
          )}
          <View style={{ alignSelf: 'stretch' }}>
            <YellowButton label="알았어요" onPress={() => g.readFinding(who)} />
          </View>
        </View>
      )}
      <View style={{ alignSelf: 'stretch' }}>
        <PanelTabs tabs={[{ id: 'research', label: '연구' }, { id: 'make', label: `만들기 (${known.length})` }]} tab={tab} onChange={setTab} />
      </View>
      {tab === 'research' ? (
        p.research ? (
          <View style={{ alignItems: 'center', gap: 4 }}>
            <View style={{ flexDirection: 'row', gap: 4 }}>
              {p.research.map((x) => (
                <Sprite key={`${x.id}${x.grade}`} name={ingSprite(x.id, x.grade)} size={28} />
              ))}
            </View>
            <T style={styles.note}>오늘 밤 연구할게요. 내일 아침에 결과를 알려 드릴게요!</T>
          </View>
        ) : (
          <>
            <T style={styles.note}>재료를 2~3개 골라 건네 주세요 (같은 작물은 하나만). 등급이 높을수록 힌트가 많아요. 하루 한 번.</T>
            <Picker g={g} who={who} pick={pick} onToggle={toggle} />
            <View style={{ alignSelf: 'stretch' }}>
              <YellowButton label={pick.length >= 2 ? `${pick.map((x) => ingName(x.id)).join(' + ')} 건네기` : '재료를 2개 이상 골라 주세요'} onPress={() => pick.length >= 2 && g.startResearch(who, pick) && setPick([])} />
            </View>
          </>
        )
      ) : p.batch ? (
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Sprite name={`rc_${p.batch.recipe}`} size={48} />
          <T bold style={{ fontSize: 14, color: colors.text }}>{recipeOf(p.batch.recipe).name} {stars(p.batch.star)} × {p.batch.n}</T>
          {p.batch.left > 0 ? <T style={styles.note}>만드는 중이에요. 내일 아침이면 다 돼요.</T> : <YellowButton label="받기" onPress={() => g.takeBatch(who)} />}
        </View>
      ) : known.length ? (
        <View style={{ alignSelf: 'stretch', gap: 6 }}>
          {known.map((id) => (
            <RecipeRow key={id} g={g} r={recipeOf(id)} who={who} />
          ))}
          <T style={styles.note}>한 번에 {BATCH_MAX}개까지, 하룻밤 걸려요. ★ 은 재료 등급 (★ 일반 · ★★ 고급 · ★★★ 최상급). {who === 'cook' ? '요리는 사흘이면 상해요.' : '포션은 상하지 않아요.'} 창고에서 바로 팔면 도매가(60%)이고, 제값은 시장섬 가게에서 받아요.</T>
        </View>
      ) : (
        <T style={styles.note}>아직 아는 레시피가 없어요. 먼저 연구해 주세요!</T>
      )}
    </Modal>
  )
}

/** 레시피 서재: 알아낸 레시피 모음 (모르는 칸은 ?). */
export function BookModal({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const [tab, setTab] = useState<PalId>('cook')
  const known = g.extras.village.known
  const list = RECIPES.filter((r) => r.who === tab)
  return (
    <Modal maxWidth={620} onClose={onClose}>
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>레시피 서재</T>
      <View style={{ alignSelf: 'stretch' }}>
        <PanelTabs tabs={[{ id: 'cook', label: `요리 ${known.filter((r) => recipeOf(r).who === 'cook').length}/${RECIPES.filter((r) => r.who === 'cook').length}` }, { id: 'alchemist', label: `포션 ${known.filter((r) => recipeOf(r).who === 'alchemist').length}/${RECIPES.filter((r) => r.who === 'alchemist').length}` }]} tab={tab} onChange={setTab} />
      </View>
      <View style={styles.grid}>
        {list.map((r) => {
          const ok = known.includes(r.id as RecipeId)
          return (
            <View key={r.id} style={styles.book}>
              {ok ? <Sprite name={`rc_${r.id as RecipeId}`} size={32} /> : <T bold style={{ fontSize: 22, color: '#c4a272' }}>?</T>}
              <T bold numberOfLines={1} style={{ fontSize: 11, color: ok ? colors.text : '#b09878' }}>{ok ? r.name : `${'★'.repeat(r.skill)} ${r.rare ? '특별' : '???'}`}</T>
              {ok && (
                <View style={{ flexDirection: 'row' }}>
                  {r.needs.map((n) => (
                    <Sprite key={n} name={ingSprite(n)} size={14} />
                  ))}
                </View>
              )}
            </View>
          )
        })}
      </View>
      <T style={styles.note}>★ 는 필요한 숙련도. “특별” 레시피는 희귀 이상 재료가 있어야 알아낼 수 있어요.</T>
    </Modal>
  )
}

/** 동료 집: 숙련도 · 기분, 이야기 나누기. */
export function HouseModal({ g, who, onClose }: { g: FarmGame; who: PalId; onClose: () => void }) {
  const p = g.extras.village[who]
  const [line, setLine] = useState(() => palLine(who, p.mood))
  if (!p.here) return null
  return (
    <Modal maxWidth={380} onClose={onClose}>
      <PalHead g={g} who={who} />
      <T style={{ fontSize: 13, lineHeight: 19, color: '#6b5a3e', textAlign: 'center' }}>“{line}”</T>
      <View style={{ alignSelf: 'stretch' }}>
        <YellowButton
          label={p.talked >= g.day ? '오늘은 이야기를 나눴어요' : '이야기 나누기 (기분 +1)'}
          onPress={() => {
            g.talkTo(who)
            setLine(palLine(who, Math.min(5, p.mood + 1)))
          }}
        />
      </View>
      <T style={styles.note}>매일 들러 이야기하면 기분이 좋아져요. 기분이 4 이상이면 가끔 품질이 한 단계 올라가요. 하루 안 들르면 조금 서운해해요.</T>
    </Modal>
  )
}

const styles = StyleSheet.create({
  tag: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 4, paddingVertical: 1, backgroundColor: 'rgba(58,32,34,0.85)' },
  tagText: { fontSize: 10, color: '#ffffff' },
  signWrap: { position: 'absolute', bottom: -14, left: -30, right: -30, alignItems: 'center' },
  bang: { position: 'absolute', bottom: 24 * PX + 2, left: 8, width: 16, height: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffcc40', borderWidth: 2, borderColor: '#4a2a2c' },
  bangText: { fontSize: 12, lineHeight: 14, color: '#4a2a2c' },
  say: { position: 'absolute', bottom: 24 * PX + 6, left: 16 - 75, width: 150, paddingHorizontal: 6, paddingVertical: 4, backgroundColor: '#fff9e9', borderWidth: 2, borderColor: '#4a2a2c', zIndex: 10 },
  sayName: { fontSize: 9, lineHeight: 12, color: '#a0603a' },
  sayText: { fontSize: 11, lineHeight: 15, color: '#4a2a2c' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch' },
  frame: { padding: 3, backgroundColor: '#fff3d6', borderWidth: 3, borderColor: '#c8902a' },
  line: { fontSize: 11, color: colors.muted },
  note: { fontSize: 12, lineHeight: 18, color: '#6b5a3e', textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'center', alignSelf: 'stretch' },
  cell: { width: 44, alignItems: 'center', paddingVertical: 2, borderWidth: 2, backgroundColor: '#fff3d6' },
  cellOn: { backgroundColor: '#dff2c8' },
  cellText: { fontSize: 10, color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 6, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff3d6' },
  chip: { paddingHorizontal: 6, paddingVertical: 1, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fffaf0' },
  chipOn: { backgroundColor: '#c8902a', borderColor: '#a06a1a' },
  finding: { alignSelf: 'stretch', alignItems: 'center', gap: 6, padding: 10, borderWidth: 2, borderColor: '#8ac86a', backgroundColor: '#f2fbe8' },
  book: { width: 96, alignItems: 'center', gap: 2, padding: 6, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff3d6', minHeight: 70, justifyContent: 'center' },
})
