import { useState, type ReactNode, type Ref } from 'react'
import { Pressable, StyleSheet, View, type HostInstance } from 'react-native'
import { CROPS, lockedLeftovers, type SpriteName } from '../../game/data'
import { CHICKEN, CHICKEN_MAX, DECOS, DECO_SLOTS, DOGS, EGG_DAYS, EGG_PRICE, SKINS, dogSprite, seasonOf, seedPrice, skinSprite, type Price } from '../../game/shop'
import { HAY_PER_WHEAT, HAY_PRICE } from '../../game/ranch'
import { BAITS, BAIT_IDS } from '../../game/fishery'
import { ISLE_TOOLS, isleTierLines, isleToolName, isleToolSprite } from '../../game/tools'
import type { FarmGame } from '../../game/useFarmGame'
import { colors } from '../../theme'
import { GoldCounter } from '../Header'
import Sprite, { Icon } from '../Sprite'
import T from '../T'
import Trim from '../Trim'
import { Panel, PanelTabs } from './Panels'
import { ThemePreview, ThemeShot, themeShots } from '../ThemePreview'
import { AdButton } from '../AdButton'
import { THEMES, THEME_IDS, THEME_PRICE, type ThemeId } from '../../game/theme'

type ShopTab = 'seeds' | 'decos' | 'animals' | 'skins' | 'themes' | 'islands'
const SHOP_TABS: { id: ShopTab; label: string }[] = [
  { id: 'seeds', label: '씨앗' },
  { id: 'decos', label: '장식' },
  { id: 'animals', label: '동물' },
  { id: 'skins', label: '옷' },
  { id: 'themes', label: '테마' },
  { id: 'islands', label: '섬 물건' },
]

