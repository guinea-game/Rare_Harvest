import { Image } from 'expo-image'
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion } from 'react-native-reanimated'
import { mapIsles, mapPin, worldMap, type Island } from '../assets'
import { MAP_H, MAP_W, WORLD, isPlace, isleName, type WorldIsle } from '../game/world'
import { PX, colors, snap } from '../theme'
import Dim from './Dim'
import PopIn from './PopIn'
import { NewsDot } from './Signpost'
import T from './T'
import Trim from './Trim'
import { useLoop } from './useLoop'

/** 섬 그림 크기 (원본 px). */
const ISLE_W = 36
const ISLE_H = 32
const HINT = '섬을 누르면 바로 건너가요'

/** 두 섬 사이 길: 섬 그림 밖으로 나온 곳에만 점을 찍는다. 다리를 놓았으면 굵은 갈색, 아직이면 옅은 점선. */
function Route({ a, b, built }: { a: readonly [number, number]; b: readonly [number, number]; built: boolean }) {
  const [ax, ay] = a
  const [bx, by] = b
  const len = Math.hypot(bx - ax, by - ay)
  const step = built ? 4 : 5
  const dots: [number, number][] = []
  const outside = (x: number, y: number, cx: number, cy: number) => ((x - cx) / 17) ** 2 + ((y - cy) / 11) ** 2 > 1
  for (let d = step / 2; d < len; d += step) {
    const x = Math.round(ax + ((bx - ax) * d) / len)
    const y = Math.round(ay + 4 + ((by - ay) * d) / len)
    if (outside(x, y, ax, ay + 4) && outside(x, y, bx, by + 4)) dots.push([x, y])
  }
  const size = built ? 2 : 1
  return (
    <>
      {dots.map(([x, y]) => (
        <View key={`${x},${y}`} style={{ position: 'absolute', left: x * PX, top: y * PX, width: size * PX, height: size * PX, backgroundColor: built ? '#9c6a40' : '#c4a272' }} />
      ))}
    </>
  )
}

/** 지도 위의 섬 하나: 천천히 오르내린다. */
function Isle({ isle, open, here, dot, onPress }: { isle: WorldIsle; open: boolean; here: boolean; dot?: boolean; onPress: () => void }) {
  const motion = !useReducedMotion()
  const [x, y] = isle.at
  const t = useLoop(5200 + ((x * 37) % 1900), motion)
  const bob = useAnimatedStyle(() => ({ transform: [{ translateY: snap(Math.sin((t.value + x / 97) * Math.PI * 2) * PX) }] }))
  const pin = useLoop(900, motion && here)
  const hop = useAnimatedStyle(() => ({ transform: [{ translateY: snap(-Math.abs(Math.sin(pin.value * Math.PI)) * 3 * PX) }] }))
  const art = mapIsles[isle.id]
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={here ? `${isle.name} (지금 여기)` : open ? `${isle.name}으로 가기` : `${isle.name} (아직 못 가요)`}
      hitSlop={4}
      style={[styles.isle, { left: (x - ISLE_W / 2) * PX, top: (y - ISLE_H / 2) * PX }]}
    >
      <Animated.View style={bob}>
        <Image source={open ? art.on : art.fog} contentFit="fill" style={{ width: ISLE_W * PX, height: ISLE_H * PX }} />
        {here && (
          <Animated.View style={[styles.pin, hop]} pointerEvents="none">
            <Image source={mapPin} contentFit="fill" style={{ width: 9 * PX, height: 13 * PX }} />
          </Animated.View>
        )}
        {dot && !here && <NewsDot style={{ right: 4, top: 6 }} />}
      </Animated.View>
      <View style={[styles.label, here && styles.labelHere, !open && styles.labelFog]}>
        <T bold style={[styles.labelText, here && { color: '#fff8e9' }, !open && { color: '#8a6a48' }]}>
          {isle.name}
        </T>
      </View>
    </Pressable>
  )
}

/**
 * 하늘섬 지도. 섬을 누르면 그 섬으로 건너간다.
 * 다리가 없는 섬은 잉크 그림으로 보이고, 이웃 섬까지 갈 수 있으면 누를 때 다리 놓기 창이 뜬다.
 */
