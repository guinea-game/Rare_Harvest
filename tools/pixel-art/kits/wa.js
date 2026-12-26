// @ts-check
// 일본풍 테마 도구: kit.js 의 hanok 과 같은 역할 함수를 돌려준다 (ramps tree conifer fence pen roof wall base porch chimney jars well lamp pavilion gate banner stall totem sheaf house farmTier).
// 검회색 이리모야 기와 · 흰 회벽 · 쇼지, 단풍나무 · 다듬은 소나무 · 대나무, 대나무 울 · 다케가키, 석등 · 토리이 · 노보리 · 야타이, 초가 민가 → 천수각 대저택.
import { rampFrom, shapeRect, shapePoly, shapeEllipse, shapeEdge, shapeOp, formFlat, formPlane, formRound, formRidged, patternOf, paintSurface, crownMass, treeTrunk, hash2 } from './engine/pixelcore.js';

/** @param {{ R: Record<string, number[]>, shadow: Function, ink: Function, MASK: boolean, MAG: number[], YEL: number[], paper: (c: number) => number }} ctx */
export function waKit(ctx) {
  const { R, shadow, ink, MASK, MAG, YEL, paper } = ctx;
  const { LEAF, PINE, ROCK, WOOD, PATH, WATER, RED, PETAL, GLASS } = R;

  /* ----- 색 (새 램프 넷) ----- */
  const KAWARA_ = rampFrom([0x1a1c24, 0x2c303c, 0x444a58, 0x6a7282, 0x9aa2b0], 7);
  const SHIKKUI = rampFrom([0x908a80, 0xccc6b8, 0xe8e2d4], 6);   // 아주 흰 색은 빼 둔다: 구름이 회벽 색으로 맞춰지면 하늘로 안 빠진다
  const SUGI = rampFrom([0x24160f, 0x3e2618, 0x5e3c24, 0x8a5a36], 5);
  const KAYA_ = rampFrom([0x4e3a1e, 0x7e6234, 0xae9050, 0xd8c080, 0xf0e0b0], 6);
  /** 지붕 (가림판 모드에선 자홍). 울타리 · 짚단 · 금 장식은 _ 쪽. */
  const KAWARA = MASK ? MAG : KAWARA_;
  const KAYA = MASK ? MAG : KAYA_;
  const GOLD = [KAYA_[2], KAYA_[3], KAYA_[4]];

  /* ----- 지붕 ----- */
  /** 이리모야 기와지붕: 곧은 비탈, 끝이 살짝 들린 처마, 굵은 용마루와 귀신 기와. dan: 금빛 샤치호코. */
  function kawara(L, x0, e, w, rh, z, { over = 7, lift = 2, hip = 10, dan = false } = {}) {
    const l = x0 - over, r = x0 + w + over, eave = [];
    const ey = (x) => { const d = Math.abs((x - l) / (r - l) - 0.5) * 2; return e + 2 - Math.round(lift * d ** 6); };
    for (let i = 0; i <= 24; i++) { const x = l + (r - l) * (i / 24); eave.push(x, ey(x)); }
    const xa = l + over + hip, xb = r - over - hip;
    paintSurface(L, shapePoly([...eave, xb, e - rh, xa, e - rh]), formRidged(formPlane({ origin: [x0, e + 2], pitch: 46 }), { along: 'u', period: 2, profile: 'round', jitter: 0.1, seed: x0 }), { ramp: KAWARA, body: 3, occ: 0 }, { z });
    ink(L, z - 0.004);
    for (let x = Math.ceil(l); x <= Math.floor(r); x++) { L.put(x, ey(x), KAWARA[x % 2 ? 4 : 2]); L.put(x, ey(x) + 1, SUGI[1]); }   // 막새 줄 · 처마 그늘
    // 박공 (이리모야의 삼각 머리): 용마루 아래 흰 회벽 삼각.
    const gm = Math.round((xa + xb) / 2), gh = Math.max(3, Math.round(rh * 0.38));
    for (let j = 0; j < gh; j++) { const hw = Math.round((j + 1) * 1.3); L.rect(gm - hw, e - rh + 2 + j, hw * 2, 1, j === gh - 1 ? KAWARA[1] : SHIKKUI[j % 3 === 0 ? 2 : 3]); }
    L.rect(xa - 2, e - rh - 2, xb - xa + 4, 3, KAWARA[1]); L.rect(xa - 1, e - rh - 2, xb - xa + 2, 1, KAWARA[3]);   // 용마루
    if (dan) { L.rect(xa - 4, e - rh - 6, 3, 5, GOLD[1]); L.put(xa - 4, e - rh - 6, GOLD[2]); L.rect(xb + 1, e - rh - 6, 3, 5, GOLD[1]); L.put(xb + 3, e - rh - 6, GOLD[2]); }
    else { L.rect(xa - 4, e - rh - 4, 3, 3, KAWARA[2]); L.rect(xb + 1, e - rh - 4, 3, 3, KAWARA[2]); }   // 귀신 기와
    for (let x = x0 - 2; x <= x0 + w + 2; x += 3) L.put(x, e + 3, SUGI[0]);   // 서까래 끝
  }
  /** 가야부키 초가: 두껍고 가파른 억새 지붕, 용마루 위 나무 가로대. */
  function kaya(L, x0, e, w, rh, z) {
    const l = x0 - 6, r = x0 + w + 6, top = e - rh, inset = Math.round(w * 0.22);
    const s = shapeEdge(shapePoly([l, e + 3, l + 2, e - rh * 0.35, x0 + inset, top, x0 + w - inset, top, r - 2, e - rh * 0.35, r, e + 3]), { kind: 'scallop', amp: 1, cell: 3, sides: 'bottom', seed: x0 });
    paintSurface(L, s, formRound({ of: 'cylinder', box: [l, top, r - l, rh + 3], bands: 3, light: [-1, -0.5] }), { ramp: KAYA, body: 3, occ: 0, pattern: patternOf('streaks', { along: 'v', cell: [2, 5], amount: 0.3, seed: x0 }) }, { z });
    ink(L, z - 0.004);
    L.rect(x0 + inset - 2, top - 2, w - inset * 2 + 4, 3, SUGI[1]); L.rect(x0 + inset - 1, top - 2, w - inset * 2 + 2, 1, SUGI[3]);   // 용마루 덮개
    for (let x = x0 + inset; x < x0 + w - inset; x += 5) { L.rect(x, top - 4, 1, 3, SUGI[2]); L.rect(x - 1, top - 4, 3, 1, SUGI[2]); }   // 가로대 (가라스오도리)
    L.rect(l + 1, e + 2, r - l - 2, 2, KAYA[1]); L.rect(l + 2, e + 4, r - l - 4, 1, KAYA[0]);   // 두꺼운 처마 끝
  }
  /** 벽: 위는 흰 회벽, 아래 1/3 은 검은 판자, 기둥은 짙은 삼나무. doors 쇼지 칸, earth 흙벽 (민가), open 트인 칸. */
  function wall(L, x0, b, w, h, z, bays, { doors = [], earth = false, open = [], koshi = true } = {}) {
    paintSurface(L, shapeRect(x0, b - h, w, h), formFlat(), { ramp: earth ? PATH : SHIKKUI, body: earth ? 3 : 3, occ: 0, pattern: patternOf('marks', { amount: 0.2, seed: x0 }) }, { z });
    ink(L, z - 0.002);
    const lo = Math.round(h * 0.36);
    if (!earth && koshi) { L.rect(x0, b - lo, w, lo, SUGI[2]); for (let x = x0; x < x0 + w; x += 3) L.rect(x, b - lo, 1, lo, SUGI[1]); L.rect(x0, b - lo, w, 1, SUGI[3]); }   // 고시이타 (판자)
    const bw = w / bays;
    for (let i = 0; i < bays; i++) {
      const x = Math.round(x0 + i * bw), xe = Math.round(x0 + (i + 1) * bw);
      if (open.includes(i)) { L.rect(x + 1, b - h + 2, xe - x - 1, h - 3, SUGI[0]); L.rect(x + 1, b - h + 2, xe - x - 1, 2, SUGI[1]); }
      else if (doors.includes(i)) {   // 쇼지 미닫이: 종이 칸에 가는 살
        L.rect(x + 2, b - h + 3, xe - x - 3, h - 4, SUGI[1]); L.rect(x + 3, b - h + 4, xe - x - 5, h - 6, paper(SHIKKUI[3]));
        for (let lx = x + 5; lx < xe - 3; lx += 3) L.rect(lx, b - h + 4, 1, h - 6, SUGI[3]);
        for (let ly = b - h + 6; ly < b - 3; ly += 3) L.rect(x + 3, ly, xe - x - 5, 1, SUGI[3]);
        L.rect(x + 3, b - 5, xe - x - 5, 2, SUGI[2]);
      } else if (!earth || i % 2 === 0) {   // 격자창 (고시마도)
        const ww = Math.min(7, xe - x - 5);
        if (ww > 2) { const wx = x + Math.round((xe - x - ww) / 2); L.rect(wx - 1, b - h + 3, ww + 2, 6, SUGI[1]); L.rect(wx, b - h + 4, ww, 4, paper(SHIKKUI[3])); for (let k = wx + 1; k < wx + ww; k += 2) L.rect(k, b - h + 4, 1, 4, SUGI[2]); }
      }
    }
    for (let i = 0; i <= bays; i++) { const x = Math.min(x0 + w - 2, Math.round(x0 + i * bw)); L.rect(x, b - h, 2, h, SUGI[2]); L.rect(x, b - h, 1, h, SUGI[3]); }
    L.rect(x0, b - h, w, 2, SUGI[2]); L.rect(x0, b - 1, w, 1, SUGI[1]);
  }
  /** 돌 기초와 디딤돌. */
  function base(L, x0, b, w, h, z) {
    paintSurface(L, shapeRect(x0 - 2, b, w + 4, h), formFlat(), { ramp: ROCK, body: 4, occ: 0, pattern: patternOf('cells', { cell: 4, cracks: 0.1, seed: x0 }) }, { z });
    ink(L, z - 0.002); L.rect(x0 - 2, b, w + 4, 1, ROCK[6]); const sx = Math.round(x0 + w / 2) - 4; L.rect(sx, b + h, 8, 2, ROCK[5]); L.rect(sx + 1, b + h + 1, 6, 1, ROCK[3]);
  }
  /** 엔가와: 벽 앞 툇마루. */
  function porch(L, x0, b, w, z) { ink(L, z); L.rect(x0, b - 3, w, 3, WOOD[3]); L.rect(x0, b - 3, w, 1, WOOD[5]); for (let x = x0 + 2; x < x0 + w; x += 6) L.rect(x, b, 1, 2, SUGI[1]); }
  /** 굴뚝 (흙 굴뚝에 기와 모자): 밑 x, y, 높이 h. 연기는 게임이 꼭대기 (x, y - h - 1) 에 얹는다. */
  function chimney(L, x, y, h, z) {
    paintSurface(L, shapeRect(x - 3, y - h, 6, h), formRound({ of: 'cylinder', box: [x - 3, y - h, 6, h], bands: 3 }), { ramp: SHIKKUI, body: 3, occ: 0 }, { z });
    ink(L, z - 0.003); L.rect(x - 5, y - h - 1, 10, 2, KAWARA[2]); L.rect(x - 4, y - h - 2, 8, 1, KAWARA[3]); L.rect(x - 3, y - 3, 6, 3, SUGI[2]);
  }
  /** 술통 더미 (장독 자리): 새끼줄 감은 나무통과 흰 이름표. small 은 둘. */
  function jars(L, x, y, small = false) {
    shadow(L, x + 2, y + 1, small ? 9 : 15, 3);
    const taru = (cx, by, r, z) => {
      paintSurface(L, shapeOp(shapeRect(cx - r, by - r * 2, r * 2, r * 2), shapeEllipse(cx, by - 1, r, 2), 'or'), formRound({ of: 'cylinder', box: [cx - r, by - r * 2 - 1, r * 2, r * 2 + 2], bands: 3, light: [-1, -0.3] }), { ramp: WOOD, body: 4, occ: 0 }, { z });
      ink(L, z - 0.002); L.rect(cx - r, by - r * 2, r * 2, 1, KAYA_[3]); L.rect(cx - r, by - 3, r * 2, 1, KAYA_[1]); L.rect(cx - r, by - r * 2 + 2, r * 2, 1, KAYA_[1]);
      L.rect(cx - 2, by - r - 2, 4, 4, SHIKKUI[3]); L.rect(cx - 1, by - r - 1, 2, 2, RED[1]);
    };
    if (small) { taru(x - 4, y, 4, 0.466); taru(x + 5, y, 4, 0.464); return; }
    taru(x - 10, y, 5, 0.466); taru(x, y, 5, 0.464); taru(x + 10, y, 5, 0.466); taru(x - 5, y - 10, 5, 0.47); taru(x + 5, y - 10, 5, 0.47);
  }
  /** 두레박 우물: 돌 테, 작은 기와 지붕, 도르래. */
  function well(L, x, b) {
    shadow(L, x + 3, b, 13, 4);
    paintSurface(L, shapeOp(shapeRect(x - 8, b - 7, 17, 5), shapeEllipse(x, b - 3, 8.5, 3.5), 'or'), formRound({ of: 'cylinder', box: [x - 8, b - 7, 17, 9], bands: 3 }), { ramp: WOOD, body: 4, occ: 0, pattern: patternOf('boards', { along: 'u', cell: 3, seed: 4 }) }, { z: 0.46 });
    paintSurface(L, shapeEllipse(x, b - 7, 8.5, 2.5), formFlat(), { ramp: WATER, body: 1, occ: 0 }, { z: 0.456 });
    ink(L, 0.45); L.rect(x - 8, b - 24, 2, 17, SUGI[2]); L.rect(x + 7, b - 24, 2, 17, SUGI[2]); L.rect(x - 1, b - 22, 3, 3, SUGI[1]); L.rect(x, b - 19, 1, 6, KAYA_[2]); L.rect(x - 2, b - 13, 5, 3, WOOD[4]);
    kawara(L, x - 8, b - 25, 17, 6, 0.448, { over: 4, lift: 1, hip: 2 });
  }
  /** 석등: 받침 · 기둥 · 불 집 (밤에 불 켜지는 종이) · 갓 · 보주. */
  function lamp(L, x, y) {
    shadow(L, x + 1, y + 1, 4, 1); ink(L, 0.45);
    L.rect(x - 3, y - 2, 7, 3, ROCK[3]); L.rect(x - 1, y - 9, 3, 7, ROCK[4]); L.rect(x - 3, y - 11, 7, 2, ROCK[5]);
    L.rect(x - 2, y - 16, 5, 5, ROCK[2]); L.rect(x - 1, y - 15, 3, 3, paper(PETAL[2]));
    L.rect(x - 4, y - 18, 9, 2, ROCK[5]); L.rect(x - 3, y - 19, 7, 1, ROCK[6]); L.rect(x, y - 21, 1, 2, ROCK[4]);
  }
  /** 아즈마야 정자: 네 기둥 위 모임지붕과 보주. w 너비. */
  function pavilion(L, x, b, w = 21) {
    const hw = Math.floor(w / 2), ph = Math.round(w * 0.62);
    shadow(L, x + 3, b + 1, hw + 6, 4);
    base(L, x - hw, b - 3, w - 1, 3, 0.462);
    ink(L, 0.458); for (const px of [x - hw + 1, x + hw - 2]) { L.rect(px, b - ph - 3, 2, ph, SUGI[2]); L.rect(px, b - ph - 3, 1, ph, SUGI[3]); } L.rect(x - hw, b - 7, w, 3, WOOD[3]); L.rect(x - hw, b - 7, w, 1, WOOD[5]);
    const e = b - ph - 4, rh = Math.round(w * 0.5), over = Math.round(w / 4);
    paintSurface(L, shapePoly([x - hw - over, e + 2, x, e - rh, x + hw + over, e + 2]), formRidged(formPlane({ origin: [x, e + 2], pitch: 46 }), { along: 'u', period: 2, profile: 'round', seed: x }), { ramp: KAWARA, body: 3, occ: 0 }, { z: 0.452 });
    ink(L, 0.448); L.rect(x - hw - over, e + 2, w + over * 2, 1, KAWARA[4]); L.rect(x - hw - over + 1, e + 3, w + over * 2 - 2, 1, SUGI[1]); L.rect(x - 1, e - rh - 3, 3, 3, GOLD[1]);
  }
  /** 토리이: 붉은 두 기둥, 끝이 들린 가사기, 누키. half: 양옆 다마가키 (나무 울) 너비. */
  function gate(L, x, b, half = 64) {
    // 양옆 쓰이지베이: 흰 흙담에 기와 갓, 가로 줄 셋.
    for (const [x0, x1] of [[x - half, x - 16], [x + 16, x + half]]) { if (x1 - x0 < 2) continue;
      paintSurface(L, shapeRect(x0, b - 10, x1 - x0, 10), formFlat(), { ramp: SHIKKUI, body: 3, occ: 0, pattern: patternOf('marks', { amount: 0.2, seed: x0 }) }, { z: 0.452 });
      ink(L, 0.45); for (const dy of [3, 5, 7]) L.rect(x0, b - dy, x1 - x0, 1, SHIKKUI[1]); L.rect(x0, b - 2, x1 - x0, 2, ROCK[3]);
      L.rect(x0 - 1, b - 12, x1 - x0 + 2, 2, KAWARA[2]); for (let k = x0; k < x1; k += 2) L.put(k, b - 12, KAWARA[4]); L.rect(x0 - 1, b - 10, x1 - x0 + 2, 1, SUGI[1]); }
    ink(L, 0.446);
    for (const px of [x - 12, x + 10]) { L.rect(px, b - 26, 3, 26, RED[1]); L.rect(px, b - 26, 1, 26, RED[2]); L.rect(px - 1, b - 3, 5, 3, SUGI[0]); }
    L.rect(x - 15, b - 21, 31, 2, RED[1]); L.rect(x - 15, b - 21, 31, 1, RED[2]);   // 누키
    L.rect(x - 1, b - 25, 3, 4, RED[1]);   // 가쿠즈카
    for (let i = -19; i <= 19; i++) { const up = Math.abs(i) > 15 ? 1 : 0; L.rect(x + i, b - 28 - up, 1, 2, RED[2]); L.put(x + i, b - 29 - up, SUGI[0]); }   // 가사기 (검은 위판)
    L.rect(x - 3, b - 24, 7, 3, SUGI[1]); L.rect(x - 2, b - 23, 5, 1, GOLD[2]);   // 편액
  }
  /** 노보리: 장대에 세로로 긴 깃발, 위 가로대, 흰 글씨 자리. */
  function banner(L, x, y, c = RED[1]) { ink(L, 0.44); L.rect(x, y, 1, 22, SUGI[2]); L.rect(x + 1, y, 6, 1, SUGI[2]); L.rect(x + 1, y + 1, 6, 17, c); L.rect(x + 1, y + 1, 1, 17, SHIKKUI[3]); L.rect(x + 3, y + 3, 2, 2, SHIKKUI[3]); L.rect(x + 3, y + 7, 2, 2, SHIKKUI[3]); L.rect(x + 3, y + 11, 2, 2, SHIKKUI[3]); }
  /** 야타이: 바퀴 달린 나무 수레, 작은 판자 지붕, 노렌 천과 붉은 등. */
  function stall(L, x, b, w = 26) {
    shadow(L, x + w / 2 + 2, b + 1, w * 0.6, 3);
    ink(L, 0.452); for (const px of [x + 1, x + w - 3]) L.rect(px, b - 22, 2, 16, SUGI[2]);
    L.rect(x - 1, b - 8, w + 2, 2, WOOD[4]); L.rect(x, b - 6, w, 5, WOOD[2]); L.rect(x + 1, b - 6, w - 2, 1, WOOD[4]);
    for (const wx of [x + 4, x + w - 6]) { L.rect(wx, b - 2, 4, 3, SUGI[0]); L.put(wx + 1, b - 1, WOOD[3]); }
    for (let k = 0; k < w - 4; k += 4) L.rect(x + 2 + k, b - 10, 3, 2, [RED[2], PETAL[2], LEAF[4], KAYA_[3]][(k >> 2) % 4]);
    paintSurface(L, shapePoly([x - 4, b - 22, x + w + 4, b - 22, x + w + 2, b - 26, x - 2, b - 26]), formPlane({ origin: [x, b - 22], pitch: 40 }), { ramp: WOOD, body: 3, occ: 0, pattern: patternOf('boards', { along: 'u', cell: 3, seed: x }) }, { z: 0.448 });
    ink(L, 0.446); L.rect(x - 4, b - 22, w + 8, 1, SUGI[1]);
    for (let k = 0; k < w; k += 5) L.rect(x + k, b - 21, 4, 6, k % 10 ? GLASS[0] : RED[1]);   // 노렌
    L.rect(x + w + 3, b - 20, 3, 5, RED[1]); L.rect(x + w + 4, b - 19, 1, 3, paper(PETAL[2]));   // 붉은 등
  }
  /** 고이노보리: 장대 끝 바람개비와 잉어 깃발 셋 (솟대 자리). */
  function totem(L, x, y) {
    shadow(L, x + 1, y + 1, 3, 1); ink(L, 0.445); L.rect(x, y - 30, 1, 31, SUGI[2]); L.rect(x - 1, y - 32, 3, 2, GOLD[1]);
    for (const [dy, c, n] of [[-28, SUGI[0], 9], [-23, RED[1], 8], [-18, GLASS[0], 7]]) { L.rect(x + 1, y + dy, n, 3, c); L.put(x + 2, y + dy + 1, SHIKKUI[3]); L.put(x + n, y + dy, c); L.put(x + n, y + dy + 2, c); L.put(x + n + 1, y + dy + 1, c); }
  }
  /** 하사카케: 벼를 거꾸로 걸어 말리는 나무 시렁 (건초 자리). r 크기. */
  function sheaf(L, x, y, r) {
    const w = Math.round(r * 3), h = Math.round(r * 1.8);
    shadow(L, x + 1, y + 1, w * 0.6, 2);
    ink(L, 0.46); L.rect(x - w / 2, y - h, 1, h + 1, SUGI[2]); L.rect(x + w / 2, y - h, 1, h + 1, SUGI[2]); L.rect(x - w / 2 - 1, y - h, w + 3, 1, SUGI[3]);
    for (let k = Math.ceil(x - w / 2) + 1; k < x + w / 2; k += 2) { const n = h - 2 - ((k * 7) % 3); L.rect(k, y - h + 1, 2, n, KAYA_[2 + (k % 2)]); L.put(k, y - h + n, KAYA_[1]); }
  }
  /** 단풍나무 (활엽수 자리): 가지가 퍼진 줄기에 납작한 잎 덩어리 여럿. */
  function momiji(L, x, y, k, seed) {
    shadow(L, x + 4, y, 16 * k, 5 * k);
    treeTrunk(L.brush({ z: 0.47, occ: 0 }), { x, y, h: 20 * k, w: 4 * k, flare: 2, limbs: 4, ramp: SUGI, body: 3, seed });
    for (const [dx, dy, rx, ry] of [[-9, -24, 11, 7], [9, -25, 11, 7], [0, -31, 12, 7], [-4, -18, 9, 5], [6, -19, 8, 5]]) crownMass(L.brush({ z: 0.45 + dy * 0.0001, occ: 0 }), { x: x + dx * k, y: y + dy * k, rx: rx * k, ry: ry * k, ramp: LEAF, body: 5, clumps: 3, gaps: 0.15, marks: 0.25, seed: seed + dx });
  }
  /** 침엽수 자리: 다듬은 소나무 (구름 같은 잎 방석), seed 가 셋에 하나면 대나무 숲. */
  function conifer(L, x, y, h, seed) {
    if (seed % 3 === 0) {   // 대나무
      shadow(L, x + 2, y, h * 0.3, 3);
      for (let i = 0; i < 5; i++) { const bx = x - 6 + i * 3, bh = Math.round(h * (0.8 + 0.2 * hash2(i, 1, seed))); ink(L, 0.47 - i * 0.001); L.rect(bx, y - bh, 1, bh, i % 2 ? LEAF[4] : LEAF[3]); for (let j = y - bh + 4; j < y; j += 6) L.put(bx, j, LEAF[1]); }
      for (const [dx, dy, r] of [[-5, 0.92, 5], [3, 0.86, 6], [0, 0.72, 5], [-3, 0.6, 4]]) crownMass(L.brush({ z: 0.455, occ: 0 }), { x: x + dx, y: y - h * dy, rx: r, ry: r * 0.6, ramp: LEAF, body: 5, clumps: 3, gaps: 0.2, marks: 0.3, seed: seed + dx });
      return;
    }
    shadow(L, x + 3, y, h * 0.4, 3);
    treeTrunk(L.brush({ z: 0.47, occ: 0 }), { x, y, h: h * 0.7, w: 3, flare: 2, limbs: 3, ramp: SUGI, body: 3, seed });
    for (const [dx, k, r] of [[-6, 0.45, 0.24], [6, 0.62, 0.22], [-3, 0.82, 0.2], [3, 0.98, 0.14]]) crownMass(L.brush({ z: 0.45 - k * 0.004, occ: 0 }), { x: x + dx, y: y - h * k, rx: h * r, ry: h * 0.08, ramp: PINE, body: 4, clumps: 2, gaps: 0, marks: 0.1, seed: seed + dx });
  }
  /** 대나무 울 (섬 가장자리): 기둥에 가로 대 둘, 엮은 세로 대. */
  function fence(L, pts) {
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); ink(L, 0.445);
        L.put(x, y - 7, KAYA_[4]); L.put(x, y - 3, KAYA_[4]); L.put(x, y - 6, KAYA_[2]); L.put(x, y - 2, KAYA_[2]);
        if (x % 3 === 0) for (let dy = 1; dy < 9; dy++) L.put(x, y - dy, dy === 7 || dy === 3 ? SUGI[0] : KAYA_[3]); } }
    for (const [x, y] of pts) { ink(L, 0.44); L.rect(x - 1, y - 10, 2, 11, KAYA_[2]); L.rect(x - 1, y - 10, 1, 11, KAYA_[4]); L.put(x, y - 10, KAYA_[1]); }
  }
  /** 다케가키 (우리 · 밭): 촘촘한 세로 대에 검은 끈 매듭. */
  function pen(L, pts) {
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); ink(L, 0.445);
        for (let dy = 0; dy < 8; dy++) L.put(x, y - dy, dy === 5 ? SUGI[0] : KAYA_[x % 2 ? 3 : 2]); L.put(x, y - 8, KAYA_[4]); } }
    for (const [x, y] of pts) { ink(L, 0.44); L.rect(x - 1, y - 10, 2, 11, SUGI[2]); L.rect(x - 1, y - 10, 1, 11, SUGI[3]); }
  }
  /** 천수각: 돌 축대 위로 층마다 좁아지는 흰 벽과 기와지붕, 꼭대기 금빛 샤치호코. (x 가운데, b 축대 밑, w 1층 너비). */
  function tenshu(L, x, b, w, z) {
    const sh = 9;
    paintSurface(L, shapePoly([x - w / 2 - 6, b, x + w / 2 + 6, b, x + w / 2, b - sh, x - w / 2, b - sh]), formRidged(formFlat(), { along: 'v', period: 3, profile: 'step' }), { ramp: ROCK, body: 4, occ: 0, pattern: patternOf('cells', { cell: 4, cracks: 0.2, seed: x }) }, { z });
    let y = b - sh, ww = w;
    const lift = [0, 5, 4];
    for (let t = 0; t < 3; t++) {
      const h = t === 0 ? 10 : 8 + lift[t];
      wall(L, Math.round(x - ww / 2), y, Math.round(ww), h, z - 0.004 - t * 0.006, Math.max(2, Math.round(ww / 9)), { doors: [], koshi: t === 0 });
      kawara(L, Math.round(x - ww / 2), y - h, Math.round(ww), t === 2 ? 9 : 6, z - 0.007 - t * 0.006, { over: 6, lift: 3, hip: t === 2 ? 5 : Math.round(ww * 0.18), dan: t === 2 });
      y -= h + (t === 2 ? 0 : 4); ww *= 0.72;   // 다음 층 벽은 이 층 지붕 위로 4줄 보인다
    }
  }
  /** 집 한 채: 기초 + 벽 + 엔가와 + 지붕. humble 은 가야부키 민가 (흙벽). */
  function house(L, { x, b, w, h, rh, z = 0.48, bays = 3, doors = [1], humble = false, grand = false, open = [], porch: pr = true, base: bh = 3 }) {
    shadow(L, x + w / 2 + 3, b + bh + 1, w * 0.62, 4);
    if (bh) base(L, x, b, w, bh, z + 0.004);
    wall(L, x, b, w, h, z, bays, { doors, earth: humble, open });
    if (pr) porch(L, x + 2, b, w - 4, z - 0.006);
    if (humble) kaya(L, x, b - h, w, rh + 4, z - 0.01);
    else kawara(L, x, b - h, w, rh, z - 0.01, { over: Math.max(5, Math.round(w / 8)), lift: grand ? 4 : 2, hip: Math.round(w / 5.5), dan: grand });
  }

  /** 농장 집 단계: 0 초가 민가 · 1 기와 농가 · 2 무사 저택 · 3 천수각 대저택. 마당 둘레는 한옥 단계와 같은 자리. */
  function farmTier(L, tier, { rock, bush, CX }) {
    if (tier === 0) {
      const x = 192, b = 78, w = 58;
      house(L, { x, b, w, h: 15, rh: 18, humble: true, bays: 3, doors: [1], base: 2 });
      chimney(L, x + w + 8, b + 1, 12, 0.476);
      jars(L, 164, 88, true); well(L, 290, 82); totem(L, 318, 90);
    }
    if (tier === 1) {
      const x = 186, b = 79, w = 74;
      house(L, { x, b, w, h: 20, rh: 17, bays: 5, doors: [1, 2, 3], base: 4 });
      chimney(L, x + w + 11, b + 4, 18, 0.478);
      jars(L, 158, 92); well(L, 300, 86); totem(L, 324, 92);
    }
    if (tier === 2) {
      house(L, { x: 198, b: 74, w: 54, h: 18, rh: 15, bays: 4, doors: [1, 2], base: 4, z: 0.486 });
      chimney(L, 261, 78, 16, 0.484);
      house(L, { x: 150, b: 85, w: 42, h: 15, rh: 12, bays: 3, doors: [1], base: 3, z: 0.474 });
      house(L, { x: 266, b: 85, w: 40, h: 15, rh: 12, bays: 3, doors: [0, 2], base: 3, z: 0.474 });
      chimney(L, 144, 89, 14, 0.478);
      jars(L, 336, 94); totem(L, 128, 96);
    }
    if (tier === 3) {
      tenshu(L, 223, 71, 50, 0.492);
      for (const wx of [144, 266]) house(L, { x: wx, b: 82, w: 36, h: 15, rh: 11, bays: 3, doors: [1], base: 3, z: 0.476, grand: true });
      chimney(L, 140, 86, 14, 0.478); chimney(L, 306, 86, 14, 0.478);
      gate(L, 224, 102);
      paintSurface(L, shapeEdge(shapeEllipse(358, 104, 15, 5), { kind: 'wobble', amp: 1, cell: 4, seed: 4 }), formPlane({ origin: [358, 104], pitch: 50 }), { ramp: WATER, body: 2, occ: 0 }, { z: 0.468 });
      pavilion(L, 358, 100, 24);
    }
    // 마당 둘레: 침엽수 · 단풍 · 돌 · 덤불 · 대나무 울 (한옥 단계와 같은 자리). 큰 집일수록 집 둘레를 비운다.
    const zone = [null, [150, 330], [120, 352], [118, 380]][tier];
    const keep = (x, y) => !zone || y > 100 || x < zone[0] || x > zone[1];
    for (const [px, py, h, sd] of [[172, 78, 34, 1], [348, 80, 38, 2], [60, 124, 30, 3], [438, 136, 32, 4], [44, 162, 34, 5], [424, 198, 30, 6]]) if (keep(px, py)) conifer(L, px, py, h, sd);
    for (const [gx, gy, k, sd] of [[106, 93, 1.05, 12], [384, 92, 1.1, 14], [78, 110, 0.8, 13], [412, 114, 0.85, 15]]) if (keep(gx, gy)) momiji(L, gx, gy, k, sd);
    rock(L, 128, 92, 8, 7, 1); rock(L, 428, 122, 8, 7, 3); rock(L, 428, 164, 13, 11, 4); rock(L, 104, 201, 11, 8, 5); rock(L, 372, 201, 11, 8, 6); rock(L, 60, 134, 7, 6, 7);
    for (const [bx, by, r, sd] of [[122, 98, 6, 6], [52, 146, 8, 7], [58, 176, 8, 8], [436, 150, 8, 9], [416, 172, 7, 10], [396, 198, 7, 11], [440, 180, 8, 12], [90, 112, 6, 13], [402, 118, 6, 14]]) if (keep(bx, by)) bush(L, bx, by, r, sd);
    fence(L, [[38, 150], [36, 164], [42, 178], [54, 188], [66, 194]]); fence(L, [[442, 152], [444, 168], [438, 184], [426, 194], [412, 201]]);
    for (let i = 0; i < 26; i++) { const vx = Math.round(48 + i * 15.4 + hash2(i, 5, 1) * 7), u = (vx - CX) / 213, y0 = Math.round(139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6)), n = 5 + Math.round(hash2(i, 6, 1) * 15); if (vx > 66 && vx < 96) continue; for (let j = 0; j < n; j++) { const dx = Math.round(Math.sin(j * 0.6 + i)); L.brush({ z: 0.54, occ: 0, nx: j % 4 < 2 ? -0.4 : 0.3, ny: -0.1 }); L.rect(vx + dx, y0 + j, j < n - 4 ? 4 : 2, 1, LEAF[3 + ((j >> 1) % 2) + (i % 2)]); } }
  }

  return {
    ramps: () => ({ lit: [KAWARA.slice(1, 5)], flat: [SHIKKUI, KAYA_, SUGI, KAWARA, ...(MASK ? [MAG, YEL] : [])] }),
    tree: momiji, conifer, fence, pen,
    roof: (L, x0, e, w, rh, z, o = {}) => (o.humble ? kaya(L, x0, e, w, rh, z) : kawara(L, x0, e, w, rh, z, o)),
    wall, base, porch, chimney, jars, well, lamp, pavilion, gate, banner, stall, totem, sheaf, house, farmTier, tenshu,
  };
}
