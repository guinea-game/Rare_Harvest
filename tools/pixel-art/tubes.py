"""공방 유리관 (16×40px) 과 번개 (가로 24×14 · 세로 12×34, 4장씩).  python tubes.py <assets/pixel> [work dir]

유리관 안에 재료 하나가 떠 있고, 관 사이 · 관 안으로 번개가 빠지직 튄다 (src/components/Alchemy.tsx).
유리는 반투명 px, 위 · 아래는 구리 띠를 두른 쇠 마개 (전극).
"""
import random
import sys
from pathlib import Path
from PIL import Image

OUT = Path(sys.argv[1])
SCALE = 8


def hx(c, a=255):
    return tuple(bytes.fromhex(c)) + (a,)


def tube():
    W, H = 16, 40
    im = Image.new('RGBA', (W, H))
    put = lambda x, y, c, a=255: im.putpixel((x, y), hx(c, a))
    # 위 전극 · 마개 (y 0~6)
    for y in range(0, 3):
        for x in range(6, 10):
            put(x, y, '9aa4b4' if x < 8 else '6a7284')
    for y in range(3, 7):
        for x in range(2, 14):
            band = y == 5
            c = ('e8a050' if x < 8 else 'b0703a') if band else ('c8d0dc' if x < 6 else '9aa4b4' if x < 11 else '6a7284')
            put(x, y, '4a3a44' if x in (2, 13) else c)
    # 유리 몸통 (y 7~33): 가장자리 진하게, 가운데 거의 투명, 왼쪽에 흰 반짝 줄
    for y in range(7, 34):
        for x in range(3, 13):
            if x in (3, 12):
                put(x, y, '8ad0e8', 230)
            elif x == 4 and 9 < y < 28:
                put(x, y, 'ffffff', 200)
            elif x == 5 and 11 < y < 16:
                put(x, y, 'ffffff', 150)
            else:
                put(x, y, 'c8f0ff', 55 if x < 11 else 80)
    # 아래 마개 (y 34~39)
    for y in range(34, 40):
        for x in range(2, 14):
            band = y == 35
            c = ('e8a050' if x < 8 else 'b0703a') if band else ('c8d0dc' if x < 6 else '9aa4b4' if x < 11 else '6a7284')
            put(x, y, '4a3a44' if x in (2, 13) or y == 39 else c)
    return im


def bolt(w, h, vertical, seed):
    """지그재그 번개: 흰 심 + 하늘색 · 보라 테."""
    rnd = random.Random(seed)
    im = Image.new('RGBA', (w, h))
    pts = []
    L = h if vertical else w
    M = w if vertical else h
    c = M // 2
    for t in range(L):
        c = max(2, min(M - 3, c + rnd.choice((-1, -1, 0, 1, 1))))
        pts.append((c, t) if vertical else (t, c))
    glow = set()
    for x, y in pts:
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                glow.add((x + dx, y + dy))
    for x, y in glow:
        if 0 <= x < w and 0 <= y < h:
            im.putpixel((x, y), hx('6ad8ff' if rnd.random() < 0.8 else 'b48aff', 220))
    for x, y in pts:
        im.putpixel((x, y), hx('ffffff'))
    # 곁가지 하나
    bx, by = pts[rnd.randrange(3, L - 3)]
    for k in range(1, 4):
        x, y = (bx + rnd.choice((-1, 1)) * k, by + k) if vertical else (bx + k, by + rnd.choice((-1, 1)) * k)
        if 0 <= x < w and 0 <= y < h:
            im.putpixel((x, y), hx('e8f8ff'))
    return im


def save(name, im):
    im = im.resize((im.width * SCALE, im.height * SCALE), Image.NEAREST)
    im.save(OUT / f'{name}.png', optimize=True)
    if len(sys.argv) > 2:
        im.save(Path(sys.argv[2]) / f'{name}.png')


save('tube', tube())
for name, (w, h, v) in {'bolt_h': (24, 14, False), 'bolt_v': (12, 34, True)}.items():
    strip = Image.new('RGBA', (w * 4, h))
    for i in range(4):
        strip.alpha_composite(bolt(w, h, v, i * 7 + (3 if v else 1)), (i * w, 0))
    save(name, strip)
print('tube + bolts →', OUT)
