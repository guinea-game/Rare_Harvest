// 보상형 광고 버튼: 누르면 광고를 보고, 끝까지 보면 보상. 오늘 남은 횟수를 같이 보여 준다.
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { showRewardedAd } from '../ads'
import { AD_MILEAGE, AD_PLACES, type AdPlace } from '../game/adRewards'
import { GRADES, RARES, gradeId } from '../game/data'
import Sprite from './Sprite'
import type { FarmGame } from '../game/useFarmGame'
import { Modal } from './Orchard'
import T from './T'

export function AdButton({ g, place, onDone }: { g: FarmGame; place: AdPlace; /** 보상을 받은 뒤. */ onDone?: () => void }) {
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const left = g.adLeft(place)
  const watch = async () => {
    if (busy || left <= 0) return
    setBusy(true)
    setNote(null)
    const r = await showRewardedAd()
    setBusy(false)
    if (r === 'earned') {
      g.adReward(place)
      onDone?.()
    } else setNote(r === 'failed' ? '지금은 광고를 불러올 수 없어요. 잠시 뒤에 다시 해 주세요.' : '광고를 끝까지 봐야 받을 수 있어요.')
  }
  return (
    <View style={styles.wrap}>
      <Pressable onPress={watch} disabled={busy || left <= 0} accessibilityRole="button" accessibilityLabel={`광고 보고 ${AD_PLACES[place].label}`} style={[styles.btn, (busy || left <= 0) && styles.off]}>
        <T bold style={styles.text}>{left <= 0 ? '오늘은 다 봤어요' : busy ? '광고 불러오는 중…' : `▶ 광고 보고 ${AD_PLACES[place].label}`}</T>
        {left > 0 && left !== Infinity && !busy && <T style={styles.left}>오늘 {left}번 남음</T>}
      </Pressable>
      {note && <T style={styles.note}>{note}</T>}
    </View>
  )
}

