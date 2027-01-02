"""고유 등급 (작물 · 과일 · 물고기마다 하나) 그림.  python signature.py <assets/pixel> [work dir]

기본 그림(24px)을 읽어 살의 색을 그 품종의 색띠로 다시 칠하고 (명암 단계는 그대로), 그 품종만의 무늬를 얹는다.
테두리 · 눈 · 볼은 기본 그림 그대로 쓴다 (quirks.py 와 같은 방식). 옷이나 소품은 입히지 않는다.
"""
import sys
import random
from pathlib import Path
from PIL import Image

OUT = Path(sys.argv[1])
N, SCALE = 24, 8


def lum(c):
    r, g, b = (int(c[i:i + 2], 16) for i in (0, 2, 4))
    return (0.3 * r + 0.59 * g + 0.11 * b) / 255


def is_green(c):
    r, g, b = (int(c[i:i + 2], 16) for i in (0, 2, 4))
    return g > r + 12 and g > b + 12


def load(name):
    im = Image.open(OUT / f'{name}.png').convert('RGBA').resize((N, N), Image.NEAREST)
    return [['' if im.getpixel((x, y))[3] < 128 else '%02x%02x%02x' % im.getpixel((x, y))[:3] for x in range(N)] for y in range(N)]


def protected(c):
    """테두리 · 눈 (아주 어두운 색) 과 볼 (분홍)."""
    if not c:
        return True
    r, g, b = (int(c[i:i + 2], 16) for i in (0, 2, 4))
    if lum(c) < 0.24:
        return True
    return r > 230 and 120 < g < 160 and 150 < b < 185  # 볼 f78fa4 근처


class Art:
    def __init__(self, base, keep_green=True, y0=0, y1=N):
        self.g = load(base)
        self.body = set()
        for y in range(y0, y1):
            for x in range(N):
                c = self.g[y][x]
                if protected(c) or (keep_green and is_green(c)):
                    continue
                self.body.add((x, y))
        self.face = {(x, y) for y in range(N) for x in range(N) if self.g[y][x] and protected(self.g[y][x]) and lum(self.g[y][x]) >= 0.1 and (x, y) not in self.edge()}

    def edge(self):
        e = set()
        for y in range(N):
            for x in range(N):
                if self.g[y][x] and any(not (0 <= x + dx < N and 0 <= y + dy < N) or not self.g[y + dy][x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    e.add((x, y))
        return e

    def ramp(self, cols, fn=None):
        """살을 cols (밝은 색 → 어두운 색) 로: 원래 밝기 순서대로 단계를 나눈다. fn(x, y, k) 로 단계를 바꿀 수 있다."""
        ls = sorted({lum(self.g[y][x]) for x, y in self.body})
        if not ls:
            return self
        lo, hi = ls[0], ls[-1]
        for x, y in self.body:
            t = 0 if hi == lo else (hi - lum(self.g[y][x])) / (hi - lo)
            k = min(len(cols) - 1, int(t * len(cols)))
            if fn:
                r = fn(x, y, k)
                if isinstance(r, str):
                    self.g[y][x] = r
                    continue
                k = max(0, min(len(cols) - 1, r))
            self.g[y][x] = cols[k]
        return self

    def near_face(self, x, y, d=1):
        return any((x + dx, y + dy) in self.face for dx in range(-d, d + 1) for dy in range(-d, d + 1))

    def interior(self):
        return sorted(p for p in self.body if all((p[0] + dx, p[1] + dy) in self.body for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))) and not self.near_face(*p))

    def stamp(self, glyph, pal, n, seed=1):
        """글자 도안을 살 안쪽 빈 자리에 n 번 찍는다 ('.' 은 건너뜀)."""
        rnd = random.Random(seed)
        spots = self.interior()
        rnd.shuffle(spots)
        used = set()
        placed = 0
        h, w = len(glyph), len(glyph[0])
        for x0, y0 in spots:
            cells = [(x0 + i, y0 + j, ch) for j, row in enumerate(glyph) for i, ch in enumerate(row) if ch != '.']
            if all((x, y) in self.body and not self.near_face(x, y) and (x, y) not in used for x, y, _ in cells):
                for x, y, ch in cells:
                    self.g[y][x] = pal[ch]
                    used.update((x + dx, y + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1))
                placed += 1
                if placed >= n:
                    break
        return self

    def dots(self, c, n, seed=2):
        return self.stamp(('X',), {'X': c}, n, seed)

    def spark(self, c, *pts, core='ffffff'):
        for x, y in pts:
            for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
                X, Y = x + dx, y + dy
                if 0 <= X < N and 0 <= Y < N and not self.g[Y][X]:
                    self.g[Y][X] = core if (dx, dy) == (0, 0) else c
        return self

    def mote(self, c, *pts):
        for x, y in pts:
            if 0 <= x < N and 0 <= y < N and not self.g[y][x]:
                self.g[y][x] = c
        return self

    def carve(self, pts, ink='4a2a2c'):
        """가장자리를 파낸다 (한 입 자국 같은 것): pts 를 비우고 둘레에 테두리를 두른다."""
        for x, y in pts:
            self.g[y][x] = ''
            self.body.discard((x, y))
        for x, y in pts:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                X, Y = x + dx, y + dy
                if 0 <= X < N and 0 <= Y < N and self.g[Y][X] and (X, Y) not in pts:
                    self.g[Y][X] = ink
                    self.body.discard((X, Y))
        return self


