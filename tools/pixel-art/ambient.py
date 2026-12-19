"""계속 움직이는 배경 요소와 밤 풍경.  python ambient.py <out dir> <work dir>   (farm.webp 가 먼저 있어야 한다)"""
import math, random, sys
from pathlib import Path
import numpy as np
from PIL import Image
from seasons import BAYER, H, Land, W, hexc

out, work = Path(sys.argv[1]), Path(sys.argv[2])
blank = lambda w, h: np.zeros((h, w, 4), np.uint8)


def save(g, name, k=4):
    im = Image.fromarray(g, 'RGBA')
    im = im.resize((im.width * k, im.height * k), Image.NEAREST)
    (im.save(out / f'{name}.webp', lossless=True, method=6) if name.startswith('farm') else im.save(out / f'{name}.png', optimize=True))


def strip(frames, name, k=4):
    save(np.hstack(frames), name, k)


def stamp(g, rows, pal, x, y, flip=False):
    for j, row in enumerate(rows):
        for i, ch in enumerate(row[::-1] if flip else row):
            if ch in pal and 0 <= y + j < g.shape[0] and 0 <= x + i < g.shape[1]:
                g[y + j, x + i] = hexc(pal[ch])


# ---------- 하늘을 도려낸 앞 그림: 뒤로 구름이 지나간다 ----------
land = Land(np.array(Image.open(out / 'farm.webp').convert('RGB').resize((W, H), Image.NEAREST)).astype(int), water=(71, 93))
farm, sky = land.farm, land.sky
front = np.dstack([farm, np.where(sky, 0, 255)]).astype(np.uint8)
save(front, 'farm_front')

# ---------- 흘러가는 구름 세 덩어리 ----------
for n, (w, h, seed) in enumerate(((84, 30, 3), (58, 22, 8), (40, 16, 5))):
    rnd, g = random.Random(seed), blank(w, h)
    puffs = [(w * (0.16 + 0.68 * i / 6) + rnd.uniform(-3, 3), h * (0.72 - 0.3 * math.sin(math.pi * (i + 0.5) / 7)) + rnd.uniform(-1, 1), h * (0.2 + 0.2 * math.sin(math.pi * (i + 0.5) / 7))) for i in range(7)]
    for y in range(h):
        for x in range(w):
            near = [(math.hypot(x - cx, (y - cy) * 1.1) / rr, cx, cy, rr) for cx, cy, rr in puffs]
            d, cx, cy, rr = min(near)
            if d > 1 or y > h * 0.86:
                continue
            lit = ((cx - x) * 0.5 + (cy - y)) / rr
            g[y, x] = hexc('#ffffff' if lit > 0.25 else '#e8f5ff' if y < h * 0.66 else '#c6e0f6')
    save(g, f'cloud_{n}')

# ---------- 굴뚝 연기 (고리) ----------
frames = []
for f in range(12):
    g = blank(26, 40)
    for k in range(5):
        u = (k / 5 + f / 12 / 5 * 1) % 1
        cx, cy, rr = 8 + 10 * u * u + math.sin(u * 6) * 1.5, 37 - 34 * u, 1.6 + 3.6 * u
        for y in range(40):
            for x in range(26):
                d = math.hypot(x - cx, y - cy)
                if d < rr and (u < 0.6 or BAYER[y % 4, x % 4] > (u - 0.6) * 2.4):
                    g[y, x] = hexc('#ffffff' if (x - cx) + (y - cy) < -rr * 0.3 else '#dfe8f2')
    frames.append(g)
strip(frames, 'smoke')

# ---------- 폭포 물결: 원래 물 위에 흰 줄이 흘러내린다 ----------
frames = []
for f in range(8):
    g = blank(20, 60)
    for c in range(9):
        rnd = random.Random(c * 7 + 1)
        off, ln = rnd.randint(0, 19), rnd.randint(5, 11)
        for y in range(60):
            if (y - off - f * 2.5 + 40) % 20 < ln and y > 3 + c // 3:
                if sky[min(H - 1, 197 + y), 73 + c * 2] or not (farm[197 + y, 73 + c * 2, 2] > 190):
                    continue
                g[y, c * 2:c * 2 + (2 if c % 3 else 1)] = hexc('#ffffff' if c % 2 else '#c8ecff')
    frames.append(g)