export default function WorldMap({
  here,
  open,
  seen,
  dots,
  onGo,
  onBridge,
  onClose,
}: {
  here: Island
  /** 지금 건너갈 수 있는 섬. */
  open: Record<Island, boolean>
  /** 보이는 섬. 아직 안 보이는 섬은 지도에도 없다. */
  seen: Record<Island, boolean>
  /** 새 소식이 있는 섬 (다 익은 열매, 가득 찬 통발 ...). */
  dots: Partial<Record<Island, boolean>>
  onGo: (to: Island) => void
  /** 다리를 놓을 수 있는 섬을 눌렀을 때. */
  onBridge: (to: Island) => void
  onClose: () => void
}) {
  const [hint, setHint] = useState(HINT)
  const press = (isle: WorldIsle) => {
    const { id, from } = isle
    if (!isPlace(id)) return setHint(`${isle.name}은 아직 구름 너머에 있어요. 언젠가 다리가 닿을 거예요`)
    if (id === here) return onClose()
    if (open[id]) return onGo(id)
    if (from && open[from]) return onBridge(id)
    setHint(from ? `먼저 ${isleName(from)}까지 다리를 놓아야 해요` : HINT)
  }
  const at = (id: Island) => WORLD.find((w) => w.id === id)!.at
  return (
    <Dim style={styles.bg} onClose={onClose}>
      <PopIn>
        <View accessibilityViewIsModal style={styles.sheet}>
          <Image source={worldMap} contentFit="fill" style={StyleSheet.absoluteFill} />
          {WORLD.filter((w) => !isPlace(w.id) || seen[w.id]).map((w) => w.from && <Route key={`r-${w.id}`} a={at(w.from)} b={w.at} built={isPlace(w.id) && open[w.id]} />)}
          {WORLD.filter((w) => !isPlace(w.id) || seen[w.id]).map((w) => (
            <Isle key={w.id} isle={w} here={w.id === here} open={isPlace(w.id) && open[w.id]} dot={isPlace(w.id) ? dots[w.id] : undefined} onPress={() => press(w)} />
          ))}
          <Trim corner={2} style={styles.title}>
            <T bold style={styles.titleText}>하늘섬 지도</T>
          </Trim>
          <View style={styles.hint} pointerEvents="none">
            <T style={styles.hintText}>{hint}</T>
          </View>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="닫기" hitSlop={8} style={styles.close}>
            <Trim style={styles.closeBox}>
              <T bold style={styles.closeText}>×</T>
            </Trim>
          </Pressable>
        </View>
      </PopIn>
    </Dim>
  )
}

const styles = StyleSheet.create({
  bg: { backgroundColor: 'rgba(40,24,40,0.5)', alignItems: 'center', justifyContent: 'center', zIndex: 30 },
  sheet: { width: MAP_W * PX, height: MAP_H * PX },
  isle: { position: 'absolute', width: ISLE_W * PX, height: ISLE_H * PX, alignItems: 'center' },
  pin: { position: 'absolute', left: (ISLE_W / 2 - 4.5) * PX, top: -10 * PX },
  label: { position: 'absolute', top: (ISLE_H - 2) * PX, paddingHorizontal: 6, paddingVertical: 1, backgroundColor: '#fff6da', borderWidth: PX, borderColor: '#9c7650' },
  labelHere: { backgroundColor: '#c0503a', borderColor: colors.ink },
  labelFog: { backgroundColor: '#ecd6a6', borderColor: '#c4a272' },
  labelText: { fontSize: 11, lineHeight: 14, color: colors.ink },
  title: { position: 'absolute', left: 14 * PX, top: 12 * PX, paddingHorizontal: 10, paddingVertical: 3, backgroundColor: '#fff6da' },
  titleText: { fontSize: 14, color: '#5a3418' },
  hint: { position: 'absolute', left: 44 * PX, right: 44 * PX, bottom: 12 * PX, alignItems: 'center' },
  hintText: { fontSize: 12, lineHeight: 16, color: '#7a5a3a', textAlign: 'center' },
  close: { position: 'absolute', top: -10, right: -10 },
  closeBox: { width: 32, height: 32, backgroundColor: '#fffbeb', alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 20, lineHeight: 22, color: colors.ink },
})
