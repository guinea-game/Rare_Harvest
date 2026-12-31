"""섬 그림 한 장(480x270)에서 하늘 자리를 찾고, 같은 섬의 가을 · 겨울 · 밤을 만든다. 농장과 과수원이 함께 쓴다."""
import colorsys, math, random
import numpy as np

W, H = 480, 270
hexc = lambda s, a=255: (*(int(s[i:i + 2], 16) for i in (1, 3, 5)), a)
rgb = lambda s: hexc(s)[:3]
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
# 배경 팔레트의 색이 무엇을 칠한 것인지.
KIND = {
    'TURF': 'c5eb6e cced81 b8e468 a2d659 a5d964 ade766 9bd457 8cc94a 84ba4a 75b241 689e3f 5f9c38 538634 41702b 305822 2c5a2a',
    'LEAF': 'c4ea78 86c850 7ecb53 6bb148 66ad4a 457a32 4f9a40 4c8f41 3d823d 35743a 2c6a38 265930 173a2a 173e25',
    'PINE': '75ca78 5dae6b 48945f 215131 367a53 276046 1b4b3a',
    'ROOF': 'f06656 de6141 ed7c4a c74d3a a83f33 8f322c',
    'PATH': 'edd994 dcbe7e c9a46b',
    'PETAL': 'ffd0e4 ffb82e',
}

# 봄 꽃 색 (그늘 · 몸 · 빛): 서양 사과꽃 · 한옥 진달래 · 일본 벚꽃 · 중국 복사꽃 · 사막 협죽도.
BLOSSOM = {
    'west': ('#d880a0', '#ffc4d8', '#fff0f4'),
    'hanok': ('#b02868', '#e85a9a', '#ffa8cc'),
    'wa': ('#d87898', '#ffb8d0', '#ffe8f0'),
    'chinese': ('#c83a5a', '#f47a90', '#ffc0c8'),
    'desert': ('#c8306a', '#f070a0', '#ffd0e0'),
}


