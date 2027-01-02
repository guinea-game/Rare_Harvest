"""세 섬이 함께 쓰는 하늘과 멀리 뜬 섬, 다리 연장.  python skies.py <out dir> [work dir]

sky(_night)        840×360. 섬 그림(480×270)의 (0, 0) 이 하늘 그림의 (180, 90) 에 놓인다. 원본은 sky-scene/sky.png.
isle_*             성 · 풍차 · 집이 선 작은 섬. 원본은 isles-scene/isles.png. 계절과 밤마다 한 장.
sails(_night)      풍차 날개. 네 날개라 90도를 여덟 장에 나누면 이어진다.
deck(_winter)(_night)  광장 왼쪽 밖으로 이어지는 출렁다리 (과수원은 뒤집어 쓴다).
광장 그림을 만든 뒤에 돌린다.
"""
import math, random, sys
from pathlib import Path
import numpy as np
from PIL import Image
import seasons
from seasons import BAYER, rgb

out, here = Path(sys.argv[1]), Path(__file__).parent
# 테마 (세 번째 인자 또는 --theme 없이 여러 개): isles-scene/isles_<테마>.png (+ _mask) 로 멀리 뜬 섬만 만든다.
THEMES = sys.argv[3:]


def save(g, name, ext='webp', k=4):
    im = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8))
    im = im.resize((im.width * k, im.height * k), Image.NEAREST)
    im.save(out / f'{name}.webp', lossless=True, method=6) if ext == 'webp' else im.save(out / f'{name}.png', optimize=True)


# ---------- 하늘 ----------
if THEMES:
    from theme_fx import masks, icicles, lanterns
    ISLE_BOX = {'castle': (32, 24, 146, 188), 'mill': (192, 64, 286, 178), 'home': (334, 92, 426, 176)}
    for t in THEMES:
        art = np.array(Image.open(here / f'isles-scene/isles_{t}.png').convert('RGB')).astype(int)
        land = seasons.Land(art, None)
        land.ROOF, paper = masks(here / f'isles-scene/isles_{t}_mask.png', art, land.sky)
        solid = np.where(land.sky, 0, 255)
        haze = lambda g, c, k: g * (1 - k) + np.array(rgb(c)) * k
        winter = land.winter()
        icicles(winter, land.ROOF)
        for season, g in (('', art), ('_autumn', land.autumn([], [(209, 120, 0), (353, 120, 2)], None)), ('_winter', winter)):
            for dark, im in (('', haze(g, '#a4d6f8', 0.12)), ('_night', haze(lanterns(land.night(g, ()), paper, land.sky), '#1d2763', 0.14))):
                for name, (x0, y0, x1, y1) in ISLE_BOX.items():
                    save(np.dstack([im, solid])[y0:y1, x0:x1], f'isle_{name}_{t}{season}{dark}')
        print('far isles', t)
    sys.exit(0)
day = np.array(Image.open(here / 'sky-scene/sky.png').convert('RGB')).astype(int)
H, W = day.shape[:2]
save(day, 'sky', k=2)  # 하늘은 화면을 넓게 덮어 메모리를 많이 먹는다: 2배로만 키운다 (4배면 풀었을 때 19MB)
steps = np.array([rgb(c) for c in ('#090b28', '#0d1036', '#141a4c', '#1d2763', '#2a3880', '#3c509c')], float)
moonlit = np.array([rgb(c) for c in ('#36488c', '#42569c', '#5068ac', '#667fc0')], float)
yy, xx = np.mgrid[0:H, 0:W]
milky = np.exp(-((yy - 50 - (W - xx) * 0.15) / 20) ** 2) * (0.8 + 0.5 * np.sin(xx * 0.11) * np.sin(yy * 0.17 + xx * 0.03))
v = yy / 300 * 5 + 0.3 * np.sin(xx * 0.021 + 1) + 0.2 * np.sin(xx * 0.05 + yy * 0.03) + milky * 1.1
v[:6] = 0  # 맨 윗줄은 한 색: 그 위로는 화면이 같은 색을 칠한다
i = np.floor(v)
i += v - i > BAYER[yy % 4, xx % 4] * 0.5 + 0.25
night = steps[np.clip(i, 0, 5).astype(int)]
cloud = (day.min(2) > 160) & (day.max(2) - day.min(2) < 72)
lum = day @ np.array([0.3, 0.59, 0.11])
rnd = random.Random(2)
for y in range(8, 250):
    for x in range(W):
        if not cloud[y, x] and rnd.random() < 0.009 + milky[y, x] * 0.025:
            night[y, x] = rnd.choice(((255, 255, 255), (200, 216, 255), (150, 172, 236), (255, 236, 190)))
for _ in range(22):
    x, y = rnd.randrange(6, W - 6), rnd.randrange(12, 190)
    for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
        if not cloud[y + dy, x + dx]:
            night[y + dy, x + dx] = (170, 190, 246) if dx or dy else (255, 255, 255)
