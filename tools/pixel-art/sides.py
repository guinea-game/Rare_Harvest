"""배경 양옆으로 이어지는 하늘 (180×270px): side_left · side_right · side_bridge.  python sides.py <assets/pixel>

세 섬의 배경은 하늘이 같은 그림이라, 섬마다 가려진 곳을 서로 채우면 가장자리 60px 은 섬 없는 하늘이 된다.
그 띠를 뒤집어 가며 세 번 잇는다. 하늘은 계절을 타지 않아서 다리만 겨울 그림이 따로 있다. side_bridge 는 다리가 왼쪽 밖으로 이어지는 광장용 (과수원은 뒤집어 쓴다).
농장 · 과수원 · 광장 배경을 모두 만든 뒤에 돌린다.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

out = Path(sys.argv[1])
BAND, TILES, H = 60, 3, 270
Y0, Y1 = 106, 152  # 출렁다리가 있는 줄
SPAN = (2, 35)  # 기둥 하나가 든 다리 한 마디


def load(name):
    im = np.array(Image.open(out / f'{name}.webp').convert('RGBA').resize((480, 270), Image.NEAREST))
    return im[:, ::-1] if name.startswith('orchard') else im


def band(lands, x0):
    """x0 부터 60px. 모든 섬에서 가려진 px 은 같은 줄의 가장 가까운 하늘을 뒤집어 메운다."""
    g, done = np.zeros((H, BAND, 3), np.uint8), np.zeros((H, BAND), bool)
    for im, sky in lands:
        m = sky[:, x0:x0 + BAND] & ~done
        g[m] = im[:, x0:x0 + BAND, :3][m]
        done |= m
    edge = 0 if x0 == 0 else BAND - 1  # 화면 바깥쪽 끝은 늘 하늘이다
    for y in range(H):
        for x in range(BAND) if edge == 0 else range(BAND - 1, -1, -1):
            if not done[y, x]:
                step = 1 if edge == 0 else -1
                run = x
                while 0 <= run < BAND and not done[y, run]:
                    run += step
                wide = abs(run - x)
                for k in range(wide):
                    src = x - step * (k + 1)
                    g[y, x + step * k] = g[y, src if 0 <= src < BAND else edge]
                    done[y, x + step * k] = True
    return g


def save(g, name):
    Image.fromarray(g).resize((g.shape[1] * 4, H * 4), Image.NEAREST).save(out / f'{name}.webp', lossless=True, method=6)


for season in ('', '_winter'):
    fronts = [load(f'{n}_front{season}')[..., 3] == 0 for n in ('farm', 'orchard', 'plaza')]
    for night in ('', '_night'):
        lands = [(load(f'{n}{night}{season}'), sky) for n, sky in zip(('farm', 'orchard', 'plaza'), fronts)]
        left, right = band(lands, 0), band(lands, 420)
        sides = np.concatenate([left[:, ::-1], left, left[:, ::-1]], 1), np.concatenate([right[:, ::-1], right, right[:, ::-1]], 1)
        if not season:
            save(sides[0], f'side_left{night}')
            save(sides[1], f'side_right{night}')
        plaza, sky = lands[2]
        g, w = sides[0].copy(), SPAN[1] - SPAN[0]
        for x in range(BAND * TILES):
            s = SPAN[0] + (x - BAND * TILES - SPAN[0]) % w
            m = ~sky[Y0:Y1, s]
            g[Y0:Y1, x][m] = plaza[Y0:Y1, s, :3][m]
        save(g, f'side_bridge{night}{season}')
print('sides →', out)
