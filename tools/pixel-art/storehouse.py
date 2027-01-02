"""창고 안 (들어가는 화면) 그림: 장소마다 이어 붙이는 벽과 빈 상자 (나무 상자 · 얼음 상자 · 바구니).

상자 속 작물은 게임이 작물 그림을 그대로 얹는다 (StoreRoom.tsx).
  python3 storehouse.py  →  ../../assets/pixel/store_wall_{farm,orchard,fishery,ranch,etc}.png, store_box_{crate,ice,basket}.png
"""
import os
import random
import sys

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
PIX = os.path.join(HERE, '..', '..', 'assets', 'pixel')


def hexc(h, a=255):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


# 장소마다: 벽 · 바닥 나무 색 (밝게 → 어둡게), 벽 재질, 쌓을 것.
PLACES = {
    'farm': dict(wall=['#c8925a', '#b47e4a', '#9a6a3c', '#6e4826'], floor=['#8a5e36', '#74492a', '#5a381e'], kind='plank'),
    'orchard': dict(wall=['#d8a86a', '#c4925a', '#a87a48', '#7a5430'], floor=['#9a6e40', '#80582f', '#633f20'], kind='plank'),
    'fishery': dict(wall=['#8aa4b4', '#7690a2', '#5e788c', '#3e5266'], floor=['#6a7a86', '#56646e', '#414c56'], kind='plank'),
    'ranch': dict(wall=['#c8604a', '#b0503c', '#8e3e2e', '#5e2a20'], floor=['#8a6a40', '#725630', '#574020'], kind='plank'),
    'etc': dict(wall=['#a49a8c', '#8c8276', '#72685e', '#4e463e'], floor=['#7a6a58', '#645646', '#4a3e32'], kind='stone'),
}

# ---------- 창고 안 (들어가는 화면): 이어 붙이는 벽 · 빈 상자 · 선반 ----------
TK = 4  # 키우는 배율


def wall_tile(place):
    """세로로 이어지는 벽 한 장 (가로 64 · 세로 64 픽셀, 위아래 · 양옆이 이어진다)."""
    p = PLACES[place]
    rnd = random.Random('wall' + place)
    im = Image.new('RGBA', (64, 64))
    d = ImageDraw.Draw(im)
    wl = [hexc(c) for c in p['wall']]
    if p['kind'] == 'plank':
        for i, x in enumerate(range(0, 64, 8)):
            tone = wl[[0, 1, 1, 2, 1, 0, 2, 1][i]]
            d.rectangle((x, 0, x + 7, 63), fill=tone)
            d.line((x, 0, x, 63), fill=wl[3])
            for _ in range(3):
                gy = rnd.randrange(0, 60)
                d.line((x + 3, gy, x + 3, gy + rnd.randrange(3, 7)), fill=wl[2])
            if rnd.random() < 0.35:
                ky = rnd.randrange(4, 58)
                d.rectangle((x + 4, ky, x + 5, ky + 1), fill=wl[3])
    else:
        for row, y in enumerate(range(0, 64, 8)):
            off = 0 if row % 2 == 0 else 8
            for x in range(-off, 64, 16):
                tone = wl[rnd.choice([0, 1, 1, 2])]
                d.rectangle((x, y, x + 15, y + 7), fill=tone)
                d.line((x, y + 7, x + 15, y + 7), fill=wl[3])
                d.line((x + 15, y, x + 15, y + 7), fill=wl[3])
                d.point((x + 1, y + 1), fill=wl[0])
    return im.resize((64 * TK, 64 * TK), Image.NEAREST)


def box(kind):
    """빈 상자 (앞면). 위쪽 3픽셀은 안이 비쳐 어둡다. 가로 30 · 세로 17 픽셀."""
    im = Image.new('RGBA', (30, 17))
    d = ImageDraw.Draw(im)
    if kind == 'basket':
        c = [hexc('#e0b070'), hexc('#c89452'), hexc('#8a5e2e'), hexc('#5a3a1a')]
        d.rectangle((1, 2, 28, 16), fill=c[1], outline=c[3])
        for y in range(4, 16, 3):
            for x in range(2, 28, 4):
                d.line((x + (y // 3) % 2 * 2, y, x + 1 + (y // 3) % 2 * 2, y), fill=c[0])
            d.line((2, y + 1, 27, y + 1), fill=c[2])
        d.rectangle((0, 1, 29, 3), fill=c[2], outline=c[3])
        d.line((1, 1, 28, 1), fill=c[0])
    else:
        ice = kind == 'ice'
        c = [hexc('#c89258'), hexc('#a8733e'), hexc('#7a4e26'), hexc('#4a2c14')] if not ice else [hexc('#b8ccd8'), hexc('#94aab8'), hexc('#6a8090'), hexc('#3e4e5a')]
        d.rectangle((0, 1, 29, 16), fill=c[1], outline=c[3])
        for y in (5, 10):
            d.line((1, y, 28, y), fill=c[2])
        for y in (2, 6, 11):
            d.line((3, y, 26, y), fill=c[0])
        d.rectangle((1, 1, 3, 15), fill=c[2])
        d.rectangle((26, 1, 28, 15), fill=c[2])
        d.line((1, 1, 28, 1), fill=c[0])
        if ice:
            d.rectangle((4, 0, 25, 1), fill=hexc('#e8f6fc'))
    return im.resize((30 * TK, 17 * TK), Image.NEAREST)


def room_parts(out):
    for place in PLACES:
        wall_tile(place).save(os.path.join(out, f'store_wall_{place}.png'), optimize=True)
    for kind in ('crate', 'ice', 'basket'):
        box(kind).save(os.path.join(out, f'store_box_{kind}.png'), optimize=True)
    print('store room parts')


if __name__ == '__main__':
    room_parts(sys.argv[1] if len(sys.argv) > 1 else PIX)
