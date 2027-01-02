"""핑크 리본 마을 테마: 기본(서양) 그림을 그대로 두고 색만 핑크로 물들인다.  python pink_recolor.py <pixel dir>

- 잔디 · 잎 (초록) → 파스텔 핑크, 빨간 지붕 → 분홍빛 장밋빛. 벽 · 나무 · 돌 · 물 · 눈은 그대로.
- 밤 그림은 같은 자리의 낮 그림으로 어디가 잔디 · 지붕인지 정하고, 밤의 밝기는 그대로 두고 색만 바꾼다.
출력: 섬 <섬>_front_pink{,_spring,_autumn,_winter}.webp · <섬>_night_pink{…}.webp, 농장 farm_front_pink_t0~3{…},
광장 건물 plaza_<건물>_pink{,_winter}.png, 먼 섬 isle_<섬>_pink{…}{,_night}.webp, 창고 · 게시판 barn_pink · board_pink.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

pix = Path(sys.argv[1])


def hsv(rgb):
    r, g, b = (rgb[..., i] / 255.0 for i in range(3))
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    d = mx - mn
    h = np.zeros_like(mx)
    m = d > 1e-6
    rm, gm, bm = m & (mx == r), m & (mx == g) & (mx != r), m & (mx == b) & (mx != r) & (mx != g)
    h[rm] = ((g - b)[rm] / d[rm]) % 6
    h[gm] = (b - r)[gm] / d[gm] + 2
    h[bm] = (r - g)[bm] / d[bm] + 4
    s = np.where(mx > 0, d / np.maximum(mx, 1e-6), 0)
    return h * 60, s, mx


def rgb_of(h, s, v):
    h = (h % 360) / 60
    i = np.floor(h).astype(int) % 6
    f = h - np.floor(h)
    p, q, t = v * (1 - s), v * (1 - s * f), v * (1 - s * (1 - f))
    out = np.zeros(h.shape + (3,))
    for k, (a, b, c) in enumerate(((v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q))):
        sel = i == k
        out[sel, 0], out[sel, 1], out[sel, 2] = a[sel], b[sel], c[sel]
    return np.clip(out * 255, 0, 255)


def plan(day, blue=False):
    """낮 그림에서 바꿀 자리와 새 색 (h, s, 낮 v → 새 v). blue: 파란 지붕 (성 고깔) 도 라벤더로."""
    h, s, v = hsv(day[..., :3].astype(float))
    grass = ((h >= 55) & (h <= 165) & (s > 0.16)) | ((h >= 38) & (h < 55) & (s > 0.5) & (v > 0.6))   # 가을 누런 잔디도
    roof = (((h >= 345) | (h <= 16)) & (s > 0.38) & (v > 0.32)) | ((h > 16) & (h <= 27) & (s > 0.5) & (v > 0.55))
    lav = blue & (h >= 205) & (h <= 250) & (s > 0.3)
    nh = np.where(grass, 330 + (h - 110) * 0.12, np.where(lav, 268, 338))
    ns = np.where(grass, s * 0.5, np.where(lav, s * 0.55, s * 0.62))
    return grass | roof | lav, nh, ns, grass


def paint(img, mask, nh, ns, grass, keep_v=False):
    out = img.copy().astype(float)
    h, s, v = hsv(out[..., :3])
    nv = v if keep_v else np.where(grass, np.minimum(1, v * 0.9 + 0.14), np.minimum(1, v * 0.92 + 0.1))
    new = rgb_of(nh, ns, nv)
    out[..., :3][mask] = new[mask]
    return out.astype(np.uint8)


def load(name):
    return np.array(Image.open(pix / name).convert('RGBA'))


def save(arr, name):
    im = Image.fromarray(arr, 'RGBA')
    if name.endswith('.webp'):
        im.save(pix / name, lossless=True, method=6)
    else:
        im.save(pix / name, optimize=True)


def pair(day_in, night_in, day_out, night_out):
    if not (pix / day_in).exists():
        return False
    day = load(day_in)
    mask, nh, ns, grass = plan(day, blue='castle' in day_in or 'village' in day_in)
    save(paint(day, mask, nh, ns, grass), day_out)
    if night_in and (pix / night_in).exists():
        night = load(night_in)
        if night.shape == day.shape:
            save(paint(night, mask, nh, ns, grass, keep_v=True), night_out)
    return True


SEASONS = ('', '_spring', '_autumn', '_winter')
n = 0
for isle in ('orchard', 'plaza', 'ranch', 'fishery', 'mine', 'mill', 'castle', 'village', 'market'):
    for s in SEASONS:
        n += pair(f'{isle}_front{s}.webp', f'{isle}_night{s}.webp', f'{isle}_front_pink{s}.webp', f'{isle}_night_pink{s}.webp')
for t in range(4):
    base = 'farm' if t == 0 else f'farm'
    for s in SEASONS:
        tag = '' if t == 0 else f'_t{t}'
        n += pair(f'farm_front{tag}{s}.webp', f'farm_night{tag}{s}.webp', f'farm_front_pink_t{t}{s}.webp', f'farm_night_pink_t{t}{s}.webp')
# 농장 아래쪽 땅 (두 번째 밭): 낮 farm_lower{계절}, 밤 farm_lower_night{계절}.
for s in SEASONS:
    n += pair(f'farm_lower{s}.webp', f'farm_lower_night{s}.webp', f'farm_lower_pink{s}.webp', f'farm_lower_night_pink{s}.webp')
for b in ('shop', 'tools', 'auction', 'fountain'):
    for w in ('', '_winter'):
        n += pair(f'plaza_{b}{w}.png', None, f'plaza_{b}_pink{w}.png', None)
for isle in ('castle', 'mill', 'home'):
    for s in ('', '_autumn', '_winter'):
        n += pair(f'isle_{isle}{s}.webp', f'isle_{isle}{s}_night.webp', f'isle_{isle}_pink{s}.webp', f'isle_{isle}_pink{s}_night.webp')
for src, dst in (('barn.png', 'barn_pink.png'), ('barn_winter.png', 'barn_pink_winter.png'), ('board.png', 'board_pink.png')):
    n += pair(src, None, dst, None)
print('pink recolor:', n, 'sets')
