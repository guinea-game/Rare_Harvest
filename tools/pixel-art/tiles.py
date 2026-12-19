"""밭 타일(44x26px) · 걷는 농부(16x22px, 6프레임 가로띠) · 비 · 빛살 · 앱 아이콘.  pixelize.py 다음에 실행한다.
  python tiles.py <out dir> <work dir>"""
import math, random, sys
from pathlib import Path
import numpy as np
from PIL import Image

W, H, SCALE = 44, 26, 8
out, work = Path(sys.argv[1]), Path(sys.argv[2])
hexc = lambda s: (*(int(s[i:i + 2], 16) for i in (1, 3, 5)), 255)


def save(g, name):
    im = Image.fromarray(g, 'RGBA')
    im.resize((im.width * SCALE, im.height * SCALE), Image.NEAREST).save(out / f'{name}.png', optimize=True)
    return im


def slab(border, rim, body, lip, lip2):
    """모서리를 깎은 판: 테두리 1px · 윗면 · 아래 두께 2px."""
    g = np.zeros((H, W, 4), np.uint8)
    g[:, :] = hexc(border)
    g[1:H - 4, 1:W - 1] = hexc(body)
    g[1, 1:W - 1] = hexc(rim)
    g[H - 4:H - 2, 1:W - 1] = hexc(lip)
    g[H - 2, 1:W - 1] = hexc(lip2)
    for x in (0, W - 1):
        for y in (0, H - 1):
            g[y, x] = 0
    for x in (1, W - 2):
        g[1, x] = hexc(border)
        g[H - 2, x] = hexc(border)
    return g


def soil(border, rim, body, lo, hi, speck, lip, lip2, seed):
    """이랑 세 줄: 밝은 등 · 몸 · 어두운 골. 골은 2px 이상 덩어리로 끊어 자로 그은 줄을 피한다."""
    r = random.Random(seed)
    g = slab(border, rim, body, lip, lip2)
    for y0 in (3, 9, 15):
        x = 2
        while x < W - 3:
            n = min(r.randint(5, 11), W - 3 - x)
            dy = r.choice((0, 0, 1))
            g[y0 + dy, x:x + n] = hexc(hi)
            g[y0 + 4, x:x + n] = hexc(lo)
            g[y0 + 5 if y0 < 15 else y0 + 4, x + 1:x + max(2, n - 1)] = hexc(lo)
            x += n + r.randint(0, 1)
        for _ in range(4):
            x, y = r.randint(3, W - 6), y0 + r.randint(1, 3)
            g[y, x:x + 2] = hexc(speck)
    return g


def grass(border, rim, body, lo, hi, lip, lip2, seed, flowers):
    r = random.Random(seed)
    g = slab(border, rim, body, lip, lip2)
    for x in range(1, W - 1):  # 아래로 늘어진 풀 끝
        if (x * 7 + seed) % 5 < 2:
            g[H - 4, x] = hexc(body)
    for _ in range(9):
        x, y = r.randint(3, W - 7), r.randint(5, H - 7)
        g[y, x] = g[y, x + 2] = g[y + 1, x + 1] = hexc(lo)
        g[y - 1, x] = hexc(hi)
    for _ in range(flowers):
        x, y = r.randint(5, W - 8), r.randint(6, H - 9)
        c = hexc(r.choice(('#ffffff', '#ffd9ea', '#fff3a8')))
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            g[y + dy, x + dx] = c
        g[y, x] = hexc('#ffb52e')
    return g


DRY = ('#7a4632', '#f3c48e', '#d99a63', '#b5744a', '#ecb47a', '#c08050', '#a2603e', '#7d4630')
WET = ('#4a2c34', '#a8745e', '#85523f', '#633a34', '#9a6450', '#b98a80', '#5c3430', '#432628')
DEAD = ('#6a6058', '#d8ccb6', '#b9ab94', '#978a78', '#cabda6', '#8a7e6e', '#8a7e6e', '#6c6258')
GRASS = ('#5f9a38', '#d2ee7e', '#a6d656', '#7dba42', '#c6e870', '#74a83c', '#578a34')
LOCK = ('#53753c', '#9ab862', '#7f9f52', '#668846', '#8fae5c', '#5c7c40', '#466234')
NEXT = ('#c48a1e', '#fff2a0', '#b8dc62', '#8cc04a', '#d8f084', '#8aa83c', '#9a7a24')

