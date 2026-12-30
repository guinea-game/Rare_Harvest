"""농장 섬 폭포를 낚시터 연못처럼: 옥빛 물웅덩이 + 돌 · 부들 + 옥빛 물줄기.  python farm_falls.py <assets/pixel dir> [preview.png]

이미 구운 farm_front*.webp / farm_night*.webp (계절 · 집 단계 · 테마 160장) 위에 같은 자리를 다시 칠한다.
칠할 자리(웅덩이 · 물줄기)는 원본 그림 farm-scene/farm.png 와 main.js 'fall' 레이어의 모양에서 잡아서, 몇 번 다시 돌려도 결과가 같다.
움직이는 물결 waterfall.png (Ambience.tsx) 도 새 물줄기에 맞춰 다시 만든다.
"""
import math, sys
from pathlib import Path
import numpy as np
from PIL import Image

K = 4
here = Path(__file__).parent
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)])

# 낚시터 연못(fishery_pond.py)과 같은 옥빛 물 · 모래 · 돌
DEEP, MID, BODY, LIGHT, PALE, SHINE, FOAM = (hexc(c) for c in ('#2280cc', '#2a9cdc', '#32b2d6', '#40c0d4', '#4ac8d2', '#86e0dc', '#c4f7ec'))
WHITE, SAND, SAND_D = hexc('#ffffff'), hexc('#edd994'), hexc('#d6bf78')
STONE = [hexc(c) for c in ('#6e6268', '#8f8486', '#b0a6a4', '#cfc8c2', '#ece8e0')]
STALK, HEAD = [hexc(c) for c in ('#367a53', '#48945f')], [hexc(c) for c in ('#5a3420', '#8a5430', '#b07a48')]


def h2(a, b, s=0):
    v = math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453
    return v - math.floor(v)


# ---------- 칠할 자리 ----------
src = np.array(Image.open(here / 'farm-scene/farm.png').convert('RGB')).astype(int)
Hh, Ww = src.shape[:2]
r, g, b = src[..., 0], src[..., 1], src[..., 2]
watery = ((b > 190) & (b - r > 30)) | (src.min(-1) > 205)
yy, xx = np.mgrid[0:Hh, 0:Ww]
pool = watery & (yy >= 178) & (yy <= 200) & (xx >= 68) & (xx <= 98)
e = np.round(np.sin(yy * 0.35)).astype(int)
sheet = (yy >= 197) & (yy < 251) & (xx >= 73 + e) & (xx <= 91 + e) & (yy >= 197 + ((xx - 72) >> 2)) & watery
sheet &= ~pool | (yy >= 197 + ((xx - 72) >> 2))
pool &= ~sheet


def ring(m):
    """m 의 바깥 테두리 한 줄."""
    inner = m.copy()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        inner &= np.roll(np.roll(m, dy, 0), dx, 1)
    return m & ~inner


def dist(m, n=6):
    """m 안쪽 칸마다 테두리에서 몇 칸 들어왔는지 (0 = 테두리)."""
    d = np.full(m.shape, n, int)
    cur = m.copy()
    for k in range(n):
        edge = ring(cur)
        d[edge] = k
        cur &= ~edge
    d[~m] = -1
    return d


