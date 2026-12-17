import type { ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { CROPS, GRADES, RARES, SELL_GRADES, gradeId, produceName, sellPrice, type CropId, type Grade, type RareId, type SpriteName } from '../../game/data'
import type { FarmGame } from '../../game/useFarmGame'
import { colors } from '../../theme'
import { CropSprite } from '../PlotTile'
import PopIn from '../PopIn'
import Sprite from '../Sprite'
import T from '../T'
import Trim from '../Trim'

export type Tab = 'farmer' | 'bag' | 'book' | 'scroll'

export const TABS: { id: Tab; label: string }[] = [
  { id: 'farmer', label: '농부' },
  { id: 'bag', label: '창고' },
  { id: 'book', label: '수첩' },
  { id: 'scroll', label: '소문' },
]

/* ---------- 공용 ---------- */

function Panel({ title, icon, children, onClose }: { title: string; icon?: SpriteName; children: ReactNode; onClose: () => void }) {
  return (
    <Trim radius={23} border={3} trim={3} style={styles.paper}>
      <View style={styles.head}>
        {icon && <Sprite name={icon} style={{ width: 28, height: 28 }} />}
        <T bold style={styles.headText}>{title}</T>
      </View>
      <ScrollView style={styles.body} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
      <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="닫기" hitSlop={8} style={styles.close}>
        <T bold style={styles.closeText}>×</T>
      </Pressable>
    </Trim>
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
        <View style={{ height: '100%', borderRadius: 99, width: `${max ? Math.min(100, (value / max) * 100) : 100}%`, backgroundColor: color }} />
      </View>
    </View>
  )
}

function GradeTag({ grade }: { grade: Grade }) {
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
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.button, pressed && { transform: [{ translateY: 2 }], boxShadow: undefined, backgroundColor: '#ffdf87' }]}
    >
      <T bold style={{ fontSize: 14, color: '#2c1d0e' }}>{label}</T>
    </Pressable>
  )
}

/* ---------- 탭 ---------- */