sheets = []
for i in (0, 1):
    sheets += [save(soil(*DRY, 3 + i), f'tile_dry_{i}'), save(soil(*WET, 3 + i), f'tile_wet_{i}')]
    g = soil(*DEAD, 3 + i)
    crack = [(10, 5), (11, 6), (11, 7), (12, 8), (13, 8), (14, 9), (14, 10), (15, 11), (16, 11), (31, 4), (30, 5), (30, 6), (29, 7), (30, 8), (31, 9), (32, 9), (24, 14), (25, 15), (26, 15), (27, 16), (28, 16), (29, 17), (8, 16), (9, 17), (10, 17), (11, 18)]
    for x, y in crack:
        g[y, x if i == 0 else W - 1 - x] = hexc('#5e544c')
    sheets += [save(g, f'tile_dead_{i}'), save(grass(*GRASS, 11 + i, 2 if i else 0), f'tile_grass_{i}')]
    sheets += [save(grass(*LOCK, 21 + i, 0), f'tile_lock_{i}'), save(grass(*NEXT, 31 + i, 0), f'tile_next_{i}')]

# 잔디 칸은 가을 · 겨울 배경에 맞춘 것이 따로 있다.
SEASONS = {
    'autumn': (('#a07a30', '#f6e690', '#dfc25a', '#b8923c', '#efd876', '#b08a38', '#8e6a2c'), ('#7c6434', '#c4a860', '#a68c4c', '#86703c', '#b89c58', '#7c6434', '#64502c'), ('#c8641e', '#fff6b8', '#ecd06a', '#c49c40', '#f8e48c', '#c08c34', '#9a6c24')),
    'winter': (('#94aad0', '#ffffff', '#e9f3fc', '#b4c8e4', '#ffffff', '#b4c8e4', '#8ca2c8'), ('#6c80a8', '#c4d2e6', '#a6b8d4', '#8498bc', '#bccae0', '#8094b8', '#667aa2'), ('#c48a1e', '#fffbe0', '#f4f6f4', '#c4d2e2', '#ffffff', '#c4d0dc', '#9a9080')),
}
for name, pals in SEASONS.items():
    for kind, pal, seed in zip(('grass', 'lock', 'next'), pals, (11, 21, 31)):
        for i in (0, 1):
            save(grass(*pal, seed + i, 0), f'tile_{kind}_{name}_{i}')

# ---------- 농부 ----------
PAL = {'k': '#4a2a2c', 'y': '#ffd35e', 'Y': '#e0a038', 'r': '#e2503e', 'h': '#a0623a', 's': '#ffd2a6', 'S': '#eaa87e', 'e': '#3a1e26', 'p': '#f78fa4',
       'w': '#fff4e0', 'b': '#5a9ede', 'B': '#3a74b4', 'g': '#ffd35e', 'o': '#b06a40'}
TOP = '''
.....kkkkk......
....kyyyyyk.....
....kyyyyyk.....
....krrrrrk.....
.kkkkrrrrrkkkk..
kyyyyyyyyyyyyyk.
.kYYYYYYYYYYYk..
..khhhhhhhhhk...
..khhsshsshsk...
..khsssesssek...
..khsssesssek...
..kSspssssspk...
...kSsssssskk...'''.split()
BODY = {
    'a': '...kwbwwwbwk....\n..kwkbbbbbkwk...\n..kskbbgbbksk...\n...kkbbbbbkk....'.split(),
    'b': '...kwbwwwbwk....\n...kkbbbbbkwk...\n...skbbgbbkksk..\n...kkbbbbbkkk...'.split(),
    'c': '...kwbwwwbwk....\n..kwkbbbbbkk....\n.kskkbbgbbks....\n..kkkbbbbbkk....'.split(),
    'd': '...kwbwwwbwkk...\n....kbbbbwwwsk..\n....kbbgbbkksk..\n....kbbbbbk.k...'.split(),
}
LEGS = {
    'stand': '....kBBBBBk.....\n....kBBkBBk.....\n....kookook.....\n....kkkkkkk.....'.split(),
    'left': '....kBBBBBk.....\n....kkokBBk.....\n....kookook.....\n.....kkkkkk.....'.split(),
    'right': '....kBBBBBk.....\n....kBBkokk.....\n....kookookk....\n....kkkk.kkk....'.split(),
}
EMPTY = '.' * 16


