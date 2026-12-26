// 보상형 광고 버튼: 누르면 광고를 보고, 끝까지 보면 보상. 오늘 남은 횟수를 같이 보여 준다.
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { showRewardedAd } from '../ads'
import { AD_PLACES, type AdPlace } from '../game/adRewards'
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
        {left > 0 && !busy && <T style={styles.left}>오늘 {left}번 남음</T>}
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
      <T style={{ fontSize: 12, lineHeight: 18, textAlign: 'center', marginVertical: 8 }}>짧은 광고를 보면 기력이 채워져요.{'\n'}하루에 두 번까지 볼 수 있어요.</T>
      <AdButton g={g} place="stamina" onDone={onClose} />
    </Modal>
  )
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'stretch', gap: 4 },
  btn: { alignItems: 'center', paddingVertical: 8, paddingHorizontal: 10, backgroundColor: '#3a8a5a', borderWidth: 2, borderColor: '#2a5a3a' },
  off: { backgroundColor: '#a8b0a0', borderColor: '#808878' },
  text: { fontSize: 13, color: '#ffffff' },
  left: { fontSize: 10, color: '#e8f4e0', marginTop: 1 },
  note: { fontSize: 11, color: '#a04040', textAlign: 'center' },
})
