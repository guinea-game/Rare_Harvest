// 작물 · 도구 · 아이콘 도안 (viewBox 0 0 100 100). 앱에서는 쓰지 않고, build.sh 가 이 도안을 픽셀 스프라이트로 바꿔
// assets/pixel/*.png 로 내보낸다. 굵은 외곽선 + 단색 면으로만 그린다 (명암은 pixelize.py 가 넣는다).

const INK = '#7a4b3a'
const EYE = '#4a2e25'

const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`

// 얼굴 · 반짝임 · 후광은 24px 격자에서 뭉개지므로 그리지 않고 표시만 남긴다 — pixelize.py 가 픽셀 도장으로 찍는다.
const face = (cx: number, cy: number) => `<!--face ${cx} ${cy} 1-->`

const sparkle = (x: number, y: number, s: number, fill: string) => `<!--spark ${x} ${y} ${s} ${fill}-->`

const aura = (fill: string, r = 46, cy = 54) => `<!--aura ${fill} ${r} ${cy}-->`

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
  <g transform="translate(50 95) scale(0.9) translate(-50 -95)">
    ${potatoBody('#ffcf3f', '#e0a020', '#fff6c4')}
    ${face(50, 62)}
  </g>
  <path d="M32 34 L30 16 L41 25 L50 13 L59 25 L70 16 L68 34Z" fill="#ffc21a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  ${sparkle(15, 40, 6.5, '#fff8c8')}
  ${sparkle(87, 50, 5, '#fff8c8')}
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

/** 통통한 이삭 하나. 낟알은 줄무늬로만 나타낸다 (24px 에서 낱알 외곽선은 뭉개진다). */
const stalk = (angle: number, head: string, line: string, stem: string) => `
  <g transform="rotate(${angle} 50 88)">
    <path d="M50 88 L50 40" stroke="${INK}" stroke-width="12" stroke-linecap="butt"/>
    <path d="M50 88 L50 40" stroke="${stem}" stroke-width="5" stroke-linecap="butt"/>
    <path d="M50 2 C60 8 62 18 62 30 C62 44 58 50 50 52 C42 50 38 44 38 30 C38 18 40 8 50 2Z" fill="${head}" stroke="${INK}" stroke-width="4"/>
    <path d="M50 14 L50 22 M44 24 L44 32 M56 24 L56 32 M50 33 L50 42" stroke="${line}" stroke-width="5" stroke-linecap="butt"/>
  </g>`

const bow = (fill: string) => `
  <path d="M47 73 L41 88 L46 86 L49 74Z" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>
  <path d="M53 73 L59 88 L54 86 L51 74Z" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>
  <path d="M50 72 C40 62 30 66 33 74 C35 80 44 78 50 72Z" fill="${fill}" stroke="${INK}" stroke-width="2.8"/>
  <path d="M50 72 C60 62 70 66 67 74 C65 80 56 78 50 72Z" fill="${fill}" stroke="${INK}" stroke-width="2.8"/>
  <circle cx="50" cy="72" r="4" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>`

const wheatBundle = (head: string, line: string, stem: string, ribbon: string, spread = 27) => `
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
    ${stalk(-27, '#fff5c2', '#e3bb4c', '#f1d98a')}
    ${stalk(27, '#fff5c2', '#e3bb4c', '#f1d98a')}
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

const faceS = (cx: number, cy: number, k: number) => `<!--face ${cx} ${cy} ${k}-->`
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
  <path d="M50 70 L${x2} ${y2}" stroke="${INK}" stroke-width="11"/>
  <path d="M50 70 L${x2} ${y2}" stroke="${LEAF_DARK}" stroke-width="5"/>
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
  <path d="M47.9 98 L47.9 64" stroke="${INK}" stroke-width="12.5" stroke-linecap="butt"/>
  <path d="M47.9 94 L47.9 64" stroke="${LEAF_DARK}" stroke-width="4.6" stroke-linecap="butt"/>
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
  <path d="M47.9 98 L47.9 64" stroke="${INK}" stroke-width="12.5" stroke-linecap="butt"/>
  <path d="M47.9 94 L47.9 64" stroke="${LEAF_DARK}" stroke-width="4.6" stroke-linecap="butt"/>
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


/* ---------- 토마토 ---------- */

const TOMATO = 'M50 34 C70 34 86 48 86 66 C86 84 70 94 50 94 C30 94 14 84 14 66 C14 48 30 34 50 34Z'

const tomatoCalyx = (fill: string) => `
  <path d="M50 38 L40 28 L46 38 L32 36 L44 42 L38 50 L50 44 L62 50 L56 42 L68 36 L54 38 L60 28Z" fill="${fill}" stroke="${INK}" stroke-width="2.8"/>
  <path d="M50 38 C50 30 52 24 56 20" fill="none" stroke="${INK}" stroke-width="5"/>
  <path d="M50 38 C50 30 52 24 56 20" fill="none" stroke="${fill}" stroke-width="2"/>`

const tomatoBody = (fill: string, shine = '#ffffff') => `
  <path d="${TOMATO}" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="32" cy="54" rx="6" ry="3.5" fill="${shine}" opacity="0.6" transform="rotate(-35 32 54)"/>`

const tomato = svg(`${tomatoBody('#ff5b4a')}${tomatoCalyx('#7cbf5a')}${face(50, 68)}`)
const tomatoRipe = svg(`${tomatoBody('#e8382e')}${tomatoCalyx('#5fae47')}${face(50, 68)}${sparkle(86, 34, 5.5, '#ffe0d8')}`)
const tomatoTop = svg(`
  ${aura('#ffe0e4')}
  ${tomatoBody('#d61f3c', '#ffd0dc')}
  <path d="M22 60 L36 50 L50 56 L64 50 L78 60 M36 50 L40 80 M64 50 L60 80 M40 80 L50 90 L60 80" fill="none" stroke="#ff8fa3" stroke-width="1.8" opacity="0.9"/>
  ${tomatoCalyx('#5fae47')}${face(50, 68)}
  ${sparkle(14, 38, 6, '#ffffff')}${sparkle(86, 34, 5, '#ffffff')}`)
const tomatoSunrise = svg(`
  <path d="M50 20 L50 8 M28 28 L20 18 M72 28 L80 18 M14 48 L4 44 M86 48 L96 44" stroke="#ffb63a" stroke-width="5"/>
  <defs><clipPath id="tsun"><path d="${TOMATO}"/></clipPath></defs>
  <path d="${TOMATO}" fill="#ff7a3d"/>
  <rect x="10" y="70" width="80" height="30" fill="#ffd04a" clip-path="url(#tsun)"/>
  <path d="${TOMATO}" fill="none" stroke="${INK}" stroke-width="4"/>
  ${tomatoCalyx('#7cbf5a')}${face(50, 66)}`)
const tomatoStar = svg(`
  ${aura('#e6e0ff', 47, 54)}
  <path d="M8 20 C30 30 40 40 46 50" fill="none" stroke="#ffe36e" stroke-width="6" opacity="0.8"/>
  ${tomatoBody('#5a4ab0', '#c9c0ff')}
  <circle cx="30" cy="70" r="2" fill="#fff6c4"/><circle cx="68" cy="58" r="2.4" fill="#fff6c4"/><circle cx="62" cy="84" r="1.8" fill="#fff6c4"/>
  ${tomatoCalyx('#7cbf5a')}${face(50, 68)}
  ${star5(10, 18, 7, '#ffe36e')}${sparkle(86, 30, 5, '#fff8c8')}${sparkle(84, 86, 4, '#fff8c8')}`)

/* ---------- 가지 ---------- */

const EGGPLANT = 'M44 30 C62 30 80 46 80 68 C80 86 66 96 50 94 C32 92 22 78 26 62 C29 50 36 42 38 34 C39 31 41 30 44 30Z'

const eggCap = (fill: string) => `
  <path d="M36 32 C40 22 54 20 62 28 C58 30 56 34 58 40 C52 36 46 36 40 40 C40 36 38 34 36 32Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
  <path d="M48 26 C48 18 52 12 58 10" fill="none" stroke="${INK}" stroke-width="5"/>
  <path d="M48 26 C48 18 52 12 58 10" fill="none" stroke="${fill}" stroke-width="2"/>`

const eggBody = (fill: string, shine = '#ffffff') => `
  <path d="${EGGPLANT}" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="38" cy="58" rx="4" ry="9" fill="${shine}" opacity="0.45" transform="rotate(20 38 58)"/>`

const eggplant = svg(`${eggBody('#8a5ac8')}${eggCap('#7cbf5a')}${face(54, 68)}`)
const eggplantRipe = svg(`${eggBody('#6a3aac')}${eggCap('#5fae47')}${face(54, 68)}${sparkle(86, 34, 5.5, '#efe0ff')}`)
const eggplantTop = svg(`
  ${aura('#f0e4ff')}
  ${eggBody('#b07ae0', '#f3e8ff')}
  <path d="M30 60 L46 50 L66 54 L78 66 M46 50 L48 92 M66 54 L62 90" fill="none" stroke="#e2cdfa" stroke-width="1.8"/>
  ${eggCap('#7cbf5a')}${face(54, 70)}
  ${sparkle(14, 40, 6, '#ffffff')}${sparkle(88, 36, 5, '#ffffff')}`)
const eggplantNight = svg(`
  ${eggBody('#2e2a6a', '#8a86d8')}
  <circle cx="64" cy="50" r="2.2" fill="#fff6c4"/><circle cx="40" cy="82" r="1.8" fill="#fff6c4"/><circle cx="70" cy="80" r="2" fill="#fff6c4"/>
  <path d="M34 66 C30 60 34 54 40 54 C36 58 36 62 40 66 C38 67 36 67 34 66Z" fill="#ffe36e"/>
  ${eggCap('#7cbf5a')}${face(56, 70)}
  ${star5(14, 30, 5, '#ffe36e')}${sparkle(88, 40, 5, '#e6e0ff')}`)
const eggplantAbyss = svg(`
  ${aura('#e4d4f0', 47, 54)}
  <path d="M50 96 C34 92 18 80 20 64" fill="none" stroke="#b07ae0" stroke-width="4" opacity="0.7"/>
  <path d="M60 96 C76 90 88 76 84 58" fill="none" stroke="#b07ae0" stroke-width="4" opacity="0.7"/>
  ${eggBody('#3a1a4a', '#c08ae0')}
  <path d="M44 56 C50 50 58 52 60 58 C56 56 50 56 46 60Z" fill="#c08ae0" opacity="0.8"/>
  ${eggCap('#6fb04e')}${face(54, 70)}
  ${sparkle(12, 30, 6, '#f3e6ff')}${sparkle(88, 34, 5, '#f3e6ff')}${sparkle(86, 86, 4, '#e0c0ff')}`)

/* ---------- 고구마 ---------- */

const SWEET = 'M10 64 C12 50 28 40 50 42 C72 40 90 50 90 64 C90 78 72 86 50 84 C28 86 10 78 10 64Z'

const sweetBody = (fill: string, spot: string) => `
  <path d="M10 64 L2 62 M90 64 L98 66" stroke="${INK}" stroke-width="3"/>
  <path d="${SWEET}" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  <path d="M24 56 L28 58 M70 52 L74 54 M66 76 L70 74 M30 74 L34 76" stroke="${spot}" stroke-width="2.4"/>
  <ellipse cx="30" cy="52" rx="7" ry="3" fill="#ffffff" opacity="0.35" transform="rotate(-15 30 52)"/>`

const sweetLeaf = (fill: string) => `
  <path d="M52 42 C48 32 40 26 30 26 C32 36 42 42 52 42Z" fill="${fill}" stroke="${INK}" stroke-width="2.8"/>
  <path d="M52 42 C58 30 68 26 76 28 C72 38 62 42 52 42Z" fill="${fill}" stroke="${INK}" stroke-width="2.8"/>`

const sweetPotato = svg(`${sweetLeaf('#7cbf5a')}${sweetBody('#c0507a', '#8a2e52')}${face(50, 64)}`)
const sweetPotatoRipe = svg(`${sweetLeaf('#5fae47')}${sweetBody('#a8385f', '#6e1e3e')}${face(50, 64)}${sparkle(86, 34, 5.5, '#ffe0ea')}`)
const sweetPotatoHoney = svg(`
  ${aura('#fff1c4')}
  ${sweetLeaf('#7cbf5a')}${sweetBody('#c0507a', '#8a2e52')}
  <path d="M66 46 C80 48 88 56 88 64 C88 74 80 82 66 82 C72 72 72 56 66 46Z" fill="#ffcf4a" stroke="${INK}" stroke-width="3"/>
  <path d="M74 80 C74 86 72 90 70 90 C68 90 68 86 70 82" fill="#ffb63a" stroke="${INK}" stroke-width="2"/>
  ${face(44, 64)}
  ${sparkle(14, 38, 6, '#fff8c8')}${sparkle(86, 30, 5, '#fff8c8')}`)
const sweetPotatoRoast = svg(`
  <path d="M34 30 C30 24 38 20 34 12 M50 28 C46 20 54 16 50 6 M66 30 C62 24 70 20 66 12" fill="none" stroke="#d8cfc4" stroke-width="3.5"/>
  ${sweetBody('#7a3a2a', '#4a1e14')}
  <path d="M40 46 C46 40 56 40 62 46" fill="none" stroke="#ffcf4a" stroke-width="3"/>
  <path d="M80 82 C74 76 76 68 82 64 C82 70 88 72 86 80 C85 82 82 83 80 82Z" fill="#ff8a3d" stroke="${INK}" stroke-width="2.2"/>
  ${face(50, 64)}`)
const sweetPotatoLava = svg(`
  ${aura('#ffe2c4', 42, 58)}
  ${sweetBody('#4a2a2a', '#2a1414')}
  <path d="M22 62 L30 58 L36 66 L44 60 M60 52 L64 60 L72 58 M58 78 L64 72 L70 78" fill="none" stroke="#ff8a3d" stroke-width="3"/>
  <path d="M22 62 L30 58 L36 66 L44 60 M60 52 L64 60 L72 58 M58 78 L64 72 L70 78" fill="none" stroke="#ffe27a" stroke-width="1.2"/>
  ${face(50, 64)}
  ${sparkle(12, 36, 6, '#ffe27a')}${sparkle(88, 34, 5, '#ffe27a')}${sparkle(84, 90, 4, '#ffb03a')}`)

/* ---------- 수박 ---------- */

const melonBody = (fill: string, stripe: string) => `
  <defs><clipPath id="mb${fill.slice(1)}"><circle cx="50" cy="60" r="37"/></clipPath></defs>
  <circle cx="50" cy="60" r="37" fill="${fill}"/>
  <g clip-path="url(#mb${fill.slice(1)})" fill="none" stroke="${stripe}" stroke-width="5">
    <path d="M50 22 C40 40 40 80 50 98 M30 26 C18 44 18 78 30 94 M70 26 C82 44 82 78 70 94 M14 40 C6 54 6 70 14 82 M86 40 C94 54 94 70 86 82"/>
  </g>
  <circle cx="50" cy="60" r="37" fill="none" stroke="${INK}" stroke-width="4"/>
  <path d="M50 23 C50 16 54 12 60 12 C64 12 64 18 60 18" fill="none" stroke="${INK}" stroke-width="3"/>`

const watermelon = svg(`${melonBody('#6abf4a', '#3e8a2a')}${face(50, 62)}`)
const watermelonRipe = svg(`${melonBody('#4ea83a', '#2a6e1e')}${face(50, 62)}${sparkle(88, 26, 5.5, '#e6ffd6')}`)
const watermelonHoney = svg(`
  ${aura('#fff1b0')}
  ${melonBody('#8fd06a', '#f2c94a')}${face(50, 62)}
  ${sparkle(12, 30, 6, '#fff8c8')}${sparkle(88, 30, 5, '#fff8c8')}${sparkle(86, 90, 4, '#fff8c8')}`)
const snowflake = (x: number, y: number, r: number) =>
  `<path d="M${x} ${y - r} L${x} ${y + r} M${x - r * 0.87} ${y - r / 2} L${x + r * 0.87} ${y + r / 2} M${x - r * 0.87} ${y + r / 2} L${x + r * 0.87} ${y - r / 2}" stroke="#ffffff" stroke-width="2.4"/>`
const watermelonFrost = svg(`
  ${melonBody('#bfe6f0', '#7fc0d8')}
  ${snowflake(30, 46, 5)}${snowflake(72, 80, 4)}${snowflake(70, 42, 3.5)}
  ${face(50, 62)}
  <path d="M12 26 L12 38 M7 29 L17 35 M7 35 L17 29" stroke="#7fc0d8" stroke-width="2.4"/>
  <path d="M88 20 L88 30 M84 23 L92 27 M84 27 L92 23" stroke="#7fc0d8" stroke-width="2.2"/>`)
const watermelonGiant = svg(`
  ${aura('#ffe0e6', 48, 58)}
  ${melonBody('#3e9a2e', '#1e5e14')}
  <path d="M54 66 L92 66 A38 38 0 0 1 54 96Z" fill="#ff5a6a" stroke="${INK}" stroke-width="3"/>
  <path d="M54 66 L92 66 A38 38 0 0 1 54 96Z" fill="none" stroke="#bfe6a0" stroke-width="2" transform="translate(1 -1)"/>
  <ellipse cx="66" cy="76" rx="1.6" ry="2.4" fill="${INK}"/><ellipse cx="76" cy="72" rx="1.6" ry="2.4" fill="${INK}"/><ellipse cx="64" cy="86" rx="1.6" ry="2.4" fill="${INK}"/>
  ${face(36, 54)}
  ${star5(14, 20, 6, '#ffe36e')}${sparkle(88, 26, 5, '#fff8c8')}`)

/* ---------- 포도 ---------- */

const GRAPES = [
  [32, 40], [50, 38], [68, 40],
  [24, 56], [42, 54], [60, 54], [76, 56],
  [34, 70], [52, 70], [68, 70],
  [42, 84], [58, 84],
  [50, 96],
] as const

