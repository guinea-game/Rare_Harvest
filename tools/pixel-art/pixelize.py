"""도안(JSON) → 픽셀 스프라이트 PNG.  python pixelize.py <vectors.json> <out dir> <work dir>

1. Chrome 으로 도안을 안티앨리어싱 없이 크게 찍고, 격자 한 칸마다 가장 많이 차지한 색 하나를 고른다.
2. 바깥 테두리는 항상 1px 잉크로 닫고, 왼쪽 위 밝은 단계 · 오른쪽 아래 어두운 단계를 한 px 씩 넣는다.
3. 얼굴 · 반짝임 · 후광은 px 단위 도장으로 찍는다.
expo-image 에는 최근접 확대가 없어서, PNG 는 정수배(SCALE)로 미리 키워 저장한다.
"""
import colorsys, json, math, os, re, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image

import high_tiers

CHROME = os.environ.get('CHROME', 'C:/Program Files/Google/Chrome/Application/chrome.exe')
INK_IN = (0x7a, 0x4b, 0x3a)
INK = (0x4a, 0x2a, 0x2c)
EYE = (0x3a, 0x1e, 0x26)
BLUSH = (0xf7, 0x8f, 0xa4)
SCALE = 8
OVER = 16  # 격자 한 칸을 몇 px 로 찍을지


