// 왕궁 납품 (성섬): 노새에 특상품을 싣고 왕께 가는 길, 알현과 훈장 수여. 집 안 훈장 진열장.

import { trophyName } from '../game/festival'
import { Image } from 'expo-image'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { homeRoom, medalArt, muleWalk } from '../assets'
import { GRADES, PRODUCE_IDS, gradeId, produceName, type Grade, type ProduceId, type SpriteName } from '../game/data'
import { MEDALS, MULE_LOAD, TRIBUTE_GRADES, tributeReward, type Load, type MedalId, medalOf } from '../game/medal'
import type { FarmGame } from '../game/useFarmGame'
import { PX, colors, snap } from '../theme'
import { Modal } from './Orchard'
import { YellowButton } from './panels/Panels'
import { PixelStrip } from './PixelStrip'
import Sprite from './Sprite'
import T from './T'

const MULE_W = 32 * PX
const MULE_H = 24 * PX
/** 성섬 그림(480×270) 위 노새 길: 정원 앞 매어 둔 자리 → 게시판 왼쪽 → 사열하는 기사들 앞 (왕을 뵙는 자리). */
const PATH: [number, number][] = [
  [128, 196],
  [192, 196],
  [192, 162],
]
export const MULE_MS = 3400

const spriteOf = (crop: ProduceId, grade: Grade) => (grade === 0 ? crop : gradeId(crop, grade)) as SpriteName
const at = (cx: number, cy: number, x: number, y: number) => ({ x: cx + (x - 240) * PX, y: cy + (y - 135) * PX })

/** 정원 앞에 매어 둔 노새. 누르면 짐 싣기 창이 열린다. 오늘 다녀왔으면 쉬고 있다. */
export function MuleStall({ cx, cy, rested, onPress }: { cx: number; cy: number; rested: boolean; onPress: () => void }) {
  const p = at(cx, cy, ...PATH[0])
  return (
    <Pressable onPress={onPress} hitSlop={6} accessibilityRole="button" accessibilityLabel={rested ? '노새 (오늘은 쉬어요)' : '노새에 특상품 싣기'} style={{ position: 'absolute', left: p.x - MULE_W / 2, top: p.y - MULE_H, width: MULE_W, height: MULE_H }}>
      <View style={{ width: MULE_W, height: MULE_H, overflow: 'hidden' }}>
        <Image source={muleWalk.source} contentFit="fill" style={{ width: MULE_W * muleWalk.frames, height: MULE_H }} />
      </View>
      <View style={styles.stallTag} pointerEvents="none">
        <View style={[styles.tag, { backgroundColor: rested ? 'rgba(120,96,70,0.9)' : '#a8303c' }]}>
          <T bold numberOfLines={1} style={styles.tagText}>{rested ? '노새 휴식 중' : '왕궁 납품'}</T>
        </View>
      </View>
    </Pressable>
  )
}

/** 짐을 싣고 성문까지 걷는 노새. 다 걸으면 onArrive. */
export function MuleRun({ cx, cy, onArrive }: { cx: number; cy: number; onArrive: () => void }) {
  const reduce = useReducedMotion()
  const t = useSharedValue(0)
  const pts = PATH.map((p) => at(cx, cy, ...p))
  // 구간 길이에 맞춰 시간을 나눈다.
  const lens = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y))
  const total = lens.reduce((a, b) => a + b, 0)
  const stops = [0, ...lens.map((_, i) => lens.slice(0, i + 1).reduce((a, b) => a + b, 0) / total)]
  const xs = pts.map((p) => p.x - MULE_W / 2)
  const ys = pts.map((p) => p.y - MULE_H)
  useEffect(() => {
    t.value = withTiming(1, { duration: reduce ? 0 : MULE_MS, easing: Easing.linear })
    const timer = setTimeout(onArrive, reduce ? 200 : MULE_MS + 150)
    return () => clearTimeout(timer)
    // 한 번만 걷는다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: snap(interpolate(t.value, stops, xs)) }, { translateY: snap(interpolate(t.value, stops, ys)) }] }))
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: MULE_W, height: MULE_H }, move]} pointerEvents="none">
      <PixelStrip {...muleWalk} loop />
    </Animated.View>
  )
}

