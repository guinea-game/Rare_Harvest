// 등급별 작물 그림 (벡터). 기존 스티커 그림체에 맞춤: 굵은 갈색 외곽선, 파스텔 채색, ω 입 + 분홍 볼.
// SvgXml 로 그린다 (components/Sprite.tsx). 모두 viewBox 0 0 100 100.

const INK = '#7a4b3a'
const EYE = '#4a2e25'

const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`

const face = (cx: number, cy: number) => `
  <ellipse cx="${cx - 16}" cy="${cy + 5}" rx="5" ry="3.2" fill="#f6a5b5" opacity="0.85"/>
  <ellipse cx="${cx + 16}" cy="${cy + 5}" rx="5" ry="3.2" fill="#f6a5b5" opacity="0.85"/>
  <circle cx="${cx - 9}" cy="${cy}" r="2.8" fill="${EYE}"/>
  <circle cx="${cx + 9}" cy="${cy}" r="2.8" fill="${EYE}"/>
  <path d="M${cx - 5} ${cy + 2.5} q2.5 3.5 5 0 q2.5 3.5 5 0" fill="none" stroke="${EYE}" stroke-width="2.2"/>`

const sparkle = (x: number, y: number, s: number, fill: string) =>
  `<path d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z" fill="${fill}" stroke="${INK}" stroke-width="1.6"/>`

const aura = (fill: string, r = 46, cy = 54) => `<circle cx="50" cy="${cy}" r="${r}" fill="${fill}" opacity="0.75"/>`

/* ---------- 감자 ---------- */

const POTATO = 'M50 24 C71 24 83 43 83 63 C83 83 69 94 50 94 C31 94 17 83 17 63 C17 43 29 24 50 24Z'

const potatoBody = (fill: string, spot: string, shine: string) => `
  <path d="${POTATO}" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="36" cy="42" rx="8" ry="4" fill="${shine}" opacity="0.85" transform="rotate(-35 36 42)"/>
  <ellipse cx="31" cy="76" rx="2.6" ry="2" fill="${spot}"/>
  <ellipse cx="69" cy="78" rx="2.6" ry="2" fill="${spot}"/>
  <ellipse cx="66" cy="44" rx="2.4" ry="1.8" fill="${spot}"/>
  <ellipse cx="58" cy="86" rx="2" ry="1.6" fill="${spot}"/>`

const potatoRipe = svg(`
  <path d="M50 27 C40 12 28 13 25 19 C31 27 42 29 50 27Z" fill="#8cc56a" stroke="${INK}" stroke-width="3"/>
  <path d="M50 27 C56 9 70 9 75 15 C69 25 58 29 50 27Z" fill="#8cc56a" stroke="${INK}" stroke-width="3"/>
  <path d="M50 27 L62 16" fill="none" stroke="#5f9a45" stroke-width="1.8"/>
  ${potatoBody('#e6a659', '#b9773c', '#f8d39d')}
  ${face(50, 62)}
  ${sparkle(84, 34, 6, '#ffe7a0')}`)

const potatoTop = svg(`
  ${aura('#fff1b0')}
  ${potatoBody('#ffcf3f', '#e0a020', '#fff6c4')}
  <path d="M35 29 L39 12 L45 22 L50 7 L55 22 L61 12 L65 29 Z" fill="#ffe36e" stroke="${INK}" stroke-width="3"/>
  <circle cx="50" cy="21" r="2.8" fill="#ff7a9a" stroke="${INK}" stroke-width="1.4"/>
  ${face(50, 62)}
  ${sparkle(15, 34, 6.5, '#fff8c8')}
  ${sparkle(87, 48, 5, '#fff8c8')}
  ${sparkle(84, 86, 4, '#fff8c8')}`)

const worldPotato = svg(`
  ${aura('#dff6c8', 47, 52)}
  <path d="M46 36 L47 19 L53 19 L54 36Z" fill="#9a6a43" stroke="${INK}" stroke-width="3"/>
  <path d="M30 21 C25 13 33 4 42 8 C45 1 57 1 59 8 C67 4 75 13 70 21 C64 27 36 27 30 21Z" fill="#7cc46a" stroke="${INK}" stroke-width="3.5"/>
  <circle cx="41" cy="16" r="2.4" fill="#ffd84a"/>
  <circle cx="57" cy="14" r="2.4" fill="#ffd84a"/>
  <circle cx="50" cy="21" r="2.2" fill="#ffd84a"/>
  <g transform="translate(50 64) scale(0.92) translate(-50 -64)">
    ${potatoBody('#c99d63', '#8f6a3c', '#ecd3a6')}
    <path d="M22 80 C30 90 44 95 52 94 C40 90 30 86 22 80Z" fill="#9fd681" opacity="0.9"/>
    ${face(50, 64)}
  </g>
  ${sparkle(13, 46, 6, '#eaffd2')}
  ${sparkle(88, 40, 5, '#eaffd2')}
  ${sparkle(86, 84, 4.5, '#ffe98a')}`)

/* ---------- 밀 ---------- */

