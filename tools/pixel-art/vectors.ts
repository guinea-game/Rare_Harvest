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
  <ellipse cx="50" cy="86" rx="40" ry="7" fill="#6b5a3e" opacity="0.25" stroke="none"/>
  <path d="M14 84 C10 68 20 54 34 50 C42 38 62 36 72 48 C84 52 90 66 86 84 C70 92 30 92 14 84Z" fill="#a8a094" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M22 62 C30 52 40 48 48 48 C58 44 66 46 70 52 C60 56 48 60 34 66 C28 68 24 66 22 62Z" fill="#d4ccbe"/>
  <path d="M62 58 C72 58 80 64 84 74 C84 80 82 84 78 86 C74 74 68 66 62 58Z" fill="#7e766c"/>
  <path d="M30 56 C36 52 42 50 48 50" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.75" stroke-linecap="round"/>
  <path d="M48 60 L54 68 L50 76 M36 72 L42 70" fill="none" stroke="#6a6258" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M40 46 C42 40 50 38 54 42 C50 42 46 44 40 46Z" fill="#7cb85a" stroke="${INK}" stroke-width="2.5"/>
  <path d="M64 88 C62 78 70 72 78 74 C86 77 88 86 82 90 C76 92 68 92 64 88Z" fill="#c4bcae" stroke="${INK}" stroke-width="3.5"/>
  <path d="M68 80 C70 77 74 76 76 77" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.7"/>
  <path d="M12 90 C10 84 16 80 22 82 C26 84 26 90 22 92 C18 93 14 92 12 90Z" fill="#968e82" stroke="${INK}" stroke-width="3"/>`)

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
const egg = svg(`
  <path d="M12 86 C20 78 80 78 88 86 C86 94 14 94 12 86Z" fill="#d8b060" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M18 84 L30 90 M34 82 L42 90 M56 82 L60 90 M70 82 L80 90" fill="none" stroke="#a87c38" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M50 6 C72 6 86 40 86 58 C86 78 70 88 50 88 C30 88 14 78 14 58 C14 40 28 6 50 6Z" fill="#fff2dc" stroke="${INK}" stroke-width="5"/>
  <path d="M74 42 C82 54 84 70 72 80 C62 86 48 86 40 84 C58 82 72 74 74 58Z" fill="#f0d8b4"/>
  <path d="M34 22 C30 30 26 40 26 50" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="64" cy="62" rx="4" ry="3" fill="#e0b88a"/><ellipse cx="44" cy="72" rx="3.5" ry="2.6" fill="#e0b88a"/><ellipse cx="56" cy="36" rx="3.4" ry="2.6" fill="#e0b88a"/>
  <path d="M10 84 C6 80 8 74 14 76 M90 84 C94 80 92 74 86 76" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <path d="M10 84 C6 80 8 74 14 76 M90 84 C94 80 92 74 86 76" fill="none" stroke="#e8c070" stroke-width="2.4" stroke-linecap="round"/>`)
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
    // 빙어: 가늘고 투명한 몸, 등은 연둣빛 띠, 옆구리에 은빛 줄, 작은 기름지느러미.
    k: 1.5,
    tail: 'M76 50 C86 43 92 40 99 37 C98 46 96 51 95 54 C96 57 97 62 99 71 C92 68 86 64 76 58Z',
    fins: 'M42 44 C44 33 56 32 58 44Z M48 62 C51 71 57 71 59 62Z M66 44 C68 40 72 40 72 45Z M22 58 C20 64 24 66 28 62Z',
    body: 'M3 54 C11 45 30 41 50 41 C68 41 80 47 86 53 C80 59 68 65 48 65 C30 65 11 63 3 54Z',
    belly: 'M7 58 C22 64 50 66 72 61 C78 60 82 57 84 55 C70 60 40 62 7 58Z',
    extra: (fin, belly) => `<path d="M10 49 C28 43 56 42 82 50 C60 46 30 46 10 51Z" fill="${fin}" opacity="0.85"/><path d="M14 54 C36 52 60 52 82 54" fill="none" stroke="#ffffff" stroke-width="3"/><path d="M16 56 C36 55 58 55 78 56" fill="none" stroke="${belly}" stroke-width="2"/>`,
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
    // 메기: 넓적하고 납작한 머리, 큰 입, 긴 수염 네 가닥 (그림 안에 들어오게 몸을 오른쪽으로), 매끈한 몸에 얼룩, 긴 뒷지느러미, 둥근 꼬리.
    k: 1.2,
    tail: 'M84 48 C92 42 99 42 99 52 C99 58 99 62 98 66 C96 72 90 70 84 62Z',
    fins: 'M46 37 C48 28 57 26 60 37Z M42 68 C52 79 74 77 88 62Z M28 64 C26 72 32 76 38 70Z',
    body: 'M12 54 C12 39 26 33 42 35 C60 37 78 45 90 53 C78 64 60 70 42 70 C26 70 12 68 12 54Z',
    belly: 'M16 60 C28 69 52 71 74 64 C80 62 84 59 86 57 C70 64 42 66 16 60Z',
    extra: (fin) => {
      const w = 'M14 50 C6 44 4 36 8 28 M14 58 C6 64 4 72 8 80 M20 64 C18 72 20 78 24 86 M26 64 C27 72 31 77 36 82'
      return `<path d="${w}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="${w}" fill="none" stroke="${fin}" stroke-width="4.5" stroke-linecap="round"/>`
    },
    spots: [[46, 44, 4], [57, 41, 3.4], [67, 47, 3.6], [53, 52, 3], [76, 53, 3], [36, 42, 2.8]],
    eye: [24, 47],
    mouth: 'M12 56 L30 57',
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