/** 기력 바를 눌렀을 때: 광고 보고 기력 채우기. */
export function StaminaAdModal({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  return (
    <Modal maxWidth={340} onClose={onClose}>
      <T bold style={{ fontSize: 16, textAlign: 'center' }}>기력 채우기</T>
      <T style={{ fontSize: 12, lineHeight: 18, textAlign: 'center', marginVertical: 8 }}>짧은 광고를 보면 기력이 50 채워져요.{'\n'}몇 번이든 볼 수 있어요.</T>
      <AdButton g={g} place="stamina" onDone={onClose} />
    </Modal>
  )
}

/** 섬마다 붙는 광고 (할 일이 있을 때만 광고 선물 창에 뜬다). */
const ISLE_ADS: [AdPlace, string, string][] = [
  ['crow', '까마귀에게서 되찾기', '밤사이 까마귀가 물어 간 작물을 2개로 되찾아요.'],
  ['weather', '날씨 맑게 개기', '비 · 폭풍 · 안개 · 폭염을 걷어 오늘을 맑게 해요.'],
  ['orchard', '과수원 하루치 키우기', '나무가 하루만큼 자라고, 밑동 자리엔 새 묘목이 서요.'],
  ['ranch', '아기 동물 하루치 키우기', '목장의 아기 동물이 모두 하루만큼 커요.'],
  ['rod', '기력 없이 낚싯대 5번', '어장에서 기력을 쓰지 않고 낚싯대를 5번 던져요.'],
  ['rocks', '바위 새로 채우기', '광산의 빈 자리에 새 바위가 굴러 들어와요.'],
  ['mill', '기계 하루치 앞당기기', '풍차섬 기계가 모두 하루만큼 앞당겨 돌아요.'],
  ['pal', '요리 · 포션 바로 완성', '동료 마을에서 만들고 있는 요리 · 포션이 바로 다 돼요.'],
  ['decree', '왕실 의뢰 바꾸기', '성섬 게시판의 의뢰를 모두 새 의뢰로 바꿔요.'],
]

/** 📺 광고 선물: 지금 볼 수 있는 광고를 한 곳에. */
export function AdHubModal({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const row = (title: string, desc: string, place: AdPlace, off?: string) => (
    <View style={styles.row}>
      <T bold style={{ fontSize: 13 }}>{title}</T>
      <T style={styles.desc}>{desc}</T>
      {off ? <T style={styles.offText}>{off}</T> : <AdButton g={g} place={place} />}
    </View>
  )
  return (
    <Modal maxWidth={380} onClose={onClose}>
      <T bold style={{ fontSize: 16, textAlign: 'center', marginBottom: 6 }}>광고 선물</T>
      {row('아침 선물 상자', '하루가 넘어갈 때마다 하나. 골드 · 기력 · 가끔 다이아.', 'gift', g.giftReady ? undefined : '오늘 상자는 열었어요. 내일 아침에 또 와요!')}
      {row('기력 채우기', `기력 +${50}. 몇 번이든 볼 수 있어요.`, 'stamina')}
      {row('다이아 모으기', '다이아 2개 (하루 3번).', 'gems')}
      {row('출석 보상 한 번 더', '오늘 출석 보상을 한 번 더 받아요 (하루 1번).', 'attend', g.extras.attendance.last === g.today ? undefined : '먼저 오늘 출석을 받아요.')}
      {row('어제 번 골드 2배', g.extras.lastIncome > 0 ? `어제 번 ${g.extras.lastIncome}G 를 한 번 더 받아요.` : '어제 번 골드를 한 번 더 받아요.', 'income', g.adLeft('income') > 0 ? undefined : '오늘 받을 몫이 없어요. 내일 아침에 또 와요!')}
      {g.extras.market.open && row('어제 시장 매출 2배', `어제 매출 ${g.extras.market.lastSales}G 만큼 금고에 더 쌓여요.`, 'market', g.adLeft('market') > 0 ? undefined : '오늘 받을 몫이 없어요.')}
      {row('밭 전체 하루치 키우기', '심어 둔 작물이 모두 하루만큼 자라요.', 'grow', g.adLeft('grow') > 0 ? undefined : '자라는 중인 작물이 없어요.')}
      {/* 섬마다: 할 일이 있을 때만 보인다. */}
      {ISLE_ADS.filter(([place]) => g.adLeft(place) > 0).map(([place, title, desc]) => (
        <View key={place}>{row(title, desc, place)}</View>
      ))}
      <View style={styles.row}>
        <T bold style={{ fontSize: 13 }}>광고 마일리지 {g.extras.adTotal % AD_MILEAGE} / {AD_MILEAGE}</T>
        <T style={styles.desc}>광고를 {AD_MILEAGE}편 볼 때마다 농장 장식 하나를 선물해요.</T>
        <View style={styles.mileTrack}><View style={[styles.mileFill, { width: `${((g.extras.adTotal % AD_MILEAGE) / AD_MILEAGE) * 100}%` }]} /></View>
      </View>
    </Modal>
  )
}

/** 전설 이상을 거둔 순간 화면 아래에 뜬다: 광고 보고 한 개 더. */
export function BonusBanner({ g }: { g: FarmGame }) {
  const b = g.bonusAsk
  // 레벨 업 · 축제 상품 · 낙찰: 그 순간 한 번 더.
  const moment: [AdPlace, string] | null = g.levelAsk ? ['level', `Lv.${g.levelAsk} 레벨 업! 선물 ${g.levelAsk * 50}G`] : g.festAsk ? ['fest', `축제 상품 ${g.festAsk}G 를 한 번 더`] : g.auctionAsk ? ['auction', `낙찰 축하! 웃돈 ${g.auctionAsk}G`] : null
  if (!b && !g.wishMiss && moment)
    return (
      <View style={styles.banner} pointerEvents="box-none">
        <View style={{ flex: 1, gap: 2 }}>
          <T bold style={{ fontSize: 12, color: '#c8463a' }}>{moment[1]}</T>
          <AdButton g={g} place={moment[0]} />
        </View>
        <Pressable onPress={g.dismissMoment} accessibilityRole="button" accessibilityLabel="닫기" hitSlop={8} style={styles.close}>
          <T bold style={{ fontSize: 14, color: '#5a4024' }}>✕</T>
        </Pressable>
      </View>
    )
  if (!b && g.wishMiss)
    return (
      <View style={styles.banner} pointerEvents="box-none">
        <View style={{ flex: 1, gap: 2 }}>
          <T bold style={{ fontSize: 12, color: '#3a8ac8' }}>퐁당… 이번 소원은 꽝이에요.</T>
          <AdButton g={g} place="rewish" />
        </View>
        <Pressable onPress={g.dismissWishMiss} accessibilityRole="button" accessibilityLabel="닫기" hitSlop={8} style={styles.close}>
          <T bold style={{ fontSize: 14, color: '#5a4024' }}>✕</T>
        </Pressable>
      </View>
    )
  if (!b) return null
  const id = gradeId(b.crop, b.grade)
  return (
    <View style={styles.banner} pointerEvents="box-none">
      <Sprite name={id} size={28} />
      <View style={{ flex: 1, gap: 2 }}>
        <T bold style={{ fontSize: 12, color: GRADES[b.grade].color }}>{GRADES[b.grade].label} · {RARES[id].name}!</T>
        <AdButton g={g} place="harvest" />
      </View>
      <Pressable onPress={g.dismissBonus} accessibilityRole="button" accessibilityLabel="닫기" hitSlop={8} style={styles.close}>
        <T bold style={{ fontSize: 14, color: '#5a4024' }}>✕</T>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { alignSelf: 'stretch', gap: 3, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#e6d6b0' },
  desc: { fontSize: 11, color: '#806044' },
  offText: { fontSize: 11, color: '#a08a68', textAlign: 'center', paddingVertical: 6 },
  banner: { position: 'absolute', alignSelf: 'center', bottom: 96, width: 300, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, backgroundColor: '#fff8e6', borderWidth: 2, borderColor: '#d6a84a', zIndex: 400 },
  close: { padding: 4 },
  mileTrack: { height: 8, backgroundColor: '#e6d6b0', marginTop: 2 },
  mileFill: { height: 8, backgroundColor: '#8a5ac0' },
  wrap: { alignSelf: 'stretch', gap: 4 },
  btn: { alignItems: 'center', paddingVertical: 8, paddingHorizontal: 10, backgroundColor: '#3a8a5a', borderWidth: 2, borderColor: '#2a5a3a' },
  off: { backgroundColor: '#a8b0a0', borderColor: '#808878' },
  text: { fontSize: 13, color: '#ffffff' },
  left: { fontSize: 10, color: '#e8f4e0', marginTop: 1 },
  note: { fontSize: 11, color: '#a04040', textAlign: 'center' },
})