/** 값이 적힌 사기 버튼. 모자라면 흐리게 보이지만, 누르면 얼마가 필요한지 알려 준다. */
export function BuyButton({ name, price, g, onPress }: { name: string; price: Price; g: FarmGame; onPress: () => void }) {
  const enough = g.gold >= (price.gold ?? 0) && g.diamonds >= (price.diamonds ?? 0)
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${name} 사기`} style={styles.buyWrap}>
      {({ pressed }) => (
        <Trim
          lip={pressed ? 0 : 2}
          lipColor={colors.buttonInk}
          trimColor={enough ? '#ffe9a8' : '#e6dcc6'}
          style={[styles.buy, !enough && { backgroundColor: '#d8c8ac' }, pressed && { transform: [{ translateY: 2 }] }]}
        >
          <Icon name={price.diamonds ? 'gem' : 'coin'} size={16} />
          <T bold style={{ fontSize: 12, color: enough ? '#2c1d0e' : '#75654f' }}>{price.diamonds ?? price.gold}</T>
        </Trim>
      )}
    </Pressable>
  )
}

export function Card({ art, name, lines, wide, children }: { art: ReactNode; name: string; lines: string[]; wide?: boolean; children?: ReactNode }) {
  return (
    <View style={[styles.card, wide && { width: 168 }]}>
      {art}
      <T bold style={{ fontSize: 13 }}>{name}</T>
      {lines.map((l) => (
        <T key={l} style={styles.line}>{l}</T>
      ))}
      <View style={{ flexGrow: 1 }} />
      {children}
    </View>
  )
}

const art = (name: SpriteName) => <Sprite name={name} />

function Seeds({ g }: { g: FarmGame }) {
  const left = lockedLeftovers(g.unlocked, g.unlockStage)
  if (!left.length)
    return (
      <T style={styles.empty}>
        {g.nextUnlock ? '지금은 들어온 씨앗이 없어요. 레벨이 올라 작물을 고르면, 고르지 않은 작물이 여기 들어와요.' : '모든 씨앗을 가지고 있어요!'}
      </T>
    )
  return (
    <View style={styles.grid}>
      {left.map((c) => (
        <Card key={c} art={art(c)} name={CROPS[c].name} lines={[`${CROPS[c].days}일 · 개당 ${CROPS[c].price}G`, `제철 ${seasonOf(c)}`]}>
          <BuyButton name={`${CROPS[c].name} 씨앗`} price={{ gold: seedPrice(c) }} g={g} onPress={() => g.buySeed(c)} />
        </Card>
      ))}
    </View>
  )
}

const SLOT_NAMES = ['왼쪽 위', '왼쪽 가운데', '왼쪽 아래', '오른쪽 위', '오른쪽 가운데', '오른쪽 아래']

function Decos({ g }: { g: FarmGame }) {
  const { decoSlots, decoStock } = g.extras
  // 고른 자리. 이미 차 있으면(방금 놓았으면) 다음 빈자리를 쓴다.
  const [picked, setPicked] = useState(0)
  const target = decoSlots[picked] === null ? picked : decoSlots.indexOf(null)
  const slot = (i: number) => {
    const id = decoSlots[i]
    return (
      <Pressable
        key={i}
        onPress={() => (id ? g.takeDeco(i) : setPicked(i))}
        accessibilityRole="button"
        accessibilityState={{ selected: target === i }}
        accessibilityLabel={`${SLOT_NAMES[i]} 자리${id ? ', 거두기' : ', 비어 있음'}`}
        style={[styles.slot, target === i && styles.slotOn]}
      >
        {id ? <Sprite name={id} /> : <T style={styles.line}>{target === i ? '여기에' : '빈자리'}</T>}
      </Pressable>
    )
  }
  const half = DECO_SLOTS / 2
  return (
    <View style={{ gap: 10 }}>
      <View style={styles.map}>
        <View style={styles.slots}>{Array.from({ length: half }, (_, i) => slot(i))}</View>
        <View style={styles.field}>
          <T bold style={{ fontSize: 13, color: '#6a4020' }}>밭</T>
        </View>
        <View style={styles.slots}>{Array.from({ length: half }, (_, i) => slot(i + half))}</View>
      </View>
      <T style={styles.line}>왼쪽부터 위 · 가운데 · 아래 자리예요. 빈자리를 고르고 장식을 사세요. 놓은 장식을 누르면 거둬서 다시 쓸 수 있어요.</T>
      <View style={styles.grid}>
        {DECOS.map((d) => {
          const stock = decoStock[d.id] ?? 0
          return (
            <Card key={d.id} art={art(d.id)} name={d.name} lines={stock ? [`보관 ${stock}개`] : []}>
              {stock > 0 && (
                <Pressable onPress={() => g.placeDeco(d.id, target)} accessibilityRole="button" accessibilityLabel={`${d.name} 놓기`} style={styles.place}>
                  <T bold style={{ fontSize: 12, color: '#ffffff' }}>놓기</T>
                </Pressable>
              )}
              <BuyButton name={d.name} price={d.price} g={g} onPress={() => g.buyDeco(d.id, target)} />
            </Card>
          )
        })}
      </View>
    </View>
  )
}

function Animals({ g }: { g: FarmGame }) {
  const { chickens, dogs, dogNow } = g.extras
  return (
    <View style={{ gap: 10 }}>
      <View style={styles.grid}>
        <Card art={art('chick')} name="닭" lines={[`${EGG_DAYS}일에 한 번 달걀 (${EGG_PRICE}G)`, `${chickens.length} / ${CHICKEN_MAX}마리`]}>
          {chickens.length < CHICKEN_MAX ? <BuyButton name="닭" price={CHICKEN} g={g} onPress={g.buyChicken} /> : <T bold style={styles.done}>모두 데려왔어요</T>}
        </Card>
        {DOGS.map((d) => (
          <Card key={d.id} art={art(dogSprite(d.id))} name={d.name} lines={[]}>
            {dogs.includes(d.id) ? (
              <OwnedButton on={dogNow === d.id} now="함께 있어요" pick="부르기" label={`${d.name} 부르기`} onPress={() => g.callDog(d.id)} />
            ) : (
              <BuyButton name={d.name} price={d.price} g={g} onPress={() => g.buyDog(d.id)} />
            )}
          </Card>
        ))}
      </View>
      <T style={styles.line}>강아지는 밤사이 가끔 다이아를 물어 오고 까마귀를 쫓아 줘요. 하는 일은 모두 같고, 한 마리씩 함께 다녀요.</T>
    </View>
  )
}

/** 이미 가진 것: 쓰고 있으면 표시만, 아니면 고르는 버튼. */
/** 섬 물건: 어장 낚싯대 강화 · 미끼, 목장 건초. 다리를 놓은 섬 것만 판다. */
function IslandGoods({ g }: { g: FarmGame }) {
  const { ranch, fishery } = g.extras
  if (!ranch.open && !fishery.open) return <T style={styles.empty}>어장섬이나 목장섬으로 다리를 놓으면 낚싯대 · 미끼 · 건초를 팔아요.</T>
  const lv = g.extras.isleTools?.rod ?? 0
  const next = ISLE_TOOLS.rod.tiers[lv + 1]
  return (
    <View style={{ gap: 10 }}>
      <View style={styles.grid}>
        {fishery.open && (
          <Card art={art(isleToolSprite('rod', next ? lv + 1 : lv))} name={isleToolName('rod', next ? lv + 1 : lv)} lines={isleTierLines('rod', next ? lv + 1 : lv)}>
            {next ? <BuyButton name={isleToolName('rod', lv + 1)} price={{ gold: g.toolPrice(next.price) }} g={g} onPress={() => g.upgradeIsleTool('rod')} /> : <T bold style={styles.done}>최고 낚싯대예요</T>}
          </Card>
        )}
        {fishery.open &&
          BAIT_IDS.map((id) => {
            const b = BAITS[id]
            return (
              <Card key={id} art={art(b.sprite)} name={`${b.name} ${b.pack}개`} lines={[b.note, `가진 것 ${fishery.baits?.[id] ?? 0}개`]}>
                <BuyButton name={b.name} price={{ gold: b.price }} g={g} onPress={() => g.buyBait(id)} />
              </Card>
            )
          })}
        {ranch.open && (
          <Card art={art('hay')} name="건초 10개" lines={[`하루 한 마리에 하나`, `가진 것 ${ranch.hay}개`]}>
            <BuyButton name="건초" price={{ gold: HAY_PRICE * 10 }} g={g} onPress={() => g.buyHay(10)} />
          </Card>
        )}
        {ranch.open && (
          <Card art={art('wheat')} name="건초 만들기" lines={[`밀 1개 → 건초 ${HAY_PER_WHEAT}개`, `창고의 밀 ${g.inventory.wheat[0]}개`]}>
            <Pressable onPress={g.wheatToHay} accessibilityRole="button" accessibilityLabel="밀로 건초 만들기" style={styles.pick}>
              <T bold style={{ fontSize: 12, color: '#ffffff' }}>만들기</T>
            </Pressable>
          </Card>
        )}
      </View>
    </View>
  )
}

function OwnedButton({ on, now, pick, label, onPress }: { on: boolean; now: string; pick: string; label: string; onPress: () => void }) {
  return on ? (
    <T bold style={styles.done}>{now}</T>
  ) : (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.pick}>
      <T bold style={{ fontSize: 12, color: '#ffffff' }}>{pick}</T>
    </Pressable>
  )
}

function Skins({ g }: { g: FarmGame }) {
  const { skins, skin } = g.extras
  return (
    <View style={styles.grid}>
      {SKINS.map((k) => (
        <Card key={k.id} art={art(skinSprite(k.id, g.extras.profile?.gender))} name={k.name} lines={[]}>
          {skins.includes(k.id) ? (
            <OwnedButton on={skin === k.id} now="입는 중" pick="입기" label={`${k.name} 입기`} onPress={() => g.wearSkin(k.id)} />
          ) : k.rank ? (
            <T style={{ fontSize: 11, color: '#8a7350', textAlign: 'center' }}>{k.rank} 작위를 받으면{'\n'}왕실에서 하사</T>
          ) : k.theme ? (
            <T style={{ fontSize: 11, color: '#8a7350', textAlign: 'center' }}>{THEMES[k.theme].name} 테마를{'\n'}사면 열려요</T>
          ) : (
            <BuyButton name={k.name} price={k.price} g={g} onPress={() => g.buySkin(k.id)} />
          )}
        </Card>
      ))}
    </View>
  )
}

/** 테마 사기 · 입히기 버튼 (카드와 미리보기 창이 같이 쓴다). */
function ThemeBuy({ g, t }: { g: FarmGame; t: ThemeId }) {
  const owned = t === 'west' || g.extras.themes.includes(t)
  return owned ? (
    <OwnedButton on={g.extras.theme === t} now="적용 중" pick="적용" label={`${THEMES[t].name} 적용`} onPress={() => g.wearTheme(t)} />
  ) : (
    <BuyButton name={THEMES[t].name} price={THEME_PRICE} g={g} onPress={() => g.buyTheme(t)} />
  )
}

/** 테마: 성섬 사진으로 미리 보고 다이아몬드로 산다. */
function Themes({ g }: { g: FarmGame }) {
  const [open, setOpen] = useState<ThemeId | null>(null)
  return (
    <View style={styles.grid}>
      <Card wide art={<Icon name="gem" size={40} />} name="다이아 모으기" lines={['광고를 보면 다이아를 받아요 (하루 3번)']}>
        <AdButton g={g} place="gems" />
      </Card>
      {THEME_IDS.filter((t) => THEMES[t].ready).map((t) => (
        <Card key={t} wide art={<ThemeShot shot={themeShots(t)[0]} width={152} />} name={THEMES[t].name} lines={[]}>
          <Pressable onPress={() => setOpen(t)} accessibilityRole="button" accessibilityLabel={`${THEMES[t].name} 미리보기`} style={styles.preview}>
            <T bold style={{ fontSize: 12, color: '#5a3a1c' }}>미리보기</T>
          </Pressable>
          <ThemeBuy g={g} t={t} />
        </Card>
      ))}
      {open && <ThemePreview theme={open} onClose={() => setOpen(null)} buy={<ThemeBuy g={g} t={open} />} />}
    </View>
  )
}

export default function ShopPanel({ g, onClose, goldRef }: { g: FarmGame; onClose: () => void; goldRef: Ref<HostInstance> }) {
  const [tab, setTab] = useState<ShopTab>('seeds')
  return (
    <Panel
      title="상점"
      icon="shop"
      onClose={onClose}
      extra={
        <View ref={goldRef} collapsable={false}>
          <GoldCounter gold={g.gold} />
        </View>
      }
      header={<PanelTabs tabs={SHOP_TABS} tab={tab} onChange={setTab} />}
    >
      {tab === 'seeds' ? <Seeds g={g} /> : tab === 'decos' ? <Decos g={g} /> : tab === 'animals' ? <Animals g={g} /> : tab === 'skins' ? <Skins g={g} /> : tab === 'themes' ? <Themes g={g} /> : <IslandGoods g={g} />}
    </Panel>
  )
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  card: { width: 112, alignItems: 'center', gap: 2, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff8e6', padding: 8 },
  line: { fontSize: 10, color: colors.muted, textAlign: 'center' },
  empty: { fontSize: 13, lineHeight: 20, color: '#806044', textAlign: 'center', paddingVertical: 16 },
  buyWrap: { alignSelf: 'stretch', marginTop: 4, paddingBottom: 2 },
  buy: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 6, backgroundColor: colors.button },
  place: { alignSelf: 'stretch', alignItems: 'center', marginTop: 4, paddingVertical: 4, backgroundColor: '#4f8a2a' },
  preview: { alignSelf: 'stretch', alignItems: 'center', marginTop: 4, paddingVertical: 5, borderWidth: 2, borderColor: '#d6c39a', backgroundColor: '#fff2d0' },
  pick: { alignSelf: 'stretch', alignItems: 'center', marginTop: 4, paddingVertical: 6, backgroundColor: '#5a78b8' },
  done: { fontSize: 11, color: '#4f8a2a', marginTop: 6 },
  map: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  slots: { flexDirection: 'row', gap: 4 },
  slot: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#8fb85a', backgroundColor: '#d8efac' },
  slotOn: { borderColor: '#d8861e', backgroundColor: '#fff2b8' },
  field: { width: 64, height: 56, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e0a870', borderWidth: 2, borderColor: '#a2603e' },
})