class Land:
    def __init__(self, farm, water, pockets=(), sky_ref=False, top=0, water_rows=(178, 252)):
        """water: 폭포가 있는 x 범위 (없으면 None). 하늘색이지만 하늘이 아니다. pockets: 나무나 난간 사이에 갇힌 하늘 (x0, y0, x1, y1).
        sky_ref: 섬 양옆 하늘에 실제로 쓰인 색만 하늘로 본다 (파란 지붕 · 유리처럼 하늘색에 가까운 것이 하늘과 붙어 있을 때)."""
        self.farm, self.water, self.top = farm, water, top
        r, g_, b = farm[..., 0], farm[..., 1], farm[..., 2]
        skyish = (b >= 205) & (b >= g_ - 2) & (g_ >= r - 2)
        if sky_ref:
            code0 = r << 16 | g_ << 8 | b
            ref = np.unique(np.concatenate([code0[:, :40].ravel(), code0[:, -40:].ravel(), code0[:8].ravel()]))
            skyish &= np.isin(code0, ref)
        if water:
            skyish[water_rows[0]:water_rows[1], water[0]:water[1]] = False
        Hf = farm.shape[0]  # 보통 H (270). 아래로 넓힌 섬 (farm_lower.py) 은 더 길다.
        sky = np.zeros((Hf, W), bool)
        todo = [(0, x) for x in range(W)] + [(y, x) for y in range(Hf) for x in (0, W - 1)]
        while todo:
            y, x = todo.pop()
            if 0 <= y < Hf and 0 <= x < W and skyish[y, x] and not sky[y, x]:
                sky[y, x] = True
                todo += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
        for x0, y0, x1, y1 in pockets:
            sky[y0:y1 + 1, x0:x1 + 1] |= skyish[y0:y1 + 1, x0:x1 + 1]
        self.sky = sky
        self.bright = farm @ np.array([0.3, 0.59, 0.11]) / 255
        code = r << 16 | g_ << 8 | b
        known = {int(n, 16): k for k, names in KIND.items() for n in names.split()}
        # 팔레트에 없던 초록은 가장 가까운 초록과 같은 것으로 본다.
        for c in np.unique(code[~sky]):
            c = int(c)
            v = (c >> 16, c >> 8 & 255, c & 255)
            hue, sat, _ = colorsys.rgb_to_hsv(*(i / 255 for i in v))
            if c not in known and 70 / 360 < hue < 165 / 360 and sat > 0.3:
                greens = [k for k, n in known.items() if n in ('TURF', 'LEAF', 'PINE')]
                known[c] = known[min(greens, key=lambda k: (v[0] - (k >> 16)) ** 2 + (v[1] - (k >> 8 & 255)) ** 2 + (v[2] - (k & 255)) ** 2)]
        for kind in KIND:
            setattr(self, kind, np.isin(code, [c for c, k in known.items() if k == kind]) & ~sky)

    def paint(self, g, mask, ramp, lo, hi):
        """mask 안을 밝기 순서대로 ramp(어두움 → 밝음)로 바꾼다."""
        t = np.clip((self.bright - lo) / (hi - lo) * len(ramp), 0, len(ramp) - 1).astype(int)
        g[mask] = np.array([rgb(c) for c in ramp])[t[mask]]

    def autumn(self, trees, drops, keep):
        g = self.farm.copy()
        self.paint(g, self.TURF, ('#6e4a22', '#8e6a2c', '#b08a38', '#c8a444', '#dfc25a', '#efd876'), 0.28, 0.9)
        tones = [('#55201c', '#932f26', '#cc4a2e', '#ee7440', '#ffb06a'), ('#5e2c14', '#ac521e', '#e27e2a', '#f9ac42', '#ffd87c'), ('#664412', '#ae7c20', '#deaa30', '#f8d04e', '#fff09a')]
        # 나무마다 물든 색이 다르다: 가까운 나무를 따르고, 덤불은 자리마다 고른다.
        yy, xx = np.mgrid[0:self.farm.shape[0], 0:W]
        pick = (xx // 23 * 7 + yy // 31 * 5) % 3
        for x, y, c in trees:
            pick[(xx - x) ** 2 + (yy - y) ** 2 < 27 ** 2] = c
        for c, ramp in enumerate(tones):
            self.paint(g, self.LEAF & (pick == c), ramp, 0.2, 0.8)
        self.paint(g, self.PINE, ('#243c2c', '#3c5c38', '#5e7c42', '#8a9c50'), 0.2, 0.62)
        # 나무 밑에 떨어진 잎: 두 칸짜리로, 밭이 놓일 자리는 비운다.
        rnd = random.Random(14)
        for _ in range(330):
            x, y, _c = rnd.choice(drops)
            x, y = round(x + rnd.gauss(0, 24)), round(y + 34 + rnd.gauss(0, 10))
            if 2 < x < W - 3 and 60 + self.top < y < 206 + self.top and not (keep and keep[0] < x < keep[1] and keep[2] < y < keep[3]) and self.TURF[y, x] and self.TURF[y, x + 1] and self.bright[y, x] > 0.75:
                ramp = rnd.choice(tones)
                g[y, x], g[y, x + 1] = rgb(ramp[2]), rgb(ramp[3])
        return g

    def spring(self, flower=None, keep=None, seed=21):
        """봄: 연두 잔디, 새잎, 나무마다 꽃송이, 들꽃. flower: 꽃 색 (그늘 · 몸 · 빛), 테마마다 다르다 (BLOSSOM)."""
        flower = flower or BLOSSOM['west']
        g = self.farm.copy()
        self.paint(g, self.TURF, ('#3c7a2c', '#5ea83a', '#86cc4c', '#aee462', '#ccf07a', '#e6fa9e'), 0.28, 0.9)
        self.paint(g, self.LEAF, ('#2a5a30', '#3f8f3e', '#5cb44c', '#86d25a', '#b4ea78'), 0.2, 0.8)
        yy, xx = np.mgrid[0:self.farm.shape[0], 0:W]
        # 꽃송이: 4px 칸마다 반쯤 3x3 덩어리 (가운데 빛, 아래 그늘).
        ox = xx + (yy // 4 % 2) * 2
        cx, cy = ox // 4, yy // 4
        pick = ((cx * 73856093) ^ (cy * 19349663) ^ seed) % 100 < 52
        inner = (ox % 4 < 3) & (yy % 4 < 3)
        near = self.LEAF | np.roll(self.LEAF, 1, 0) | np.roll(self.LEAF, -1, 0) | np.roll(self.LEAF, 1, 1) | np.roll(self.LEAF, -1, 1)
        # 나무에 달린 열매 (잎에 둘러싸인 빨강 · 주황)는 봄엔 꽃이다.
        r, g_, b = self.farm[..., 0], self.farm[..., 1], self.farm[..., 2]
        fruit = (r > 120) & (r > g_ * 1.6) & (b < 130) & ~self.ROOF & ~self.sky
        leafy = sum(np.roll(np.roll(self.LEAF, dy, 0), dx, 1).astype(int) for dy in (-3, 0, 3) for dx in (-3, 0, 3)) >= 4
        fruit &= leafy
        bloom = (self.LEAF & pick & inner & (self.bright > 0.28)) | fruit
        ramp = np.array([rgb(c) for c in flower])
        t = np.where(yy % 4 == 2, 0, np.where((ox % 4 == 1) & (yy % 4 == 1), 2, 1))
        t = np.where(self.bright < 0.4, np.minimum(t, 1), t)
        g[bloom] = ramp[t[bloom]]
        g[fruit] = ramp[1]
        _ = near
        rnd = random.Random(seed)
        wild = (*flower[1:], '#ffffff', '#ffe066')
        for _ in range(420):
            x, y = rnd.randrange(3, W - 4), rnd.randrange(64 + self.top, 206 + self.top)
            if keep and keep[0] < x < keep[1] and keep[2] < y < keep[3]:
                continue
            if self.TURF[y, x] and self.TURF[y, x + 1] and self.bright[y, x] > 0.62:
                c = rgb(rnd.choice(wild))
                g[y, x] = c
                if rnd.random() < 0.5:
                    g[y, x + 1] = c
        return g

    def winter(self):
        g = self.farm.copy()
        snow = ('#7288b4', '#94aad0', '#b4c8e4', '#d0e0f2', '#e9f3fc', '#ffffff')
        self.paint(g, self.TURF, snow, 0.28, 0.9)
        g[self.PETAL] = rgb('#e9f3fc')
        self.paint(g, self.PATH, ('#b4bdd2', '#ccd4e4', '#dde2ec'), 0.6, 0.88)
        # 나무: 빛 받는 덩어리마다 눈이 얹히고, 그늘에만 초록이 남는다.
        self.paint(g, self.LEAF, ('#274a46', '#3f6a62', '#7fa0aa', '#d4e4f4', '#f4faff'), 0.16, 0.66)
        self.paint(g, self.PINE, ('#1b4b3a', '#2c6650', '#7ba6a0', '#f4faff'), 0.2, 0.6)
        top = lambda m: m & ~np.roll(m, 1, 0)
        for m, n in ((self.LEAF, 2), (self.PINE, 2)):
            cap = top(m) & (np.roll(self.sky | self.TURF, 1, 0))
            for k in range(n):
                g[np.roll(cap, k, 0) & m] = rgb('#ffffff')
        # 지붕: 용마루에서 처마 쪽으로 들쭉날쭉 내려온 눈.
        for x in range(W):
            y = 0
            while y < self.farm.shape[0]:
                if not self.ROOF[y, x]:
                    y += 1
                    continue
                y1 = y
                while y1 < self.farm.shape[0] and self.ROOF[y1:y1 + 3, x].any():
                    y1 += 1
                deep = max(1, round((y1 - y) * 0.6 + 1.6 * math.sin(x * 0.9) + 1.2 * math.sin(x * 0.37 + 2)))
                for j in range(y, min(y1, y + deep)):
                    if self.ROOF[j, x]:
                        g[j, x] = rgb('#b4c8e4' if j == y + deep - 1 else '#ffffff' if (x * 3 + j * 5) % 11 else '#e9f3fc')
                y = y1 + 1
        # 울타리 · 바위 · 굴뚝 · 버섯: 하늘이나 눈밭을 등진 맨 윗줄에 눈 한 겹.
        plain = ~(self.sky | self.TURF | self.LEAF | self.PINE | self.ROOF | self.PATH | self.PETAL)
        if self.water:
            plain[178:, self.water[0] - 5:self.water[1] + 5] = False
        cap = plain & np.roll(self.sky | self.TURF, 1, 0)
        cap[206:] = False
        g[np.roll(cap, 1, 0) & plain] = rgb('#d0e0f2')
        g[cap] = rgb('#ffffff')
        return g

    def night(self, farm, windows):
        """farm(이 섬의 어느 계절이든)을 달빛으로. windows: 불 켜진 창 (x, y, w, h)."""
        lum = farm @ np.array([0.3, 0.59, 0.11]) / 255
        night = np.stack([lum * 62 + farm[..., 0] * 0.07, lum * 84 + farm[..., 1] * 0.08, lum * 118 + farm[..., 2] * 0.13 + 18], 2)
        steps = np.array([hexc(c)[:3] for c in ('#0d1036', '#141a4c', '#1d2763', '#2a3880', '#3c509c', '#5a74b8')])
        rnd = random.Random(2)
        for y in range(self.farm.shape[0]):
            for x in range(W):
                if not self.sky[y, x]:
                    continue
                v = y / 150 * 4.2 + 0.35 * math.sin(x * 0.021 + 1) + 0.25 * math.sin(x * 0.05 + y * 0.03)
                milky = math.exp(-((y - 8 - (W - x) * 0.17) / 15) ** 2) * (0.8 + 0.5 * math.sin(x * 0.11) * math.sin(y * 0.17 + x * 0.03))
                v += milky * 1.25
                i = int(v)
                i += v - i > BAYER[y % 4, x % 4] * 0.5 + 0.25  # 경계에서만 잘게 섞는다
                c = steps[max(0, min(5, i))].astype(float)
                if y > 95 and farm[y, x].min() > 200:  # 섬 아래 구름은 달빛만 조금 받는다
                    c = np.array((86, 108, 168)) if farm[y, x].min() > 236 else np.array((66, 86, 148))
                night[y, x] = c
                if y < 130 and rnd.random() < 0.012 + milky * 0.03:
                    night[y, x] = rnd.choice(((255, 255, 255), (200, 216, 255), (150, 172, 236), (255, 236, 190)))
        for x, y in ((28, 20), (96, 44), (150, 12), (330, 18), (392, 40), (452, 14), (300, 36), (200, 22)):
            for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
                if self.sky[y + dy, x + dx]:
                    night[y + dy, x + dx] = (255, 255, 255) if not (dx or dy) else (170, 190, 246)
        for x0, y0, w, h in windows:
            cx, cy = x0 + w / 2, y0 + h / 2
            for y in range(int(cy) - 16, int(cy) + 22):
                for x in range(int(cx) - 18, int(cx) + 19):
                    d = math.hypot(x - cx, (y - cy) * 1.1)
                    k = 0.42 if d < 7 else 0.26 if d < 12 else 0.12 if d < 17 else 0
                    if k and not self.sky[y, x]:
                        night[y, x] = night[y, x] * (1 - k) + np.array((255, 186, 92)) * k
            for y in range(y0, y0 + h):
                for x in range(x0, x0 + w):
                    night[y, x] = (255, 206, 104) if (x - x0) != w // 2 else (150, 84, 48)
            night[y0:y0 + 2, x0:x0 + 2] = (255, 244, 190)
        return np.clip(night, 0, 255)
