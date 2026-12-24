"""돌발 사건 그림: 까마귀 · 황금 나비 · 별이 떨어진 칸 · 상인 수레 · 눈사람.  python events.py <out dir> <work dir>"""
import math, sys
from pathlib import Path
import numpy as np
from PIL import Image
from seasons import hexc
import isle_shade as shade

out, work = Path(sys.argv[1]), Path(sys.argv[2])
blank = lambda w, h: np.zeros((h, w, 4), np.uint8)


def save(g, name, k=8):
    im = Image.fromarray(g, 'RGBA')
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(out / f'{name}.png', optimize=True)


def stamp(g, rows, pal, x=0, y=0, flip=False):
    for j, row in enumerate(rows):
        for i, ch in enumerate(row[::-1] if flip else row):
            if ch in pal and 0 <= y + j < g.shape[0] and 0 <= x + i < g.shape[1]:
                g[y + j, x + i] = hexc(pal[ch])


# ---------- 까마귀 ----------
C = {'k': '#1c1830', 'b': '#3a3658', 'B': '#5c5a86', 'o': '#ffb02e', 'O': '#c8741c', 'w': '#ffffff', 'l': '#8a5a2c'}
PERCH = [
    '......kkkk.....',
    '.....kbBBbk....',
    '.....kbbwkbkk..',
    '.....kbbbbkooo.',
    '....kbbbbbkOO..',
    '...kbBBbbbk....',
    '..kbBBBbbbk....',
    '.kbbBBbbbbk....',
    'kbbkbbbbbk.....',
    'kkkkkbbbkk.....',
    '.....klkl......',
    '.....ll.ll.....',
]
CAW = [
    '......kkkk.....',
    '.....kbBBbk.oo.',
    '.....kbbwkkoo..',
    '.....kbbbbkO...',
    '....kbbbbbkOOO.',
] + PERCH[5:]
HOP = [PERCH, PERCH, PERCH, CAW]
frames = []
for i, rows in enumerate(HOP):
    g = blank(16, 14)
    stamp(g, rows, C, 0, 2 if i != 1 else 1)
    frames.append(g)
save(np.hstack(frames), 'crow')
WING_UP = ['.kk........kk..', 'kbBk......kBbk.', 'kbBBk.kk.kBBbk.', '.kbBBkbbkBBbk..', '..kbbbBBbbbkk..', '...kbbbbbwkooo.', '....kkbbbbkOO..', '......kkkk.....']
WING_DOWN = ['...............', '......kk.......', '...kkkbbkkk....', '..kbbbBBbbbkk..', '.kbBBbbbbwkooo.', 'kbBBkkbbbbkOO..', 'kbBk..kkkkBbk..', '.kk.......kk...']
frames = []
for f in range(12):  # 놀라 날아가는 모습: 오른쪽 위로 빨라지며
    g = blank(80, 72)
    u = f / 12
    stamp(g, WING_UP if f % 2 == 0 else WING_DOWN, C, round(30 + 46 * u ** 1.5), round(46 - 58 * u ** 1.2))
    if f < 7:
        for k, (dx, dy) in enumerate(((-6, 2), (2, 5), (9, 0))):  # 떨어지는 깃털
            x, y = 36 + dx + round(math.sin(f + k * 2) * 2), 50 + dy + f * 2
            if y < 71:
                g[y, x] = hexc(C['b'])
                g[y + 1, x + (1 if f % 2 else -1)] = hexc(C['k'])
    frames.append(g)
save(np.hstack(frames), 'fx_crow_fly', 4)