/** 알 사이 골이 되는 어두운 단계. */
const deep = (hex: string) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.68).toString(16).padStart(2, '0')).join('')}`

const grapeBunch = (fill: string, shine: string) =>
  `<g transform="translate(50 40) scale(0.94) translate(-50 -42)">${GRAPES.map(
    ([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="${INK}"/>`,
  ).join('')}${GRAPES.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9.5" fill="${deep(fill)}"/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="7" fill="${fill}"/><circle cx="${x - 4}" cy="${y - 4}" r="2.6" fill="${shine}"/>`).join('')}</g>
  <circle cx="50" cy="58" r="17" fill="${deep(fill)}"/>
  <circle cx="50" cy="57" r="15" fill="${fill}"/>
  <circle cx="43" cy="49" r="3.5" fill="${shine}"/>`

const grapeTop = (leaf: string) => `
  <path d="M50 30 C50 22 52 16 56 12" fill="none" stroke="${INK}" stroke-width="5"/>
  <path d="M50 30 C50 22 52 16 56 12" fill="none" stroke="#9a6a43" stroke-width="2"/>
  <path d="M56 16 C62 6 76 6 82 14 C76 16 78 22 72 24 C68 28 60 24 56 16Z" fill="${leaf}" stroke="${INK}" stroke-width="2.8"/>
  <path d="M46 20 C38 14 34 20 38 24 C42 26 44 22 42 20" fill="none" stroke="${INK}" stroke-width="2.4"/>`

const grapeFace = faceS(50, 59, 0.62)

const grape = svg(`${grapeTop('#7cbf5a')}${grapeBunch('#8a5ac8', '#d9c6f5')}${grapeFace}`)
const grapeRipe = svg(`${grapeTop('#5fae47')}${grapeBunch('#5e3ea8', '#c9b4f0')}${grapeFace}${sparkle(88, 40, 5.5, '#efe0ff')}`)
const grapeShine = svg(`
  ${aura('#eefad8')}
  ${grapeTop('#7cbf5a')}${grapeBunch('#b6e07a', '#ffffff')}${grapeFace}
  ${sparkle(12, 36, 6, '#ffffff')}${sparkle(88, 40, 5, '#ffffff')}${sparkle(84, 90, 4, '#f6ffd8')}`)
const grapeWine = svg(`
  ${grapeTop('#6aae45')}${grapeBunch('#8a1e3a', '#f0a0b4')}${grapeFace}
  <path d="M84 66 C84 60 88 56 88 52 C88 56 92 60 92 66 C92 70 90 72 88 72 C86 72 84 70 84 66Z" fill="#c2244a" stroke="${INK}" stroke-width="2"/>
  ${sparkle(12, 40, 5.5, '#ffd6e0')}`)
const grapeMillennium = svg(`
  ${aura('#fff3d0', 48, 58)}
  <ellipse cx="50" cy="8" rx="14" ry="4" fill="none" stroke="${INK}" stroke-width="6"/>
  <ellipse cx="50" cy="8" rx="14" ry="4" fill="none" stroke="#ffd84a" stroke-width="3"/>
  ${grapeTop('#c9a24a')}${grapeBunch('#ffe7a0', '#ffffff')}${grapeFace}
  ${sparkle(12, 34, 6, '#fff8c8')}${sparkle(88, 44, 5, '#fff8c8')}${sparkle(86, 90, 4, '#fff3b0')}`)

/* ---------- 새 작물 새싹 ---------- */

const sproutTomato = svg(`
  <path d="M47.9 98 L47.9 50" stroke="${INK}" stroke-width="12.5" stroke-linecap="butt"/>
  <path d="M47.9 94 L47.9 50" stroke="${LEAF_DARK}" stroke-width="4.6" stroke-linecap="butt"/>
  <path d="M50 60 C40 60 30 54 22 44 C26 44 28 40 26 36 C32 40 34 36 36 32 C40 38 44 38 46 34 C48 42 50 50 50 60Z" fill="${LEAF}" stroke="${INK}" stroke-width="3.2"/>
  <path d="M50 60 C60 60 70 54 78 44 C74 44 72 40 74 36 C68 40 66 36 64 32 C60 38 56 38 54 34 C52 42 50 50 50 60Z" fill="${LEAF}" stroke="${INK}" stroke-width="3.2"/>
  <circle cx="50" cy="22" r="6" fill="#ffd84a" stroke="${INK}" stroke-width="2.4"/>
  <path d="M50 28 L50 46" stroke="${LEAF_DARK}" stroke-width="2.4"/>
  ${faceS(50, 76, 0.5)}`)

const sproutEggplant = svg(`
  <path d="M47.9 98 L47.9 60" stroke="${INK}" stroke-width="12.5" stroke-linecap="butt"/>
  <path d="M47.9 94 L47.9 60" stroke="#8a5ac8" stroke-width="4.6" stroke-linecap="butt"/>
  <path d="M50 64 C34 66 14 58 12 40 C24 30 46 40 50 64Z" fill="${LEAF}" stroke="${INK}" stroke-width="4"/>
  <path d="M50 64 C66 66 86 58 88 40 C76 30 54 40 50 64Z" fill="${LEAF}" stroke="${INK}" stroke-width="4"/>
  <path d="M48 62 L22 42 M52 62 L78 42" stroke="${LEAF_DARK}" stroke-width="2.2"/>
  ${faceS(50, 84, 0.45)}`)

const heartLeaf = (cx: number, cy: number, rot: number) => `
  <g transform="rotate(${rot} ${cx} ${cy})">
    <path d="M${cx} ${cy + 14} C${cx - 18} ${cy + 2} ${cx - 16} ${cy - 14} ${cx - 6} ${cy - 12} C${cx - 2} ${cy - 11} ${cx} ${cy - 8} ${cx} ${cy - 6} C${cx} ${cy - 8} ${cx + 2} ${cy - 11} ${cx + 6} ${cy - 12} C${cx + 16} ${cy - 14} ${cx + 18} ${cy + 2} ${cx} ${cy + 14}Z" fill="${LEAF}" stroke="${INK}" stroke-width="3"/>
  </g>`

const sproutSweetPotato = svg(`
  <path d="M50 96 C44 80 56 70 50 54 C46 44 36 40 30 32" fill="none" stroke="${INK}" stroke-width="12"/>
  <path d="M50 96 C44 80 56 70 50 54 C46 44 36 40 30 32" fill="none" stroke="#c86a94" stroke-width="5"/>
  ${heartLeaf(30, 30, -20)}
  ${heartLeaf(66, 46, 25)}
  ${heartLeaf(40, 66, -30)}
  ${faceS(66, 46, 0.4)}`)

const sproutWatermelon = svg(`
  <path d="M47.9 98 L47.9 64" stroke="${INK}" stroke-width="12.5" stroke-linecap="butt"/>
  <path d="M47.9 94 L47.9 64" stroke="${LEAF_DARK}" stroke-width="4.6" stroke-linecap="butt"/>
  <path d="M50 68 C40 70 30 64 32 56 C22 58 14 50 20 42 C14 36 20 26 30 30 C32 20 44 18 48 28 C50 20 58 20 58 28 C62 20 76 22 74 32 C84 30 88 42 80 46 C88 52 82 62 72 58 C74 66 62 70 50 68Z" fill="${LEAF}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M50 66 L50 32 M50 52 L32 38 M50 52 L70 38" stroke="${LEAF_DARK}" stroke-width="2.2"/>
  <path d="M54 82 C64 82 70 76 76 78 C82 80 80 88 74 86" fill="none" stroke="${INK}" stroke-width="5"/>
  <path d="M54 82 C64 82 70 76 76 78 C82 80 80 88 74 86" fill="none" stroke="${LEAF_DARK}" stroke-width="2"/>
  ${faceS(50, 48, 0.5)}`)

const sproutGrape = svg(`
  <path d="M31.2 98 L31.2 14" stroke="${INK}" stroke-width="12.5" stroke-linecap="butt"/>
  <path d="M31.2 94 L31.2 18" stroke="#d2a070" stroke-width="4.6" stroke-linecap="butt"/>
  <path d="M50 96 C46 80 40 70 32 60" fill="none" stroke="${INK}" stroke-width="6"/>
  <path d="M50 96 C46 80 40 70 32 60" fill="none" stroke="${LEAF_DARK}" stroke-width="2.4"/>
  <path d="M60 64 C52 66 42 62 42 52 C34 52 30 42 38 38 C34 30 42 24 50 30 C52 20 66 20 66 30 C74 26 82 32 78 40 C86 44 82 56 72 54 C72 62 66 66 60 64Z" fill="${LEAF}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M60 62 L60 34 M60 48 L44 40 M60 48 L76 40" stroke="${LEAF_DARK}" stroke-width="2.2"/>
  <path d="M34 40 C26 36 24 28 30 26" fill="none" stroke="${INK}" stroke-width="2.4"/>
  ${faceS(60, 48, 0.45)}`)

/* ---------- 예전 스티커 그림(webp)을 대신하는 도안 ---------- */

const potato = svg(`
  <path d="M50 27 C40 12 28 13 25 19 C31 27 42 29 50 27Z" fill="#8cc56a" stroke="${INK}" stroke-width="3"/>
  <path d="M50 27 C50 9 62 5 66 10 C64 20 58 27 50 27Z" fill="#8cc56a" stroke="${INK}" stroke-width="3"/>
  ${potatoBody('#e8b878', '#b98a52', '#f8dcae')}
  ${face(50, 62)}`)

const moonPotato = svg(`
  ${potatoBody('#86bdf2', '#5a8fd0', '#c6e2ff')}
  <path d="M60 30 C50 30 45 38 49 46 C53 53 63 53 67 47 C59 47 54 38 60 30Z" fill="#ffe27a"/>
  ${face(50, 68)}`)

const wheat = svg(wheatBundle('#ffd763', '#d99f2e', '#e0b04a', '#f58aa8'))

const starPath = (cx: number, cy: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rr = i % 2 ? r * 0.56 : r
    return `${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`
  }).join(' L')

const starWheat = svg(`
  ${wing(-1)}${wing(1)}
  <g transform="translate(-13 8) scale(0.72)">${stalk(-10, '#ffd763', '#d99f2e', '#e0b04a')}</g>
  <g transform="translate(41 8) scale(0.72)">${stalk(10, '#ffd763', '#d99f2e', '#e0b04a')}</g>
  <path d="M${starPath(50, 66, 34)}Z" fill="#ffd84a" stroke="${INK}" stroke-width="4"/>
  ${face(50, 66)}`)

const turnip = svg(`
  ${leaves('#7cc05a', '#559a3c')}
  ${turnipBody('tb', '#fff8f4', '#f09cc4', 54)}
  ${face(50, 68)}`)

const dragonTurnip = svg(`
  <path d="M34 44 C22 32 26 20 32 14 C34 22 38 24 42 20 C42 12 46 4 52 2 C52 10 58 16 64 14 C64 20 72 24 70 34 C69 40 66 43 62 46Z" fill="#ff8a3d" stroke="${INK}" stroke-width="3.5"/>
  <path d="M46 42 C42 32 46 26 50 20 C54 26 58 32 54 42Z" fill="#ffd04a"/>
  ${turnipBody('td', '#ee3f50', '#ff6a5e', 50)}
  ${face(50, 66)}`)

const manaMushroom = svg(`
  <path d="M34 54 L66 54 C68 70 72 80 68 88 C62 94 38 94 32 88 C28 80 32 70 34 54Z" fill="#fff0d0" stroke="${INK}" stroke-width="4"/>
  <path d="M6 54 C6 28 26 10 50 10 C74 10 94 28 94 54 C94 62 80 64 50 64 C20 64 6 62 6 54Z" fill="#62cfa4" stroke="${INK}" stroke-width="4"/>
  <circle cx="30" cy="34" r="7" fill="#f4fff6"/><circle cx="58" cy="24" r="6" fill="#f4fff6"/><circle cx="76" cy="44" r="7" fill="#f4fff6"/><circle cx="48" cy="48" r="5" fill="#f4fff6"/>
  ${face(50, 76)}`)

const sprout = svg(`
  <path d="M47.9 98 L47.9 56" stroke="${INK}" stroke-width="12.5" stroke-linecap="butt"/>
  <path d="M47.9 94 L47.9 56" stroke="${LEAF_DARK}" stroke-width="4.6" stroke-linecap="butt"/>
  <path d="M50 60 C24 64 8 48 8 22 C32 18 48 32 50 60Z" fill="${LEAF}" stroke="${INK}" stroke-width="4"/>
  <path d="M50 60 C76 64 92 48 92 22 C68 18 52 32 50 60Z" fill="${LEAF}" stroke="${INK}" stroke-width="4"/>
  ${faceS(50, 48, 0.6)}`)

const seedPile = svg(`
  <path d="M6 78 Q8 60 50 58 T94 76 C88 94 12 94 6 78Z" fill="#b0704e" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="28" cy="56" rx="10" ry="13" fill="#fff0b8" stroke="${INK}" stroke-width="4" transform="rotate(-24 28 56)"/>
  <ellipse cx="54" cy="42" rx="10" ry="13" fill="#fff0b8" stroke="${INK}" stroke-width="4" transform="rotate(16 54 42)"/>
  <ellipse cx="74" cy="62" rx="10" ry="13" fill="#fff0b8" stroke="${INK}" stroke-width="4" transform="rotate(34 74 62)"/>`)

const hoe = svg(`
  <path d="M38 16 L88 88" stroke="${INK}" stroke-width="16" stroke-linecap="butt"/>
  <path d="M38 16 L86 85" stroke="#d09a58" stroke-width="8" stroke-linecap="butt"/>
  <path d="M46 8 L54 22 L26 56 L6 38 Z" fill="#a9b4c2" stroke="${INK}" stroke-width="4"/>
  <path d="M13 36 L27 50 L24 53 L9 39Z" fill="#eef4fa"/>`)

const sickle = svg(`
  <path d="M60 60 L34 92" stroke="${INK}" stroke-width="19" stroke-linecap="butt"/>
  <path d="M59 62 L37 89" stroke="#e8604c" stroke-width="10" stroke-linecap="butt"/>
  <path d="M8 30 C26 2 74 2 88 32 C94 50 82 62 66 70 L54 60 C70 50 74 40 66 32 C54 18 28 20 8 30Z" fill="#aab6c4" stroke="${INK}" stroke-width="4"/>
  <path d="M16 25 C36 12 66 12 76 32 C80 44 74 54 64 61 L60 58 C72 48 75 38 67 29 C56 17 34 18 16 25Z" fill="#eef4fa"/>`)

const water = svg(`
  <path d="M30 42 C6 34 2 74 30 74" fill="none" stroke="${INK}" stroke-width="15"/>
  <path d="M30 42 C6 34 2 74 30 74" fill="none" stroke="#5aa2e0" stroke-width="6"/>
  <path d="M66 70 L84 34" stroke="${INK}" stroke-width="17" stroke-linecap="butt"/>
  <path d="M66 70 L84 34" stroke="#5aa2e0" stroke-width="8" stroke-linecap="butt"/>
  <path d="M70 22 L98 36 L92 46 L66 32Z" fill="#a8d6f8" stroke="${INK}" stroke-width="4"/>
  <path d="M26 24 L68 24 L74 90 L20 90Z" fill="#78bcf0" stroke="${INK}" stroke-width="4"/>
  <path d="M26 18 L68 18 L68 30 L26 30Z" fill="#3a5f92" stroke="${INK}" stroke-width="4"/>
  ${faceS(47, 56, 0.8)}`)

const bag = svg(`
  <path d="M36 22 C36 4 64 4 64 22" fill="none" stroke="${INK}" stroke-width="14"/>
  <path d="M36 22 C36 4 64 4 64 22" fill="none" stroke="#c07a42" stroke-width="5"/>
  <path d="M6 58 L22 54 L22 88 L10 88Z M94 58 L78 54 L78 88 L90 88Z" fill="#c07a42" stroke="${INK}" stroke-width="4"/>
  <path d="M18 34 C18 20 82 20 82 34 L86 92 L14 92Z" fill="#dd9552" stroke="${INK}" stroke-width="4"/>
  <path d="M16 30 C16 18 84 18 84 30 L80 58 C64 66 36 66 20 58Z" fill="#eeb06a" stroke="${INK}" stroke-width="4"/>
  <path d="M42 54 L58 54 L58 74 L42 74Z" fill="#ffd84a" stroke="${INK}" stroke-width="4"/>
  <path d="M50 48 C38 40 40 30 46 31 C49 31 50 34 50 35 C50 34 51 31 54 31 C60 30 62 40 50 48Z" fill="#ff7a96"/>`)

const book = svg(`
  <path d="M10 16 L50 26 L90 16 L90 40 L10 40Z" fill="#fff6dc" stroke="${INK}" stroke-width="4"/>
  <path d="M4 24 L50 40 L96 24 L92 80 L50 94 L8 80Z" fill="#a868dc" stroke="${INK}" stroke-width="4"/>
  <path d="M50 40 L50 90" stroke="#7a42b0" stroke-width="4"/>
  <path d="M${starPath(50, 66, 19)}Z" fill="#ffd84a"/>`)

const scroll = svg(`
  <path d="M18 70 L70 18 L88 34 L36 88Z" fill="#fff0c8" stroke="${INK}" stroke-width="4"/>
  <circle cx="25" cy="78" r="14" fill="#f0d49a" stroke="${INK}" stroke-width="4"/>
  <circle cx="79" cy="25" r="14" fill="#f0d49a" stroke="${INK}" stroke-width="4"/>
  <path d="M36 40 L62 68" stroke="#ea4a6a" stroke-width="11" stroke-linecap="butt"/>
  <path d="M50 54 L62 82 L70 74Z M50 54 L80 64 L74 74Z" fill="#ea4a6a" stroke="${INK}" stroke-width="3"/>
  <circle cx="50" cy="54" r="8" fill="#ff8aa2" stroke="${INK}" stroke-width="3"/>`)

const grass = svg(`
  <path d="M50 76 L50 50" stroke="${LEAF_DARK}" stroke-width="7"/>
  ${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${(50 + 18 * Math.sin((a * Math.PI) / 180)).toFixed(1)}" cy="${(32 - 18 * Math.cos((a * Math.PI) / 180)).toFixed(1)}" r="11" fill="#ffffff" stroke="${INK}" stroke-width="4"/>`).join('')}
  <circle cx="50" cy="32" r="18" fill="#ffffff"/>
  <circle cx="50" cy="32" r="10" fill="#ffc93a"/>
  <path d="M6 94 L10 66 L24 80 L30 58 L44 80 L52 64 L60 80 L74 58 L78 80 L92 66 L94 94Z" fill="#6cb84a" stroke="${INK}" stroke-width="4"/>`)

const farmer = svg(`
  <path d="M22 48 C22 30 78 30 78 48 L78 66 C78 84 66 94 50 94 C34 94 22 84 22 66Z" fill="#ffd2a6" stroke="${INK}" stroke-width="4"/>
  <path d="M25 78 L25 44 L75 44 L75 78 L68 66 L64 58 L58 66 L50 58 L42 66 L36 58 L32 66Z" fill="#a0623a"/>
  <path d="M24 38 C24 12 34 6 50 6 C66 6 76 12 76 38Z" fill="#ffd35e" stroke="${INK}" stroke-width="4"/>
  <path d="M25 27 L75 27 L76 38 L24 38Z" fill="#e2503e"/>
  <path d="M2 44 C2 34 24 36 50 36 C76 36 98 34 98 44 C98 52 78 52 50 52 C22 52 2 52 2 44Z" fill="#ffc84a" stroke="${INK}" stroke-width="4"/>
  ${face(50, 72)}`)

const coin = svg(`
  <circle cx="50" cy="50" r="44" fill="#ffcb3a" stroke="${INK}" stroke-width="5"/>
  <circle cx="50" cy="50" r="28" fill="#f0a020"/>
  <path d="M42 30 L58 30 L58 70 L42 70Z" fill="#ffe88a"/>`)
const star = svg(`<path d="M${starPath(50, 54, 49)}Z" fill="#ffd23a" stroke="${INK}" stroke-width="6"/>`)
const sun = svg(`
  <path d="M50 2 L50 98 M2 50 L98 50 M16 16 L84 84 M84 16 L16 84" stroke="#f08a1e" stroke-width="9" stroke-linecap="butt"/>
  <circle cx="50" cy="50" r="29" fill="#ffcb3a" stroke="#c8641a" stroke-width="6"/>`)
const rainCloud = svg(`
  <path d="M28 70 L22 92 M52 70 L46 92 M76 70 L70 92" stroke="#3f8ede" stroke-width="9"/>
  <path d="M22 66 C2 66 2 40 20 40 C22 14 62 8 68 32 C96 28 100 66 78 66Z" fill="#dcecf8" stroke="#4a6a94" stroke-width="7"/>`)
const snowCloud = svg(`
  <circle cx="26" cy="82" r="8" fill="#ffffff" stroke="#6a8ab4" stroke-width="5"/><circle cx="52" cy="88" r="8" fill="#ffffff" stroke="#6a8ab4" stroke-width="5"/><circle cx="77" cy="82" r="8" fill="#ffffff" stroke="#6a8ab4" stroke-width="5"/>
  <path d="M22 66 C2 66 2 40 20 40 C22 14 62 8 68 32 C96 28 100 66 78 66Z" fill="#f2f8ff" stroke="#4a6a94" stroke-width="7"/>`)
const moon = svg(`
  <path d="M46 8 A42 42 0 1 0 92 62 Q34 72 46 8Z" fill="#ffe27a" stroke="${INK}" stroke-width="4"/>
  <path d="M${starPath(74, 28, 17)}Z" fill="#fff6c4"/>`)
const heart = svg(`<path d="M50 92 C6 62 4 40 8 26 C16 8 40 8 50 28 C60 8 84 8 92 26 C96 40 94 62 50 92Z" fill="#ff6f8e" stroke="${INK}" stroke-width="7"/>`)
const lockBody = `
  <path d="M14 46 L86 46 L86 94 L14 94Z" fill="#ffcf4a" stroke="${INK}" stroke-width="7"/>
  <path d="M44 60 L56 60 L56 80 L44 80Z" fill="${INK}"/>`
const lock = svg(`
  <path d="M28 46 L28 28 C28 4 72 4 72 28 L72 46" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="butt"/>
  <path d="M28 46 L28 28 C28 4 72 4 72 28 L72 46" fill="none" stroke="#c8d2dc" stroke-width="9" stroke-linecap="butt"/>${lockBody}`)
const lockOpen = svg(`
  <path d="M28 46 L28 24 C28 2 72 2 72 24 L72 30" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="butt"/>
  <path d="M28 46 L28 24 C28 2 72 2 72 24 L72 26" fill="none" stroke="#c8d2dc" stroke-width="9" stroke-linecap="butt"/>${lockBody}`)
const dragHand = svg(`
  <path d="M6 72 L62 72 L62 92 L98 56 L62 20 L62 42 L6 42Z" fill="#fff0c8" stroke="${INK}" stroke-width="8"/>`)

const gear = svg(`
  <path d="M40 4 H60 V18 L70 22 L80 12 L92 24 L82 34 L86 42 H98 V60 H86 L82 68 L92 78 L80 90 L70 80 L60 84 V96 H40 V84 L30 80 L20 90 L8 78 L18 68 L14 60 H2 V42 H14 L18 34 L8 24 L20 12 L30 22 L40 18Z" fill="#c4ccd8" stroke="${INK}" stroke-width="7"/>
  <circle cx="50" cy="51" r="15" fill="#5c4234" stroke="${INK}" stroke-width="7"/>`)

/** 16px 이하로 찍는 작은 아이콘. */
// icon_drop · icon_gem · diamond.png 은 직접 그린 도트라 여기서 만들지 않는다.
export const ICONS = { coin, star, sun, rain_cloud: rainCloud, snow_cloud: snowCloud, moon, heart, lock, lock_open: lockOpen, drag: dragHand, gear } as const

/* ---------- 손님 초상화 ---------- */

/* 이름 있는 손님 얼굴은 portraits.py 가 한 px 씩 찍는다. */
/** 아직 익명인 손님: 두건에 가린 얼굴. */
const anon = svg(`
  <path d="M8 102 C8 80 28 74 50 74 C72 74 92 80 92 102Z" fill="#6a6478" stroke="${INK}" stroke-width="4"/>
  <path d="M16 78 C8 30 30 8 50 8 C70 8 92 30 84 78 C72 92 28 92 16 78Z" fill="#8a8498" stroke="${INK}" stroke-width="4"/>
  <path d="M28 70 C24 36 38 26 50 26 C62 26 76 36 72 70 C62 80 38 80 28 70Z" fill="#33303f"/>
  <path d="M40 44 C40 34 60 34 60 44 C60 52 50 50 50 60" fill="none" stroke="#e8e0f4" stroke-width="5"/>
  <path d="M48 66 L52 66 L52 71 L48 71Z" fill="#e8e0f4"/>`)

/* ---------- 상점 · 장식 · 달걀 ---------- */

const shop = svg(`
  <path d="M14 44 L86 44 L86 94 L14 94Z" fill="#f6dca8" stroke="${INK}" stroke-width="4"/>
  <path d="M8 64 L92 64 L92 78 L8 78Z" fill="#c07a42" stroke="${INK}" stroke-width="4"/>
  <circle cx="30" cy="58" r="8" fill="#ff6a5a" stroke="${INK}" stroke-width="3"/>
  <circle cx="50" cy="58" r="8" fill="#ffa64a" stroke="${INK}" stroke-width="3"/>
  <circle cx="70" cy="58" r="8" fill="#8cc95e" stroke="${INK}" stroke-width="3"/>
  <path d="M14 10 L86 10 L98 38 C90 48 82 46 74 38 C66 48 58 46 50 38 C42 48 34 46 26 38 C18 48 10 46 2 38Z" fill="#fff6e6" stroke="${INK}" stroke-width="4"/>
  <path d="M30 12 L43 12 L40 38 L26 38Z M57 12 L70 12 L74 38 L60 38Z" fill="#e8505a"/>`)
/** 작은 꽃: 이 크기에선 외곽선이 꽃을 덮으므로 선 없이 그린다. */
const petal5 = (x: number, y: number) => `<path d="M${x - 10} ${y - 3} H${x + 10} V${y + 5} H${x - 10}Z M${x - 4} ${y - 9} H${x + 4} V${y + 11} H${x - 4}Z" fill="#ffe4ee"/><path d="M${x - 3} ${y - 2} H${x + 3} V${y + 4} H${x - 3}Z" fill="#ffc93a"/>`
/** 과일 질감: 왼쪽 위 광택, 오른쪽 아래 그늘, 잎맥. 색은 바탕색과 섞여 단계 하나씩 늘어난다. */
const gloss = (x: number, y: number, rx: number, ry: number, o = 0.6) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#ffffff" opacity="${o}" transform="rotate(-35 ${x} ${y})"/>`
const shade = (d: string, o = 0.2) => `<path d="${d}" fill="${EYE}" opacity="${o}"/>`
const vein = (d: string) => `<path d="${d}" fill="none" stroke="#4f8f3a" stroke-width="2.4"/>`
const dots = (pts: [number, number][], fill: string, r = 2.4, o = 1) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${o}"/>`).join('')
const cherryArt = (a: string, b: string, o: { back?: string; on?: string; front?: string } = {}) => svg(`
  ${o.back ?? ''}
  <path d="M30 56 C34 36 46 22 62 12 M70 60 C70 40 68 24 62 12" fill="none" stroke="${INK}" stroke-width="9"/>
  <path d="M30 56 C34 36 46 22 62 12 M70 60 C70 40 68 24 62 12" fill="none" stroke="#6cab48" stroke-width="3.5"/>
  <path d="M60 16 C40 2 24 6 18 16 C30 28 48 28 60 16Z" fill="#8cc95e" stroke="${INK}" stroke-width="4"/>
  ${vein('M56 16 C44 14 32 14 24 16')}
  <circle cx="72" cy="72" r="20" fill="${b}" stroke="${INK}" stroke-width="4"/>
  ${shade('M86 66 C88 80 80 90 68 90 C78 86 84 78 84 64Z', 0.25)}
  ${gloss(64, 64, 4.5, 2.8, 0.55)}
  <circle cx="32" cy="68" r="25" fill="${a}" stroke="${INK}" stroke-width="4"/>
  ${shade('M54 70 C52 86 40 94 26 92 C40 88 50 80 52 64Z', 0.22)}
  ${shade('M26 46 C30 49 34 49 38 46', 0.3)}
  ${gloss(19, 58, 7, 4, 0.65)}
  ${dots([[14, 66]], '#ffffff', 2, 0.55)}
  ${o.on ?? ''}
  ${faceS(32, 70, 0.6)}
  ${o.front ?? ''}`)
const cherry = cherryArt('#f04058', '#d82c48')
const cherryRipe = cherryArt('#d01838', '#a81030', { front: sparkle(88, 34, 5.5, '#ffd6de') })
const cherryTop = cherryArt('#ff6fb0', '#ee4a98', {
  back: aura('#ffd6ea'),
  on: '<path d="M14 60 L26 50 L38 50 L50 60 M26 50 L22 86 M38 50 L44 86" fill="none" stroke="#ffd0e8" stroke-width="2.4"/>',
  front: sparkle(88, 32, 6, '#ffffff') + sparkle(8, 34, 5, '#ffffff'),
})
const cherrySakura = cherryArt('#ffb8d0', '#ff9cc0', { front: petal5(72, 12) + petal5(12, 36) + sparkle(92, 40, 5, '#ffe4ee') })
const cherryTwinstar = cherryArt('#ffd84a', '#6ab4ff', {
  back: aura('#e0ecff'),
  on: `<path d="M${starPath(72, 70, 13)}Z" fill="#e4f4ff"/>`,
  front: sparkle(10, 30, 6, '#ffe36e') + sparkle(90, 34, 6, '#9fd0ff') + sparkle(52, 92, 5, '#ffffff'),
})

const PEACH = 'M50 24 C70 12 94 32 92 58 C90 82 68 94 50 94 C32 94 10 82 8 58 C6 32 30 12 50 24Z'
const peachArt = (fill: string, seam: string, o: { back?: string; on?: string; front?: string } = {}) => svg(`
  ${o.back ?? ''}
  <path d="M50 24 C46 8 26 4 16 12 C20 26 36 32 50 24Z" fill="#8cc95e" stroke="${INK}" stroke-width="4"/>
  ${vein('M46 22 C40 14 30 11 21 12')}
  <path d="${PEACH}" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="72" cy="62" rx="16" ry="18" fill="${seam}" opacity="0.45"/>
  ${shade('M90 62 C88 82 70 92 52 92 C70 86 84 76 88 56Z', 0.18)}
  ${gloss(26, 40, 8, 4.5, 0.6)}
  ${dots([[20, 56], [36, 30], [80, 40]], '#ffffff', 2, 0.45)}
  ${o.on ?? ''}
  <path d="M52 26 C62 36 64 48 58 56" fill="none" stroke="${seam}" stroke-width="5"/>
  ${face(48, 64)}
  ${o.front ?? ''}`)
const peach = peachArt('url(#wp)', '#ff7a94', { back: '<defs><radialGradient id="wp" cx="0.68" cy="0.22" r="0.85"><stop offset="0" stop-color="#ff94ac"/><stop offset="0.4" stop-color="#ffc6c4"/><stop offset="0.75" stop-color="#ffe6c4"/><stop offset="1" stop-color="#fff2cc"/></radialGradient></defs>' })
const peachRipe = peachArt('#ff8468', '#d04c3c', { front: sparkle(90, 22, 5.5, '#ffe0d0') })
const peachTop = peachArt('#ffc848', '#e0922a', {
  back: aura('#fff1b0'),
  on: '<path d="M70 74 C70 88 76 88 76 78 L82 70Z" fill="#fff0a8"/>',
  front: sparkle(90, 24, 6, '#fff8c8') + sparkle(8, 34, 5, '#fff8c8'),
})
const peachCloud = peachArt('#ffd0e8', '#f090bc', {
  front: `<path d="M2 88 C2 76 14 74 18 80 C22 70 38 72 38 82 C48 80 48 96 38 96 L12 96 C4 96 2 92 2 88Z M62 90 C62 80 72 78 76 84 C80 76 96 78 96 88 C98 96 92 97 88 97 L68 97 C62 97 62 93 62 90Z" fill="#ffffff" stroke="${INK}" stroke-width="4"/>${sparkle(90, 22, 5, '#fff0fa')}`,
})
const peachFairy = peachArt('#fff0f4', '#ffb0c8', {
  back: aura('#ffe4f4') + '<path d="M2 52 C10 30 24 40 14 60 C6 78 14 90 24 86 M98 52 C90 30 76 40 86 60 C94 78 86 90 76 86" fill="none" stroke="#8ad0f0" stroke-width="6"/>',
  front: '<ellipse cx="58" cy="9" rx="18" ry="5" fill="none" stroke="#ffd84a" stroke-width="4.5"/>' + sparkle(92, 26, 6, '#ffffff'),
})

const APPLE = 'M50 32 C66 20 92 28 92 56 C92 80 70 96 58 94 C54 92 46 92 42 94 C30 96 8 80 8 56 C8 28 34 20 50 32Z'
const appleArt = (fill: string, o: { back?: string; on?: string; front?: string; leaf?: string } = {}) => svg(`
  ${o.back ?? ''}
  <path d="M50 30 C50 18 54 10 60 4" fill="none" stroke="${INK}" stroke-width="10"/><path d="M50 30 C50 18 54 10 60 4" fill="none" stroke="#9a6a43" stroke-width="4"/>
  <path d="M54 20 C62 6 78 6 84 12 C80 24 66 28 54 20Z" fill="${o.leaf ?? '#8cc95e'}" stroke="${INK}" stroke-width="4"/>
  ${vein('M58 18 C66 14 74 12 80 12')}
  <path d="${APPLE}" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  ${o.on ?? ''}
  ${shade('M38 34 C44 39 56 39 62 34 C56 36 44 36 38 34Z', 0.35)}
  ${shade('M90 58 C90 80 70 94 58 92 C74 84 86 72 88 50Z', 0.2)}
  ${gloss(26, 44, 8, 4.5, 0.65)}
  ${dots([[72, 46], [78, 64], [24, 70], [64, 80], [36, 84]], '#fff4d8', 2.3, 0.8)}
  ${face(50, 62)}
  ${o.front ?? ''}`)
const apple = appleArt('#ee4640')
const appleRipe = appleArt('#cc2028', { front: sparkle(10, 22, 5.5, '#ffe0d8') })
const appleTop = appleArt('#ffcb38', { back: aura('#fff1b0'), front: sparkle(10, 22, 6, '#fff8c8') + sparkle(92, 34, 5, '#fff8c8') })
const appleRainbow = appleArt('#ff8a8a', {
  on: `<defs><clipPath id="ar"><path d="${APPLE}"/></clipPath></defs><g clip-path="url(#ar)">${['#ffbe6a', '#ffe36e', '#9fe08a', '#8ac8ff', '#c3a2ff'].map((c, i) => `<rect x="0" y="${38 + i * 11}" width="100" height="${i === 4 ? 24 : 11}" fill="${c}"/>`).join('')}</g><path d="${APPLE}" fill="none" stroke="${INK}" stroke-width="4"/>`,
  front: sparkle(10, 22, 5.5, '#ffffff') + sparkle(92, 30, 5, '#ffffff'),
})
const appleEternal = appleArt('#3fc0b0', {
  leaf: '#ffd84a', back: aura('#d4fff4'),
  on: '<path d="M24 78 C36 92 64 92 76 78" fill="none" stroke="#ffe36e" stroke-width="4.5"/>',
  front: sparkle(10, 24, 6, '#ffe36e') + sparkle(92, 32, 6, '#ffffff') + sparkle(90, 90, 4.5, '#fff8c8'),
})

const mandarinArt = (fill: string, pore: string, o: { back?: string; on?: string; front?: string } = {}) => svg(`
  ${o.back ?? ''}
  <path d="M50 38 C78 36 97 48 97 67 C97 86 77 94 50 94 C23 94 3 86 3 67 C3 48 22 36 50 38Z" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  ${shade('M95 67 C95 84 75 93 50 92 C72 88 90 80 93 61Z', 0.2)}
  ${dots([[18, 60], [30, 52], [78, 54], [88, 66], [70, 84], [30, 84], [12, 74], [50, 89], [64, 46], [40, 46], [84, 78], [20, 82], [10, 64], [24, 70], [22, 46], [76, 46], [90, 74], [82, 60], [72, 64], [26, 60], [62, 88], [38, 88], [16, 84], [60, 80], [40, 80], [94, 66], [6, 68], [56, 42]], pore, 2.4, 1)}
  ${gloss(22, 54, 8, 4, 0.6)}
  <path d="M50 30 L50 42" fill="none" stroke="${INK}" stroke-width="7"/><path d="M50 30 L50 42" fill="none" stroke="#7a5030" stroke-width="3"/>
  <path d="M50 44 L40 36 L44 44 L36 46 L50 46 L64 46 L56 44 L60 36Z" fill="#4e9a3a" stroke="${INK}" stroke-width="3"/>
  <path d="M52 32 C58 20 70 18 76 22 C72 32 60 36 52 32Z" fill="#6cb84a" stroke="${INK}" stroke-width="3.5"/>
  ${o.on ?? ''}
  ${face(50, 68)}
  ${o.front ?? ''}`)
const mandarin = mandarinArt('#ff9218', '#d0600c')
const mandarinRipe = mandarinArt('#ff7c10', '#c4540c', { front: sparkle(92, 24, 5.5, '#ffe7a0') })
const mandarinTop = mandarinArt('#ff6a5a', '#d04040', {
  back: aura('#ffe0d0'), on: '<path d="M10 76 C30 84 70 84 90 76 C84 90 68 94 50 94 C32 94 16 90 10 76Z" fill="#ffc04a"/>',
  front: sparkle(92, 26, 6, '#ffffff') + sparkle(6, 32, 5, '#fff0c0'),
})
const mandarinSnow = mandarinArt('#cfeaf6', '#8cc4dc', { on: snowflake(24, 48, 6) + snowflake(78, 78, 5), front: sparkle(92, 24, 5.5, '#ffffff') + sparkle(6, 30, 4.5, '#ffffff') })
const mandarinSun = mandarinArt('#ffcf3a', '#f09a1c', { back: aura('#fff0c8', 47, 58) + `<path d="${sunRays}" fill="none" stroke="#ff9a2a" stroke-width="6"/>`, front: sparkle(92, 18, 6, '#fff8c8') })
/* ---------- 과수원 새 과일: 살구 · 자두 · 배 · 감 · 레몬 ---------- */
type FruitOpts = { back?: string; on?: string; front?: string }
const APRICOT = 'M50 34 C70 32 84 46 84 65 C84 84 68 94 50 94 C32 94 16 84 16 65 C16 46 30 32 50 34Z'
const apricotArt = (fill: string, blush: string, o: FruitOpts = {}) => svg(`
  ${o.back ?? ''}
  <path d="M50 36 C50 28 52 22 56 18" fill="none" stroke="${INK}" stroke-width="7"/><path d="M50 36 C50 28 52 22 56 18" fill="none" stroke="#9a6a43" stroke-width="3"/>
  <path d="${APRICOT}" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="68" cy="58" rx="13" ry="14" fill="${blush}" opacity="0.6"/>
  ${shade('M82 65 C82 82 68 92 52 92 C68 86 80 76 80 59Z', 0.2)}
  ${gloss(30, 50, 6, 3.5, 0.6)}
  ${o.on ?? ''}
  <path d="M50 36 C42 44 40 52 42 58" fill="none" stroke="${blush}" stroke-width="5"/>
  ${face(52, 70)}
  ${o.front ?? ''}`)
const apricot = apricotArt('#ffd04a', '#ff6a3a')
const apricotRipe = apricotArt('#ff9a2a', '#e0561c', { front: sparkle(90, 24, 5.5, '#ffe7b0') })
const apricotTop = apricotArt('#ffd860', '#ff9a4a', { back: aura('#fff1b0'), front: sparkle(90, 24, 6, '#fff8c8') + sparkle(8, 34, 5, '#fff8c8') })
const apricotHoney = apricotArt('#ffc23a', '#e08a10', {
  on: '<path d="M22 84 C22 92 30 92 30 84 C30 80 26 76 26 76 C26 76 22 80 22 84Z M70 88 C70 94 76 94 76 88 C76 85 73 82 73 82 C73 82 70 85 70 88Z" fill="#ffe36e" stroke="#c07a10" stroke-width="2"/>',
  front: sparkle(90, 22, 6, '#fff0a0') + sparkle(8, 40, 5, '#fff0a0'),
})
const apricotMoon = apricotArt('#fff4c8', '#ffd07a', {
  back: aura('#e8ecff'),
  front: `<path d="M86 10 C76 12 72 24 78 32 C70 30 66 20 72 12 C76 8 82 8 86 10Z" fill="#ffe36e" stroke="${INK}" stroke-width="3"/>` + sparkle(10, 30, 6, '#ffffff') + sparkle(90, 90, 4.5, '#fff8c8'),
})

const PLUM = 'M50 20 C70 20 84 38 84 60 C84 84 68 96 50 96 C32 96 16 84 16 60 C16 38 30 20 50 20Z'
const plumArt = (fill: string, bloom: string, o: FruitOpts = {}) => svg(`
  ${o.back ?? ''}
  <path d="M50 24 C50 14 52 8 56 4" fill="none" stroke="${INK}" stroke-width="9"/><path d="M50 24 C50 14 52 8 56 4" fill="none" stroke="#9a6a43" stroke-width="3.5"/>
  <path d="M52 14 C40 2 24 6 20 14 C30 24 44 24 52 14Z" fill="#8cc95e" stroke="${INK}" stroke-width="4"/>
  ${vein('M48 14 C38 12 30 12 24 14')}
  <path d="${PLUM}" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  ${shade('M82 60 C82 82 68 94 52 94 C68 86 80 76 80 54Z', 0.25)}
  <path d="M52 24 C44 42 44 70 52 92" fill="none" stroke="${bloom}" stroke-width="3.5" opacity="0.8"/>
  <ellipse cx="32" cy="50" rx="8" ry="12" fill="${bloom}" opacity="0.55"/>
  ${gloss(30, 40, 5, 3, 0.6)}
  ${dots([[70, 44], [76, 66], [30, 76]], bloom, 2.2, 0.7)}
  ${o.on ?? ''}
  ${face(50, 64)}
  ${o.front ?? ''}`)
const plum = plumArt('#7a3aa8', '#cdb6f0')
const plumRipe = plumArt('#8a2a6a', '#c878b0', { front: sparkle(90, 26, 5.5, '#ffd8f0') })
const plumTop = plumArt('#ff5a7a', '#ffc0d0', { back: aura('#ffe0ea'), front: sparkle(90, 26, 6, '#ffffff') + sparkle(8, 36, 5, '#ffffff') })
const plumDew = plumArt('#9a7ae0', '#d8c8ff', {
  on: '<path d="M30 52 C30 58 36 58 36 52 C36 48 33 44 33 44 C33 44 30 48 30 52Z M66 74 C66 80 72 80 72 74 C72 70 69 66 69 66 C69 66 66 70 66 74Z" fill="#e4f6ff" stroke="#7aa8d8" stroke-width="2"/>',
  front: sparkle(90, 26, 5.5, '#e4f6ff') + sparkle(10, 34, 4.5, '#ffffff'),
})
const plumStarnight = plumArt('#3a3a8a', '#8a8ae0', {
  back: aura('#dcdcff'),
  on: `<path d="M${starPath(66, 70, 9)}Z" fill="#ffe36e"/>` + dots([[30, 56], [40, 80], [72, 46]], '#ffffff', 2, 0.9),
  front: sparkle(90, 24, 6, '#ffe36e') + sparkle(8, 34, 5, '#c8c8ff'),
})

const PEAR = 'M50 18 C62 18 66 32 66 42 C80 50 90 64 88 76 C86 90 70 96 50 96 C30 96 14 90 12 76 C10 64 20 50 34 42 C34 32 38 18 50 18Z'
const pearArt = (fill: string, speck: string, o: FruitOpts = {}) => svg(`
  ${o.back ?? ''}
  <path d="M50 20 C50 12 54 6 58 2" fill="none" stroke="${INK}" stroke-width="9"/><path d="M50 20 C50 12 54 6 58 2" fill="none" stroke="#9a6a43" stroke-width="3.5"/>
  <path d="M54 12 C64 0 80 2 84 8 C78 18 64 20 54 12Z" fill="#8cc95e" stroke="${INK}" stroke-width="4"/>
  ${vein('M58 11 C66 8 74 7 80 8')}
  <path d="${PEAR}" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  ${shade('M86 76 C86 90 70 94 52 94 C70 88 82 82 84 68Z', 0.2)}
  ${gloss(30, 60, 7, 4, 0.55)}
  ${dots([[40, 34], [58, 40], [24, 70], [74, 66], [62, 86], [36, 88], [80, 80]], speck, 2.1, 0.8)}
  ${o.on ?? ''}
  ${face(50, 72)}
  ${o.front ?? ''}`)
const pear = pearArt('#cfdc5a', '#8e9a30')
const pearRipe = pearArt('#d8b040', '#a07a20', { front: sparkle(90, 32, 5.5, '#fff0b0') })
const pearTop = pearArt('#ffe880', '#e0b840', { back: aura('#fff6c0'), front: sparkle(90, 32, 6, '#fff8c8') + sparkle(10, 40, 5, '#fff8c8') })
const pearFullmoon = pearArt('#f4f0dc', '#c8c0a0', {
  back: aura('#e8ecff') + '<circle cx="50" cy="56" r="44" fill="none" stroke="#fff6c0" stroke-width="5"/>',
  front: sparkle(10, 30, 6, '#ffffff') + sparkle(90, 34, 5, '#fff8c8'),
})
const pearGolden = pearArt('#ffcf3a', '#e8961e', {
  back: aura('#fff0b0', 47, 58) + `<path d="${sunRays}" fill="none" stroke="#ffb63a" stroke-width="5"/>`,
  on: '<path d="M36 46 L64 46" fill="none" stroke="#fff6c0" stroke-width="3"/>',
  front: sparkle(90, 28, 6, '#fff8c8') + sparkle(8, 40, 5, '#ffffff'),
})

const PERSIMMON = 'M50 34 C76 32 94 44 94 64 C94 85 76 95 50 95 C24 95 6 85 6 64 C6 44 24 32 50 34Z'
const persimmonArt = (fill: string, rib: string, o: FruitOpts = {}) => svg(`
  ${o.back ?? ''}
  <path d="${PERSIMMON}" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  <path d="M28 42 C20 58 22 78 30 91 M72 42 C80 58 78 78 70 91 M50 44 C49 50 49 54 50 57 M50 85 C50 88 50 90 50 93" fill="none" stroke="${rib}" stroke-width="3.5" opacity="0.75"/>
  ${shade('M92 64 C92 84 76 93 54 93 C74 87 88 78 90 58Z', 0.22)}
  <ellipse cx="20" cy="56" rx="6" ry="9" fill="#ffffff" opacity="0.55"/>
  <ellipse cx="38" cy="48" rx="5" ry="3" fill="#ffffff" opacity="0.45"/>
  ${dots([[17, 50], [80, 52]], '#ffffff', 2.4, 0.95)}
  ${o.on ?? ''}
  <path d="M50 40 C40 28 26 24 16 28 C22 36 32 40 42 40 C30 44 22 50 24 54 C34 52 44 46 50 42 C56 46 66 52 76 54 C78 50 70 44 58 40 C68 40 78 36 84 28 C74 24 60 28 50 40Z" fill="#3f7a2e" stroke="${INK}" stroke-width="3.5"/>
  <path d="M50 38 L50 22" fill="none" stroke="${INK}" stroke-width="7"/><path d="M50 38 L50 22" fill="none" stroke="#7a5030" stroke-width="3"/>
  ${face(50, 70)}
  ${o.front ?? ''}`)
const persimmon = persimmonArt('#ec5a2c', '#b4381c')
const persimmonRipe = persimmonArt('#dc4424', '#a42c14', { front: sparkle(90, 30, 5.5, '#ffe0b0') })
const persimmonTop = persimmonArt('#ffb030', '#e07a1a', { back: aura('#fff0b8'), front: sparkle(90, 30, 6, '#fff8c8') + sparkle(8, 40, 5, '#fff8c8') })
const persimmonHongsi = persimmonArt('#ff4a2a', '#c02a1a', {
  on: '<ellipse cx="62" cy="76" rx="12" ry="9" fill="#ff8a6a" opacity="0.7"/>',
  front: sparkle(90, 28, 6, '#ffd0c0') + sparkle(8, 40, 5, '#ffffff'),
})
const persimmonThousand = persimmonArt('#ffa020', '#d06a10', {
  back: aura('#ffe8c0', 47, 60),
  on: '<path d="M16 80 C34 90 66 90 84 80" fill="none" stroke="#ffe36e" stroke-width="4"/>',
  front: '<path d="M80 12 L88 4 M86 14 L96 10 M78 6 L80 0" stroke="#ffe36e" stroke-width="3"/>' + sparkle(10, 30, 6, '#ffe36e') + sparkle(92, 88, 4.5, '#ffffff'),
})

const LEMON = 'M50 14 C54 14 56 18 57 21 C73 26 82 42 82 58 C82 74 72 87 57 92 C56 95 54 98 50 98 C46 98 44 95 43 92 C28 87 18 74 18 58 C18 42 27 26 43 21 C44 18 46 14 50 14Z'
const lemonArt = (fill: string, pore: string, o: FruitOpts = {}) => svg(`
  ${o.back ?? ''}
  <path d="M50 16 C50 10 52 6 55 3" fill="none" stroke="${INK}" stroke-width="7"/><path d="M50 16 C50 10 52 6 55 3" fill="none" stroke="#9a6a43" stroke-width="3"/>
  <path d="M53 9 C60 -1 76 -1 84 5 C78 15 64 17 53 9Z" fill="#6cb84a" stroke="${INK}" stroke-width="4"/>
  ${vein('M57 8 C65 5 73 4 80 5')}
  <path d="${LEMON}" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  ${shade('M80 58 C80 75 70 87 55 90 C68 82 77 72 78 52Z', 0.2)}
  ${dots([[30, 46], [70, 42], [72, 74], [30, 76], [50, 32], [78, 58], [22, 60], [50, 86]], pore, 2.1)}
  ${gloss(34, 38, 5, 6, 0.6)}
  ${o.on ?? ''}
  ${face(50, 60)}
  ${o.front ?? ''}`)
const lemon = lemonArt('#fff03a', '#d8c01c')
const lemonRipe = lemonArt('#ffd010', '#c09a0c', { front: sparkle(90, 30, 5.5, '#fff8c0') })
const lemonTop = lemonArt('#c8f04a', '#90c020', { back: aura('#f0ffc0'), front: sparkle(90, 30, 6, '#ffffff') + sparkle(8, 38, 5, '#ffffff') })
const lemonSugar = lemonArt('#fff4a0', '#e0d070', {
  on: dots([[30, 46], [44, 38], [62, 40], [74, 50], [40, 84], [60, 84]], '#ffffff', 2.6, 1),
  front: sparkle(90, 30, 5.5, '#ffffff') + sparkle(8, 38, 4.5, '#ffffff'),
})
const lemonThunder = lemonArt('#ffe84a', '#e0b010', {
  back: aura('#fff6b0'),
  on: '<path d="M54 40 L40 62 L52 62 L44 84 L64 56 L52 56 L60 40Z" fill="#ffffff" stroke="#e0a010" stroke-width="2.5"/>',
  front: '<path d="M12 22 L20 34 L14 34 L22 48" fill="none" stroke="#7fa8e0" stroke-width="3"/><path d="M88 22 L80 34 L86 34 L78 48" fill="none" stroke="#7fa8e0" stroke-width="3"/>',
})
/** 과수원 버튼: 사과가 달린 나무. */
const orchardTree = svg(`
  <path d="M42 60 L58 60 L60 94 L40 94Z" fill="#b4744e" stroke="${INK}" stroke-width="4"/>
  <path d="M50 4 C66 2 76 10 78 20 C92 22 98 34 92 46 C92 60 78 68 66 64 C56 70 44 70 34 64 C22 68 8 60 8 46 C2 34 8 22 22 20 C24 10 34 2 50 4Z" fill="#7cc04c" stroke="${INK}" stroke-width="4"/>
  <circle cx="30" cy="36" r="8" fill="#ee4640" stroke="${INK}" stroke-width="3"/><circle cx="56" cy="24" r="8" fill="#ee4640" stroke="${INK}" stroke-width="3"/><circle cx="70" cy="48" r="8" fill="#ee4640" stroke="${INK}" stroke-width="3"/><circle cx="44" cy="54" r="8" fill="#ee4640" stroke="${INK}" stroke-width="3"/>`)
const egg = svg(`<path d="M50 8 C72 8 86 44 86 62 C86 82 70 94 50 94 C30 94 14 82 14 62 C14 44 28 8 50 8Z" fill="#fff2dc" stroke="${INK}" stroke-width="5"/>
  <ellipse cx="66" cy="66" rx="5" ry="4" fill="#e8c49a"/><ellipse cx="40" cy="78" rx="4" ry="3" fill="#e8c49a"/><ellipse cx="56" cy="40" rx="4" ry="3" fill="#e8c49a"/>`)
const post = (x: number) => `<path d="M${x - 8} 98 L${x - 8} 34 L${x} 24 L${x + 8} 34 L${x + 8} 98Z" fill="#e0a868" stroke="${INK}" stroke-width="4"/>`
const fence = svg(`
  <path d="M0 46 L100 46 L100 58 L0 58Z M0 72 L100 72 L100 84 L0 84Z" fill="#c98a4c" stroke="${INK}" stroke-width="4"/>
  ${post(18)}${post(50)}${post(82)}`)
const bloom = (x: number, y: number, c: string) => `<circle cx="${x}" cy="${y}" r="11" fill="${c}" stroke="${INK}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="4" fill="#fff2a0"/>`
const flowerbed = svg(`
  <path d="M8 70 C4 44 30 40 50 44 C70 40 96 44 92 70Z" fill="#5fae47" stroke="${INK}" stroke-width="4"/>
  ${bloom(22, 48, '#ff7a96')}${bloom(50, 36, '#ffd04a')}${bloom(78, 48, '#b88af0')}${bloom(36, 64, '#ffffff')}${bloom(66, 64, '#ff9a5a')}
  <path d="M2 72 L98 72 L92 96 L8 96Z" fill="#c07a42" stroke="${INK}" stroke-width="4"/>`)
const scarecrow = svg(`
  <path d="M46 98 L46 50 L54 50 L54 98Z" fill="#b47a44" stroke="${INK}" stroke-width="4"/>
  <path d="M4 54 L96 54 L96 62 L4 62Z" fill="#b47a44" stroke="${INK}" stroke-width="4"/>
  <path d="M18 48 L82 48 L82 66 L66 66 L70 88 L30 88 L34 66 L18 66Z" fill="#4f8ad0" stroke="${INK}" stroke-width="4"/>
  <path d="M42 66 L58 66 L58 80 L42 80Z" fill="#ffd84a"/>
  <path d="M30 30 C30 20 70 20 70 30 C70 46 62 50 50 50 C38 50 30 46 30 30Z" fill="#f6e0a8" stroke="${INK}" stroke-width="4"/>
  <path d="M34 20 C36 2 64 2 66 20Z" fill="#e0a038" stroke="${INK}" stroke-width="4"/>
  <path d="M18 24 C18 16 82 16 82 24 C82 30 18 30 18 24Z" fill="#f0b84a" stroke="${INK}" stroke-width="4"/>
  ${faceS(50, 38, 0.6)}`)
const lamp = svg(`
  <path d="M44 92 L44 44 L56 44 L56 92Z" fill="#5a6078" stroke="${INK}" stroke-width="4"/>
  <path d="M30 88 L70 88 L74 98 L26 98Z" fill="#6c7490" stroke="${INK}" stroke-width="4"/>
  <path d="M30 18 L70 18 L64 46 L36 46Z" fill="#ffe68a" stroke="${INK}" stroke-width="4"/>
  <path d="M44 24 L56 24 L54 40 L46 40Z" fill="#fffbe0"/>
  <path d="M24 18 L50 2 L76 18Z" fill="#5a6078" stroke="${INK}" stroke-width="4"/>
  <!--aura #fff3b0 46 30-->`)
const fountain = svg(`
  <path d="M44 34 L56 34 L58 70 L42 70Z" fill="#b8c0d0" stroke="${INK}" stroke-width="4"/>
  <path d="M26 40 C26 32 74 32 74 40 C70 50 30 50 26 40Z" fill="#d4dae6" stroke="${INK}" stroke-width="4"/>
  <path d="M50 32 C50 16 40 8 30 14 M50 32 C50 16 60 8 70 14 M50 32 L50 6" fill="none" stroke="#7cc8f8" stroke-width="6"/>
  <path d="M30 46 L28 68 M70 46 L72 68" fill="none" stroke="#7cc8f8" stroke-width="5"/>
  <path d="M6 72 C6 62 94 62 94 72 L88 94 C80 98 20 98 12 94Z" fill="#c4ccda" stroke="${INK}" stroke-width="4"/>
  <path d="M14 72 C20 66 80 66 86 72 C80 78 20 78 14 72Z" fill="#5ab4f0"/>`)


/* ---------- 어장 물고기 ---------- */

type Deco = { back?: string; on?: string; front?: string; kind?: FishKind; spot?: string }
type FishKind = 'carp' | 'trout' | 'salmon' | 'smelt' | 'napoleon' | 'goldfish' | 'catfish' | 'shark'
const fishDots = (pts: [number, number, number][], c: string) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')
/** 옆모습 물고기 (왼쪽을 본다): 뾰족한 주둥이 · 점 눈 · 흰 배 · 등지느러미 · 갈라진 꼬리 · 무늬. 종마다 몸매가 다르다. */
const FISH_SHAPE: Record<FishKind, { k: number; body: string; belly: string; fins: string; tail: string; extra: (fin: string, belly: string) => string; spots: [number, number, number][]; eye: [number, number]; mouth: string }> = {
  // 붕어: 등이 높고 통통, 가시 돋은 등지느러미, 점박이.
  carp: {
    k: 1.1,
    tail: 'M74 48 C84 40 92 32 99 27 C98 40 96 48 95 54 C96 60 98 68 99 81 C92 76 84 68 74 60Z',
    fins: 'M28 34 C30 16 50 12 64 32Z M40 74 C44 85 52 87 56 76Z',
    body: 'M5 56 C7 40 25 30 48 30 C68 30 80 42 84 54 C80 66 68 77 48 77 C26 77 7 71 5 56Z',
    belly: 'M9 62 C22 75 46 78 66 71 C74 68 80 63 82 58 C70 67 38 71 9 62Z',
    extra: (fin) => `<path d="M29 40 C25 48 25 60 29 68" fill="none" stroke="${fin}" stroke-width="3.5"/>`,
    spots: [[43, 42, 3.6], [54, 39, 3.6], [64, 46, 3.6], [50, 52, 3.6], [38, 55, 3.4], [61, 57, 3.6], [72, 54, 3.2]],
    eye: [17, 49],
    mouth: 'M5 58 L13 59',
  },
  // 송어: 길쭉, 둥근 등지느러미와 작은 기름지느러미, 잔점.
  trout: {
    k: 1.25,
    tail: 'M76 48 C86 41 92 36 99 32 C98 43 96 49 95 53 C96 57 98 63 99 74 C92 69 86 65 76 58Z',
    fins: 'M38 38 C40 22 56 21 62 38Z M70 41 C72 33 79 34 79 43Z M46 66 C50 77 58 77 60 66Z',
    body: 'M3 54 C7 42 27 36 50 36 C68 36 80 44 86 52 C80 61 68 69 48 69 C27 69 7 65 3 54Z',
    belly: 'M7 60 C22 69 50 71 72 65 C78 63 82 59 84 56 C70 63 40 65 7 60Z',
    extra: () => '',
    spots: [[34, 44, 2.8], [44, 42, 2.8], [54, 44, 2.8], [64, 44, 2.8], [72, 48, 2.6], [40, 52, 2.8], [50, 51, 2.8], [60, 52, 2.8], [30, 53, 2.6]],
    eye: [15, 49],
    mouth: 'M3 56 L11 57',
  },
  // 연어: 송어보다 몸이 깊고, 등 쪽에만 검은 잔점.
  salmon: {
    k: 1.15,
    tail: 'M76 48 C86 40 92 34 99 30 C98 42 96 49 95 53 C96 57 98 64 99 76 C92 71 86 66 76 58Z',
    fins: 'M36 34 C38 18 56 17 62 34Z M70 39 C72 31 79 32 79 41Z M46 69 C50 80 58 80 60 69Z',
    body: 'M3 53 C7 39 27 32 50 32 C70 32 82 42 86 52 C82 63 70 72 48 72 C27 72 6 67 3 53Z',
    belly: 'M7 60 C22 72 50 74 72 67 C78 65 82 60 84 56 C70 65 40 68 7 60Z',
    extra: (fin) => `<path d="M26 39 C22 47 22 59 26 66" fill="none" stroke="${fin}" stroke-width="3.5"/>`,
    spots: [[38, 40, 2.8], [48, 38, 2.8], [58, 40, 2.8], [68, 43, 2.8], [44, 46, 2.6], [62, 48, 2.6]],
    eye: [15, 47],
    mouth: 'M3 55 L12 56',
  },
  // 빙어: 가늘고 길다, 은빛 옆줄.
  smelt: {
    k: 1.45,
    tail: 'M76 50 C86 43 92 40 99 37 C98 46 96 51 95 54 C96 57 97 62 99 71 C92 68 86 64 76 58Z',
    fins: 'M42 44 C44 33 56 32 58 44Z M48 62 C51 71 57 71 59 62Z',
    body: 'M3 54 C11 45 30 41 50 41 C68 41 80 47 86 53 C80 59 68 65 48 65 C30 65 11 63 3 54Z',
    belly: 'M7 58 C22 64 50 66 72 61 C78 60 82 57 84 55 C70 60 40 62 7 58Z',
    extra: (_fin, belly) => `<path d="M16 53 C36 51 60 51 80 53" fill="none" stroke="${belly}" stroke-width="3.5"/>`,
    spots: [],
    eye: [14, 51],
    mouth: 'M3 55 L10 56',
  },
  // 비늘 물고기: 나폴레옹피시처럼 이마가 불룩, 두툼한 입술, 둥근 꼬리, 알록달록 점.
  napoleon: {
    k: 1,
    tail: 'M78 54 C88 34 99 38 99 56 C99 74 88 78 78 62Z',
    fins: 'M42 25 C58 16 76 26 82 42 L70 34Z M44 77 L50 88 L58 78Z',
    body: 'M7 60 C5 44 13 29 30 24 C42 20 54 22 64 28 C76 36 84 48 84 58 C84 71 70 81 48 81 C26 81 9 74 7 60Z',
    belly: 'M11 67 C24 79 50 82 70 74 C76 71 80 67 82 63 C70 72 40 76 11 67Z',
    extra: (fin) => `<ellipse cx="9" cy="62" rx="5" ry="4.5" fill="${fin}"/><ellipse cx="44" cy="60" rx="8" ry="5.5" fill="${fin}"/>`,
    spots: [[30, 34, 3.8], [42, 32, 3.8], [54, 34, 3.8], [36, 44, 3.6], [48, 44, 3.6], [62, 42, 3.6], [70, 52, 3.4], [58, 54, 3.4]],
    eye: [22, 48],
    mouth: 'M7 64 L13 64',
  },
  // 금붕어: 동그란 몸에 하늘하늘 큰 꼬리.
  goldfish: {
    k: 1,
    tail: 'M62 52 C76 30 96 26 99 40 C92 46 90 52 99 60 C96 76 78 76 62 60Z',
    fins: 'M30 30 C34 18 50 18 54 32Z M34 74 C36 84 44 86 48 76Z',
    body: 'M8 54 C8 38 22 30 38 30 C54 30 66 40 66 54 C66 68 54 78 38 78 C22 78 8 70 8 54Z',
    belly: 'M12 62 C22 74 44 78 58 70 C62 66 64 62 64 58 C52 68 30 70 12 62Z',
    extra: () => '',
    spots: [],
    eye: [20, 48],
    mouth: 'M8 56 L14 56',
  },
  // 메기: 넓적한 머리, 긴 몸, 수염 넷.
  catfish: {
    k: 1.05,
    tail: 'M78 50 C88 44 94 40 99 38 C98 48 97 52 96 54 C97 56 98 62 99 70 C94 68 88 64 78 58Z',
    fins: 'M40 40 C44 32 54 32 56 40Z M44 66 C48 74 58 74 60 66Z',
    body: 'M2 52 C2 40 16 36 32 38 C52 40 72 44 86 52 C72 62 52 66 32 66 C16 68 2 64 2 52Z',
    belly: 'M6 58 C20 66 46 68 70 62 C76 60 80 58 82 56 C66 62 36 64 6 58Z',
    extra: (fin) => `<path d="M4 50 C-2 42 -4 36 2 30 M6 56 C0 64 -2 70 4 76" fill="none" stroke="${INK}" stroke-width="5"/><path d="M4 50 C-2 42 -4 36 2 30 M6 56 C0 64 -2 70 4 76" fill="none" stroke="${fin}" stroke-width="2.5"/>`,
    spots: [],
    eye: [14, 47],
    mouth: 'M2 54 L14 55',
  },
  // 상어: 뾰족한 주둥이, 높은 등지느러미, 초승달 꼬리.
  shark: {
    k: 1.1,
    tail: 'M76 50 C86 36 92 24 99 14 C98 34 94 46 92 52 C94 58 96 66 98 80 C90 72 84 64 76 58Z',
    fins: 'M38 38 C42 22 52 10 58 8 C58 22 60 32 62 40Z M40 64 C42 76 34 84 30 86 C36 74 34 68 34 64Z',
    body: 'M1 54 C10 42 30 36 52 37 C70 38 82 46 88 54 C82 62 70 68 50 68 C28 68 10 64 1 54Z',
    belly: 'M5 58 C20 66 46 68 70 63 C78 61 84 58 86 56 C70 62 36 64 5 58Z',
    extra: (fin) => `<path d="M24 46 L24 56 M28 46 L28 56 M32 46 L32 56" stroke="${fin}" stroke-width="2"/>`,
    spots: [],
    eye: [14, 49],
    mouth: 'M4 57 C10 60 16 60 20 58',
  },
}
const fishArt = (body: string, belly: string, fin: string, o: Deco = {}) => {
  const f = FISH_SHAPE[o.kind ?? 'carp']
  return svg(`
  ${o.back ?? ''}
  <style>.fish *{vector-effect:non-scaling-stroke}</style>
  <g class="fish" transform="translate(0 54) scale(1 ${f.k}) translate(0 -54)">
  <path d="${f.tail}" fill="${fin}" stroke="${INK}" stroke-width="3.5"/>
  <path d="${f.fins}" fill="${fin}" stroke="${INK}" stroke-width="3.5"/>
  <path d="${f.body}" fill="${body}" stroke="${INK}" stroke-width="4"/>
  <path d="${f.belly}" fill="${belly}"/>
  ${fishDots(f.spots, o.spot ?? fin)}
  ${f.extra(fin, belly)}
  ${o.on ?? ''}
  <path d="${f.mouth}" fill="none" stroke="${INK}" stroke-width="3"/>
  </g>
  <!--eye ${f.eye[0]} ${Math.round(54 + (f.eye[1] - 54) * f.k)}-->
  ${o.front ?? ''}`)
}
/** 몸을 S 자로 꼰 바다뱀. */
const drakeArt = (body: string, belly: string, fin: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M84 88 C96 70 70 62 56 70 C40 80 22 74 30 58" fill="none" stroke="${INK}" stroke-width="22"/>
  <path d="M84 88 C96 70 70 62 56 70 C40 80 22 74 30 58" fill="none" stroke="${body}" stroke-width="14"/>
  <path d="M84 88 C96 70 70 62 56 70 C40 80 22 74 30 58" fill="none" stroke="${belly}" stroke-width="4" stroke-dasharray="6 6"/>
  <path d="M36 14 L46 4 L50 18 L60 8 L60 24Z" fill="${fin}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M14 40 C14 22 30 14 46 18 C64 22 66 46 54 56 C42 66 14 60 14 40Z" fill="${body}" stroke="${INK}" stroke-width="4"/>
  <path d="M14 44 C20 52 34 56 46 54 C36 60 18 58 14 44Z" fill="${belly}"/>
  ${o.on ?? ''}
  ${faceS(34, 38, 0.75)}
  ${o.front ?? ''}`)
const scales = (c: string) => `<path d="M30 46 C34 40 40 40 42 46 M46 42 C50 36 56 36 58 42 M38 60 C42 54 48 54 50 60 M54 58 C58 52 64 52 66 58" fill="none" stroke="${c}" stroke-width="3"/>`
const stripe = (c: string) => `<path d="M14 54 C30 48 60 48 80 54 C60 58 30 60 14 54Z" fill="${c}"/>`
const bolt = (x: number, y: number, c: string) => `<path d="M${x} ${y} L${x - 8} ${y + 16} L${x} ${y + 16} L${x - 6} ${y + 30} L${x + 10} ${y + 10} L${x + 2} ${y + 10} L${x + 8} ${y}Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`
const crescent = (x: number, y: number, c: string) => `<path d="M${x} ${y - 12} C${x - 16} ${y - 8} ${x - 16} ${y + 10} ${x} ${y + 12} C${x - 8} ${y + 4} ${x - 8} ${y - 4} ${x}  ${y - 12}Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`
const starOf = (x: number, y: number, r: number, c: string) => `<path d="M${starPath(x, y, r)}Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`
const leaf = (x: number, y: number, c: string) => `<path d="M${x} ${y - 12} L${x + 4} ${y - 4} L${x + 12} ${y - 6} L${x + 8} ${y + 2} L${x + 12} ${y + 8} L${x + 2} ${y + 6} L${x} ${y + 14} L${x - 2} ${y + 6} L${x - 12} ${y + 8} L${x - 8} ${y + 2} L${x - 12} ${y - 6} L${x - 4} ${y - 4}Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`
const crown3 = (x: number, y: number) => `<path d="M${x - 12} ${y + 8} L${x - 12} ${y - 6} L${x - 6} ${y + 2} L${x} ${y - 8} L${x + 6} ${y + 2} L${x + 12} ${y - 6} L${x + 12} ${y + 8}Z" fill="#ffd84a" stroke="${INK}" stroke-width="3"/>`
const note = (x: number, y: number, c: string) => `<path d="M${x} ${y} L${x} ${y - 18} L${x + 10} ${y - 14}" fill="none" stroke="${INK}" stroke-width="6"/><path d="M${x} ${y} L${x} ${y - 18} L${x + 10} ${y - 14}" fill="none" stroke="${c}" stroke-width="2.5"/><circle cx="${x - 4}" cy="${y}" r="5" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`
const drops = (c: string) => `<circle cx="12" cy="20" r="5" fill="${c}" stroke="${INK}" stroke-width="2.5"/><circle cx="88" cy="14" r="4" fill="${c}" stroke="${INK}" stroke-width="2.5"/><circle cx="22" cy="92" r="4" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`
const rainbow = `<path d="M14 54 C30 46 60 46 80 54" fill="none" stroke="#ff7f7f" stroke-width="4"/><path d="M14 60 C30 52 60 52 80 60" fill="none" stroke="#ffe36e" stroke-width="4"/><path d="M16 66 C30 58 60 58 78 66" fill="none" stroke="#7cc0ff" stroke-width="4"/>`

const carp = fishArt('#c2bc72', '#f6f2dc', '#8e8a48')
const carpRipe = fishArt('#b4a85a', '#f4ecd0', '#857a3a', { front: sparkle(88, 14, 5.5, '#ffe7a0') })
const carpTop = fishArt('#ffc83a', '#fff0a0', '#e09a20', { back: aura('#fff1b0'), on: scales('#ffe890'), front: sparkle(10, 22, 6, '#fff8c8') + sparkle(90, 90, 5, '#fff8c8') })
const carpSakura = fishArt('#ffb0c8', '#ffe0ea', '#f080a8', { front: petal5(14, 18) + petal5(84, 90) + sparkle(90, 14, 5, '#fff0f6') })
const carpDragon = fishArt('#5ad0d8', '#c8f4f0', '#2a98b0', { back: aura('#d8f8f4'), on: '<path d="M16 64 C4 74 4 88 14 94 M22 66 C16 80 22 92 30 94" fill="none" stroke="#ffd84a" stroke-width="3"/>', front: sparkle(88, 14, 6, '#ffffff') + sparkle(10, 20, 5, '#c8f4ff') })
const trout = fishArt('#a8c890', '#f4f6e8', '#7a9a62', { on: stripe('#f0a0a8'), kind: 'trout' })
const troutRipe = fishArt('#98bc80', '#eef2e0', '#6a8a52', { on: stripe('#e87a8a'), front: sparkle(88, 14, 5.5, '#ffe0e8'), kind: 'trout' })
const troutTop = fishArt('#c8d0b8', '#f4f4ec', '#8a9a70', { back: aura('#ffe8f4'), on: rainbow, front: sparkle(10, 22, 6, '#ffffff') + sparkle(90, 88, 5, '#ffffff'), kind: 'trout' })
const troutFalls = fishArt('#7cc8f8', '#dcf4ff', '#4a98d8', { on: stripe('#ffffff'), front: drops('#a4dcfa'), kind: 'trout' })
const troutMoon = fishArt('#c8d8ff', '#f4f8ff', '#8aa0e0', { back: aura('#e8eeff'), on: stripe('#ffffff'), front: crescent(88, 16, '#fff4b0') + sparkle(10, 20, 5, '#ffffff'), kind: 'trout' })
const salmon = fishArt('#f09a72', '#fff2e8', '#b8684a', { kind: 'salmon', spot: '#a85a40' })
const salmonRipe = fishArt('#e8703c', '#ffc098', '#b04c30', { on: '<path d="M30 44 L40 70 M44 42 L54 72 M58 44 L66 68" fill="none" stroke="#ffd8c0" stroke-width="3"/>', front: sparkle(88, 14, 5.5, '#ffe0d0'), kind: 'salmon' })
const salmonTop = fishArt('#d8e4f0', '#ffffff', '#98aac0', { back: aura('#eef4fa'), on: scales('#ffffff'), front: sparkle(10, 22, 6, '#ffffff') + sparkle(90, 88, 5, '#ffffff'), kind: 'salmon' })
const salmonMaple = fishArt('#e8603c', '#ffb890', '#b03c28', { front: leaf(14, 20, '#ff9a2a') + leaf(86, 90, '#e8402c'), kind: 'salmon' })
const salmonGold = fishArt('#ffd23a', '#fff4b0', '#e8961e', { back: aura('#fff1b0') + `<path d="${sunRays}" fill="none" stroke="#ffb63a" stroke-width="5"/>`, on: scales('#fff0a0'), front: sparkle(90, 12, 6, '#fff8c8'), kind: 'salmon' })
const smeltArt = (body: string, belly: string, fin: string, o: Deco = {}) => fishArt(body, belly, fin, { ...o, kind: 'smelt' })
const smelt = smeltArt('#d8ecf8', '#ffffff', '#9cc4dc')
const smeltRipe = smeltArt('#c4e4f8', '#ffffff', '#88b4d4', { front: sparkle(88, 14, 5.5, '#ffffff') })
const smeltTop = smeltArt('#9ce0ff', '#e8faff', '#5ab4e0', { back: aura('#e4f8ff'), on: snowflake(56, 44, 6), front: sparkle(10, 22, 6, '#ffffff') + sparkle(90, 88, 5, '#ffffff') })
const smeltAurora = smeltArt('#8af0c8', '#e0fff4', '#5ab8c8', { on: '<path d="M16 48 C30 40 60 40 78 48" fill="none" stroke="#c8a0ff" stroke-width="5"/>', front: sparkle(88, 14, 5, '#e0fff4') + sparkle(12, 90, 5, '#c8a0ff') })
const smeltStar = smeltArt('#fff0a0', '#fffbe0', '#e8c048', { back: aura('#fff8d0'), front: starOf(88, 18, 11, '#ffe36e') + sparkle(10, 22, 5, '#ffffff') })
const merfish = fishArt('#9ad4f0', '#e8f8ff', '#5aa0d0', { kind: 'napoleon', spot: '#b8a8f4' })
const merfishRipe = fishArt('#7cc4ec', '#e0f4ff', '#4a90c8', { spot: '#a8e8d0', front: sparkle(88, 14, 5.5, '#ffffff'), kind: 'napoleon' })
const merfishTop = fishArt('#f4ecff', '#ffffff', '#c8b0e8', { back: aura('#f8f0ff'), on: '<circle cx="36" cy="44" r="3.5" fill="#ffffff" stroke="#c8b0e8" stroke-width="1.5"/><circle cx="50" cy="40" r="3.5" fill="#ffffff" stroke="#c8b0e8" stroke-width="1.5"/><circle cx="62" cy="46" r="3.5" fill="#ffffff" stroke="#c8b0e8" stroke-width="1.5"/>', front: sparkle(90, 88, 5, '#ffffff') + sparkle(10, 20, 6, '#ffffff'), kind: 'napoleon' })
const merfishSiren = fishArt('#b48aff', '#ecdcff', '#7a52d0', { on: scales('#e0ccff'), front: note(86, 24, '#ffe0f4') + sparkle(10, 20, 5, '#e8d8ff'), kind: 'napoleon' })
const merfishMermaid = fishArt('#ff9ad0', '#ffe4f2', '#e060a8', { back: aura('#ffe8f4'), on: scales('#ffd0e8'), front: crown3(48, 16) + sparkle(90, 88, 5.5, '#ffffff'), kind: 'napoleon' })
const seadrake = drakeArt('#5ab890', '#c8f0d8', '#2a8868')
const seadrakeRipe = drakeArt('#48a880', '#b8e8c8', '#207858', { front: sparkle(88, 18, 5.5, '#e0ffe8') })
const seadrakeTop = drakeArt('#3a8ce8', '#b8dcff', '#2a5ab8', { back: aura('#dcecff'), front: sparkle(88, 18, 6, '#ffffff') + sparkle(10, 86, 5, '#ffffff') })
const seadrakeStorm = drakeArt('#8a9ad8', '#dce4ff', '#4a5aa8', { front: bolt(84, 10, '#ffe36e') + bolt(14, 70, '#ffe36e') })
const seadrakeLeviathan = drakeArt('#2c5ab8', '#8ab4f0', '#183a80', { back: aura('#c8dcff', 47, 56), front: crown3(40, 10) + sparkle(90, 20, 6, '#ffffff') })

/* ---------- 새 어종 ---------- */

/** 꾸불꾸불 긴 몸의 장어 (왼쪽이 머리). */
const eelArt = (body: string, belly: string, fin: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M20 52 C34 38 46 66 60 52 C72 40 84 58 96 50" fill="none" stroke="${INK}" stroke-width="22"/>
  <path d="M20 52 C34 38 46 66 60 52 C72 40 84 58 96 50" fill="none" stroke="${body}" stroke-width="14"/>
  <path d="M22 56 C34 44 46 70 60 56 C72 46 84 62 94 54" fill="none" stroke="${belly}" stroke-width="4"/>
  <path d="M26 42 C38 30 48 56 60 42 C72 32 82 46 94 42" fill="none" stroke="${fin}" stroke-width="3"/>
  <path d="M4 52 C4 40 14 36 24 40 C32 44 32 60 24 64 C14 68 4 64 4 52Z" fill="${body}" stroke="${INK}" stroke-width="4"/>
  <path d="M4 54 L14 55" fill="none" stroke="${INK}" stroke-width="3"/>
  ${o.on ?? ''}
  <!--eye 13 48-->
  ${o.front ?? ''}`)
/** 가시 돋은 동그란 복어. */
const pufferArt = (body: string, belly: string, fin: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M78 54 C88 44 96 46 96 54 C96 62 88 64 78 54Z" fill="${fin}" stroke="${INK}" stroke-width="3.5"/>
  ${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => { const r = (a * Math.PI) / 180; const x = 46 + Math.cos(r) * 36; const y = 54 + Math.sin(r) * 36; const x2 = 46 + Math.cos(r) * 44; const y2 = 54 + Math.sin(r) * 44; return `<path d="M${x - Math.sin(r) * 4} ${y + Math.cos(r) * 4} L${x2} ${y2} L${x + Math.sin(r) * 4} ${y - Math.cos(r) * 4}Z" fill="${fin}" stroke="${INK}" stroke-width="2.5"/>` }).join('')}
  <circle cx="46" cy="54" r="36" fill="${body}" stroke="${INK}" stroke-width="4"/>
  <path d="M14 62 C22 82 70 86 80 62 C66 74 28 74 14 62Z" fill="${belly}"/>
  ${o.on ?? ''}
  <ellipse cx="14" cy="58" rx="4" ry="3.5" fill="#f08a8a" stroke="${INK}" stroke-width="2.5"/>
  <!--eye 30 44-->
  ${o.front ?? ''}`)
/** 똘망똘망 문어: 둥근 머리, 말린 다리 넷. */
const octoArt = (body: string, belly: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  ${['M30 62 C18 76 8 86 14 94 C20 98 24 90 20 84', 'M42 66 C38 80 36 92 44 96 C50 98 52 90 46 86', 'M58 66 C62 80 64 92 56 96 C50 98 48 90 54 86', 'M70 62 C82 76 92 86 86 94 C80 98 76 90 80 84'].map((d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="13"/><path d="${d}" fill="none" stroke="${body}" stroke-width="7"/>`).join('')}
  <path d="M20 60 C14 30 30 10 50 10 C70 10 86 30 80 60 C70 70 30 70 20 60Z" fill="${body}" stroke="${INK}" stroke-width="4"/>
  <path d="M30 22 C36 16 44 14 50 14" fill="none" stroke="${belly}" stroke-width="5"/>
  ${o.on ?? ''}
  ${faceS(50, 46, 0.85)}
  ${o.front ?? ''}`)
/** 해마: 주둥이 긴 머리, 볼록한 배, 돌돌 말린 꼬리. */
const seahorseArt = (body: string, belly: string, fin: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M60 30 C78 36 76 54 62 62 C48 70 50 84 62 88 C72 92 76 80 66 78" fill="none" stroke="${INK}" stroke-width="22"/>
  <path d="M60 30 C78 36 76 54 62 62 C48 70 50 84 62 88 C72 92 76 80 66 78" fill="none" stroke="${body}" stroke-width="14"/>
  <path d="M58 40 C66 46 64 54 56 58" fill="none" stroke="${belly}" stroke-width="5"/>
  <path d="M72 44 C82 44 86 52 78 58Z" fill="${fin}" stroke="${INK}" stroke-width="3"/>
  <path d="M24 26 L42 22 L44 32 L24 32Z" fill="${body}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M40 24 C40 10 64 8 68 20 C72 32 62 40 52 38 C44 36 40 32 40 24Z" fill="${body}" stroke="${INK}" stroke-width="4"/>
  <path d="M50 10 L54 2 L58 10 L62 4 L64 14" fill="${fin}" stroke="${INK}" stroke-width="3"/>
  ${o.on ?? ''}
  <!--eye 52 22-->
  ${o.front ?? ''}`)
/** 해파리: 둥근 우산, 하늘하늘 다리. */
const jellyArt = (body: string, belly: string, fin: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  ${['M30 56 C24 66 34 74 28 84 C24 90 30 96 30 96', 'M44 58 C40 70 48 78 44 90', 'M56 58 C60 70 52 78 56 90', 'M70 56 C76 66 66 74 72 84 C76 90 70 96 70 96'].map((d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="8"/><path d="${d}" fill="none" stroke="${fin}" stroke-width="4"/>`).join('')}
  <path d="M14 56 C12 26 30 12 50 12 C70 12 88 26 86 56 C76 50 66 60 56 54 C46 60 36 50 26 58 C22 56 18 56 14 56Z" fill="${body}" stroke="${INK}" stroke-width="4"/>
  <path d="M24 34 C28 24 38 18 48 18" fill="none" stroke="${belly}" stroke-width="5"/>
  ${o.on ?? ''}
  ${faceS(50, 38, 0.75)}
  ${o.front ?? ''}`)
/** 가오리 (위에서 본 모습): 넓은 날개, 긴 꼬리. */
const rayArt = (body: string, belly: string, fin: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M50 66 C52 78 56 88 62 98" fill="none" stroke="${INK}" stroke-width="7"/>
  <path d="M50 66 C52 78 56 88 62 98" fill="none" stroke="${fin}" stroke-width="3"/>
  <path d="M50 14 C64 24 86 40 98 54 C84 58 66 62 56 70 L44 70 C34 62 16 58 2 54 C14 40 36 24 50 14Z" fill="${body}" stroke="${INK}" stroke-width="4"/>
  <path d="M50 22 C58 30 62 44 58 62 L42 62 C38 44 42 30 50 22Z" fill="${belly}"/>
  ${o.on ?? ''}
  ${faceS(50, 44, 0.7)}
  ${o.front ?? ''}`)
/** 아귀: 큰 머리, 이빨 난 큰 입, 머리 위 등불. */
const anglerArt = (body: string, belly: string, lamp: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M40 26 C34 10 22 6 16 12" fill="none" stroke="${INK}" stroke-width="6"/>
  <path d="M40 26 C34 10 22 6 16 12" fill="none" stroke="${body}" stroke-width="2.5"/>
  <circle cx="15" cy="15" r="7" fill="${lamp}" stroke="${INK}" stroke-width="3"/>
  <path d="M80 50 C90 40 98 42 98 52 C98 64 90 66 80 58Z" fill="${body}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M8 56 C6 32 28 20 50 22 C72 24 86 40 84 58 C82 78 62 88 40 86 C20 84 10 74 8 56Z" fill="${body}" stroke="${INK}" stroke-width="4"/>
  <path d="M6 50 C18 56 34 58 44 54 C36 70 20 74 8 68Z" fill="#3a1a1a" stroke="${INK}" stroke-width="3"/>
  <path d="M10 52 L13 58 L16 53 L19 59 L22 54 L25 59 L28 55 L31 58 L34 55" fill="none" stroke="#ffffff" stroke-width="2.5"/>
  <path d="M30 76 C42 82 60 82 72 72 C60 78 44 78 30 76Z" fill="${belly}"/>
  ${o.on ?? ''}
  <!--eye 40 38-->
  ${o.front ?? ''}`)
/** 개복치: 키 큰 원반 몸, 위아래 긴 지느러미, 꼬리 없음, 멍한 얼굴. */
const sunfishArt = (body: string, belly: string, fin: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M58 26 C60 14 66 4 72 2 C74 14 72 24 70 30Z" fill="${fin}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M58 82 C60 92 66 98 72 98 C74 88 72 80 70 76Z" fill="${fin}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M10 54 C10 32 26 20 46 20 C62 20 76 28 82 38 C78 44 84 48 80 54 C84 60 78 64 82 70 C76 80 62 88 46 88 C26 88 10 76 10 54Z" fill="${body}" stroke="${INK}" stroke-width="4"/>
  <path d="M14 62 C22 78 40 84 58 80 C40 82 24 74 14 62Z" fill="${belly}"/>
  <ellipse cx="12" cy="56" rx="3.5" ry="3" fill="${fin}" stroke="${INK}" stroke-width="2.5"/>
  ${o.on ?? ''}
  <!--eye 26 46-->
  ${o.front ?? ''}`)
/** 인어: 동그란 얼굴, 긴 머리카락, 조개 옷, 물고기 꼬리. */
const mermaidArt = (tail: string, hair: string, top: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M40 58 C40 76 56 86 72 82 C80 80 84 86 82 92" fill="none" stroke="${INK}" stroke-width="22"/>
  <path d="M40 58 C40 76 56 86 72 82 C80 80 84 86 82 92" fill="none" stroke="${tail}" stroke-width="14"/>
  <path d="M74 84 C84 72 98 76 96 86 C98 96 86 100 80 94Z" fill="${tail}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M46 70 C50 66 54 66 56 70 M54 78 C58 74 62 74 64 78" fill="none" stroke="#ffffff" stroke-width="2.5"/>
  <path d="M26 48 C26 40 52 40 52 48 L52 62 C46 66 32 66 26 62Z" fill="#ffe0cc" stroke="${INK}" stroke-width="3.5"/>
  <path d="M28 50 C30 44 36 44 38 50Z M40 50 C42 44 48 44 50 50Z" fill="${top}" stroke="${INK}" stroke-width="2.5"/>
  <path d="M14 34 C10 12 26 2 40 4 C56 6 66 18 62 38 C64 50 58 58 52 58 L52 34 L28 34 L28 58 C20 58 12 50 14 34Z" fill="${hair}" stroke="${INK}" stroke-width="3.5"/>
  <circle cx="40" cy="30" r="14" fill="#ffe0cc" stroke="${INK}" stroke-width="3.5"/>
  <path d="M26 24 C30 12 50 12 54 24 C46 18 34 18 26 24Z" fill="${hair}"/>
  ${o.on ?? ''}
  ${faceS(40, 32, 0.8)}
  ${o.front ?? ''}`)
const pearls = '<circle cx="30" cy="14" r="3.5" fill="#ffffff" stroke="#c8b0e8" stroke-width="1.5"/><circle cx="40" cy="10" r="3.5" fill="#ffffff" stroke="#c8b0e8" stroke-width="1.5"/><circle cx="50" cy="14" r="3.5" fill="#ffffff" stroke="#c8b0e8" stroke-width="1.5"/>'
const helm = (x: number, y: number) => `<path d="M${x - 10} ${y + 4} C${x - 10} ${y - 10} ${x + 10} ${y - 10} ${x + 10} ${y + 4}Z" fill="#c8d0e0" stroke="${INK}" stroke-width="3"/><path d="M${x} ${y - 8} L${x + 4} ${y - 18} L${x + 8} ${y - 8}" fill="#e85a4a" stroke="${INK}" stroke-width="2.5"/>`
const flame = (x: number, y: number) => `<path d="M${x} ${y + 10} C${x - 10} ${y + 4} ${x - 6} ${y - 6} ${x} ${y - 12} C${x + 2} ${y - 4} ${x + 10} ${y - 2} ${x + 6} ${y + 6} C${x + 4} ${y + 10} ${x + 2} ${y + 10} ${x} ${y + 10}Z" fill="#ff9a3a" stroke="${INK}" stroke-width="2.5"/>`
const horn = (x: number, y: number) => `<path d="M${x} ${y} L${x + 4} ${y - 12} L${x + 8} ${y}Z" fill="#ffe36e" stroke="${INK}" stroke-width="2.5"/>`
const weed = '<path d="M60 12 C54 4 46 6 44 14 M60 12 C64 2 74 4 74 12" fill="none" stroke="#5ab84a" stroke-width="5"/>'

const goldfishArt = (b: string, l: string, f: string, o: Deco = {}) => fishArt(b, l, f, { ...o, kind: 'goldfish' })
const goldfish = goldfishArt('#ff8a3a', '#ffd8a8', '#ff6a2a')
const goldfishRipe = goldfishArt('#ff7a2a', '#ffc890', '#e85a1a', { front: sparkle(88, 14, 5.5, '#ffe7a0') })
const goldfishTop = goldfishArt('#ffffff', '#ffffff', '#ff5a4a', { on: '<path d="M30 34 C40 30 52 36 54 46 C44 48 34 44 30 34Z" fill="#ff5a4a"/>', front: sparkle(10, 22, 6, '#ffffff') + sparkle(90, 88, 5, '#ffe0e0') })
const goldfishVeil = goldfishArt('#ffb0d8', '#ffe4f2', '#ff80c0', { back: aura('#ffe8f4'), front: sparkle(90, 14, 5, '#ffffff') + petal5(14, 88) })
const goldfishPhoenix = goldfishArt('#ffcc3a', '#fff4b0', '#ff7a2a', { back: aura('#fff1b0') + `<path d="${sunRays}" fill="none" stroke="#ffb63a" stroke-width="5"/>`, front: flame(90, 30) + flame(90, 78) })
const catfishArt = (b: string, l: string, f: string, o: Deco = {}) => fishArt(b, l, f, { ...o, kind: 'catfish' })
const catfish = catfishArt('#8a7a5a', '#d8ccb0', '#6a5a40')
const catfishRipe = catfishArt('#7a6a4a', '#ccbe9e', '#5a4a30', { front: sparkle(88, 14, 5.5, '#ffe7a0') })
const catfishTop = catfishArt('#a89060', '#e8d8b0', '#d8b04a', { back: aura('#fff1c8'), front: sparkle(10, 22, 6, '#fff8c8') + sparkle(90, 88, 5, '#fff8c8') })
const catfishThunder = catfishArt('#8a9ad8', '#dce4ff', '#4a5aa8', { front: bolt(84, 8, '#ffe36e') + bolt(20, 74, '#ffe36e') })
const catfishKing = catfishArt('#5a4a3a', '#a89878', '#3a2e22', { back: aura('#e8e0c8'), front: weed + crown3(30, 22) })
const eel = eelArt('#6a6a4a', '#c8c0a0', '#4a4a30')
const eelRipe = eelArt('#5a5a3a', '#b8b090', '#3a3a24', { front: sparkle(88, 18, 5.5, '#ffe7a0') })
const eelTop = eelArt('#c8d0d8', '#ffffff', '#98a4b0', { back: aura('#eef4fa'), front: sparkle(10, 20, 6, '#ffffff') + sparkle(90, 86, 5, '#ffffff') })
const eelSpark = eelArt('#ffe36e', '#fff8c8', '#e8b020', { front: bolt(50, 14, '#ffffff') + bolt(86, 70, '#ffffff') })
const eelDragon = eelArt('#3ac8a0', '#c8f8e8', '#1a8a68', { back: aura('#d8fff0'), front: horn(10, 38) + horn(18, 36) + sparkle(90, 16, 6, '#ffffff') })
const puffer = pufferArt('#e8d890', '#fff8e0', '#c8b060')
const pufferRipe = pufferArt('#e0cc78', '#fff4d0', '#b8a050', { front: sparkle(90, 14, 5.5, '#ffffff') })
const pufferTop = pufferArt('#f0c060', '#fff4d0', '#c89030', { on: fishDots([[40, 34, 3.5], [56, 32, 3.5], [64, 46, 3.5], [48, 46, 3.5], [70, 60, 3.5]], '#7a5a2a'), front: sparkle(10, 20, 6, '#ffffff') })
const pufferBalloon = pufferArt('#ffb0c8', '#ffe8f0', '#ff80a8', { back: aura('#ffeef4'), front: '<path d="M46 90 C44 94 48 96 46 100" fill="none" stroke="' + INK + '" stroke-width="2.5"/>' + sparkle(90, 14, 5, '#ffffff') })
const pufferMoon = pufferArt('#fff4b0', '#ffffff', '#e8d070', { back: aura('#fffbe0', 50), front: crescent(88, 16, '#ffe36e') + sparkle(10, 86, 5, '#ffffff') })
const seahorse = seahorseArt('#f0b060', '#ffe0b0', '#d08a3a')
const seahorseRipe = seahorseArt('#e8a050', '#ffd8a0', '#c07a2a', { front: sparkle(88, 14, 5.5, '#ffe7a0') })
const seahorseTop = seahorseArt('#ffd23a', '#fff4b0', '#e8a01a', { back: aura('#fff1b0'), front: sparkle(14, 60, 6, '#fff8c8') + sparkle(90, 90, 5, '#fff8c8') })
const seahorseCoral = seahorseArt('#ff8a8a', '#ffd0d0', '#e05a5a', { front: '<path d="M10 96 L10 78 M10 86 L18 80 M10 82 L4 76" fill="none" stroke="#ff7a7a" stroke-width="5"/>' + sparkle(90, 14, 5, '#ffffff') })
const seahorseKnight = seahorseArt('#7ab0f0', '#d8e8ff', '#4a80c8', { back: aura('#e0ecff'), front: helm(54, 12) + sparkle(14, 70, 6, '#ffffff') })
const jelly = jellyArt('#c8e8ff', '#ffffff', '#9ac8f0')
const jellyRipe = jellyArt('#b8e0ff', '#ffffff', '#88b8e8', { front: sparkle(90, 14, 5.5, '#ffffff') })
const jellyTop = jellyArt('#ffb8e0', '#ffe8f4', '#ff88c8', { back: aura('#ffeef8'), front: sparkle(10, 20, 6, '#ffffff') + sparkle(90, 86, 5, '#ffffff') })
const jellyLantern = jellyArt('#fff08a', '#ffffff', '#e8c84a', { back: aura('#fff8c8', 50), on: '<circle cx="50" cy="30" r="7" fill="#ffffff"/>', front: sparkle(90, 14, 6, '#fff8c8') })
const jellyGalaxy = jellyArt('#8a6af0', '#c8b8ff', '#5a3ab0', { back: aura('#e0d8ff'), on: starOf(36, 30, 5, '#ffe36e') + starOf(64, 34, 4, '#ffffff'), front: sparkle(10, 20, 6, '#ffffff') + sparkle(90, 86, 5, '#ffe36e') })
const octo = octoArt('#e8806a', '#ffc0b0')
const octoRipe = octoArt('#e0705a', '#ffb0a0', { front: sparkle(90, 14, 5.5, '#ffe7e0') })
const octoTop = octoArt('#b070d8', '#e8c8ff', { back: aura('#f0e4ff'), front: sparkle(10, 20, 6, '#ffffff') + sparkle(90, 86, 5, '#ffffff') })
const octoInk = octoArt('#3a3a4a', '#8a8aa0', { front: '<path d="M84 22 C90 14 96 18 92 26 C88 34 80 30 84 22Z" fill="#1a1a24" stroke="' + INK + '" stroke-width="2.5"/><path d="M10 70 L22 70" stroke="#1a1a24" stroke-width="5"/>' })
const octoKraken = octoArt('#5a3ab0', '#a890f0', { back: aura('#d8ccff'), front: crown3(50, 8) + sparkle(90, 20, 6, '#ffffff') })
const ray = rayArt('#a8a890', '#e8e4d0', '#7a7a60')
const rayRipe = rayArt('#989880', '#e0dcc4', '#6a6a50', { front: sparkle(88, 14, 5.5, '#ffe7a0') })
const rayTop = rayArt('#5ab0e0', '#d8f0ff', '#3a80b0', { on: fishDots([[24, 48, 3], [34, 40, 3], [66, 40, 3], [76, 48, 3]], '#a8e0ff'), front: sparkle(10, 20, 6, '#ffffff') })
const rayNight = rayArt('#2a3a6a', '#5a6a9a', '#1a2448', { on: starOf(26, 48, 4, '#ffe36e') + starOf(74, 46, 4, '#ffffff'), front: sparkle(90, 14, 5, '#ffe36e') })
const raySky = rayArt('#9ae0ff', '#ffffff', '#5ab0e0', { back: aura('#e8f8ff', 50), front: '<path d="M4 90 C4 80 14 78 18 84 C22 74 36 76 36 86 C44 84 44 98 36 98 L12 98 C6 98 4 94 4 90Z" fill="#ffffff" stroke="' + INK + '" stroke-width="3"/>' + sparkle(90, 14, 6, '#ffffff') })
const angler = anglerArt('#7a6a5a', '#b8a890', '#ffe7a0')
const anglerRipe = anglerArt('#6a5a4a', '#a89880', '#fff0a0', { front: sparkle(88, 90, 5.5, '#ffe7a0') })
const anglerTop = anglerArt('#6a7a4a', '#a8b880', '#c8f06a', { back: aura('#f4ffd0', 20, 16), front: sparkle(30, 6, 5, '#e8ffa0') })
const anglerLamp = anglerArt('#3a5a6a', '#7a9aa8', '#6ae0e0', { back: aura('#d8ffff', 22, 16), front: sparkle(88, 90, 6, '#c8ffff') })
const anglerAbyss = anglerArt('#2a1a4a', '#5a4a7a', '#ffffff', { back: aura('#e0d8ff', 26, 16), front: starOf(88, 88, 8, '#ffe36e') + sparkle(32, 4, 5, '#ffffff') })
const sunfish = sunfishArt('#c8d0d8', '#eef2f6', '#98a4b0')
const sunfishRipe = sunfishArt('#b8c0c8', '#e8ecf0', '#88949e', { front: sparkle(90, 14, 5.5, '#ffffff') })
const sunfishTop = sunfishArt('#e8eef4', '#ffffff', '#b8c4d0', { back: aura('#f4f8fc'), front: sparkle(10, 20, 6, '#ffffff') + sparkle(90, 88, 5, '#ffffff') })
const sunfishSun = sunfishArt('#ffd86a', '#fff4c8', '#e8a83a', { back: `<path d="${sunRays}" fill="none" stroke="#ffd86a" stroke-width="5"/>`, front: sparkle(90, 14, 6, '#fff8c8') })
const sunfishSaint = sunfishArt('#ffffff', '#fff8f0', '#e8e0d0', { back: aura('#fffbe8', 50), front: '<ellipse cx="44" cy="10" rx="18" ry="5" fill="none" stroke="#ffd84a" stroke-width="4"/>' + sparkle(90, 86, 5, '#ffe36e') })
const sharkArt = (b: string, l: string, f: string, o: Deco = {}) => fishArt(b, l, f, { ...o, kind: 'shark' })
const shark = sharkArt('#8aa0b8', '#f0f4f8', '#6a80a0')
const sharkRipe = sharkArt('#7a90a8', '#e8eef4', '#5a7090', { front: sparkle(88, 90, 5.5, '#ffffff') })
const sharkTop = sharkArt('#c8d8e8', '#ffffff', '#98aac0', { back: aura('#eef4fa'), front: sparkle(10, 20, 6, '#ffffff') + sparkle(90, 90, 5, '#ffffff') })
const sharkHammer = sharkArt('#7a8a9a', '#e0e6ec', '#5a6a7a', { front: '<path d="M2 40 L10 40 L10 68 L2 68Z" fill="#7a8a9a" stroke="' + INK + '" stroke-width="3.5"/>' + sparkle(90, 90, 5, '#ffffff') })
const sharkMega = sharkArt('#3a4a6a', '#8a9ab8', '#24304a', { back: aura('#d0dcf0'), front: crown3(56, 10) + '<path d="M6 58 L9 63 L12 58 L15 63 L18 58" fill="none" stroke="#ffffff" stroke-width="2.5"/>' })
const mermaid = mermaidArt('#5ac8c8', '#ffb870', '#ff8aa8')
const mermaidRipe = mermaidArt('#4ab8b8', '#ffa860', '#ff7a98', { front: sparkle(88, 14, 5.5, '#ffffff') })
const mermaidTop = mermaidArt('#ff9ad0', '#ffe07a', '#ffffff', { back: aura('#ffeef8'), front: note(88, 28, '#ffe0f4') + sparkle(10, 86, 5, '#ffffff') })
const mermaidPearl = mermaidArt('#e8e0ff', '#c8a8f0', '#ffffff', { back: aura('#f8f4ff'), front: pearls + sparkle(90, 86, 6, '#ffffff') })
const mermaidQueen = mermaidArt('#5a8ae8', '#ffd84a', '#ffd84a', { back: aura('#dce8ff', 50), front: crown3(40, 8) + sparkle(90, 20, 6, '#ffffff') + sparkle(10, 86, 5, '#ffe36e') })

/* ---------- 목장 산물 ---------- */

const bottleArt = (milk: string, cap: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M34 8 L66 8 L66 22 L34 22Z" fill="${cap}" stroke="${INK}" stroke-width="4"/>
  <path d="M38 22 L62 22 L62 32 C78 38 82 48 82 60 L82 86 C82 92 78 96 72 96 L28 96 C22 96 18 92 18 86 L18 60 C18 48 22 38 38 32Z" fill="#eaf4fa" stroke="${INK}" stroke-width="4"/>
  <path d="M22 54 C22 48 78 48 78 54 L78 86 C78 90 76 92 72 92 L28 92 C24 92 22 90 22 86Z" fill="${milk}"/>
  <path d="M26 40 L28 80" stroke="#ffffff" stroke-width="4"/>
  ${o.on ?? ''}
  ${faceS(50, 72, 0.7)}
  ${o.front ?? ''}`)
const milk = bottleArt('#ffffff', '#5aa0e0')
const milkRipe = bottleArt('#fff8e8', '#4a88d0', { on: '<path d="M22 54 C34 46 66 46 78 54 C66 60 34 60 22 54Z" fill="#fff0c8"/>', front: sparkle(88, 20, 5.5, '#ffffff') })
const milkTop = bottleArt('#ffe08a', '#e8a020', { back: aura('#fff1b0'), front: sparkle(10, 24, 6, '#fff8c8') + sparkle(90, 22, 5, '#fff8c8') })
const milkCloud = bottleArt('#e8f4ff', '#7cc0f0', { front: '<path d="M4 90 C4 80 14 78 18 84 C22 74 36 76 36 86 C44 84 44 98 36 98 L12 98 C6 98 4 94 4 90Z M64 30 C64 22 72 20 76 26 C80 18 94 20 94 28 C98 34 92 38 88 38 L70 38 C66 38 64 34 64 30Z" fill="#ffffff" stroke="' + INK + '" stroke-width="3.5"/>' + sparkle(10, 20, 5, '#ffffff') })
const starCream = svg(`
  ${aura('#fff4c0', 47, 56)}
  <path d="M30 50 C24 30 42 20 50 30 C56 14 80 22 72 42 C86 42 86 58 72 58 L28 58 C14 58 16 44 30 50Z" fill="#fffbe8" stroke="${INK}" stroke-width="4"/>
  <path d="M10 56 L90 56 C88 80 72 94 50 94 C28 94 12 80 10 56Z" fill="#8ab4e8" stroke="${INK}" stroke-width="4"/>
  ${starOf(50, 22, 12, '#ffe36e')}
  ${faceS(50, 74, 0.7)}
  ${sparkle(12, 24, 6, '#fff8c8')}${sparkle(90, 30, 5, '#ffffff')}`)
const yarnArt = (fill: string, line: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M50 12 C74 10 92 30 90 54 C88 80 70 94 48 92 C24 90 8 72 10 50 C12 28 28 14 50 12Z" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  <path d="M20 34 C34 30 44 40 42 54 M64 18 C56 32 62 44 80 46 M18 66 C32 62 48 70 54 86 M60 60 C70 58 80 66 82 74" fill="none" stroke="${line}" stroke-width="4"/>
  ${o.on ?? ''}
  ${faceS(50, 58, 0.75)}
  ${o.front ?? ''}`)
const wool = yarnArt('#fff6ea', '#e4d4c0')
const woolRipe = yarnArt('#ffffff', '#e8dcc8', { front: sparkle(90, 18, 5.5, '#ffffff') })
const woolTop = yarnArt('#ffe0f0', '#f4b0d0', { back: aura('#fff0f8'), front: sparkle(10, 20, 6, '#ffffff') + sparkle(90, 86, 5, '#ffffff') })
const woolCloud = yarnArt('#d8ecff', '#a8ccf0', { front: '<path d="M2 88 C2 78 12 76 16 82 C20 72 34 74 34 84 C42 82 42 96 34 96 L10 96 C4 96 2 92 2 88Z" fill="#ffffff" stroke="' + INK + '" stroke-width="3.5"/>' + sparkle(90, 18, 5.5, '#ffffff') })
const woolGolden = yarnArt('#ffcc30', '#e89a18', { back: aura('#fff1b0') + `<path d="${sunRays}" fill="none" stroke="#ffb63a" stroke-width="5"/>`, front: sparkle(10, 20, 6, '#fff8c8') })
const jugArt = (fill: string, body: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M74 36 C92 36 92 70 74 70" fill="none" stroke="${INK}" stroke-width="12"/><path d="M74 36 C92 36 92 70 74 70" fill="none" stroke="${body}" stroke-width="5"/>
  <path d="M28 14 L72 14 L66 26 C80 34 82 52 80 70 C78 88 66 96 50 96 C34 96 22 88 20 70 C18 52 20 34 34 26Z" fill="${body}" stroke="${INK}" stroke-width="4"/>
  <path d="M24 50 C40 44 60 44 78 50 C80 70 74 90 50 92 C30 92 22 76 24 50Z" fill="${fill}"/>
  ${o.on ?? ''}
  ${faceS(50, 70, 0.7)}
  ${o.front ?? ''}`)
const goatmilk = jugArt('#fff8e8', '#c8a070')
const goatmilkRipe = jugArt('#fff0d0', '#b88a58', { front: sparkle(88, 18, 5.5, '#ffffff') })
const goatmilkTop = jugArt('#ffe8c8', '#e0a8c8', { back: aura('#fff0f4'), front: bloom(80, 16, '#ff9ac0') + sparkle(10, 22, 5, '#ffffff') })
const cheeseArt = (fill: string, hole: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M8 44 L80 20 L92 48 L92 84 L8 84Z" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  <path d="M8 44 L92 48" fill="none" stroke="${INK}" stroke-width="4"/>
  <circle cx="30" cy="72" r="6" fill="${hole}"/><circle cx="72" cy="66" r="5" fill="${hole}"/><circle cx="56" cy="34" r="4" fill="${hole}"/>
  ${o.on ?? ''}
  ${faceS(50, 64, 0.7)}
  ${o.front ?? ''}`)
const herbCheese = cheeseArt('#e8f0a0', '#b8c860', { on: '<path d="M16 58 L22 52 M80 76 L86 70 M44 76 L48 70" stroke="#6cb84a" stroke-width="4"/>', front: sparkle(12, 20, 5, '#f4ffd8') })
const ancientCheese = cheeseArt('#f0a838', '#c07820', { back: aura('#fff0c8', 47, 56), front: sparkle(90, 14, 6, '#fff8c8') + sparkle(10, 20, 5, '#fff8c8') })
const maneArt = (cols: string[], o: Deco = {}) => svg(`
  ${o.back ?? ''}
  ${cols.map((c, i) => `<path d="M${30 + i * 10} 10 C${10 + i * 10} 36 ${60 + i * 8} 56 ${36 + i * 10} 94" fill="none" stroke="${INK}" stroke-width="14"/>`).join('')}
  ${cols.map((c, i) => `<path d="M${30 + i * 10} 10 C${10 + i * 10} 36 ${60 + i * 8} 56 ${36 + i * 10} 94" fill="none" stroke="${c}" stroke-width="7"/>`).join('')}
  <path d="M26 6 L72 6 L68 20 L30 20Z" fill="#ffd84a" stroke="${INK}" stroke-width="4"/>
  ${o.on ?? ''}
  ${o.front ?? ''}`)
const mane = maneArt(['#fff0fa', '#ffe4f4', '#fff0fa', '#ffe4f4'])
const maneRipe = maneArt(['#ffe0f4', '#ffffff', '#ffe0f4', '#ffffff'], { front: sparkle(88, 40, 5.5, '#ffffff') })
const maneTop = maneArt(['#ff8a8a', '#ffe36e', '#7cd88a', '#7cc0ff'], { back: aura('#fff0fa'), front: sparkle(88, 40, 6, '#ffffff') + sparkle(12, 60, 5, '#ffffff') })
const maneMoon = maneArt(['#c8d0ff', '#e8ecff', '#c8d0ff', '#e8ecff'], { front: crescent(86, 50, '#fff4b0') + sparkle(12, 60, 5, '#ffffff') })
const maneDream = maneArt(['#d8a8ff', '#ffb0e0', '#a8c8ff', '#d8a8ff'], { back: aura('#f0e0ff'), front: starOf(86, 46, 9, '#fff0a0') + starOf(14, 70, 7, '#fff0a0') })
const featherArt = (fill: string, vein: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M80 8 C96 30 78 64 46 80 L26 88 L30 68 C40 34 58 14 80 8Z" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  <path d="M14 96 L70 22" fill="none" stroke="${INK}" stroke-width="10"/><path d="M14 96 L70 22" fill="none" stroke="${vein}" stroke-width="4"/>
  <path d="M50 54 L70 50 M42 66 L58 66 M58 42 L78 36" fill="none" stroke="${vein}" stroke-width="3"/>
  ${o.on ?? ''}
  ${faceS(52, 46, 0.6)}
  ${o.front ?? ''}`)
const feather = featherArt('#e8d0a8', '#b08a5a')
const featherRipe = featherArt('#e0c088', '#a07040', { front: sparkle(14, 20, 5.5, '#fff4d8') })
const featherTop = featherArt('#ffd23a', '#e09a18', { back: aura('#fff1b0'), front: sparkle(14, 20, 6, '#fff8c8') + sparkle(90, 86, 5, '#fff8c8') })
const featherStorm = featherArt('#8ab4e8', '#4a78c0', { front: bolt(20, 14, '#ffe36e') + sparkle(90, 86, 5, '#ffffff') })
const featherSun = featherArt('#ff8a3a', '#d04c1c', { back: aura('#fff0c8') + `<path d="${sunRays}" fill="none" stroke="#ffb63a" stroke-width="5"/>`, front: sparkle(14, 18, 6, '#fff8c8') })

/* ---------- 섬 버튼 · 미끼 · 건초 · 동물 ---------- */

const trap = svg(`
  <path d="M18 40 C18 20 82 20 82 40 L82 78 C82 92 18 92 18 78Z" fill="#c8a070" stroke="${INK}" stroke-width="4"/>
  <path d="M18 52 L82 52 M18 66 L82 66 M34 26 L34 88 M50 22 L50 90 M66 26 L66 88" fill="none" stroke="#8a6040" stroke-width="3"/>
  <path d="M50 6 L50 22" stroke="${INK}" stroke-width="4"/><circle cx="50" cy="8" r="7" fill="#ff5a4a" stroke="${INK}" stroke-width="3"/>
  <path d="M30 62 C34 54 46 54 50 62 C46 70 34 70 30 62Z M50 62 L58 56 L58 68Z" fill="#7cc8f8" stroke="${INK}" stroke-width="2.5"/>`)
const barn = svg(`
  <path d="M10 44 L50 12 L90 44 L90 94 L10 94Z" fill="#d84a3c" stroke="${INK}" stroke-width="4"/>
  <path d="M4 46 L50 8 L96 46" fill="none" stroke="#fff4e0" stroke-width="6"/>
  <path d="M34 94 L34 58 L66 58 L66 94Z" fill="#fff4e0" stroke="${INK}" stroke-width="4"/>
  <path d="M34 58 L66 94 M66 58 L34 94" stroke="#d84a3c" stroke-width="4"/>
  <path d="M42 30 L58 30 L58 44 L42 44Z" fill="#ffe68a" stroke="${INK}" stroke-width="3"/>`)
const hay = svg(`
  <path d="M10 34 C10 22 90 22 90 34 L90 80 C90 92 10 92 10 80Z" fill="#f0cc5a" stroke="${INK}" stroke-width="4"/>
  <path d="M10 34 C10 46 90 46 90 34" fill="none" stroke="${INK}" stroke-width="4"/>
  <path d="M30 40 L30 88 M70 40 L70 88" stroke="#b06a30" stroke-width="6"/>
  <path d="M18 56 L24 62 M46 54 L50 60 M58 70 L62 76 M80 58 L84 52" stroke="#c89a30" stroke-width="3"/>`)
const baitWorm = svg(`
  <path d="M10 80 C10 50 40 60 50 44 C60 28 86 36 84 58 C82 76 60 70 54 84" fill="none" stroke="${INK}" stroke-width="20"/>
  <path d="M10 80 C10 50 40 60 50 44 C60 28 86 36 84 58 C82 76 60 70 54 84" fill="none" stroke="#f0908a" stroke-width="12"/>
  <path d="M26 60 L30 66 M44 50 L48 56 M70 38 L70 46" stroke="#d06a64" stroke-width="3"/>
  ${faceS(80, 52, 0.5)}`)
const baitShiny = svg(`
  ${aura('#fff4c0', 40, 52)}
  <path d="M30 20 C60 14 80 40 70 70 C60 92 30 88 26 66Z" fill="#ffd23a" stroke="${INK}" stroke-width="4"/>
  <path d="M38 34 C52 32 62 46 58 62" fill="none" stroke="#fff8c8" stroke-width="5"/>
  <path d="M26 66 L18 88 L30 80" fill="none" stroke="${INK}" stroke-width="5"/>
  <circle cx="50" cy="14" r="6" fill="#ffffff" stroke="${INK}" stroke-width="3"/>
  ${sparkle(88, 24, 6, '#ffffff')}${sparkle(12, 40, 5, '#ffffff')}`)
const baitMagic = svg(`
  ${aura('#ecdcff', 44, 54)}
  <path d="M50 10 L72 42 L50 92 L28 42Z" fill="#b48aff" stroke="${INK}" stroke-width="4"/>
  <path d="M28 42 L72 42 M50 10 L42 42 L50 92 L58 42Z" fill="none" stroke="#e8d8ff" stroke-width="3"/>
  ${sparkle(86, 20, 6, '#ffffff')}${sparkle(14, 74, 5, '#e8d8ff')}`)
const head = (base: string, o: { ears?: string; horn?: string; mane?: string; spots?: string; snout?: string; beak?: boolean } = {}) => svg(`
  ${o.mane ?? ''}
  ${o.ears ?? `<path d="M14 36 L4 24 L22 26Z M86 36 L96 24 L78 26Z" fill="${base}" stroke="${INK}" stroke-width="4"/>`}
  ${o.horn ?? ''}
  <path d="M50 14 C76 14 86 34 86 54 C86 80 70 94 50 94 C30 94 14 80 14 54 C14 34 24 14 50 14Z" fill="${base}" stroke="${INK}" stroke-width="4"/>
  ${o.spots ?? ''}
  ${o.beak ? '<path d="M36 62 L64 62 L50 86Z" fill="#ffb63a" stroke="' + INK + '" stroke-width="4"/>' : `<path d="M28 66 C28 56 72 56 72 66 C72 82 28 82 28 66Z" fill="${o.snout ?? '#ffc8c8'}" stroke="${INK}" stroke-width="4"/><circle cx="42" cy="68" r="3" fill="${INK}"/><circle cx="58" cy="68" r="3" fill="${INK}"/>`}
  ${faceS(50, 46, 0.75)}`)
const animalCow = head('#ffffff', { spots: '<path d="M60 18 C76 20 84 34 80 44 C70 44 60 34 60 18Z M18 46 C26 40 34 46 30 56 C22 58 16 54 18 46Z" fill="#4a3038"/>', horn: '<path d="M26 22 L18 6 L32 16Z M74 22 L82 6 L68 16Z" fill="#fff0c8" stroke="' + INK + '" stroke-width="3"/>' })
const animalSheep = head('#fff0e0', { mane: '<path d="M12 40 C2 30 10 10 26 14 C30 0 54 0 58 10 C70 0 92 10 86 26 C100 34 94 56 84 56 L16 56 C4 56 2 44 12 40Z" fill="#ffffff" stroke="' + INK + '" stroke-width="4"/>', snout: '#ffd8c0' })
const animalGoat = head('#e8d4b0', { horn: '<path d="M30 20 C20 8 10 12 8 22 M70 20 C80 8 90 12 92 22" fill="none" stroke="' + INK + '" stroke-width="10"/><path d="M30 20 C20 8 10 12 8 22 M70 20 C80 8 90 12 92 22" fill="none" stroke="#a08060" stroke-width="4"/>', snout: '#f4e4c8', spots: '<path d="M42 84 L50 98 L58 84Z" fill="#fff8e8" stroke="' + INK + '" stroke-width="3"/>' })
const animalUnicorn = head('#ffffff', { horn: '<path d="M44 18 L50 -4 L56 18Z" fill="#ffd84a" stroke="' + INK + '" stroke-width="3"/>', mane: '<path d="M70 14 C90 20 96 44 90 64 M76 20 C92 34 92 52 84 70" fill="none" stroke="#ff9ad0" stroke-width="10"/><path d="M80 24 C90 40 88 56 80 74" fill="none" stroke="#7cc0ff" stroke-width="6"/>', snout: '#ffe0ec' })
const animalGriffin = head('#ffcc4a', { beak: true, ears: '<path d="M18 30 L6 8 L30 20Z M82 30 L94 8 L70 20Z" fill="#e8962a" stroke="' + INK + '" stroke-width="4"/>', spots: '<path d="M20 74 C30 84 40 90 50 90 C60 90 70 84 80 74 L80 92 L20 92Z" fill="#fff0c8"/>' })

export const SPRITES = {
  carp, carp_ripe: carpRipe, carp_top: carpTop, sakura_carp: carpSakura, dragon_carp: carpDragon,
  trout, trout_ripe: troutRipe, trout_top: troutTop, falls_trout: troutFalls, moon_trout: troutMoon,
  salmon, salmon_ripe: salmonRipe, salmon_top: salmonTop, maple_salmon: salmonMaple, gold_salmon: salmonGold,
  smelt, smelt_ripe: smeltRipe, smelt_top: smeltTop, aurora_smelt: smeltAurora, star_smelt: smeltStar,
  merfish, merfish_ripe: merfishRipe, merfish_top: merfishTop, siren_fish: merfishSiren, mermaid_fish: merfishMermaid,
  seadrake, seadrake_ripe: seadrakeRipe, seadrake_top: seadrakeTop, storm_drake: seadrakeStorm, leviathan: seadrakeLeviathan,
  goldfish, goldfish_ripe: goldfishRipe, goldfish_top: goldfishTop, veil_goldfish: goldfishVeil, phoenix_goldfish: goldfishPhoenix,
  catfish, catfish_ripe: catfishRipe, catfish_top: catfishTop, thunder_catfish: catfishThunder, king_catfish: catfishKing,
  eel, eel_ripe: eelRipe, eel_top: eelTop, spark_eel: eelSpark, dragon_eel: eelDragon,
  puffer, puffer_ripe: pufferRipe, puffer_top: pufferTop, balloon_puffer: pufferBalloon, moon_puffer: pufferMoon,
  seahorse, seahorse_ripe: seahorseRipe, seahorse_top: seahorseTop, coral_seahorse: seahorseCoral, sea_knight: seahorseKnight,
  jellyfish: jelly, jellyfish_ripe: jellyRipe, jellyfish_top: jellyTop, lantern_jelly: jellyLantern, galaxy_jelly: jellyGalaxy,
  octopus: octo, octopus_ripe: octoRipe, octopus_top: octoTop, ink_master: octoInk, kraken_baby: octoKraken,
  ray, ray_ripe: rayRipe, ray_top: rayTop, night_ray: rayNight, sky_ray: raySky,
  angler, angler_ripe: anglerRipe, angler_top: anglerTop, lamp_angler: anglerLamp, abyss_angler: anglerAbyss,
  sunfish, sunfish_ripe: sunfishRipe, sunfish_top: sunfishTop, sun_sunfish: sunfishSun, saint_sunfish: sunfishSaint,
  shark, shark_ripe: sharkRipe, shark_top: sharkTop, hammer_shark: sharkHammer, megalodon: sharkMega,
  mermaid, mermaid_ripe: mermaidRipe, mermaid_top: mermaidTop, pearl_mermaid: mermaidPearl, sea_queen: mermaidQueen,
  milk, milk_ripe: milkRipe, milk_top: milkTop, cloud_milk: milkCloud, star_cream: starCream,
  wool, wool_ripe: woolRipe, wool_top: woolTop, cloud_wool: woolCloud, golden_fleece: woolGolden,
  goatmilk, goatmilk_ripe: goatmilkRipe, goatmilk_top: goatmilkTop, herb_cheese: herbCheese, ancient_cheese: ancientCheese,
  mane, mane_ripe: maneRipe, mane_top: maneTop, moon_mane: maneMoon, dream_mane: maneDream,
  feather, feather_ripe: featherRipe, feather_top: featherTop, storm_feather: featherStorm, sun_feather: featherSun,
  fishery: trap, ranch: barn, hay, bait_worm: baitWorm, bait_shiny: baitShiny, bait_magic: baitMagic,
  animal_cow: animalCow, animal_sheep: animalSheep, animal_goat: animalGoat, animal_unicorn: animalUnicorn, animal_griffin: animalGriffin,
  cherry,
  peach,
  apple,
  mandarin,
  orchard: orchardTree,
  cherry_ripe: cherryRipe,
  cherry_top: cherryTop,
  sakura_cherry: cherrySakura,
  twinstar_cherry: cherryTwinstar,
  peach_ripe: peachRipe,
  peach_top: peachTop,
  cloud_peach: peachCloud,
  fairy_peach: peachFairy,
  apple_ripe: appleRipe,
  apple_top: appleTop,
  rainbow_apple: appleRainbow,
  eternal_apple: appleEternal,
  mandarin_ripe: mandarinRipe,
  mandarin_top: mandarinTop,
  snow_mandarin: mandarinSnow,
  sun_mandarin: mandarinSun,
  apricot, plum, pear, persimmon, lemon,
  apricot_ripe: apricotRipe, apricot_top: apricotTop, honey_apricot: apricotHoney, moon_apricot: apricotMoon,
  plum_ripe: plumRipe, plum_top: plumTop, dew_plum: plumDew, starnight_plum: plumStarnight,
  pear_ripe: pearRipe, pear_top: pearTop, fullmoon_pear: pearFullmoon, golden_pear: pearGolden,
  persimmon_ripe: persimmonRipe, persimmon_top: persimmonTop, hongsi_persimmon: persimmonHongsi, thousand_persimmon: persimmonThousand,
  lemon_ripe: lemonRipe, lemon_top: lemonTop, sugar_lemon: lemonSugar, thunder_lemon: lemonThunder,
  shop: shop,
  egg: egg,
  npc_anon: anon,
  deco_fence: fence,
  deco_flowerbed: flowerbed,
  deco_scarecrow: scarecrow,
  deco_lamp: lamp,
  deco_fountain: fountain,
  potato,
  moon_potato: moonPotato,
  wheat,
  star_wheat: starWheat,
  turnip,
  dragon_turnip: dragonTurnip,
  mana_mushroom: manaMushroom,
  sprout,
  seeds: seedPile,
  hoe,
  sickle,
  water,
  bag,
  book,
  scroll,
  grass,
  farmer,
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
  tomato,
  tomato_ripe: tomatoRipe,
  tomato_top: tomatoTop,
  sunrise_tomato: tomatoSunrise,
  star_tomato: tomatoStar,
  eggplant,
  eggplant_ripe: eggplantRipe,
  eggplant_top: eggplantTop,
  night_eggplant: eggplantNight,
  abyss_eggplant: eggplantAbyss,
  sweetpotato: sweetPotato,
  sweetpotato_ripe: sweetPotatoRipe,
  sweetpotato_top: sweetPotatoHoney,
  roast_sweetpotato: sweetPotatoRoast,
  lava_sweetpotato: sweetPotatoLava,
  watermelon,
  watermelon_ripe: watermelonRipe,
  watermelon_top: watermelonHoney,
  frost_watermelon: watermelonFrost,
  giant_watermelon: watermelonGiant,
  grape,
  grape_ripe: grapeRipe,
  grape_top: grapeShine,
  wine_grape: grapeWine,
  millennium_grape: grapeMillennium,
  sprout_tomato: sproutTomato,
  sprout_eggplant: sproutEggplant,
  sprout_sweetpotato: sproutSweetPotato,
  sprout_watermelon: sproutWatermelon,
  sprout_grape: sproutGrape,
} as const


/* ---------- 별장 가구 (furn_*) ---------- */
// 1칸 가구는 24px, 2칸 (가로 2 · 2×2) 가구는 48px 로 찍는다. 위에서 비스듬히 내려다본 모습, 밑동이 그림 아래쪽.
const WOOD_D = '#8a5a30'
const WOOD_L = '#c08a50'
const furnFlowerbed = svg(`
  <path d="M10 62 L90 62 L84 92 L16 92Z" fill="${WOOD_L}" stroke="${INK}" stroke-width="4"/>
  <path d="M10 62 L90 62 L88 70 L12 70Z" fill="${WOOD_D}"/>
  <path d="M22 62 C22 48 30 40 34 34 M50 62 C50 44 50 36 50 26 M76 62 C76 48 70 40 66 34" fill="none" stroke="#5ab84a" stroke-width="5"/>
  <circle cx="34" cy="32" r="9" fill="#ff8ab4" stroke="${INK}" stroke-width="3"/><circle cx="50" cy="24" r="9" fill="#ffe14a" stroke="${INK}" stroke-width="3"/><circle cx="66" cy="32" r="9" fill="#8ac8ff" stroke="${INK}" stroke-width="3"/>
  <circle cx="34" cy="32" r="3" fill="#ffffff"/><circle cx="50" cy="24" r="3" fill="#ffffff"/><circle cx="66" cy="32" r="3" fill="#ffffff"/>`)
const furnBush = svg(`
  <path d="M10 78 C2 56 18 36 36 40 C40 22 66 20 72 38 C92 36 100 62 88 80 C70 94 28 94 10 78Z" fill="#5ab84a" stroke="${INK}" stroke-width="4"/>
  <path d="M24 52 C30 44 40 44 44 50" fill="none" stroke="#8ad86a" stroke-width="5"/>
  <circle cx="36" cy="66" r="5" fill="#e8403c" stroke="${INK}" stroke-width="2.5"/><circle cx="60" cy="56" r="5" fill="#e8403c" stroke="${INK}" stroke-width="2.5"/><circle cx="72" cy="72" r="5" fill="#e8403c" stroke="${INK}" stroke-width="2.5"/>`)
const furnTree = svg(`
  <path d="M44 60 L56 60 L58 94 L42 94Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="4"/>
  <circle cx="50" cy="38" r="32" fill="#4aa84a" stroke="${INK}" stroke-width="4"/>
  <path d="M30 28 C36 18 48 14 58 16" fill="none" stroke="#7ad06a" stroke-width="6"/>
  <circle cx="36" cy="48" r="5" fill="#ff8a3a"/><circle cx="64" cy="40" r="5" fill="#ff8a3a"/>`)
const furnPond = svg(`
  <ellipse cx="50" cy="62" rx="46" ry="30" fill="#c8b8a0" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="50" cy="62" rx="38" ry="23" fill="#5ab4e0"/>
  <path d="M24 56 C34 50 46 52 50 56 M58 70 C66 66 74 68 78 72" fill="none" stroke="#9ad8f8" stroke-width="3"/>
  <ellipse cx="64" cy="58" rx="8" ry="5" fill="#5ab84a" stroke="${INK}" stroke-width="2.5"/><circle cx="66" cy="56" r="3" fill="#ff8ab4"/>
  ${[[8, 56], [16, 80], [86, 54], [80, 82], [50, 92]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="#a8a090" stroke="${INK}" stroke-width="2.5"/>`).join('')}`)
const furnArch = svg(`
  <path d="M12 96 L12 40 C12 6 88 6 88 40 L88 96" fill="none" stroke="${INK}" stroke-width="12"/>
  <path d="M12 96 L12 40 C12 6 88 6 88 40 L88 96" fill="none" stroke="#f4ecdc" stroke-width="6"/>
  ${[[12, 50], [12, 74], [20, 24], [40, 12], [60, 12], [80, 24], [88, 50], [88, 74]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#e84060" stroke="${INK}" stroke-width="2.5"/><circle cx="${x + 6}" cy="${y + 4}" r="4" fill="#5ab84a"/>`).join('')}`)
const furnMatOf = (c0: string) => svg(`
  <path d="M6 66 L80 58 L96 84 L18 94Z" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  ${[0, 1, 2, 3].map((i) => `<path d="M${10 + i * 20} ${66 - i * 2} L${20 + i * 20} ${65 - i * 2} L${30 + i * 20} ${90 - i * 2} L${20 + i * 20} ${91 - i * 2}Z" fill="${c0}"/>`).join('')}
  <path d="M12 76 L88 70" stroke="${c0}" stroke-width="6"/>`)
const furnMat = furnMatOf('#e8503c')
const furnBasket = svg(`
  <path d="M22 44 C22 16 78 16 78 44" fill="none" stroke="${INK}" stroke-width="8"/><path d="M22 44 C22 16 78 16 78 44" fill="none" stroke="${WOOD_L}" stroke-width="4"/>
  <path d="M12 44 L88 44 L80 90 L20 90Z" fill="#d8a860" stroke="${INK}" stroke-width="4"/>
  <path d="M16 56 L84 56 M18 70 L82 70" stroke="#a87838" stroke-width="3"/>
  <path d="M30 44 L70 44 L66 52 L34 52Z" fill="#e8503c"/>`)
const furnParasolOf = (c0: string) => svg(`
  <path d="M48 30 L52 30 L52 92 L48 92Z" fill="${INK}"/>
  <path d="M4 40 C14 8 86 8 96 40Z" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <path d="M4 40 C10 22 26 12 36 10 L28 40Z M64 10 C74 12 90 22 96 40 L72 40Z" fill="${c0}"/>
  <ellipse cx="50" cy="94" rx="14" ry="4" fill="#a8a090" stroke="${INK}" stroke-width="2.5"/>`)
const furnParasol = furnParasolOf('#3a9ae8')

const furnTable = svg(`
  <ellipse cx="50" cy="44" rx="42" ry="18" fill="${WOOD_L}" stroke="${INK}" stroke-width="4"/>
  <path d="M10 46 C10 56 90 56 90 46" fill="${WOOD_D}" stroke="${INK}" stroke-width="3"/>
  <path d="M44 56 L56 56 L54 90 L46 90Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="3.5"/>
  <ellipse cx="50" cy="92" rx="18" ry="5" fill="${WOOD_D}" stroke="${INK}" stroke-width="3"/>
  <circle cx="40" cy="40" r="6" fill="#ffffff" stroke="${INK}" stroke-width="2"/><circle cx="62" cy="42" r="5" fill="#ffd24a" stroke="${INK}" stroke-width="2"/>`)
const furnChair = svg(`
  <path d="M24 10 L76 10 L76 54 L24 54Z" fill="${WOOD_L}" stroke="${INK}" stroke-width="4"/>
  <path d="M32 18 L68 18 M32 30 L68 30" stroke="${WOOD_D}" stroke-width="4"/>
  <path d="M16 54 L84 54 L80 68 L20 68Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="4"/>
  <path d="M22 68 L28 68 L28 94 L22 94Z M72 68 L78 68 L78 94 L72 94Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="3"/>`)
const furnHammock = svg(`
  <path d="M8 30 L14 30 L14 96 L8 96Z M86 30 L92 30 L92 96 L86 96Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M14 40 C30 78 70 78 86 40 C70 62 30 62 14 40Z" fill="#ffd86a" stroke="${INK}" stroke-width="4"/>
  <path d="M24 52 C40 66 60 66 76 52" fill="none" stroke="#e8503c" stroke-width="4"/>
  ${[[8, 26], [92, 26]].map(([x, y]) => `<circle cx="${x + 3}" cy="${y}" r="12" fill="#4aa84a" stroke="${INK}" stroke-width="3"/>`).join('')}`)
const furnBenchOf = (c0: string, c1: string) => svg(`
  <path d="M8 44 L92 44 L92 60 L8 60Z" fill="${c0}" stroke="${INK}" stroke-width="4"/>
  <path d="M8 50 L92 50" stroke="${c1}" stroke-width="3"/>
  <path d="M4 64 L96 64 L92 76 L8 76Z" fill="${c1}" stroke="${INK}" stroke-width="4"/>
  <path d="M12 76 L18 76 L18 94 L12 94Z M82 76 L88 76 L88 94 L82 94Z" fill="#4a4a54" stroke="${INK}" stroke-width="3"/>`)
const furnBench = furnBenchOf(WOOD_L, WOOD_D)

const furnLamp = svg(`
  <path d="M46 40 L54 40 L54 92 L46 92Z" fill="#4a4a54" stroke="${INK}" stroke-width="3"/>
  <path d="M30 20 L70 20 L64 44 L36 44Z" fill="#ffe88a" stroke="${INK}" stroke-width="4"/>
  <path d="M26 20 L74 20 L50 6Z" fill="#4a4a54" stroke="${INK}" stroke-width="3.5"/>
  <ellipse cx="50" cy="94" rx="14" ry="4" fill="#4a4a54"/>`)
const furnCampfire = svg(`
  <path d="M14 84 L86 70 M14 70 L86 84" stroke="${INK}" stroke-width="14"/><path d="M14 84 L86 70 M14 70 L86 84" stroke="${WOOD_D}" stroke-width="8"/>
  <path d="M50 74 C28 70 30 46 42 34 C42 46 50 46 50 28 C62 40 72 52 66 64 C64 70 58 74 50 74Z" fill="#ff8a2a" stroke="${INK}" stroke-width="4"/>
  <path d="M50 70 C40 66 42 56 48 50 C50 58 56 56 56 50 C62 58 60 68 50 70Z" fill="#ffe14a"/>
  ${[[20, 90], [40, 94], [60, 94], [80, 90]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="4" fill="#a8a090" stroke="${INK}" stroke-width="2.5"/>`).join('')}`)
const furnSwing = svg(`
  <path d="M10 96 L22 14 L78 14 L90 96" fill="none" stroke="${INK}" stroke-width="10"/><path d="M10 96 L22 14 L78 14 L90 96" fill="none" stroke="${WOOD_D}" stroke-width="5"/>
  <path d="M38 16 L38 70 M62 16 L62 70" stroke="${INK}" stroke-width="3"/>
  <path d="M30 70 L70 70 L68 78 L32 78Z" fill="${WOOD_L}" stroke="${INK}" stroke-width="3.5"/>`)
const furnFountain = svg(`
  <ellipse cx="50" cy="76" rx="44" ry="18" fill="#c8c8d0" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="50" cy="74" rx="36" ry="12" fill="#5ab4e0"/>
  <path d="M42 74 L58 74 L56 40 L44 40Z" fill="#c8c8d0" stroke="${INK}" stroke-width="3.5"/>
  <ellipse cx="50" cy="40" rx="20" ry="7" fill="#c8c8d0" stroke="${INK}" stroke-width="3.5"/>
  <path d="M50 38 C40 20 30 30 28 46 M50 38 C60 20 70 30 72 46 M50 36 L50 10" fill="none" stroke="#9ad8f8" stroke-width="4"/>
  <circle cx="50" cy="10" r="4" fill="#ffffff"/>`)
const furnStatue = svg(`
  <path d="M24 72 L76 72 L80 94 L20 94Z" fill="#c8c8d0" stroke="${INK}" stroke-width="4"/>
  <path d="M38 72 C34 52 36 40 44 34 C38 26 42 12 50 12 C58 12 62 26 56 34 C64 40 66 52 62 72Z" fill="#ffd23a" stroke="${INK}" stroke-width="4"/>
  <path d="M44 20 C46 16 50 16 52 18" fill="none" stroke="#fff4b0" stroke-width="3"/>
  <path d="M40 8 L44 2 L48 8 L52 2 L56 8 L60 2 L60 10 L40 10Z" fill="#ffe14a" stroke="${INK}" stroke-width="2.5"/>`)
const furnGazebo = svg(`
  <path d="M14 46 L20 46 L20 90 L14 90Z M80 46 L86 46 L86 90 L80 90Z M47 50 L53 50 L53 86 L47 86Z" fill="#f4ecdc" stroke="${INK}" stroke-width="3"/>
  <path d="M6 90 L94 90 L90 98 L10 98Z" fill="#c8b8a0" stroke="${INK}" stroke-width="3.5"/>
  <path d="M2 48 L50 10 L98 48Z" fill="#e8603c" stroke="${INK}" stroke-width="4"/>
  <path d="M14 40 L50 16 L86 40" fill="none" stroke="#f08a5a" stroke-width="4"/>
  <circle cx="50" cy="8" r="4" fill="#ffd23a" stroke="${INK}" stroke-width="2.5"/>`)
const furnTub = svg(`
  <ellipse cx="50" cy="66" rx="44" ry="26" fill="${WOOD_L}" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="50" cy="60" rx="36" ry="17" fill="#8ad8f0"/>
  <path d="M10 70 L10 86 M30 78 L30 92 M50 80 L50 94 M70 78 L70 92 M90 70 L90 86" stroke="${WOOD_D}" stroke-width="3"/>
  <path d="M30 40 C24 30 36 26 30 14 M50 38 C44 26 56 22 50 8 M70 40 C64 30 76 26 70 14" fill="none" stroke="#ffffff" stroke-width="4"/>
  <circle cx="60" cy="58" r="5" fill="#ffd23a" stroke="${INK}" stroke-width="2"/>`)
const furnCabinOf = (c0: string, c1: string) => svg(`
  <path d="M12 46 L88 46 L88 94 L12 94Z" fill="#d8a868" stroke="${INK}" stroke-width="4"/>
  ${[56, 66, 76, 86].map((y) => `<path d="M14 ${y} L86 ${y}" stroke="#b88848" stroke-width="2.5"/>`)
.join('')}
  <path d="M42 66 L58 66 L58 94 L42 94Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M20 58 L34 58 L34 72 L20 72Z M66 58 L80 58 L80 72 L66 72Z" fill="#ffe88a" stroke="${INK}" stroke-width="3"/>
  <path d="M2 50 L50 8 L98 50Z" fill="${c0}" stroke="${INK}" stroke-width="4"/>
  <path d="M14 44 L50 14 L86 44" fill="none" stroke="${c1}" stroke-width="4"/>
  <path d="M70 22 L80 22 L80 36 L70 28Z" fill="#c8c8d0" stroke="${INK}" stroke-width="3"/>`)
const furnCabin = furnCabinOf('#5a8ae8', '#8ab0f0')
const furnPath = svg(`
  ${[[26, 34, 18, 12], [70, 40, 16, 11], [34, 72, 17, 12], [74, 80, 15, 10]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#c8c0b0" stroke="${INK}" stroke-width="3.5"/><path d="M${x - rx * 0.5} ${y - ry * 0.3} L${x} ${y - ry * 0.5}" stroke="#e8e0d0" stroke-width="3"/>`).join('')}`)
const furnFence = svg(`
  <path d="M6 44 L94 44 M6 70 L94 70" stroke="${INK}" stroke-width="12"/><path d="M6 44 L94 44 M6 70 L94 70" stroke="${WOOD_L}" stroke-width="6"/>
  ${[16, 50, 84].map((x) => `<path d="M${x - 6} 26 L${x} 18 L${x + 6} 26 L${x + 6} 92 L${x - 6} 92Z" fill="${WOOD_L}" stroke="${INK}" stroke-width="3.5"/>`).join('')}`)

const furnTentOf = (c0: string, c1: string) => svg(`
  <path d="M6 92 L50 14 L94 92Z" fill="${c0}" stroke="${INK}" stroke-width="4"/>
  <path d="M50 14 L74 92 L94 92Z" fill="${c1}"/>
  <path d="M38 92 L50 54 L62 92Z" fill="#4a2a20" stroke="${INK}" stroke-width="3"/>
  <path d="M50 14 L50 6 M50 6 L60 10 L50 13" fill="#ffe14a" stroke="${INK}" stroke-width="2.5"/>
  <path d="M2 94 L98 94" stroke="${INK}" stroke-width="3"/>`)
const furnTent = furnTentOf('#f08a3a', '#c86a2a')

const furnCampChair = svg(`
  <path d="M24 30 L76 30 L72 60 L28 60Z" fill="#3a9ae8" stroke="${INK}" stroke-width="4"/>
  <path d="M30 40 L70 40" stroke="#7ac0f8" stroke-width="4"/>
  <path d="M18 60 L82 60 L76 72 L24 72Z" fill="#2a7ac8" stroke="${INK}" stroke-width="4"/>
  <path d="M24 72 L40 94 M76 72 L60 94 M40 72 L24 94 M60 72 L76 94" stroke="#4a4a54" stroke-width="4"/>`)
const furnGrill = svg(`
  <path d="M14 40 L86 40 C86 66 14 66 14 40Z" fill="#3a3a44" stroke="${INK}" stroke-width="4"/>
  <path d="M18 38 L82 38" stroke="#c8c8d0" stroke-width="4"/>
  <path d="M28 34 C34 26 40 30 42 34 M54 34 C60 24 68 28 70 34" fill="none" stroke="#e8503c" stroke-width="5"/>
  <path d="M30 60 L22 94 M70 60 L78 94 M50 62 L50 94" stroke="#4a4a54" stroke-width="4"/>
  <path d="M40 22 C36 14 44 12 40 4 M60 22 C56 14 64 12 60 4" fill="none" stroke="#ffffff" stroke-width="3"/>`)
const furnLights = svg(`
  <path d="M8 24 L14 24 L14 96 L8 96Z M86 24 L92 24 L92 96 L86 96Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="3"/>
  <path d="M14 30 C40 56 60 56 86 30" fill="none" stroke="${INK}" stroke-width="2.5"/>
  ${[[22, 38, '#ff5a5a'], [34, 46, '#ffe14a'], [46, 50, '#5ad85a'], [58, 50, '#3ab8ff'], [70, 46, '#ff6ad8'], [80, 38, '#ffb02e']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}" stroke="${INK}" stroke-width="2"/>`).join('')}`)
const furnSlide = svg(`
  <path d="M10 94 L10 26 L30 26 L30 94" fill="none" stroke="${INK}" stroke-width="8"/><path d="M10 94 L10 26 L30 26 L30 94" fill="none" stroke="#e8503c" stroke-width="4"/>
  <path d="M12 40 L28 40 M12 56 L28 56 M12 72 L28 72" stroke="#e8503c" stroke-width="4"/>
  <path d="M30 26 C60 30 70 80 96 88 L90 96 C62 86 56 40 30 38Z" fill="#ffd23a" stroke="${INK}" stroke-width="4"/>`)
const furnSeesaw = svg(`
  <path d="M40 94 L50 62 L60 94Z" fill="#e8503c" stroke="${INK}" stroke-width="4"/>
  <path d="M4 74 L96 50 L98 58 L6 82Z" fill="#3ab8ff" stroke="${INK}" stroke-width="4"/>
  <path d="M14 70 L14 60 M86 54 L86 44" stroke="#4a4a54" stroke-width="5"/>`)
const furnSandbox = svg(`
  <path d="M6 50 L94 50 L94 92 L6 92Z" fill="${WOOD_L}" stroke="${INK}" stroke-width="4"/>
  <path d="M14 56 L86 56 L86 84 L14 84Z" fill="#f0d898"/>
  <path d="M30 76 C30 62 46 62 46 76Z" fill="#e8c878" stroke="${INK}" stroke-width="2.5"/>
  <path d="M64 62 L72 74 L60 76Z" fill="#e8503c" stroke="${INK}" stroke-width="2.5"/><path d="M68 66 L76 58" stroke="#4a4a54" stroke-width="3"/>`)
const furnPool = svg(`
  <path d="M6 40 L94 40 L94 94 L6 94Z" fill="#e8e0d0" stroke="${INK}" stroke-width="4"/>
  <path d="M14 48 L86 48 L86 86 L14 86Z" fill="#4ac8f0"/>
  <path d="M20 60 C30 54 40 66 50 60 C60 54 70 66 80 60 M20 74 C30 68 40 80 50 74 C60 68 70 80 80 74" fill="none" stroke="#a8ecff" stroke-width="3"/>
  <circle cx="66" cy="66" r="8" fill="#ff8ab4" stroke="${INK}" stroke-width="2.5"/><circle cx="66" cy="66" r="3" fill="#4ac8f0"/>
  <path d="M84 30 L84 52 M92 30 L92 52 M84 38 L92 38 M84 46 L92 46" stroke="#c8c8d0" stroke-width="3"/>`)
const furnBeachChair = svg(`
  <path d="M10 70 L60 40 L66 48 L18 78Z" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <path d="M16 66 L60 40 L62 44 L18 70Z M24 72 L64 46" stroke="#e8503c" stroke-width="5"/>
  <path d="M18 78 L92 78 L88 86 L16 86Z" fill="#ffffff" stroke="${INK}" stroke-width="3.5"/>
  <path d="M22 86 L22 96 M84 86 L84 96" stroke="${WOOD_D}" stroke-width="4"/>
  <circle cx="84" cy="62" r="7" fill="#ffd23a" stroke="${INK}" stroke-width="2"/>`)
const furnSurf = svg(`
  <path d="M44 6 C64 20 64 80 50 96 C36 80 30 20 44 6Z" fill="#3ab8ff" stroke="${INK}" stroke-width="4"/>
  <path d="M46 14 C54 30 54 70 48 88" fill="none" stroke="#ffffff" stroke-width="4"/>
  <path d="M40 40 L58 44" stroke="#ffd23a" stroke-width="4"/>`)
const furnSunflower = svg(`
  <path d="M50 40 L50 94" stroke="#4a9a3a" stroke-width="6"/>
  <path d="M50 70 C38 62 30 66 26 72 C34 76 44 74 50 70Z" fill="#5ab84a" stroke="${INK}" stroke-width="2.5"/>
  ${Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return `<ellipse cx="${50 + Math.cos(a) * 18}" cy="${30 + Math.sin(a) * 18}" rx="8" ry="5" transform="rotate(${(i * 36)} ${50 + Math.cos(a) * 18} ${30 + Math.sin(a) * 18})" fill="#ffd23a" stroke="${INK}" stroke-width="2"/>` }).join('')}
  <circle cx="50" cy="30" r="12" fill="#7a4a20" stroke="${INK}" stroke-width="3"/>`)
const furnTulips = svg(`
  ${[[24, '#ff5a7a'], [50, '#ffe14a'], [76, '#c86af0']].map(([x, c]) => `<path d="M${x} 50 L${x} 92" stroke="#4a9a3a" stroke-width="5"/><path d="M${Number(x) - 10} 34 L${Number(x) - 10} 50 C${Number(x) - 10} 58 ${Number(x) + 10} 58 ${Number(x) + 10} 50 L${Number(x) + 10} 34 L${Number(x) + 5} 42 L${x} 34 L${Number(x) - 5} 42Z" fill="${c}" stroke="${INK}" stroke-width="3"/>`).join('')}
  <path d="M10 92 L90 92" stroke="#7a5a3a" stroke-width="6"/>`)
const furnMushroom = svg(`
  <path d="M40 60 L60 60 L62 94 L38 94Z" fill="#fff4e0" stroke="${INK}" stroke-width="4"/>
  <path d="M8 62 C8 20 92 20 92 62Z" fill="#e8403c" stroke="${INK}" stroke-width="4"/>
  <circle cx="32" cy="42" r="7" fill="#ffffff"/><circle cx="58" cy="34" r="6" fill="#ffffff"/><circle cx="74" cy="50" r="5" fill="#ffffff"/>`)
const furnStoneLantern = svg(`
  <path d="M30 86 L70 86 L74 96 L26 96Z" fill="#a8a8a8" stroke="${INK}" stroke-width="3.5"/>
  <path d="M42 60 L58 60 L58 86 L42 86Z" fill="#b8b8b8" stroke="${INK}" stroke-width="3.5"/>
  <path d="M28 34 L72 34 L68 60 L32 60Z" fill="#c8c8c8" stroke="${INK}" stroke-width="3.5"/>
  <path d="M42 40 L58 40 L58 54 L42 54Z" fill="#ffe88a"/>
  <path d="M18 34 L50 12 L82 34Z" fill="#9a9a9a" stroke="${INK}" stroke-width="3.5"/>`)
const furnBirdhouse = svg(`
  <path d="M46 56 L54 56 L54 96 L46 96Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="3"/>
  <path d="M24 30 L76 30 L76 62 L24 62Z" fill="#f4c070" stroke="${INK}" stroke-width="4"/>
  <circle cx="50" cy="44" r="7" fill="#4a2a20"/>
  <path d="M16 32 L50 8 L84 32Z" fill="#e8503c" stroke="${INK}" stroke-width="4"/>
  <circle cx="70" cy="22" r="6" fill="#3ab8ff" stroke="${INK}" stroke-width="2"/>`)
const furnBonsai = svg(`
  <path d="M24 72 L76 72 L70 94 L30 94Z" fill="#5a8ae8" stroke="${INK}" stroke-width="4"/>
  <path d="M50 72 C46 60 58 52 52 40" fill="none" stroke="${INK}" stroke-width="9"/><path d="M50 72 C46 60 58 52 52 40" fill="none" stroke="${WOOD_D}" stroke-width="5"/>
  <ellipse cx="38" cy="38" rx="20" ry="12" fill="#4a9a4a" stroke="${INK}" stroke-width="3.5"/>
  <ellipse cx="64" cy="30" rx="18" ry="11" fill="#5ab84a" stroke="${INK}" stroke-width="3.5"/>`)
const furnCherry = svg(`
  <path d="M44 56 L56 56 L58 96 L42 96Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="4"/>
  <circle cx="50" cy="34" r="32" fill="#ffb8d0" stroke="${INK}" stroke-width="4"/>
  <path d="M28 24 C34 14 46 10 56 12" fill="none" stroke="#ffe0ea" stroke-width="6"/>
  ${[[34, 40], [62, 30], [56, 50], [40, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#ff7aa8"/>`).join('')}`)
const furnMaple = svg(`
  <path d="M44 56 L56 56 L58 96 L42 96Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="4"/>
  <circle cx="50" cy="34" r="32" fill="#e8603c" stroke="${INK}" stroke-width="4"/>
  <path d="M28 24 C34 14 46 10 56 12" fill="none" stroke="#ffa060" stroke-width="6"/>
  ${[[34, 40], [62, 30], [56, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#ffd23a"/>`).join('')}`)
const furnSnowman = svg(`
  <circle cx="50" cy="70" r="24" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <circle cx="50" cy="34" r="17" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <path d="M34 22 L66 22 L62 10 L38 10Z" fill="#3a3a44" stroke="${INK}" stroke-width="3"/>
  <path d="M50 38 L66 42 L50 42Z" fill="#ff8a2a"/>
  <path d="M30 48 L70 48" stroke="#e8503c" stroke-width="6"/>
  <circle cx="44" cy="32" r="2.5" fill="${INK}"/><circle cx="56" cy="32" r="2.5" fill="${INK}"/>`)
const furnXmasTree = svg(`
  <path d="M44 84 L56 84 L56 96 L44 96Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="3"/>
  <path d="M50 8 L80 50 L66 50 L88 84 L12 84 L34 50 L20 50Z" fill="#2a8a4a" stroke="${INK}" stroke-width="4"/>
  ${[[40, 40, '#ff5a5a'], [60, 56, '#ffe14a'], [36, 70, '#3ab8ff'], [64, 74, '#ff6ad8'], [50, 60, '#ffffff']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}" stroke="${INK}" stroke-width="2"/>`).join('')}
  <path d="M50 2 L54 10 L62 10 L56 15 L58 23 L50 18 L42 23 L44 15 L38 10 L46 10Z" fill="#ffd23a" stroke="${INK}" stroke-width="2"/>`)
const furnPumpkin = svg(`
  <ellipse cx="50" cy="66" rx="40" ry="28" fill="#ff8a2a" stroke="${INK}" stroke-width="4"/>
  <path d="M36 42 C30 56 30 78 36 92 M64 42 C70 56 70 78 64 92" fill="none" stroke="#d86a1a" stroke-width="3"/>
  <path d="M46 40 L50 24 L56 26 L54 40Z" fill="#5a8a2a" stroke="${INK}" stroke-width="2.5"/>
  <path d="M30 58 L40 52 L42 62Z M70 58 L60 52 L58 62Z M34 74 L42 80 L50 74 L58 80 L66 74 L60 84 L40 84Z" fill="#ffe14a"/>`)
const furnDoghouse = svg(`
  <path d="M16 46 L84 46 L84 94 L16 94Z" fill="#c8863a" stroke="${INK}" stroke-width="4"/>
  <path d="M38 62 C38 50 62 50 62 62 L62 94 L38 94Z" fill="#3a2418" stroke="${INK}" stroke-width="3"/>
  <path d="M8 50 L50 14 L92 50Z" fill="#e8503c" stroke="${INK}" stroke-width="4"/>
  <path d="M40 36 L60 36 L60 44 L40 44Z" fill="#fff4e0" stroke="${INK}" stroke-width="2"/>
  <ellipse cx="74" cy="92" rx="10" ry="4" fill="#5a8ae8" stroke="${INK}" stroke-width="2"/>`)
const furnIceCream = svg(`
  <path d="M8 46 L80 46 L80 84 L8 84Z" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <path d="M8 56 L80 56" stroke="#ff8ab4" stroke-width="6"/>
  <circle cx="22" cy="88" r="7" fill="#4a4a54" stroke="${INK}" stroke-width="2.5"/><circle cx="66" cy="88" r="7" fill="#4a4a54" stroke="${INK}" stroke-width="2.5"/>
  <path d="M80 60 L94 48" stroke="#4a4a54" stroke-width="4"/>
  <path d="M10 46 C10 14 78 14 78 46Z" fill="#ff8ab4" stroke="${INK}" stroke-width="4"/>
  <path d="M28 46 C28 18 60 18 60 46" fill="none" stroke="#ffffff" stroke-width="6"/>
  <path d="M40 76 L48 64 L56 76Z" fill="#f0c070" stroke="${INK}" stroke-width="2"/><circle cx="48" cy="62" r="6" fill="#8ad8f0" stroke="${INK}" stroke-width="2"/>`)
const furnWell = svg(`
  <path d="M14 56 L86 56 L86 92 L14 92Z" fill="#a8a8a8" stroke="${INK}" stroke-width="4"/>
  <path d="M14 68 L86 68 M14 80 L86 80 M40 56 L40 68 M64 68 L64 80 M30 80 L30 92 M70 80 L70 92" stroke="#7a7a7a" stroke-width="2.5"/>
  <path d="M18 56 L22 20 M82 56 L78 20" stroke="${INK}" stroke-width="7"/><path d="M18 56 L22 20 M82 56 L78 20" stroke="${WOOD_D}" stroke-width="3.5"/>
  <path d="M10 24 L50 4 L90 24Z" fill="#e8603c" stroke="${INK}" stroke-width="4"/>
  <path d="M46 24 L46 44 L56 44 L56 24" fill="#5ab4e0" stroke="${INK}" stroke-width="2.5"/>`)
const furnWindmill = svg(`
  <path d="M38 40 L62 40 L68 96 L32 96Z" fill="#f4ecdc" stroke="${INK}" stroke-width="4"/>
  <path d="M44 74 L56 74 L56 96 L44 96Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="3"/>
  <path d="M34 42 L50 26 L66 42Z" fill="#e8503c" stroke="${INK}" stroke-width="3.5"/>
  <path d="M50 34 L18 6 L12 14Z M50 34 L82 6 L88 14Z M50 34 L22 62 L14 56Z M50 34 L78 62 L86 56Z" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
  <circle cx="50" cy="34" r="4" fill="#ffd23a" stroke="${INK}" stroke-width="2"/>`)
const furnBalloon = svg(`
  <path d="M50 4 C82 4 92 30 80 52 C72 64 62 68 58 72 L42 72 C38 68 28 64 20 52 C8 30 18 4 50 4Z" fill="#ff5a5a" stroke="${INK}" stroke-width="4"/>
  <path d="M50 4 C62 20 62 56 56 72 M50 4 C38 20 38 56 44 72" fill="none" stroke="#ffe14a" stroke-width="6"/>
  <path d="M42 72 L38 82 M58 72 L62 82" stroke="${INK}" stroke-width="2.5"/>
  <path d="M34 82 L66 82 L62 96 L38 96Z" fill="${WOOD_L}" stroke="${INK}" stroke-width="3.5"/>`)

const furnCabinV1 = furnCabinOf('#e8503c', '#f08a6a')
const furnCabinV2 = furnCabinOf('#4aa84a', '#7ad06a')
const furnTentV1 = furnTentOf('#4aa84a', '#2a8a3a')
const furnTentV2 = furnTentOf('#3a9ae8', '#2a6ac8')
const furnParasolV1 = furnParasolOf('#e8503c')
const furnParasolV2 = furnParasolOf('#ffd23a')
const furnMatV1 = furnMatOf('#3a9ae8')
const furnMatV2 = furnMatOf('#4aa84a')
const furnBenchV1 = furnBenchOf('#f4f0e8', '#c8c0b0')
const furnBenchV2 = furnBenchOf('#5a9ad8', '#3a6aa8')

/* ---------- 오두막 실내 가구 ---------- */
const furnBed = svg(`
  <path d="M6 40 L20 40 L20 92 L6 92Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M20 56 L94 56 L94 88 L20 88Z" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
  <path d="M44 56 L94 56 L94 88 L44 88Z" fill="#8ab8f0" stroke="${INK}" stroke-width="3"/>
  <path d="M22 50 L42 50 L42 64 L22 64Z" fill="#fff4e0" stroke="${INK}" stroke-width="3"/>
  <path d="M20 88 L24 96 M90 88 L90 96" stroke="${WOOD_D}" stroke-width="4"/>`)
const furnSofa = svg(`
  <path d="M10 40 L90 40 L90 66 L10 66Z" fill="#e8803a" stroke="${INK}" stroke-width="4"/>
  <path d="M4 52 L16 52 L16 86 L4 86Z M84 52 L96 52 L96 86 L84 86Z" fill="#d06a2a" stroke="${INK}" stroke-width="3.5"/>
  <path d="M16 64 L84 64 L84 84 L16 84Z" fill="#f09a5a" stroke="${INK}" stroke-width="3.5"/>
  <path d="M50 64 L50 84" stroke="#d06a2a" stroke-width="3"/>
  <path d="M12 86 L16 94 M88 86 L84 94" stroke="${WOOD_D}" stroke-width="4"/>`)
const furnRug = svg(`
  <ellipse cx="50" cy="66" rx="46" ry="26" fill="#c86a8a" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="50" cy="66" rx="34" ry="18" fill="#f0a8c0"/>
  <ellipse cx="50" cy="66" rx="20" ry="10" fill="#ffffff"/>`)
const furnBookshelf = svg(`
  <path d="M14 6 L86 6 L86 96 L14 96Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="4"/>
  ${[14, 42, 70].map((y) => `<path d="M20 ${y} L80 ${y} L80 ${y + 22} L20 ${y + 22}Z" fill="#5a3a20"/>` + [24, 34, 44, 56, 66].map((x, i) => `<path d="M${x} ${y + 4 + (i % 2) * 3} L${x + 8} ${y + 4 + (i % 2) * 3} L${x + 8} ${y + 22} L${x} ${y + 22}Z" fill="${['#e8503c', '#3a9ae8', '#ffd23a', '#4aa84a', '#c86af0'][i]}"/>`).join('')).join('')}`)
const furnFireplace = svg(`
  <path d="M6 30 L94 30 L94 94 L6 94Z" fill="#b86a4a" stroke="${INK}" stroke-width="4"/>
  ${[42, 56, 70, 84].map((y) => `<path d="M8 ${y} L92 ${y}" stroke="#9a5034" stroke-width="2.5"/>`).join('')}
  <path d="M2 22 L98 22 L98 32 L2 32Z" fill="#7a4a30" stroke="${INK}" stroke-width="3.5"/>
  <path d="M28 94 L28 56 C28 42 72 42 72 56 L72 94Z" fill="#2a1810" stroke="${INK}" stroke-width="3.5"/>
  <path d="M50 92 C34 88 38 70 46 62 C46 72 54 70 54 60 C64 70 66 84 50 92Z" fill="#ff8a2a"/><path d="M50 90 C44 86 46 78 50 74 C54 80 56 86 50 90Z" fill="#ffe14a"/>`)
const furnPlant = svg(`
  <path d="M30 64 L70 64 L64 94 L36 94Z" fill="#c8703a" stroke="${INK}" stroke-width="4"/>
  <path d="M50 64 C40 44 22 40 14 46 C26 50 36 56 46 64 M50 64 C60 40 80 34 88 40 C74 46 64 54 54 64 M50 64 C48 40 50 22 52 8 C56 24 56 44 52 64" fill="#4aa84a" stroke="${INK}" stroke-width="3"/>`)
const furnFloorLamp = svg(`
  <path d="M47 34 L53 34 L53 90 L47 90Z" fill="#c8a040" stroke="${INK}" stroke-width="2.5"/>
  <path d="M30 34 L70 34 L62 8 L38 8Z" fill="#fff0b0" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="50" cy="92" rx="16" ry="5" fill="#c8a040" stroke="${INK}" stroke-width="2.5"/>`)
const furnDesk = svg(`
  <path d="M6 44 L94 44 L94 56 L6 56Z" fill="${WOOD_L}" stroke="${INK}" stroke-width="4"/>
  <path d="M60 56 L90 56 L90 92 L60 92Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M66 66 L84 66 M66 80 L84 80" stroke="#c08a50" stroke-width="3"/>
  <path d="M12 56 L18 56 L18 92 L12 92Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="3"/>
  <path d="M24 30 L44 30 L44 44 L24 44Z" fill="#fff4e0" stroke="${INK}" stroke-width="2.5"/><circle cx="72" cy="36" r="7" fill="#e8503c" stroke="${INK}" stroke-width="2"/>`)
const furnWardrobe = svg(`
  <path d="M14 6 L86 6 L86 94 L14 94Z" fill="#c8864a" stroke="${INK}" stroke-width="4"/>
  <path d="M50 10 L50 90" stroke="${INK}" stroke-width="3"/>
  <circle cx="44" cy="52" r="3" fill="#ffd23a"/><circle cx="56" cy="52" r="3" fill="#ffd23a"/>
  <path d="M20 14 L44 14 L44 40 L20 40Z M56 14 L80 14 L80 40 L56 40Z" fill="#d89a5a"/>`)
const furnPiano = svg(`
  <path d="M6 24 L94 24 L94 70 L6 70Z" fill="#2a2a34" stroke="${INK}" stroke-width="4"/>
  <path d="M10 58 L90 58 L90 72 L10 72Z" fill="#ffffff" stroke="${INK}" stroke-width="3"/>
  ${Array.from({ length: 10 }, (_, i) => `<path d="M${16 + i * 7.6} 58 L${20 + i * 7.6} 58 L${20 + i * 7.6} 66 L${16 + i * 7.6} 66Z" fill="#2a2a34"/>`).join('')}
  <path d="M12 72 L16 94 M84 72 L88 94" stroke="#2a2a34" stroke-width="5"/>
  <path d="M30 14 C34 4 42 10 38 18 M60 12 C66 2 72 8 68 16" fill="none" stroke="#ffd23a" stroke-width="3"/>`)
const furnCatBed = svg(`
  <ellipse cx="50" cy="74" rx="40" ry="18" fill="#c86a8a" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="50" cy="70" rx="28" ry="10" fill="#f0a8c0"/>
  <path d="M30 68 C30 52 70 52 70 68Z" fill="#ff9a4a" stroke="${INK}" stroke-width="3"/>
  <path d="M60 56 L64 46 L68 58Z M40 58 L42 48 L48 56Z" fill="#ff9a4a" stroke="${INK}" stroke-width="2.5"/>
  <path d="M44 62 L48 62 M54 62 L58 62" stroke="${INK}" stroke-width="2"/>`)
const furnAquarium = svg(`
  <path d="M10 26 L90 26 L90 80 L10 80Z" fill="#7ad0f0" stroke="${INK}" stroke-width="4"/>
  <path d="M14 30 L86 30" stroke="#c8f0ff" stroke-width="4"/>
  <path d="M30 56 C36 48 46 48 50 56 C46 64 36 64 30 56Z M50 56 L56 50 L56 62Z" fill="#ff8a3a" stroke="${INK}" stroke-width="2"/>
  <path d="M64 74 C60 64 66 58 62 48 M74 74 C76 66 70 60 74 52" fill="none" stroke="#4aa84a" stroke-width="4"/>
  <path d="M10 80 L90 80 L86 94 L14 94Z" fill="${WOOD_D}" stroke="${INK}" stroke-width="3.5"/>`)

/** 별장 가구: [도안, 찍을 크기 px]. */
export const FURNITURE: Record<string, [string, number]> = {
  furn_flowerbed: [furnFlowerbed, 24], furn_bush: [furnBush, 24], furn_tree: [furnTree, 24], furn_pond: [furnPond, 48], furn_arch: [furnArch, 48],
  furn_mat: [furnMat, 48], furn_basket: [furnBasket, 24], furn_parasol: [furnParasol, 24], furn_table: [furnTable, 24], furn_chair: [furnChair, 24],
  furn_hammock: [furnHammock, 48], furn_bench: [furnBench, 48], furn_lamp: [furnLamp, 24], furn_campfire: [furnCampfire, 24], furn_swing: [furnSwing, 48],
  furn_fountain: [furnFountain, 48], furn_statue: [furnStatue, 24], furn_gazebo: [furnGazebo, 48], furn_tub: [furnTub, 48], furn_cabin: [furnCabin, 48],
  furn_path: [furnPath, 24], furn_fence: [furnFence, 24],
  furn_tent: [furnTent, 48], furn_camp_chair: [furnCampChair, 24], furn_grill: [furnGrill, 24], furn_lights: [furnLights, 48],
  furn_slide: [furnSlide, 48], furn_seesaw: [furnSeesaw, 48], furn_sandbox: [furnSandbox, 48], furn_pool: [furnPool, 48],
  furn_beach_chair: [furnBeachChair, 48], furn_surf: [furnSurf, 24], furn_sunflower: [furnSunflower, 24], furn_tulips: [furnTulips, 24],
  furn_mushroom: [furnMushroom, 24], furn_stone_lantern: [furnStoneLantern, 24], furn_birdhouse: [furnBirdhouse, 24], furn_bonsai: [furnBonsai, 24],
  furn_cherry: [furnCherry, 24], furn_maple: [furnMaple, 24], furn_snowman: [furnSnowman, 24], furn_xmas_tree: [furnXmasTree, 24],
  furn_pumpkin: [furnPumpkin, 24], furn_doghouse: [furnDoghouse, 24], furn_icecream: [furnIceCream, 48], furn_well: [furnWell, 24],
  furn_windmill: [furnWindmill, 24], furn_balloon: [furnBalloon, 48],
  // 색 바꾸기 (같은 가구의 다른 색)
  furn_cabin_v1: [furnCabinV1, 48], furn_cabin_v2: [furnCabinV2, 48], furn_tent_v1: [furnTentV1, 48], furn_tent_v2: [furnTentV2, 48],
  furn_parasol_v1: [furnParasolV1, 24], furn_parasol_v2: [furnParasolV2, 24], furn_mat_v1: [furnMatV1, 48], furn_mat_v2: [furnMatV2, 48],
  furn_bench_v1: [furnBenchV1, 48], furn_bench_v2: [furnBenchV2, 48],
  // 오두막 실내
  furn_bed: [furnBed, 48], furn_sofa: [furnSofa, 48], furn_rug: [furnRug, 48], furn_bookshelf: [furnBookshelf, 24], furn_fireplace: [furnFireplace, 48],
  furn_plant: [furnPlant, 24], furn_floor_lamp: [furnFloorLamp, 24], furn_desk: [furnDesk, 24], furn_wardrobe: [furnWardrobe, 24], furn_piano: [furnPiano, 48],
  furn_cat_bed: [furnCatBed, 24], furn_aquarium: [furnAquarium, 24],
}
