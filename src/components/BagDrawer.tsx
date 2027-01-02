import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { GRADES, gradeId, produceName, type Grade, type SpriteName } from '../game/data'
import { RECENT_MAX, type FarmGame } from '../game/useFarmGame'
import Sprite from './Sprite'
import T from './T'
import Trim from './Trim'

export type BagDrawerState = ReturnType<typeof useBagDrawer>

/** '방금 거둔 것' 패널이 펼쳐졌는지와 마지막으로 본 것. 섬을 옮겨도 그대로 두려고 GameScreen 이 들고 있는다. */
export function useBagDrawer() {
  const [open, setOpen] = useState(false)
  const [seen, setSeen] = useState(0)
  return { open, setOpen, seen, setSeen }
}

const iconOf = (crop: FarmGame['recent'][number]['crop'], grade: Grade): SpriteName => (grade === 0 ? crop : gradeId(crop, grade as Exclude<Grade, 0>))

/**
 * 왼쪽 아래 작은 버튼. 누르면 위로 패널이 펼쳐져 방금 거둔 것을 최신부터 미니 아이콘으로 보여 준다. 같은 종류는 한 칸에 수로 묶는다.
 * 아이콘이나 '창고 열기'를 누르면 창고 전체가 열린다. 닫혀 있는 동안 새로 거둔 게 있으면 점을 찍는다.
 */
export default function BagDrawer({ recent, onOpenBag, state }: { recent: FarmGame['recent']; onOpenBag: () => void; /** 펼침 · 본 것: 섬을 옮겨 버튼이 다시 그려져도 이어지게 부모가 들고 있는다 (useBagDrawer). */ state: BagDrawerState }) {
  const { open, setOpen, seen, setSeen } = state
  const latest = recent[0]?.id ?? 0
  const toggle = () => {
    setOpen((o) => !o)
    setSeen(latest)
  }
  return (
    <View style={styles.wrap} pointerEvents="box-none">
      {open && (
        <Trim lip={4} style={styles.panel}>
          <View style={styles.grid}>
            {Array.from({ length: RECENT_MAX }, (_, i) => {
              const r = recent[i]
              if (!r) return <View key={`e${i}`} style={[styles.cell, styles.empty]} />
              const color = r.grade ? GRADES[r.grade].color : '#c9b48a'
              return (
                <Pressable key={r.id} onPress={onOpenBag} accessibilityRole="button" accessibilityLabel={`방금 거둔 것 ${i + 1}: ${produceName(r.crop, r.grade)} ${r.count}개`} style={[styles.cell, { borderColor: color }]}>
                  <Sprite name={iconOf(r.crop, r.grade)} size={24} />
                  {r.count > 1 && (
                    <View style={styles.count}>
                      <T bold style={styles.countText}>{r.count > 99 ? '99+' : r.count}</T>
                    </View>
                  )}
                </Pressable>
              )
            })}
          </View>
          <Pressable onPress={onOpenBag} accessibilityRole="button" accessibilityLabel="창고 열기" style={({ pressed }) => [styles.open, pressed && { transform: [{ translateY: 1 }] }]}>
            <T bold style={{ fontSize: 11, color: '#2c1d0e' }}>창고 열기</T>
          </Pressable>
        </Trim>
      )}
      <Pressable onPress={toggle} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={open ? '방금 거둔 것 접기' : '방금 거둔 것 펼치기'} style={({ pressed }) => pressed && { transform: [{ scale: 0.96 }] }}>
        <Trim lip={4} style={styles.chip}>
          <T bold style={styles.title}>방금 거둔 것 {open ? '▼' : '▲'}</T>
        </Trim>
        {!open && latest > seen && <View style={styles.dot} accessibilityLabel="새로 거둔 것" />}
      </Pressable>
    </View>
  )
}

const CELL = 32
const CHIP_H = 30
const styles = StyleSheet.create({
  wrap: { alignItems: 'flex-start' },
  panel: { position: 'absolute', left: 0, bottom: CHIP_H + 6, gap: 6, padding: 6, backgroundColor: '#795137', alignItems: 'center' },
  chip: { height: CHIP_H, justifyContent: 'center', paddingHorizontal: 10, backgroundColor: '#795137' },
  dot: { position: 'absolute', top: -4, right: -4, width: 12, height: 12, backgroundColor: '#ff8a3d', borderWidth: 2, borderColor: '#fff6ea' },
  title: { fontSize: 10, color: '#fff6da', textShadowColor: '#503427', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  grid: { width: CELL * 3 + 8, flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  cell: { width: CELL, height: CELL, alignItems: 'center', justifyContent: 'center', borderWidth: 2, backgroundColor: '#fff5da' },
  count: { position: 'absolute', right: -4, bottom: -4, minWidth: 14, paddingHorizontal: 2, backgroundColor: '#5c4234', borderWidth: 1, borderColor: '#fff6da', alignItems: 'center' },
  countText: { fontSize: 9, lineHeight: 11, color: '#fff6da' },
  empty: { borderColor: '#9a7656', backgroundColor: 'rgba(255,245,218,0.25)' },
  open: { alignSelf: 'stretch', alignItems: 'center', paddingVertical: 3, borderWidth: 2, borderColor: '#3e2818', backgroundColor: '#ffd86a' },
})