strip(frames, 'waterfall')

# ---------- 나비 · 새 ----------
P = {'k': '#4a2a2c', 'a': '#ff9ac0', 'b': '#ffd6e6', 'y': '#ffd84a', 'w': '#ffffff', 's': '#5a8fd0', 'S': '#9cc4f0', 'o': '#ff9a3a'}
fly = [['kk.....kk', 'kak...kak', 'kabk.kbak', '.kabkbak.', '..kakak..', '..kk.kk..'],
       ['.........', '.kk...kk.', '.kak.kak.', '.kabkbak.', '..kakak..', '...k.k...'],
       ['.........', '...k.k...', '..kakak..', '..kbkbk..', '..kakak..', '...k.k...'],
       ['.........', '.kk...kk.', '.kak.kak.', '.kabkbak.', '..kakak..', '...k.k...']]
fr = []
for rows in fly:
    g = blank(11, 8)
    stamp(g, rows, P, 1, 1)
    fr.append(g)
strip(fr, 'butterfly', 8)
bird = [['....kk........', '....kSk.......', '.....kSk..kk..', 'kk...kSSkksskk', '.kskksssssskoo', '..kssswwwssk..', '...kkkkkkkk...'],
        ['..............', '..............', '..........kk..', 'kk.kkkkkkksskk', '.kssSSSSsssskoo', '..kssswwwssk..', '...kkkkkkkk...'],
        ['..............', '..............', '..........kk..', 'kk..kkkkkksskk', '.kskksssssskoo', '..ksSSwwwssk..', '...kSSkkkkk...', '...kkk........'],
        ['..............', '..............', '..........kk..', 'kk.kkkkkkksskk', '.kssSSSSsssskoo', '..kssswwwssk..', '...kkkkkkkk...']]
fr = []
for rows in bird:
    g = blank(16, 10)
    stamp(g, rows, P, 0, 1)
    fr.append(g)
strip(fr, 'bird', 8)

# ---------- 닭 · 강아지: 걷기 2프레임 + 멈춰서 2프레임 (오른쪽을 본다) ----------
P.update({'r': '#e8443c', 'W': '#fff8ea', 'G': '#dccdb8', 'd': '#e0a05a', 'D': '#b87838', 'c': '#fff0d8', 'p': '#ff8a9c'})
hen = ['........rr....', '.......krrk...', '.kk....kWWk...', 'kWWk..kWWkWk..', 'kWWWkkWWWWWoo.', 'kWWWWWWWWWrk..', '.kWWGGGWWWk...', '.kWWWGGWWk....', '..kGWWWWk.....', '...kkkkk......']
peck = ['..............', '..............', '.kk...........', 'kWWk.kkk......', 'kWWWkWWWk.....', 'kWWWWWWWWkkk..', '.kWWGGGWWWWrk.', '.kWWWGGWWWkWk.', '..kGWWWWkrWWWo', '...kkkkk..kkoo']
legs = [['....o...o.....', '....oo..oo....'], ['.....o.o......', '.....oooo.....']]
fr = []
for body, lg in ((hen, 0), (hen, 1), (hen, 0), (peck, 0)):
    g = blank(14, 13)
    stamp(g, body + legs[lg], P, 0, 1)
    fr.append(g)
strip(fr, 'chicken', 8)
card = blank(24, 24)
card[8:21, 5:19] = fr[0]
save(card, 'chick', 8)
pup = ['...........kkkk.....', '..........kddddk....', '.........kDdddddk...', '.........kDkddkdkk..', '.k.......kDkdddcckk.', 'kdk......kDkdcccckk.', 'kdk.kkkkkkkdcccppk..', '.kdkdddddddddckkk...', '..kddddddddddk......', '..kdddddddcccdk.....', '..kDddddddccddk.....']
feet = [['..kdDkkkkkkddDk.....', '..kdk.kk..kdkkdk....', '...k.......k..k.....'], ['..kDddkkkkddDdk.....', '...kdkdk.kdkdk......', '....k.k...k.k.......']]
wag = [list(r) for r in pup]
for y, row in ((4, '....'), (5, 'kk..'), (6, 'kdk.'), (7, '.kdk')):
    wag[y][:4] = row
