"""농장 섬 걷는 지도: 사람 · 동물이 설 수 있는 땅 (4px 칸).  python walkmap.py <assets/pixel dir> <out .ts> [preview dir]

배경 그림(여름 낮)에서 잔디 · 길 색이 아닌 덩어리(나무 · 건물 · 바위 · 울타리 · 연못 …)를 찾아 막고,
덩어리마다 각 열의 맨 위~맨 아래를 함께 막는다: 그 뒤로 걸어가면 그림 속 나무 · 지붕에 가려야 하는데 앞에 그려지기 때문.
테마 5 × 집 단계 4 = 20 장. 계절 그림은 같은 모양이라 여름 것 하나로 쓴다.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

CELL = 4
W, H = 480, 270
GW, GH = W // CELL, (H + CELL - 1) // CELL
CX = 240


def rim(y):
    v = (y - 139) / 72
    return 0 if abs(v) >= 1 else 214 * (1 - abs(v) ** 2.6) ** (1 / 2.6)


# 섬 윗면 (farm-scene/main.js 의 turfPts). 가장자리 비탈 · 테두리 풀은 빼고 안쪽만.
TURF = np.zeros((H, W), bool)
for y in range(67, 212):
    r = rim(y) - 7
    if r > 0:
        TURF[y, int(CX - r):int(CX + r) + 1] = True
TURF[204:] = False
BACK = 84  # 이보다 위는 집 · 뒷줄 나무


def walk(path):
    im = np.array(Image.open(path).convert('RGBA'))[2::4, 2::4]
    rgb = im[..., :3].astype(int)
    code = rgb[..., 0] << 16 | rgb[..., 1] << 8 | rgb[..., 2]
    ground = set(np.unique(code[110:185, 150:330]).tolist()) | {0x9bd457}
    pv, pc = np.unique(code[85:91, 150:330], return_counts=True)  # 집 앞 오솔길
    ground |= set(pv[pc > 20].tolist())
    obs = TURF & ~np.isin(code, list(ground))
    lab, _ = ndi.label(obs, structure=np.ones((3, 3)))
    blocked = obs.copy()
    for k, sl in enumerate(ndi.find_objects(lab)):
        sub = lab[sl] == k + 1
        if sub.sum() < 5:  # 꽃 · 풀포기
            blocked[sl] &= ~sub
            continue
        blocked[sl] |= np.maximum.accumulate(sub, 0) & np.maximum.accumulate(sub[::-1], 0)[::-1]
    w = TURF & ~blocked
    w[:BACK] = False
    w = ndi.binary_erosion(w, structure=np.ones((3, 7)))  # 발 폭만큼 여유
    # 4px 칸: 칸 가운데가 설 수 있는 땅이면 칸 전체를 쓴다
    g = np.zeros((GH, GW), bool)
    for j in range(GH):
        for i in range(GW):
            y, x = j * CELL + CELL // 2, i * CELL + CELL // 2
            g[j, i] = y < H and w[y, x]
    return im, g


def rle(g):
    """한 줄로: 칸을 줄 순서로 읽어 0 · 1 이 번갈아 몇 개씩인지 (0 부터), 36진수 · 쉼표."""
    flat = g.reshape(-1)
    runs, cur, n = [], False, 0
    for v in flat:
        if v == cur:
            n += 1
        else:
            runs.append(n)
            cur, n = v, 1
    runs.append(n)
    return ','.join(np.base_repr(r, 36).lower() for r in runs)


def main(assets, out, preview=None):
    assets = Path(assets)
    names = {'west': ['farm_front', 'farm_front_t1', 'farm_front_t2', 'farm_front_t3']}
    for t in ('hanok', 'wa', 'chinese', 'desert'):
        names[t] = [f'farm_front_{t}_t{k}' for k in range(4)]
    lines = [
        '// 생성: tools/pixel-art/walkmap.py — 손으로 고치지 말 것.',
        '// 농장 섬 걷는 지도 (테마_집단계). 480×270 그림을 4px 칸 120×68 로, 줄 순서 RLE (0 부터 번갈아, 36진수).',
        f'export const WALK_CELL = {CELL}',
        f'export const WALK_W = {GW}',
        f'export const WALK_H = {GH}',
        'export const FARM_WALK: Record<string, string> = {',
    ]
    sheet = []
    for theme, files in names.items():
        for k, n in enumerate(files):
            im, g = walk(assets / f'{n}.webp')
            lines.append(f"  {theme}_{k}: '{rle(g)}',")
            if preview:
                v = im.copy()
                v[..., :3] = (v[..., :3] * 0.5).astype(np.uint8)
                big = g.repeat(CELL, 0).repeat(CELL, 1)[:H, :W]
                v[big] = (v[big] * 0.4 + np.array([40, 255, 120, 255]) * 0.6).astype(np.uint8)
                sheet.append(v)
    lines.append('}')
    Path(out).write_text('\n'.join(lines) + '\n')
    if preview:
        pv = Image.new('RGBA', (W * 4, H * 5))
        for i, v in enumerate(sheet):
            pv.alpha_composite(Image.fromarray(v), ((i % 4) * W, (i // 4) * H))
        pv.save(Path(preview) / 'walkmaps.png')
    print('walk maps →', out)


if __name__ == '__main__':
    main(*sys.argv[1:4])
