import type { ReactNode, Ref } from 'react'
import { StyleSheet, View, type HostInstance } from 'react-native'
import type { SpriteName } from '../../game/data'
import { FERT_PLUS_PRICE, ISLE_TOOLS, ISLE_TOOL_IDS, TOOL_IDS, TOOL_TIERS, isleTierLines, isleToolName, isleToolSprite, tierLines, toolName, toolSprite } from '../../game/tools'
import type { FarmGame } from '../../game/useFarmGame'
import { colors } from '../../theme'
import { GoldCounter } from '../Header'
import Sprite from '../Sprite'
import T from '../T'
import { Panel } from './Panels'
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

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  head: { fontSize: 13, color: '#5a4024', marginBottom: 8 },
  now: { fontSize: 10, color: colors.muted, textAlign: 'center', marginTop: 4 },
  note: { fontSize: 11, lineHeight: 16, color: colors.muted, textAlign: 'center', marginTop: 8 },
  done: { fontSize: 11, color: '#4f8a2a', marginTop: 8 },
})
