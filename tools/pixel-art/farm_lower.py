"""농장 섬 아래쪽 땅 (두 번째 밭 자리): python farm_lower.py <assets/pixel>

농장 섬 앞쪽 절벽을 D 만큼 아래로 옮기고, 그 사이를 잔디로 메운 그림을 만든다.
섬 모양은 위쪽 반은 그대로, 가운데(y=139)부터는 옆면이 곧게 내려가다가 D 아래에서 원래 앞쪽 곡선으로 닫힌다.
절벽 · 폭포 줄기는 원래 그림에서 그대로 옮겨 오고, 연못에서 새 절벽까지는 냇물로 잇는다.

나오는 그림: farm_lower{_season}.webp · farm_lower_night{_season}.webp (설계 단위 480 × (H - TOP), 4배로 저장).
게임에서는 원래 섬 그림 위, 설계 y = TOP 에 겹쳐 놓는다 (GameScreen 의 LOWER_*).
절벽 · 앞쪽 잔디 가장자리는 테마 · 집 단계와 상관없이 같아서 서양식 오두막(t0) 그림에서만 뽑는다.
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

D = 118  # 아래로 넓어지는 만큼 (설계 px). GameScreen 의 LOWER_D 와 같아야 한다.
TOP = 139  # 이 그림을 겹치는 설계 y (섬이 가장 넓은 줄)
CX = 240
SCALE = 4
H = 270


def rim(y):
    v = (y - 139) / 72
    return 0 if abs(v) >= 1 else 214 * (1 - abs(v) ** 2.6) ** (1 / 2.6)


def front(dx):
    """원래 섬에서 열 (|x - 240| = dx) 의 잔디 앞쪽 끝 y."""
    if dx > 214:
        return None
    lo, hi = 139.0, 211.0
    for _ in range(30):
        m = (lo + hi) / 2
        if rim(m) >= dx:
            lo = m
        else:
            hi = m
    return int(lo)


def rim_ext(y):
    if y <= 139 + D:
        return 214
    return rim(y - D)


def mode(px):
    v, c = np.unique(px.reshape(-1, px.shape[-1]), axis=0, return_counts=True)
    return v[np.argsort(-c)]


def make(src):
    a = np.array(Image.open(src).convert('RGBA'))[::SCALE, ::SCALE].copy()  # 480 × 270 (설계 px)
    out_h = H + D - TOP
    o = np.zeros((out_h, 480, 4), np.uint8)
    # 잔디 색: 밭 자리 한가운데의 가장 흔한 색 두 개 (바탕 · 밝은 얼룩), 가장자리는 잔디 끝 줄.
    meadow = a[120:185, 140:340]
    meadow = meadow[meadow[..., 3] > 0]
    cols = mode(meadow[:, None, :])
    base, light = cols[0], cols[1]
    edge = mode(np.array([a[front(abs(x - CX)) or 0, x] for x in range(60, 420, 3)])[:, None, :])[0]
    if abs(int(edge[1]) - int(base[1])) < 6:
        edge = (base.astype(int) * 0.78).astype(np.uint8)
        edge[3] = 255
    dark = (base.astype(int) * 0.86).clip(0, 255).astype(np.uint8)
    dark[3] = 255

    rng = np.random.default_rng(7)
    # 꽃 · 풀 점은 원래 잔디에 있는 색에서 고른다 (밤 그림에서도 알맞게 어둡다).
    specks = [c for c in cols[2:12] if abs(int(c[0]) - int(base[0])) + abs(int(c[1]) - int(base[1])) + abs(int(c[2]) - int(base[2])) > 40][:4] or [dark]
    # 밝은 얼룩 (원래 잔디처럼 납작하고 큰 타원)
    blobs = [(rng.uniform(60, 420), rng.uniform(205, 205 + D), rng.uniform(26, 60), rng.uniform(6, 11)) for _ in range(9)]
    for y in range(TOP, H + D):
        yy = y - TOP
        for x in range(480):
            dx = abs(x - CX)
            r = rim_ext(y)
            f = front(dx)
            f2 = (f if f is not None else 139) + D
            # 절벽: 원래 섬에서 잔디 앞쪽 끝 아래에 있던 것을 D 만큼 내려 그대로.
            sy = y - D
            if y > f2 and f is not None and sy < H and a[sy, x, 3] > 0:
                o[yy, x] = a[sy, x]
                continue
            if dx > r:
                continue
            main_turf = f is not None and y <= f - 2 and dx <= rim(y)
            if main_turf:
                continue
            if y <= f2:
                c = base
                for bx, by, rx, ry in blobs:
                    if ((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2 < 1:
                        c = light
                        break
                # 옆면 · 앞쪽 가장자리
                if dx > r - 1.5 or y > f2 - 1:
                    c = edge
                elif dx > r - 3 or y > f2 - 2:
                    c = dark
                o[yy, x] = c
    # 잔디 위 작은 꽃 · 풀
    for _ in range(70):
        x, y = int(rng.uniform(30, 450)), int(rng.uniform(206, 200 + D))
        yy = y - TOP
        if 0 <= yy < out_h and o[yy, x, 3] and (o[yy, x] == base).all() and (o[yy - 1, x] == base).all():
            o[yy, x] = specks[int(rng.integers(len(specks)))]
            if rng.random() < 0.5:
                o[yy - 1, x] = dark

    # 냇물: 원래 폭포 줄기 열을 찾아, 연못 앞 가장자리에서 새 절벽까지 잇는다.
    water = []
    for x in range(55, 110):
        f = front(abs(x - CX))
        if f is None:
            continue
        p = a[min(H - 1, f + 6), x]
        if p[3] and int(p[2]) > int(p[0]) + 30 and int(p[1]) > int(p[0]) + 20:
            water.append(x)
    if water:
        x0, x1 = min(water), max(water)
        sand = ((np.array([232, 208, 150, 255]) + base.astype(int)) // 2).astype(np.uint8)
        sand[3] = 255
        for x in range(x0 - 1, x1 + 2):
            f = front(abs(x - CX))
            src_col = a[f + 6, min(max(x, x0), x1)]
            for y in range(f - 2, f + D + 1):
                yy = y - TOP
                if x in (x0 - 1, x1 + 1):
                    o[yy, x] = sand
                else:
                    shade = 1.0 if (y + x) % 9 else 1.18
                    c = (src_col[:3].astype(float) * shade).clip(0, 255).astype(np.uint8)
                    o[yy, x] = (*c, 255)
    return Image.fromarray(o, 'RGBA').resize((480 * SCALE, out_h * SCALE), Image.NEAREST)


def main():
    out = Path(sys.argv[1])
    for season in ['', '_spring', '_autumn', '_winter']:
        for time in ['front', 'night']:
            im = make(out / f'farm_{time}{season}.webp')
            name = f'farm_lower{"_night" if time == "night" else ""}{season}.webp'
            im.save(out / name, lossless=True)
            print(name, im.size)


if __name__ == '__main__':
    main()