/** 원본 밀처럼 낟알이 좌우로 볼록볼록 붙은 이삭. */
const stalk = (angle: number, head: string, line: string, stem: string) => {
  const grains = [0, 1, 2, 3]
    .map((i) => {
      const y = 40 - i * 8
      return `<ellipse cx="44.5" cy="${y}" rx="5.2" ry="7" fill="${head}" stroke="${INK}" stroke-width="2.4" transform="rotate(-28 44.5 ${y})"/>
      <ellipse cx="55.5" cy="${y - 3}" rx="5.2" ry="7" fill="${head}" stroke="${INK}" stroke-width="2.4" transform="rotate(28 55.5 ${y - 3})"/>`
    })
    .join('')
  return `
  <g transform="rotate(${angle} 50 88)">
    <path d="M50 88 L50 40" stroke="${INK}" stroke-width="7"/>
    <path d="M50 88 L50 40" stroke="${stem}" stroke-width="3"/>
    ${grains}
    <ellipse cx="50" cy="9" rx="4.6" ry="7" fill="${head}" stroke="${INK}" stroke-width="2.4"/>
    <path d="M50 14 L50 42" stroke="${line}" stroke-width="1.6"/>
  </g>`
}

const bow = (fill: string) => `
  <path d="M47 73 L41 88 L46 86 L49 74Z" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>
  <path d="M53 73 L59 88 L54 86 L51 74Z" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>
  <path d="M50 72 C40 62 30 66 33 74 C35 80 44 78 50 72Z" fill="${fill}" stroke="${INK}" stroke-width="2.8"/>
  <path d="M50 72 C60 62 70 66 67 74 C65 80 56 78 50 72Z" fill="${fill}" stroke="${INK}" stroke-width="2.8"/>
  <circle cx="50" cy="72" r="4" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>`

const wheatBundle = (head: string, line: string, stem: string, ribbon: string, spread = 20) => `
  ${stalk(-spread, head, line, stem)}
  ${stalk(spread, head, line, stem)}
  ${stalk(0, head, line, stem)}
  ${bow(ribbon)}`

const wheatRipe = svg(`
  ${wheatBundle('#f0b23a', '#c47e1a', '#d9a53c', '#ef8a4f')}
  ${sparkle(86, 30, 5.5, '#ffe7a0')}`)

const wheatTop = svg(`
  ${aura('#e8f0ff')}
  ${wheatBundle('#e9eef5', '#93a6bf', '#c4cfdc', '#7fa8e0')}
  ${sparkle(14, 28, 6, '#ffffff')}
  ${sparkle(86, 36, 5, '#ffffff')}
  ${sparkle(82, 82, 4, '#dbe8ff')}`)

const wing = (dir: 1 | -1) => {
  const x = (v: number) => 50 + dir * (v - 50)
  return `<path d="M${x(45)} 74 C${x(32)} 60 ${x(14)} 62 ${x(10)} 70 C${x(17)} 72 ${x(14)} 78 ${x(22)} 79 C${x(24)} 84 ${x(36)} 84 ${x(45)} 78Z" fill="#ffffff" stroke="${INK}" stroke-width="2.8"/>
  <path d="M${x(20)} 71 C${x(28)} 71 ${x(34)} 73 ${x(40)} 76" fill="none" stroke="#d8d2c8" stroke-width="1.6"/>`
}

const heavenWheat = svg(`
  ${aura('#fff6cf', 47, 52)}
  <ellipse cx="50" cy="9" rx="15" ry="4.5" fill="none" stroke="${INK}" stroke-width="6"/>
  <ellipse cx="50" cy="9" rx="15" ry="4.5" fill="none" stroke="#ffd84a" stroke-width="3"/>
  <g transform="translate(0 6)">
    ${stalk(-20, '#fff5c2', '#e3bb4c', '#f1d98a')}
    ${stalk(20, '#fff5c2', '#e3bb4c', '#f1d98a')}
    ${stalk(0, '#fff5c2', '#e3bb4c', '#f1d98a')}
  </g>
  ${wing(-1)}
  ${wing(1)}
  ${bow('#ffffff')}
  ${sparkle(14, 30, 6, '#fff8c8')}
  ${sparkle(87, 26, 5, '#fff8c8')}`)

/* ---------- 순무 ---------- */

const TURNIP =
  'M50 96 C49 90 47 88 41 86 C25 82 19 70 21 58 C23 45 35 39 50 39 C65 39 77 45 79 58 C81 70 75 82 59 86 C53 88 51 90 50 96Z'

const leaves = (fill: string, vein: string) => `
  <path d="M48 42 C34 35 25 21 33 14 C41 9 48 26 48 42Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
  <path d="M52 42 C66 35 75 21 67 14 C59 9 52 26 52 42Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
  <path d="M50 42 C42 27 44 7 50 4 C56 7 58 27 50 42Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
  <path d="M50 38 L50 12 M47 36 L37 20 M53 36 L63 20" fill="none" stroke="${vein}" stroke-width="1.8"/>`

/** 순무 몸통 + 윗부분 색 띠 (clip 으로 몸통 안에만). */
const turnipBody = (id: string, body: string, band: string, bandY: number) => `
  <defs><clipPath id="${id}"><path d="${TURNIP}"/></clipPath></defs>
  <path d="${TURNIP}" fill="${body}"/>
  <path clip-path="url(#${id})" d="M10 ${bandY} C28 ${bandY + 7} 40 ${bandY - 5} 50 ${bandY + 2} C60 ${bandY + 8} 72 ${bandY - 5} 90 ${bandY} L90 30 L10 30Z" fill="${band}"/>
  <path d="${TURNIP}" fill="none" stroke="${INK}" stroke-width="4"/>`