def raster(jobs, work):
    """[(svg, n)] → n*OVER px 이미지 목록. 색을 섞지 않도록 crispEdges 로 한 장에 몰아 찍는다."""
    size = max(n for _, n in jobs) * OVER
    cols = 10
    rows = math.ceil(len(jobs) / cols)
    cells = ''.join(
        f'<div style="position:absolute;left:{(i % cols) * size}px;top:{(i // cols) * size}px;width:{n * OVER}px;height:{n * OVER}px">'
        + re.sub(r'<!--.*?-->', '', svg).replace('<svg ', f'<svg width="{n * OVER}" height="{n * OVER}" shape-rendering="crispEdges" ', 1).replace('id="', f'id="j{i}').replace('url(#', f'url(#j{i}')
        + '</div>'
        for i, (svg, n) in enumerate(jobs)
    )
    html, png = work / 'sheet.html', work / 'sheet.png'
    html.write_text(f'<!doctype html><body style="margin:0;background:transparent">{cells}', encoding='utf-8')
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
                    '--default-background-color=00000000', f'--window-size={cols * size},{rows * size}', f'--screenshot={png}', html.as_uri()],
                   check=True, capture_output=True)
    sheet = np.array(Image.open(png).convert('RGBA'))
    return [sheet[(i // cols) * size:(i // cols) * size + n * OVER, (i % cols) * size:(i % cols) * size + n * OVER] for i, (_, n) in enumerate(jobs)]


def vote(im, n):
    """칸마다 대표색. 잉크 선은 얇아도 형태를 나누므로 조금 더 쳐준다."""
    out = np.zeros((n, n, 4), np.uint8)
    for y in range(n):
        for x in range(n):
            cell = im[y * OVER:(y + 1) * OVER, x * OVER:(x + 1) * OVER].reshape(-1, 4)
            solid = cell[cell[:, 3] > 127]
            if len(solid) < OVER * OVER * 0.5:
                continue
            cols, cnt = np.unique(solid[:, :3], axis=0, return_counts=True)
            w = cnt.astype(float)
            w[(np.abs(cols.astype(int) - INK_IN).sum(1) < 6)] *= 1.15
            out[y, x] = (*cols[w.argmax()], 255)
    return out


def shift(c, up):
    """한 단계 밝게(노란 쪽으로) / 어둡게(보랏빛 쪽으로)."""
    h, l, s = colorsys.rgb_to_hls(*(v / 255 for v in c))
    target = 1 / 6 if up else 0.78
    d = ((target - h + 0.5) % 1) - 0.5
    h = (h + max(-0.035, min(0.035, d))) % 1
    l = min(0.97, l + (1 - l) * 0.42) if up else l * 0.8
    return tuple(round(v * 255) for v in colorsys.hls_to_rgb(h, l, s))


def finish(g):
    n = len(g)
    solid = np.pad(g[:, :, 3] > 0, 1)
    ink = np.zeros((n, n), bool)
    edge = np.zeros((n, n), bool)
    for y in range(n):
        for x in range(n):
            if not solid[y + 1, x + 1]:
                continue
            ink[y, x] = np.abs(g[y, x, :3].astype(int) - INK_IN).sum() < 6
            edge[y, x] = not (solid[y, x + 1] and solid[y + 2, x + 1] and solid[y + 1, x] and solid[y + 1, x + 2])
    # 잉크 없이 그린 가는 선(햇살 · 김 · 번개)은 속이 없는 가장자리 — 검게 칠하지 않고 제 색을 남긴다.
    core = np.pad(~edge & (g[:, :, 3] > 0), 1)
    near = np.zeros((n, n), bool)
    for dy in (0, 1, 2):
        for dx in (0, 1, 2):
            near |= core[dy:dy + n, dx:dx + n]
    dark = ink | (edge & near)
    out = g.copy()
    at = lambda m, y, x: 0 <= y < n and 0 <= x < n and m[y, x]
    for y in range(n):
        for x in range(n):
            if not g[y, x, 3]:
                continue
            if dark[y, x]:
                out[y, x, :3] = INK
                continue
            c = tuple(int(v) for v in g[y, x, :3])
            lo = at(dark, y + 1, x) or at(dark, y, x + 1)
            hi = at(dark, y - 1, x) or at(dark, y, x - 1)
            if lo and not hi:
                out[y, x, :3] = shift(c, False)
            elif hi and not lo and at(dark, y - 1, x):
                out[y, x, :3] = shift(c, True)
    return out


def put(g, x, y, c, under=False):
    n = len(g)
    if 0 <= x < n and 0 <= y < n and not (under and g[y, x, 3]):
        g[y, x] = (*c, 255)


def stamp_face(g, cx, cy, k):
    n = len(g)
    u = n / 100
    y = round(cy * u - 0.5)
    if k >= 0.75 and n >= 22:
        l, r = round(cx * u) - 3, round(cx * u) + 2
        for x in (l, r):
            put(g, x, y - 1, EYE)
            put(g, x, y, EYE)
        for x in (l - 1, r + 1):
            put(g, x, y + 1, BLUSH)
        put(g, l + 2, y + 1, EYE)
        put(g, r - 2, y + 1, EYE)
    elif k >= 0.5:
        l, r = round(cx * u) - 2, round(cx * u) + 1
        put(g, l, y, EYE)
        put(g, r, y, EYE)
        put(g, l + 1, y + 1, EYE)
        put(g, r - 1, y + 1, EYE)
    else:
        l = round(cx * u) - 1
        put(g, l, y, EYE)
        put(g, l + 2, y, EYE)


def hexc(s):
    return tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))


def stamp_eye(g, cx, cy):
    """물고기 점 눈: 2x2 짙은 점에 왼쪽 위 한 칸 하이라이트."""
    n = g.shape[0]
    x, y = int(cx * n / 100), int(cy * n / 100)
    for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
        put(g, x + dx, y + dy, EYE)
    put(g, x, y, (0xff, 0xff, 0xff))


def stamp_spark(g, x, y, s, fill):
    u = len(g) / 100
    px, py = int(x * u), int(y * u)
    put(g, px, py, (255, 255, 255), True)
    if s >= 5:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            put(g, px + dx, py + dy, hexc(fill), True)


def stamp_aura(g, fill):
    """후광: 실루엣 바깥으로 1px 은 꽉 찬 빛, 그다음 1px 은 바둑판."""
    n = len(g)
    solid = g[:, :, 3] > 0
    c = hexc(fill)
    for y in range(n):
        for x in range(n):
            if solid[y, x]:
                continue
            d = min((abs(y - j) + abs(x - i) for j in range(max(0, y - 2), min(n, y + 3)) for i in range(max(0, x - 2), min(n, x + 3)) if solid[j, i]), default=9)
            if d == 1 or (d == 2 and (x + y) % 2 == 0):
                g[y, x] = (*c, 255)


def build(svg, im, n):
    g = finish(vote(im, n))
    for m in re.finditer(r'<!--face (\S+) (\S+) (\S+)-->', svg):
        stamp_face(g, *(float(v) for v in m.groups()))
    for m in re.finditer(r'<!--eye (\S+) (\S+)-->', svg):
        stamp_eye(g, *(float(v) for v in m.groups()))
    for m in re.finditer(r'<!--aura (\S+) \S+ \S+-->', svg):
        stamp_aura(g, m.group(1))
    for m in re.finditer(r'<!--spark (\S+) (\S+) (\S+) (\S+)-->', svg):
        x, y, s, f = m.groups()
        stamp_spark(g, float(x), float(y), float(s), f)
    return g


def save(g, path, scale=SCALE):
    Image.fromarray(g, 'RGBA').resize((g.shape[1] * scale, g.shape[0] * scale), Image.NEAREST).quantize(255, method=Image.Quantize.FASTOCTREE).save(path, optimize=True)


# ---------- 신화 · 천계 · 태초 · 히든(럭키 · 인연): 18px 로 다시 찍은 작물 + 24px 등급 장식 ----------

CROPS = ['potato', 'wheat', 'turnip', 'carrot', 'pumpkin', 'strawberry', 'corn', 'tomato', 'eggplant', 'sweetpotato', 'watermelon', 'grape', 'melon', 'ginseng', 'chili', 'pineapple', 'dragonfruit', 'saffron', 'cherry', 'peach', 'apple', 'mandarin', 'apricot', 'plum', 'pear', 'persimmon', 'lemon', 'carp', 'trout', 'salmon', 'smelt', 'merfish', 'seadrake', 'goldfish', 'catfish', 'eel', 'puffer', 'seahorse', 'jellyfish', 'octopus', 'ray', 'angler', 'sunfish', 'shark', 'mermaid', 'milk', 'wool', 'goatmilk', 'mane', 'feather']


def ring(g, r0, r1, pick, cy=12):
    for y in range(24):
        for x in range(24):
            d = math.hypot(x + 0.5 - 12, y + 0.5 - cy)
            if r0 <= d < r1:
                c = pick(d, math.atan2(y + 0.5 - cy, x + 0.5 - 12), x, y)
                if c:
                    g[y, x] = (*c, 255)


def tier(name, crop, crop_id=None, full=None):
    # 신화 · 천계 · 태초는 작물마다 다른 이야기 그림 (high_tiers.py): 일반 그림 (24px) 을 그대로 바탕으로 다시 칠한다. 없는 작물만 아래 기본 원판.
    own = high_tiers.draw(name, crop_id, full) if crop_id and full is not None else None
    if own is not None:
        return own
    g = np.zeros((24, 24, 4), np.uint8)
    front = []
    if name == 'mythic':
        ring(g, 0, 12, lambda d, a, x, y: INK if d > 11 else hexc('#7a52d0') if d > 9.6 else hexc('#4a3396') if (y < 10 or d < 8) else hexc('#38256f'))
        for x, y, c in ((4, 6, '#fff6c4'), (19, 5, '#fff6c4'), (20, 16, '#ffffff'), (3, 15, '#c9a8ff'), (6, 20, '#ffffff'), (17, 21, '#c9a8ff')):
            put(g, x, y, hexc(c))
        front = [(x, round(15.5 + 4.5 * math.sqrt(max(0, 1 - ((x - 11.5) / 12.2) ** 2)) - (x - 11.5) * 0.12), '#d9beff') for x in range(24)]
    elif name == 'celestial':
        ring(g, 0, 11.5, lambda d, a, x, y: hexc('#fff3c0') if d < 9 else hexc('#ffe48a') if (d < 10 or (x + y) % 2) else None, 13)
        for side in (-1, 1):
            for j, (w, yy) in enumerate(((5, 9), (6, 11), (5, 13), (3, 15))):
                for i in range(w + 1):
                    x = 11 + (side > 0) + side * (6 + i)
                    for dy in (0, 1):
                        put(g, x, yy + dy, (0x8a, 0xb6, 0xe0) if i == w or (dy == 1 and j == 3) else (255, 255, 255))
        front = [(x, 0, '#ffd23a') for x in range(8, 16)] + [(x, 2, '#e8a41e') for x in range(8, 16)] + [(7, 1, '#ffd23a'), (16, 1, '#e8a41e')]
    elif name == 'lucky':  # 럭키 (777번 수확): 네잎클로버 같은 초록 원판 + 금빛 테 + 빨간 7 패
        ring(g, 0, 11.5, lambda d, a, x, y: INK if d > 10.6 else (hexc('#ffd23a') if int((a + math.pi) / (math.pi / 10)) % 2 else hexc('#e8a41e')) if d > 9.4 else hexc('#46b866') if d > 7.6 or (x + y) % 4 == 0 and d > 6 else hexc('#e4f8cc'))
        for cx, cy in ((12, 3), (4, 11), (20, 11)):  # 잎 세 장이 원판 밖으로 살짝
            for dx, dy in ((0, 0), (-1, 0), (1, 0), (0, -1)):
                put(g, cx + dx, cy + dy, hexc('#5fd07a'))
        for x, y, c in ((3, 4, '#fff6c4'), (21, 4, '#ffffff'), (2, 19, '#fff6c4')):
            put(g, x, y, hexc(c))
        # 오른쪽 아래 금패에 굵은 빨간 7
        badge = ['########', '#yyyyyy#', '#yrrrry#', '#yyyyry#', '#yyyrry#', '#yyyryy#', '#yyrryy#', '#yyryyy#', '########']
        front = [(16 + i, 15 + j, {'#': '#4a2a2c', 'y': '#ffd23a', 'r': '#e8283a'}[ch]) for j, row in enumerate(badge) for i, ch in enumerate(row)]
    elif name == 'bond':  # 히든 (3220번 수확): 밤하늘 원판을 붉은 실이 감고, 오른쪽 위에 매듭 리본
        ring(g, 0, 11.5, lambda d, a, x, y: INK if d > 10.6 else (hexc('#ff4d6d') if (x + y) % 3 else hexc('#c22848')) if d > 9.4 else hexc('#2c3170') if d > 6.5 or y < 9 else hexc('#3e4694'))
        for x, y, c in ((6, 4, '#ffffff'), (12, 2, '#fff6c4'), (4, 13, '#c9d0ff'), (8, 8, '#c9d0ff'), (19, 13, '#ffffff')):
            put(g, x, y, hexc(c))
        bow = ['.##...##.', '#rr#.#rr#', '#rrr#rrr#', '#rr#k#rr#', '.##.#.##.', '...#r#...', '..#r#r#..', '..##.##..']
        front = [(14 + i, j, {'#': '#4a2a2c', 'r': '#ff4d6d', 'k': '#c22848'}[ch]) for j, row in enumerate(bow) for i, ch in enumerate(row) if ch != '.']
    else:
        bands = ['#ff7f7f', '#ffb85a', '#ffe36e', '#92dc80', '#7cc0ff', '#b894ff']
        ring(g, 0, 12, lambda d, a, x, y: hexc('#fff6e0') if d < 7.5 else hexc(bands[min(5, int((10.5 - d) / 0.5))]) if d < 10.5 else hexc('#ffb63a') if int((a + math.pi) / (math.pi / 8)) % 2 == 0 else None, 13)
        crown = ['#..#..#', '##.#.##', '#######', '#######']
        front = [(8 + x + (x > 3), y, '#ffd23a' if y < 3 else '#e8961e') for y, row in enumerate(crown) for x, ch in enumerate(row) if ch == '#'] + [(12, y, '#ffd23a' if y < 3 else '#ff5a6a') for y in (0, 1, 2, 3)]
    for y in range(18):
        for x in range(18):
            if crop[y, x, 3]:
                g[y + (3 if name == 'mythic' else 5), x + 3] = crop[y, x]
    for x, y, c in front:
        put(g, x, y, hexc(c))
    return g


def main():
    src, out, work = json.load(open(sys.argv[1], encoding='utf-8')), Path(sys.argv[2]), Path(sys.argv[3])
    out.mkdir(parents=True, exist_ok=True)
    work.mkdir(parents=True, exist_ok=True)
    jobs = [(k, s, 24) for k, s in src['sprites'].items()] + [(f'icon_{k}', s, 24 if k == 'moon' else 12 if k in ('heart', 'lock', 'lock_open', 'drag') else 16) for k, s in src['icons'].items()]
    jobs += [(f'{c}@18', src['sprites'][c], 18) for c in CROPS]
    done = {}
    for (name, s, n), im in zip(jobs, raster([(s, n) for _, s, n in jobs], work)):
        done[name] = build(s, im, n)
        if '@' not in name:
            save(done[name], out / f'{name}.png')
    for c in CROPS:
        for t in ('mythic', 'celestial', 'primordial', 'lucky', 'bond'):
            done[f'{c}_{t}'] = tier(t, done[f'{c}@18'], c, done[c])
            save(done[f'{c}_{t}'], out / f'{c}_{t}.png')
    # 눈으로 확인할 모음 (작업 폴더에만)
    names = [k for k in done if '@' not in k]
    sheet = Image.new('RGBA', (16 * 108, math.ceil(len(names) / 16) * 108), (150, 190, 110, 255))
    for i, k in enumerate(names):
        im = Image.fromarray(done[k], 'RGBA')
        im = im.resize((im.width * 4, im.height * 4), Image.NEAREST)
        sheet.alpha_composite(im, ((i % 16) * 108 + 6, (i // 16) * 108 + 6))
    sheet.save(work / 'contact.png')
    print(len(names), 'sprites →', out)


main()
