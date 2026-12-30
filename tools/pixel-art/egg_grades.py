"""자수정 가지 · 밤하늘 가지를 24px 칸에 직접 찍는다 (벡터 → 픽셀 변환에서 잔무늬가 뭉개져 일반 가지와 구분이 안 됐다).
python egg_grades.py <assets/pixel dir>   — 일반 가지 eggplant.png 의 테두리 · 꼭지 · 얼굴을 그대로 쓰고 몸 색만 새로 칠한다.
pixelize.py 를 다시 돌리면 덮어써지므로 그 뒤에 돌린다 (build.sh).
"""
import sys
from pathlib import Path
from PIL import Image

N, K = 24, 8
hexc = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
OUT = hexc('#4a2a2c')
EYE, CHEEK = hexc('#3a1e26'), hexc('#f78fa4')


def load(assets):
    im = Image.open(Path(assets) / 'eggplant.png').convert('RGBA').resize((N, N), Image.NEAREST)
    return [[im.getpixel((x, y)) for x in range(N)] for y in range(N)]


def body(g):
    """몸 칸: 보랏빛 (꼭지 초록 · 테두리 · 얼굴 빼고)."""
    out = set()
    for y in range(N):
        for x in range(N):
            r, gg, b, a = g[y][x]
            if a and b > gg + 30 and b > 120 and g[y][x] not in (EYE, CHEEK):
                out.add((x, y))
    return out


def save(g, assets, name, ring=None):
    im = Image.new('RGBA', (N, N))
    for y in range(N):
        for x in range(N):
            im.putpixel((x, y), g[y][x])
    if ring:  # 테두리 바깥 한 줄 은은한 빛
        base = im.copy()
        for y in range(N):
            for x in range(N):
                if base.getpixel((x, y))[3]:
                    continue
                if any(0 <= x + dx < N and 0 <= y + dy < N and base.getpixel((x + dx, y + dy))[3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    im.putpixel((x, y), hexc(ring))
    im.resize((N * K, N * K), Image.NEAREST).save(Path(assets) / f'{name}.png', optimize=True)


def plus(g, x, y, c, core=None):
    for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
        if 0 <= x + dx < N and 0 <= y + dy < N:
            g[y + dy][x + dx] = hexc(core if core and not (dx or dy) else c)


def amethyst(assets):
    g = load(assets)
    B = body(g)
    xs = [x for x, _ in B]
    ys = [y for _, y in B]
    x0, y0 = min(xs), min(ys)
    for x, y in B:
        u, v = x - x0, y - y0
        # 보석처럼 깎인 면: 왼쪽 위 밝은 면 · 가운데 · 오른쪽 어두운 면 · 아래 면
        if u + v < 7:
            c = '#dcbcff'
        elif u - v > 3:
            c = '#8a4ed0'
        elif v > 9:
            c = '#5e2aa0' if u > 6 else '#7a40c0'
        elif u > 7:
            c = '#9a5ee0'
        else:
            c = '#b884f0'
        g[y][x] = hexc(c)
    # 면 사이 반짝이는 모서리 · 왼쪽 위 흰 광택
    for x, y in B:
        u, v = x - x0, y - y0
        if u + v == 7 and v < 9:
            g[y][x] = hexc('#f4e8ff')
    for x, y in ((x0 + 1, y0 + 3), (x0 + 1, y0 + 4), (x0 + 2, y0 + 3)):
        if (x, y) in B:
            g[y][x] = hexc('#ffffff')
    # 오른쪽 아래 자수정 결정 두 기둥 (뾰족한 끝, 왼쪽 밝은 면 · 오른쪽 어두운 면)
    pal = {'O': OUT, 'L': hexc('#ecdcff'), 'M': hexc('#b47ee8'), 'D': hexc('#7a40c0'), 'W': hexc('#ffffff')}
    tall = ['.OO.', 'OWDO', 'OLDO', 'OLDO', 'OLDO', 'OMDO', 'OMDO', 'OMDO', 'OOOO']
    small = ['.O.', 'OWO', 'OLO', 'OMO', 'OOO']
    for rows, (ox, oy) in ((tall, (19, 13)), (small, (17, 17))):
        for j2, row in enumerate(rows):
            for i2, ch in enumerate(row):
                if ch != '.':
                    g[oy + j2][ox + i2] = pal[ch]
    plus(g, 3, 9, '#ffffff')
    plus(g, 21, 5, '#ffffff')
    save(g, assets, 'eggplant_top', ring='#efe2ff')


def night(assets):
    g = load(assets)
    B = body(g)
    ys = [y for _, y in B]
    y0, y1 = min(ys), max(ys)
    right = {(x, y) for x, y in B if (x + 1, y) not in B}
    for x, y in B:
        v = y - y0
        c = '#5a3aa0' if y >= y1 - 1 else '#3a2e86' if v >= 9 else '#22205e'
        if (x, y) in right:
            c = '#16143e'
        g[y][x] = hexc(c)
    # 은하수: 몸 위쪽을 가로지르는 옅은 띠
    for x, y in ((9, 10), (10, 10), (11, 10), (12, 11), (13, 11), (14, 11), (15, 12), (16, 12)):
        if (x, y) in B:
            g[y][x] = hexc('#3e3c96')
    # 큰 노란 초승달 (왼쪽, 얼굴 옆)
    for (x, y), c in {(9, 11): '#ffe36e', (8, 12): '#ffe36e', (9, 12): '#fff6c4', (7, 13): '#ffe36e', (8, 13): '#fff6c4',
                      (7, 14): '#ffe36e', (8, 14): '#fff6c4', (8, 15): '#ffe36e', (9, 16): '#ffe36e'}.items():
        if (x, y) in B:
            g[y][x] = hexc(c)
    # 별
    for (x, y), c in {(16, 11): '#ffe36e', (15, 12): '#ffe36e', (16, 12): '#ffffff', (17, 12): '#ffe36e', (16, 13): '#ffe36e',
                      (12, 10): '#ffffff', (11, 19): '#fff6c4', (14, 20): '#ffffff', (16, 18): '#c8d0ff', (13, 13): '#c8d0ff'}.items():
        if (x, y) in B or (x, y) in right:
            g[y][x] = hexc(c)
    plus(g, 3, 7, '#ffe36e', core='#fff6c4')
    plus(g, 21, 9, '#e6e0ff')
    save(g, assets, 'night_eggplant')


if __name__ == '__main__':
    amethyst(sys.argv[1])
    night(sys.argv[1])
