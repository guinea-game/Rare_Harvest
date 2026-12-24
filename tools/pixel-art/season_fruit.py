"""계절 과일 (희귀도 '계절'): 과일 그림 위에 계절 장식을 얹는다.

봄 꽃잎 · 여름 소다 · 가을 단풍 · 겨울 셔벗(체리·복숭아·살구·자두) / 꽁꽁 언(사과·귤·배·감·레몬).
기본 과일 그림(assets/pixel/{fruit}.png, 24px 를 8배)을 읽어 {fruit}_{season}.png 로 쓴다.

    python3 season_fruit.py ../../assets/pixel
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image

FRUITS = ('cherry', 'peach', 'apple', 'mandarin', 'apricot', 'plum', 'pear', 'persimmon', 'lemon')
SCALE = 8


def hexc(s):
    return np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], np.float32)


def load(path):
    a = np.array(Image.open(path).convert('RGBA'))
    return a[SCALE // 2::SCALE, SCALE // 2::SCALE].astype(np.float32)


def save(g, path):
    im = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8))
    im.resize((im.width * SCALE, im.height * SCALE), Image.NEAREST).save(path)


def ink(g):
    return (g[..., 3] > 0) & (g[..., :3].sum(-1) < 200)


def body(g):
    return (g[..., 3] > 0) & ~ink(g)


def tint(g, mask, color, k):
    g[mask, :3] = g[mask, :3] * (1 - k) + hexc(color) * k


def put(g, x, y, color):
    if 0 <= x < g.shape[1] and 0 <= y < g.shape[0]:
        g[y, x, :3] = hexc(color)
        g[y, x, 3] = 255


def stamp(g, x0, y0, rows, pal):
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch in pal:
                put(g, x0 + i, y0 + j, pal[ch])


def spring(g, fruit):
    """꽃잎: 분홍빛이 살짝 돌고 꽃잎이 흩날린다."""
    tint(g, body(g), '#ffc8dc', 0.18)
    petal = ['.p.', 'pPp', '.p.']
    for x, y in ((1, 1), (19, 2), (0, 17), (20, 19), (9, 20)):
        stamp(g, x, y, petal, {'p': '#ff9ec4', 'P': '#fff0f6'})
    flower = ['.p.p.', 'ppppp', '.pYp.', 'ppppp', '.p.p.']
    stamp(g, 15 if fruit != 'apple' else 2, 9 if fruit != 'apple' else 7, flower, {'p': '#ffb8d4', 'Y': '#ffd23a'})


def summer(g, fruit):
    """소다: 시원한 빛이 돌고 탄산 방울이 올라온다."""
    tint(g, body(g), '#c8f4ff', 0.1)
    small = ['.b.', 'bWb', '.b.']
    big = ['.bb.', 'bWcb', 'bccb', '.bb.']
    pal = {'b': '#5cc8f0', 'W': '#ffffff', 'c': '#d8f6ff'}
    for x, y in ((0, 3), (20, 5), (19, 19)):
        stamp(g, x, y, big, pal)
    for x, y in ((1, 12), (21, 12), (3, 20)):
        stamp(g, x, y, small, pal)
    for x, y in ((21, 1), (10, 3), (1, 21)):
        put(g, x, y, '#ffffff')


def autumn(g, fruit):
    """단풍: 노을빛으로 물들고 단풍잎이 한 장 붙는다."""
    tint(g, body(g), '#e8742a', 0.26)
    leaf = ['...r...', '.r.r.r.', '.rrRrr.', 'rrrRrrr', '.rrRrr.', '..rRr..', '...k...', '...k...']
    stamp(g, 16, 0, leaf, {'r': '#e8401c', 'R': '#ffb23a', 'k': '#7a3a1c'})
    for x, y in ((1, 2), (3, 19), (20, 20)):
        stamp(g, x, y, ['o.', 'oo'], {'o': '#ffa43a'})


def winter(g, fruit):
    """셔벗(체리·복숭아): 파스텔로 바래고 서리가 앉는다. 꽁꽁 언(사과·귤): 얼음에 갇히고 고드름이 달린다."""
    b, k = body(g), ink(g)
    ys, xs = np.nonzero(g[..., 3] > 0)
    if fruit in ('cherry', 'peach', 'apricot', 'plum'):
        tint(g, b, '#fff4f8', 0.42)
        for y, x in zip(ys, xs):
            if b[y, x] and (x * 3 + y * 5) % 11 == 0:
                put(g, x, y, '#ffffff')
        tint(g, k, '#8a5a78', 0.5)
        scoop = ['.ww.', 'wwww']
        stamp(g, 3, 0, scoop, {'w': '#ffffff'})
    else:
        tint(g, b, '#e4f6ff', 0.5)
        tint(g, k, '#3a6a9a', 0.7)
        # 얼음 겉면: 그림 둘레 한 칸 밖을 옅은 얼음색으로 감싼다.
        a = g[..., 3] > 0
        ring = np.zeros_like(a)
        ring[1:] |= a[:-1]
        ring[:-1] |= a[1:]
        ring[:, 1:] |= a[:, :-1]
        ring[:, :-1] |= a[:, 1:]
        for y, x in zip(*np.nonzero(ring & ~a)):
            g[y, x] = [*hexc('#a8dcf4'), 200]
        # 고드름: 아래쪽 가장자리에서 세 줄.
        bottom = ys.max()
        for x, n in ((xs.min() + 4, 3), ((xs.min() + xs.max()) // 2, 2), (xs.max() - 4, 3)):
            top = max(y for y in range(24) if g[y, x, 3] > 0) if (g[:, x, 3] > 0).any() else bottom
            for j in range(1, n + 1):
                if top + j < 24:
                    put(g, x, top + j, '#dff6ff' if j < n else '#ffffff')
        for x, y in ((4, 6), (18, 11), (8, 14)):
            put(g, x, y, '#ffffff')
    flake = ['.w.', 'w.w', '.w.']
    for x, y in ((0, 0), (21, 21), (21, 0)):
        stamp(g, x, y, flake, {'w': '#ffffff'})


SEASONS = {'spring': spring, 'summer': summer, 'autumn': autumn, 'winter': winter}


def main():
    out = Path(sys.argv[1])
    src = Path(sys.argv[2]) if len(sys.argv) > 2 else out
    for f in FRUITS:
        for name, fx in SEASONS.items():
            g = load(src / f'{f}.png')
            fx(g, f)
            save(g, out / f'{f}_{name}.png')


if __name__ == '__main__':
    main()
