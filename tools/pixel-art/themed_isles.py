"""테마 섬 (한옥 · 일본풍 · 중국풍 · 사막): 봄 · 여름 · 가을 · 겨울 배경과 밤.  python themed_isles.py <out dir> [theme ...]

원본은 <섬>-scene/<섬>_<테마>.png (장면 main.js 를 ?theme=<테마> 로 찍은 것) 와
<섬>-scene/<섬>_<테마>_mask.png (?theme=<테마>&mask=1: 지붕은 자홍, 창호지 · 창은 노랑).
찍는 법: 장면 main.js 옆에 pixelcore engine/ 과 kits/kit.js 를 두고 shot.mjs 로 480x270 을 찍는다.
가림판의 자홍 자리에 겨울 눈이 쌓이고 고드름이 달리며, 노랑 자리에만 밤 불빛이 든다.
출력: <섬>_front_<테마>{,_spring,_autumn,_winter}.webp, <섬>_night_<테마>{…}.webp (4배).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
import seasons
from seasons import Land, rgb, BLOSSOM
from fishery_pond import pond

out = Path(sys.argv[1])
here = Path(__file__).parent
THEMES = sys.argv[2:] or ['hanok', 'wa', 'chinese', 'desert', 'modern', 'steampunk']
BRIDGE = (0, 120, 61, 141)
# 섬: (좌우 뒤집기, 낙엽 떨어질 자리) — islands.py 의 SCENES 와 같다.
ISLES = {
    'ranch': (True, [(330, 60, 0), (284, 60, 1)]),
    'fishery': (False, [(150, 70, 1), (352, 60, 0)]),
    'mine': (False, [(150, 70, 1), (396, 80, 0)]),
    'mill': (False, [(150, 70, 1), (396, 80, 0)]),
    'village': (False, [(96, 90, 1), (400, 100, 0)]),
    'market': (False, [(92, 90, 1), (396, 90, 0)]),
    'orchard': (True, [(150, 100, 0), (240, 100, 1), (330, 100, 2), (150, 160, 1), (240, 160, 2), (330, 160, 0)]),
    'castle': (False, [(396, 80, 0)]),
}
CASTLE_UP = 112   # 성섬은 위로 하늘을 늘린 그림 (castlecompose.py 와 같다)


def save(g, name, flip=False, k=4):
    im = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8), 'RGBA')
    im = im.resize((im.width * k, im.height * k), Image.NEAREST)
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    im.save(out / f'{name}.webp', lossless=True, method=6)


def masks(path, farm, sky, up=0):
    """가림판에서 원본과 달라진 자리만: 자홍 = 지붕, 노랑 = 창."""
    m = np.array(Image.open(path).convert('RGB')).astype(int)
    if up:
        m = np.vstack([np.repeat(m[:1], up, axis=0), m])
    changed = np.abs(m - farm).sum(2) > 24
    r, g, b = m[..., 0], m[..., 1], m[..., 2]
    roof = changed & (r > 90) & (b > 90) & (g < 0.55 * np.minimum(r, b)) & ~sky
    fr, fg, fb = farm[..., 0], farm[..., 1], farm[..., 2]
    lamp = (r > 170) & (g > 120) & (b < 0.75 * g) & (np.abs(r - g) < 90) & (fr > fg + 40)   # 가림판 노랑 · 원본 붉은 등
    paper = changed & ~roof & (((fr > 200) & (fg > 190) & (fb > 150)) | lamp) & ~sky   # 원본에선 밝은 창호지 · 유리
    return roof, paper


def icicles(g, roof):
    h, w = roof.shape
    for x in range(w):
        col = roof[:, x]
        if x % 3 or not col.any():
            continue
        ys = np.where(col & ~np.roll(col, -1))[0]     # 지붕 덩어리마다 아랫끝
        for y in ys:
            n = 1 + (x * 7 % 3)
            for j in range(1, n + 1):
                if y + j < h and not roof[y + j, x]:
                    g[y + j, x] = rgb('#e6f4ff' if j < n else '#a8cce8')


def lanterns(night, paper, sky):
    """창호지 · 창에만 불빛: 둘레로 따뜻하게 번진다."""
    ys, xs = np.where(paper)
    glow = np.zeros(paper.shape, float)
    for y, x in zip(ys[::3], xs[::3]):
        y0, y1, x0, x1 = max(0, y - 9), y + 10, max(0, x - 10), x + 11
        yy, xx = np.mgrid[y0:y1, x0:x1]
        d = np.hypot(xx - x, (yy - y) * 1.15)
        glow[y0:y1, x0:x1] = np.maximum(glow[y0:y1, x0:x1], np.where(d < 4, 0.36, np.where(d < 7, 0.22, np.where(d < 10, 0.1, 0))))
    m = (glow > 0) & ~sky
    night[m] = night[m] * (1 - glow[m, None]) + np.array((255, 186, 92)) * glow[m, None]
    night[paper] = (255, 210, 120)
    return night


for theme in THEMES:
    for isle, (flip, drops) in ISLES.items():
        src, msk = here / f'{isle}-scene/{isle}_{theme}.png', here / f'{isle}-scene/{isle}_{theme}_mask.png'
        if not src.exists():
            continue
        farm = np.array(Image.open(src).convert('RGB')).astype(int)
        if isle == 'castle':
            farm = np.vstack([np.repeat(farm[:1], CASTLE_UP, axis=0), farm])
        mfarm = farm.copy()
        if isle == 'fishery':
            farm = pond(farm)   # 에메랄드 물빛 · 물가 돌 · 부들 (islands.py 와 같다)
        seasons.H = farm.shape[0]
        up = CASTLE_UP if isle == 'castle' else 0
        land = Land(farm, None, pockets=() if isle in ('village', 'market', 'castle') else (BRIDGE,), sky_ref=isle == 'castle', top=up)
        roof, paper = masks(msk, mfarm, land.sky, CASTLE_UP if isle == 'castle' else 0)
        land.ROOF = roof
        alpha = np.where(land.sky, 0, 255)
        winter = land.winter()
        icicles(winter, roof)
        for season, g in (('', land.farm), ('_spring', land.spring(BLOSSOM[theme])), ('_autumn', land.autumn([], drops, (100, 380, 96 + up, 204 + up))), ('_winter', winter)):
            save(np.dstack([g, alpha]), f'{isle}_front_{theme}{season}', flip)
            save(np.dstack([lanterns(land.night(g, ()), paper, land.sky), alpha]), f'{isle}_night_{theme}{season}', flip)
        print(theme, isle)
    # 농장 집 네 단계 (한옥은 hanok_tiers.py): farm-scene/farm_<테마>_t0~3.png (+ _mask), ?theme=<테마>&tier=N 로 찍은 것.
    for t in range(4):
        src, msk = here / f'farm-scene/farm_{theme}_t{t}.png', here / f'farm-scene/farm_{theme}_t{t}_mask.png'
        if theme == 'hanok' or not src.exists():
            continue
        farm = np.array(Image.open(src).convert('RGB')).astype(int)
        seasons.H = farm.shape[0]
        land = Land(farm, water=(71, 93), pockets=((129, 63, 142, 72),), sky_ref=True)
        roof, paper = masks(msk, farm, land.sky)
        land.ROOF = roof
        alpha = np.where(land.sky, 0, 255)
        winter = land.winter()
        icicles(winter, roof)
        drops = [(106, 66, 0), (384, 64, 1), (60, 150, 0), (420, 165, 1), (130, 196, 2), (350, 196, 0)]
        for season, g in (('', land.farm), ('_spring', land.spring(BLOSSOM[theme], keep=(120, 360, 100, 180))), ('_autumn', land.autumn([], drops, (120, 360, 100, 180))), ('_winter', winter)):
            save(np.dstack([g, alpha]), f'farm_front_{theme}_t{t}{season}')
            save(np.dstack([lanterns(land.night(g, ()), paper, land.sky), alpha]), f'farm_night_{theme}_t{t}{season}')
        print(theme, 'farm', t)
seasons.H = 270