RAIN = {'B': '7cc8f0', 'W': 'e8f8ff'}
DROP = ('.W', 'BB', '.B')
FLAKE = ('W.W', '.W.', 'W.W')
BOLT = ('.Y', 'YY', 'Y.')
STAR = ('.Y.', 'YYY', '.Y.')
CLOVER = ('G.G', '.Y.', 'G.G')
RAINBOW = ['ff8aa8', 'ffb070', 'fff08a', '9ee89a', '8ac8ff', 'b89cff']


def bands(cols, axis='x', step=2):
    def f(x, y, k):
        v = x if axis == 'x' else y
        base = cols[(v // step) % len(cols)]
        return base if k < 2 else shade(base, 0.78 if k == 2 else 0.6)
    return f


def shade(c, m):
    return ''.join('%02x' % int(int(c[i:i + 2], 16) * m) for i in (0, 2, 4))


def build():
    S = {}
    # ---------- 밭 작물 ----------
    S['potato'] = Art('potato').ramp(['b89270', '94704e', '74523a', '583c2a']).dots('3e2a1e', 6).dots('c8a886', 3, 5).spark('7cc8f0', (3, 7), (20, 5)).mote('7cc8f0', (21, 16), (2, 17), (19, 20))
    S['wheat'] = Art('wheat', keep_green=False).ramp(['fffbe0', 'ffc830', 'e0820c', 'a85608'], lambda x, y, k: 'fffbe0' if (x - y) % 6 == 0 and k < 3 else k).spark('ffe27a', (3, 4), (20, 3), (21, 14)).mote('fff6b0', (2, 12), (22, 8))
    S['turnip'] = Art('turnip').ramp(['ffffff', 'f0f7ff', 'd4e6f7', 'a9c6e2']).stamp(FLAKE, {'W': 'a9c6e2'}, 2).spark('cfe8ff', (3, 14), (20, 17), (20, 6)).mote('ffffff', (2, 5), (22, 11), (4, 21))
    S['carrot'] = Art('carrot').ramp(['fffae0', 'ffeaa0', 'f5cc66', 'd6a040']).carve([(15, 11), (16, 11), (16, 12), (15, 12), (16, 13)]).spark('fff3b0', (4, 14), (19, 19)).stamp(('.YY', 'Y..', 'Y..', '.YY'), {'Y': 'fff3b0'}, 0).mote('ffe27a', (3, 4), (4, 4), (3, 5), (20, 7))
    S['pumpkin'] = Art('pumpkin').ramp(['ffb648', 'f0781c', 'a84a2a', '5e2a44']).stamp(('Y',), {'Y': 'ffe27a'}, 4, 7).spark('b07cf0', (3, 5), (20, 4)).mote('7cf0c8', (2, 16), (21, 18))
    S['strawberry'] = Art('strawberry').ramp(['ffdce8', 'ffa0bc', 'f06a92', 'c8406c']).stamp(('W', 'B'), {'W': 'ffffff', 'B': 'a8e0ff'}, 5).spark('a8e0ff', (3, 10), (20, 14)).mote('e8f8ff', (21, 6), (2, 18))
    S['corn'] = Art('corn').ramp(['ffffff', 'fff5d4', 'ffe08a', 'eebe50']).spark('fff5d4', (3, 6), (20, 5), (3, 15), (20, 16)).mote('ffe08a', (2, 11), (22, 10), (5, 21), (18, 21))
    S['tomato'] = Art('tomato').ramp(['ffd070', 'ff9050', 'e0504a', 'a8305a'], lambda x, y, k: 'ffe08a' if k == 0 and y < 12 else k if y < 15 else min(3, k + 1)).spark('ffb070', (3, 7), (20, 6)).mote('ff9050', (2, 18), (21, 19))
    S['eggplant'] = Art('eggplant').ramp(['f4f0fa', 'dcd4ec', 'bcb0d6', '9a8cb8']).spark('e8e4f4', (3, 9), (20, 11), (4, 19)).mote('dcd4ec', (2, 14), (21, 17), (21, 5), (3, 4))
    S['sweetpotato'] = Art('sweetpotato').ramp(['ffe48a', 'ffa848', 'e0642c', 'a83c2a']).stamp(('Y', 'R'), {'Y': 'fff0a0', 'R': 'ff7030'}, 3).spark('ffb040', (4, 8), (19, 7)).mote('ffe48a', (2, 17), (21, 18), (12, 4))
    S['watermelon'] = Art('watermelon', keep_green=False).ramp(['74d474', '3e9e4c', '2a6c3c', '1a4a2c']).stamp(('.Y', 'YY', 'Y.', '.Y'), {'Y': 'ffe44a'}, 3).spark('fff3a0', (3, 6), (20, 5), (21, 18))
    S['grape'] = Art('grape').ramp(['c27ac2', '903e92', '622268', '40144a']).dots('ffd35a', 4).spark('ffe27a', (3, 14), (20, 17), (20, 3))
    S['melon'] = Art('melon', keep_green=False).ramp(['ecffd4', 'bcee8e', '7ed05e', '4e9e3e']).stamp(CLOVER, {'G': '2f7a2a', 'Y': 'ffd35a'}, 3).spark('ffe27a', (3, 5), (20, 4), (21, 19))
    S['ginseng'] = Art('ginseng').ramp(['fffaee', 'f2e2c4', 'dac49c', 'b2946c']).stamp(('W.W', '.W.'), {'W': 'ffffff'}, 2).spark('fff3c0', (3, 8), (20, 9), (4, 18), (19, 19))
    S['chili'] = Art('chili').ramp(['fff2a4', 'ffb434', 'ff5424', 'c42424'], lambda x, y, k: max(0, k - 2) if y > 17 else k).spark('ffb040', (14, 21), (17, 20), core='fff2a4').spark('ff7030', (3, 6), (20, 7))
    S['pineapple'] = Art('pineapple', keep_green=False).ramp(['fffbe0', 'ffe070', 'f0b030', 'b87818'], lambda x, y, k: RAINBOW[(x // 2) % 6] if y < 9 and k < 3 else k).spark('fff08a', (3, 4), (20, 4), core='ffffff').mote('8ac8ff', (2, 14), (21, 15))
    S['dragonfruit'] = Art('dragonfruit').ramp(['ffe2f6', 'f48ccc', 'c44e9c', '7c2a6c'], lambda x, y, k: min(3, k + 1) if (x + (y // 2) % 2) % 3 == 0 else k).stamp(('YY',), {'Y': 'ffe27a'}, 2).spark('7cf0c8', (3, 6), (20, 18), (20, 5))
    S['saffron'] = Art('saffron').ramp(['ffeaf6', 'f8bce2', 'd88cd8', '9c5cba']).dots('ffb020', 5).spark('ffd35a', (3, 5), (20, 5), (3, 18)).mote('ffeaf6', (21, 17), (12, 2))
    # ---------- 과일 ----------
    S['cherry'] = Art('cherry').ramp(['ffe6f0', 'ffb4ca', 'f07c9a', 'c84c72']).spark('ffe6f0', (12, 3), (3, 20), (21, 20)).mote('ffffff', (2, 6), (21, 5), (11, 22))
    S['peach'] = Art('peach').ramp(['fff6e2', 'ffd4b4', 'ffaa92', 'e87a82']).spark('ffe27a', (3, 5), (20, 5), (3, 18), (20, 18)).mote('fff3b0', (12, 2), (2, 12), (21, 12))
    S['apple'] = Art('apple').ramp(RAINBOW[:4], bands(RAINBOW, 'x', 3)).spark('fff08a', (3, 6), (20, 19), core='ffffff')
    S['mandarin'] = Art('mandarin').ramp(['fff2dc', 'ffca84', 'f8a244', 'd87a24']).stamp(FLAKE, {'W': 'ffffff'}, 2).spark('e0f4ff', (3, 6), (20, 5)).mote('ffffff', (2, 18), (21, 19), (12, 3))
    S['apricot'] = Art('apricot').ramp(['fff8e4', 'ffe2b4', 'f8c284', 'd89a5c']).stamp(('W', 'B'), {'W': 'ffffff', 'B': 'b8e4ff'}, 4).spark('e8f4ff', (3, 8), (20, 9)).mote('dcd4ec', (2, 16), (21, 17))
    S['plum'] = Art('plum').ramp(['ffb4a4', 'ff6452', 'd82c3c', '921c2c']).spark('ffb040', (3, 6), (20, 5), (21, 17)).mote('ff6452', (2, 13), (3, 20))
    S['pear'] = Art('pear', keep_green=False).ramp(['ffffff', 'eef2ff', 'cad6f2', '9aaad2']).spark('fff3b0', (3, 6), (20, 14)).mote('ffe27a', (20, 3), (21, 3), (21, 4), (2, 18))
    S['persimmon'] = Art('persimmon').ramp(['ffb464', 'f0722a', 'c84c22', '8a2c1c']).dots('ffe0c0', 3).spark('ffd070', (3, 6), (20, 7)).mote('f0722a', (2, 17), (21, 18))
    S['lemon'] = Art('lemon').ramp(['ffffc4', 'fff064', 'f0d024', 'c8a000']).stamp(BOLT, {'Y': '5ab4ff'}, 2).spark('8ad8ff', (3, 6), (20, 18), (20, 4))
    # ---------- 물고기 ----------
    S['carp'] = Art('carp').ramp(['dcf6ff', '94d2ea', '5eaaca', '3e7a9a']).stamp(DROP, RAIN, 3).mote('7cc8f0', (3, 4), (8, 2), (15, 3), (20, 5))
    S['trout'] = Art('trout').ramp(['f2faff', 'bad2ea', '8caaca', '5c7a9a'], lambda x, y, k: 'ffffff' if (x + y) % 7 == 0 else k).spark('dff4ff', (3, 5), (20, 4)).mote('bad2ea', (2, 19), (21, 20))
    S['salmon'] = Art('salmon').ramp(['ffdacc', 'ff9c84', 'e0624c', 'a83c32']).dots('ffd35a', 6).spark('ffe27a', (3, 5), (20, 5))
    S['smelt'] = Art('smelt').ramp(['ffffff', 'e2f6ff', 'b2def8', '82bae2']).stamp(FLAKE, {'W': 'ffffff'}, 1).spark('cfeaff', (3, 6), (20, 5), (12, 18)).mote('ffffff', (6, 4), (17, 17))
    S['goldfish'] = Art('goldfish').ramp(RAINBOW[:4], bands(RAINBOW, 'x', 2)).spark('fff08a', (3, 5), (20, 17), core='ffffff')
    S['catfish'] = Art('catfish', keep_green=False).ramp(['bccca4', '8ea47a', '5e7a5a', '3e5242']).stamp(DROP, RAIN, 2).mote('7cc8f0', (4, 5), (10, 3), (17, 4), (21, 7))
    S['eel'] = Art('eel').ramp(['ffffff', 'e2eaf8', 'b2beda', '7c8ab2']).spark('fff3b0', (4, 6), (20, 4)).mote('ffe27a', (12, 4), (13, 4), (12, 5), (2, 18), (21, 19))
    S['puffer'] = Art('puffer').ramp(['fffce2', 'fff2a2', 'f2d262', 'caa242']).dots('f7a0b8', 4).spark('fff2a2', (3, 5), (20, 4))
    S['seahorse'] = Art('seahorse').ramp(['ffe2ff', 'f8a2f2', 'da62da', '9c32aa']).dots('ffffff', 4).spark('ffc4ff', (3, 5), (4, 16), (19, 20), (20, 8))
    S['jellyfish'] = Art('jellyfish').ramp(['ffffff', 'f2f2ff', 'dadaf2', 'b2b2da']).spark('ecebfb', (2, 6), (21, 7), (3, 18), (20, 19)).mote('dadaf2', (12, 2), (1, 12), (22, 13))
    S['octopus'] = Art('octopus').ramp(['e2daff', 'b2a2f2', '8272da', '5c4aaa']).stamp(DROP, RAIN, 2).mote('ff8aa8', (2, 20), (21, 21)).mote('9ee89a', (3, 21), (20, 21))
    S['ray'] = Art('ray').ramp(['ffdab2', 'f8a272', 'da724a', 'aa4c32']).spark('ffd070', (3, 4), (20, 4)).mote('ffb070', (2, 18), (21, 19))
    S['angler'] = Art('angler').ramp(['8c9cda', '5c6ab2', '3c4882', '28305a']).spark('ffe27a', (3, 4), core='fff8c0').mote('ffe27a', (5, 7), (19, 20), (21, 18))
    S['sunfish'] = Art('sunfish').ramp(['fffce2', 'ffeaa2', 'f8ca62', 'daa242']).spark('ffe27a', (3, 4), (20, 4), (20, 19)).mote('fff3b0', (2, 14), (21, 12))
    S['shark'] = Art('shark').ramp(['fff6b2', 'ffda4c', 'e2aa22', 'aa7a1a']).spark('fff6b2', (3, 5), (20, 18), (20, 4)).mote('ffffff', (8, 3), (15, 21))
    S['merfish'] = Art('merfish').ramp(['eadaff', 'c2a2ff', '9272f2', '624ac2']).dots('7cf0e6', 5).spark('7cf0e6', (3, 5), (20, 18)).spark('d8b8ff', (20, 4))
    S['seadrake'] = Art('seadrake', keep_green=False).ramp(['cadaf2', '8ca2ca', '5c6ea2', '3c487a']).stamp(BOLT, {'Y': 'ffe44a'}, 2).spark('fff3a0', (3, 5), (20, 4))
    four = ['ffb0cc', '8ee08a', 'ffb050', '8ac8ff']
    S['mermaid'] = Art('mermaid', keep_green=False, y0=12).ramp(four, lambda x, y, k: four[(x * 4) // N] if k < 2 else shade(four[(x * 4) // N], 0.75)).spark('ffe27a', (3, 5), (20, 5)).mote('ffb0cc', (2, 20)).mote('8ac8ff', (21, 20))
    return S


def main():
    arts = build()
    done = {}
    for k, a in arts.items():
        im = Image.new('RGBA', (N, N))
        for y in range(N):
            for x in range(N):
                if a.g[y][x]:
                    im.putpixel((x, y), (*bytes.fromhex(a.g[y][x]), 255))
        im = im.resize((N * SCALE, N * SCALE), Image.NEAREST)
        im.quantize(255, method=Image.Quantize.FASTOCTREE).save(OUT / f'{k}_sig.png', optimize=True)
        done[k] = im
    if len(sys.argv) > 2:
        S2 = 120
        sheet = Image.new('RGBA', (9 * S2 * 2, 5 * S2), (255, 248, 230, 255))
        for i, (k, im) in enumerate(done.items()):
            base = Image.open(OUT / f'{k}.png').convert('RGBA').resize((S2 - 8, S2 - 8), Image.NEAREST)
            x, y = (i % 9) * S2 * 2, (i // 9) * S2
            sheet.alpha_composite(base, (x + 4, y + 4))
            sheet.alpha_composite(im.resize((S2 - 8, S2 - 8), Image.NEAREST), (x + S2 + 4, y + 4))
        sheet.save(Path(sys.argv[2]) / 'signature.png')
    print(len(done), 'signature →', OUT)


main()
