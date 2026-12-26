// @ts-check
// 사막 오아시스 테마 도구: kit.js 의 hanok 과 같은 역할 함수를 돌려준다 (ramps tree conifer fence pen roof wall base porch chimney jars well lamp pavilion gate banner stall totem sheaf house farmTier).
// 흙벽돌 평지붕 집 · 돔 · 아치 창과 문 · 바람탑 · 줄무늬 차양천 · 파란 타일. 나무는 대추야자 · 키 큰 부채야자와 사이프러스, 담은 흙담, 우리는 야자잎 울.
// 땅은 초록 오아시스 그대로: 집 앞에만 모래 마당을 깐다.
import { rampFrom, shapeRect, shapePoly, shapeEllipse, shapeEdge, shapeOp, formFlat, formPlane, formRound, patternOf, paintSurface, crownMass, hash2 } from './engine/pixelcore.js';

/** @param {{ R: Record<string, number[]>, shadow: Function, ink: Function, MASK: boolean, MAG: number[], YEL: number[], paper: (c: number) => number }} ctx */
export function desertKit(ctx) {
  const { R, shadow, ink, MASK, MAG, YEL, paper } = ctx;
  const { LEAF, PINE, ROCK, WOOD, PATH, WATER, RED, PETAL, WALL } = R;

  /* ---------- 색 (새 램프 넷) ---------- */
  const ADOBE = rampFrom([0x7a4a34, 0xb67a54, 0xdcaa7a, 0xf2d2a4, 0xfff0d6], 7);   // 흙벽돌 벽
  const CLAY_ = rampFrom([0x5a2c20, 0x8e4a30, 0xbe7048, 0xe09a68], 5);              // 지붕 턱 · 옹기 · 바람탑 갓
  const TILE_ = rampFrom([0x123c5c, 0x1e6a94, 0x3aa0c8, 0x8ad8ec], 5);              // 파란 타일 · 돔
  const BRASS = rampFrom([0x6a4410, 0xb07a1e, 0xe8b440, 0xfff0a0], 5);              // 놋쇠 등 · 돔 꼭지
  /** 지붕으로 치는 면 (가림판 모드에선 자홍): 평지붕 턱 · 돔 · 천막. */
  const CLAY = MASK ? MAG : CLAY_;
  /** 가림판: 돔 · 천막은 윗가장자리 두 줄만 지붕 (눈이 얇게 앉는다). */
  const snowEdge = (L, pts) => { if (!MASK) return; ink(L, 0.4); for (const [px, py] of pts) { L.put(px, py, MAG[3]); L.put(px, py + 1, MAG[3]); } };
  /** 선 (x0, y0) → (x1, y1) 위의 점들. */
  const line = (x0, y0, x1, y1) => { const n = Math.max(1, Math.abs(x1 - x0)), out = []; for (let k = 0; k <= n; k++) out.push([Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n)]); return out; };
  const GLOW = 0xfff4dc;   // 창 안쪽 (밤에 불 켜지는 자리)

  /** 아치 한 줄씩: (cx, top) 꼭대기, w 너비, h 높이. 위쪽 반은 반원. */
  function arch(L, cx, top, w, h, c) {
    const r = w / 2;
    for (let j = 0; j < h; j++) {
      const hw = j < r ? Math.sqrt(Math.max(0, r * r - (r - j - 0.5) ** 2)) : r;
      const a = Math.round(cx - hw), b = Math.round(cx + hw);
      if (b > a) L.rect(a, top + j, b - a, 1, c);
    }
  }

  /* ---------- 벽 · 지붕 · 집 ---------- */
  /** 흙벽: 칸마다 아치 창 (나무 격자), doors 는 아치 나무문, open 은 트인 아치 (그늘). earth: 더 거친 흙벽 (평민 집). */
  function wall(L, x0, b, w, h, z, bays, { doors = [], earth = false, open = [] } = {}) {
    paintSurface(L, shapeRect(x0, b - h, w, h), formFlat(), { ramp: ADOBE, body: earth ? 3 : 4, occ: 0, pattern: patternOf('marks', { amount: earth ? 0.4 : 0.25, seed: x0 }) }, { z });
    ink(L, z - 0.002);
    const bw = w / bays;
    for (let i = 0; i < bays; i++) {
      const xa = x0 + i * bw, cx = xa + bw / 2;
      if (open.includes(i)) { const ow = Math.max(6, Math.round(bw - 4)); arch(L, cx, b - h + 3, ow + 2, h - 3, ADOBE[1]); arch(L, cx, b - h + 4, ow, h - 4, WOOD[0]); }
      else if (doors.includes(i)) {
        const dw = Math.max(6, Math.min(12, Math.round(bw - 5))), dh = Math.min(h - 3, Math.round(dw * 1.5) + 2);
        arch(L, cx, b - dh - 1, dw + 2, dh + 1, ADOBE[1]); arch(L, cx, b - dh, dw, dh, WOOD[2]);
        for (let lx = Math.round(cx - dw / 2) + 2; lx < cx + dw / 2 - 1; lx += 3) L.rect(lx, b - dh + 3, 1, dh - 3, WOOD[1]);
        L.rect(Math.round(cx) + 1, b - Math.round(dh / 2), 1, 1, BRASS[3]);
      } else if (!earth || i % 2 === 0) {
        const ww = Math.max(3, Math.min(6, Math.round(bw - 6))), wh = Math.min(h - 7, ww + 4);
        if (wh >= 4) { const top = b - h + 4; arch(L, cx, top, ww + 2, wh + 1, WOOD[1]); arch(L, cx, top + 1, ww, wh - 1, paper(GLOW)); L.rect(Math.round(cx), top + 2, 1, wh - 2, WOOD[2]); L.rect(Math.round(cx - ww / 2), top + Math.round(wh * 0.6), ww, 1, WOOD[2]); L.rect(Math.round(cx - ww / 2) - 1, top + wh, ww + 2, 1, ADOBE[5]); }
      }
    }
    // 타일 띠 (집 위쪽) · 밑동 그늘
    if (!earth) for (let x = x0; x < x0 + w; x++) { L.put(x, b - h + 1, (x >> 1) % 2 ? TILE_[2] : TILE_[3]); L.put(x, b - h + 2, TILE_[1]); }
    L.rect(x0, b - 2, w, 2, ADOBE[1]); L.rect(x0, b - h, 1, h, ADOBE[5]); L.rect(x0 + w - 1, b - h, 1, h, ADOBE[1]);
  }
  /** 평지붕 턱 (눈이 얇게 앉는 자리): 처마 높이 e 에 흉벽, merlon 은 톱니. */
  function parapet(L, x0, e, w, z, merlon = true, beams = false) {
    paintSurface(L, shapeRect(x0 - 1, e - 4, w + 2, 5), formPlane({ origin: [x0, e], pitch: 60 }), { ramp: CLAY, body: 3, occ: 0 }, { z });
    ink(L, z - 0.002);
    if (merlon) for (let x = x0; x < x0 + w - 1; x += 4) L.rect(x, e - 6, 2, 2, CLAY[3]);
    L.rect(x0 - 1, e, w + 2, 1, CLAY_[0]);
    if (beams) for (let x = x0 + 2; x < x0 + w - 1; x += 5) { L.rect(x, e + 1, 2, 2, WOOD[2]); L.put(x, e + 1, WOOD[4]); }
  }
  /** 돔: 원통 받침 위 반구, 꼭대기 놋쇠 꼭지. (cx, e) 받침 밑, r 반지름. blue: 파란 타일, 아니면 흰 회반죽. */
  function dome(L, cx, e, r, z, blue = true) {
    const dh = Math.max(3, Math.round(r * 0.45));
    paintSurface(L, shapeRect(cx - r + 1, e - dh, r * 2 - 2, dh), formRound({ of: 'cylinder', box: [cx - r + 1, e - dh, r * 2 - 2, dh], bands: 3, light: [-1, -0.3] }), { ramp: ADOBE, body: 5, occ: 0 }, { z: z + 0.001 });
    const cap = shapeOp(shapeEllipse(cx, e - dh, r, r * 1.05), shapeRect(cx - r - 1, e - dh - r * 1.2, r * 2 + 2, r * 1.2), 'and');
    paintSurface(L, cap, formRound({ of: 'sphere', box: [cx - r, e - dh - r, r * 2, r * 2], bands: 4, light: [-1, -0.6] }), { ramp: blue ? TILE_ : ADOBE, body: blue ? 2 : 5, occ: 0, pattern: blue ? patternOf('scales', { cell: 3, seed: cx }) : null }, { z });
    ink(L, z - 0.003);
    const top = Math.round(e - dh - r * 1.05);
    const rim = []; for (let px = Math.round(cx - r) + 1; px < cx + r; px++) rim.push([px, Math.round(e - dh - Math.sqrt(Math.max(0, r * r - (px - cx) ** 2)) * 1.05)]); snowEdge(L, rim);
    L.rect(Math.round(cx) - 1, top - 3, 2, 3, BRASS[2]); L.put(Math.round(cx) - 1, top - 4, BRASS[3]); L.put(Math.round(cx), top - 5, BRASS[3]);
    for (let k = -r + 3; k < r - 2; k += 4) { arch(L, cx + k + 1, e - dh + 1, 2, dh - 1, WOOD[0]); }
  }
  /** 지붕: 평지붕 턱. 높이가 넉넉하면 한쪽에 작은 윗방, grand (dan) 면 가운데 파란 돔. humble: 야자 서까래 끝이 보이는 평민 지붕. */
  function roof(L, x0, e, w, rh, z, o = {}) {
    const humble = !!o.humble, grand = !!(o.dan || o.grand);
    parapet(L, x0, e, w, z, !humble, humble);
    if (humble) { ink(L, z - 0.003); for (let x = x0 + 1; x < x0 + w - 1; x += 3) L.put(x, e - 5, (x >> 1) % 2 ? PATH[4] : PATH[3]); }
    if (grand) dome(L, x0 + w / 2, e - 3, Math.max(5, Math.min(Math.round(w * 0.24), rh, 14)), z - 0.004, true);
    else if (rh >= 12 && w >= 26) {
      // 윗방: 한쪽으로 치우친 작은 흙벽 상자와 그 위 턱
      const uw = Math.round(w * 0.38), ux = (hash2(x0, e, 5) > 0.5) ? x0 + w - uw - 3 : x0 + 3, uh = Math.min(rh - 4, 10);
      wall(L, ux, e - 4, uw, uh, z - 0.004, Math.max(1, Math.round(uw / 10)), { earth: humble });
      parapet(L, ux, e - 4 - uh, uw, z - 0.006, !humble, humble);
    }
  }
  /** 받침: 흙벽돌 단과 가운데 디딤 계단. */
  function base(L, x0, b, w, h, z) {
    paintSurface(L, shapeRect(x0 - 3, b, w + 6, h), formFlat(), { ramp: ADOBE, body: 3, occ: 0, pattern: patternOf('courses', { cell: 3, seed: x0 }) }, { z });
    ink(L, z - 0.002); L.rect(x0 - 3, b, w + 6, 1, ADOBE[5]); const sx = Math.round(x0 + w / 2) - 5; L.rect(sx, b + h, 10, 2, ADOBE[4]); L.rect(sx, b + h + 1, 10, 1, ADOBE[2]);
  }
  /** 마스타바: 벽 앞 낮은 흙 의자에 깐 줄무늬 깔개. */
  function porch(L, x0, b, w, z) { ink(L, z); L.rect(x0, b - 4, w, 3, ADOBE[3]); L.rect(x0, b - 4, w, 1, ADOBE[5]); for (let x = x0 + 2; x < x0 + w - 2; x += 9) { L.rect(x, b - 5, 6, 2, RED[1]); L.rect(x + 1, b - 5, 4, 1, BRASS[2]); } }
  /** 모래 마당: 집 앞에 펼친 밝은 모래. */
  function sand(L, cx, y, rx, ry, seed) { paintSurface(L, shapeEdge(shapeEllipse(cx, y, rx, ry), { kind: 'wobble', amp: 2, cell: 7, seed }), formPlane({ origin: [cx, y + ry], pitch: 45 }), { ramp: PATH, body: 4, occ: 0, pattern: patternOf('marks', { amount: 0.25, seed }) }, { z: 0.538 }); }
  /** 집 한 채: 받침 + 흙벽 + 평지붕 (+ 윗방 / 돔) + 마스타바. x 왼쪽, b 밑, w 너비, h 벽 높이, rh 지붕 높이. */
  function house(L, { x, b, w, h, rh, z = 0.48, bays = 3, doors = [1], humble = false, grand = false, open = [], porch: pc = true, base: bs = 3 }) {
    shadow(L, x + w / 2 + 3, b + bs + 1, w * 0.62, 4);
    if (bs) base(L, x, b, w, bs, z + 0.004);
    // 테마 집은 서양 집보다 낮다: 남는 지붕 높이만큼 벽을 올린다.
    const hh = h + Math.round(rh * (grand ? 0.15 : 0.3));
    wall(L, x, b, w, hh, z, bays, { doors, earth: humble, open });
    if (pc) porch(L, x + 2, b, w - 4, z - 0.006);
    roof(L, x, b - hh, w, Math.round(rh * 0.7), z - 0.01, { humble, grand });
  }

  /* ---------- 소품 ---------- */
  /** 바람탑: 네모난 흙탑, 위에 바람 구멍과 갓. (x, y) 밑 가운데, 갓 꼭대기는 y - h - 1. */
  function chimney(L, x, y, h, z) {
    paintSurface(L, shapeRect(x - 4, y - h, 8, h), formRound({ of: 'cylinder', box: [x - 4, y - h, 8, h], bands: 3, light: [-1, -0.3] }), { ramp: ADOBE, body: 4, occ: 0, pattern: patternOf('courses', { cell: 3, seed: x }) }, { z });
    ink(L, z - 0.003);
    for (const dx of [-3, 0, 2]) L.rect(x + dx, y - h + 3, 1, 4, WOOD[0]);
    L.rect(x - 5, y - h - 1, 10, 2, CLAY[2]); L.rect(x - 5, y - h + 1, 10, 1, CLAY_[0]);
  }
  /** 옹기 항아리: 목이 좁은 물동이들. */
  function jars(L, x, y, small = false) {
    shadow(L, x + 2, y + 1, small ? 9 : 15, 3);
    const jar = (cx, by, rows, zz) => {
      ink(L, zz);
      rows.forEach((hw, i) => { const yy = by - rows.length + i; L.rect(cx - hw, yy, hw * 2, 1, CLAY_[2]); L.put(cx - hw, yy, CLAY_[1]); L.put(cx + hw - 1, yy, CLAY_[0]); if (hw > 2) L.put(cx - hw + 1, yy, CLAY_[3]); });
      const top = by - rows.length; L.rect(cx - 2, top - 1, 4, 1, CLAY_[3]); L.rect(cx - 1, top - 2, 2, 1, CLAY_[1]);
      L.rect(cx - rows[Math.floor(rows.length / 2)] + 1, top + Math.round(rows.length * 0.45), rows[Math.floor(rows.length / 2)] * 2 - 2, 1, TILE_[2]);   // 파란 띠
    };
    const big = [1, 2, 3, 4, 5, 5, 5, 4, 3], mid = [1, 2, 3, 4, 4, 4, 3, 2], sm = [1, 2, 3, 3, 3, 2];
    if (small) { jar(x - 3, y, mid, 0.464); jar(x + 5, y, sm, 0.464); return; }
    jar(x - 9, y - 2, mid, 0.468); jar(x + 4, y - 2, sm, 0.468);
    jar(x - 4, y, big, 0.462); jar(x + 8, y, mid, 0.464); jar(x - 13, y, sm, 0.464);
  }
  /** 우물: 둥근 흙벽돌 테에 아치 틀과 도르래, 두레박. */
  function well(L, x, b) {
    shadow(L, x + 3, b, 13, 4);
    paintSurface(L, shapeOp(shapeRect(x - 9, b - 8, 19, 6), shapeEllipse(x, b - 3, 9.5, 4), 'or'), formRound({ of: 'cylinder', box: [x - 9, b - 8, 19, 11], bands: 3 }), { ramp: ADOBE, body: 4, occ: 0, pattern: patternOf('courses', { cell: 4, seed: 3 }) }, { z: 0.46 });
    paintSurface(L, shapeEllipse(x, b - 8, 9.5, 3), formFlat(), { ramp: WATER, body: 1, occ: 0 }, { z: 0.456 });
    ink(L, 0.452); L.rect(x - 10, b - 9, 21, 1, TILE_[2]);
    ink(L, 0.45); L.rect(x - 8, b - 22, 2, 14, ADOBE[2]); L.rect(x + 7, b - 22, 2, 14, ADOBE[2]);
    arch(L, x + 0.5, b - 28, 18, 7, ADOBE[3]); arch(L, x + 0.5, b - 26, 14, 5, ADOBE[0]);
    L.rect(x - 9, b - 23, 19, 1, ADOBE[4]); L.rect(x - 1, b - 25, 3, 3, WOOD[1]); L.rect(x, b - 22, 1, 6, WALL[3]); L.rect(x - 2, b - 16, 5, 4, WOOD[3]); L.rect(x - 2, b - 16, 5, 1, BRASS[2]);
  }
  /** 놋쇠 등 기둥: 구멍 뚫린 놋쇠 등이 걸렸다. */
  function lamp(L, x, y) {
    shadow(L, x + 1, y + 1, 3, 1); ink(L, 0.45);
    L.rect(x, y - 15, 2, 16, WOOD[1]); L.rect(x - 2, y - 15, 6, 1, WOOD[2]);
    L.rect(x - 1, y - 21, 4, 1, BRASS[1]); L.rect(x - 2, y - 20, 6, 5, BRASS[1]); L.rect(x - 1, y - 19, 4, 3, PETAL[2]); L.put(x, y - 18, PETAL[0]); L.rect(x - 1, y - 15, 4, 1, BRASS[2]); L.put(x, y - 22, BRASS[3]);
  }
  /** 천막 정자: 네 기둥에 줄무늬 천 지붕, 아래 깔개. w 너비. */
  function pavilion(L, x, b, w = 21) {
    const hw = Math.floor(w / 2), ph = Math.round(w * 0.6);
    shadow(L, x + 3, b + 1, hw + 6, 4);
    ink(L, 0.46); L.rect(x - hw + 2, b - 3, w - 4, 3, RED[1]); for (let k = x - hw + 3; k < x + hw - 2; k += 3) L.put(k, b - 2, BRASS[2]);
    for (const px of [x - hw, x + hw - 2]) { L.rect(px, b - ph - 2, 2, ph + 2, WOOD[2]); L.rect(px, b - ph - 2, 1, ph + 2, WOOD[4]); }
    const top = b - ph - 2, peak = top - Math.round(w * 0.35);
    paintSurface(L, shapePoly([x - hw - 4, top + 2, x, peak, x + hw + 4, top + 2, x + hw + 2, top + 4, x - hw - 2, top + 4]), formPlane({ origin: [x, top], pitch: 30 }), { ramp: WALL, body: 5, occ: 0 }, { z: 0.452 });
    ink(L, 0.449);
    for (let k = -hw - 3; k <= hw + 3; k += 4) { const t = Math.abs(k) / (hw + 4); for (let yy = Math.round(peak + (top + 2 - peak) * t); yy <= top + 3; yy++) { L.put(x + k, yy, RED[1]); L.put(x + k + 1, yy, RED[1]); } }
    for (let k = -hw - 3; k <= hw + 3; k += 3) L.rect(x + k, top + 4, 2, 1, RED[0]);
    L.rect(x, peak - 3, 1, 3, BRASS[2]);
    snowEdge(L, [...line(x - hw - 4, top + 2, x, peak), ...line(x, peak, x + hw + 4, top + 2)]);
  }
  /** 아치 대문: 가운데 높은 아치 (파란 타일 테), 양옆 톱니 흙담. */
  function gate(L, x, b, half = 64) {
    for (const [x0, x1] of [[x - half, x - 13], [x + 13, x + half]]) {
      if (x1 - x0 < 2) continue;
      paintSurface(L, shapeRect(x0, b - 10, x1 - x0, 10), formFlat(), { ramp: ADOBE, body: 4, occ: 0, pattern: patternOf('marks', { amount: 0.25, seed: x0 }) }, { z: 0.452 });
      parapet(L, x0, b - 10, x1 - x0, 0.45, true);
    }
    paintSurface(L, shapeRect(x - 13, b - 26, 26, 26), formFlat(), { ramp: ADOBE, body: 5, occ: 0, pattern: patternOf('courses', { cell: 4, seed: x }) }, { z: 0.446 });
    ink(L, 0.444); arch(L, x, b - 21, 16, 21, TILE_[2]); arch(L, x, b - 20, 14, 20, TILE_[1]); arch(L, x, b - 18, 10, 18, WOOD[2]); L.rect(x, b - 16, 1, 16, WOOD[0]); L.put(x - 2, b - 8, BRASS[3]); L.put(x + 2, b - 8, BRASS[3]);
    parapet(L, x - 13, b - 26, 26, 0.44, true);
  }
  /** 깃발: 장대에 긴 천과 놋쇠 마름모. */
  function banner(L, x, y, c = RED[1]) { ink(L, 0.44); L.rect(x, y, 1, 22, WOOD[1]); L.put(x, y - 1, BRASS[3]); L.rect(x + 1, y + 1, 6, 14, c); L.rect(x + 1, y + 1, 6, 1, BRASS[2]); L.rect(x + 3, y + 5, 2, 1, BRASS[3]); L.rect(x + 2, y + 6, 4, 2, BRASS[3]); L.rect(x + 3, y + 8, 2, 1, BRASS[3]); L.rect(x + 1, y + 15, 2, 2, c); L.rect(x + 5, y + 15, 2, 2, c); }
  /** 바자르 좌판: 줄무늬 차양천, 깔개 덮은 좌판과 물건. */
  function stall(L, x, b, w = 26) {
    shadow(L, x + w / 2 + 2, b + 1, w * 0.6, 3);
    ink(L, 0.452); for (const px of [x, x + w - 2]) L.rect(px, b - 18, 2, 18, WOOD[2]);
    L.rect(x - 1, b - 7, w + 2, 2, WOOD[4]); L.rect(x, b - 5, w, 5, RED[1]); for (let k = x + 1; k < x + w - 1; k += 4) L.rect(k, b - 4, 2, 1, BRASS[2]);
    for (let k = 0; k < w - 4; k += 4) L.rect(x + 2 + k, b - 9, 3, 2, [BRASS[2], RED[2], TILE_[2], PETAL[3]][(k >> 2) % 4]);
    const cloth = shapePoly([x - 4, b - 17, x + w / 2, b - 22, x + w + 4, b - 17, x + w + 2, b - 14, x - 2, b - 14]);
    paintSurface(L, cloth, formPlane({ origin: [x, b - 16], pitch: 30 }), { ramp: WALL, body: 5, occ: 0 }, { z: 0.448 });
    ink(L, 0.446); for (let k = x - 3; k < x + w + 3; k += 6) L.rect(k, b - 19 + Math.round(Math.abs(k - x - w / 2) / (w / 2 + 4) * 4), 3, 22 - 17 + 2 - Math.round(Math.abs(k - x - w / 2) / (w / 2 + 4) * 4), RED[1]);
    L.rect(x - 2, b - 14, w + 4, 1, RED[0]);
    snowEdge(L, [...line(x - 4, b - 17, Math.round(x + w / 2), b - 22), ...line(Math.round(x + w / 2), b - 22, x + w + 4, b - 17)]);
  }
  /** 이정표 기둥: 야자 장대 끝에 놋쇠 등과 색 리본 (솟대 자리). */
  function totem(L, x, y) { shadow(L, x + 1, y + 1, 3, 1); ink(L, 0.445); L.rect(x, y - 24, 1, 25, WOOD[2]); L.rect(x - 2, y - 27, 5, 3, BRASS[2]); L.rect(x - 1, y - 26, 3, 1, PETAL[2]); L.rect(x + 1, y - 23, 1, 6, RED[2]); L.rect(x - 1, y - 23, 1, 5, TILE_[2]); L.rect(x - 4, y - 16, 9, 2, WOOD[3]); L.put(x + 5, y - 15, WOOD[3]); }
  /** 짚 더미: 둥글게 쌓아 새끼줄로 동인 마른 짚 (건초 자리). */
  function sheaf(L, x, y, r) {
    shadow(L, x + 2, y + 1, r + 3, 3);
    paintSurface(L, shapeEdge(shapeOp(shapeEllipse(x, y, r + 1, r * 1.3), shapeRect(x - r - 2, y - r * 1.4, r * 2 + 4, r * 1.4), 'and'), { kind: 'scallop', amp: 1, cell: 3, sides: 'top', seed: x }), formRound({ of: 'sphere', box: [x - r, y - r * 1.3, r * 2, r * 2.6], bands: 3, light: [-1, -0.5] }), { ramp: PATH, body: 4, occ: 0, pattern: patternOf('streaks', { along: 'v', cell: [2, 4], amount: 0.3, seed: x }) }, { z: 0.46 });
    ink(L, 0.457); L.rect(x - r, Math.round(y - r * 0.5), r * 2, 1, WOOD[1]);
  }

  /* ---------- 나무 · 담 ---------- */
  /** 야자잎 한 장: 줄기 끝 (x, y) 에서 각 a 로 뻗어 끝이 처진다. */
  function frond(L, x, y, a, len, droop, c0, c1) {
    for (let i = 0; i < len; i++) {
      const t = i / len, px = Math.round(x + Math.cos(a) * i), py = Math.round(y + Math.sin(a) * i + droop * t * t * len);
      L.put(px, py, i % 3 === 0 ? c0 : c1); L.put(px, py + 1, c0);
      if (t > 0.25 && i % 2 === 0) { L.put(px, py + 2, c0); }
    }
  }
  /** 대추야자 (활엽수 자리): 비늘 줄기가 살짝 휘고, 처진 잎 사이에 주황 대추 송이. */
  function tree(L, x, y, k, seed) {
    shadow(L, x + 6, y, 16 * k, 4 * k);
    const h = Math.round(30 * k), lean = hash2(seed, 1, 3) > 0.5 ? 1 : -1;
    L.brush({ z: 0.47, occ: 0, nx: -0.3, ny: 0 });
    for (let j = 0; j < h; j++) { const t = j / h, cx = Math.round(x + lean * 4 * k * t * t); const w = j < 3 ? 5 : 4; L.rect(cx - 2, y - j, w, 1, j % 3 === 0 ? WOOD[1] : WOOD[3]); L.put(cx - 2, y - j, WOOD[4]); L.put(cx + w - 3, y - j, WOOD[0]); }
    const tx = Math.round(x + lean * 4 * k), ty = y - h;
    ink(L, 0.452);
    for (const [cx, cy] of [[tx - 3, ty + 3], [tx + 2, ty + 4]]) { L.rect(cx, cy, 3, 4, 0xd87a28); L.put(cx, cy, 0xf0a040); L.put(cx + 2, cy + 3, 0x8a3a14); L.put(cx + 1, cy + 4, 0xb85a1e); }
    L.brush({ z: 0.448, occ: 0, nx: 0, ny: -0.5 });
    const n = 9, len = Math.round(19 * k);
    for (let i = 0; i < n; i++) { const a = Math.PI + (i / (n - 1)) * Math.PI + (hash2(i, seed, 2) - 0.5) * 0.3; frond(L, tx, ty, a, len + Math.round(hash2(i, seed, 4) * 4), 0.55 + 0.2 * Math.abs(Math.cos(a)), PINE[2], i % 2 ? PINE[4] : PINE[5]); }
    L.rect(tx - 2, ty - 2, 5, 3, PINE[3]); L.rect(tx - 1, ty - 2, 3, 1, PINE[5]);
  }
  /** 침엽수 자리: 짝수는 키 큰 부채야자, 홀수는 사이프러스. */
  function conifer(L, x, y, h, seed) {
    if (seed % 2) {
      shadow(L, x + 2, y, h * 0.22, 3);
      const w = h * 0.16, pts = [x, y - h, x + w * 0.6, y - h * 0.72, x + w, y - h * 0.3, x + w * 0.7, y - 3, x - w * 0.7, y - 3, x - w, y - h * 0.3, x - w * 0.6, y - h * 0.72];
      L.brush({ z: 0.47, occ: 0, nx: 0, ny: 0 }).rect(x - 1, y - 4, 3, 5, WOOD[2]);
      paintSurface(L, shapeEdge(shapePoly(pts), { kind: 'wobble', amp: 1, cell: 4, seed }), formRound({ of: 'cylinder', box: [x - w, y - h, w * 2, h], bands: 3, light: [-1, -0.6], tilt: [0.7, -0.4] }), { ramp: PINE, body: 3, pattern: patternOf('clumps', { cell: 4, seed }), occ: 0 }, { z: 0.46 });
      return;
    }
    shadow(L, x + 4, y, h * 0.3, 3);
    const th = Math.round(h * 1.1);
    L.brush({ z: 0.47, occ: 0, nx: -0.3, ny: 0 });
    for (let j = 0; j < th; j++) { L.rect(x - 1, y - j, 3, 1, j % 4 === 0 ? WOOD[1] : WOOD[2]); L.put(x - 1, y - j, WOOD[4]); }
    L.brush({ z: 0.452, occ: 0, nx: 0, ny: -0.5 });
    const ty = y - th, n = 11;
    for (let i = 0; i < n; i++) { const a = Math.PI * 0.95 + (i / (n - 1)) * Math.PI * 1.1; frond(L, x, ty, a, Math.round(h * 0.34), 0.3, PINE[2], PINE[4]); }
    L.rect(x - 2, ty - 1, 5, 3, PINE[3]);
  }
  /** 흙담: 둥근 갓을 씌운 낮은 흙벽. */
  function fence(L, pts) {
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); ink(L, 0.444);
        for (let dy = 0; dy < 6; dy++) L.put(x, y - dy, ADOBE[dy === 0 ? 1 : (hash2(x >> 1, (y - dy) >> 1, 7) > 0.8 ? 2 : 3)]);
        L.put(x, y - 6, CLAY[3]); L.put(x, y - 7, x % 5 === 0 ? CLAY[1] : CLAY[2]); } }
  }
  /** 야자잎 울: 세운 야자잎을 엮은 울 (우리 · 밭). */
  function pen(L, pts) {
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); ink(L, 0.445);
        const hgt = 7 + (hash2(x, 3, 9) > 0.55 ? 1 : 0);
        for (let dy = 0; dy < hgt; dy++) L.put(x, y - dy, dy === 3 ? WOOD[1] : (x + dy) % 3 === 0 ? PATH[2] : PATH[3 + (x % 2)]);
        if (x % 2) L.put(x, y - hgt, PATH[4]); } }
    for (const [x, y] of pts) { ink(L, 0.44); L.rect(x - 1, y - 10, 2, 11, WOOD[2]); L.rect(x - 1, y - 10, 1, 11, WOOD[4]); }
  }

  /* ---------- 농장 집 네 단계 ---------- */
  /** 흙집 → 안뜰 집 → 돔 저택 → 첨탑 궁전. 마당 둘레는 한옥 단계와 같은 자리 (야자 · 대추야자 · 돌 · 덤불 · 흙담). */
  function farmTier(L, tier, { rock, bush, flower, shadow: sh }) {
    /** 첨탑: 가는 흙탑, 발코니, 작은 파란 돔. (x, b) 밑 가운데. */
    const tower = (x, b, h, z) => {
      paintSurface(L, shapeRect(x - 4, b - h, 8, h), formRound({ of: 'cylinder', box: [x - 4, b - h, 8, h], bands: 3, light: [-1, -0.3] }), { ramp: ADOBE, body: 5, occ: 0, pattern: patternOf('courses', { cell: 4, seed: x }) }, { z });
      ink(L, z - 0.002); for (const yy of [b - Math.round(h * 0.45), b - h + 4]) { L.rect(x - 6, yy, 12, 2, CLAY_[2]); L.rect(x - 6, yy + 2, 12, 1, CLAY_[0]); }
      arch(L, x, b - h + 7, 3, 5, paper(GLOW)); arch(L, x, b - Math.round(h * 0.45) - 8, 3, 5, paper(GLOW));
      for (let xx = x - 4; xx < x + 4; xx++) L.put(xx, b - Math.round(h * 0.25), (xx >> 1) % 2 ? TILE_[2] : TILE_[1]);
      dome(L, x, b - h, 5, z - 0.004, true);
    };
    if (tier === 0) {
      // 흙집: 거친 흙벽 세 칸, 야자 서까래 평지붕과 윗방, 옆 바람탑, 물동이 · 우물 · 이정표.
      const x = 192, b = 78, w = 58;
      sand(L, 222, 86, 46, 7, 3);
      house(L, { x, b, w, h: 15, rh: 18, humble: true, bays: 3, doors: [1], base: 2, z: 0.48 });
      chimney(L, x + w + 7, b + 1, 16, 0.476);
      jars(L, 164, 88); well(L, 290, 82); totem(L, 318, 90);
    }
    if (tier === 1) {
      // 안뜰 집: 받침 위 다섯 칸 (가운데 아치문), 윗방, 바람탑, 안뜰 낮은 흙담과 작은 물확.
      const x = 186, b = 79, w = 74;
      sand(L, 223, 90, 56, 8, 4);
      house(L, { x, b, w, h: 20, rh: 17, bays: 5, doors: [2], base: 4, z: 0.48 });
      chimney(L, x + w + 11, b + 4, 22, 0.478);
      fence(L, [[176, 96], [204, 96]]); fence(L, [[242, 96], [270, 96]]);
      jars(L, 158, 92); well(L, 300, 86); totem(L, 324, 92);
    }
    if (tier === 2) {
      // 돔 저택: 가운데 본채에 파란 돔, 양옆 날개채, 바람탑 둘, 물동이.
      const x = 198, b = 74, w = 54;
      sand(L, 226, 92, 92, 9, 5);
      house(L, { x, b, w, h: 18, rh: 15, bays: 4, doors: [1, 2], grand: true, base: 4, z: 0.488 });
      chimney(L, x + w + 9, b + 4, 22, 0.484);
      for (const [wx, ww, doors] of [[150, 42, [1]], [266, 40, [0, 2]]]) house(L, { x: wx, b: 85, w: ww, h: 15, rh: 12, bays: 3, doors, base: 3, z: 0.474 });
      chimney(L, 144, 89, 18, 0.478);
      jars(L, 336, 94); totem(L, 128, 96);
    }
    if (tier === 3) {
      // 첨탑 궁전: 높은 받침 위 큰 파란 돔 본채, 양옆 첨탑, 날개채, 앞마당 흙담과 아치 대문, 오른쪽 못과 천막 정자.
      const x = 184, b = 72, w = 78;
      sand(L, 224, 96, 110, 12, 6);
      house(L, { x, b, w, h: 22, rh: 20, bays: 5, doors: [1, 2, 3], grand: true, base: 6, z: 0.49 });
      tower(x - 6, b + 6, 50, 0.486); tower(x + w + 6, b + 6, 50, 0.486);
      for (const [wx, ww] of [[144, 30], [272, 30]]) house(L, { x: wx, b: 82, w: ww, h: 15, rh: 11, bays: 2, doors: [1], base: 3, porch: false, z: 0.476 });
      chimney(L, 140, 86, 18, 0.478); chimney(L, 306, 86, 18, 0.478);
      gate(L, 224, 102);
      paintSurface(L, shapeRect(343, 99, 32, 9), formPlane({ origin: [358, 108], pitch: 50 }), { ramp: ADOBE, body: 4, occ: 0 }, { z: 0.469 });
      paintSurface(L, shapeRect(345, 100, 28, 7), formPlane({ origin: [358, 107], pitch: 50 }), { ramp: WATER, body: 2, occ: 0 }, { z: 0.468 });
      ink(L, 0.467); for (let xx = 343; xx < 375; xx++) L.put(xx, 99, (xx >> 1) % 2 ? TILE_[2] : TILE_[3]);
      pavilion(L, 358, 100, 24);
    }
    // 마당 둘레: 야자 · 대추야자 · 협죽도 덤불 · 돌 · 흙담. 큰 집일수록 집 둘레를 비운다.
    const zone = [null, [150, 330], [120, 352], [118, 380]][tier];
    const keep = (px, py) => !zone || py > 100 || px < zone[0] || px > zone[1];
    let s = 0;
    for (const [px, py, h, sd] of [[172, 78, 34, 1], [348, 80, 38, 2], [60, 124, 30, 3], [438, 136, 32, 4], [44, 162, 34, 5], [424, 198, 30, 6]]) if (keep(px, py)) conifer(L, px, py, h, sd + s++);
    for (const [gx, gy, k, sd] of [[106, 93, 1.05, 12], [384, 92, 1.1, 14], [78, 110, 0.8, 13], [412, 114, 0.85, 15]]) if (keep(gx, gy)) tree(L, gx, gy, k, sd);
    rock(L, 128, 92, 8, 7, 1); rock(L, 428, 122, 8, 7, 3); rock(L, 428, 164, 13, 11, 4); rock(L, 104, 201, 11, 8, 5); rock(L, 372, 201, 11, 8, 6); rock(L, 60, 134, 7, 6, 7);
    for (const [bx, by, r, sd] of [[122, 98, 6, 6], [52, 146, 8, 7], [58, 176, 8, 8], [436, 150, 8, 9], [416, 172, 7, 10], [396, 198, 7, 11], [440, 180, 8, 12], [90, 112, 6, 13], [402, 118, 6, 14]]) if (keep(bx, by)) bush(L, bx, by, r, sd);
    fence(L, [[38, 150], [36, 164], [42, 178], [54, 188], [66, 194]]); fence(L, [[442, 152], [444, 168], [438, 184], [426, 194], [412, 201]]);
    for (let i = 0; i < 26; i++) { const vx = Math.round(48 + i * 15.4 + hash2(i, 5, 1) * 7), u = (vx - 240) / 213, y0 = Math.round(139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6)), n = 5 + Math.round(hash2(i, 6, 1) * 15); if (vx > 66 && vx < 96) continue; for (let j = 0; j < n; j++) { const dx = Math.round(Math.sin(j * 0.6 + i)); L.brush({ z: 0.54, occ: 0, nx: j % 4 < 2 ? -0.4 : 0.3, ny: -0.1 }); L.rect(vx + dx, y0 + j, j < n - 4 ? 4 : 2, 1, LEAF[3 + ((j >> 1) % 2) + (i % 2)]); } }
    void flower; void sh; void crownMass;
  }

  return {
    ramps: () => ({ lit: [ADOBE.slice(0, 6), CLAY_.slice(0, 5)], flat: [TILE_, BRASS, ADOBE, ...(MASK ? [MAG, YEL] : [])] }),
    tree, conifer, fence, pen, roof, wall, base, porch, chimney, jars, well, lamp, pavilion, gate, banner, stall, totem, sheaf, house, farmTier,
  };
}