night[cloud] = moonlit[np.digitize(lum, (205, 222, 236))][cloud]
save(night, 'sky_night', k=2)

# ---------- 멀리 뜬 섬 ----------
# 이름: (그림 안의 자리 x0, y0, x1, y1), 불 켜진 창
ISLES = {
    'castle': ((32, 24, 146, 188), ((77, 98, 3, 6), (104, 98, 3, 6), (90, 64, 3, 4), (90, 76, 3, 4), (90, 88, 3, 4), (76, 75, 3, 4), (104, 78, 3, 4), (52, 112, 3, 4), (127, 112, 3, 4))),
    'mill': ((192, 64, 286, 178), ((234, 108, 4, 5), (243, 108, 4, 5), (238, 97, 4, 5))),
    'home': ((334, 92, 426, 176), ((370, 123, 4, 4), (388, 123, 4, 4))),
}
art = np.array(Image.open(here / 'isles-scene/isles.png').convert('RGB')).astype(int)
# 성의 파란 지붕에도 눈이 쌓이게: 파란색 가운데 성 지붕 자리에 있는 것만.
roof = {'%02x%02x%02x' % tuple(c) for c in art[34:68, 66:116].reshape(-1, 3) if c[2] > c[0] + 40 and c[2] < 205}
seasons.KIND['ROOF'] += ' ' + ' '.join(sorted(roof))
land = seasons.Land(art, None)
solid = np.where(land.sky, 0, 255)
haze = lambda g, c, k: g * (1 - k) + np.array(rgb(c)) * k  # 먼 것은 하늘빛이 조금 낀다
trees = [(209, 120, 0), (353, 120, 2), (408, 120, 0)]
for season, g in (('', art), ('_autumn', land.autumn(trees, trees, None)), ('_winter', land.winter())):
    windows = [w for _, ws in ISLES.values() for w in ws]
    for dark, im in (('', haze(g, '#a4d6f8', 0.12)), ('_night', haze(land.night(g, windows), '#1d2763', 0.14))):
        for name, ((x0, y0, x1, y1), _) in ISLES.items():
            save(np.dstack([im, solid])[y0:y1, x0:x1], f'isle_{name}{season}{dark}')

# ---------- 풍차 날개 (60×60, 여덟 장) ----------
R, FRAMES = 28, 8


def sails(turn):
    g = np.zeros((60, 60, 4))
    for y in range(60):
        for x in range(60):
            dx, dy = x + 0.5 - 30, y + 0.5 - 30
            for q in range(4):
                a = turn + q * math.pi / 2
                u, w = dx * math.cos(a) + dy * math.sin(a), -dx * math.sin(a) + dy * math.cos(a)
                if 7 <= u < R and 0.8 <= w < 7.8:  # 천을 씌운 날개: 살이 비친다
                    edge = u < 8 or u >= R - 1.1 or w >= 6.7
                    g[y, x] = (*rgb('#a8683c' if edge else '#d8c4a0' if int(u - 7) % 5 == 0 else '#fff6e0' if w < 3.8 else '#f0e0c0'), 255)
            for q in range(4):
                a = turn + q * math.pi / 2
                u, w = dx * math.cos(a) + dy * math.sin(a), -dx * math.sin(a) + dy * math.cos(a)
                if 0 <= u < R + 1 and abs(w) < 1.05:
                    g[y, x] = (*rgb('#7c4a34' if w > 0 else '#9c6240'), 255)
            if math.hypot(dx, dy) < 3:
                g[y, x] = (*rgb('#e0a860' if dx + dy < 0 else '#8a5030'), 255)
    return g


strip = np.hstack([sails(k / FRAMES * math.pi / 2) for k in range(FRAMES)])
save(np.dstack([haze(strip[..., :3], '#a4d6f8', 0.1), strip[..., 3]]), 'sails', 'png')
lum = strip[..., :3] @ np.array([0.3, 0.59, 0.11]) / 255
save(np.dstack([lum * 70 + 8, lum * 92 + 10, lum * 134 + 26, strip[..., 3]]), 'sails_night', 'png')

# ---------- 다리 연장 (181×46). 맨 오른쪽 줄은 광장 그림의 맨 왼쪽 줄과 겹친다 ----------
Y0, Y1, A, B = 106, 152, 2, 35  # 다리가 있는 줄, 기둥 하나가 든 한 마디
for season in ('', '_winter'):
    for dark, src in (('', f'plaza_front{season}'), ('_night', f'plaza_night{season}')):
        plaza = np.array(Image.open(out / f'{src}.webp').convert('RGBA').resize((480, 270), Image.NEAREST))[Y0:Y1]
        save(plaza[:, [A + (x - 180 - A) % (B - A) for x in range(180)] + [0]], f'deck{season}{dark}', 'png')
print('하늘 →', out)
