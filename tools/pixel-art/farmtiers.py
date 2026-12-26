"""작위가 오르면 바뀌는 농장 집 세 단계: 계절 · 밤.  python farmtiers.py <out dir>

원본은 farm-scene/farm_t1~3.png (farm-scene/main.js 의 TIER 를 1~3 으로 바꿔 찍은 것). 0 단계 오두막은 ambient.py 가 만든다.
1 2층 큰 집 (남작 · 자작) · 2 정원 딸린 저택 (백작 · 후작) · 3 대저택 (공작).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from seasons import Land

out = Path(sys.argv[1])
here = Path(__file__).parent


def save(g, name, k=4):
    im = Image.fromarray(g.astype(np.uint8), 'RGBA')
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(out / f'{name}.webp', lossless=True, method=6)


WINDOWS = {
    1: ((194, 48, 6, 8), (219, 48, 6, 8), (246, 48, 6, 8), (194, 66, 6, 8), (246, 66, 6, 8), (203, 34, 6, 5), (237, 34, 6, 5), (198, 74, 2, 2), (250, 74, 2, 2)),
    2: ((166, 60, 6, 9), (178, 60, 6, 9), (262, 60, 6, 9), (274, 60, 6, 9), (196, 45, 6, 9), (210, 45, 6, 9), (230, 45, 6, 9), (244, 45, 6, 9), (196, 62, 6, 9), (244, 62, 6, 9), (221, 49, 5, 4), (204, 76, 2, 2), (244, 76, 2, 2)),
    3: ((160, 58, 6, 9), (172, 58, 6, 9), (266, 58, 6, 9), (278, 58, 6, 9), (189, 44, 6, 9), (200, 44, 6, 9), (240, 44, 6, 9), (251, 44, 6, 9), (189, 62, 6, 9), (200, 62, 6, 9), (240, 62, 6, 9), (251, 62, 6, 9), (220, 17, 6, 10), (153, 32, 2, 5), (275, 32, 2, 5), (206, 78, 2, 2), (242, 78, 2, 2)),
}
TREES = {1: [(146, 55, 0), (106, 62, 1), (78, 85, 2), (412, 88, 0)], 2: [(106, 62, 1), (78, 85, 2), (412, 88, 0)], 3: [(106, 62, 1), (78, 85, 2), (412, 88, 0)]}

# 나무 · 난간 사이에 갇힌 하늘. 큰 집(2 · 3)은 그 자리에 창문이 있어 하나만 남긴다.
POCKETS = {1: ((129, 63, 142, 72), (149, 61, 166, 70), (276, 57, 290, 67)), 2: ((129, 63, 142, 72),), 3: ((129, 63, 142, 72),)}

# 2 단계 저택 지붕의 밝은 기와는 하늘과 같은 색이라, 가장자리 기와가 하늘로 지워져 구멍이 난다.
# 지붕 조각마다 진한 기와(하늘에 없는 색)의 볼록 껍질 안은 하늘이 아니라고 본다. (x0, y0, x1, y1)
ROOFS = {2: ((184, 17, 263, 45), (150, 38, 197, 59), (253, 38, 296, 59))}


def hull(pts):
    pts = sorted(set(pts))
    if len(pts) < 3:
        return pts
    cross = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, hi = [], []
    for p in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0: lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(hi) >= 2 and cross(hi[-2], hi[-1], p) <= 0: hi.pop()
        hi.append(p)
    return lo[:-1] + hi[:-1]


def mend_roofs(land, farm, boxes):
    from PIL import ImageDraw
    r, g_, b = farm[..., 0], farm[..., 1], farm[..., 2]
    roofish = (b > r + 40) & (b > g_) & ~land.sky        # 하늘로 안 잡힌 파란 기와
    keep = Image.new('1', (farm.shape[1], farm.shape[0]), 0)
    d = ImageDraw.Draw(keep)
    for x0, y0, x1, y1 in boxes:
        ys, xs = np.where(roofish[y0:y1 + 1, x0:x1 + 1])
        h = hull([(x + x0, y + y0) for x, y in zip(xs, ys)])
        if len(h) >= 3: d.polygon(h, fill=1, outline=1)
    # 지붕 뒤로 지나가던 흰 구름 조각은 그대로 하늘.
    cloud = r > 180
    land.sky &= ~(np.array(keep, bool) & ~cloud)


for t in (1, 2, 3):
    land = Land(np.array(Image.open(here / f'farm-scene/farm_t{t}.png').convert('RGB')).astype(int), water=(71, 93), pockets=POCKETS[t], sky_ref=True)
    if t in ROOFS: mend_roofs(land, np.array(Image.open(here / f'farm-scene/farm_t{t}.png').convert('RGB')).astype(int), ROOFS[t])
    solid = np.where(land.sky, 0, 255)
    autumn = land.autumn(TREES[t], TREES[t] + [(60, 150, 0), (420, 165, 1), (130, 196, 2), (350, 196, 0)], (120, 360, 100, 180))
    for name, scene in (('', land.farm), ('_spring', land.spring(keep=(120, 360, 100, 180))), ('_autumn', autumn), ('_winter', land.winter())):
        save(np.dstack([scene, solid]), f'farm_front_t{t}{name}')
        save(np.dstack([land.night(scene, WINDOWS[t]), solid]), f'farm_night_t{t}{name}')
print('farm tiers →', out)
