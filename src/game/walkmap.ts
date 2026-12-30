import { FARM_WALK, WALK_CELL, WALK_H, WALK_W } from './walkmaps'

/**
 * 섬 걷는 지도: 사람 · 동물이 발을 디딜 수 있는 4px 칸 (섬 그림 480×270 기준).
 * 배경 그림 속 나무 · 건물 · 연못과 그 뒤쪽(지나가면 가려야 할 자리)은 이미 막혀 있다 (tools/pixel-art/walkmap.py).
 * 밭 · 창고 · 게시판 · 장식처럼 게임이 얹는 것은 blockRect 로 더 막는다.
 */
export type WalkMap = { readonly ok: Uint8Array }
export type Pt = readonly [number, number]

const W = WALK_W
const H = WALK_H
const C = WALK_CELL
const decoded = new Map<string, Uint8Array>()

function decode(s: string) {
  const ok = new Uint8Array(W * H)
  let at = 0
  let v = 0
  for (const r of s.split(',')) {
    const n = parseInt(r, 36)
    if (v) ok.fill(1, at, at + n)
    at += n
    v ^= 1
  }
  return ok
}

/** 농장 섬 지도 (테마 · 집 단계). 모르는 테마는 기본 농장. */
export function farmWalk(theme: string | undefined, tier: number): WalkMap {
  const key = `${theme && FARM_WALK[`${theme}_0`] ? theme : 'west'}_${Math.max(0, Math.min(3, tier))}`
  let ok = decoded.get(key)
  if (!ok) {
    ok = decode(FARM_WALK[key])
    decoded.set(key, ok)
  }
  return { ok }
}

const at = (i: number, j: number) => j * W + i
const open = (m: WalkMap, i: number, j: number) => i >= 0 && j >= 0 && i < W && j < H && m.ok[at(i, j)] === 1
const cellOf = (x: number, y: number) => [Math.floor(x / C), Math.floor(y / C)] as const
const mid = (i: number, j: number): Pt => [i * C + C / 2, j * C + C / 2]

/** (x0, y0)~(x1, y1) 사각형(그림 px)에 걸친 칸을 막은 새 지도. */
export function blockRect(m: WalkMap, x0: number, y0: number, x1: number, y1: number): WalkMap {
  const ok = m.ok.slice()
  for (let j = Math.max(0, Math.floor(y0 / C)); j <= Math.min(H - 1, Math.floor(y1 / C)); j++) {
    for (let i = Math.max(0, Math.floor(x0 / C)); i <= Math.min(W - 1, Math.floor(x1 / C)); i++) ok[at(i, j)] = 0
  }
  return { ok }
}

/** (x, y) 에서 가장 가까운 설 수 있는 칸 가운데. 없으면 null. */
export function nearestOpen(m: WalkMap, x: number, y: number): Pt | null {
  const [ci, cj] = cellOf(x, y)
  for (let r = 0; r < Math.max(W, H); r++) {
    let best: Pt | null = null
    let bd = Infinity
    for (let j = cj - r; j <= cj + r; j++) {
      for (let i = ci - r; i <= ci + r; i++) {
        if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r || !open(m, i, j)) continue
        const p = mid(i, j)
        const d = Math.hypot(p[0] - x, p[1] - y)
        if (d < bd) [best, bd] = [p, d]
      }
    }
    if (best) return best
  }
  return null
}

/** 설 수 있는 칸 하나를 고른다. near 가 있으면 그 둘레 r 안에서 (없으면 아무 데나). */
export function randomSpot(m: WalkMap, near?: { x: number; y: number; r: number }, rnd = Math.random): Pt | null {
  const cells: number[] = []
  for (let k = 0; k < m.ok.length; k++) {
    if (!m.ok[k]) continue
    if (near) {
      const [x, y] = mid(k % W, Math.floor(k / W))
      if (Math.hypot(x - near.x, y - near.y) > near.r) continue
    }
    cells.push(k)
  }
  if (!cells.length) return near ? randomSpot(m, undefined, rnd) : null
  const k = cells[Math.floor(rnd() * cells.length)]
  return mid(k % W, Math.floor(k / W))
}

/** p 에서 걸어서 닿을 수 있는 칸만 남긴 지도 (울타리 · 나무로 갈라진 다른 마당은 뺀다). */
export function regionOf(m: WalkMap, p: Pt): WalkMap {
  const ok = new Uint8Array(W * H)
  const s = nearestOpen(m, p[0], p[1])
  if (!s) return { ok }
  const [si, sj] = cellOf(s[0], s[1])
  const stack = [at(si, sj)]
  ok[stack[0]] = 1
  while (stack.length) {
    const k = stack.pop()!
    const i = k % W
    const j = (k - i) / W
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const ni = i + di
      const nj = j + dj
      if (open(m, ni, nj) && !ok[at(ni, nj)]) {
        ok[at(ni, nj)] = 1
        stack.push(at(ni, nj))
      }
    }
  }
  return { ok }
}

/** 가장 넓은 마당 (서로 걸어서 닿는 칸 묶음 중 제일 큰 것). */
export function largestRegion(m: WalkMap): WalkMap {
  const seen = new Uint8Array(W * H)
  let best: WalkMap = { ok: new Uint8Array(W * H) }
  let bn = 0
  for (let k = 0; k < m.ok.length; k++) {
    if (!m.ok[k] || seen[k]) continue
    const r = regionOf(m, mid(k % W, Math.floor(k / W)))
    let n = 0
    for (let q = 0; q < r.ok.length; q++) if (r.ok[q]) {
      seen[q] = 1
      n++
    }
    if (n > bn) [best, bn] = [r, n]
  }
  return best
}

