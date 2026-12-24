// 교배 도감: 거둔 교배종은 그림 · 설명 · 가진 수 · 팔기, 아직 못 거둔 것은 ? 와 힌트.

import { Pressable, StyleSheet, View } from 'react-native'
import { CROPS } from '../game/data'
import { HYBRIDS, HYBRID_IDS } from '../game/hybrids'
import type { FarmGame } from '../game/useFarmGame'
import { colors } from '../theme'
import { Modal } from './Orchard'
import Sprite from './Sprite'
import T from './T'

export function HybridBook({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const { hybrids, hybridFound } = g.extras
  return (
    <Modal maxWidth={440} onClose={onClose}>
      <Sprite name="hybrid_book" size={48} />
      <T bold style={{ fontSize: 17, color: '#5a4024' }}>교배 도감</T>
      <T style={styles.note}>다 자란 작물 바로 옆(위아래 · 양옆)에 다른 작물 씨앗을 심어 보세요. 짝이 맞으면 그날 밤 가끔 반짝이는 교배 싹이 터요.</T>
      <T bold style={{ fontSize: 12, color: colors.muted }}>{hybridFound.length} / {HYBRID_IDS.length} 발견</T>
      <View style={styles.grid}>
        {HYBRID_IDS.map((id) => {
          const h = HYBRIDS[id]
          const found = hybridFound.includes(id)
          const n = hybrids[id] ?? 0
          return (
            <View key={id} style={[styles.card, !found && styles.cardLocked]}>
              {found ? (
                <>
                  <Sprite name={`hy_${id}`} size={40} />
                  <T bold style={{ fontSize: 13, color: '#5a4024' }}>{h.name}</T>
                  <T style={styles.pair}>{CROPS[h.pair[0]].name} × {CROPS[h.pair[1]].name}</T>
                  <T style={styles.desc}>{h.desc}</T>
                  <T bold style={{ fontSize: 11, color: '#5a4024' }}>가진 것 {n} · {h.price}G</T>
                  <Pressable disabled={!n} onPress={() => g.sellHybrid(id, 1)} accessibilityRole="button" accessibilityLabel={`${h.name} 1개 팔기`} style={({ pressed }) => [styles.sell, !n && { opacity: 0.4 }, pressed && { transform: [{ translateY: 2 }] }]}>
                    <T bold style={{ fontSize: 12, color: '#2c1d0e' }}>1개 팔기</T>
                  </Pressable>
                </>
              ) : (
                <>
                  <View style={styles.unknown}>
                    <T bold style={{ fontSize: 22, color: '#b8a080' }}>?</T>
                  </View>
                  <T bold style={{ fontSize: 13, color: '#9a8668' }}>???</T>
                  <T style={styles.desc}>힌트: {h.hint}</T>
                </>
              )}
            </View>
          )
        })}
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  note: { fontSize: 12, lineHeight: 18, color: colors.muted, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, alignSelf: 'stretch' },
  card: { width: 128, minHeight: 150, padding: 6, gap: 2, alignItems: 'center', borderRadius: 6, borderWidth: 2, borderColor: '#d8c098', backgroundColor: '#fff6e0' },
  cardLocked: { backgroundColor: '#f2e8d2', borderStyle: 'dashed' },
  unknown: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  pair: { fontSize: 10, color: '#a0603a' },
  desc: { fontSize: 10, lineHeight: 14, color: colors.muted, textAlign: 'center' },
  sell: { marginTop: 2, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 5, backgroundColor: '#ffd35c', borderBottomWidth: 3, borderBottomColor: '#c8902a' },
})