const turnipRipe = svg(`
  <path d="M40 44 C26 44 16 34 20 28 C28 26 36 34 40 44Z" fill="#5fae47" stroke="${INK}" stroke-width="3"/>
  <path d="M60 44 C74 44 84 34 80 28 C72 26 64 34 60 44Z" fill="#5fae47" stroke="${INK}" stroke-width="3"/>
  ${leaves('#6cba52', '#4d913a')}
  ${turnipBody('tr', '#fff6f4', '#d45ea0', 60)}
  ${face(50, 68)}
  ${sparkle(86, 50, 5.5, '#ffe0f0')}`)

const turnipTop = svg(`
  ${aura('#ffe0e6')}
  ${leaves('#4e9c4a', '#3a7a37')}
  ${turnipBody('tt', '#e43f5a', '#c22a48', 52)}
  <path d="M26 64 L38 50 L50 47 L62 50 L74 64" fill="none" stroke="#ff9fb0" stroke-width="1.8" opacity="0.8"/>
  <path d="M40 86 L50 80 L60 86" fill="none" stroke="#ff9fb0" stroke-width="1.8" opacity="0.8"/>
  <path d="M29 55 C31 49 36 46 41 46" fill="none" stroke="#ffffff" stroke-width="3.5" opacity="0.9"/>
  ${face(50, 66)}
  ${sparkle(14, 44, 6, '#ffffff')}
  ${sparkle(86, 36, 5, '#ffd6de')}
  ${sparkle(80, 88, 4, '#ffffff')}`)

const phoenixTurnip = svg(`
  ${aura('#ffe2c4', 47, 52)}
  <path d="M48 42 C30 37 20 22 26 8 C31 18 37 21 39 14 C43 25 48 30 48 42Z" fill="#ff5a2e" stroke="${INK}" stroke-width="3"/>
  <path d="M52 42 C70 37 80 22 74 8 C69 18 63 21 61 14 C57 25 52 30 52 42Z" fill="#ff5a2e" stroke="${INK}" stroke-width="3"/>
  <path d="M50 42 C39 31 39 14 50 2 C61 14 61 31 50 42Z" fill="#ffb03a" stroke="${INK}" stroke-width="3"/>
  <path d="M50 36 C45 28 46 18 50 12 C54 18 55 28 50 36Z" fill="#ffe27a"/>
  ${turnipBody('tp', '#ffd04a', '#ff8a3d', 72)}
  ${face(50, 66)}
  ${sparkle(13, 40, 6, '#ffe27a')}
  ${sparkle(88, 46, 5, '#ffe27a')}
  ${sparkle(84, 88, 4, '#ffb03a')}`)

/* ---------- 당근 ---------- */

const CARROT = 'M31 36 C40 31 60 31 69 36 C71 54 61 78 50 96 C39 78 29 54 31 36Z'

const carrotTop = (fill: string, extra = false) => `
  ${extra ? `<path d="M48 36 C36 32 24 22 26 14 C34 16 42 24 48 36Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
  <path d="M52 36 C64 32 76 22 74 14 C66 16 58 24 52 36Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>` : ''}
  <path d="M47 36 C38 28 34 16 38 8 C44 12 47 22 47 36Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
  <path d="M53 36 C62 28 66 16 62 8 C56 12 53 22 53 36Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
  <path d="M50 37 C46 26 47 12 50 4 C53 12 54 26 50 37Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>`

const carrotBody = (fill: string, line: string) => `
  <path d="${CARROT}" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  <path d="M36 66 L44 64 M60 72 L54 70 M42 80 L48 79 M62 50 L56 49" fill="none" stroke="${line}" stroke-width="2.2"/>
  <ellipse cx="38" cy="44" rx="5" ry="3" fill="#ffffff" opacity="0.45" transform="rotate(-30 38 44)"/>`

const carrot = svg(`
  ${carrotTop('#7cbf5a')}
  ${carrotBody('#ff9b4a', '#d9702a')}
  ${face(50, 50)}`)

const carrotRipe = svg(`
  ${carrotTop('#5fae47', true)}
  ${carrotBody('#ff7a22', '#c85a12')}
  ${face(50, 50)}
  ${sparkle(84, 40, 5.5, '#ffe0b8')}`)

const carrotCrystal = svg(`
  ${aura('#e6f1ff')}
  ${carrotTop('#8fd0c0')}
  ${carrotBody('#bfe0ff', '#86aee0')}
  <path d="M33 40 L50 52 L67 40 M50 52 L50 90 M38 62 L50 52 L62 62" fill="none" stroke="#ffffff" stroke-width="1.8" opacity="0.9"/>
  ${face(50, 50)}
  ${sparkle(14, 32, 6, '#ffffff')}
  ${sparkle(86, 40, 5, '#ffffff')}
  ${sparkle(80, 86, 4, '#dbe8ff')}`)

const carrotFairy = svg(`
  <path d="M34 48 C18 34 6 40 8 50 C12 58 24 58 34 54Z" fill="#e9f6ff" stroke="${INK}" stroke-width="2.8"/>
  <path d="M66 48 C82 34 94 40 92 50 C88 58 76 58 66 54Z" fill="#e9f6ff" stroke="${INK}" stroke-width="2.8"/>
  <path d="M34 56 C22 58 16 66 22 70 C28 72 32 66 36 60Z" fill="#e9f6ff" stroke="${INK}" stroke-width="2.4"/>
  <path d="M66 56 C78 58 84 66 78 70 C72 72 68 66 64 60Z" fill="#e9f6ff" stroke="${INK}" stroke-width="2.4"/>
  ${carrotTop('#9bd86e')}
  ${carrotBody('#ffb0d4', '#e07aa8')}
  ${face(50, 50)}
  ${sparkle(16, 24, 5, '#fff0fa')}
  ${sparkle(84, 22, 5, '#fff0fa')}`)