def paint(g):
    """g: (H, W, 3) 한 장 (낮 그림). 새 폭포를 칠한 g 와 바뀐 칸 표시를 돌려준다."""
    g = g.copy()
    done = np.zeros((Hh, Ww), bool)

    def put(x, y, c):
        if 0 <= y < Hh and 0 <= x < Ww:
            g[y, x] = c
            done[y, x] = True

    # --- 웅덩이: 둥근 옥빛 물 + 둘레 모래 (울퉁불퉁한 옛 자리는 모래가 메운다) ---
    ell = ((xx - 84) / 9.6) ** 2 + ((yy - 188.5) / 7.2) ** 2 <= 1
    chan = pool & (yy >= 194) & (xx >= 73) & (xx <= 92)  # 물줄기로 이어지는 앞쪽 물길
    water = (ell | chan) & (pool | sheet)
    shore = pool & ~water
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        shore |= np.roll(np.roll(water, dy, 0), dx, 1) & ~water & ~sheet & (yy < 197)
    for y, x in zip(*np.nonzero(shore)):
        put(x, y, SAND_D if y >= 192 or h2(x, y, 9) > 0.8 else SAND)
    d = dist(water)
    for y, x in zip(*np.nonzero(water & ~sheet)):
        k = d[y, x]
        lip = y >= 197 + ((x - 72) >> 2) - 2
        if lip:
            c = WHITE if y == 197 + ((x - 72) >> 2) - 2 and h2(x, 3) > 0.35 else FOAM
        elif k == 0:
            c = FOAM if h2(x // 2, y, 5) > 0.25 else PALE  # 물가를 따라 흰 거품
        elif k == 1:
            c = PALE
        else:
            depth = (k - 2) / 2.5 + (189 - y) / 12
            c = MID if depth > 1.7 else BODY if depth > 0.6 else LIGHT
        put(x, y, c)
    for x, y, w in ((80, 184, 3), (86, 187, 2), (78, 190, 2), (89, 191, 3)):
        for i in range(w):
            if water[y, x + i] and d[y, x + i] >= 2:
                put(x + i, y, SHINE)

    # --- 물줄기: 왼쪽 밝고 오른쪽 어둡게, 세로 물결 줄 ---
    for y, x in zip(*np.nonzero(sheet)):
        l = 73 + e[y, x]
        rr = 91 + e[y, x]
        top = 197 + ((x - 72) >> 2)
        t = (x - l) / max(1, rr - l)
        col = (x - 72) >> 1
        n = h2(col, (y + col * 7) >> 3, 4)
        if y < top:
            c = FOAM
        elif y == top:
            c = WHITE if h2(x, 7) > 0.3 else FOAM  # 턱에서 넘어가는 하얀 물
        elif y == top + 1:
            c = SHINE
        elif x == l:
            c = SHINE
        elif x >= rr:
            c = MID
        elif y > 247:
            c = FOAM if h2(x, y, 6) > 0.3 else SHINE  # 아래 물보라
        elif y > 244:
            c = SHINE if h2(x, y, 6) > 0.4 else PALE
        else:
            base = (PALE, LIGHT, BODY, MID)[min(3, int(t * 3.8))]
            c = SHINE if n > 0.82 else PALE if n > 0.58 and t < 0.75 else base
        put(x, y, c)

    # --- 돌 · 부들 (웅덩이 가장자리, 풀 위) ---
    def stone(x0, y0, w, h):
        for j in range(h):
            for i in range(w):
                fx, fy = (i + 0.5) / w * 2 - 1, (j + 0.5) / h * 2 - 1
                if fx * fx + fy * fy * 1.15 > 1:
                    continue
                edge = fx * fx + fy * fy * 1.15 > 0.62
                lit = -fx * 0.55 - fy * 0.85  # 왼쪽 위가 밝다
                c = STONE[0] if edge and fy > 0 else STONE[4] if lit > 0.55 else STONE[3] if lit > 0.05 else STONE[2] if lit > -0.45 else STONE[1]
                if edge and fy <= 0 and lit < 0.3:
                    c = STONE[1]
                put(x0 + i, y0 + j, c)

    stone(66, 189, 8, 6)
    stone(71, 193, 5, 4)
    stone(92, 183, 7, 5)
    stone(97, 186, 4, 3)
    for x, y, hgt, lean in ((95, 178, 7, 1), (97, 177, 8, 0), (99, 179, 6, 1)):
        for j in range(hgt):
            put(x, y + j, STALK[0] if j > hgt - 3 else STALK[1])
        put(x, y - 1, HEAD[1]); put(x, y - 2, HEAD[2]); put(x, y - 3, HEAD[1])
        if lean:
            put(x + 1, y + hgt - 3, STALK[1]); put(x + 2, y + hgt - 5, STALK[1])
    return g, done


def night(px):
    """seasons.Land.night 와 같은 식 (땅 칸)."""
    px = np.asarray(px, dtype=np.float64)
    lum = (px[..., 0] * 0.3 + px[..., 1] * 0.59 + px[..., 2] * 0.11) / 255
    return np.clip(np.stack([lum * 62 + px[..., 0] * 0.07, lum * 84 + px[..., 1] * 0.08, lum * 118 + px[..., 2] * 0.13 + 18], -1), 0, 255)


def small(im):
    return np.array(im)[K // 2::K, K // 2::K]


def blow(a):
    return a.repeat(K, 0).repeat(K, 1)


def run(assets, preview=None):
    assets = Path(assets)
    fronts = sorted(assets.glob('farm_front*.webp'))
    did, skipped = 0, []
    for fp in fronts:
        im = Image.open(fp).convert('RGBA')
        a = np.array(im)
        s = small(im)
        rgb = s[..., :3].astype(int)
        # 이 그림에도 폭포가 같은 자리에 있는지 (불투명)
        if s[..., 3][sheet].mean() < 250:
            skipped.append(fp.name)
            continue
        new, done = paint(rgb)
        big = blow(done)
        a[..., :3][big] = blow(new.astype(np.uint8))[big]
        Image.fromarray(a).save(fp, lossless=True, method=6)
        np_ = assets / fp.name.replace('farm_front', 'farm_night')
        if np_.exists():
            n = np.array(Image.open(np_).convert('RGBA'))
            n[..., :3][big] = blow(night(new).astype(np.uint8))[big]
            Image.fromarray(n).save(np_, lossless=True, method=6)
        did += 1
        if preview and fp.name == 'farm_front.webp':
            p = Image.fromarray(a).crop((56 * K, 168 * K, 112 * K, 264 * K))
            p.save(preview)
    # --- 움직이는 물결: 새 물줄기 위로 옥빛 · 흰 줄이 흘러내린다 ---
    frames = []
    for f in range(8):
        fr = np.zeros((60, 20, 4), np.uint8)
        for c in range(9):
            off, ln = int(h2(c, 1) * 20), 4 + int(h2(c, 2) * 6)
            for y in range(60):
                X, Y = 73 + c * 2, 197 + y
                if Y >= Hh or not sheet[Y, X] or Y < 199 + ((X - 72) >> 2):
                    continue
                if (y - off - f * 2.5 + 40) % 20 < ln:
                    col = WHITE if c % 2 else FOAM
                    fr[y, c * 2:c * 2 + (2 if c % 3 else 1)] = (*col, 255)
        frames.append(fr)
    strip = Image.fromarray(np.hstack(frames))
    strip.resize((strip.width * K, strip.height * K), Image.NEAREST).save(assets / 'waterfall.png', optimize=True)
    print(f'falls: {did} farms', f'skipped {skipped}' if skipped else '')


if __name__ == '__main__':
    run(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
