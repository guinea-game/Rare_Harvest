import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { MAX_STAMINA } from '../game/data'
import { colors } from '../theme'
import Medallion from './Medallion'
import Sprite from './Sprite'
import T from './T'
import Trim from './Trim'

const chipText = { color: '#fff6da', textShadowColor: '#503427', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 }

type Props = {
  unit: number
  level: number
  levelXp: number
  levelXpNeed: number
  stamina: number
  gold: number
  /** 0 이면 다이아 칸을 숨긴다 (처음 캐면 재산 옆에 나타남). */
  diamonds: number
  fame: number
  onProfile: () => void
}

export function Header({ unit, level, levelXp, levelXpNeed, stamina, gold, diamonds, fame, onProfile }: Props) {
  return (
    <View style={styles.row} pointerEvents="box-none">
      <Pressable
        onPress={onProfile}
        accessibilityRole="button"
        accessibilityLabel="나의 농부"
        style={({ pressed }) => [{ marginLeft: 4, transform: [{ translateY: pressed ? -2 : 0 }] }]}
      >
        <Trim radius={unit / 2} style={[styles.chip, { paddingLeft: unit + 2, minHeight: unit - 8 }]}>
          <View style={styles.titleRow}>
            <View style={styles.levelPill} accessibilityLabel={`레벨 ${level}, 경험치 ${levelXp} / ${levelXpNeed}`}>
              <T bold style={styles.levelText}>Lv.{level}</T>
            </View>
            <T bold style={[chipText, styles.title]}>희귀작물 키우기</T>
          </View>
          <View style={styles.energy} accessibilityLabel={`기력 ${stamina} / ${MAX_STAMINA}`}>
            <View style={[styles.energyFill, { width: `${(stamina / MAX_STAMINA) * 100}%` }]}>
              <View style={styles.energyShine} />
            </View>
            <T bold style={styles.energyText}>
              기력 {stamina} / {MAX_STAMINA}
            </T>
          </View>
          <View style={styles.xpTrack}>
            <View style={[styles.xpFill, { width: `${Math.min(100, (levelXp / levelXpNeed) * 100)}%` }]} />
          </View>
        </Trim>
        <Medallion size={unit} pad={0} style={[styles.portrait, { marginTop: -unit / 2 }]}>
          <Sprite name="farmer" style={{ width: '100%', height: '100%' }} />
        </Medallion>
      </Pressable>

      <View style={styles.resources}>
        <Counter label="재산" value={gold.toLocaleString()} icon={<Coin />} />
        {diamonds > 0 && <Counter label="다이아" value={diamonds.toLocaleString()} icon={<Sprite name="diamond" style={{ width: '100%', height: '100%' }} />} />}
        <Counter label="명성" value={String(fame)} icon={<Star />} />
      </View>
    </View>
  )
}

function Counter({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <View>
      <Trim radius={30} style={styles.counter}>
        <T bold style={[chipText, styles.counterLabel]}>{label}</T>
        <T bold style={[chipText, styles.counterValue]}>{value}</T>
      </Trim>
      <View style={styles.counterIcon}>{icon}</View>
    </View>
  )
}

function Coin() {
  return (
    <View style={styles.coin}>
      <View style={styles.coinInner}>
        <T bold style={styles.coinText}>G</T>
      </View>
    </View>
  )
}

function Star() {
  return (
    <Svg viewBox="0 0 40 40" width="100%" height="100%">
      <Path d="M20 3L25 14L38 16L28 25L30 37L20 31L9 37L11 25L2 16L15 14Z" fill="#ffd65d" stroke="#84502d" strokeLinejoin="round" strokeWidth={3} />
    </Svg>
  )
}

export function Calendar({ season, dayOfSeason, rain }: { season: string; dayOfSeason: number; rain: boolean }) {
  return (
    <Trim radius={24} style={styles.calendar}>
      <Svg viewBox="0 0 32 32" width={19} height={19} stroke="#895327" strokeWidth={2} strokeLinecap="round" fill="none">
        {rain ? (
          <Path d="M8 20C0 18 2 10 8 10C10 1 24 3 24 11C32 11 32 20 24 20ZM11 24L9 28M18 24L16 28M25 24L23 28" fill="#c2e5fa" />
        ) : (
          <>
            <Circle cx={16} cy={16} r={9} fill="#ffcb42" />
            <Path d="M16 1v3m0 24v3M1 16h3m24 0h3M5 5l2 2m18 18 2 2M5 27l2-2M25 7l2-2" />
          </>
        )}
      </Svg>
      <T bold style={styles.calendarText}>
        {season} {dayOfSeason}일째 · {rain ? '비' : '맑음'}
      </T>
    </Trim>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  chip: {
    backgroundColor: colors.chip,
    paddingTop: 3,
    paddingBottom: 4,
    paddingRight: 12,
    justifyContent: 'center',
    gap: 1,
    borderTopRightRadius: 19,
    borderBottomRightRadius: 19,
    boxShadow: '0 3px 0 rgba(97,56,30,0.85), 0 5px 8px rgba(76,52,35,0.23)',
  },
  title: { fontSize: 12, color: '#fff4c4' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  levelPill: { borderRadius: 8, backgroundColor: '#ffd86a', borderWidth: 1.5, borderColor: '#442d21', paddingHorizontal: 4 },
  levelText: { fontSize: 9, color: '#5a3418' },
  xpTrack: { height: 4, marginTop: 1, borderRadius: 2, backgroundColor: '#4f3827', overflow: 'hidden' },
  xpFill: { height: '100%', backgroundColor: '#ffd04a' },
  energy: {
    minWidth: 104,
    height: 15,
    borderRadius: 50,
    borderWidth: 1.5,
    borderColor: '#442d21',
    backgroundColor: '#4f3827',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  energyFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: '#76b83e' },
  energyShine: { height: 3, backgroundColor: '#b1dc61' },
  energyText: {
    fontSize: 9,
    color: '#fff',
    textShadowColor: '#24440a',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  portrait: { position: 'absolute', left: -6, top: '50%' },
  resources: { flexDirection: 'row', gap: 26, paddingTop: 6 },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 3,
    paddingLeft: 22,
    paddingRight: 11,
    backgroundColor: 'rgba(83,66,50,0.94)',
    boxShadow: '0 3px 0 rgba(97,56,30,0.85), 0 5px 8px rgba(76,52,35,0.23)',
  },
  counterLabel: { fontSize: 11 },
  counterValue: { fontSize: 12, minWidth: 16, textAlign: 'right' },
  counterIcon: { position: 'absolute', left: -11, top: '50%', width: 31, height: 31, marginTop: -15.5 },
  coin: {
    flex: 1,
    borderRadius: 99,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: '#ffec84',
    padding: 3,
    boxShadow: '0 2px 0 #9c5922',
  },
  coinInner: { flex: 1, borderRadius: 99, backgroundColor: '#ffc441', borderWidth: 2, borderColor: '#dc8720', alignItems: 'center', justifyContent: 'center' },
  coinText: { fontSize: 9, color: '#ab5a19', textShadowColor: '#fff4ad', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  calendar: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingVertical: 2,
    paddingLeft: 7,
    paddingRight: 11,
    backgroundColor: '#fff1c8',
    boxShadow: '0 3px 0 rgba(97,56,30,0.85), 0 5px 8px rgba(76,52,35,0.23)',
  },
  calendarText: { fontSize: 11, color: '#70412a' },
})
