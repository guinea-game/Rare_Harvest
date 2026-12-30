// @ts-check
// 테마 도구 모음: 섬 장면이 ?theme=hanok|wa|chinese|desert|pink 일 때 같은 자리에 테마 건물 · 나무 · 울타리를 그린다.
// 찍을 때 장면 main.js 옆에 engine/ 과 이 kit.js 를 함께 둔다 (tools/pixel-art/kits/README 참고).
// 역할마다 함수 하나: tree (활엽수) · conifer (침엽수) · fence (울타리) · house (집 한 채) · roof · wall · base · chimney · jars · well · lamp · pavilion · gate · tower · banner · stall.
import { rampFrom, shapeRect, shapePoly, shapeEllipse, shapeEdge, shapeOp, formFlat, formPlane, formRound, formRidged, patternOf, paintSurface, crownMass, treeTrunk, hash2 } from './engine/pixelcore.js';
import { waKit } from './wa.js';
import { chineseKit } from './chinese.js';
import { desertKit } from './desert.js';
import { pinkKit } from './pink.js';

export const THEME = new URLSearchParams(globalThis.location?.search ?? '').get('theme') ?? 'west';
export const THEMED = THEME !== 'west';
/** ?mask=1: 지붕은 자홍, 창호지 · 창은 노랑으로 칠해 찍는다 (themed_isles.py 가 눈 · 고드름 · 밤 불빛 자리로 쓴다). */
export const MASK = new URLSearchParams(globalThis.location?.search ?? '').get('mask') === '1';
const MAG = rampFrom([0x800080, 0xff00ff, 0xff90ff], 7), YEL = rampFrom([0x808000, 0xffff00, 0xffff90], 5);
/** 창호지 · 유리창 칸 색 (가림판 모드에선 노랑). */
const paper = (c) => (MASK ? YEL[3] : c);

/* ---------- 테마 색 ---------- */
const GIWA = MASK ? MAG : rampFrom([0x1e222c, 0x343a48, 0x505868, 0x7a8494, 0xaab4c0], 7);
const HANJI = rampFrom([0x8c8270, 0xcfc4ac, 0xf0e8d4, 0xfffcf2], 6);
const THATCH_ = rampFrom([0x5a3c1c, 0x8c6630, 0xc49c54, 0xe8c87c, 0xfbe6aa], 7);
/** 지붕용 초가 (가림판 모드에선 자홍). 볏가리 · 싸리울은 THATCH_. */
const THATCH = MASK ? MAG : THATCH_;
const TEAL = rampFrom([0x1c4a44, 0x2e7a68, 0x4fb08e, 0x8ad8b4], 5);
const ONGGI = rampFrom([0x2e1810, 0x54301e, 0x7a4630, 0xa86a48, 0xe0b090], 5);

/**
 * @param {Record<string, number[]>} R 장면의 기본 색 (TURF LEAF PINE ROCK WOOD PATH WATER RED PETAL GLASS WALL)
 * @param {(L: any, x: number, y: number, rx: number, ry: number) => void} shadow 장면의 그림자
 * @param {(x: number, y: number) => void} [keep] 마무리 단계가 4px 보다 작은 무늬를 지우지 않게 (기와 한 장 한 장)
 */
