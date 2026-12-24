import { useState, type ReactNode, type Ref } from 'react'
import { Pressable, ScrollView, StyleSheet, View, type HostInstance } from 'react-native'
import { AUCTION_NIGHTS, AUCTION_SLOTS, startBid } from '../../game/auction'
import { ALL_GRADES, PRODUCE, gradeId, produceName, sellPrice, type Grade, type ProduceId, type SpriteName } from '../../game/data'
import { FERT_PLUS_PRICE, ISLE_TOOLS, ISLE_TOOL_IDS, TOOL_IDS, TOOL_TIERS, isleTierLines, isleToolName, isleToolSprite, tierLines, toolName, toolSprite } from '../../game/tools'
import type { FarmGame } from '../../game/useFarmGame'
import { colors } from '../../theme'
import { GoldCounter } from '../Header'
import Sprite, { GradeSprite } from '../Sprite'
import T from '../T'
import { GradeTag, Panel } from './Panels'
import { BuyButton, Card } from './ShopPanel'

type Props = { g: FarmGame; onClose: () => void; goldRef: Ref<HostInstance> }

const ISLE_NAME = { mine: '광산섬', fishery: '어장섬', orchard: '과수원섬', ranch: '목장섬' } as const

function GoldPanel({ title, icon, g, onClose, goldRef, children }: Props & { title: string; icon: SpriteName; children: ReactNode }) {
  return (
    <Panel
      title={title}
      icon={icon}
      onClose={onClose}
      extra={
        <View ref={goldRef} collapsable={false}>
          <GoldCounter gold={g.gold} />
        </View>
      }
    >
      {children}
    </Panel>
  )
}

/** 도구상점: 도구마다 지금 단계와 다음 단계를 나란히 보여 준다. */
export function ToolShopPanel(props: Props) {
  const { g } = props
  return (
    <GoldPanel {...props} title="도구상점" icon="hoe_3">
      <View style={styles.grid}>
        {TOOL_IDS.map((t) => {
          const lv = g.extras.tools[t]
          const next = TOOL_TIERS[t][lv + 1]
          const show = next ? lv + 1 : lv
          return (
            <Card key={t} wide art={<Sprite name={toolSprite(t, show)} />} name={toolName(t, show)} lines={tierLines(t, show)}>
              {next ? (
                <>
                  <T style={styles.now}>지금: {toolName(t, lv)} · {tierLines(t, lv).join(' · ')}</T>
                  <BuyButton name={toolName(t, show)} price={{ gold: g.toolPrice(next.price) }} g={g} onPress={() => g.upgradeTool(t)} />
                </>
              ) : (
                <T bold style={styles.done}>최고 단계예요</T>
              )}
            </Card>
          )
        })}
      </View>
      <T bold style={styles.head}>섬 도구</T>
      <View style={styles.grid}>
        {ISLE_TOOL_IDS.map((t) => {
          const info = ISLE_TOOLS[t]
          const lv = g.extras.isleTools?.[t] ?? 0
          const next = info.tiers[lv + 1]
          const show = next ? lv + 1 : lv
          const open = g.extras[info.isle].open
          return (
            <Card key={t} wide art={<Sprite name={isleToolSprite(t, show)} />} name={isleToolName(t, show)} lines={isleTierLines(t, show)}>
              {!open ? (
                <T style={styles.now}>{ISLE_NAME[info.isle]}을 열면 살 수 있어요.</T>
              ) : next ? (
                <>
                  <T style={styles.now}>지금: {isleToolName(t, lv)} · {isleTierLines(t, lv).join(' · ')}</T>
                  <BuyButton name={isleToolName(t, show)} price={{ gold: g.toolPrice(next.price) }} g={g} onPress={() => g.upgradeIsleTool(t)} />
                </>
              ) : (
                <T bold style={styles.done}>최고 단계예요</T>
              )}
            </Card>
          )
        })}
      </View>
      <T bold style={styles.head}>비료</T>
      <View style={styles.grid}>
        <Card wide art={<Sprite name="fert_plus" />} name="고급 비료" lines={['자라는 작물에 뿌리면', '고급 이상으로 거둬요', '비싼 작물일수록 이득', `좋은 등급 확률 ×2 · 가진 것 ${g.extras.fertPlus}`]}>
          <T style={styles.now}>1개 사기</T>
          <BuyButton name="고급 비료 1개" price={{ gold: FERT_PLUS_PRICE }} g={g} onPress={() => g.buyFertPlus(1)} />
          <T style={styles.now}>5개 사기</T>
          <BuyButton name="고급 비료 5개" price={{ gold: FERT_PLUS_PRICE * 5 }} g={g} onPress={() => g.buyFertPlus(5)} />
        </Card>
      </View>
      <T style={styles.note}>강화한 도구는 바로 쓸 수 있고, 기력이 덜 들어요. 고급 비료는 밭 도구바의 비료로 뿌려요.</T>
    </GoldPanel>
  )
}

