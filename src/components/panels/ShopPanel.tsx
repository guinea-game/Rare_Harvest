import { useState, type ReactNode, type Ref } from 'react'
import { AnimalBody } from '../Islands'
import { Pressable, StyleSheet, View, type HostInstance } from 'react-native'
import { GRADES, type SpriteName } from '../../game/data'
import { CHICKEN_MAX, DOGS, EGGS, HENS, henSprite, DOG_MERGE_NEED, DOG_PERKS, DOG_RANKS, EGG_DAYS, SKINS, dogPerkValue, dogRankOf, dogSprite, skinSprite, type Price } from '../../game/shop'
import { ANIMALS, ANIMAL_IDS, GOODS, GROW_DAYS, HAY_PER_WHEAT, HAY_PRICE, RANCH_LEVEL } from '../../game/ranch'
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

type ShopTab = 'hens' | 'dogs' | 'stock' | 'skins' | 'themes' | 'islands'
const SHOP_TABS: { id: ShopTab; label: string }[] = [
  { id: 'hens', label: '닭' },
  { id: 'dogs', label: '강아지' },
  { id: 'stock', label: '가축' },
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

/** 닭: 품종 (등급) 마다 낳는 달걀 등급이 다르다. */
function Hens({ g }: { g: FarmGame }) {
  const n = g.extras.chickens.length
  const mine = g.extras.chickens.map((_, i) => g.extras.hens?.[i] ?? 'white')
  return (
    <View style={{ gap: 10 }}>
      <T style={styles.line}>마당의 닭 {n} / {CHICKEN_MAX}마리 · {EGG_DAYS}일에 한 번 제 등급 달걀을 낳고, 가끔 한 등급 위 달걀도 낳아요.</T>
      <View style={styles.grid}>
        {HENS.map((h) => {
          const egg = EGGS[h.id]
          const locked = g.level < h.level
          const have = mine.filter((x) => x === h.id).length
          return (
            <Card key={h.id} art={art(henSprite(h.id))} name={h.name} lines={[`${egg.name} (${egg.price}G)`, have ? `${have}마리 있어요` : GRADES[h.grade].label]}>
              {locked ? <T bold style={styles.done}>Lv.{h.level}부터</T> : n >= CHICKEN_MAX ? <T bold style={styles.done}>마당이 가득 찼어요</T> : <BuyButton name={h.name} price={h.price} g={g} onPress={() => g.buyChicken(h.id)} />}
            </Card>
          )
        })}
      </View>
    </View>
  )
}

function Animals({ g, part }: { g: FarmGame; part: 'dogs' | 'stock' }) {
  const { dogs, dogNow } = g.extras
  return (
    <View style={{ gap: 10 }}>
      {part === 'dogs' && (<>
      <View style={styles.grid}>
        {DOGS.map((d) => {
          const owned = dogs.includes(d.id)
          const r = dogRankOf(g.extras, d.id)
          const spare = g.extras.dogSpare?.[d.id] ?? 0
          const perk = DOG_PERKS[d.id]
          const lines = [`${perk.name}: ${perk.text(dogPerkValue(d.id, r))}`]
          if (owned && r < 2) lines.push(`공방에 맡길 ${d.name} ${spare} / ${DOG_MERGE_NEED[r as 0 | 1]}마리`)
          return (
            <Card key={d.id} art={art(dogSprite(d.id))} name={owned ? `${d.name} · ${DOG_RANKS[r].label}` : d.name} lines={lines}>
              {owned ? (
                <View style={{ alignSelf: 'stretch', gap: 4 }}>
                  <OwnedButton on={dogNow === d.id} now="함께 있어요" pick="부르기" label={`${d.name} 부르기`} onPress={() => g.callDog(d.id)} />
                  {r < 2 && (
                    <View style={{ alignItems: 'center', gap: 2 }}>
                      <T style={styles.line}>한 마리 더</T>
                      <BuyButton name={`${d.name} 한 마리 더`} price={d.price} g={g} onPress={() => g.buyDogSpare(d.id)} />
                    </View>
                  )}
                </View>
              ) : (
                <BuyButton name={d.name} price={d.price} g={g} onPress={() => g.buyDog(d.id)} />
              )}
            </Card>
          )
        })}
      </View>
      <T style={styles.line}>강아지는 저마다 재주가 달라요. 함께 다니는 한 마리만 일하고, 모두 까마귀 한 마리를 쫓아 줘요. 같은 강아지를 한 마리 더 데려와 공방에서 합치면 희귀 · 전설로 올라 재주가 세져요.</T>
      </>)}
      {/* 목장 가축: 목장섬을 열면 여기서도 데려와 빈 우리에 넣는다. */}
      {part === 'stock' && (<>
      {!g.extras.ranch.open ? (
        <T style={styles.line}>목장섬 (Lv.{RANCH_LEVEL}) 에 다리를 놓으면 젖소 · 양 · 염소 같은 가축도 여기서 데려올 수 있어요.</T>
      ) : (
        <>
          <View style={styles.grid}>
            {ANIMAL_IDS.map((id) => {
              const a = ANIMALS[id]
              const locked = g.level < a.level
              const pens = g.extras.ranch.pens
              const free = pens.findIndex((p) => !p)
              return (
                <Card key={id} art={<AnimalBody id={id} baby />} name={`아기 ${a.name}`} lines={[`${GOODS[a.good].name}을(를) 내놓아요`, `우리 ${pens.filter(Boolean).length} / ${pens.length}`]}>
                  {locked ? (
                    <T bold style={styles.done}>Lv.{a.level}부터</T>
                  ) : free < 0 ? (
                    <T bold style={styles.done}>우리가 가득 찼어요</T>
                  ) : (
                    <BuyButton name={`아기 ${a.name}`} price={a.price} g={g} onPress={() => g.buyAnimal(free, id)} />
                  )}
                </Card>
              )
            })}
          </View>
          <T style={styles.line}>데려온 아기는 목장섬 빈 우리에 들어가요. {GROW_DAYS}일 뒤에 다 자라요.</T>
        </>
      )}
      </>)}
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
  const [tab, setTab] = useState<ShopTab>('hens')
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
      {tab === 'hens' ? <Hens g={g} /> : tab === 'dogs' ? <Animals g={g} part="dogs" /> : tab === 'stock' ? <Animals g={g} part="stock" /> : tab === 'skins' ? <Skins g={g} /> : tab === 'themes' ? <Themes g={g} /> : <IslandGoods g={g} />}
    </Panel>
  )
}

const styles = StyleSheet.create({
  section: { fontSize: 13, color: '#5a4024', marginTop: 6 },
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