export function makeKit(R, shadow, keep = () => {}) {
  const { LEAF, PINE, ROCK, WOOD, PATH, WATER, RED, PETAL } = R;
  const ink = (L, z) => L.brush({ z, occ: 0, nx: 0, ny: 0, mat: 0 });

  /**
   * 기와를 한 장씩 그린 지붕면 (한옥 · 일본풍 · 중국풍 공용): 볼록한 수키와와 오목한 암키와가 번갈아 내려오고,
   * 3줄마다 기와 이음매, 용마루 밑은 그늘, 처마 끝엔 막새가 줄지어 선다. 골은 용마루 쪽으로 좁아져 기운 면으로 읽힌다.
   * side(y): 그 줄의 [왼쪽, 오른쪽] x. ey(x): 그 칸의 처마 끝 y. yTop: 용마루 밑 y. T: 램프 (어두움 → 밝음, 7단).
   */
  function tileRoof(L, { side, ey, yTop, yEave, T, z, l, r }) {
    ink(L, z);
    const n = T.length - 1, at = (i) => T[Math.max(0, Math.min(n, Math.round(i * n / 6)))];
    const nCol = Math.max(4, Math.round((r - l) / 3.6));
    for (let y = Math.floor(yTop); y <= yEave + 1; y++) {
      const [x0, x1] = side(y);
      const half = Math.max(1, (x1 - x0) / 2), mid = (x0 + x1) / 2, t = (y - yTop) / Math.max(1, yEave - yTop);
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        const e = ey(x);
        if (y > e) continue;
        const q = ((x - mid) / half + 1) / 2 * nCol, col = Math.floor(q), p = q - col;
        const convex = p < 0.46, pp = p / 0.46;
        keep(x, y);
        if (y === e) { L.put(x, y, convex ? at(pp < 0.5 ? 6 : 4) : at(1)); continue; }   // 막새 줄
        let i = convex ? (pp < 0.34 ? 5 : pp < 0.72 ? 4 : 3) : 2;
        if ((y - Math.floor(yTop)) % 4 === 0 && (!convex || pp > 0.72)) i -= 1;        // 암키와 이음매 (수키와 줄은 세로로 길게 이어진다)
        if (t < 0.12) i -= 1;                                                           // 용마루 밑 그늘
        if (x === Math.ceil(x0) || x === Math.floor(x1)) i = Math.min(i, 2);            // 지붕 옆 끝
        L.put(x, y, at(i));
      }
    }
  }
  const lin = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
  /* 건물 자리: 덤불 · 나무가 건물을 가리지 않게. 장면은 덤불 · 나무를 later 로 미뤄 두고 건물을 다 그린 뒤 flush 한다. */
  const boxes = [], queue = [];
  const claim = (x0, y0, x1, y1) => boxes.push([x0, y0, x1, y1]);
  const blocked = (x, y, r) => boxes.some(([x0, y0, x1, y1]) => x + r * 0.7 > x0 && x - r * 0.7 < x1 && y > y0 && y - r * 1.4 < y1);
  const later = (x, y, r, fn) => queue.push([x, y, r, fn]);
  const flush = () => { for (const [x, y, r, fn] of queue.splice(0)) if (!blocked(x, y, r)) fn(); };

  /* ----- 한옥 ----- */
  /** 기와지붕: 처마 끝이 버선코처럼 들린다. 벽 x0..x0+w 위, 처마 높이 e, 지붕 높이 rh. */
  function giwa(L, x0, e, w, rh, z, { over = 7, lift = 3, hip = 10, dan = false } = {}) {
    const l = x0 - over, r = x0 + w + over, n = 24, eave = [];
    const ey = (x) => { const d = Math.abs((x - l) / (r - l) - 0.5) * 2; return e + 2 - Math.round(lift * d ** 4); };
    for (let i = 0; i <= n; i++) { const x = l + (r - l) * (i / n); eave.push(x, ey(x)); }
    const xa = l + over + hip, xb = r - over - hip, top = e - rh, eaveY = e + 2;
    tileRoof(L, { side: (y) => { const t = (y - top) / (eaveY - top); return [lin(xa, l, t), lin(xb, r, t)]; }, ey, yTop: top, yEave: eaveY, T: GIWA, z, l, r });
    ink(L, z - 0.004);
    // 용마루: 적새를 쌓은 세 겹, 양성 바른 흰 줄, 끝은 치미가 위로 말린다.
    L.rect(xa - 2, top - 3, xb - xa + 4, 1, GIWA[1]); L.rect(xa - 2, top - 2, xb - xa + 4, 1, GIWA[3]); L.rect(xa - 2, top - 1, xb - xa + 4, 1, GIWA[2]); L.rect(xa - 1, top, xb - xa + 2, 1, HANJI[4]);
    for (const [cx, d] of [[xa - 4, -1], [xb + 3, 1]]) { L.rect(cx, top - 4, 2, 4, GIWA[1]); L.put(cx + d, top - 5, GIWA[1]); L.put(cx + d, top - 6, GIWA[3]); L.put(cx + (d > 0 ? 0 : 1), top - 4, GIWA[4]); }
    for (let x = x0 - 3; x <= x0 + w + 3; x += 2) L.put(x, e + 3, WOOD[1]);
    if (dan) for (let x = x0 - 2; x <= x0 + w + 2; x++) { L.put(x, e + 4, (x >> 1) % 3 === 0 ? RED[1] : TEAL[2]); L.put(x, e + 5, (x >> 1) % 2 ? TEAL[1] : TEAL[3]); }
  }
  /** 초가지붕: 볏짚을 둥글게 덮고 새끼줄로 엮었다. */
  function thatch(L, x0, e, w, rh, z) {
    const l = x0 - 7, r = x0 + w + 7, arc = [];
    const ay = (x) => { const d = Math.abs((x - l) / (r - l) - 0.5) * 2; return e + 2 - rh * Math.pow(Math.max(0, 1 - d ** 2.4), 0.55); };
    for (let i = 0; i <= 24; i++) { const x = l + (r - l) * (i / 24); arc.push(x, ay(x)); }
    paintSurface(L, shapeEdge(shapePoly([...arc, r, e + 4, l, e + 4]), { kind: 'scallop', amp: 1, cell: 3, sides: 'bottom', seed: x0 }), formRound({ of: 'cylinder', box: [l, e + 2 - rh, r - l, rh + 3], bands: 3, light: [-1, -0.5] }), { ramp: THATCH, body: 3, occ: 0, pattern: patternOf('streaks', { along: 'v', cell: [3, 6], amount: 0.35, seed: x0 }) }, { z });
    ink(L, z - 0.004);
    for (let x = Math.ceil(l) + 2; x < r - 1; x++) for (let y = Math.ceil(ay(x)) + 1; y <= e + 2; y++) if ((x + y) % 9 === 0 || (x - y + 90) % 9 === 0) L.put(x, y, THATCH[1]);
    L.rect(Math.round((l + r) / 2) - 6, Math.round(e + 2 - rh) - 1, 13, 2, THATCH[2]);
    L.rect(Math.ceil(l) + 1, e + 2, Math.floor(r - l) - 2, 2, THATCH[1]); L.rect(Math.ceil(l) + 2, e + 4, Math.floor(r - l) - 4, 1, THATCH[0]);
  }
  /** 벽: 기둥과 창호. bays 칸, doors 창호문 칸, earth 흙벽 (초가), open 트인 칸 (외양간 · 가게). */
  function hwall(L, x0, b, w, h, z, bays, { doors = [], earth = false, open = [] } = {}) {
    paintSurface(L, shapeRect(x0, b - h, w, h), formFlat(), { ramp: earth ? PATH : HANJI, body: earth ? 3 : 4, occ: 0, pattern: patternOf('marks', { amount: 0.25, seed: x0 }) }, { z });
    ink(L, z - 0.002);
    const bw = w / bays;
    for (let i = 0; i < bays; i++) {
      const x = Math.round(x0 + i * bw), xe = Math.round(x0 + (i + 1) * bw);
      if (open.includes(i)) { L.rect(x + 1, b - h + 2, xe - x - 1, h - 3, WOOD[0]); L.rect(x + 1, b - h + 2, xe - x - 1, 2, WOOD[1]); }
      else if (doors.includes(i)) { L.rect(x + 2, b - h + 3, xe - x - 3, h - 4, WOOD[1]); L.rect(x + 3, b - h + 4, xe - x - 5, h - 6, paper(HANJI[4])); for (let lx = x + 5; lx < xe - 3; lx += 4) L.rect(lx, b - h + 4, 1, h - 6, WOOD[4]); for (let ly = b - h + 7; ly < b - 2; ly += 4) L.rect(x + 3, ly, xe - x - 5, 1, WOOD[4]); L.rect(Math.round((x + xe) / 2), b - h + 4, 1, h - 6, WOOD[2]); }
      else if (!earth || i % 2 === 0) { const ww = Math.min(6, xe - x - 6); if (ww > 1) { L.rect(x + Math.round((xe - x - ww) / 2) - 1, b - h + 5, ww + 2, 6, WOOD[1]); L.rect(x + Math.round((xe - x - ww) / 2), b - h + 6, ww, 4, paper(HANJI[4])); L.rect(x + Math.round((xe - x) / 2), b - h + 6, 1, 4, WOOD[3]); } }
    }
    for (let i = 0; i <= bays; i++) { const x = Math.min(x0 + w - 2, Math.round(x0 + i * bw)); L.rect(x, b - h, 2, h, WOOD[2]); L.rect(x, b - h, 1, h, WOOD[4]); }
    L.rect(x0, b - h, w, 2, WOOD[2]); L.rect(x0, b - 2, w, 2, WOOD[3]);
  }
  /** 기단: 돌을 쌓은 받침과 가운데 디딤 계단. */
  function giban(L, x0, b, w, h, z) {
    paintSurface(L, shapeRect(x0 - 3, b, w + 6, h), formFlat(), { ramp: ROCK, body: 4, occ: 0, pattern: patternOf('courses', { cell: 3, seed: x0 }) }, { z });
    ink(L, z - 0.002); L.rect(x0 - 3, b, w + 6, 1, ROCK[6]); const sx = Math.round(x0 + w / 2) - 5; L.rect(sx, b + h, 10, 2, ROCK[5]); L.rect(sx, b + h + 1, 10, 1, ROCK[3]);
  }
  function maru(L, x0, b, w, z) { ink(L, z); L.rect(x0, b - 4, w, 3, WOOD[4]); L.rect(x0, b - 4, w, 1, WOOD[5]); for (let x = x0; x < x0 + w; x += 4) L.rect(x, b - 3, 1, 2, WOOD[2]); }
  function chimney(L, x, y, h, z) { paintSurface(L, shapeRect(x - 3, y - h, 6, h), formRound({ of: 'cylinder', box: [x - 3, y - h, 6, h], bands: 3 }), { ramp: ROCK, body: 4, occ: 0, pattern: patternOf('courses', { cell: 3, seed: x }) }, { z }); ink(L, z - 0.003); L.rect(x - 4, y - h - 1, 8, 2, GIWA[2]); L.rect(x - 1, y - h - 1, 2, 1, GIWA[0]); }
  /** 장독대: 돌 단 위 옹기. */
  function jangdok(L, x, y, small = false) {
    shadow(L, x + 2, y + 1, small ? 9 : 16, 3);
    paintSurface(L, shapeRect(x - (small ? 8 : 15), y - 3, small ? 16 : 30, 4), formFlat(), { ramp: ROCK, body: 4, occ: 0, pattern: patternOf('courses', { cell: 3, seed: x }) }, { z: 0.47 });
    const jar = (cx, by, rows, z) => {
      ink(L, z);
      rows.forEach((hw, i) => { const y = by - rows.length + i; L.rect(cx - hw, y, hw * 2, 1, ONGGI[2]); L.put(cx - hw, y, ONGGI[1]); L.put(cx + hw - 1, y, ONGGI[0]); if (hw > 2) { L.put(cx - hw + 1, y, ONGGI[3]); L.put(cx + hw - 2, y, ONGGI[1]); } });
      const top = by - rows.length;
      L.rect(cx - rows[0] - 1, top - 1, rows[0] * 2 + 2, 1, ONGGI[1]); L.rect(cx - rows[0], top - 2, rows[0] * 2, 1, ONGGI[3]);
      L.put(cx - Math.max(...rows) + 2, top + 2, ONGGI[4]); L.put(cx - Math.max(...rows) + 2, top + 3, ONGGI[4]);
    };
    const big = [3, 4, 5, 5, 6, 6, 6, 5, 5, 4], mid = [2, 3, 4, 4, 5, 5, 4, 4, 3], sm = [2, 3, 3, 4, 4, 3, 3];
    if (small) { jar(x - 3, y, mid, 0.464); jar(x + 5, y, sm, 0.464); return; }
    jar(x - 8, y - 3, mid, 0.468); jar(x + 3, y - 3, sm, 0.468); jar(x + 11, y - 3, sm, 0.468);
    jar(x - 10, y, big, 0.464); jar(x + 1, y, big, 0.462); jar(x + 11, y, mid, 0.464);
  }
  function pine(L, x, y, h, seed) {
    shadow(L, x + 3, y, h * 0.42, 3);
    treeTrunk(L.brush({ z: 0.47, occ: 0 }), { x, y, h: h * 0.62, w: 4, flare: 2, limbs: 2, ramp: ONGGI, body: 3, seed });
    for (const [dx, k, r] of [[-3, 0.5, 0.36], [4, 0.7, 0.32], [-1, 0.9, 0.26]]) crownMass(L.brush({ z: 0.45 - k * 0.004, occ: 0 }), { x: x + dx, y: y - h * k, rx: h * r, ry: h * 0.11, ramp: PINE, body: 4, clumps: 3, gaps: 0.05, marks: 0.15, seed: seed + dx });
  }
  function gam(L, x, y, k, seed) {
    shadow(L, x + 4, y, 16 * k, 5 * k);
    treeTrunk(L.brush({ z: 0.47, occ: 0 }), { x, y, h: 22 * k, w: 5 * k, flare: 3, limbs: 3, ramp: WOOD, body: 2, seed });
    crownMass(L.brush({ z: 0.45, occ: 0 }), { x, y: y - 27 * k, rx: 18 * k, ry: 14 * k, ramp: LEAF, body: 4, clumps: 6, gaps: 0.12, marks: 0.18, seed });
  }
  function doldam(L, pts) {
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); ink(L, 0.444);
        for (let dy = 0; dy < 6; dy++) L.put(x, y - dy, ROCK[(hash2(x >> 1, (y - dy) >> 1, 3) * 3 | 0) + 3]);
        L.put(x, y - 6, GIWA[2]); L.put(x, y - 7, x % 2 ? GIWA[4] : GIWA[1]); } }
  }
  /** 싸리 울타리: 나뭇가지를 엮은 낮은 울 (우리 · 밭). */
  function ssari(L, pts) {
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); ink(L, 0.445);
        const hgt = 7 + (hash2(x, 1, 9) > 0.6 ? 1 : 0);
        for (let dy = 0; dy < hgt; dy++) L.put(x, y - dy, (x + dy) % 3 === 0 ? THATCH_[1] : dy === 3 ? WOOD[1] : THATCH_[2 + (x % 2)]); } }
    for (const [x, y] of pts) { ink(L, 0.44); L.rect(x - 1, y - 10, 2, 11, WOOD[2]); L.rect(x - 1, y - 10, 1, 11, WOOD[4]); }
  }
  function sotdae(L, x, y) { shadow(L, x + 1, y + 1, 3, 1); ink(L, 0.445); L.rect(x, y - 24, 1, 25, WOOD[2]); L.rect(x - 2, y - 26, 5, 2, HANJI[3]); L.rect(x + 3, y - 26, 1, 1, PETAL[3]); L.rect(x - 3, y - 27, 2, 1, HANJI[2]); }
  function umul(L, x, b) {
    shadow(L, x + 3, b, 13, 4);
    paintSurface(L, shapeOp(shapeRect(x - 9, b - 8, 19, 6), shapeEllipse(x, b - 3, 9.5, 4), 'or'), formRound({ of: 'cylinder', box: [x - 9, b - 8, 19, 11], bands: 3 }), { ramp: ROCK, body: 5, occ: 0, pattern: patternOf('courses', { cell: 4, seed: 3 }) }, { z: 0.46 });
    paintSurface(L, shapeEllipse(x, b - 8, 9.5, 3), formPlane({ origin: [x, b - 8], pitch: 50 }), { ramp: WOOD, body: 4, occ: 0, pattern: patternOf('streaks', { along: 'u', cell: [2, 8], amount: 0.3, seed: 2 }) }, { z: 0.456 });
    ink(L, 0.45); L.rect(x - 8, b - 22, 2, 14, WOOD[2]); L.rect(x + 7, b - 22, 2, 14, WOOD[2]); L.rect(x - 9, b - 23, 19, 2, WOOD[3]); L.rect(x + 1, b - 21, 1, 6, HANJI[2]); L.rect(x - 1, b - 15, 5, 4, WOOD[4]); L.rect(x - 1, b - 15, 5, 1, WOOD[5]);
  }
  /** 정자: 네 기둥 위 기와지붕. w 너비 (21 작은 정자). */
  function jeongja(L, x, b, w = 21) {
    const hw = Math.floor(w / 2), ph = Math.round(w * 0.68);
    shadow(L, x + 3, b + 1, hw + 6, 4);
    giban(L, x - hw, b - 3, w - 1, 3, 0.462);
    ink(L, 0.458); for (const px of [x - hw + 1, x + hw - 2]) { L.rect(px, b - ph - 3, 2, ph, ONGGI[2]); L.rect(px, b - ph - 3, 1, ph, ONGGI[3]); } L.rect(x - hw, b - 8, w, 1, WOOD[3]); L.rect(x - hw, b - 7, w, 3, WOOD[4]);
    giwa(L, x - hw, b - ph - 4, w, Math.round(w * 0.42), 0.452, { over: Math.round(w / 4), lift: 3, hip: Math.round(w / 7), dan: true });
  }
  function soseul(L, x, b, half = 64) {
    for (const [x0, x1] of [[x - half, x - 13], [x + 13, x + half]]) { if (x1 - x0 < 2) continue; paintSurface(L, shapeRect(x0, b - 10, x1 - x0, 10), formFlat(), { ramp: HANJI, body: 4, occ: 0, pattern: patternOf('courses', { cell: 4, seed: x0 }) }, { z: 0.452 }); ink(L, 0.45); L.rect(x0, b - 4, x1 - x0, 4, ROCK[4]); for (let k = x0; k < x1; k += 5) L.rect(k, b - 4, 1, 4, ROCK[3]); L.rect(x0 - 1, b - 12, x1 - x0 + 2, 2, GIWA[2]); for (let k = x0; k < x1; k += 2) L.put(k, b - 12, GIWA[4]); }
    hwall(L, x - 13, b, 26, 16, 0.446, 2, { doors: [] });
    ink(L, 0.444); L.rect(x - 9, b - 13, 18, 13, ONGGI[1]); L.rect(x - 8, b - 12, 7, 12, ONGGI[3]); L.rect(x + 1, b - 12, 7, 12, ONGGI[3]); L.rect(x - 2, b - 7, 1, 2, PETAL[3]); L.rect(x + 1, b - 7, 1, 2, PETAL[3]);
    giwa(L, x - 13, b - 16, 26, 12, 0.44, { over: 5, lift: 4, hip: 4, dan: true });
  }
  /** 석등 / 청사초롱 기둥: 밤에 불 켜지는 작은 등. */
  function lamp(L, x, y) { shadow(L, x + 1, y + 1, 3, 1); ink(L, 0.45); L.rect(x, y - 15, 2, 16, WOOD[1]); L.rect(x - 2, y - 19, 6, 5, RED[1]); L.rect(x - 1, y - 18, 4, 3, RED[2]); L.rect(x - 2, y - 15, 6, 1, TEAL[2]); L.rect(x - 1, y - 20, 4, 1, WOOD[0]); }
  /** 깃발 · 번기: 장대에 세로 천. */
  function banner(L, x, y, c = RED[1]) { ink(L, 0.44); L.rect(x, y, 1, 22, WOOD[1]); L.rect(x + 1, y + 1, 6, 14, c); L.rect(x + 1, y + 1, 6, 1, TEAL[2]); L.rect(x + 3, y + 4, 2, 6, HANJI[4]); L.rect(x + 1, y + 15, 2, 2, c); L.rect(x + 5, y + 15, 2, 2, c); }
  /** 난전: 기둥 넷에 흰 차일, 좌판. */
  function stall(L, x, b, w = 26) {
    shadow(L, x + w / 2 + 2, b + 1, w * 0.6, 3);
    ink(L, 0.452); for (const px of [x, x + w - 2]) L.rect(px, b - 18, 2, 18, WOOD[2]);
    L.rect(x - 1, b - 7, w + 2, 2, WOOD[4]); L.rect(x, b - 5, w, 5, WOOD[1]); L.rect(x + 1, b - 5, w - 2, 1, WOOD[3]);
    for (let k = 0; k < w - 4; k += 4) { L.rect(x + 2 + k, b - 9, 3, 2, [RED[2], PETAL[2], LEAF[4], THATCH_[3]][(k >> 2) % 4]); }
    const cloth = shapePoly([x - 4, b - 17, x + w / 2, b - 22, x + w + 4, b - 17, x + w + 2, b - 14, x - 2, b - 14]);
    paintSurface(L, cloth, formPlane({ origin: [x, b - 16], pitch: 30 }), { ramp: HANJI, body: 3, occ: 0, pattern: patternOf('streaks', { along: 'u', cell: [5, 3], amount: 0.2, seed: x }) }, { z: 0.448 });
    ink(L, 0.446); L.rect(x - 2, b - 14, w + 4, 1, HANJI[1]);
  }

  /** 볏가리: 볏짚을 원뿔로 쌓고 꼭대기를 묶었다 (건초 더미 자리). */
  function sheaf(L, x, y, r) {
    shadow(L, x + 2, y + 1, r + 3, 3);
    const h = r * 2.4;
    paintSurface(L, shapeEdge(shapePoly([x - r, y, x - r * 0.8, y - h * 0.45, x - r * 0.25, y - h, x + r * 0.25, y - h, x + r * 0.8, y - h * 0.45, x + r, y]), { kind: 'scallop', amp: 1, cell: 3, sides: 'bottom', seed: x }), formRound({ of: 'cone', box: [x - r, y - h, r * 2, h], bands: 3, light: [-1, -0.4] }), { ramp: THATCH_, body: 3, occ: 0, pattern: patternOf('streaks', { along: 'v', cell: [2, 5], amount: 0.35, seed: x }) }, { z: 0.46 });
    ink(L, 0.457); L.rect(x - 2, Math.round(y - h) - 2, 4, 3, THATCH_[1]); L.rect(x - Math.round(r * 0.7), Math.round(y - h * 0.45), Math.round(r * 1.4), 1, THATCH_[1]);
  }

  /* ----- 역할 ----- */
  const hanok = {
    ramps: () => ({ lit: [GIWA.slice(0, 6), HANJI.slice(1, 6)], flat: [THATCH_, TEAL, ONGGI, GIWA, ...(MASK ? [MAG, YEL] : [])] }),
    /** 활엽수 (서양 사과나무 자리): 감나무. */
    tree: gam,
    /** 침엽수 (서양 측백 자리): 소나무. */
    conifer: (L, x, y, h, seed) => pine(L, x, y, h * 1.05, seed),
    /** 섬 가장자리 울타리: 돌담. */
    fence: doldam,
    /** 우리 · 밭 울타리: 싸리울. */
    pen: ssari,
    roof: (L, x0, e, w, rh, z, o = {}) => (o.humble ? thatch(L, x0, e, w, rh, z) : giwa(L, x0, e, w, rh, z, o)),
    wall: hwall, base: giban, porch: maru, chimney, jars: jangdok, well: umul, lamp, pavilion: jeongja, gate: soseul, banner, stall, totem: sotdae, sheaf,
    /** 집 한 채: 기단 + 벽 + 지붕 (+ 툇마루). x 왼쪽, b 밑, w 너비, h 벽 높이, rh 지붕 높이. */
    house(L, { x, b, w, h, rh, z = 0.48, bays = 3, doors = [1], humble = false, grand = false, open = [], porch = true, base = 3 }) {
      shadow(L, x + w / 2 + 3, b + base + 1, w * 0.62, 4);
      if (base) giban(L, x, b, w, base, z + 0.004);
      hwall(L, x, b, w, h, z, bays, { doors, earth: humble, open });
      if (porch) maru(L, x + 2, b, w - 4, z - 0.006);
      if (humble) thatch(L, x, b - h, w, rh, z - 0.01);
      else giwa(L, x, b - h, w, rh, z - 0.01, { over: Math.max(5, Math.round(w / 9)), lift: grand ? 5 : 3, hip: Math.round(w / 5.5), dan: grand });
    },
  };
  // 다른 테마는 파일마다 따로 (kits/wa.js · chinese.js · desert.js): 한옥과 같은 역할 함수를 돌려준다.
  const ctx = { R, shadow, ink, MASK, MAG, YEL, paper, tileRoof, lin };
  const kits = { hanok, wa: () => waKit(ctx), chinese: () => chineseKit(ctx), desert: () => desertKit(ctx), pink: () => pinkKit(ctx) };
  const pick = kits[/** @type {'hanok'} */ (THEME)];
  const K0 = typeof pick === 'function' ? pick() : pick;
  /* 테마 상징물: 섬마다 나무 자리 몇 곳에 선다 (한옥 장승 · 솟대, 일본풍 토리이 · 석등, 중국풍 탑 · 홍등, 사막 천막 · 물항아리). */
  const P = (L, x, y, c) => L.put(x, y, c);
  /** 작은 그림을 k 배로: 도안 좌표 (밑 가운데 기준) 를 키워서 칠한다. */
  const big = (L, x, y, k) => ({ r: (dx, dy, w, h, c) => L.rect(Math.round(x + dx * k), Math.round(y + dy * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), c) });
  function jangseung(L, x, y) {   // 장승 한 쌍: 검은 관 쓴 천하대장군, 맨머리 지하여장군. 퉁방울 눈 · 이 드러낸 입 · 몸에 붉은 글씨 줄.
    const k = 1.5, B = big(L, x, y, k);
    shadow(L, x + 2, y + 1, 13, 3); ink(L, 0.452);
    for (const [px, h, hat] of [[-5, 22, true], [5, 19, false]]) {
      B.r(px - 2, -h, 5, h + 1, WOOD[3]); B.r(px - 2, -h, 1, h + 1, WOOD[5]); B.r(px + 2, -h, 1, h + 1, WOOD[1]);
      const fy = -h;
      if (hat) { B.r(px - 3, fy - 3, 7, 2, 0x24222a); B.r(px - 1, fy - 5, 3, 2, 0x24222a); } else B.r(px - 2, fy - 1, 5, 1, 0x3a2a24);
      B.r(px - 2, fy + 1, 5, 1, 0x3a2a24);
      B.r(px - 2, fy + 2, 2, 2, 0xffffff); B.r(px + 1, fy + 2, 2, 2, 0xffffff); B.r(px - 1, fy + 3, 1, 1, 0x24222a); B.r(px + 1, fy + 3, 1, 1, 0x24222a);
      B.r(px, fy + 4, 1, 2, WOOD[1]);
      B.r(px - 2, fy + 6, 5, 1, 0xffffff); B.r(px - 2, fy + 7, 5, 1, RED[1]);
      for (let j = fy + 10; j < -2; j += 2) B.r(px, j, 1, 1, RED[1]);
    }
  }
  function sotdaeTrio(L, x0, y0) { const B = big(L, x0, y0, 1.4), x = 0, y = 0; for (const [dx, h] of [[-5, 26], [0, 30], [5, 23]]) { ink(L, 0.452); B.r(x + dx, y - h, 1, h + 1, WOOD[2]); B.r(x + dx - 2, y - h - 2, 5, 2, WOOD[4]); B.r(x + dx + 3, y - h - 2, 1, 1, PETAL[3]); B.r(x + dx - 3, y - h - 3, 1, 1, WOOD[4]); } shadow(L, x0 + 1, y0 + 1, 7, 2); }
  function torii(L, x, y) {        // 토리이: 붉은 두 기둥, 끝이 들린 검은 가사기, 누키.
    const B = big(L, x, y, 1.5);
    shadow(L, x + 2, y + 1, 13, 3); ink(L, 0.452);
    for (const px of [-6, 5]) { B.r(px, -17, 2, 18, RED[1]); B.r(px, -17, 1, 18, RED[2]); B.r(px - 1, -1, 4, 2, 0x24222a); }
    B.r(-9, -20, 20, 2, 0x24222a); B.r(-10, -21, 1, 1, 0x24222a); B.r(11, -21, 1, 1, 0x24222a); B.r(-8, -18, 18, 1, RED[1]);
    B.r(-8, -14, 18, 2, RED[1]); B.r(-8, -14, 18, 1, RED[2]); B.r(0, -18, 1, 4, RED[0]);
  }
  function ishidoro(L, x0, y0) { const B = big(L, x0, y0, 1.4), x = 0, y = 0;     // 석등: 받침 · 기둥 · 불집 (밤엔 창으로 켜진다) · 갓 · 보주.
    shadow(L, x0 + 1, y0 + 1, 5, 2); ink(L, 0.452);
    B.r(x - 3, y - 2, 7, 3, ROCK[3]); B.r(x - 1, y - 9, 3, 7, ROCK[4]); B.r(x - 3, y - 13, 7, 4, ROCK[3]); B.r(x - 2, y - 12, 2, 2, paper(PETAL[2])); B.r(x + 1, y - 12, 2, 2, paper(PETAL[2]));
    B.r(x - 5, y - 15, 11, 2, ROCK[5]); B.r(x - 3, y - 16, 7, 1, ROCK[4]); B.r(x, y - 18, 1, 2, ROCK[4]);
  }
  function pagoda(L, x0, y0) { const B = big(L, x0, y0, 1.4), x = 0, y = 0;       // 작은 탑: 붉은 몸 세 층, 층마다 휜 처마, 꼭대기 금 보주.
    shadow(L, x0 + 2, y0 + 1, 7, 2); ink(L, 0.452);
    for (let k = 0; k < 3; k++) { const w = 8 - k * 2, by = y - k * 8; B.r(x - w / 2, by - 6, w, 6, RED[1]); B.r(x - w / 2, by - 6, 1, 6, RED[2]); B.r(x - 1, by - 4, 2, 3, PETAL[2]); B.r(x - w / 2 - 3, by - 8, w + 6, 2, 0x2e6a4a); B.r(x - w / 2 - 4, by - 9, 1, 1, 0x2e6a4a); B.r(x + w / 2 + 3, by - 9, 1, 1, 0x2e6a4a); }
    B.r(x - 1, y - 28, 2, 3, PETAL[3]);
  }
  function lanternPole(L, x0, y0) { const B = big(L, x0, y0, 1.4), x = 0, y = 0;  // 홍등 기둥: 가로대에 붉은 등 셋.
    shadow(L, x0 + 1, y0 + 1, 6, 2); ink(L, 0.452);
    B.r(x, y - 22, 2, 23, WOOD[1]); B.r(x - 7, y - 22, 16, 1, WOOD[1]);
    for (const dx of [-6, 1, 7]) { B.r(x + dx, y - 21, 1, 1, WOOD[0]); B.r(x + dx - 1, y - 20, 3, 4, RED[1]); B.r(x + dx, y - 19, 1, 1, paper(RED[2])); B.r(x + dx - 1, y - 20, 3, 1, PETAL[3]); }
  }
  function tent(L, x0, y0) { const B = big(L, x0, y0, 1.4), x = 0, y = 0;         // 줄무늬 천막: 기둥 위로 늘어진 천, 앞이 열려 있다.
    shadow(L, x0 + 2, y0 + 1, 11, 3); ink(L, 0.452);
    for (let j = 0; j < 10; j++) { const w = 3 + Math.round(j * 1.1); for (let i = -w; i <= w; i++) B.r(x + i, y - 12 + j, 1, 1, ((i + 40) >> 1) % 2 ? 0xe8dcc0 : RED[1]); }
    B.r(x - 2, y - 5, 5, 5, WOOD[0]); B.r(x, y - 15, 1, 4, WOOD[2]); B.r(x + 1, y - 15, 1, 1, PETAL[3]);
  }
  function jarCluster(L, x0, y0) { const B = big(L, x0, y0, 1.4), x = 0, y = 0;   // 물항아리 셋: 흙빛 몸, 파란 띠.
    shadow(L, x0 + 2, y0 + 1, 9, 2); ink(L, 0.452);
    for (const [dx, h] of [[-5, 7], [0, 9], [5, 6]]) { B.r(x + dx - 2, y - h, 5, h, 0xc0844a); B.r(x + dx - 2, y - h, 1, h, 0xdca068); B.r(x + dx + 2, y - h, 1, h, 0x8a5a30); B.r(x + dx - 1, y - h - 1, 3, 1, 0x8a5a30); B.r(x + dx - 2, y - Math.round(h / 2), 5, 1, 0x3a8ac8); }
  }
  const LANDMARKS = { hanok: [jangseung, sotdaeTrio], wa: [torii, ishidoro], chinese: [pagoda, lanternPole], desert: [tent, jarCluster], pink: [(L, x, y) => K0.totem(L, x, y), (L, x, y) => K0.jars(L, x, y)] }[THEME] ?? [];
  const landmark = (L, x, y, seed = 0) => { const f = LANDMARKS[Math.abs(seed) % LANDMARKS.length]; if (f) { claim(x - 16, y - 36, x + 16, y + 1); f(L, x, y); } };
  // 테마마다 같은 자리 기록: 건물을 그리는 역할 함수를 감싼다.
  const K = { ...K0, later, flush, claim, landmark,
    house: (L, o) => { const over = Math.max(6, Math.round(o.w / 9)); claim(o.x - over, o.b - o.h - o.rh - 4, o.x + o.w + over, o.b + (o.base ?? 3) + 1); return K0.house(L, o); },
    roof: (L, x0, e, w, rh, z, o) => { claim(x0 - 6, e - rh - 4, x0 + w + 6, e + 4); return K0.roof(L, x0, e, w, rh, z, o); },
    wall: (L, x0, b, w, h, z, bays, o) => { claim(x0, b - h, x0 + w, b); return K0.wall(L, x0, b, w, h, z, bays, o); },
    pavilion: (L, x, b, w = 21) => { claim(x - w / 2 - w / 4, b - w * 1.3, x + w / 2 + w / 4, b + 2); return K0.pavilion(L, x, b, w); },
    gate: (L, x, b, half = 64) => { claim(x - 16, b - 30, x + 16, b + 1); claim(x - half, b - 12, x + half, b + 1); return K0.gate(L, x, b, half); },
    stall: (L, x, b, w = 26) => { claim(x - 4, b - 24, x + w + 4, b + 1); return K0.stall(L, x, b, w); },
    well: (L, x, b) => { claim(x - 11, b - 26, x + 11, b + 2); return K0.well(L, x, b); },
  };
  if (!K) throw new Error(`테마 도구 없음: ${THEME}`);
  return K;
}
