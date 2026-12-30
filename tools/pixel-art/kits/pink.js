// @ts-check
// 핑크 리본 마을 테마 도구: kit.js 의 hanok 과 같은 역할 함수를 돌려준다 (ramps tree conifer fence pen roof wall base porch chimney jars well lamp pavilion gate banner stall totem sheaf house farmTier).
// 파스텔 핑크 · 라벤더 · 크림. 크림 아이싱이 흘러내린 핑크 비늘 지붕, 하트 창, 솜사탕 나무, 라벤더 동글 토피어리, 리본 맨 흰 울타리,
// 선물 상자 더미, 하트 풍선, 사탕 지팡이 가로등, 꼭대기에 하트를 단 핑크 성. 특정 캐릭터 없이 오리지널 그림.
import { rampFrom, shapeRect, shapePoly, shapeEllipse, shapeEdge, shapeOp, formFlat, formPlane, formRound, patternOf, paintSurface, crownMass, treeTrunk, hash2 } from './engine/pixelcore.js';

/** @param {{ R: Record<string, number[]>, shadow: Function, ink: Function, MASK: boolean, MAG: number[], YEL: number[], paper: (c: number) => number }} ctx */
export function pinkKit(ctx) {
  const { R, shadow, ink, MASK, MAG, paper } = ctx;
  const { ROCK, WATER, PETAL } = R;

  /* ----- 색 ----- */
  const ROSE_ = rampFrom([0x6a2a4e, 0xa8487a, 0xe07aa8, 0xffaed0, 0xffdcec], 7);   // 지붕 핑크
  const ROSE = MASK ? MAG : ROSE_;
  const LAV = rampFrom([0x4a3a6e, 0x7a64aa, 0xb09ae0, 0xd8ccf6], 6);              // 라벤더
  const CREAM = rampFrom([0xb4a0a4, 0xeedcd8, 0xfff2ee], 6);                     // 벽 크림 (아주 흰 색은 빼서 구름과 안 섞이게)
  const BLUSH = rampFrom([0x7a4652, 0xb87884, 0xe8aab4, 0xffd4da], 6);            // 분홍빛 나무
  const HEART = rampFrom([0x9a1c4a, 0xe8406e, 0xff86a8], 5);                     // 하트 빨강분홍
  const MINT = rampFrom([0x2e6a5a, 0x54a88e, 0x9adcc4], 5);
  const PUFF = rampFrom([0x8a3a6a, 0xd468a0, 0xf6a2c8, 0xffd2e6], 7);            // 솜사탕 나무 잎
  const ICING = 0xfff6f4;

  /** 픽셀 하트 (w 5 또는 7). */
  function heart(L, x, y, c = HEART[1], hi = HEART[2], big = false) {
    if (big) {
      for (const [dx, dy, w] of [[-3, 0, 3], [1, 0, 3], [-3, 1, 7], [-3, 2, 7], [-2, 3, 5], [-1, 4, 3], [0, 5, 1]]) L.rect(x + dx, y + dy, w, 1, c);
      L.put(x - 2, y + 1, hi);
      return;
    }
    for (const [dx, dy, w] of [[-2, 0, 2], [1, 0, 2], [-2, 1, 5], [-1, 2, 3], [0, 3, 1]]) L.rect(x + dx, y + dy, w, 1, c);
    L.put(x - 2, y, hi);
  }
  /** 리본 매듭 (가운데 x, y). */
  function bow(L, x, y, c = HEART[1]) { L.rect(x - 3, y - 1, 2, 3, c); L.rect(x + 2, y - 1, 2, 3, c); L.rect(x - 1, y, 3, 1, c); L.put(x, y, HEART[2]); L.put(x - 2, y + 2, c); L.put(x + 2, y + 2, c); }

  /* ----- 지붕 ----- */
  /** 비늘 기와 지붕: 둥근 비늘이 줄지어 내려오고, 처마엔 크림 아이싱이 흘러내린다. 박공 꼭대기에 하트. */
  function roof(L, x0, e, w, rh, z, { over = 6, dan = false } = {}) {
    const l = x0 - over, r = x0 + w + over, top = e - rh, mid = x0 + w / 2;
    const pts = [l, e + 2, l + 3, e - rh * 0.45, mid - w * 0.12, top, mid + w * 0.12, top, r - 3, e - rh * 0.45, r, e + 2];
    const s = shapePoly(pts);
    paintSurface(L, s, formRound({ of: 'cylinder', box: [l, top, r - l, rh + 2], bands: 3, light: [-1, -0.6] }), { ramp: ROSE, body: 3, occ: 0 }, { z });
    ink(L, z - 0.003);
    // 비늘: 줄마다 반원 아래 테두리를 짙게, 위는 밝게.
    for (let y = Math.round(top) + 3; y < e; y += 3) for (let x = Math.round(l) + ((y / 3) % 2 ? 2 : 0); x < r; x += 4) {
      L.put(x, y, ROSE[1]); L.put(x + 1, y + 1, ROSE[1]); L.put(x + 2, y + 1, ROSE[1]); L.put(x + 1, y - 1, ROSE[5]);
    }
    // 아이싱: 처마를 따라 흰 띠와 방울이 흘러내린다.
    L.rect(Math.round(l), e + 1, Math.round(r - l), 2, ICING);
    for (let x = Math.round(l) + 1; x < r - 1; x += 3) { const d = 1 + Math.round(hash2(x, 3, 7) * 2); L.rect(x, e + 3, 1, d, ICING); }
    L.rect(Math.round(l), e + 1, Math.round(r - l), 1, CREAM[2]);
    // 용마루: 라벤더 띠와 하트.
    L.rect(Math.round(mid - w * 0.12) - 1, Math.round(top) - 1, Math.round(w * 0.24) + 3, 2, LAV[2]);
    heart(L, Math.round(mid), Math.round(top) - 6, HEART[1], HEART[2], dan);
  }

  /* ----- 벽 ----- */
  /** 크림 벽에 분홍 몰딩, 윗부분이 둥근 창 (하트 창살), 분홍 문. doors 문 칸, open 트인 칸. */
  function wall(L, x0, b, w, h, z, bays, { doors = [], earth = false, open = [] } = {}) {
    paintSurface(L, shapeRect(x0, b - h, w, h), formFlat(), { ramp: earth ? BLUSH : CREAM, body: 3, occ: 0, pattern: patternOf('marks', { amount: 0.12, seed: x0 }) }, { z });
    ink(L, z - 0.002);
    L.rect(x0, b - Math.round(h * 0.3), w, 1, BLUSH[2]);   // 허리 몰딩
    for (let x = x0; x < x0 + w; x += 4) L.put(x + 1, b - Math.round(h * 0.3) + 2, BLUSH[3]);   // 물방울 무늬
    const bw = w / bays;
    for (let i = 0; i < bays; i++) {
      const x = Math.round(x0 + i * bw), xe = Math.round(x0 + (i + 1) * bw), cx = Math.round((x + xe) / 2);
      if (open.includes(i)) { L.rect(x + 1, b - h + 2, xe - x - 1, h - 3, LAV[0]); continue; }
      if (doors.includes(i)) {
        const dw = Math.max(4, Math.min(7, xe - x - 3)), dx = cx - Math.floor(dw / 2), dh = Math.min(h - 3, 10);
        L.rect(dx - 1, b - dh - 1, dw + 2, dh + 1, BLUSH[1]); L.rect(dx, b - dh, dw, dh, HEART[1]); L.rect(dx, b - dh, dw, 1, HEART[2]);
        L.rect(dx + 1, b - dh + 2, dw - 2, 2, paper(LAV[3])); L.put(dx + dw - 2, b - Math.round(dh / 2), PETAL[3]);
        continue;
      }
      const ww = Math.min(6, xe - x - 4);
      if (ww > 2) {
        const wx = cx - Math.floor(ww / 2), wy = b - h + 3;
        L.rect(wx - 1, wy, ww + 2, 6, BLUSH[1]); L.rect(wx, wy + 1, ww, 4, paper(LAV[3])); L.rect(wx + 1, wy - 1, ww - 2, 1, BLUSH[1]);
        L.rect(wx - 1, wy + 6, ww + 2, 1, ICING);   // 창턱
        if (ww >= 4) L.put(cx, wy + 2, HEART[1]);
      }
    }
    L.rect(x0, b - h, w, 1, BLUSH[2]); L.rect(x0, b - 1, w, 1, BLUSH[1]);
    L.rect(x0, b - h, 1, h, BLUSH[2]); L.rect(x0 + w - 1, b - h, 1, h, BLUSH[1]);
  }
  /** 라벤더 돌 기초와 하트 디딤돌. */
  function base(L, x0, b, w, h, z) {
    paintSurface(L, shapeRect(x0 - 2, b, w + 4, h), formFlat(), { ramp: LAV, body: 2, occ: 0, pattern: patternOf('cells', { cell: 4, cracks: 0.05, seed: x0 }) }, { z });
    ink(L, z - 0.002); L.rect(x0 - 2, b, w + 4, 1, LAV[4]); heart(L, Math.round(x0 + w / 2), b + h, BLUSH[3], ICING);
  }
  /** 테라스: 흰 난간에 분홍 꽃 화분. */
  function porch(L, x0, b, w, z) { ink(L, z); L.rect(x0, b - 3, w, 1, ICING); for (let x = x0; x < x0 + w; x += 3) L.rect(x, b - 3, 1, 3, CREAM[2]); for (let x = x0 + 3; x < x0 + w - 2; x += 8) { L.rect(x, b - 5, 3, 2, BLUSH[1]); L.put(x + 1, b - 6, HEART[2]); } }
  /** 굴뚝: 라벤더 원통에 크림 아이싱 모자. 연기는 게임이 꼭대기 (x, y - h - 1) 에 얹는다. */
  function chimney(L, x, y, h, z) {
    paintSurface(L, shapeRect(x - 3, y - h, 6, h), formRound({ of: 'cylinder', box: [x - 3, y - h, 6, h], bands: 3 }), { ramp: LAV, body: 3, occ: 0 }, { z });
    ink(L, z - 0.003); L.rect(x - 4, y - h - 1, 8, 2, ICING); L.put(x - 3, y - h + 1, ICING); L.put(x + 2, y - h + 2, ICING); L.put(x, y - h + 3, HEART[1]);
  }
  /** 선물 상자 더미 (장독 자리): 리본 맨 상자들. small 은 둘. */
  function jars(L, x, y, small = false) {
    shadow(L, x + 2, y + 1, small ? 9 : 15, 3);
    const box = (cx, by, s, c, z) => {
      paintSurface(L, shapeRect(cx - s, by - s * 2, s * 2, s * 2), formRound({ of: 'cylinder', box: [cx - s, by - s * 2, s * 2, s * 2], bands: 2, light: [-1, -0.4] }), { ramp: c, body: 2, occ: 0 }, { z });
      ink(L, z - 0.002); L.rect(cx - 1, by - s * 2, 2, s * 2, ICING); L.rect(cx - s, by - s - 1, s * 2, 2, ICING); bow(L, cx, by - s * 2 - 1, HEART[1]);
    };
    if (small) { box(x - 4, y, 4, BLUSH, 0.466); box(x + 5, y, 3, LAV, 0.464); return; }
    box(x - 9, y, 5, BLUSH, 0.466); box(x + 1, y, 4, LAV, 0.464); box(x + 10, y, 4, MINT, 0.466); box(x - 3, y - 10, 4, ROSE_, 0.47);
  }
  /** 하트 우물: 분홍 벽돌 테, 라벤더 지붕, 하트 두레박. */
  function well(L, x, b) {
    shadow(L, x + 3, b, 13, 4);
    paintSurface(L, shapeOp(shapeRect(x - 8, b - 7, 17, 5), shapeEllipse(x, b - 3, 8.5, 3.5), 'or'), formRound({ of: 'cylinder', box: [x - 8, b - 7, 17, 9], bands: 3 }), { ramp: BLUSH, body: 3, occ: 0, pattern: patternOf('cells', { cell: 3, cracks: 0.05, seed: 4 }) }, { z: 0.46 });
    paintSurface(L, shapeEllipse(x, b - 7, 8.5, 2.5), formFlat(), { ramp: WATER, body: 1, occ: 0 }, { z: 0.456 });
    ink(L, 0.45); L.rect(x - 8, b - 22, 2, 15, ICING); L.rect(x + 7, b - 22, 2, 15, ICING); L.rect(x, b - 19, 1, 6, LAV[1]); heart(L, x, b - 13, HEART[1], HEART[2]);
    roof(L, x - 8, b - 23, 17, 6, 0.448, { over: 3 });
  }
  /** 사탕 지팡이 가로등: 빨강 · 흰 줄무늬 기둥 끝에 하트 등 (밤에 켜지는 종이). */
  function lamp(L, x, y) {
    shadow(L, x + 1, y + 1, 4, 1); ink(L, 0.45);
    for (let j = 0; j < 18; j++) L.rect(x, y - j, 2, 1, (j >> 1) % 2 ? ICING : HEART[1]);
    L.rect(x - 1, y - 20, 5, 2, LAV[1]); L.rect(x - 1, y - 24, 5, 4, paper(PETAL[1])); L.rect(x - 2, y - 25, 7, 1, LAV[2]); L.put(x + 1, y - 27, HEART[1]); L.put(x, y - 26, HEART[1]); L.put(x + 2, y - 26, HEART[1]);
  }
  /** 흰 정자: 가는 기둥 넷 위 분홍 돔 지붕과 하트. */
  function pavilion(L, x, b, w = 21) {
    const hw = Math.floor(w / 2), ph = Math.round(w * 0.62);
    shadow(L, x + 3, b + 1, hw + 6, 4);
    base(L, x - hw, b - 3, w - 1, 3, 0.462);
    ink(L, 0.458); for (const px of [x - hw + 1, x + hw - 2]) { L.rect(px, b - ph - 3, 2, ph, ICING); L.rect(px + 1, b - ph - 3, 1, ph, CREAM[1]); }
    for (let k = x - hw + 3; k < x + hw - 2; k += 3) L.rect(k, b - 7, 1, 4, ICING); L.rect(x - hw, b - 8, w, 1, ICING);
    const e = b - ph - 4, rh = Math.round(w * 0.55);
    paintSurface(L, shapeOp(shapeEllipse(x, e, hw + 4, rh), shapeRect(x - hw - 5, e - rh - 1, w + 10, rh + 2), 'and'), formRound({ of: 'sphere', box: [x - hw - 4, e - rh, w + 8, rh * 2], bands: 4, tilt: [0.6, -0.5] }), { ramp: ROSE, body: 3, occ: 0 }, { z: 0.452 });
    ink(L, 0.448); L.rect(x - hw - 4, e, w + 8, 2, ICING); for (let k = x - hw - 3; k < x + hw + 4; k += 3) L.rect(k, e + 2, 1, 1 + (k % 2), ICING);
    heart(L, x, e - rh - 5, HEART[1], HEART[2]);
  }
  /** 하트 아치 문: 리본 두른 아치 기둥, 양옆 흰 울타리. half: 울타리 너비. */
  function gate(L, x, b, half = 64) {
    for (const [x0, x1] of [[x - half, x - 16], [x + 16, x + half]]) { if (x1 - x0 < 2) continue; picket(L, x0, x1, b); }
    ink(L, 0.446);
    for (const px of [x - 13, x + 11]) { L.rect(px, b - 24, 3, 24, ICING); for (let j = b - 22; j < b; j += 5) L.rect(px, j, 3, 2, HEART[2]); L.rect(px - 1, b - 2, 5, 2, LAV[1]); }
    for (let i = -13; i <= 13; i++) { const yy = b - 24 - Math.round(Math.sqrt(Math.max(0, 169 - i * i)) * 0.55); L.rect(x + i, yy, 1, 2, HEART[1]); L.put(x + i, yy - 1, HEART[2]); }
    heart(L, x, b - 37, HEART[1], HEART[2], true); bow(L, x, b - 26, LAV[2]);
  }
  /** 하트 깃발. */
  function banner(L, x, y, c = HEART[1]) { ink(L, 0.44); L.rect(x, y, 1, 22, ICING); L.rect(x + 1, y + 1, 7, 9, c); L.rect(x + 1, y + 10, 3, 2, c); L.rect(x + 5, y + 10, 3, 2, c); heart(L, x + 4, y + 4, ICING, ICING); }
  /** 사탕 가게 수레: 분홍 · 흰 줄무늬 차양, 진열된 알록달록 사탕. */
  function stall(L, x, b, w = 26) {
    shadow(L, x + w / 2 + 2, b + 1, w * 0.6, 3);
    ink(L, 0.452); for (const px of [x + 1, x + w - 3]) L.rect(px, b - 22, 2, 16, ICING);
    L.rect(x - 1, b - 8, w + 2, 2, BLUSH[2]); L.rect(x, b - 6, w, 5, BLUSH[1]); L.rect(x + 1, b - 6, w - 2, 1, BLUSH[3]);
    for (const wx of [x + 4, x + w - 6]) { L.rect(wx, b - 2, 4, 3, LAV[1]); L.put(wx + 1, b - 1, LAV[3]); }
    for (let k = 0; k < w - 4; k += 4) { const c = [HEART[2], MINT[2], LAV[3], PETAL[2]][(k >> 2) % 4]; L.rect(x + 2 + k, b - 11, 3, 3, c); L.put(x + 3 + k, b - 12, ICING); }
    for (let k = -3; k < w + 3; k++) { const c = ((k + 30) >> 1) % 2 ? ICING : HEART[1]; L.rect(x + k, b - 25, 1, 4, c); }
    for (let k = -3; k < w + 3; k += 3) L.rect(x + k, b - 21, 2, 2, ((k + 30) / 3) % 2 ? HEART[1] : ICING);
  }
  /** 하트 풍선 기둥 (솟대 자리). */
  function totem(L, x, y) {
    shadow(L, x + 1, y + 1, 3, 1); ink(L, 0.445); L.rect(x, y - 22, 1, 23, CREAM[1]);
    for (const [dx, dy, c] of [[-4, -30, HEART[1]], [3, -32, LAV[2]], [0, -36, PUFF[3]]]) { L.rect(x, y - 22 + Math.round(dy * 0.1), 1, 1, CREAM[1]); heart(L, x + dx, y + dy, c, ICING, true); L.rect(x + dx, y + dy + 6, 1, 8, CREAM[2]); }
  }
  /** 솜사탕 다발 (건초 자리): 막대에 꽂힌 분홍 · 라벤더 솜사탕. */
  function sheaf(L, x, y, r) {
    const n = Math.max(2, Math.round(r / 2.5));
    shadow(L, x + 1, y + 1, r * 1.2, 2);
    for (let i = 0; i < n; i++) {
      const sx = Math.round(x - r + (i * 2 * r) / Math.max(1, n - 1)), top = y - Math.round(r * 1.6) - (i % 2) * 2;
      ink(L, 0.462); L.rect(sx, top + 3, 1, y - top - 3, CREAM[1]);
      crownMass(L.brush({ z: 0.458 - i * 0.001, occ: 0 }), { x: sx, y: top, rx: 3.5, ry: 3, ramp: i % 2 ? LAV : PUFF, body: 3, clumps: 2, gaps: 0, marks: 0.1, seed: sx });
    }
  }
  /** 솜사탕 나무 (활엽수 자리): 분홍빛 줄기에 몽글몽글 분홍 잎, 군데군데 하트 열매. */
  function tree(L, x, y, k, seed) {
    shadow(L, x + 4, y, 16 * k, 5 * k);
    treeTrunk(L.brush({ z: 0.47, occ: 0 }), { x, y, h: 20 * k, w: 5 * k, flare: 2, limbs: 2, ramp: BLUSH, body: 2, seed });
    for (const [dx, dy, rx, ry] of [[-8, -24, 11, 8], [8, -25, 11, 8], [0, -32, 12, 9], [0, -20, 10, 6]]) crownMass(L.brush({ z: 0.45 + dy * 0.0001, occ: 0 }), { x: x + dx * k, y: y + dy * k, rx: rx * k, ry: ry * k, ramp: PUFF, body: 4, clumps: 4, gaps: 0.05, marks: 0.2, seed: seed + dx });
    L.brush({ z: 0.42, occ: 0, nx: 0, ny: 0 });
    for (let i = 0; i < 5; i++) { const a = i * 2.4 + seed, rr = 0.35 + 0.45 * hash2(i, 1, seed); heart(L, Math.round(x + Math.cos(a) * 14 * k * rr), Math.round(y - 27 * k + Math.sin(a) * 10 * k * rr), HEART[1], HEART[2]); }
  }
  /** 침엽수 자리: 라벤더 동글 토피어리 (공 셋을 쌓은 나무), 셋에 하나는 하트 모양 토피어리. */
  function conifer(L, x, y, h, seed) {
    shadow(L, x + 3, y, h * 0.35, 3);
    ink(L, 0.47); L.rect(x - 1, y - Math.round(h * 0.35), 2, Math.round(h * 0.35) + 1, BLUSH[1]);
    L.rect(x - 4, y - 3, 9, 4, ROSE_[3]); L.rect(x - 4, y - 3, 9, 1, ROSE_[4]);   // 화분
    if (seed % 3 === 0) {
      const cy = y - h * 0.7, r = h * 0.3;
      paintSurface(L, shapeOp(shapeOp(shapeEllipse(x - r * 0.5, cy - r * 0.3, r * 0.6, r * 0.6), shapeEllipse(x + r * 0.5, cy - r * 0.3, r * 0.6, r * 0.6), 'or'), shapePoly([x - r * 1.05, cy - r * 0.1, x + r * 1.05, cy - r * 0.1, x, cy + r * 1.1]), 'or'), formRound({ of: 'sphere', box: [x - r, cy - r, r * 2, r * 2.2], bands: 3, tilt: [0.6, -0.4] }), { ramp: PUFF, body: 3, occ: 0, pattern: patternOf('clumps', { cell: 3, seed }) }, { z: 0.455 });
      return;
    }
    for (const [k, rr] of [[0.42, 0.26], [0.68, 0.21], [0.9, 0.15]]) {
      const cy = y - h * k, r = h * rr;
      paintSurface(L, shapeEllipse(x, cy, r, r * 0.9), formRound({ of: 'sphere', box: [x - r, cy - r, r * 2, r * 1.8], bands: 3, tilt: [0.6, -0.4] }), { ramp: LAV, body: 3, occ: 0, pattern: patternOf('clumps', { cell: 3, seed: seed + k * 10 }) }, { z: 0.455 - k * 0.003 });
    }
    heart(L, x, Math.round(y - h * 1.02) - 3, HEART[1], HEART[2]);
  }
  /** 흰 말뚝 울타리 한 칸 (x0~x1, 밑 b). */
  function picket(L, x0, x1, b) {
    ink(L, 0.45);
    L.rect(x0, b - 7, x1 - x0, 1, ICING); L.rect(x0, b - 3, x1 - x0, 1, ICING);
    for (let k = x0; k < x1; k += 3) { L.rect(k, b - 9, 2, 9, ICING); L.put(k, b - 10, CREAM[2]); L.put(k + 1, b - 1, CREAM[1]); }
  }
  /** 섬 가장자리 울타리: 흰 말뚝에 가로대 둘, 기둥마다 분홍 리본. */
  function fence(L, pts) {
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); ink(L, 0.445);
        L.put(x, y - 7, ICING); L.put(x, y - 3, ICING); L.put(x, y - 6, CREAM[1]); L.put(x, y - 2, CREAM[1]);
        if (x % 3 === 0) for (let dy = 1; dy < 9; dy++) L.put(x, y - dy, dy === 8 ? CREAM[2] : ICING); } }
    for (const [x, y] of pts) { ink(L, 0.44); L.rect(x - 1, y - 11, 3, 12, ICING); L.rect(x + 1, y - 10, 1, 11, CREAM[1]); bow(L, x, y - 10, HEART[1]); }
  }
  /** 우리 · 밭 울타리: 분홍 격자. */
  function pen(L, pts) {
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); ink(L, 0.445);
        for (let dy = 0; dy < 8; dy++) if ((x + dy) % 4 === 0 || (x - dy + 40) % 4 === 0) L.put(x, y - dy, BLUSH[3]); L.put(x, y - 8, ICING); } }
    for (const [x, y] of pts) { ink(L, 0.44); L.rect(x - 1, y - 10, 2, 11, ICING); L.put(x, y - 11, HEART[1]); }
  }
  /** 핑크 성의 탑: 크림 원통에 하트 창, 뾰족한 분홍 고깔과 꼭대기 하트 깃발. */
  function tower(L, x, b, w, h, z) {
    paintSurface(L, shapeRect(x - w / 2, b - h, w, h), formRound({ of: 'cylinder', box: [x - w / 2, b - h, w, h], bands: 3 }), { ramp: CREAM, body: 3, occ: 0 }, { z });
    ink(L, z - 0.002); L.rect(x - w / 2, b - h, w, 2, BLUSH[2]); heart(L, Math.round(x), b - Math.round(h * 0.6), paper(LAV[3]), paper(LAV[3]));
    const top = b - h - Math.round(w * 1.3);
    paintSurface(L, shapePoly([x - w / 2 - 2, b - h + 1, x + w / 2 + 2, b - h + 1, x, top]), formRound({ of: 'cylinder', box: [x - w / 2 - 2, top, w + 4, b - h - top + 1], bands: 3 }), { ramp: ROSE, body: 3, occ: 0 }, { z: z - 0.004 });
    ink(L, z - 0.006); L.rect(Math.round(x - w / 2 - 2), b - h, w + 4, 1, ICING); L.rect(Math.round(x), top - 6, 1, 6, CREAM[1]); L.rect(Math.round(x) + 1, top - 6, 4, 3, HEART[1]);
  }
  /** 집 한 채: 기초 + 벽 + 테라스 + 지붕. humble 은 분홍빛 나무 벽의 작은 오두막. */
  function house(L, { x, b, w, h, rh, z = 0.48, bays = 3, doors = [1], humble = false, grand = false, open = [], porch: pr = true, base: bh = 3 }) {
    shadow(L, x + w / 2 + 3, b + bh + 1, w * 0.62, 4);
    if (bh) base(L, x, b, w, bh, z + 0.004);
    wall(L, x, b, w, h, z, bays, { doors, earth: humble, open });
    if (pr) porch(L, x + 2, b, w - 4, z - 0.006);
    roof(L, x, b - h, w, rh, z - 0.01, { over: Math.max(5, Math.round(w / 9)), dan: grand });
  }

  /** 농장 집 단계: 0 오두막 · 1 크림 하우스 · 2 리본 저택 (곁채 둘) · 3 핑크 성. 마당 둘레는 다른 테마 단계와 같은 자리. */
  function farmTier(L, tier, { rock, bush, CX }) {
    if (tier === 0) {
      const x = 192, b = 78, w = 58;
      house(L, { x, b, w, h: 15, rh: 18, humble: true, bays: 3, doors: [1], base: 2 });
      chimney(L, x + w + 8, b + 1, 12, 0.476);
      jars(L, 164, 88, true); well(L, 290, 82); totem(L, 318, 90);
    }
    if (tier === 1) {
      const x = 186, b = 79, w = 74;
      house(L, { x, b, w, h: 20, rh: 17, bays: 5, doors: [2], base: 4 });
      chimney(L, x + w + 11, b + 4, 18, 0.478);
      jars(L, 158, 92); well(L, 300, 86); totem(L, 324, 92);
    }
    if (tier === 2) {
      house(L, { x: 198, b: 74, w: 54, h: 18, rh: 15, bays: 4, doors: [1, 2], base: 4, z: 0.486, grand: true });
      chimney(L, 261, 78, 16, 0.484);
      house(L, { x: 150, b: 85, w: 42, h: 15, rh: 12, bays: 3, doors: [1], base: 3, z: 0.474 });
      house(L, { x: 266, b: 85, w: 40, h: 15, rh: 12, bays: 3, doors: [1], base: 3, z: 0.474 });
      chimney(L, 144, 89, 14, 0.478);
      jars(L, 336, 94); totem(L, 128, 96);
    }
    if (tier === 3) {
      // 핑크 성: 가운데 큰 몸채, 양옆 탑 둘, 가운데 높은 탑.
      house(L, { x: 196, b: 74, w: 58, h: 24, rh: 16, bays: 5, doors: [2], base: 5, z: 0.49, grand: true, porch: false });
      tower(L, 190, 76, 12, 34, 0.494); tower(L, 260, 76, 12, 34, 0.494); tower(L, 225, 52, 14, 22, 0.484);
      for (const wx of [144, 270]) house(L, { x: wx, b: 82, w: 36, h: 15, rh: 11, bays: 3, doors: [1], base: 3, z: 0.476 });
      chimney(L, 140, 86, 14, 0.478); chimney(L, 310, 86, 14, 0.478);
      gate(L, 224, 102);
      paintSurface(L, shapeEdge(shapeEllipse(358, 104, 15, 5), { kind: 'wobble', amp: 1, cell: 4, seed: 4 }), formPlane({ origin: [358, 104], pitch: 50 }), { ramp: WATER, body: 2, occ: 0 }, { z: 0.468 });
      pavilion(L, 358, 100, 24);
    }
    // 마당 둘레: 토피어리 · 솜사탕 나무 · 돌 · 덤불 · 흰 울타리 (다른 테마 단계와 같은 자리). 큰 집일수록 집 둘레를 비운다.
    const zone = [null, [150, 330], [120, 352], [118, 380]][tier];
    const keepAt = (x, y) => !zone || y > 100 || x < zone[0] || x > zone[1];
    for (const [px, py, h, sd] of [[172, 78, 34, 1], [348, 80, 38, 2], [60, 124, 30, 3], [438, 136, 32, 4], [44, 162, 34, 5], [424, 198, 30, 6]]) if (keepAt(px, py)) conifer(L, px, py, h, sd);
    for (const [gx, gy, k, sd] of [[106, 93, 1.05, 12], [384, 92, 1.1, 14], [78, 110, 0.8, 13], [412, 114, 0.85, 15]]) if (keepAt(gx, gy)) tree(L, gx, gy, k, sd);
    rock(L, 128, 92, 8, 7, 1); rock(L, 428, 122, 8, 7, 3); rock(L, 428, 164, 13, 11, 4); rock(L, 104, 201, 11, 8, 5); rock(L, 372, 201, 11, 8, 6); rock(L, 60, 134, 7, 6, 7);
    for (const [bx, by, r, sd] of [[122, 98, 6, 6], [52, 146, 8, 7], [58, 176, 8, 8], [436, 150, 8, 9], [416, 172, 7, 10], [396, 198, 7, 11], [440, 180, 8, 12], [90, 112, 6, 13], [402, 118, 6, 14]]) if (keepAt(bx, by)) bush(L, bx, by, r, sd);
    fence(L, [[38, 150], [36, 164], [42, 178], [54, 188], [66, 194]]); fence(L, [[442, 152], [444, 168], [438, 184], [426, 194], [412, 201]]);
    for (let i = 0; i < 26; i++) { const vx = Math.round(48 + i * 15.4 + hash2(i, 5, 1) * 7), u = (vx - CX) / 213, y0 = Math.round(139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6)), n = 5 + Math.round(hash2(i, 6, 1) * 15); if (vx > 66 && vx < 96) continue; for (let j = 0; j < n; j++) { const dx = Math.round(Math.sin(j * 0.6 + i)); L.brush({ z: 0.54, occ: 0, nx: j % 4 < 2 ? -0.4 : 0.3, ny: -0.1 }); L.rect(vx + dx, y0 + j, j < n - 4 ? 4 : 2, 1, PUFF[3 + ((j >> 1) % 2) + (i % 2)]); } }
  }

  return {
    ramps: () => ({ lit: [ROSE.slice(1, 6), CREAM.slice(1, 5)], flat: [LAV, BLUSH, HEART, MINT, PUFF, ROSE_, ...(MASK ? [MAG, ctx.YEL] : [])] }),
    tree, conifer, fence, pen,
    roof: (L, x0, e, w, rh, z, o = {}) => roof(L, x0, e, w, rh, z, o),
    wall, base, porch, chimney, jars, well, lamp, pavilion, gate, banner, stall, totem, sheaf, house, farmTier, tower,
    /** 테마 상징물 (나무 자리 몇 곳): 하트 풍선 · 선물 탑. */
    heartBalloons: (L, x, y) => totem(L, x, y),
    giftTower: (L, x, y) => jars(L, x, y),
    ICING, HEART, LAV,
  };
}