/** 꾸불꾸불 긴 몸의 장어 (왼쪽이 머리): S 자로 휘며 꼬리로 갈수록 가늘어지는 몸, 등 · 배를 따라 이어지는 지느러미. */
const eelSpine = (t: number) => ({ x: 22 + 72 * t, y: 54 + Math.sin(t * Math.PI * 2 + 0.2) * (3 + 10 * t) })
const eelBand = (w: (t: number) => number, off = 0, from = 0, to = 1) => {
  const top: string[] = []
  const bot: string[] = []
  for (let i = 0; i <= 24; i++) {
    const t = from + ((to - from) * i) / 24
    const a = eelSpine(Math.max(0, t - 0.01))
    const b = eelSpine(Math.min(1, t + 0.01))
    const dx = b.x - a.x
    const dy = b.y - a.y
    const n = Math.hypot(dx, dy) || 1
    const nx = -dy / n
    const ny = dx / n
    const p = eelSpine(t)
    const h = w(t)
    top.push(`${(p.x + nx * (off - h)).toFixed(1)} ${(p.y + ny * (off - h)).toFixed(1)}`)
    bot.push(`${(p.x + nx * (off + h)).toFixed(1)} ${(p.y + ny * (off + h)).toFixed(1)}`)
  }
  return `M${top.join(' L')} L${bot.reverse().join(' L')}Z`
}
const eelArt = (body: string, belly: string, fin: string, o: Deco = {}) => {
  const thick = (t: number) => 12 * (1 - 0.68 * t ** 1.2)
  // 머리: 앞으로 뾰족한 주둥이, 아래턱은 밝게.
  const head = 'M1 55 C1 45 10 40 21 41 C29 42 32 48 32 55 C32 63 27 68 20 68 C10 68 1 64 1 55Z'
  return svg(`
  ${o.back ?? ''}
  <path d="${eelBand((t) => 1.6 + 2.6 * t, -thick(0.4) - 1.2, 0.3, 1)}" fill="${fin}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="${eelBand(thick)}" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="${head}" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="${eelBand(thick)}" fill="${body}"/>
  <path d="${head}" fill="${body}"/>
  <path d="${eelBand((t) => thick(t) * 0.35, thick(0.1) * 0.55, 0, 0.9)}" fill="${belly}"/>
  <path d="M3 59 C8 65 18 66 28 62 C22 68 10 69 3 61Z" fill="${belly}"/>
  <path d="M3 57 L15 58" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M28 48 C31 53 31 58 28 63" fill="none" stroke="${INK}" stroke-width="2.4" opacity="0.55"/>
  ${o.on ?? ''}
  <!--eye 13 50-->
  ${o.front ?? ''}`)
}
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
/** 해마 (왼쪽을 본다): 긴 주둥이, 왕관 가시, 휜 목, 둥근 배 (마디 줄), 등지느러미, 돌돌 말린 꼬리. 한 덩어리 실루엣. */
const SEAHORSE = 'M26 22 L38 19 C40 10 47 5 55 6 C64 7 68 15 65 24 C74 29 78 40 74 52 C71 61 64 66 62 72 C61 78 64 82 69 84 C76 86 80 80 78 74 C76 70 70 70 68 74 C66 78 70 80 72 78 C70 86 60 88 56 82 C52 76 54 68 56 62 C58 54 54 48 48 42 C44 38 42 33 40 30 C38 28 34 28 26 28Z'
const seahorseArt = (body: string, belly: string, fin: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M70 32 C84 30 90 42 80 50 C78 44 74 38 70 32Z" fill="${fin}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M48 8 L52 0 L56 6 L62 1 L62 10Z" fill="${fin}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="${SEAHORSE}" fill="${body}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M50 34 C60 38 66 46 64 56 C62 62 60 66 58 68 C54 60 56 54 54 48 C52 44 48 40 50 34Z" fill="${belly}"/>
  <path d="M51 40 L62 40 M53 48 L66 48 M54 56 L65 56 M56 63 L62 64" fill="none" stroke="${INK}" stroke-width="2.2" opacity="0.55"/>
  <path d="M42 14 C48 10 56 10 60 14" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.6"/>
  ${o.on ?? ''}
  <!--eye 50 17-->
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
/** 개복치: 동그랗게 납작한 몸, 위아래로 길게 솟은 지느러미, 꼬리 대신 물결 같은 키지느러미, 거친 얼룩 살결, 작은 입. */
const sunfishArt = (body: string, belly: string, fin: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M54 28 C56 14 64 2 72 0 C76 14 74 26 70 32Z" fill="${fin}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M54 80 C56 92 64 100 72 100 C76 88 74 78 70 74Z" fill="${fin}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M60 10 C64 6 68 4 70 4" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>
  <path d="M10 54 C10 32 26 20 46 20 C62 20 76 28 82 38 C78 44 86 48 80 54 C86 60 78 64 82 70 C76 80 62 88 46 88 C26 88 10 76 10 54Z" fill="${body}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M14 46 C20 30 36 22 50 22 C64 22 74 28 80 36 C66 30 50 30 36 34 C26 38 18 42 14 46Z" fill="${fin}" opacity="0.55"/>
  <path d="M14 62 C22 78 40 84 58 80 C40 82 24 74 14 62Z" fill="${belly}"/>
  <path d="M74 40 C70 46 72 52 70 58 C72 64 70 70 74 76" fill="none" stroke="${fin}" stroke-width="2.5" opacity="0.8"/>
  ${[[34, 40, 3], [48, 36, 2.6], [60, 44, 3.2], [44, 54, 2.4], [62, 62, 2.8], [30, 64, 2.4], [52, 70, 2.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fin}" opacity="0.65"/>`).join('')}
  <path d="M30 50 C36 48 38 54 34 58" fill="none" stroke="${fin}" stroke-width="3" stroke-linecap="round"/>
  <path d="M30 50 C34 52 34 56 32 58Z" fill="${belly}"/>
  <path d="M10 56 C13 58 16 58 18 56" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
  ${o.on ?? ''}
  <!--eye 24 46-->
  ${o.front ?? ''}`)
/** 인어: 동그란 얼굴, 긴 머리카락, 조개 옷, 물고기 꼬리. */
/** 인어: 어깨까지 흘러내린 긴 머리, 동그란 얼굴, 조개 윗옷, 비늘 무늬 꼬리가 휘어 큰 꼬리지느러미. */
const mermaidArt = (tail: string, hair: string, top: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M18 34 C14 14 28 4 42 4 C58 4 68 16 64 36 C62 50 66 60 58 66 C54 56 52 50 52 42 L30 42 C30 52 26 60 20 66 C12 58 18 48 18 34Z" fill="${hair}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M38 60 C36 76 50 88 66 84 C74 82 78 86 78 90" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>
  <path d="M38 60 C36 76 50 88 66 84 C74 82 78 86 78 90" fill="none" stroke="${tail}" stroke-width="12" stroke-linecap="round"/>
  <path d="M44 70 C47 67 50 67 52 70 M52 78 C55 75 58 75 60 78 M42 62 C45 59 48 59 50 62" fill="none" stroke="#ffffff" stroke-width="2.2" opacity="0.7"/>
  <path d="M72 88 C78 74 96 74 96 84 C98 94 88 100 80 96 C78 100 70 98 72 88Z" fill="${tail}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M28 48 C28 42 52 42 52 48 L50 66 C42 70 34 70 30 66Z" fill="#ffe0cc"/>
  <path d="M28 50 C30 43 39 43 40 50Z M40 50 C41 43 50 43 52 50Z" fill="${top}"/>
  <circle cx="40" cy="30" r="13" fill="#ffe0cc" stroke="${INK}" stroke-width="3.5"/>
  <path d="M27 26 C28 17 36 13 44 14 C51 15 55 19 54 25 C48 21 41 20 35 22 C31 23 29 25 27 26Z" fill="${hair}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M30 18 C34 14 40 13 44 14" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>
  ${o.on ?? ''}
  ${faceS(40, 33, 0.75)}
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
/** 양털 뭉치: 몽글몽글한 둥근 혹이 모인 구름 모양, 아래쪽은 그늘, 안쪽에 곱슬 결. */
const WOOL_PUFFS: [number, number, number][] = [[30, 34, 16], [52, 26, 18], [72, 36, 16], [80, 58, 15], [66, 76, 16], [42, 78, 16], [22, 62, 15], [50, 54, 24]]
const yarnArt = (fill: string, line: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  ${WOOL_PUFFS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" stroke="${INK}" stroke-width="8"/>`).join('')}
  ${WOOL_PUFFS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${line}"/>`).join('')}
  ${WOOL_PUFFS.map(([x, y, r]) => `<circle cx="${x - r * 0.15}" cy="${y - r * 0.18}" r="${r * 0.82}" fill="${fill}"/>`).join('')}
  <path d="M28 30 C32 24 40 26 38 32 M60 22 C66 18 72 24 66 28 M74 54 C80 52 82 60 76 60 M36 74 C40 68 48 72 44 76" fill="none" stroke="${line}" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M40 22 C46 16 56 16 60 20" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.8"/>
  ${o.on ?? ''}
  ${faceS(50, 56, 0.75)}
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
/** 갈기 한 타래: 왼쪽 위 금빛 고리로 묶은 말총이 오른쪽 아래로 넓게 퍼지며 흘러내리다 끝이 말린다 (가닥마다 색). */
const maneArt = (cols: string[], o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M22 28 C40 14 70 20 84 40 C96 58 92 82 74 94 C80 78 74 66 62 62 C46 56 30 48 22 28Z" fill="${cols[0]}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M26 30 C44 26 64 34 74 50 C82 62 82 76 76 86" fill="none" stroke="${cols[1]}" stroke-width="5" stroke-linecap="round"/>
  <path d="M28 36 C42 40 56 46 64 56 C70 64 72 72 70 80" fill="none" stroke="${cols[2]}" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M30 24 C48 18 68 26 80 42" fill="none" stroke="${cols[3]}" stroke-width="4" stroke-linecap="round"/>
  <path d="M34 22 C48 18 60 22 68 28" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/>
  <path d="M8 22 C8 12 20 8 28 14 C34 20 32 32 24 36 C16 38 8 32 8 22Z" fill="#ffd84a" stroke="${INK}" stroke-width="4"/>
  <path d="M14 18 C16 14 22 13 26 16" fill="none" stroke="#fff2a8" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M20 22 C20 20 22 19 23 21" fill="none" stroke="#c8901a" stroke-width="2.5"/>
  ${o.on ?? ''}
  ${o.front ?? ''}`)
const mane = maneArt(['#fff0fa', '#ffe4f4', '#fff0fa', '#ffe4f4'])
const maneRipe = maneArt(['#ffe0f4', '#ffffff', '#ffe0f4', '#ffffff'], { front: sparkle(88, 40, 5.5, '#ffffff') })
const maneTop = maneArt(['#ff8a8a', '#ffe36e', '#7cd88a', '#7cc0ff'], { back: aura('#fff0fa'), front: sparkle(88, 40, 6, '#ffffff') + sparkle(12, 60, 5, '#ffffff') })
const maneMoon = maneArt(['#c8d0ff', '#e8ecff', '#c8d0ff', '#e8ecff'], { front: crescent(86, 50, '#fff4b0') + sparkle(12, 60, 5, '#ffffff') })
const maneDream = maneArt(['#d8a8ff', '#ffb0e0', '#a8c8ff', '#d8a8ff'], { back: aura('#f0e0ff'), front: starOf(86, 46, 9, '#fff0a0') + starOf(14, 70, 7, '#fff0a0') })
/** 깃털: 휘어진 깃대, 양쪽 깃 (군데군데 갈라진 홈), 밑동의 솜털, 끝은 밝게. */
const featherArt = (fill: string, vein: string, o: Deco = {}) => svg(`
  ${o.back ?? ''}
  <path d="M22 86 C22 66 32 46 48 32 C60 22 74 12 88 8 C90 24 82 42 68 56 C56 68 42 78 26 86Z" fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M56 26 C66 18 78 12 88 8 C88 18 82 30 72 40Z" fill="#ffffff" opacity="0.35"/>
  <path d="M40 42 L48 50 M58 24 L62 32 M30 64 L40 62 M74 44 L66 42 M52 66 L48 58" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <path d="M46 46 L56 44 M36 58 L46 56 M58 36 L68 34 M44 70 L42 62" fill="none" stroke="${vein}" stroke-width="2" opacity="0.8"/>
  <path d="M10 98 C28 72 52 40 86 10" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
  <path d="M10 98 C28 72 52 40 86 10" fill="none" stroke="${vein}" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M20 84 C12 82 10 76 14 72 M24 88 C18 92 20 98 26 96 M26 80 C20 74 24 68 28 70" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <path d="M20 84 C12 82 10 76 14 72 M24 88 C18 92 20 98 26 96 M26 80 C20 74 24 68 28 70" fill="none" stroke="${fill}" stroke-width="2.4" stroke-linecap="round"/>
  ${o.on ?? ''}
  ${faceS(56, 48, 0.55)}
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
/** 지렁이 미끼: S 자로 꿈틀, 양 끝이 가늘고 마디 줄, 가운데 밝은 띠. */
const wormSpine = (t: number) => ({ x: 12 + 76 * t, y: 60 + Math.sin(t * Math.PI * 2.2 + 0.6) * 18 })
const wormBand = (w: (t: number) => number, from = 0, to = 1) => {
  const top: string[] = []
  const bot: string[] = []
  for (let i = 0; i <= 28; i++) {
    const t = from + ((to - from) * i) / 28
    const a = wormSpine(Math.max(0, t - 0.01))
    const b = wormSpine(Math.min(1, t + 0.01))
    const n = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const nx = -(b.y - a.y) / n
    const ny = (b.x - a.x) / n
    const p = wormSpine(t)
    top.push(`${(p.x + nx * -w(t)).toFixed(1)} ${(p.y + ny * -w(t)).toFixed(1)}`)
    bot.push(`${(p.x + nx * w(t)).toFixed(1)} ${(p.y + ny * w(t)).toFixed(1)}`)
  }
  return `M${top.join(' L')} L${bot.reverse().join(' L')}Z`
}
const wormW = (t: number) => 3 + 6 * Math.sin(Math.PI * Math.min(1, Math.max(0, t)) ** 0.9)
const baitWorm = svg(`
  <path d="${wormBand(wormW)}" fill="#f0908a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="${wormBand((t) => wormW(t) * 0.35, 0.04, 0.96)}" fill="#ffb8b0" transform="translate(-1 -2)"/>
  <path d="${wormBand((t) => wormW(t) * 1.02, 0.6, 0.72)}" fill="#e86e78"/>
  ${[0.15, 0.25, 0.35, 0.45, 0.8, 0.88].map((t) => { const p = wormSpine(t); return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="1.6" fill="#c85a60"/>` }).join('')}
  ${faceS(84, 52, 0.5)}`)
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

/* ---------- 멜론 (출석 21일째에만 받는 씨앗) ---------- */
// 수박과 헷갈리지 않게: 살짝 가로로 긴 몸 + 밝은 그물무늬 + T자 꼭지와 덩굴손.
const muskBody = (fill: string, net: string, id: string) => `
  <defs><clipPath id="mk${id}"><ellipse cx="50" cy="62" rx="40" ry="35"/></clipPath></defs>
  <ellipse cx="50" cy="62" rx="40" ry="35" fill="${fill}"/>
  <g clip-path="url(#mk${id})" fill="none" stroke="${net}" stroke-width="3.2">
    <path d="M4 40 L60 100 M4 62 L44 104 M18 26 L80 96 M38 24 L96 84 M62 24 L98 62"/>
    <path d="M96 40 L40 100 M96 62 L56 104 M82 26 L20 96 M62 24 L4 84 M38 24 L2 62"/>
  </g>
  ${shade('M88 66 C86 84 70 96 50 97 C72 90 84 80 86 60Z', 0.22)}
  ${gloss(28, 46, 8, 4.5, 0.55)}
  <ellipse cx="50" cy="62" rx="40" ry="35" fill="none" stroke="${INK}" stroke-width="4"/>
  <path d="M50 28 L50 18 M42 16 L58 16" fill="none" stroke="${INK}" stroke-width="8"/>
  <path d="M50 28 L50 18 M43 16 L57 16" fill="none" stroke="#8a6a3a" stroke-width="3.5"/>
  <path d="M58 16 C70 6 84 10 84 20 C84 26 78 26 78 22" fill="none" stroke="${INK}" stroke-width="5"/>
  <path d="M58 16 C70 6 84 10 84 20 C84 26 78 26 78 22" fill="none" stroke="#6cab48" stroke-width="2"/>
  <path d="M42 18 C34 6 20 8 16 16 C24 26 36 26 42 18Z" fill="#8cc95e" stroke="${INK}" stroke-width="3.5"/>`
const melon = svg(`${muskBody('#b6dc7a', '#f4ffd8', 'a')}${face(50, 64)}`)
const melonRipe = svg(`${muskBody('#9ccc5a', '#eaf8c4', 'b')}${face(50, 64)}${sparkle(90, 34, 5.5, '#f4ffd8')}`)
const melonTop = svg(`
  ${aura('#fff0c8')}
  ${muskBody('#f0b45a', '#fff2d0', 'c')}${face(50, 64)}
  ${sparkle(10, 34, 6, '#fff8c8')}${sparkle(90, 36, 5, '#fff8c8')}${sparkle(86, 92, 4, '#fff8c8')}`)
const melonMoon = svg(`
  ${aura('#e4eeff')}
  ${muskBody('#cfe4ff', '#ffffff', 'd')}${face(50, 64)}
  <path d="M88 8 C78 10 74 22 80 30 C72 28 68 18 74 10 C78 6 84 6 88 8Z" fill="#ffe36e" stroke="${INK}" stroke-width="2.6"/>
  ${sparkle(10, 34, 6, '#ffffff')}${sparkle(90, 90, 4.5, '#e4eeff')}`)
const melonCrown = svg(`
  ${aura('#fff3c0', 48, 58)}
  ${muskBody('#ffd84a', '#fff8c8', 'e')}${face(50, 64)}
  ${crown3(50, 8)}
  ${sparkle(10, 34, 6, '#fff8c8')}${sparkle(90, 36, 5, '#ffffff')}${sparkle(86, 92, 4, '#fff3b0')}`)
const sproutMelon = svg(`
  <path d="M47.9 98 L47.9 60" stroke="${INK}" stroke-width="12.5" stroke-linecap="butt"/>
  <path d="M47.9 94 L47.9 60" stroke="${LEAF_DARK}" stroke-width="4.6" stroke-linecap="butt"/>
  <path d="M48 62 C36 66 20 60 18 46 C16 34 30 28 40 36 C46 42 48 52 48 62Z" fill="${LEAF}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M50 58 C62 62 80 56 82 42 C84 30 70 24 60 32 C54 38 50 48 50 58Z" fill="${LEAF}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M46 58 C40 52 32 46 26 44 M52 54 C58 48 66 40 74 38" stroke="${LEAF_DARK}" stroke-width="2.2"/>
  <path d="M50 60 C58 70 70 70 74 64 C78 58 70 54 68 60" fill="none" stroke="${INK}" stroke-width="5"/>
  <path d="M50 60 C58 70 70 70 74 64 C78 58 70 54 68 60" fill="none" stroke="${LEAF_DARK}" stroke-width="2"/>
  ${faceS(50, 78, 0.5)}`)


/* ---------- 두 번째 밭 고유 작물 (Lv.40~80): 인삼 · 고추 · 파인애플 · 용과 · 카카오 ---------- */
// 인삼: 갈래진 뿌리 몸 + 다섯 잎 + 빨간 열매.
const ginsengBody = (fill: string, line: string, id: string) => `
  <path d="M50 30 L50 18" stroke="${INK}" stroke-width="7"/><path d="M50 30 L50 18" stroke="#6aae45" stroke-width="3"/>
  ${[-48, 0, 48].map((a) => `<ellipse cx="50" cy="6" rx="9" ry="13" fill="#7cc04e" stroke="${INK}" stroke-width="3" transform="rotate(${a} 50 20)"/>`).join('')}
  <circle cx="50" cy="20" r="6" fill="#e8402e" stroke="${INK}" stroke-width="2.6"/>
  <path id="gs${id}" d="M38 32 C30 44 30 60 34 72 C30 82 24 90 20 98 M38 32 C50 28 62 30 64 34 C70 48 68 62 62 72 C68 80 76 88 80 98 M44 76 C46 86 46 94 44 100 M56 76 C56 86 58 94 60 100" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
  <path d="M38 32 C30 44 30 60 34 72 C30 82 24 90 20 98 M38 32 C50 28 62 30 64 34 C70 48 68 62 62 72 C68 80 76 88 80 98 M44 76 C46 86 46 94 44 100 M56 76 C56 86 58 94 60 100" fill="none" stroke="${fill}" stroke-width="5" stroke-linecap="round"/>
  <path d="M38 32 C50 28 62 30 64 34 C70 48 68 62 62 76 C56 80 44 80 36 76 C30 62 30 46 38 32Z" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  <path d="M36 46 L46 48 M54 58 L66 56 M36 64 L44 66" stroke="${line}" stroke-width="2.4"/>
  ${shade('M64 40 C70 54 68 66 62 76 C58 78 54 79 52 79 C62 70 66 56 64 40Z', 0.2)}
  ${gloss(42, 42, 4, 7, 0.5)}`
const ginseng = svg(`${ginsengBody('#f2dcae', '#c9a670', 'a')}${face(50, 56)}`)
const ginsengRipe = svg(`${ginsengBody('#ecd096', '#b8905a', 'b')}${face(50, 56)}${sparkle(84, 40, 5.5, '#fff4d0')}`)
const ginsengTop = svg(`${aura('#fff0c8')}${ginsengBody('#f6c870', '#c8902a', 'c')}${face(50, 56)}${sparkle(12, 40, 6, '#fff8c8')}${sparkle(88, 44, 5, '#fff8c8')}`)
const ginsengWild = svg(`${aura('#dff4d0')}${ginsengBody('#d8e8b0', '#8aae5a', 'd')}${face(50, 56)}
  <path d="M30 88 C34 82 40 84 40 90 M66 90 C70 84 76 86 74 92" fill="#7cc04e" stroke="${INK}" stroke-width="2"/>
  ${sparkle(12, 40, 6, '#ffffff')}${sparkle(88, 80, 4.5, '#e8ffd8')}`)
const ginsengMillennium = svg(`${aura('#fff3c0', 48, 58)}${ginsengBody('#ffd84a', '#c8902a', 'e')}${face(50, 56)}${crown3(50, -2)}${sparkle(12, 40, 6, '#fff8c8')}${sparkle(88, 44, 5, '#ffffff')}`)
const sproutGinseng = svg(`
  <path d="M47.9 98 L47.9 62" stroke="${INK}" stroke-width="12.5"/><path d="M47.9 94 L47.9 62" stroke="${LEAF_DARK}" stroke-width="4.6"/>
  ${[-50, 0, 50].map((a) => `<ellipse cx="48" cy="34" rx="11" ry="17" fill="${LEAF}" stroke="${INK}" stroke-width="3.5" transform="rotate(${a} 48 58)"/>`).join('')}
  <circle cx="48" cy="58" r="7" fill="#e8402e" stroke="${INK}" stroke-width="3"/>
  ${faceS(50, 82, 0.5)}`)

// 고추: 길게 휜 꼬투리 + 초록 꼭지.
const chiliBody = (fill: string, dark: string) => `
  <path d="M40 22 C30 18 26 10 30 4" fill="none" stroke="${INK}" stroke-width="8"/><path d="M40 22 C30 18 26 10 30 4" fill="none" stroke="#5aa03a" stroke-width="3.5"/>
  <path d="M30 26 C46 18 66 20 72 32 C80 50 74 76 56 92 C48 98 40 100 36 96 C44 86 50 70 46 52 C44 42 36 34 30 26Z" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  <path d="M72 34 C78 52 72 76 56 92 C66 74 70 54 64 38Z" fill="${dark}" opacity="0.7"/>
  <path d="M28 28 C34 20 48 16 58 22 C54 28 40 32 28 28Z" fill="#7cc04e" stroke="${INK}" stroke-width="3.4"/>
  ${gloss(52, 40, 4, 10, 0.6)}`
const chili = svg(`${chiliBody('#ea4a36', '#a8281e')}${face(56, 52)}`)
const chiliRipe = svg(`${chiliBody('#d8322a', '#901c18')}${face(56, 52)}${sparkle(86, 24, 5.5, '#ffe4d8')}`)
const chiliTop = svg(`${aura('#ffe0c8')}${chiliBody('#c0201e', '#7a1010')}${face(56, 52)}${sparkle(12, 40, 6, '#fff0d0')}${sparkle(88, 70, 5, '#fff0d0')}`)
const chiliFlame = svg(`${aura('#ffe8b0')}
  <path d="M60 30 C54 18 62 8 66 2 C68 12 78 14 76 26 C82 22 84 30 82 36Z" fill="#ffb02e" stroke="${INK}" stroke-width="2.4"/>
  ${chiliBody('#ff7a2a', '#d8401a')}${face(56, 52)}${sparkle(12, 44, 6, '#fff4c0')}${sparkle(88, 82, 4.5, '#ffe28a')}`)
const chiliDragon = svg(`${aura('#fff3c0', 48, 58)}${chiliBody('#8a1424', '#4a0a14')}
  <path d="M48 56 C54 60 60 58 64 52 M46 70 C52 74 58 72 62 66" fill="none" stroke="#ffd84a" stroke-width="2.6"/>
  ${face(56, 50)}${crown3(70, 8)}${sparkle(12, 44, 6, '#fff8c8')}${sparkle(88, 84, 4.5, '#ffd84a')}`)
const sproutChili = svg(`
  <path d="M47.9 98 L47.9 56" stroke="${INK}" stroke-width="12.5"/><path d="M47.9 94 L47.9 56" stroke="${LEAF_DARK}" stroke-width="4.6"/>
  <path d="M48 66 C34 70 18 62 16 48 C32 42 46 52 48 66Z" fill="${LEAF}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M50 60 C64 62 80 54 84 40 C68 36 52 46 50 60Z" fill="${LEAF}" stroke="${INK}" stroke-width="3.5"/>
  <path d="M60 64 C70 66 74 76 70 86 C62 80 58 72 60 64Z" fill="#ea4a36" stroke="${INK}" stroke-width="3"/>
  ${faceS(46, 82, 0.5)}`)

// 파인애플: 다이아몬드 무늬 타원 몸 + 뾰족 잎 왕관.
const pineBody = (fill: string, grid: string, leaf: string, id: string) => `
  ${[-42, 42, -20, 20, 0].map((a, i) => `<path d="M42 38 C40 24 46 12 50 0 C54 12 60 24 58 38Z" fill="${i < 2 ? '#5aa83e' : leaf}" stroke="${INK}" stroke-width="3" transform="rotate(${a} 50 38)"/>`).join('')}
  <defs><clipPath id="pn${id}"><ellipse cx="50" cy="66" rx="30" ry="32"/></clipPath></defs>
  <ellipse cx="50" cy="66" rx="30" ry="32" fill="${fill}"/>
  <g clip-path="url(#pn${id})" fill="none" stroke="${grid}" stroke-width="2.6">
    <path d="M10 40 L70 100 M10 58 L54 102 M10 22 L86 98 M28 22 L96 90 M46 22 L98 74"/>
    <path d="M90 40 L30 100 M90 58 L46 102 M90 22 L14 98 M72 22 L4 90 M54 22 L2 74"/>
  </g>
  ${shade('M78 70 C76 88 64 98 50 98 C66 90 76 80 76 62Z', 0.22)}
  ${gloss(36, 52, 5, 9, 0.5)}
  <ellipse cx="50" cy="66" rx="30" ry="32" fill="none" stroke="${INK}" stroke-width="4"/>`
const pineapple = svg(`${pineBody('#f4c444', '#c88a1e', '#7cc04e', 'a')}${face(50, 68)}`)
const pineappleRipe = svg(`${pineBody('#f0b02e', '#b0701a', '#6cb048', 'b')}${face(50, 68)}${sparkle(86, 40, 5.5, '#fff4c0')}`)
const pineappleTop = svg(`${aura('#fff0c8')}${pineBody('#ffd84a', '#e09a20', '#8ad060', 'c')}${face(50, 68)}${sparkle(12, 44, 6, '#fff8c8')}${sparkle(88, 46, 5, '#fff8c8')}`)
const pineappleStar = svg(`${aura('#e4eeff')}${pineBody('#cfe0ff', '#8aa4e0', '#9ad0c8', 'd')}${face(50, 68)}
  <path d="M${starPath(26, 86, 5)}Z M${starPath(76, 50, 4)}Z" fill="#ffe36e" stroke="${INK}" stroke-width="1.6"/>
  ${sparkle(12, 44, 6, '#ffffff')}${sparkle(88, 88, 4.5, '#e4eeff')}`)
const pineappleSun = svg(`${aura('#fff3c0', 48, 60)}
  ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="48" y="24" width="4" height="10" fill="#ffb02e" transform="rotate(${a} 50 66) translate(0 -14)"/>`).join('')}
  ${pineBody('#ffcf2a', '#e07a10', '#a8d860', 'e')}${face(50, 68)}${sparkle(12, 44, 6, '#fff8c8')}${sparkle(88, 46, 5, '#ffffff')}`)
const sproutPineapple = svg(`
  ${[-56, 56, -28, 28, 0].map((a) => `<path d="M40 96 C38 76 44 60 48 40 C52 60 58 76 56 96Z" fill="${LEAF}" stroke="${INK}" stroke-width="3.5" transform="rotate(${a} 48 96)"/>`).join('')}
  ${faceS(48, 84, 0.5)}`)

// 용과: 분홍 타원 몸 + 끝이 초록인 비늘 잎.
const dragonBody = (fill: string, tip: string, dark: string) => `
  ${[[50, 28, 0], [30, 40, -50], [70, 40, 50], [24, 62, -80], [76, 62, 80], [34, 86, -130], [66, 86, 130]].map(([x, y, a]) => `<path d="M${x - 9} ${y + 8} C${x - 9} ${y - 2} ${x - 3} ${y - 12} ${x} ${y - 18} C${x + 3} ${y - 12} ${x + 9} ${y - 2} ${x + 9} ${y + 8}Z" fill="${tip}" stroke="${INK}" stroke-width="3" transform="rotate(${a} ${x} ${y})"/>`).join('')}
  <ellipse cx="50" cy="62" rx="30" ry="34" fill="${fill}" stroke="${INK}" stroke-width="4"/>
  <path d="M38 46 C42 40 48 38 52 40 M56 70 C62 66 68 66 72 70 M30 70 C34 66 40 66 42 70" fill="none" stroke="${dark}" stroke-width="3"/>
  ${shade('M78 64 C78 82 66 96 50 96 C66 88 74 78 74 58Z', 0.2)}
  ${gloss(36, 46, 5, 9, 0.55)}`
const dragonfruit = svg(`${dragonBody('#f0508e', '#8ad060', '#c02a6a')}${face(50, 64)}`)
const dragonfruitRipe = svg(`${dragonBody('#e03a7e', '#7cc04e', '#a81e5a')}${face(50, 64)}${sparkle(86, 30, 5.5, '#ffe0ee')}`)
const dragonfruitTop = svg(`${aura('#fff0c8')}${dragonBody('#ffd84a', '#8ad060', '#d89a20')}${face(50, 64)}${sparkle(12, 40, 6, '#fff8c8')}${sparkle(88, 42, 5, '#fff8c8')}`)
const dragonfruitAzure = svg(`${aura('#d8f0ff')}${dragonBody('#4ab8d8', '#e8f8ff', '#2a7ea8')}${face(50, 64)}${sparkle(12, 40, 6, '#ffffff')}${sparkle(88, 88, 4.5, '#d8f0ff')}`)
const dragonfruitGold = svg(`${aura('#fff3c0', 48, 60)}${dragonBody('#ffc82a', '#ff8a3a', '#c8801a')}${face(50, 64)}${crown3(50, 10)}${sparkle(12, 40, 6, '#fff8c8')}${sparkle(88, 42, 5, '#ffffff')}`)
const sproutDragonfruit = svg(`
  <path d="M38 98 L38 50 C38 40 58 40 58 50 L58 98Z" fill="#7cc04e" stroke="${INK}" stroke-width="3.5"/>
  <path d="M58 72 L70 72 C76 72 78 58 74 52 C70 46 64 50 64 56 L64 64 L58 64Z" fill="#7cc04e" stroke="${INK}" stroke-width="3.5"/>
  <path d="M48 48 L48 94" stroke="${LEAF_DARK}" stroke-width="3"/>
  <path d="M42 44 C40 34 44 26 48 20 C52 26 56 34 54 44Z" fill="#f0508e" stroke="${INK}" stroke-width="3"/>
  ${faceS(48, 80, 0.5)}`)

// 사프란: 보라 꽃잎 여섯 장 + 가운데 붉은 암술 세 가닥 + 가는 잎 (밭에서 꽃을 따는 작물).
const saffronBody = (petal: string, inner: string, thread: string) => `
  <path d="M30 98 C34 80 40 70 46 62 M70 98 C66 80 60 70 54 62" fill="none" stroke="${INK}" stroke-width="7"/>
  <path d="M30 98 C34 80 40 70 46 62 M70 98 C66 80 60 70 54 62" fill="none" stroke="#6cb048" stroke-width="3"/>
  ${[-60, 0, 60, 120, 180, 240].map((a, i) => `<ellipse cx="50" cy="32" rx="14" ry="22" fill="${i % 2 ? inner : petal}" stroke="${INK}" stroke-width="3.5" transform="rotate(${a} 50 54)"/>`).join('')}
  ${gloss(38, 40, 4, 8, 0.45)}
  ${[-24, 0, 24].map((a) => `<path d="M50 54 L50 26" stroke="${INK}" stroke-width="7" stroke-linecap="round" transform="rotate(${a} 50 54)"/><path d="M50 54 L50 26" stroke="${thread}" stroke-width="3.5" stroke-linecap="round" transform="rotate(${a} 50 54)"/>`).join('')}
  <circle cx="50" cy="58" r="16" fill="${petal}" stroke="${INK}" stroke-width="3.5"/>`
const saffron = svg(`${saffronBody('#b48ae8', '#9a6ad8', '#e8402e')}${face(50, 60)}`)
const saffronRipe = svg(`${saffronBody('#a070e0', '#8456cc', '#d82e22')}${face(50, 60)}${sparkle(88, 24, 5.5, '#f4e8ff')}`)
const saffronTop = svg(`${aura('#f4e0ff')}${saffronBody('#c89cf4', '#a878e4', '#ff5a2a')}${face(50, 60)}${sparkle(10, 30, 6, '#fff0ff')}${sparkle(90, 84, 5, '#fff0ff')}`)
const saffronFrost = svg(`${aura('#e4f4ff')}${saffronBody('#e8f4ff', '#c4dcf4', '#ff7a5a')}${face(50, 60)}${sparkle(10, 30, 6, '#ffffff')}${sparkle(90, 84, 4.5, '#e4f4ff')}`)
const saffronGold = svg(`${aura('#fff3c0', 48, 56)}${saffronBody('#ffd84a', '#f0b42a', '#e8402e')}${face(50, 60)}${crown3(50, 0)}${sparkle(10, 30, 6, '#fff8c8')}${sparkle(90, 84, 5, '#ffffff')}`)
const sproutSaffron = svg(`
  ${[-30, -10, 10, 30].map((a) => `<path d="M44 98 C42 80 46 60 48 40 C50 60 54 80 52 98Z" fill="${LEAF}" stroke="${INK}" stroke-width="3.2" transform="rotate(${a} 48 98)"/>`).join('')}
  <ellipse cx="48" cy="50" rx="8" ry="12" fill="#b48ae8" stroke="${INK}" stroke-width="3"/>
  ${faceS(48, 84, 0.5)}`)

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
  melon, melon_ripe: melonRipe, melon_top: melonTop, moonlight_melon: melonMoon, crown_melon: melonCrown,
  ginseng, ginseng_ripe: ginsengRipe, ginseng_top: ginsengTop, wild_ginseng: ginsengWild, millennium_ginseng: ginsengMillennium,
  chili, chili_ripe: chiliRipe, chili_top: chiliTop, flame_chili: chiliFlame, dragon_chili: chiliDragon,
  pineapple, pineapple_ripe: pineappleRipe, pineapple_top: pineappleTop, star_pineapple: pineappleStar, sun_pineapple: pineappleSun,
  dragonfruit, dragonfruit_ripe: dragonfruitRipe, dragonfruit_top: dragonfruitTop, azure_dragonfruit: dragonfruitAzure, golden_dragonfruit: dragonfruitGold,
  saffron, saffron_ripe: saffronRipe, saffron_top: saffronTop, frost_saffron: saffronFrost, golden_saffron: saffronGold,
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
  sprout_melon: sproutMelon,
  sprout_ginseng: sproutGinseng,
  sprout_chili: sproutChili,
  sprout_pineapple: sproutPineapple,
  sprout_dragonfruit: sproutDragonfruit,
  sprout_saffron: sproutSaffron,
} as const