/** 노새에 실을 특상품 고르기. */
export function LoadModal({ g, onGo, onClose }: { g: FarmGame; onGo: (load: Load[]) => void; onClose: () => void }) {
  const [pick, setPick] = useState<Record<string, number>>({})
  const rows = PRODUCE_IDS.flatMap((crop) => TRIBUTE_GRADES.filter((gr) => g.inventory[crop][gr] > 0).map((grade) => ({ crop, grade, have: g.inventory[crop][grade] })))
  const load: Load[] = rows.map((r) => ({ crop: r.crop, grade: r.grade, n: pick[`${r.crop}:${r.grade}`] ?? 0 })).filter((l) => l.n > 0)
  const count = load.reduce((s, l) => s + l.n, 0)
  const reward = tributeReward(load)
  const rested = g.extras.tributeDay === g.day
  const add = (key: string, have: number, d: number) => setPick((p) => ({ ...p, [key]: Math.max(0, Math.min(have, (p[key] ?? 0) + d, (p[key] ?? 0) + MULE_LOAD - count)) }))
  return (
    <Modal maxWidth={420} onClose={onClose}>
      <View style={styles.head}>
        <View style={styles.frame}>
          <Sprite name="npc_king" size={56} />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <T bold style={{ fontSize: 16, color: '#5a4024' }}>왕궁 납품</T>
          <T style={styles.note}>노새에 최상급 이상 특상품을 {MULE_LOAD}개까지 실어 왕께 바쳐요. 골드와 다이아를 받고, 쌓은 명성에 맞는 훈장도 받아요. 하루에 한 번.</T>
        </View>
      </View>
      {rows.length === 0 ? (
        <T style={styles.note}>창고에 최상급 이상 작물이 없어요.</T>
      ) : (
        <View style={{ alignSelf: 'stretch', gap: 4 }}>
          {rows.map((r) => {
            const key = `${r.crop}:${r.grade}`
            const n = pick[key] ?? 0
            return (
              <View key={key} style={styles.row}>
                <Sprite name={spriteOf(r.crop, r.grade)} size={28} />
                <View style={{ flex: 1 }}>
                  <T bold numberOfLines={1} style={{ fontSize: 13, color: colors.text }}>{produceName(r.crop, r.grade)}</T>
                  <T bold style={{ fontSize: 10, color: GRADES[r.grade].color }}>{GRADES[r.grade].label} · 창고 {r.have}개</T>
                </View>
                <Pressable onPress={() => add(key, r.have, -1)} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${produceName(r.crop, r.grade)} 빼기`} style={styles.step}>
                  <T bold style={styles.stepText}>−</T>
                </Pressable>
                <T bold style={{ width: 22, textAlign: 'center', fontSize: 14, color: colors.text }}>{n}</T>
                <Pressable onPress={() => add(key, r.have, 1)} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${produceName(r.crop, r.grade)} 싣기`} style={styles.step}>
                  <T bold style={styles.stepText}>+</T>
                </Pressable>
              </View>
            )
          })}
        </View>
      )}
      <T bold style={{ fontSize: 13, color: '#5a4024' }}>
        실은 짐 {count} / {MULE_LOAD} · 예상 상 {reward.gold}G{reward.diamonds ? ` · 다이아 ${reward.diamonds}` : ''}
      </T>
      <View style={{ alignSelf: 'stretch' }}>
        <YellowButton label={rested ? '노새가 쉬는 중이에요 (내일 다시)' : count ? '노새 출발!' : '실을 것을 골라 주세요'} onPress={() => (rested || !count ? onClose() : onGo(load))} />
      </View>
    </Modal>
  )
}

export type TributeResult = { gold: number; diamonds: number; medals: MedalId[]; bonus: { gold: number; diamonds: number } }

/** 성문 앞 알현: 왕의 인사와 상, 새 훈장 수여. */
export function AudienceModal({ result, onClose }: { result: TributeResult; onClose: () => void }) {
  const top = result.medals[result.medals.length - 1]
  return (
    <Modal maxWidth={400} onClose={onClose}>
      <View style={styles.head}>
        <View style={styles.frame}>
          <Sprite name="npc_king" size={64} />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <T bold style={{ fontSize: 16, color: '#5a4024' }}>왕 레오폴트</T>
          <T style={styles.say}>
            {top ? '먼 길 오느라 수고했네. 그대의 이름은 이미 왕국 곳곳에 퍼져 있지. 이 훈장을 받게나.' : '귀한 것을 가져왔구먼! 그대 덕에 왕궁 식탁이 빛나겠어.'}
          </T>
        </View>
      </View>
      <T bold style={{ fontSize: 14, color: '#5a4024' }}>
        하사품 +{result.gold}G{result.diamonds ? ` · 다이아 ${result.diamonds}개` : ''}
      </T>
      {result.medals.map((id) => {
        const m = medalOf(id)
        return (
          <View key={id} style={styles.medalRow}>
            <Image source={medalArt[id]} contentFit="fill" style={{ width: 24 * PX * 1.5, height: 24 * PX * 1.5 }} />
            <View style={{ flex: 1, gap: 2 }}>
              <T bold style={{ fontSize: 14, color: '#8a4a10' }}>훈장 수여 · {m.name}</T>
              <T style={styles.note}>{m.desc}</T>
              <T bold style={{ fontSize: 12, color: '#5a4024' }}>
                +{m.gold}G · 다이아 {m.diamonds}개
              </T>
            </View>
          </View>
        )
      })}
      {result.medals.length > 0 && <T style={styles.note}>훈장은 집 안 진열장에 걸어 두었어요. 농장의 집을 눌러 보세요.</T>}
      <View style={{ alignSelf: 'stretch' }}>
        <YellowButton label="감사히 받겠습니다" onPress={onClose} />
      </View>
    </Modal>
  )
}