function FarmerPanel({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  return (
    <Panel title="나의 농부" onClose={onClose}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={styles.portrait}>
          <Sprite name="farmer" style={{ width: '100%', height: '100%' }} />
        </View>
        <View style={{ alignItems: 'flex-start' }}>
          <T bold style={{ fontSize: 18 }}>한결</T>
          <T style={{ fontSize: 12, color: colors.mutedDark }}>직업 · 농부 (비주류)</T>
          <View style={styles.tierBadge}>
            <T style={{ fontSize: 11, color: colors.sageText }}>{g.tier.title}</T>
          </View>
        </View>
      </View>
      <View style={{ marginTop: 16, gap: 12 }}>
        <View style={styles.tip}>
          <T style={{ fontSize: 12, lineHeight: 18 }}>괭이로 땅을 갈고 씨앗을 심어 보세요. 물을 준 날에만 작물이 자라요. 다 자라면 낫으로 수확하세요.</T>
        </View>
        <Bar label={`레벨 ${g.level} · 경험치`} value={g.levelXp} max={g.levelXpNeed} color="#ffc23a" />
        <T style={{ fontSize: 12, color: colors.mutedDark }}>
          {g.nextUnlock
            ? `Lv.${g.nextUnlock.level}에 새 작물 ${g.nextUnlock.options.length === 1 ? '지급' : `${g.nextUnlock.options.length}개 중 1개 선택`}`
            : '모든 해금 단계를 지났어요.'}
        </T>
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

function BagPanel({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  return (
    <Panel title="창고" icon="bag" onClose={onClose}>
      <View style={{ gap: 12 }}>
        {g.unlocked.map((k) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 32, height: 32 }}>
              <CropSprite crop={k} growth={9} />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              {/* 고급 이상은 한 번이라도 발견해야 창고에 줄이 생긴다. */}
              {SELL_GRADES.filter((gr) => gr === 0 || g.found[gradeId(k, gr)] > 0).map((gr) => (
                <View key={gr} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, opacity: g.inventory[k][gr] ? 1 : 0.5 }}>
                  <GradeTag grade={gr} />
                  <T style={{ fontSize: 13 }}>{produceName(k, gr)}</T>
                  <T style={{ fontSize: 13, marginLeft: 'auto' }}>× {g.inventory[k][gr]}</T>
                  <T style={{ width: 40, textAlign: 'right', fontSize: 12, color: colors.muted }}>{sellPrice(k, gr)}G</T>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>
      <View style={{ marginTop: 16 }}>
        <YellowButton label="장터에 내다 팔기" onPress={g.sell} />
      </View>
    </Panel>
  )
}

/** 해금한 작물만, 작물별로 고급 → 전설 순. 마나 송이는 맨 끝. */
const bookOrder = (unlocked: CropId[]): RareId[] => [
  ...unlocked.flatMap((k) => [CROPS[k].ripe, CROPS[k].top, CROPS[k].rare, CROPS[k].legend]),
  'mana_mushroom',
]

function BookPanel({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  if (g.bookUnlocked) {
    return (
      <Panel title="희귀 작물 도감" icon="book" onClose={onClose}>
        <View style={styles.grid2}>
          {bookOrder(g.unlocked).map((id) => (
            <View key={id} style={styles.rareCard}>
              {g.found[id] ? (
                <>
                  <GradeTag grade={RARES[id].grade} />
                  <Sprite name={id} style={{ width: 48, height: 48, marginTop: 4 }} />
                  <T bold style={{ marginTop: 4, fontSize: 12, textAlign: 'center' }}>
                    {RARES[id].name} × {g.found[id]}
                  </T>
                  <T style={{ fontSize: 10, color: colors.muted }}>{RARES[id].from}</T>
                </>
              ) : (
                <T style={{ fontSize: 20, color: '#aa916c' }}>?</T>
              )}
            </View>
          ))}
        </View>
      </Panel>
    )
  }
  return (
    <Panel title="재배 수첩" icon="sprout" onClose={onClose}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {g.unlocked.map((id) => (
          <View key={id} style={styles.cropCard}>
            <Sprite name={id} style={{ width: 44, height: 44 }} />
            <T bold style={{ fontSize: 14 }}>{CROPS[id].name}</T>
            <T style={{ fontSize: 12, color: '#806044' }}>{CROPS[id].days}일</T>
          </View>
        ))}
      </View>
      <T style={{ marginTop: 12, fontSize: 12, lineHeight: 18, color: '#806044' }}>
        파란 물방울이 보이면 물을 주세요. 비가 오는 날은 물뿌리개를 쉬게 해도 돼요.
      </T>
    </Panel>
  )
}

const LOG_STYLE = {
  rare: { borderLeftColor: '#6b7fd6', backgroundColor: '#e6e9fb' },
  system: { borderLeftColor: '#c98f3e', backgroundColor: '#f7e8c6' },
  rumor: { borderLeftColor: '#8a6a3e', backgroundColor: '#fff3d9' },
}

function RumorPanel({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  return (
    <Panel title="마을의 소문" icon="scroll" onClose={onClose}>
      <View style={{ gap: 10 }}>
        {g.log.map((e) => (
          <PopIn key={e.id} style={[styles.logItem, LOG_STYLE[e.kind]]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 }}>
              <T bold style={{ fontSize: 11, color: '#5a4024' }}>{e.who}</T>
              <T style={{ fontSize: 11, color: colors.muted }}>DAY {e.day}</T>
            </View>
            <T style={{ fontSize: 14, lineHeight: 19 }}>{e.kind === 'rumor' ? `"${e.text}"` : e.text}</T>
          </PopIn>
        ))}
      </View>
    </Panel>
  )
}

export function TabPanel({ tab, g, onClose }: { tab: Tab; g: FarmGame; onClose: () => void }) {
  if (tab === 'farmer') return <FarmerPanel g={g} onClose={onClose} />
  if (tab === 'bag') return <BagPanel g={g} onClose={onClose} />
  if (tab === 'book') return <BookPanel g={g} onClose={onClose} />
  return <RumorPanel g={g} onClose={onClose} />
}

const styles = StyleSheet.create({
  paper: {
    width: '100%',
    maxHeight: '100%',
    overflow: 'hidden',
    backgroundColor: colors.paper,
    boxShadow: '0 4px 0 #603922, 0 7px 13px rgba(53,36,16,0.33)',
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
  headText: { fontSize: 16, color: colors.sage, letterSpacing: 0.5 },
  body: { flexGrow: 0, flexShrink: 1 },
  close: {
    position: 'absolute',
    top: 9,
    right: 13,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fffbeb',
    borderWidth: 2,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  closeText: { fontSize: 20, lineHeight: 22, color: colors.ink },
  barHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  barLabel: { fontSize: 12, color: '#6b5a3e' },
  barTrack: { height: 10, overflow: 'hidden', borderRadius: 99, backgroundColor: '#fff5da', borderWidth: 1.5, borderColor: '#774731' },
  gradeTag: { borderRadius: 4, paddingHorizontal: 5, paddingVertical: 1 },
  gradeTagText: { fontSize: 9, color: '#fff' },
  stat: { flex: 1, borderRadius: 6, backgroundColor: '#e9efd4', paddingHorizontal: 8, paddingVertical: 6 },
  portrait: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff2ac',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  tierBadge: { marginTop: 4, borderRadius: 4, backgroundColor: colors.sage, paddingHorizontal: 8, paddingVertical: 2 },
  tip: { borderRadius: 12, backgroundColor: '#fbebc9', padding: 12 },
  button: {
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.buttonInk,
    backgroundColor: colors.button,
    boxShadow: '0 2px 0 #5a4024',
  },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rareCard: {
    width: '48%',
    flexGrow: 1,
    minHeight: 92,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d6c39a',
    backgroundColor: '#fff8e6',
    padding: 8,
  },
  cropCard: { flex: 1, alignItems: 'center', gap: 4, borderRadius: 8, backgroundColor: '#fff5da', paddingVertical: 12 },
  logItem: { borderRadius: 8, borderLeftWidth: 4, paddingHorizontal: 12, paddingVertical: 8 },
})