const carrotEarth = svg(`
  ${aura('#e3f3c8', 47, 52)}
  ${carrotTop('#6fb04e', true)}
  <circle cx="34" cy="20" r="4" fill="#ffd84a" stroke="${INK}" stroke-width="2"/>
  <circle cx="66" cy="20" r="4" fill="#ff9fb0" stroke="${INK}" stroke-width="2"/>
  <circle cx="50" cy="8" r="4" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
  ${carrotBody('#d99a48', '#9c6a2c')}
  <path d="M40 74 C44 70 48 74 50 80 C52 74 56 70 60 74" fill="none" stroke="#7cbf5a" stroke-width="2.4"/>
  ${face(50, 50)}
  ${sparkle(12, 46, 6, '#eaffd2')}
  ${sparkle(88, 50, 5, '#ffe98a')}
  ${sparkle(82, 86, 4, '#eaffd2')}`)

/* ---------- 호박 ---------- */

const PUMPKIN = 'M50 36 C66 30 87 40 87 63 C87 83 71 93 50 93 C29 93 13 83 13 63 C13 40 34 30 50 36Z'

const pumpkinBody = (fill: string, line: string) => `
  <path d="${PUMPKIN}" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  <path d="M50 38 C42 52 42 80 50 91 M50 38 C58 52 58 80 50 91 M31 41 C22 56 24 80 34 89 M69 41 C78 56 76 80 66 89" fill="none" stroke="${line}" stroke-width="2.4"/>`

const pumpkinStem = (leaf: string) => `
  <path d="M46 38 C45 28 49 21 56 18 L59 23 C54 26 53 30 54 38Z" fill="#8a6a3a" stroke="${INK}" stroke-width="3"/>
  <path d="M55 26 C64 18 76 20 78 28 C70 32 62 32 55 26Z" fill="${leaf}" stroke="${INK}" stroke-width="2.8"/>`

const pumpkin = svg(`
  ${pumpkinStem('#7cbf5a')}
  ${pumpkinBody('#ffa64a', '#d9782a')}
  ${face(50, 64)}`)

const pumpkinRipe = svg(`
  ${pumpkinStem('#5fae47')}
  <path d="M44 30 C36 22 26 24 24 30 C32 34 38 34 44 30Z" fill="#5fae47" stroke="${INK}" stroke-width="2.8"/>
  ${pumpkinBody('#ff8a26', '#c8641a')}
  ${face(50, 64)}
  ${sparkle(86, 34, 5.5, '#ffe0b8')}`)

const star5 = (cx: number, cy: number, r: number, fill: string) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rr = i % 2 ? r * 0.45 : r
    return `${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`
  })
  return `<path d="M${pts.join(' L')}Z" fill="${fill}" stroke="${INK}" stroke-width="1.6"/>`
}

const pumpkinStar = svg(`
  ${aura('#fff1b0')}
  ${pumpkinStem('#7cbf5a')}
  ${pumpkinBody('#ffcf3f', '#e0a020')}
  ${star5(26, 58, 5, '#fff6c4')}
  ${star5(74, 58, 5, '#fff6c4')}
  ${star5(40, 84, 4, '#fff6c4')}
  ${star5(62, 84, 4, '#fff6c4')}
  ${face(50, 64)}
  ${sparkle(14, 30, 6, '#fff8c8')}
  ${sparkle(88, 44, 5, '#fff8c8')}`)

const pumpkinCarriage = svg(`
  ${pumpkinStem('#9bd86e')}
  ${pumpkinBody('#ffe2a0', '#e0b060')}
  <path d="M40 58 C40 50 60 50 60 58 L60 66 L40 66Z" fill="#bfe3ff" stroke="${INK}" stroke-width="2.6"/>
  <path d="M50 51 L50 66" stroke="${INK}" stroke-width="2"/>
  <circle cx="26" cy="92" r="7" fill="#fff4d6" stroke="${INK}" stroke-width="3"/>
  <circle cx="74" cy="92" r="7" fill="#fff4d6" stroke="${INK}" stroke-width="3"/>
  <circle cx="26" cy="92" r="2" fill="${INK}"/>
  <circle cx="74" cy="92" r="2" fill="${INK}"/>
  <ellipse cx="34" cy="76" rx="5" ry="3.2" fill="#f6a5b5" opacity="0.85"/>
  <ellipse cx="66" cy="76" rx="5" ry="3.2" fill="#f6a5b5" opacity="0.85"/>
  <circle cx="43" cy="73" r="2.6" fill="${EYE}"/>
  <circle cx="57" cy="73" r="2.6" fill="${EYE}"/>
  <path d="M45 76 q2.5 3.5 5 0 q2.5 3.5 5 0" fill="none" stroke="${EYE}" stroke-width="2.2"/>
  ${sparkle(14, 36, 5.5, '#fff0fa')}
  ${sparkle(86, 40, 5, '#fff0fa')}`)