/** 우리 집: 진열장 받침 다섯 칸에 훈장. 아직 못 받은 칸은 받을 수 있는 명성을 적어 둔다. */
export function HomeModal({ g, onClose }: { g: FarmGame; onClose: () => void }) {
  const [picked, setPicked] = useState<MedalId | null>(null)
  const room = { w: 240 * 1.5, h: 135 * 1.5 }
  const k = room.w / 240
  const m = picked ? medalOf(picked) : null
  return (
    <Modal maxWidth={400} onClose={onClose}>
      <T bold style={{ fontSize: 16, color: '#5a4024' }}>우리 집 · 훈장 · 트로피 진열장</T>
      <View style={{ width: room.w, height: room.h }}>
        <Image source={homeRoom} contentFit="fill" style={StyleSheet.absoluteFill} />
        {MEDALS.map((x, i) => {
          const have = g.extras.medals.includes(x.id)
          // 진열장 실루엣 받침 다섯 칸 (tools/pixel-art/home_room.py): 가운데 x 80 + i*20, 명패 바로 위 y 61.
          const size = 17 * k
          return (
            <Pressable
              key={x.id}
              onPress={() => setPicked(x.id)}
              accessibilityRole="button"
              accessibilityLabel={have ? x.name : `${x.name} (명성 ${x.fame} 필요)`}
              style={{ position: 'absolute', left: (80 + i * 20) * k - size / 2, top: 61 * k - size, width: size, height: size }}
            >
              <Image source={medalArt[x.id]} contentFit="fill" style={[{ width: size, height: size }, !have && { opacity: 0.35 }]} tintColor={have ? undefined : '#5a2030'} />
            </Pressable>
          )
        })}
      </View>
      {(g.extras.trophies ?? []).length > 0 && (
        <View style={styles.trophies}>
          {(g.extras.trophies ?? []).slice(-12).map((t, i) => (
            <Pressable key={i} onPress={() => g.flash(trophyName(t))} accessibilityRole="button" accessibilityLabel={trophyName(t)}>
              <Sprite name={`trophy_${t.place}`} size={26} />
            </Pressable>
          ))}
        </View>
      )}
      <T style={styles.note}>
        {m
          ? g.extras.medals.includes(m.id)
            ? `${m.name} — ${m.desc}`
            : `${m.name}: 명성 ${m.fame} 이 되면 왕궁 납품 때 받을 수 있어요. (지금 ${g.fame})`
          : `받은 훈장 ${g.extras.medals.length} / ${MEDALS.length} · 훈장을 눌러 보세요`}
      </T>
      <View style={{ alignSelf: 'stretch' }}>
        <YellowButton label="닫기" onPress={onClose} />
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch' },
  frame: { padding: 3, backgroundColor: '#fff3d6', borderWidth: 3, borderColor: '#c8902a' },
  note: { fontSize: 12, lineHeight: 17, color: '#6b5a3e' },
  say: { fontSize: 13, lineHeight: 19, color: '#6b5a3e' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 3, backgroundColor: '#fff3d6', borderWidth: 2, borderColor: '#d6c39a' },
  step: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffe08a', borderWidth: 2, borderColor: '#4a2a2c' },
  stepText: { fontSize: 16, lineHeight: 20, color: '#2c1d0e' },
  trophies: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, alignSelf: 'stretch', justifyContent: 'center', padding: 4, backgroundColor: '#fff3d6', borderWidth: 2, borderColor: '#d6c39a' },
  medalRow: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch', padding: 8, backgroundColor: '#fff6d0', borderWidth: 2, borderColor: '#e0b040' },
  tag: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4, paddingVertical: 1 },
  tagText: { fontSize: 10, color: '#ffffff' },
  stallTag: { position: 'absolute', top: MULE_H + 2, left: -30, right: -30, alignItems: 'center' },
})
