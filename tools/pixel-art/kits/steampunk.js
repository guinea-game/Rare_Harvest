// @ts-check
// 스팀펑크 테마 도구: kit.js 의 hanok 과 같은 역할 함수를 돌려준다 (ramps tree conifer fence pen roof wall base porch chimney jars well lamp pavilion gate banner stall totem sheaf house farmTier).
// 붉은 벽돌 · 리벳 박힌 철판 · 녹청 구리 지붕 (한 장씩, tileRoof) · 둥근 현창 · 놋쇠 파이프와 톱니 · 높은 연통 · 가스등 · 주철 난간 · 비행선.
import { rampFrom, shapeRect, shapePoly, shapeEllipse, shapeEdge, shapeOp, formFlat, formPlane, formRound, patternOf, paintSurface, crownMass, treeTrunk, hash2 } from './engine/pixelcore.js';

/** @param {any} ctx */
export function steampunkKit(ctx) {
  const { R, shadow, ink, MASK, MAG, YEL, paper } = ctx;
  const { LEAF, PINE, ROCK, WOOD, PATH, WATER, RED, PETAL, GLASS } = R;

  /* ---------- 색 (새 램프 넷) ---------- */
  const COPPER_ = rampFrom([0x183632, 0x285a50, 0x3a8470, 0x62ae94, 0x9cd2b8], 7);   // 녹청 구리판 지붕
  const BRICK = rampFrom([0x46181a, 0x742a22, 0xa24432, 0xc86848, 0xdc9468], 6);     // 붉은 벽돌
  const IRON_ = rampFrom([0x1c1e24, 0x32363e, 0x4c525c, 0x747c86, 0xa2aab2], 7);     // 철판 · 주철
  const BRASS = rampFrom([0x543408, 0x8c5a14, 0xc08a28, 0xe2b84a, 0xf2d684], 6);     // 놋쇠 · 톱니
  const COPPER = MASK ? MAG : COPPER_, IRON = MASK ? MAG : IRON_, DOME = MASK ? MAG : BRASS;
  const PANE = 0xf4e4a8;                                                               // 현창 호박색 유리 (밤에 켜진다: 원본에서 밝아야 불빛 자리로 잡힌다)

  /** 톱니바퀴: 가운데 (x, y), 반지름 r. */
  function gear(L, x, y, r, c = BRASS) {
    for (let a = 0; a < 360; a += 6) {
      const t = a * Math.PI / 180, tooth = (a / 6) % 4 < 2 ? 1 : 0;
      for (let k = r - 1; k <= r + tooth; k++) L.put(Math.round(x + Math.cos(t) * k), Math.round(y + Math.sin(t) * k), c[3]);
    }
    L.rect(x - 1, y - 1, 3, 3, c[1]);
  }
  /** 둥근 현창: 놋쇠 테 안의 유리. */
  function porthole(L, x, y, r = 3) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d <= r + 0.3) L.put(x + i, y + j, d > r - 1 ? BRASS[3] : paper(PANE)); }
  }

  /* ---------- 지붕: 곧은 처마, 녹청 구리판을 한 장씩 (평민은 골함석), 용마루에 주철 장식 난간, 양끝 놋쇠 구슬 ---------- */
  function roof(L, x0, e, w, rh, z, { over = 6, lift = 1, hip = 8, dan = false, humble = false } = {}) {
    const T = humble ? IRON : COPPER;
    const l = x0 - over, r = x0 + w + over;
    const ey = (x) => { const d = Math.abs((x - l) / (r - l) - 0.5) * 2; return e + 2 - Math.round(lift * d ** 6); };
    const xa = l + over + hip, xb = r - over - hip, top = e - rh, eaveY = e + 2;
    ctx.tileRoof(L, { side: (y) => { const t = (y - top) / (eaveY - top); return [ctx.lin(xa, l, t), ctx.lin(xb, r, t)]; }, ey, yTop: top, yEave: eaveY, T, z, l, r });
    ink(L, z - 0.004);
    for (let x = Math.ceil(l); x <= Math.floor(r); x++) L.put(x, ey(x) + 1, IRON_[0]);                 // 처마 그늘
    L.rect(xa - 1, top - 1, xb - xa + 2, 2, IRON_[1]); L.rect(xa - 1, top - 1, xb - xa + 2, 1, IRON_[3]); // 용마루 덮개
    if (!humble) for (let x = Math.ceil(xa); x <= Math.floor(xb); x += 2) { L.put(x, top - 2, IRON_[2]); if (x % 4 === 0) L.put(x, top - 3, IRON_[3]); }   // 장식 난간
    for (const cx of [Math.round(xa) - 1, Math.round(xb) + 1]) { L.rect(cx - 1, top - 4, 2, 3, BRASS[2]); L.put(cx - 1, top - 4, BRASS[4]); }   // 놋쇠 구슬
    if (dan) gear(L, Math.round((xa + xb) / 2), top - 4, 3);                                            // 용마루 가운데 톱니
    for (let x = x0 - 2; x <= x0 + w + 2; x += 4) L.put(x, e + 3, BRASS[1]);                            // 처마 받침 볼트
  }

  /** 벽: 붉은 벽돌 (평민은 리벳 철판), 철 기둥, 둥근 현창, 리벳 철문, 위에 놋쇠 파이프. */
  function wall(L, x0, b, w, h, z, bays, { doors = [], earth = false, open = [] } = {}) {
    paintSurface(L, shapeRect(x0, b - h, w, h), formFlat(), { ramp: earth ? IRON_ : BRICK, body: 3, occ: 0 }, { z });
    ink(L, z - 0.002);
    // 벽돌: 가로 줄눈 3줄마다 (작은 점은 마무리 단계가 지우므로 긴 줄로만). 철판은 판 이음 줄.
    L.rect(x0, b - h, w, h, earth ? IRON_[2] : BRICK[2]);
    for (let y = b - h + 2; y < b; y += 3) L.rect(x0, y, w, 1, earth ? IRON_[1] : BRICK[1]);
    if (earth) for (let y = b - h + 2; y < b - 1; y += 4) for (let x = x0 + 2; x < x0 + w - 1; x += 4) L.put(x, y, IRON_[4]);   // 리벳
    const bw = w / bays;
    for (let i = 0; i < bays; i++) {
      const x = Math.round(x0 + i * bw), xe = Math.round(x0 + (i + 1) * bw), mx = Math.round((x + xe) / 2);
      if (open.includes(i)) { L.rect(x + 1, b - h + 2, xe - x - 1, h - 3, IRON_[0]); L.rect(x + 1, b - h + 2, xe - x - 1, 1, BRASS[1]); }
      else if (doors.includes(i)) {
        const dw = Math.min(xe - x - 6, 6);
        L.rect(mx - (dw >> 1) - 1, b - h + 3, dw + 2, h - 3, IRON_[1]); L.rect(mx - (dw >> 1), b - h + 4, dw, h - 4, IRON_[2]);
        for (let y = b - h + 5; y < b - 1; y += 3) { L.put(mx - (dw >> 1), y, IRON_[4]); L.put(mx + (dw >> 1) - 1, y, IRON_[4]); }
        if (h > 12) porthole(L, mx, b - h + 7, 2); L.put(mx + (dw >> 1) - 2, b - Math.round(h / 2.5), BRASS[3]);
      } else if (!earth || i % 2 === 0) {
        if (xe - x >= 7 && h >= 10) porthole(L, mx, b - h + Math.round(h * 0.42), Math.min(3, Math.floor((xe - x - 3) / 2)));
      }
    }
    for (const x of [x0, x0 + w - 2]) { L.rect(x, b - h, 2, h, IRON_[2]); L.rect(x, b - h, 1, h, IRON_[3]); }   // 모서리 철 기둥만
    L.rect(x0, b - h, w, 2, BRASS[2]); L.rect(x0, b - h, w, 1, BRASS[3]); L.rect(x0, b - 2, w, 2, IRON_[1]);   // 놋쇠 파이프 · 밑 철판
  }
  function base(L, x0, b, w, h, z) {
    paintSurface(L, shapeRect(x0 - 3, b, w + 6, h), formFlat(), { ramp: ROCK, body: 4, occ: 0, pattern: patternOf('courses', { cell: 3, seed: x0 }) }, { z });
    ink(L, z - 0.002); L.rect(x0 - 3, b, w + 6, 1, ROCK[6]); const sx = Math.round(x0 + w / 2) - 5; L.rect(sx, b + h, 10, 2, IRON_[3]); L.rect(sx, b + h + 1, 10, 1, IRON_[1]);
  }
  /** 주철 난간 (벽 앞). */
  function porch(L, x0, b, w, z) { ink(L, z); L.rect(x0, b - 5, w, 1, IRON_[1]); L.rect(x0, b - 2, w, 1, IRON_[1]); for (let x = x0; x < x0 + w; x += 2) L.rect(x, b - 5, 1, 4, IRON_[x % 4 ? 2 : 3]); }
  /** 높은 연통: 철 원통에 놋쇠 띠, 위가 벌어진 갓. (x, y) 밑동, 꼭대기는 y - h - 2. */
  function chimney(L, x, y, h, z) {
    paintSurface(L, shapeRect(x - 2, y - h, 5, h), formRound({ of: 'cylinder', box: [x - 2, y - h, 5, h], bands: 3 }), { ramp: IRON_, body: 3, occ: 0 }, { z });
    ink(L, z - 0.003); for (let k = y - h + 4; k < y; k += 6) L.rect(x - 2, k, 5, 1, BRASS[2]);
    L.rect(x - 3, y - h - 1, 7, 1, IRON[2]); L.rect(x - 4, y - h - 2, 9, 1, IRON[3]);
  }
  /** 놋쇠 가스통 · 쇠 드럼통 무리 (장독 자리). */
  function jars(L, x, y, small = false) {
    shadow(L, x + 2, y + 1, small ? 9 : 15, 3);
    const tank = (cx, by, hw, hh, ramp) => {
      ink(L, 0.462);
      for (let j = 0; j < hh; j++) { L.rect(cx - hw, by - hh + j, hw * 2, 1, ramp[2]); L.put(cx - hw, by - hh + j, ramp[1]); L.put(cx - hw + 1, by - hh + j, ramp[3]); L.put(cx + hw - 1, by - hh + j, ramp[0]); }
      L.rect(cx - hw + 1, by - hh - 1, hw * 2 - 2, 1, ramp[3]); L.rect(cx - hw, by - Math.round(hh / 2), hw * 2, 1, ramp[1]);
    };
    if (small) { tank(x - 3, y, 3, 7, BRASS); tank(x + 5, y, 3, 5, IRON_); return; }
    tank(x - 9, y, 4, 9, BRASS); tank(x + 1, y, 4, 7, IRON_); tank(x + 10, y, 3, 9, BRASS);
    ink(L, 0.458); L.rect(x - 9, y - 12, 1, 3, IRON_[2]); L.rect(x - 9, y - 12, 12, 1, BRASS[2]); L.rect(x + 2, y - 12, 1, 4, BRASS[2]);   // 이은 파이프
  }
  /** 수동 펌프 우물: 돌 수반, 쇠 펌프 기둥과 손잡이, 꼭지. */
  function well(L, x, b) {
    shadow(L, x + 3, b, 13, 4);
    paintSurface(L, shapeOp(shapeRect(x - 9, b - 7, 19, 5), shapeEllipse(x, b - 3, 9.5, 4), 'or'), formRound({ of: 'cylinder', box: [x - 9, b - 7, 19, 10], bands: 3 }), { ramp: ROCK, body: 5, occ: 0, pattern: patternOf('courses', { cell: 4, seed: 3 }) }, { z: 0.46 });
    paintSurface(L, shapeEllipse(x, b - 7, 7, 2), formFlat(), { ramp: WATER, body: 1, occ: 0 }, { z: 0.456 });
    ink(L, 0.45); L.rect(x + 3, b - 22, 3, 16, IRON_[2]); L.rect(x + 3, b - 22, 1, 16, IRON_[3]); L.rect(x + 2, b - 23, 5, 2, BRASS[2]);
    L.rect(x - 2, b - 17, 5, 2, IRON_[2]); L.rect(x - 2, b - 16, 1, 3, IRON_[1]); for (let k = 0; k < 8; k++) L.put(x + 6 + k, b - 22 - (k >> 1), IRON_[3]);
    gear(L, x + 4, b - 12, 2);
  }
  /** 가스등: 주철 기둥, 유리 등갓 (밤에 켜진다), 놋쇠 갓. */
  function lamp(L, x, y) {
    shadow(L, x + 1, y + 1, 3, 1); ink(L, 0.45);
    L.rect(x, y - 15, 2, 16, IRON_[2]); L.rect(x, y - 15, 1, 16, IRON_[3]); L.rect(x - 1, y - 1, 4, 2, IRON_[1]);
    L.rect(x - 2, y - 20, 6, 5, IRON_[1]); L.rect(x - 1, y - 19, 4, 3, paper(PANE)); L.rect(x - 2, y - 21, 6, 1, BRASS[2]); L.rect(x, y - 22, 2, 1, BRASS[3]);
  }
  /** 놋쇠 돔 정자: 철 기둥, 둥근 놋쇠 지붕, 꼭대기 톱니. w 너비. */
  function pavilion(L, x, b, w = 21) {
    const hw = Math.floor(w / 2), ph = Math.round(w * 0.7);
    shadow(L, x + 3, b + 1, hw + 6, 4);
    base(L, x - hw, b - 3, w - 1, 3, 0.462);
    ink(L, 0.458); for (const px of [x - hw + 1, x + hw - 2]) { L.rect(px, b - ph - 3, 2, ph, IRON_[2]); L.rect(px, b - ph - 3, 1, ph, IRON_[3]); } porch(L, x - hw, b - 3, w, 0.457);
    const dy = b - ph - 4, dr = Math.round(w * 0.42);
    paintSurface(L, shapeOp(shapeEllipse(x, dy, hw + 3, dr), shapeRect(x - hw - 4, dy - dr - 1, w + 8, dr + 1), 'and'), formRound({ of: 'sphere', box: [x - hw - 3, dy - dr, w + 6, dr * 2], bands: 4, light: [-1, -0.5] }), { ramp: DOME, body: 3, occ: 0 }, { z: 0.452 });
    ink(L, 0.449); L.rect(x - hw - 4, dy, w + 8, 2, BRASS[1]); L.rect(x - hw - 4, dy, w + 8, 1, BRASS[3]); L.rect(x, dy - dr - 4, 1, 4, IRON_[2]); gear(L, x, dy - dr - 5, 2);
  }
  /** 톱니 철문: 주철 기둥 둘, 아치 위 큰 톱니, 양옆 난간. */
  function gate(L, x, b, half = 64) {
    for (const [x0, x1] of [[x - half, x - 16], [x + 16, x + half]]) { if (x1 - x0 < 2) continue; fence(L, [[x0, b], [x1, b]]); }
    ink(L, 0.446); for (const px of [x - 15, x + 12]) { L.rect(px, b - 26, 4, 26, BRICK[2]); L.rect(px, b - 26, 1, 26, BRICK[3]); L.rect(px - 1, b - 28, 6, 2, BRASS[2]); }
    for (let k = -11; k <= 11; k += 2) { L.rect(x + k, b - 18 + Math.round(Math.abs(k) * 0.3), 1, 18 - Math.round(Math.abs(k) * 0.3), IRON_[2]); L.put(x + k, b - 19 + Math.round(Math.abs(k) * 0.3), IRON_[3]); }
    L.rect(x - 11, b - 10, 23, 1, IRON_[1]); L.rect(x - 12, b - 21, 25, 2, IRON_[1]);
    gear(L, x, b - 25, 5);
  }
  /** 비행선 깃발: 장대에 비행선 그림이 든 깃발. */
  function banner(L, x, y, c = BRICK[2]) {
    ink(L, 0.44); L.rect(x, y, 1, 22, IRON_[2]); L.rect(x - 1, y - 1, 3, 1, BRASS[3]);
    L.rect(x + 1, y + 1, 8, 12, c); L.rect(x + 1, y + 1, 8, 1, BRASS[3]); L.rect(x + 1, y + 12, 8, 1, BRASS[3]);
    L.rect(x + 2, y + 4, 6, 3, BRASS[3]); L.rect(x + 3, y + 3, 4, 1, BRASS[2]); L.rect(x + 4, y + 7, 2, 2, IRON_[2]);
  }
  /** 증기 노점: 철 좌판, 구리 차양, 김이 오르는 연통. */
  function stall(L, x, b, w = 26) {
    shadow(L, x + w / 2 + 2, b + 1, w * 0.6, 3);
    ink(L, 0.452); for (const px of [x, x + w - 2]) L.rect(px, b - 18, 2, 18, IRON_[2]);
    L.rect(x - 1, b - 7, w + 2, 2, BRASS[2]); L.rect(x, b - 5, w, 5, IRON_[1]); L.rect(x + 1, b - 5, w - 2, 1, IRON_[3]);
    for (let k = 0; k < w - 4; k += 4) L.rect(x + 2 + k, b - 9, 3, 2, [RED[2], PETAL[2], LEAF[4], BRASS[3]][(k >> 2) % 4]);
    const cloth = shapePoly([x - 4, b - 17, x + w / 2, b - 21, x + w + 4, b - 17, x + w + 2, b - 14, x - 2, b - 14]);
    paintSurface(L, cloth, formPlane({ origin: [x, b - 16], pitch: 30 }), { ramp: COPPER_, body: 3, occ: 0, pattern: patternOf('streaks', { along: 'u', cell: [4, 3], amount: 0.2, seed: x }) }, { z: 0.448 });
    ink(L, 0.446); L.rect(x - 2, b - 14, w + 4, 1, BRASS[2]); L.rect(x + w - 6, b - 26, 2, 8, IRON_[2]); L.rect(x + w - 7, b - 27, 4, 1, BRASS[3]);
  }
  /** 압력계 기둥 (솟대 자리): 놋쇠 관 위 둥근 계기판. */
  function totem(L, x, y) {
    shadow(L, x + 1, y + 1, 4, 1); ink(L, 0.445);
    L.rect(x, y - 18, 2, 19, BRASS[2]); L.rect(x, y - 18, 1, 19, BRASS[3]); L.rect(x - 1, y - 8, 4, 1, BRASS[1]);
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const d = Math.hypot(i, j); if (d <= 3.3) L.put(x + 1 + i, y - 22 + j, d > 2.3 ? BRASS[1] : 0xe0d8c0); }
    L.put(x + 1, y - 22, RED[1]); L.put(x + 2, y - 23, RED[1]); L.put(x + 1, y - 24, IRON_[1]);
  }
  /** 나무 상자 더미 (건초 자리). */
  function sheaf(L, x, y, r) {
    shadow(L, x + 2, y + 1, r + 3, 3); ink(L, 0.457);
    const box = (bx, by, s) => { L.rect(bx, by - s, s, s, WOOD[3]); L.rect(bx, by - s, s, 1, WOOD[5]); L.rect(bx, by - s, 1, s, WOOD[4]); L.rect(bx + s - 1, by - s, 1, s, WOOD[1]); for (let k = 0; k < s; k++) L.put(bx + k, by - s + k, WOOD[2]); L.put(bx + 1, by - 2, BRASS[2]); };
    box(x - r, y, r); box(x, y, r); box(x - Math.round(r / 2), y - r, r);
  }
  /** 활엽수: 둥근 잎 덩어리 (평범한 나무). */
  function tree(L, x, y, k, seed) {
    shadow(L, x + 4, y, 16 * k, 5 * k);
    treeTrunk(L.brush({ z: 0.47, occ: 0 }), { x, y, h: 22 * k, w: 5 * k, flare: 3, limbs: 3, ramp: WOOD, body: 2, seed });
    crownMass(L.brush({ z: 0.45, occ: 0 }), { x, y: y - 27 * k, rx: 18 * k, ry: 14 * k, ramp: LEAF, body: 4, clumps: 6, gaps: 0.1, marks: 0.16, seed });
  }
  /** 첨탑 나무: 시계탑 첨탑처럼 뾰족한 원뿔 정원수, 꼭대기 놋쇠 구슬. */
  function conifer(L, x, y, h, seed) {
    shadow(L, x + 2, y, h * 0.22, 3);
    ink(L, 0.47); L.rect(x - 1, y - 4, 3, 5, WOOD[2]);
    const wv = h * 0.2;
    paintSurface(L, shapeEdge(shapePoly([x, y - h, x + wv, y - 4, x - wv, y - 4]), { kind: 'wobble', amp: 1, cell: 3, seed }), formRound({ of: 'cone', box: [x - wv, y - h, wv * 2, h], bands: 3, light: [-1, -0.4] }), { ramp: PINE, body: 4, occ: 0, pattern: patternOf('clumps', { cell: 3, seed }) }, { z: 0.46 });
    ink(L, 0.455); L.rect(x, Math.round(y - h) - 2, 1, 2, BRASS[3]);
  }
  /** 주철 난간: 창끝 기둥, 가로대 둘. */
  function fence(L, pts) {
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); ink(L, 0.444);
        L.put(x, y - 7, IRON_[2]); L.put(x, y - 2, IRON_[2]); if (x % 3 === 0) { for (let dy = 1; dy < 9; dy++) L.put(x, y - dy, IRON_[dy === 8 ? 4 : 1]); } } }
    for (const [x, y] of pts) { ink(L, 0.44); L.rect(x - 1, y - 10, 3, 11, IRON_[2]); L.rect(x - 1, y - 10, 1, 11, IRON_[3]); L.rect(x - 1, y - 11, 3, 1, BRASS[3]); }
  }
  /** 파이프 울타리: 구리 관 두 줄과 놋쇠 이음쇠. */
  function pen(L, pts) {
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); ink(L, 0.445);
        L.put(x, y - 8, COPPER_[3]); L.put(x, y - 4, COPPER_[3]); L.brush({ ny: 0.4 }); L.put(x, y - 7, COPPER_[1]); L.put(x, y - 3, COPPER_[1]); } }
    for (const [x, y] of pts) { ink(L, 0.44); L.rect(x - 1, y - 11, 2, 12, IRON_[2]); L.rect(x - 1, y - 11, 1, 12, IRON_[3]); L.rect(x - 2, y - 9, 4, 2, BRASS[2]); L.rect(x - 2, y - 5, 4, 2, BRASS[2]); }
  }

  /** 집 한 채: 기단 + 벽 + 지붕 (+ 난간). humble 철판 오두막에 골함석, grand 용마루 톱니. */
  function house(L, { x, b, w, h, rh, z = 0.48, bays = 3, doors = [1], humble = false, grand = false, open = [], porch: pr = true, base: bh = 3 }) {
    shadow(L, x + w / 2 + 3, b + bh + 1, w * 0.62, 4);
    if (bh) base(L, x, b, w, bh, z + 0.004);
    wall(L, x, b, w, h, z, bays, { doors, earth: humble, open });
    if (pr && !humble) porch(L, x + 2, b, w - 4, z - 0.006);
    roof(L, x, b - h, w, rh, z - 0.01, { over: Math.max(5, Math.round(w / 9)), lift: 1, hip: Math.round(w / 6), dan: grand, humble });
  }
  /** 시계탑: 벽돌 탑, 놋쇠 시계판, 구리 뾰족 지붕. (x 가운데, b 밑). 시계판은 밝은 상아색 (밤에 켜진다). */
  function clockTower(L, x, b, h, z) {
    paintSurface(L, shapeRect(x - 8, b - h, 16, h), formRound({ of: 'cylinder', box: [x - 8, b - h, 16, h], bands: 3, light: [-1, -0.3] }), { ramp: BRICK, body: 3, occ: 0, pattern: patternOf('courses', { cell: 3, seed: x }) }, { z });
    ink(L, z - 0.003); L.rect(x - 8, b - h, 16, 2, BRASS[2]); for (let k = b - h + 14; k < b; k += 10) L.rect(x - 8, k, 16, 1, IRON_[1]);
    const cy = b - h + 8;
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const d = Math.hypot(i, j); if (d <= 5.3) L.put(x + i, cy + j, d > 4.1 ? BRASS[3] : paper(PANE)); }
    L.rect(x, cy - 3, 1, 4, IRON_[0]); L.rect(x, cy, 3, 1, IRON_[0]);
    const top = b - h, rr = 10;
    ctx.tileRoof(L, { side: (y) => { const t = (y - (top - 14)) / 14; return [ctx.lin(x, x - rr, t), ctx.lin(x, x + rr, t)]; }, ey: () => top, yTop: top - 14, yEave: top, T: COPPER, z: z - 0.006, l: x - rr, r: x + rr });
    ink(L, z - 0.008); L.rect(x, top - 19, 1, 5, IRON_[2]); L.rect(x - 1, top - 17, 3, 1, BRASS[3]);
  }
  /** 비행선 계류탑: 철골 격자 탑, 꼭대기에 매어 둔 작은 비행선. */
  function mooring(L, x, b, h, z) {
    shadow(L, x + 3, b + 1, 12, 3); ink(L, z);
    for (let y = b - h; y < b; y++) { const hw = Math.round(3 + (y - (b - h)) / h * 6); L.put(x - hw, y, IRON_[2]); L.put(x + hw, y, IRON_[1]); if ((y - b) % 6 === 0) for (let k = -hw; k <= hw; k++) L.put(x + k, y, IRON_[k % 2 ? 2 : 3]); }
    for (let y = b - h; y < b - 2; y += 6) { const hw = Math.round(3 + (y - (b - h)) / h * 6); for (let k = 0; k < 6; k++) { L.put(x - hw + Math.round(k * hw / 3), y + k, IRON_[2]); } }
    L.rect(x - 4, b - h - 2, 9, 2, BRASS[2]);
    const ay = b - h - 10;
    paintSurface(L, shapeEllipse(x + 10, ay, 13, 5), formRound({ of: 'sphere', box: [x - 3, ay - 5, 26, 10], bands: 4, light: [-1, -0.6] }), { ramp: BRICK, body: 3, occ: 0, pattern: patternOf('streaks', { along: 'u', cell: [4, 3], amount: 0.2, seed: x }) }, { z: z - 0.004 });
    ink(L, z - 0.006); L.rect(x - 3, ay, 26, 1, BRASS[2]); L.rect(x + 6, ay + 6, 8, 3, IRON_[2]); L.rect(x + 7, ay + 7, 2, 1, paper(PANE)); L.rect(x + 11, ay + 7, 2, 1, paper(PANE));
    L.rect(x + 21, ay - 4, 3, 8, BRASS[1]); L.rect(x + 1, ay + 3, 1, 4, IRON_[1]); L.rect(x + 1, b - h - 2, 1, 2, IRON_[1]);
  }

  /** 농장 집 단계: 0 철판 오두막 · 1 벽돌 공방 · 2 시계탑 저택 · 3 비행선 계류탑 대저택. 마당 둘레는 한옥 단계와 같은 자리. */
  function farmTier(L, tier, { rock, bush, CX }) {
    if (tier === 0) {
      house(L, { x: 194, b: 78, w: 54, h: 15, rh: 12, humble: true, bays: 3, doors: [1], base: 2, porch: false });
      chimney(L, 257, 79, 16, 0.476);
      jars(L, 166, 88); well(L, 290, 82); totem(L, 318, 90);
    }
    if (tier === 1) {
      house(L, { x: 186, b: 79, w: 74, h: 20, rh: 14, bays: 5, doors: [2], base: 4 });
      chimney(L, 271, 83, 22, 0.478); gear(L, 223, 55, 4);
      jars(L, 158, 92); well(L, 300, 86); lamp(L, 196, 92); lamp(L, 250, 92);
    }
    if (tier === 2) {
      house(L, { x: 196, b: 74, w: 58, h: 18, rh: 13, bays: 4, doors: [1, 2], base: 4, z: 0.49 });
      clockTower(L, 225, 60, 34, 0.494);
      chimney(L, 262, 78, 20, 0.486);
      for (const [wx, ww] of [[148, 42], [266, 42]]) house(L, { x: wx, b: 85, w: ww, h: 15, rh: 11, bays: 3, doors: [1], base: 3, z: 0.476 });
      fence(L, [[154, 98], [210, 98]]); fence(L, [[240, 98], [300, 98]]);
      lamp(L, 214, 100); lamp(L, 234, 100);
      chimney(L, 144, 89, 18, 0.478); jars(L, 336, 94); totem(L, 128, 96);
    }
    if (tier === 3) {
      house(L, { x: 186, b: 72, w: 74, h: 22, rh: 16, bays: 5, doors: [1, 2, 3], grand: true, base: 6, z: 0.49 });
      for (const [wx, ww] of [[144, 36], [266, 36]]) house(L, { x: wx, b: 82, w: ww, h: 15, rh: 10, bays: 3, doors: [1], base: 3, z: 0.476 });
      mooring(L, 330, 94, 44, 0.47);
      chimney(L, 140, 86, 18, 0.478); chimney(L, 306, 86, 18, 0.478);
      gate(L, 224, 102);
      lamp(L, 200, 104); lamp(L, 246, 104);
    }
    // 마당 둘레: 첨탑 나무 · 활엽수 · 덤불 · 돌 · 주철 난간. 큰 집일수록 집 둘레를 비운다.
    const zone = [null, [150, 330], [120, 352], [118, 380]][tier];
    const keep = (x, y) => !zone || y > 100 || x < zone[0] || x > zone[1];
    for (const [px, py, h, sd] of [[172, 78, 34, 1], [348, 80, 38, 2], [60, 124, 30, 3], [438, 136, 32, 4], [44, 162, 34, 5], [424, 198, 30, 6]]) if (keep(px, py)) conifer(L, px, py, h, sd);
    for (const [gx, gy, k, sd] of [[106, 93, 1.05, 12], [384, 92, 1.1, 14], [78, 110, 0.8, 13], [412, 114, 0.85, 15]]) if (keep(gx, gy)) tree(L, gx, gy, k, sd);
    rock(L, 128, 92, 8, 7, 1); rock(L, 428, 122, 8, 7, 3); rock(L, 428, 164, 13, 11, 4); rock(L, 104, 201, 11, 8, 5); rock(L, 372, 201, 11, 8, 6); rock(L, 60, 134, 7, 6, 7);
    for (const [bx, by, r, sd] of [[122, 98, 6, 6], [52, 146, 8, 7], [58, 176, 8, 8], [436, 150, 8, 9], [416, 172, 7, 10], [396, 198, 7, 11], [440, 180, 8, 12], [90, 112, 6, 13], [402, 118, 6, 14]]) if (keep(bx, by)) bush(L, bx, by, r, sd);
    fence(L, [[38, 150], [36, 164], [42, 178], [54, 188], [66, 194]]); fence(L, [[442, 152], [444, 168], [438, 184], [426, 194], [412, 201]]);
    for (let i = 0; i < 26; i++) { const vx = Math.round(48 + i * 15.4 + hash2(i, 5, 1) * 7), u = (vx - CX) / 213, y0 = Math.round(139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6)), n = 5 + Math.round(hash2(i, 6, 1) * 15); if (vx > 66 && vx < 96) continue; for (let j = 0; j < n; j++) { const dx = Math.round(Math.sin(j * 0.6 + i)); L.brush({ z: 0.54, occ: 0, nx: j % 4 < 2 ? -0.4 : 0.3, ny: -0.1 }); L.rect(vx + dx, y0 + j, j < n - 4 ? 4 : 2, 1, LEAF[3 + ((j >> 1) % 2) + (i % 2)]); } }
  }

  return {
    ramps: () => ({ lit: [COPPER.slice(0, 6), BRICK.slice(1, 6)], flat: [IRON_, BRASS, COPPER_, ...(MASK ? [MAG, YEL] : [])] }),
    /** 활엽수 (서양 사과나무 자리). */
    tree,
    /** 침엽수 (서양 측백 자리): 첨탑 원뿔 나무. */
    conifer: (L, x, y, h, seed) => conifer(L, x, y, h * 1.05, seed),
    fence, pen,
    roof: (L, x0, e, w, rh, z, o = {}) => roof(L, x0, e, w, rh, z, o),
    wall, base, porch, chimney, jars, well, lamp, pavilion, gate, banner, stall, totem, sheaf, house, farmTier,
  };
}