const pumpkinWitch = svg(`
  ${aura('#ecdcff', 47, 54)}
  ${pumpkinBody('#9b6ad6', '#6e46a8')}
  <path d="M22 40 C36 34 64 34 78 40 C70 44 30 44 22 40Z" fill="#3e2a5a" stroke="${INK}" stroke-width="3"/>
  <path d="M34 39 C40 28 44 14 58 4 C56 16 62 28 66 39Z" fill="#3e2a5a" stroke="${INK}" stroke-width="3"/>
  <path d="M36 35 C46 32 56 32 65 35" fill="none" stroke="#ffd84a" stroke-width="3"/>
  ${face(50, 66)}
  ${star5(18, 22, 5, '#ffe36e')}
  ${sparkle(86, 26, 5, '#f3e6ff')}
  ${sparkle(86, 82, 4.5, '#f3e6ff')}`)

/* ---------- 딸기 ---------- */

const BERRY = 'M50 93 C33 82 17 66 19 47 C21 35 33 30 50 35 C67 30 79 35 81 47 C83 66 67 82 50 93Z'
const HEART = 'M50 93 C30 80 12 62 14 44 C16 30 34 26 50 40 C66 26 84 30 86 44 C88 62 70 80 50 93Z'

const seeds = (fill: string) =>
  [
    [32, 52],
    [68, 52],
    [40, 76],
    [60, 76],
    [50, 84],
    [28, 64],
    [72, 64],
  ]
    .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.8" ry="2.6" fill="${fill}"/>`)
    .join('')

const calyx = (fill: string) => `
  <path d="M50 40 C44 31 34 28 29 33 C35 35 39 38 41 41 C35 42 29 46 29 49 C37 49 44 45 50 43 C56 45 63 49 71 49 C71 46 65 42 59 41 C61 38 65 35 71 33 C66 28 56 31 50 40Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
  <path d="M50 38 C50 30 52 24 56 20" fill="none" stroke="${INK}" stroke-width="5"/>
  <path d="M50 38 C50 30 52 24 56 20" fill="none" stroke="${fill}" stroke-width="2"/>`

const strawberry = svg(`
  <path d="${BERRY}" fill="#ff5a6a" stroke="${INK}" stroke-width="4"/>
  ${seeds('#ffe27a')}
  ${calyx('#7cbf5a')}
  ${face(50, 62)}`)

const strawberryRipe = svg(`
  <path d="${BERRY}" fill="#e8304a" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="32" cy="48" rx="5" ry="3" fill="#ffffff" opacity="0.5" transform="rotate(-30 32 48)"/>
  ${seeds('#ffd23a')}
  ${calyx('#5fae47')}
  ${face(50, 62)}
  ${sparkle(86, 34, 5.5, '#ffe0e6')}`)

const strawberryGem = svg(`
  ${aura('#ffe0f0')}
  <path d="${BERRY}" fill="#ff6fb0" stroke="${INK}" stroke-width="4"/>
  <path d="M22 48 L36 40 L50 46 L64 40 L78 48 M36 40 L40 70 L50 88 M64 40 L60 70 L50 88 M22 48 L40 70 L60 70 L78 48" fill="none" stroke="#ffd0e6" stroke-width="1.6" opacity="0.9"/>
  ${calyx('#7cbf5a')}
  ${face(50, 62)}
  ${sparkle(14, 36, 6, '#ffffff')}
  ${sparkle(86, 30, 5, '#ffffff')}
  ${sparkle(82, 84, 4, '#ffd0e6')}`)

const heartMini = (x: number, y: number, s: number) =>
  `<path d="M${x} ${y + s} C${x - s * 1.6} ${y} ${x - s} ${y - s} ${x} ${y - s * 0.3} C${x + s} ${y - s} ${x + s * 1.6} ${y} ${x} ${y + s}Z" fill="#ff8fb0" stroke="${INK}" stroke-width="1.5"/>`

const strawberryHeart = svg(`
  <path d="${HEART}" fill="#ff4f78" stroke="${INK}" stroke-width="4"/>
  ${seeds('#ffe27a')}
  ${calyx('#7cbf5a')}
  ${face(50, 62)}
  ${heartMini(14, 30, 5)}
  ${heartMini(87, 36, 4)}
  ${heartMini(84, 80, 3.5)}`)

const strawberryGoddess = svg(`
  ${aura('#fff3d6', 47, 54)}
  <ellipse cx="50" cy="14" rx="16" ry="4.5" fill="none" stroke="${INK}" stroke-width="6"/>
  <ellipse cx="50" cy="14" rx="16" ry="4.5" fill="none" stroke="#ffd84a" stroke-width="3"/>
  <path d="${BERRY}" fill="#fff0f4" stroke="${INK}" stroke-width="4"/>
  ${seeds('#ffb3c8')}
  ${calyx('#a6dc7e')}
  <circle cx="36" cy="36" r="3.4" fill="#ffffff" stroke="${INK}" stroke-width="1.6"/>
  <circle cx="64" cy="36" r="3.4" fill="#ffe36e" stroke="${INK}" stroke-width="1.6"/>
  ${face(50, 62)}
  ${sparkle(13, 40, 6, '#fff8c8')}
  ${sparkle(88, 46, 5, '#fff8c8')}
  ${sparkle(84, 86, 4, '#ffe0e6')}`)

/* ---------- 옥수수 ---------- */

const COB = 'M50 16 C62 16 67 35 67 56 C67 76 61 88 50 88 C39 88 33 76 33 56 C33 35 38 16 50 16Z'