# ---------- 황금 나비 ----------
G = {'k': '#8a4a10', 'a': '#ffc21e', 'b': '#fff2a0', 'w': '#ffffff'}
FLY = [
    ['kkk.........kkk', 'kaak.......kaak', 'kabbk.k.k.kbbak', 'kaabbk.k.kbbaak', '.kaabbkkkbbaak.', '..kkaabkbaakk..', '.kabbakkkabbak.', '.kaabk.k.kbaak.', '..kkk.....kkk..'],
    ['...............', '..kkk.....kkk..', '..kaak...kaak..', '..kabbk.kbbak..', '...kabbkbbak...', '...kkabkbakk...', '...kabkkkbak...', '...kkk.k.kkk...', '...............'],
    ['...............', '.....k...k.....', '.....kk.kk.....', '.....kakak.....', '.....kbkbk.....', '.....kakak.....', '.....kbkbk.....', '......k.k......', '...............'],
]
frames = []
for f, rows in enumerate((FLY[0], FLY[1], FLY[2], FLY[1])):
    g = blank(25, 21)
    for x, y in ((3, 4), (21, 6), (4, 17), (20, 16), (12, 1), (13, 19)):  # 둘레의 반짝이
        if (x + y + f) % 2 == 0:
            g[y, x] = hexc('#fff2a0')
            if (x + f) % 3 == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    g[y + dy, x + dx] = hexc('#ffd84a')
    stamp(g, rows, G, 5, 6)
    frames.append(g)
save(np.hstack(frames), 'gold_butterfly')

# ---------- 별이 떨어진 칸 (36x22, 4프레임) ----------
frames = []
for f in range(4):
    g = blank(36, 22)
    for x in range(1, 35):
        for y in (1, 18):
            g[y, x] = hexc('#fff6b0' if (x + f * 3) % 12 < 5 else '#ffcb3a')
    for y in range(2, 18):
        for x in (1, 34):
            g[y, x] = hexc('#fff6b0' if (y + f * 3) % 12 < 5 else '#ffcb3a')
    for k, (x, y) in enumerate(((6, 5), (29, 4), (7, 14), (29, 14), (18, 4), (17, 15))):
        arm = (2, 1, 0, 1)[(f + k) % 4]
        for j in range(arm + 1):
            for dx, dy in ((j, 0), (-j, 0), (0, j), (0, -j)):
                g[y + dy, x + dx] = hexc('#ffffff' if j == 0 else '#ffe36e')
    frames.append(g)
save(np.hstack(frames), 'star_tile')
# 소원 분수 칸: 별 칸과 모양은 같고 색만 다르다 (고급 한 번 더: 초록, 축복 희귀~신화: 보라 · 분홍).
WISH_TILES = {
    'wish_tile_rare': {'#fff6b0': '#d8ffb8', '#ffcb3a': '#4fb860', '#ffe36e': '#94e07a'},
    'wish_tile_bless': {'#fff6b0': '#ffd0ec', '#ffcb3a': '#9a6cf0', '#ffe36e': '#e08ae8'},
}
for name, swap in WISH_TILES.items():
    w = np.hstack(frames).copy()
    for old, new in swap.items():
        w[np.all(w == hexc(old), axis=-1)] = hexc(new)
    save(w, name)

# ---------- 떠돌이 상인 (58x46, 밑동이 (29, 44)) ----------
K = {'k': '#4a2a2c', 'p': '#7a4ab8', 'P': '#5a3490', 'l': '#a878e0', 's': '#f2bd94', 'S': '#d8946c', 'e': '#3a1e26', 'm': '#6a4030', 'c': '#3f9a8a', 'C': '#2c7468', 'y': '#ffd35e', 'b': '#6a4030'}
MAN = [
    '....kkkk....', '...klppPk...', '..klpyppPk..', '..kppppPPk..', '..kkkkkkkk..', '..ksssssSk..', '..ksesesSk..', '..kssssSSk..', '..kmmmmmmk..', '...kmmmmk...',
    '..kcycccCk..', '.kccycccCCk.', 'kskcycccCksk', '.k.kcccCk.k.', '...kyyyyk...', '...kcccCk...', '...kccCCk...', '...kbk.kbk..', '...kkk.kkk..',
]


def box(g, x0, y0, x1, y1, fill, edge='#4a2a2c'):
    g[y0:y1, x0:x1] = hexc(edge)
    g[y0 + 1:y1 - 1, x0 + 1:x1 - 1] = hexc(fill)