def frame(body, legs, dip=0, lean=0):
    top = [('.' * lean + r)[:16] for r in TOP] if lean else TOP
    rows = [EMPTY] * (1 + dip) + top + BODY[body] + LEGS[legs][dip:]
    g = np.zeros((22, 16, 4), np.uint8)
    for y, row in enumerate(rows[:22]):
        for x, ch in enumerate(row):
            if ch in PAL:
                g[y, x] = hexc(PAL[ch])
    return g


# 0~3 걷기, 4~5 허리 숙여 일하기
walk = [frame('a', 'stand'), frame('b', 'left')[1:], frame('a', 'stand'), frame('c', 'right')[1:], frame('d', 'stand', 1, 1), frame('d', 'stand', 3, 2)]
walk = [f if len(f) == 22 else np.vstack([f, np.zeros((1, 16, 4), np.uint8)]) for f in walk]
strip = save(np.hstack(walk), 'farmer_walk')

# ---------- 비: 세로로 이어지는 480x270 한 장 ----------
r = random.Random(5)
g = np.zeros((270, 480, 4), np.uint8)
for i in range(210):
    x, y, near = r.randint(0, 479), r.randint(0, 269), i % 3 == 0
    for j in range(7 if near else 4):
        g[(y + j) % 270, (x - j // 2) % 480] = hexc('#f2faff' if near and j > 4 else '#b8dcf6' if near else '#8fbce0')
Image.fromarray(g, 'RGBA').resize((1920, 1080), Image.NEAREST).quantize(8, method=Image.Quantize.FASTOCTREE).save(out / 'rain.png', optimize=True)

# ---------- 발견 창 빛살: 60px, 반 칸 돌아간 2프레임. 흰색이라 앱에서 tintColor 로 물들인다 ----------
g = np.zeros((60, 120, 4), np.uint8)
for f in (0, 1):
    for y in range(60):
        for x in range(60):
            dx, dy = x - 29.5, y - 29.5
            d, a = math.hypot(dx, dy), (math.atan2(dy, dx) / math.tau * 12 + f * 0.5) % 1
            if d < 20 or (d < 29.5 and a < 0.5):
                g[y, x + f * 60] = (255, 255, 255, 255 if d < 24 or (x + y) % 2 else 0)
save(g, 'rays')

# ---------- 앱 아이콘 ----------
root = out.parent
tiny = lambda n: Image.open(out / f'{n}.png').convert('RGBA').resize((24, 24), Image.NEAREST)
hero = Image.new('RGBA', (32, 32))
hero.alpha_composite(tiny('farmer'), (4, 4))
icon = Image.new('RGBA', (32, 32), hexc('#7cc4f6'))
for y, c in ((8, '#a0d8fa'), (16, '#c4ebfc'), (24, '#8cc94a'), (25, '#a6d656'), (30, '#7dba42')):
    icon.paste(hexc(c), (0, y, 32, 32))
icon.alpha_composite(hero)
icon.resize((1024, 1024), Image.NEAREST).convert('RGB').save(root / 'icon.png', optimize=True)
hero.resize((512, 512), Image.NEAREST).save(root / 'splash-icon.png', optimize=True)
fg = Image.new('RGBA', (1024, 1024))
fg.alpha_composite(hero.resize((640, 640), Image.NEAREST), (192, 192))
fg.save(root / 'android-icon-foreground.png', optimize=True)
tiny('farmer').resize((48, 48), Image.NEAREST).save(root / 'favicon.png')

sheet = Image.new('RGBA', (6 * 46 * 4, 250 + 22 * 6), (140, 196, 84, 255))
for i, im in enumerate(sheets):
    sheet.alpha_composite(im.resize((W * 4, H * 4), Image.NEAREST), ((i % 6) * 46 * 4 + 4, (i // 6) * 116 + 6))
sheet.alpha_composite(strip.resize((96 * 6, 22 * 6), Image.NEAREST), (10, 242))
sheet.save(work / 'tiles.png')