/** 낟알 격자. colors 가 여러 개면 줄마다 번갈아 칠한다 (무지개). */
const kernels = (id: string, colors: string[], line: string) => {
  const dots: string[] = []
  for (let r = 0; r < 10; r++) {
    const y = 22 + r * 7
    const fill = colors[r % colors.length]
    for (let c = 0; c < 5; c++) {
      const x = 37 + c * 6.5 + (r % 2 ? 3.2 : 0)
      dots.push(`<ellipse cx="${x}" cy="${y}" rx="3" ry="3.3" fill="${fill}" stroke="${line}" stroke-width="1"/>`)
    }
  }
  return `<defs><clipPath id="${id}"><path d="${COB}"/></clipPath></defs>
  <path d="${COB}" fill="${colors[0]}"/>
  <g clip-path="url(#${id})">${dots.join('')}</g>
  <path d="${COB}" fill="none" stroke="${INK}" stroke-width="4"/>`
}

const husk = (fill: string) => `
  <path d="M50 94 C32 90 20 72 22 44 C30 58 38 68 47 74Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
  <path d="M50 94 C68 90 80 72 78 44 C70 58 62 68 53 74Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>`

const cornFace = face(50, 50)

const corn = svg(`
  ${kernels('cb', ['#ffd84a'], '#e0a828')}
  ${husk('#8cc56a')}
  ${cornFace}`)

const cornRipe = svg(`
  ${kernels('cr', ['#ffbf1a'], '#d08a10')}
  <path d="M50 18 C46 10 48 4 52 2 M50 18 C54 10 58 8 62 8" fill="none" stroke="#c48a3a" stroke-width="2.4"/>
  ${husk('#6cb24e')}
  ${cornFace}
  ${sparkle(84, 30, 5.5, '#ffe7a0')}`)

const cornRainbow = svg(`
  ${aura('#f3ecff')}
  ${kernels('cw', ['#ff8a8a', '#ffc46a', '#ffe36e', '#9fe08a', '#8ac8ff', '#c3a2ff'], '#a07a5a')}
  ${husk('#8cc56a')}
  ${cornFace}
  ${sparkle(14, 30, 6, '#ffffff')}
  ${sparkle(86, 36, 5, '#ffffff')}
  ${sparkle(84, 84, 4, '#fff3b0')}`)

const cornThunder = svg(`
  ${kernels('ct', ['#fff3a0'], '#d8c050')}
  <path d="M56 18 L44 46 L52 46 L42 76 L62 40 L54 40 L62 18Z" fill="#ffe02a" stroke="${INK}" stroke-width="2.4" opacity="0.95"/>
  ${husk('#7fa8e0')}
  ${cornFace}
  <path d="M14 26 L20 36 L15 36 L21 48" fill="none" stroke="#7fa8e0" stroke-width="3"/>
  <path d="M86 30 L80 40 L85 40 L79 52" fill="none" stroke="#7fa8e0" stroke-width="3"/>`)