wag = [''.join(r) for r in wag]
fr = []
for body, ft in ((pup, 0), (pup, 1), (pup, 0), (wag, 0)):
    g = blank(20, 15)
    stamp(g, body + feet[ft], P, 0, 1)
    fr.append(g)
strip(fr, 'dog', 8)
card = blank(24, 24)
card[6:21, 2:22] = fr[0]
save(card, 'puppy', 8)

# ---------- 계절 입자: 위아래로 이어지는 480x270 한 장 ----------
def tile(name, n, shapes, seed):
    rnd, g = random.Random(seed), blank(W, H)
    for i in range(n):
        rows, pal = rnd.choice(shapes)
        x, y = rnd.randrange(W), rnd.randrange(H)
        for j, row in enumerate(rows):
            for k, ch in enumerate(row):
                if ch != '.':
                    g[(y + j) % H, (x + k) % W] = hexc(pal[int(ch)])
    im = Image.fromarray(g, 'RGBA').resize((W * 4, H * 4), Image.NEAREST)
    im.quantize(16, method=Image.Quantize.FASTOCTREE).save(out / f'{name}.png', optimize=True)


PINK, RUST, GOLD = ('#ffffff', '#ffc2d8', '#f48ab0'), ('#f8b04a', '#e0702a', '#a8442a'), ('#ffe07a', '#f0b030', '#b87a1c')
tile('season_spring', 70, [(['.01', '112', '.2.'], PINK), (['01.', '.12'], PINK), (['01', '12'], PINK)], 4)
tile('season_autumn', 60, [(['..01', '0112', '112.', '2...'], RUST), (['.01.', '0112', '.22.'], GOLD), (['01.', '112', '..2'], RUST)], 6)
tile('season_winter', 170, [(['.0.', '000', '.0.'], ('#ffffff',)), (['00', '00'], ('#ffffff',)), (['0'], ('#ffffff',)), (['0'], ('#dcecff',))], 8)

# ---------- 땅에 튀는 빗방울: 160x80, 6프레임 ----------
rnd = random.Random(12)
spots = [(rnd.randint(4, 155), rnd.randint(6, 76), rnd.randrange(6)) for _ in range(26)]
frames = []
for f in range(6):
    g = blank(160, 80)
    for x, y, ph in spots:
        a = (f + ph) % 6
        pts = {0: [(0, 0, 'w')], 1: [(-1, -1, 'w'), (1, -1, 'w'), (0, 0, 'S')], 2: [(-2, -2, 'S'), (2, -2, 'S'), (-1, 0, 'S'), (0, 0, 'S'), (1, 0, 'S')], 3: [(-2, 0, 'S'), (2, 0, 'S'), (-3, -1, 'S')]}.get(a, [])
        for dx, dy, c in pts:
            g[y + dy, x + dx] = hexc('#ffffff' if c == 'w' else '#b8dcf6')
    frames.append(g)
strip(frames, 'rain_splash')

# ---------- 번개 ----------
rnd, g = random.Random(21), blank(60, 70)
def bolt(x, y, end, w):
    while y < end:
        nx, ny = x + rnd.choice((-6, -4, 3, 5)), y + rnd.randint(5, 9)
        for s in range(20):
            u = s / 19
            px, py = round(x + (nx - x) * u), round(y + (ny - y) * u)
            for d in range(-w, w + 1):
                if 0 <= px + d < 60 and 0 <= py < 70:
                    g[py, px + d] = hexc('#ffffff' if abs(d) < max(1, w) else '#ffe98a')
        if w > 1 and rnd.random() < 0.35:
            bolt(nx, ny, min(end, ny + 22), 1)
        x, y = nx, ny