def wheel(g, cx, cy, r):
    for y in range(cy - r, cy + r + 1):
        for x in range(cx - r, cx + r + 1):
            d = math.hypot(x - cx, y - cy)
            if d <= r + 0.3:
                spoke = abs(x - cx) < 1 or abs(y - cy) < 1
                g[y, x] = hexc('#4a2a2c' if d > r - 0.8 else '#c98a4c' if d > r - 2 else '#8a5a34' if spoke else '#4a2a2c' if d < 1.2 else '#e8c08a')


frames = []
for f in (0, 1):
    g = blank(58, 46)
    box(g, 5, 24, 41, 37, '#b8743c')
    g[25, 6:40] = hexc('#e0a060')
    for x in range(12, 40, 7):
        g[26:36, x] = hexc('#8a5230')
    for x in (6, 38):
        g[12:25, x:x + 2] = hexc('#8a5230')
    goods = ['#ff9b4a', '#e8404c', '#ffd35e', '#8cc95e', '#a878e0']
    for i in range(8):  # 쌓인 물건
        x = 9 + i * 4
        g[20:24, x:x + 4] = hexc('#4a2a2c')
        g[21:24, x:x + 3] = hexc(goods[i % 5])
        g[21, x] = hexc('#fff6da')
    for x in range(2, 44):  # 줄무늬 차양
        stripe = '#e8505a' if (x // 6) % 2 == 0 else '#fff6e6'
        low = 13 + (1 if x % 6 in (2, 3) else 0)
        g[5:low, x] = hexc(stripe)
        g[4, x] = g[low, x] = hexc('#4a2a2c')
        g[low - 1, x] = hexc('#b83440' if stripe == '#e8505a' else '#dccdb8')
    g[5:13, 1] = g[5:13, 44] = hexc('#4a2a2c')
    wheel(g, 13, 38, 6)
    wheel(g, 33, 38, 6)
    stamp(g, MAN, K, 44, 25 - f)
    if f:
        g[43, 47:50] = g[43, 51:54] = hexc('#4a2a2c')
    frames.append(g)
save(np.hstack(frames), 'merchant')

# ---------- 눈사람 (28x34) ----------
g = blank(28, 34)


def _put(x, y, c):
    if 0 <= x < 28 and 0 <= y < 34:
        g[y, x] = hexc(c)


# 섬 배경 화풍 (isle_shade.py): 눈 색 하양 → 연하늘 → 푸른 회색, 테두리도 푸른 회색.
for cx, cy, r in ((14, 24, 9), (14, 11, 6.6)):
    shade.ball(_put, cx, cy, r, rim=shade.SNOW_EDGE)
for x, y in ((11, 10), (16, 10), (14, 22), (14, 26)):
    g[y, x] = g[y - (y < 12), x] = hexc('#2c2440')
g[12, 14:18] = hexc('#ff8a2a')
g[13, 14:16] = hexc('#d8641c')
g[15:18, 9:19] = hexc('#e03c3c')
g[17, 9:19] = hexc('#a82c34')
g[17:22, 17:20] = hexc('#e03c3c')
g[21, 17:20] = hexc('#a82c34')
for x0, x1, y0, y1, c in ((9, 19, 0, 5, '#3a3658'), (6, 22, 5, 7, '#2c2848')):
    g[y0:y1, x0:x1] = hexc(c)
g[4, 9:19] = hexc('#ffcb3a')
for i in range(6):  # 나뭇가지 팔
    g[21 - i // 2, 5 - i if i < 5 else 0] = hexc('#7a4a2e')
    g[21 - i // 2, 22 + min(i, 5)] = hexc('#7a4a2e')
save(g, 'snowman')

sheet = Image.new('RGBA', (1300, 760), hexc('#a6d656'))
for n, x, y, k in (('crow', 10, 10, 1), ('fx_crow_fly', 10, 140, 0.33), ('gold_butterfly', 540, 10, 0.8), ('star_tile', 10, 260, 0.6), ('merchant', 10, 400, 0.9), ('snowman', 900, 400, 1)):
    im = Image.open(out / f'{n}.png').convert('RGBA')
    sheet.alpha_composite(im.resize((int(im.width * k), int(im.height * k)), Image.NEAREST), (x, y))
sheet.convert('RGB').save(work / 'events.png')