const sunRays = Array.from({ length: 12 }, (_, i) => {
  const a = (Math.PI / 6) * i
  const x1 = 50 + 34 * Math.cos(a)
  const y1 = 52 + 34 * Math.sin(a)
  const x2 = 50 + 46 * Math.cos(a)
  const y2 = 52 + 46 * Math.sin(a)
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`
}).join(' ')

const cornSun = svg(`
  ${aura('#fff0c8', 47, 52)}
  <path d="${sunRays}" fill="none" stroke="#ffb63a" stroke-width="5"/>
  ${kernels('cs', ['#ff9a2a', '#ffc23a'], '#c8641a')}
  ${husk('#c9a24a')}
  ${cornFace}
  ${sparkle(14, 20, 5.5, '#fff3b0')}
  ${sparkle(86, 86, 4.5, '#fff3b0')}`)

/* ---------- 밭 방해물 · 비료 ---------- */

const stone = svg(`
  <ellipse cx="50" cy="86" rx="38" ry="7" fill="#6b5a3e" opacity="0.25" stroke="none"/>
  <path d="M16 84 C12 70 22 58 36 56 C42 44 62 42 70 54 C82 56 88 70 84 84 C70 90 30 90 16 84Z" fill="#b9b2a6" stroke="${INK}" stroke-width="4"/>
  <path d="M34 62 C40 56 48 54 54 56" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.7"/>
  <path d="M56 68 L62 74 M38 74 L44 72" fill="none" stroke="#8a8276" stroke-width="2.4"/>
  <path d="M64 88 C62 78 70 72 78 74 C86 77 88 86 82 90 C76 92 68 92 64 88Z" fill="#cfc8bc" stroke="${INK}" stroke-width="3.5"/>
  <path d="M14 90 C12 84 18 80 24 82 C28 84 28 90 24 92 C20 93 16 92 14 90Z" fill="#a39b8f" stroke="${INK}" stroke-width="3"/>`)

const root = svg(`
  <ellipse cx="50" cy="84" rx="40" ry="7" fill="#6b5a3e" opacity="0.25" stroke="none"/>
  <path d="M38 78 C30 80 22 78 14 82 M62 78 C70 80 80 76 88 80 M44 80 C40 86 34 88 28 92 M56 80 C60 86 68 88 74 92" fill="none" stroke="${INK}" stroke-width="8"/>
  <path d="M38 78 C30 80 22 78 14 82 M62 78 C70 80 80 76 88 80 M44 80 C40 86 34 88 28 92 M56 80 C60 86 68 88 74 92" fill="none" stroke="#a9744a" stroke-width="4"/>
  <path d="M34 80 C34 66 36 54 38 48 L62 48 C64 54 66 66 66 80 C58 84 42 84 34 80Z" fill="#a9744a" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="50" cy="48" rx="12" ry="5" fill="#e6c597" stroke="${INK}" stroke-width="3.5"/>
  <ellipse cx="50" cy="48" rx="6" ry="2.4" fill="none" stroke="#b98a5a" stroke-width="2"/>
  <path d="M42 58 C42 66 44 72 44 76 M57 60 C58 66 57 72 58 76" fill="none" stroke="#7d5232" stroke-width="2.2"/>
  <path d="M62 56 C70 50 76 52 76 58 C76 62 72 62 70 60" fill="none" stroke="${INK}" stroke-width="6"/>
  <path d="M62 56 C70 50 76 52 76 58 C76 62 72 62 70 60" fill="none" stroke="#a9744a" stroke-width="2.6"/>`)

const fertilizer = svg(`
  <path d="M26 30 C24 22 30 18 36 20 L64 20 C70 18 76 22 74 30 L80 84 C80 90 76 94 70 94 L30 94 C24 94 20 90 20 84Z" fill="#e8d2a6" stroke="${INK}" stroke-width="4"/>
  <path d="M28 30 L72 30" stroke="${INK}" stroke-width="3"/>
  <path d="M34 20 C38 12 42 16 44 20 M50 20 C52 12 58 12 58 20" fill="none" stroke="${INK}" stroke-width="3"/>
  <circle cx="50" cy="60" r="17" fill="#fff6dc" stroke="${INK}" stroke-width="3"/>
  <path d="M50 72 C50 64 50 58 50 52 M50 62 C44 60 40 54 42 48 C48 48 52 54 50 62Z M50 58 C56 56 60 50 58 44 C52 44 48 50 50 58Z" fill="#7cbf5a" stroke="${INK}" stroke-width="2.4"/>
  <circle cx="34" cy="86" r="2" fill="#9c7a4a"/><circle cx="64" cy="84" r="2" fill="#9c7a4a"/><circle cx="56" cy="88" r="1.6" fill="#9c7a4a"/>`)

/* ---------- 작물별 새싹 (감자는 기존 sprout.webp) ---------- */

const faceS = (cx: number, cy: number, k: number) => `<g transform="translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})">${face(cx, cy)}</g>`
const LEAF = '#8cc95e'
const LEAF_DARK = '#6aae45'

const sproutWheat = svg(`
  <path d="M50 96 C40 76 20 60 4 50 C24 50 42 62 52 84Z" fill="${LEAF_DARK}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M50 96 C60 76 80 60 96 50 C76 50 58 62 48 84Z" fill="${LEAF_DARK}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M50 96 C36 82 22 52 26 24 C38 40 46 60 50 80Z" fill="#a8d260" stroke="${INK}" stroke-width="3.5"/>
  <path d="M50 96 C64 82 78 52 74 24 C62 40 54 60 50 80Z" fill="#a8d260" stroke="${INK}" stroke-width="3.5"/>
  <path d="M50 96 C32 80 30 40 50 6 C70 40 68 80 50 96Z" fill="#c2df78" stroke="${INK}" stroke-width="4"/>
  ${faceS(50, 62, 0.75)}`)

const sproutTurnip = svg(`
  <path d="M48 66 C40 54 18 52 10 36 C8 22 26 16 38 26 C48 34 50 52 48 66Z" fill="${LEAF}" stroke="${INK}" stroke-width="4"/>
  <path d="M52 66 C60 54 82 52 90 36 C92 22 74 16 62 26 C52 34 50 52 52 66Z" fill="${LEAF}" stroke="${INK}" stroke-width="4"/>
  <path d="M30 80 C30 68 40 62 50 62 C60 62 70 68 70 80 C70 90 60 96 50 96 C40 96 30 90 30 80Z" fill="#f7d2ea" stroke="${INK}" stroke-width="4"/>
  <path d="M34 72 C42 66 58 66 66 72" fill="none" stroke="#e08cc0" stroke-width="3"/>
  ${faceS(50, 80, 0.55)}`)

const frond = (x2: number, y2: number, rot: number) => `
  <path d="M50 70 L${x2} ${y2}" stroke="${INK}" stroke-width="6"/>
  <path d="M50 70 L${x2} ${y2}" stroke="${LEAF_DARK}" stroke-width="2.4"/>
  <g transform="rotate(${rot} ${x2} ${y2})">
    <ellipse cx="${x2}" cy="${y2}" rx="9" ry="12" fill="${LEAF}" stroke="${INK}" stroke-width="3"/>
  </g>`

const sproutCarrot = svg(`
  ${frond(22, 24, -35)}
  ${frond(78, 24, 35)}
  ${frond(50, 12, 0)}
  ${frond(34, 40, -55)}
  ${frond(66, 40, 55)}
  <path d="M32 72 C36 64 64 64 68 72 C68 84 58 96 50 98 C42 96 32 84 32 72Z" fill="#ffa24f" stroke="${INK}" stroke-width="4"/>
  ${faceS(50, 78, 0.55)}`)

const sproutPumpkin = svg(`
  <path d="M50 96 L50 64" stroke="${INK}" stroke-width="8"/>
  <path d="M50 96 L50 64" stroke="${LEAF_DARK}" stroke-width="3.5"/>
  <path d="M52 70 C66 70 72 60 80 62 C90 64 88 78 78 78" fill="none" stroke="${INK}" stroke-width="5"/>
  <path d="M52 70 C66 70 72 60 80 62 C90 64 88 78 78 78" fill="none" stroke="${LEAF_DARK}" stroke-width="2"/>
  <path d="M50 66 C30 66 10 54 12 34 C14 20 30 14 40 22 C44 12 56 12 60 22 C70 14 86 20 88 34 C90 54 70 66 50 66Z" fill="${LEAF}" stroke="${INK}" stroke-width="4"/>
  <path d="M50 62 L50 30 M50 46 L34 32 M50 46 L66 32" fill="none" stroke="${LEAF_DARK}" stroke-width="2.4"/>
  ${faceS(50, 44, 0.6)}`)

const leaflet = (rot: number) => `
  <g transform="rotate(${rot} 50 66)">
    <path d="M50 66 C34 60 30 40 40 28 C46 22 54 22 60 28 C70 40 66 60 50 66Z" fill="${LEAF}" stroke="${INK}" stroke-width="3.5"/>
    <path d="M50 62 L50 32 M50 50 L42 42 M50 50 L58 42" fill="none" stroke="${LEAF_DARK}" stroke-width="2"/>
  </g>`

const blossom = (cx: number, cy: number) =>
  [0, 72, 144, 216, 288]
    .map((a) => {
      const r = (a * Math.PI) / 180
      return `<circle cx="${(cx + 6.5 * Math.sin(r)).toFixed(1)}" cy="${(cy - 6.5 * Math.cos(r)).toFixed(1)}" r="5" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>`
    })
    .join('') + `<circle cx="${cx}" cy="${cy}" r="3.6" fill="#ffd84a" stroke="${INK}" stroke-width="1.6"/>`

const sproutStrawberry = svg(`
  <path d="M50 96 L50 64" stroke="${INK}" stroke-width="7"/>
  <path d="M50 96 L50 64" stroke="${LEAF_DARK}" stroke-width="3"/>
  <path d="M50 84 C60 84 70 82 76 80" fill="none" stroke="${INK}" stroke-width="5"/>
  <path d="M50 84 C60 84 70 82 76 80" fill="none" stroke="${LEAF_DARK}" stroke-width="2"/>
  ${leaflet(-62)}
  ${leaflet(62)}
  ${leaflet(0)}
  ${blossom(80, 78)}
  ${faceS(50, 46, 0.5)}`)

const sproutCorn = svg(`
  <path d="M50 90 C40 72 20 64 8 70 C20 54 40 56 50 70Z" fill="${LEAF_DARK}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M50 84 C62 62 82 50 94 54 C82 38 60 44 50 64Z" fill="${LEAF_DARK}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M40 96 C38 70 42 40 50 8 C58 40 62 70 60 96Z" fill="${LEAF}" stroke="${INK}" stroke-width="4"/>
  <path d="M44 96 L56 96" stroke="${INK}" stroke-width="3"/>
  ${faceS(50, 64, 0.5)}`)

const diamond = svg(`
  <circle cx="50" cy="54" r="42" fill="#e3f6ff" opacity="0.8"/>
  <path d="M28 30 L72 30 L88 46 L50 90 L12 46Z" fill="#9fdcff" stroke="${INK}" stroke-width="4"/>
  <path d="M12 46 L88 46 M28 30 L38 46 L50 30 L62 46 L72 30 M38 46 L50 90 L62 46" fill="none" stroke="${INK}" stroke-width="2.4"/>
  <path d="M28 30 L38 46 L12 46Z" fill="#c9eeff"/>
  <path d="M50 30 L62 46 L38 46Z" fill="#e6f8ff"/>
  <path d="M38 46 L50 90 L12 46Z" fill="#7cc8f2"/>
  <path d="M28 30 L72 30 L88 46 L50 90 L12 46Z" fill="none" stroke="${INK}" stroke-width="4"/>
  <path d="M30 40 L34 36" stroke="#ffffff" stroke-width="3"/>
  ${sparkle(84, 20, 7, '#ffffff')}
  ${sparkle(16, 22, 5, '#ffffff')}
  ${sparkle(82, 80, 4.5, '#dff4ff')}`)

export const GRADE_ART = {
  potato_ripe: potatoRipe,
  potato_top: potatoTop,
  world_potato: worldPotato,
  wheat_ripe: wheatRipe,
  wheat_top: wheatTop,
  heaven_wheat: heavenWheat,
  turnip_ripe: turnipRipe,
  turnip_top: turnipTop,
  phoenix_turnip: phoenixTurnip,
  carrot,
  carrot_ripe: carrotRipe,
  carrot_top: carrotCrystal,
  fairy_carrot: carrotFairy,
  earth_carrot: carrotEarth,
  pumpkin,
  pumpkin_ripe: pumpkinRipe,
  pumpkin_top: pumpkinStar,
  carriage_pumpkin: pumpkinCarriage,
  witch_pumpkin: pumpkinWitch,
  strawberry,
  strawberry_ripe: strawberryRipe,
  strawberry_top: strawberryGem,
  heart_strawberry: strawberryHeart,
  goddess_strawberry: strawberryGoddess,
  corn,
  corn_ripe: cornRipe,
  corn_top: cornRainbow,
  thunder_corn: cornThunder,
  sun_corn: cornSun,
  stone,
  root,
  fertilizer,
  sprout_wheat: sproutWheat,
  sprout_turnip: sproutTurnip,
  sprout_carrot: sproutCarrot,
  sprout_pumpkin: sproutPumpkin,
  sprout_strawberry: sproutStrawberry,
  sprout_corn: sproutCorn,
  diamond,
} as const

export type GradeArtName = keyof typeof GRADE_ART