bolt(30, 0, 64, 2)
save(g, 'bolt')

# ---------- 도는 동전 · 은은한 오라(흰색, tintColor 로 물들인다) ----------
frames = []
for half in (5.5, 4, 1.4, 4):
    g = blank(13, 13)
    for y in range(13):
        for x in range(13):
            d = math.hypot((x - 6) / half * 5.5, y - 6)
            if d < 6.2:
                g[y, x] = hexc('#7a3a1c' if d > 5 else '#fff2a0' if x - 6 + y - 6 < -4 else '#ffcb3a' if half > 2 and d > 2.6 else '#e8961e')
    frames.append(g)
strip(frames, 'coin_spin', 8)
frames = []
twinkle = [(6, 8, 0), (25, 6, 2), (27, 22, 4), (4, 23, 3), (16, 2, 5), (15, 29, 1)]
for f in range(6):
    g = blank(32, 32)
    pulse = 12.6 + 1.2 * math.sin(f / 6 * math.tau)
    for y in range(32):
        for x in range(32):
            d = math.hypot(x - 15.5, y - 15.5)
            if d < pulse:
                g[y, x] = (255, 255, 255, 120 if d < pulse - 3 else 70 if d < pulse - 1.5 or (x + y) % 2 else 0)
    for x, y, ph in twinkle:
        a = (f - ph) % 6
        arm = {0: 1, 1: 2, 2: 1}.get(a, -1)
        for k in range(arm + 1):
            for dx, dy in ((k, 0), (-k, 0), (0, k), (0, -k)):
                if 0 <= x + dx < 32 and 0 <= y + dy < 32:
                    g[y + dy, x + dx] = (255, 255, 255, 255)
    frames.append(g)
strip(frames, 'aura')

# ---------- 밤 · 가을 · 겨울 ----------
WINDOWS = ((198, 65, 6, 7), (239, 65, 6, 7), (222, 54, 5, 4))
TREES = [(146, 55, 0), (106, 62, 1), (78, 85, 2), (384, 60, 1), (412, 88, 0)]
opaque = np.full((H, W), 255)
save(np.dstack([land.night(farm, WINDOWS), opaque]).astype(np.uint8), 'farm_night')
autumn = land.autumn(TREES, TREES + [(60, 150, 0), (420, 165, 1), (130, 196, 2), (350, 196, 0)], (120, 360, 92, 180))
for name, scene in (('autumn', autumn), ('winter', land.winter())):
    save(np.dstack([scene, opaque]).astype(np.uint8), f'farm_{name}')
    save(np.dstack([scene, np.where(sky, 0, 255)]).astype(np.uint8), f'farm_front_{name}')
    save(np.dstack([land.night(scene, WINDOWS), opaque]).astype(np.uint8), f'farm_night_{name}')

Image.open(out / 'farm_night.webp').resize((960, 540), Image.NEAREST).convert('RGB').save(work / 'night.png')
sheet = Image.new('RGBA', (1500, 620), hexc('#7cc4f6'))
y = 4
for n in ('cloud_0', 'smoke', 'waterfall', 'butterfly', 'bird', 'coin_spin', 'aura', 'bolt'):
    im = Image.open(out / f'{n}.png').convert('RGBA')
    im = im.resize((im.width // 2, im.height // 2), Image.NEAREST)
    col = {'cloud_0': (4, 4), 'smoke': (190, 4), 'waterfall': (4, 110), 'butterfly': (360, 110), 'bird': (560, 110), 'coin_spin': (840, 110), 'aura': (4, 250), 'bolt': (420, 250)}[n]
    sheet.alpha_composite(im, col)
bgf = Image.new('RGBA', (480, 270), hexc('#ff00ff'))
bgf.alpha_composite(Image.open(out / 'farm_front.webp').convert('RGBA').resize((480, 270), Image.NEAREST))
sheet.alpha_composite(bgf, (900, 250))
sheet.convert('RGB').save(work / 'ambient.png')
