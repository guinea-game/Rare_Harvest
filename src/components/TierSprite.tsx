import type { ReactNode } from 'react'
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { SvgXml } from 'react-native-svg'
import type { HighTier } from '../game/data'

// 신화 · 천계 · 태초: 작물 기본 그림을 가운데 두고, 뒤(back)와 앞(front)에 등급 연출을 덧씌운다.
const INK = '#7a4b3a'
const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`
const sparkle = (x: number, y: number, s: number, fill: string) =>
  `<path d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z" fill="${fill}" stroke="${INK}" stroke-width="1.4"/>`

const wing = (dir: 1 | -1) => {
  const x = (v: number) => 50 + dir * (v - 50)
  return `<path d="M${x(36)} 54 C${x(22)} 36 ${x(6)} 34 ${x(2)} 44 C${x(8)} 46 ${x(4)} 52 ${x(10)} 54 C${x(6)} 58 ${x(10)} 64 ${x(16)} 62 C${x(16)} 68 ${x(26)} 70 ${x(36)} 62Z" fill="#ffffff" stroke="${INK}" stroke-width="2.6"/>
  <path d="M${x(10)} 48 C${x(18)} 48 ${x(26)} 52 ${x(32)} 56 M${x(14)} 58 C${x(20)} 58 ${x(26)} 60 ${x(32)} 60" fill="none" stroke="#d8d2c8" stroke-width="1.6"/>`
}

const rays = (n: number, r1: number, r2: number, color: string, w: number) =>
  `<path d="${Array.from({ length: n }, (_, i) => {
    const a = ((Math.PI * 2) / n) * i
    return `M${(50 + r1 * Math.cos(a)).toFixed(1)} ${(52 + r1 * Math.sin(a)).toFixed(1)} L${(50 + r2 * Math.cos(a)).toFixed(1)} ${(52 + r2 * Math.sin(a)).toFixed(1)}`
  }).join(' ')}" stroke="${color}" stroke-width="${w}"/>`

const TIER_ART: Record<HighTier, { back: string; front: string }> = {
  mythic: {
    back: svg(`
      <circle cx="50" cy="52" r="46" fill="#3b2a7a" stroke="${INK}" stroke-width="3"/>
      <circle cx="50" cy="52" r="40" fill="#5a3fa8" opacity="0.6"/>
      <circle cx="22" cy="30" r="1.8" fill="#fff6c4"/><circle cx="78" cy="26" r="1.4" fill="#fff6c4"/><circle cx="84" cy="64" r="1.8" fill="#fff6c4"/>
      <circle cx="16" cy="66" r="1.4" fill="#fff6c4"/><circle cx="34" cy="86" r="1.6" fill="#fff6c4"/><circle cx="70" cy="88" r="1.4" fill="#fff6c4"/>
      <path d="M8 46 A44 12 -15 0 1 92 30" fill="none" stroke="#c9a8ff" stroke-width="4" opacity="0.7"/>`),
    front: svg(`
      <path d="M92 30 A44 12 -15 0 1 8 46" fill="none" stroke="${INK}" stroke-width="6"/>
      <path d="M92 30 A44 12 -15 0 1 8 46" fill="none" stroke="#c9a8ff" stroke-width="3"/>
      ${sparkle(14, 18, 6, '#e8dcff')}${sparkle(88, 84, 5, '#e8dcff')}${sparkle(84, 14, 4, '#fff6c4')}`),
  },
  celestial: {
    back: svg(`
      <circle cx="50" cy="54" r="44" fill="#fff7dc" opacity="0.95"/>
      ${rays(16, 30, 44, '#ffe9a0', 3)}
      ${wing(-1)}${wing(1)}`),
    front: svg(`
      <ellipse cx="50" cy="10" rx="17" ry="5" fill="none" stroke="${INK}" stroke-width="6"/>
      <ellipse cx="50" cy="10" rx="17" ry="5" fill="none" stroke="#ffd84a" stroke-width="3"/>
      ${sparkle(12, 24, 6, '#ffffff')}${sparkle(88, 22, 5, '#ffffff')}${sparkle(86, 88, 4, '#fff3b0')}`),
  },
  primordial: {
    back: svg(`
      ${rays(12, 38, 49, '#ffb63a', 5)}
      <circle cx="50" cy="52" r="40" fill="none" stroke="#ff8a8a" stroke-width="3"/>
      <circle cx="50" cy="52" r="37" fill="none" stroke="#ffc46a" stroke-width="3"/>
      <circle cx="50" cy="52" r="34" fill="none" stroke="#ffe36e" stroke-width="3"/>
      <circle cx="50" cy="52" r="31" fill="none" stroke="#9fe08a" stroke-width="3"/>
      <circle cx="50" cy="52" r="28" fill="none" stroke="#8ac8ff" stroke-width="3"/>
      <circle cx="50" cy="52" r="25" fill="#fff6e0" stroke="#c3a2ff" stroke-width="3"/>`),
    front: svg(`
      <path d="M34 20 L38 4 L44 13 L50 1 L56 13 L62 4 L66 20 Z" fill="#ffd84a" stroke="${INK}" stroke-width="3"/>
      <circle cx="50" cy="13" r="2.6" fill="#ff5a6a" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="40" cy="15" r="1.8" fill="#8ac8ff"/><circle cx="60" cy="15" r="1.8" fill="#9fe08a"/>
      ${sparkle(12, 26, 6, '#fff8c8')}${sparkle(88, 30, 5, '#fff8c8')}${sparkle(14, 86, 4, '#fff8c8')}${sparkle(86, 88, 4.5, '#fff8c8')}`),
  },
}

/** children: 작물 기본 그림 (Sprite 가 넘겨준다 — 서로 import 하지 않게). */
export default function TierSprite({ tier, style, children }: { tier: HighTier; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const art = TIER_ART[tier]
  return (
    <View style={style} pointerEvents="none">
      <View style={StyleSheet.absoluteFill}>
        <SvgXml xml={art.back} width="100%" height="100%" />
      </View>
      <View style={styles.crop}>{children}</View>
      <View style={StyleSheet.absoluteFill}>
        <SvgXml xml={art.front} width="100%" height="100%" />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  crop: { position: 'absolute', left: '21%', top: '22%', width: '58%', height: '58%' },
})
