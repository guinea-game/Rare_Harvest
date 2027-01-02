"""얼굴 초상 눈 짝 맞추기: 흐릿한 원본을 줄이다 보니 두 눈 모양이 짝짝이가 된다.  python fix_eyes.py <assets/pixel>

얼굴 (살색) 가운데 세로줄을 축으로, 눈이 있는 줄들 (살색 안에 어두운 px 이 있는 줄) 만 또렷한 쪽 (어두운 px 이 많은 쪽) 을
반대쪽으로 거울처럼 옮긴다. 살색 폭 안에서만 옮겨 머리카락 · 소품은 건드리지 않는다. faces.py · folk_faces.py 다음에 돌린다.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(sys.argv[1])
FILES = sorted(list(OUT.glob('portrait_*.png')) + list(OUT.glob('npc_*.png')) + [OUT / 'tinker.png'])
SKIP = {'npc_anon'}


def fix(path):
    big = Image.open(path).convert('RGBA')
    k = 8
    W, H = big.width // k, big.height // k
    a = np.array(big.resize((W, H), Image.NEAREST)).astype(int)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3] > 0
    lum = 0.3 * r + 0.59 * g + 0.11 * b
    skin = al & (r > 200) & (g > 150) & (b > 120) & (r - b > 15)
    dark = al & (lum < 115)
    rows = []
    spans = {}
    for y in range(int(H * 0.38), int(H * 0.82)):
        xs = np.where(skin[y])[0]
        if len(xs) < 6:
            continue
        L, R = xs.min(), xs.max()
        inner = dark[y, L + 1:R]
        if inner.sum() >= 2:
            rows.append(y)
            spans[y] = (L, R)
    if len(rows) < 2:
        return False
    # 눈 줄: 가장 긴 연속 구간 (위아래 한 줄씩 더)
    groups, cur = [], [rows[0]]
    for y in rows[1:]:
        if y - cur[-1] <= 1:
            cur.append(y)
        else:
            groups.append(cur)
            cur = [y]
    groups.append(cur)
    band = max(groups, key=len)
    band = [y for y in range(band[0] - 1, band[-1] + 2) if 0 <= y < H]
    # 축: 눈 줄들의 살색 폭 가운데 평균 (반 px 단위)
    mids = [(spans[y][0] + spans[y][1]) / 2 for y in band if y in spans]
    axis = round(np.mean(mids) * 2) / 2
    # 또렷한 쪽: 축 왼쪽 · 오른쪽 어두운 px 수
    left = sum(dark[y, int(spans.get(y, (0, 0))[0]):int(np.floor(axis)) + (0 if axis % 1 else 0)].sum() for y in band if y in spans)
    right = sum(dark[y, int(np.ceil(axis + 0.5)):int(spans.get(y, (0, 0))[1]) + 1].sum() for y in band if y in spans)
    keep_left = left >= right
    out = a.copy()
    for y in band:
        if y not in spans:
            continue
        L, R = spans[y]
        for x in range(W):
            mx = int(round(2 * axis - x))
            if not (0 <= mx < W):
                continue
            src_side = x < axis if keep_left else x > axis
            if not src_side or x == mx:
                continue
            # 살색 폭 안 (양끝 한 칸 안쪽) 에서만
            if not (L + 1 <= x <= R - 1 and L + 1 <= mx <= R - 1):
                continue
            if al[y, x] and al[y, mx]:
                out[y, mx] = a[y, x]
    Image.fromarray(out.astype(np.uint8), 'RGBA').resize((W * k, H * k), Image.NEAREST).save(path, optimize=True)
    return True


ok, miss = [], []
for f in FILES:
    if f.stem in SKIP or not f.exists():
        continue
    (ok if fix(f) else miss).append(f.stem)
print('eyes fixed:', len(ok), '· not found:', miss)
