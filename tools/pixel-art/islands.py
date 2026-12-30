"""목장섬 · 어장섬 · 광산섬: 계절별 배경 · 밤, 섬 안쪽 다리, 동물과 통발.  python islands.py <out dir> [work dir]

배경 원본은 ranch-scene/ranch.png · fishery-scene/fishery.png (pixelcore 장면을 480x270 으로 찍은 것).
목장은 과수원처럼 좌우로 뒤집어 쓴다 (다리가 오른쪽, 과수원 쪽).
동물: 24x20px, 4프레임 가로띠 (0~1 걷기, 2~3 풀 뜯기). 통발: 20x16px, 6프레임 (0 빈 자리, 1~2 미끼, 3~5 물고기가 들어 흔들림).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
import seasons
from seasons import Land
from fishery_pond import FOAM, WATER, pond

out = Path(sys.argv[1])
work = Path(sys.argv[2]) if len(sys.argv) > 2 else None
here = Path(__file__).parent
BRIDGE = (0, 120, 61, 141)  # 다리 난간 사이에 갇힌 하늘
hexc = lambda s: (*(int(s[i:i + 2], 16) for i in (1, 3, 5)), 255)


def save(g, name, flip=False, k=4, webp=True):
    im = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8), 'RGBA')
    im = im.resize((im.width * k, im.height * k), Image.NEAREST)
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    im.save(out / f'{name}.webp', lossless=True, method=6) if webp else im.save(out / f'{name}.png', optimize=True)


# ---------- 배경 ----------
SCENES = {
    'ranch': (True, ((326, 49, 8, 6),), [(330, 60, 0), (284, 60, 1)]),
    'fishery': (False, ((135, 79, 6, 4), (160, 79, 6, 4), (348, 43, 8, 6)), [(150, 70, 1), (352, 60, 0)]),
    'mine': (False, ((376, 102, 3, 2), (218, 87, 3, 5), (259, 87, 3, 5)), [(150, 70, 1), (396, 80, 0)]),
    'mill': (False, ((238, 75, 4, 5), (376, 102, 3, 2), (206, 184, 2, 2), (276, 184, 2, 2)), [(150, 70, 1), (396, 80, 0)]),
    'village': (False, ((222, 87, 3, 2), (256, 87, 3, 2), (222, 97, 3, 2), (256, 97, 3, 2), (133, 97, 3, 2), (161, 97, 3, 2), (315, 100, 5, 4), (344, 100, 5, 4), (101, 173, 3, 2), (121, 173, 3, 2), (357, 173, 3, 2), (377, 173, 3, 2), (196, 100, 2, 2), (284, 100, 2, 2), (176, 182, 2, 2), (304, 182, 2, 2), (239, 155, 3, 3)), [(96, 90, 1), (400, 100, 0)]),
    'market': (False, ((182, 81, 5, 4), (198, 81, 5, 4), (274, 81, 5, 4), (290, 81, 5, 4), (120, 132, 2, 2), (360, 132, 2, 2), (190, 186, 2, 2), (290, 186, 2, 2)), [(92, 90, 1), (396, 90, 0)]),
    'mushroom': (False, ((362, 103, 2, 2), (376, 103, 2, 2), (213, 101, 3, 2), (209, 99, 4, 2), (264, 101, 3, 2), (268, 100, 4, 2), (210, 184, 2, 2), (272, 184, 2, 2)), [(150, 70, 1), (396, 80, 0)]),
    # 성섬은 2배 성 때문에 위로 112줄 늘린 그림 (castlecompose.py): 좌표는 늘린 그림 기준.
    'castle': (False, ((240, 82, 2, 8), (212, 102, 2, 8), (240, 106, 2, 8), (268, 108, 2, 8), (240, 130, 2, 8), (212, 148, 2, 12), (216, 148, 2, 12), (266, 148, 2, 12), (270, 148, 2, 12), (240, 154, 2, 8), (164, 176, 2, 8), (314, 176, 2, 8), (171, 298, 2, 2), (305, 298, 2, 2)), [(396, 192, 0)]),
}
for name, (flip, windows, drops) in SCENES.items():
    src = np.array(Image.open(here / f'{name}-scene/{name}.png').convert('RGB')).astype(int)
    if name == 'fishery':
        src = pond(src)  # 에메랄드 물빛 · 물가의 돌 · 풀 · 부들
        # 물만 하얗게 칠한 가림판: 노을이 들면 앱이 이걸 물들여 물빛을 바꾼다 (Pond.tsx).
        wet = np.isin(src[..., 0] << 16 | src[..., 1] << 8 | src[..., 2], [int(c[1:], 16) for c in (*WATER.values(), FOAM)])
        save(np.dstack([np.full(src.shape, 255), np.where(wet, 255, 0)]), 'pond_water')
    up = src.shape[0] - 270                      # 성섬만 위로 늘린 줄 수 (2배 성)
    seasons.H = src.shape[0]
    land = Land(src, None, pockets=() if name in ('castle', 'village', 'market') else (BRIDGE,), sky_ref=name == 'castle', top=up)
    alpha = np.where(land.sky, 0, 255)
    for season, g in (('', land.farm), ('_spring', land.spring()), ('_autumn', land.autumn([], drops, (100, 380, 96 + up, 204 + up))), ('_winter', land.winter())):
        save(np.dstack([g, alpha]), f'{name}_front{season}', flip)
        night = land.night(g, windows)
        save(np.dstack([night, alpha]), f'{name}_night{season}', flip)
        if name == 'fishery' and season != '_spring':
            # 섬 안쪽의 다리 (그림 왼쪽 0~60px): 광장 오른쪽, 과수원 왼쪽에 덧대어 새 섬으로 잇는다.
            for dark, src in (('', g), ('_night', night)):
                band = np.dstack([src, alpha])[106:152, 0:61]
                save(band, f'bridge_in{"_winter" if season == "_winter" else ""}{dark}', webp=False)
        if work and name == 'ranch' and not season:
            Image.fromarray(g.astype(np.uint8)).save(work / f'{name}.png')

seasons.H = 270

# ---------- 동물 ----------
INK = '#4a2a2c'


class Doll:
    def __init__(self, w, h):
        self.g = np.zeros((h, w, 4), np.uint8)

    def r(self, x, y, w, h, c):
        h0, w0 = self.g.shape[:2]
        self.g[max(0, y):min(h0, y + h), max(0, x):min(w0, x + w)] = hexc(c)

    def done(self):
        a = self.g[..., 3] > 0
        p = np.pad(a, 1)
        self.g[~a & (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:])] = hexc(INK)
        return self.g


def beast(f, body, belly, head, leg, extra=None, tall=0):
    """오른쪽을 보는 네발짐승. f 0~1 걷기, 2~3 고개 숙여 풀 뜯기."""
    d = Doll(24, 20)
    graze = f >= 2
    y0 = 7 - tall
    d.r(4, y0, 13, 7 + tall, body)
    d.r(5, y0 + 5 + tall, 11, 2, belly)
    step = f % 2 if not graze else 0
    for i, x in enumerate((5, 8, 12, 15)):
        dy = (1 if (i + step) % 2 else 0) if not graze else 0
        d.r(x, y0 + 7 + tall, 2, 5 - dy, leg)
    d.r(3, y0 + 1, 2, 3, body)  # 꼬리
    hy = y0 + (5 if graze else -3) + (1 if graze and f == 3 else 0)
    d.r(16, y0 + 1, 3, 4, body)  # 목
    d.r(17, hy, 6, 5, head)
    d.r(21, hy + 2, 2, 1, INK)
    d.r(20, hy + 1, 1, 1, INK)
    if extra:
        extra(d, hy, graze)
    return d.done()


def cow(f):
    def spots(d, hy, graze):
        d.r(7, 8, 3, 3, '#4a3038')
        d.r(12, 7, 3, 2, '#4a3038')
        d.r(17, hy - 1, 1, 2, '#fff0c8')
        d.r(21, hy + 3, 2, 2, '#ffc8c8')
    return beast(f, '#ffffff', '#f0e4e0', '#ffffff', '#e8e0e0', spots)


def sheep(f):
    def wool(d, hy, graze):
        d.r(3, 5, 15, 9, '#fff6ea')
        d.r(4, 4, 12, 1, '#fff6ea')
        d.r(16, hy - 1, 4, 3, '#fff6ea')
    return beast(f, '#fff6ea', '#e8dccc', '#4a3a3a', '#4a3a3a', wool)


def goat(f):
    def horns(d, hy, graze):
        d.r(17, hy - 2, 1, 2, '#a08060')
        d.r(18, hy - 3, 2, 1, '#a08060')
        d.r(21, hy + 5, 1, 2, '#e8d4b0')
    return beast(f, '#e8d4b0', '#f8ecd8', '#e8d4b0', '#b89870', horns)


def unicorn(f):
    def magic(d, hy, graze):
        d.r(21, hy - 3, 1, 3, '#ffd84a')
        d.r(22, hy - 4, 1, 1, '#ffd84a')
        for i, c in enumerate(('#ff9ad0', '#ffe36e', '#7cc0ff', '#b894ff')):
            d.r(14 - i, 5 + i, 3, 2, c)
        d.r(1, 7, 3, 2, '#ff9ad0')
        d.r(0, 9, 2, 2, '#7cc0ff')
    return beast(f, '#ffffff', '#f4ecff', '#ffffff', '#e8e0f0', magic, tall=1)


def griffin(f):
    """독수리 머리 · 사자 몸 · 접은 날개. 앞발은 노란 발톱, 뒷발은 사자 다리, 꼬리 끝에 술. f 0~1 걷기, 2~3 고개 숙여 쪼기."""
    d = Doll(24, 20)
    graze = f >= 2
    step = f % 2 if not graze else 0
    LION, LION2, BELLY = '#dcae64', '#b88440', '#f0d49a'
    # 다리: 뒤 둘은 사자, 앞 둘은 독수리 (노란 비늘 다리 + 짙은 발톱)
    for i, x in enumerate((5, 8, 12, 15)):
        dy = (1 if (i + step) % 2 else 0) if not graze else 0
        if i < 2:
            d.r(x, 14, 2, 5 - dy, LION2)
        else:
            d.r(x, 14, 2, 4 - dy, '#f2b63c')
            d.r(x - 1 if i == 2 else x, 18 - dy, 3, 1, '#7a4a24')
    # 꼬리: 위로 휜 줄 + 끝 술
    d.r(3, 10, 1, 3, LION2)
    d.r(2, 8, 1, 3, LION2)
    d.r(0, 6, 3, 3, '#8a5428')
    # 사자 몸통
    d.r(4, 9, 13, 6, LION)
    d.r(5, 13, 11, 2, BELLY)
    d.r(4, 9, 13, 1, '#ecc27a')
    # 접은 날개: 어깨에서 등 위로 비스듬히 치켜든 깃 (짙은 갈색 + 밝은 깃 줄), 걸을 때 살짝 들썩
    w = -1 if f in (0, 2) else 0
    rows = ((3, 6, 2), (4, 6, 4), (5, 7, 5), (6, 8, 6), (7, 9, 7), (8, 10, 6), (9, 11, 5))
    for y, x, n in rows:
        d.r(x, y + w, n, 1, '#8a5a3a')
    for y, x, n in rows[1:]:
        d.r(x, y + w, 1, 1, '#5e3a22')       # 날개 뒷선
    for y, x in ((5, 9), (6, 11), (7, 13), (8, 14)):
        d.r(x, y + w, 2, 1, '#c89060')       # 깃 결
    d.r(6, 3 + w, 1, 1, '#e8c890')           # 날개 끝
    # 목 (흰 깃) + 독수리 머리 + 볏 깃
    hy = 9 if graze else 2
    hy += 1 if graze and f == 3 else 0
    d.r(16, hy + 3, 3, (9 - hy) if not graze else 3, '#fff6ea')
    d.r(16, hy, 6, 4, '#fff6ea')
    d.r(15, hy - 1 if not graze else hy, 2, 2, '#fff6ea')      # 뒤통수 볏
    d.r(15, hy + 4, 2, 2, '#e8dcc8')
    d.r(19, hy + 1, 1, 1, INK)              # 눈
    d.r(18, hy, 3, 1, '#d8c8b0')            # 눈썹 깃
    d.r(22, hy + 1, 2, 2, '#f2b63c')        # 갈고리 부리
    d.r(23, hy + 3, 1, 1, '#c8862a')
    return d.done()


for name, draw in (('cow', cow), ('sheep', sheep), ('goat', goat), ('unicorn', unicorn), ('griffin', griffin)):
    save(np.hstack([draw(f) for f in range(4)]), f'animal_{name}_walk', k=8, webp=False)

# ---------- 통발 ----------
frames = []
for f in range(6):
    d = Doll(20, 16)
    if f == 0:  # 빈 자리: 말뚝과 고리만
        d.r(9, 7, 2, 7, '#8a6040')
        d.r(7, 13, 6, 1, '#b8f4e8')
        frames.append(d.g.copy())
        continue
    full = f >= 3
    dy = (f - 1) % 2 if not full else (0, 1, 0)[f - 3]
    dx = 0 if not full else (-1, 1, 0)[f - 3]
    d.r(6 + dx, 6 + dy, 8, 6, '#ffffff')
    d.r(6 + dx, 6 + dy, 8, 3, '#ff5a4a')
    d.r(9 + dx, 2 + dy, 2, 4, '#8a6040')
    d.r(8 + dx, 1 + dy, 4, 2, '#ffd84a' if full else '#ff5a4a')
    g = d.done()
    for x in range(3, 17):  # 물결
        if (x + f) % 3:
            g[13, x] = hexc('#ffffff' if full else '#b8f4e8')
    if full:
        for x, y in ((2 + f % 2, 9), (17 - f % 2, 8), (4, 5 - f % 2), (15, 4 + f % 2)):
            g[y, x] = hexc('#ffffff')
    frames.append(g)
save(np.hstack(frames), 'trap', k=8, webp=False)
print('islands →', out)