/** 두 칸 사이를 막힌 칸 없이 곧게 갈 수 있는지 (칸 단위 직선). */
function clear(m: WalkMap, a: Pt, b: Pt) {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (C / 2))
  for (let s = 0; s <= n; s++) {
    const t = n ? s / n : 0
    const [i, j] = cellOf(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
    if (!open(m, i, j)) return false
  }
  return true
}

/**
 * from → to 로 막힌 칸을 돌아가는 길 (A*, 8방향, 모서리 가로지르기 없음). 꺾이는 점만 남겨 곧게 편다.
 * 돌려주는 점들은 from 다음부터 to 까지. 갈 수 없으면 null.
 */
export function findPath(m: WalkMap, from: Pt, to: Pt): Pt[] | null {
  const a = nearestOpen(m, from[0], from[1])
  const b = nearestOpen(m, to[0], to[1])
  if (!a || !b) return null
  const [si, sj] = cellOf(a[0], a[1])
  const [ti, tj] = cellOf(b[0], b[1])
  const start = at(si, sj)
  const goal = at(ti, tj)
  const g = new Float32Array(W * H).fill(Infinity)
  const came = new Int32Array(W * H).fill(-1)
  const shut = new Uint8Array(W * H)
  const heap: [number, number][] = []
  const push = (f: number, k: number) => {
    heap.push([f, k])
    let c = heap.length - 1
    while (c > 0) {
      const p = (c - 1) >> 1
      if (heap[p][0] <= heap[c][0]) break
      ;[heap[p], heap[c]] = [heap[c], heap[p]]
      c = p
    }
  }
  const pop = () => {
    const top = heap[0]
    const last = heap.pop()!
    if (heap.length) {
      heap[0] = last
      let c = 0
      for (;;) {
        const l = c * 2 + 1
        const r = l + 1
        let s = c
        if (l < heap.length && heap[l][0] < heap[s][0]) s = l
        if (r < heap.length && heap[r][0] < heap[s][0]) s = r
        if (s === c) break
        ;[heap[s], heap[c]] = [heap[c], heap[s]]
        c = s
      }
    }
    return top
  }
  const h = (i: number, j: number) => {
    const dx = Math.abs(i - ti)
    const dy = Math.abs(j - tj)
    return dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy)
  }
  g[start] = 0
  push(h(si, sj), start)
  while (heap.length) {
    const [, k] = pop()
    if (k === goal) break
    if (shut[k]) continue
    shut[k] = 1
    const i = k % W
    const j = (k - i) / W
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue
        const ni = i + di
        const nj = j + dj
        if (!open(m, ni, nj)) continue
        if (di && dj && (!open(m, i + di, j) || !open(m, i, j + dj))) continue
        const nk = at(ni, nj)
        const ng = g[k] + (di && dj ? Math.SQRT2 : 1)
        if (ng < g[nk]) {
          g[nk] = ng
          came[nk] = k
          push(ng + h(ni, nj), nk)
        }
      }
    }
  }
  if (start !== goal && came[goal] < 0) return null
  const cells: Pt[] = []
  for (let k = goal; k !== start && k >= 0; k = came[k]) cells.push(mid(k % W, Math.floor(k / W)))
  cells.reverse()
  // 곧게 펴기: 지금 자리에서 막힘 없이 보이는 가장 먼 점으로 바로 간다.
  const out: Pt[] = []
  let cur: Pt = a
  let k = 0
  while (k < cells.length) {
    let far = k
    for (let n = cells.length - 1; n > k; n--) {
      if (clear(m, cur, cells[n])) {
        far = n
        break
      }
    }
    out.push(cells[far])
    cur = cells[far]
    k = far + 1
  }
  return out
}

/**
 * 장식처럼 자리를 차지하는 것들의 발 자리 고르기. targets 순서대로, 가장 가까운 곳 중
 * 발판(w × h, 발 가운데 기준) 전체가 설 수 있는 땅이고 이미 고른 자리와 gap 이상 떨어진 곳. minY 보다 위(집 앞 길)는 쓰지 않고, 목표와 같은 쪽(섬 왼쪽 · 오른쪽)에서만 고른다.
 */
export function placeSpots(m: WalkMap, targets: readonly Pt[], w: number, h: number, gap: number, minY = 0): (Pt | null)[] {
  const chosen: Pt[] = []
  const fits = (x: number, y: number) => {
    for (let yy = y - h; yy <= y; yy += C / 2) for (let xx = x - w / 2; xx <= x + w / 2; xx += C / 2) {
      const [i, j] = cellOf(xx, yy)
      if (!open(m, i, j)) return false
    }
    return chosen.every(([cx, cy]) => Math.abs(cx - x) >= gap || Math.abs(cy - y) >= gap * 0.8)
  }
  return targets.map(([tx, ty]) => {
    let best: Pt | null = null
    let bd = Infinity
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      if (!m.ok[at(i, j)]) continue
      const p = mid(i, j)
      if (p[1] < minY || (p[0] < 240) !== (tx < 240)) continue
      const d = Math.hypot(p[0] - tx, (p[1] - ty) * 1.4)
      if (d < bd && fits(p[0], p[1])) [best, bd] = [p, d]
    }
    if (best) chosen.push(best)
    return best
  })
}