/** 경매장: 위에는 맡긴 작물, 아래에는 맡길 수 있는 창고 작물. */
export function AuctionPanel(props: Props) {
  const { g } = props
  const { auction } = g.extras
  const full = auction.length >= AUCTION_SLOTS
  const all = g.produce.flatMap((crop) => ALL_GRADES.filter((gr): gr is Exclude<Grade, 0> => gr > 0 && g.inventory[crop][gr] > 0).map((grade) => ({ crop, grade })))
  // 작물별로 보기: 맡길 게 있는 작물만 고를 수 있다. 고른 작물이 다 떨어지면 전체로 돌아간다.
  const crops = [...new Set(all.map((x) => x.crop))]
  const [pick, setPick] = useState<ProduceId | null>(null)
  const only = pick && crops.includes(pick) ? pick : null
  const goods = only ? all.filter((x) => x.crop === only) : all
  return (
    <GoldPanel {...props} title="경매장" icon="gavel">
      <T bold style={styles.head}>맡긴 작물 {auction.length} / {AUCTION_SLOTS}</T>
      <View style={styles.grid}>
        {Array.from({ length: AUCTION_SLOTS }, (_, i) => {
          const lot = auction[i]
          if (!lot)
            return (
              <View key={`empty${i}`} style={[styles.lot, styles.lotEmpty]}>
                <T style={styles.line}>빈자리</T>
              </View>
            )
          const price = sellPrice(lot.crop, lot.grade)
          return (
            <View key={lot.id} style={styles.lot}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <GradeSprite name={gradeId(lot.crop, lot.grade)} grade={lot.grade} />
                <View style={{ flex: 1, gap: 2 }}>
                  <T bold numberOfLines={1} style={{ fontSize: 12 }}>{produceName(lot.crop, lot.grade)}</T>
                  <T bold style={{ fontSize: 15, color: lot.bid >= price ? '#4f8a2a' : '#b0452f' }}>{lot.bid}G</T>
                  <T style={styles.line}>시세 {price}G</T>
                </View>
              </View>
              <T numberOfLines={1} style={styles.line}>{lot.bidder || '첫 손님을 기다리는 중'} · {AUCTION_NIGHTS - lot.nights}일 남음</T>
              <Pressable onPress={() => g.acceptLot(lot.id)} accessibilityRole="button" accessibilityLabel={`${produceName(lot.crop, lot.grade)} ${lot.bid}G에 팔기`} style={styles.accept}>
                <T bold style={{ fontSize: 12, color: '#2c1d0e' }}>이 값에 팔기</T>
              </Pressable>
            </View>
          )
        })}
      </View>
      <T style={styles.note}>시세의 70%에서 시작해 밤마다 값이 올라요. {AUCTION_NIGHTS}일이 지나면 마지막 값에 저절로 팔려요.</T>

      <T bold style={[styles.head, { marginTop: 14 }]}>창고에서 맡기기</T>
      {crops.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginBottom: 8 }} contentContainerStyle={styles.chips}>
          {[null, ...crops].map((c) => (
            <Pressable key={c ?? 'all'} onPress={() => setPick(c)} accessibilityRole="button" accessibilityState={{ selected: only === c }} accessibilityLabel={c ? `${PRODUCE[c].name}만 보기` : '전체 보기'} style={[styles.chip, only === c && styles.chipOn]}>
              {c && <Sprite name={c} size={24} />}
              <T bold={only === c} style={{ fontSize: 11 }}>{c ? `${PRODUCE[c].name} ${all.filter((x) => x.crop === c).reduce((n, x) => n + g.inventory[x.crop][x.grade], 0)}` : `전체 ${all.reduce((n, x) => n + g.inventory[x.crop][x.grade], 0)}`}</T>
            </Pressable>
          ))}
        </ScrollView>
      )}
      {goods.length ? (
        <View style={styles.grid}>
          {goods.map(({ crop, grade }) => (
            <View key={`${crop}-${grade}`} style={styles.good}>
              <GradeTag grade={grade} />
              <GradeSprite name={gradeId(crop, grade)} grade={grade} style={{ marginVertical: 2 }} />
              <T bold numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ fontSize: 11 }}>{produceName(crop, grade)}</T>
              <T style={styles.line}>{g.inventory[crop][grade]}개 · 시작 {startBid(crop, grade)}G</T>
              <Pressable
                onPress={() => g.listLot(crop, grade)}
                accessibilityRole="button"
                accessibilityLabel={`${produceName(crop, grade)} 맡기기`}
                style={[styles.accept, full && { backgroundColor: '#d8c8ac' }]}
              >
                <T bold style={{ fontSize: 12, color: full ? '#75654f' : '#2c1d0e' }}>맡기기</T>
              </Pressable>
            </View>
          ))}
        </View>
      ) : (
        <T style={styles.note}>고급 이상 작물을 거두면 여기에 맡길 수 있어요.</T>
      )}
    </GoldPanel>
  )
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  chips: { gap: 6, paddingHorizontal: 2 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 30, paddingHorizontal: 8, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff8e6' },
  chipOn: { borderColor: '#7b3a1d', backgroundColor: '#ffdb6c' },
  head: { fontSize: 13, color: '#5a4024', marginBottom: 8 },
  line: { fontSize: 10, color: colors.muted },
  now: { fontSize: 10, color: colors.muted, textAlign: 'center', marginTop: 4 },
  note: { fontSize: 11, lineHeight: 16, color: colors.muted, textAlign: 'center', marginTop: 8 },
  done: { fontSize: 11, color: '#4f8a2a', marginTop: 8 },
  lot: { width: 176, minHeight: 48, gap: 4, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff8e6', padding: 8 },
  lotEmpty: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#f4ead0' },
  good: { width: 104, alignItems: 'center', gap: 2, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff8e6', padding: 6 },
  accept: { alignSelf: 'stretch', alignItems: 'center', marginTop: 2, paddingVertical: 4, borderWidth: 2, borderColor: colors.buttonInk, backgroundColor: colors.button },
})
