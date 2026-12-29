"""별장 꾸미기 그림 더: 바닥 타일 6종, 오두막 실내 방, 가구 위에 쌓이는 겨울 눈.  python villa_extra.py <assets/pixel>

floor_<id>.png   바닥 한 칸 24×24 (돌 · 나무 데크 · 벽돌 · 모래 · 꽃 잔디 · 자갈). 이웃 칸과 이어져 보이게 가장자리를 단순하게.
villa_room.png   오두막 안 160×112: 위는 벽 (창 · 벽지), 아래는 나무 바닥. 가구 칸은 (8, 34) 부터 24px × 6칸 × 3줄.
furn_<id>_snow.png  바깥 가구마다 그림 맨 윗면에 쌓이는 눈 (같은 크기, 눈만 그려진 덧그림).
모두 8배로 저장. 외곽선은 검정 대신 진한 같은 색.
"""
import random
import sys
from pathlib import Path
import numpy as np
from PIL import Image

out = Path(sys.argv[1])
rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))


def save(a, name):
    im = Image.fromarray(a.astype(np.uint8), 'RGBA')
    im.resize((im.width * 8, im.height * 8), Image.NEAREST).save(out / f'{name}.png', optimize=True)


def tile(fill):
    a = np.zeros((24, 24, 4), np.uint8)
    for y in range(24):
        for x in range(24):
            c = fill(x, y)
            if c:
                a[y, x] = (*rgb(c), 255)
    return a


rnd = random.Random(3)
# 돌: 둥근 판석 넷, 사이는 진한 줄눈
stones = [(6, 6, 5.5, 5), (18, 5, 5, 4.5), (6, 18, 5, 5), (18, 17, 5.5, 5.5)]
def stone(x, y):
    for cx, cy, rx, ry in stones:
        d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2
        if d <= 1:
            return '#e0dccc' if y < cy - ry * 0.3 else '#c8c2b0'
        if d <= 1.3:
            return '#9a9282'
    return '#b0a898'
save(tile(stone), 'floor_stone')
# 나무 데크: 가로 판자 넷, 판자 끝은 엇갈려
def wood(x, y):
    row = y // 6
    if y % 6 == 5:
        return '#8a5a30'
    off = 0 if row % 2 else 12
    if (x + off) % 24 == 0:
        return '#9a6a3a'
    return '#d8a868' if y % 6 == 0 else '#c89458'
save(tile(wood), 'floor_wood')
# 벽돌: 엇갈린 붉은 벽돌
def brick(x, y):
    row = y // 6
    if y % 6 == 5:
        return '#a8a090'
    off = 0 if row % 2 else 6
    if (x + off) % 12 == 11:
        return '#a8a090'
    return '#d8705a' if y % 6 == 0 else '#c8604a'
save(tile(brick), 'floor_brick')
# 모래: 밝은 모래에 점점이 알갱이
sand_dots = {(rnd.randrange(24), rnd.randrange(24)) for _ in range(22)}
save(tile(lambda x, y: '#d8c088' if (x, y) in sand_dots else '#f0dca8'), 'floor_sand')
# 꽃 잔디: 짙은 잔디에 작은 꽃
flowers = [(rnd.randrange(1, 23), rnd.randrange(1, 23), c) for c in ('#ff8ab4', '#ffe14a', '#ffffff', '#8ac8ff', '#ff8ab4', '#ffe14a')]
def flower(x, y):
    for fx, fy, c in flowers:
        if (x, y) == (fx, fy):
            return c
        if abs(x - fx) + abs(y - fy) == 1:
            return '#ffffff' if c != '#ffffff' else '#ffe14a'
    return '#7ac85a' if (x + y) % 7 else '#6ab84a'
save(tile(flower), 'floor_flower')
# 자갈: 회색 자갈 알
pebbles = [(rnd.uniform(2, 22), rnd.uniform(2, 22), rnd.uniform(1.4, 2.4)) for _ in range(26)]
def pebble(x, y):
    for px, py, r in pebbles:
        if (x + 0.5 - px) ** 2 + (y + 0.5 - py) ** 2 <= r * r:
            return '#d8d4cc' if y + 0.5 < py else '#b8b4ac'
    return '#a09a90'
save(tile(pebble), 'floor_pebble')

# ---------- 오두막 실내 ----------
W, H = 160, 112
room = np.zeros((H, W, 4), np.uint8)
for y in range(H):
    for x in range(W):
        if y < 30:  # 벽: 연한 줄무늬 벽지, 아래 걸레받이
            c = '#f4e4c4' if (x // 6) % 2 else '#ead8b4'
            if y >= 27:
                c = '#8a5a30'
        else:  # 바닥: 가로 나무 판자
            row = (y - 30) // 8
            off = 0 if row % 2 else 20
            if (y - 30) % 8 == 7 or (x + off) % 40 == 0:
                c = '#9a6a3a'
            else:
                c = '#d8a868' if (y - 30) % 8 == 0 else '#c89458'
        room[y, x] = (*rgb(c), 255)
# 창 두 개: 하늘과 구름
for wx in (30, 110):
    for y in range(6, 22):
        for x in range(wx - 10, wx + 10):
            edge = y in (6, 21) or x in (wx - 10, wx + 9) or x == wx or y == 13
            room[y, x] = (*rgb('#8a5a30' if edge else ('#ffffff' if (y < 11 and abs(x - wx + 4) < 3) else '#9ad8f8')), 255)
# 벽에 걸린 액자
for y in range(9, 19):
    for x in range(64, 96):
        edge = y in (9, 18) or x in (64, 95)
        room[y, x] = (*rgb('#c89a3a' if edge else ('#5ab84a' if y > 14 else '#ffd86a')), 255)
save(room, 'villa_room')

# ---------- 겨울 눈 덮개 ----------
INDOOR = {'bed', 'sofa', 'rug', 'bookshelf', 'fireplace', 'plant', 'floor_lamp', 'desk', 'wardrobe', 'piano', 'cat_bed', 'aquarium'}
for f in sorted(out.glob('furn_*.png')):
    name = f.stem[5:]
    if name.endswith('_snow') or name in INDOOR or '_v' in name[-3:]:
        continue
    im = Image.open(f).convert('RGBA')
    a = np.array(im.resize((im.width // 8, im.height // 8), Image.NEAREST))
    snow = np.zeros_like(a)
    h, w = a.shape[:2]
    for x in range(w):
        col = np.nonzero(a[:, x, 3] > 0)[0]
        if not len(col):
            continue
        top = col[0]
        # 맨 윗면에 두 줄: 흰 눈, 아래 한 줄은 그늘 (옆이 비어 있지 않은 넓은 면만)
        snow[top, x] = (255, 255, 255, 255)
        if top + 1 < h and a[top + 1, x, 3] > 0:
            snow[top + 1, x] = (220, 236, 255, 255)
        if top - 1 >= 0 and x % 3 != 1:
            snow[top - 1, x] = (255, 255, 255, 255)
    Image.fromarray(snow, 'RGBA').resize(im.size, Image.NEAREST).save(out / f'furn_{name}_snow.png', optimize=True)
print('ok')
