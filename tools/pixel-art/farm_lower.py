"""농장 섬 아래쪽 땅 (두 번째 밭 자리): python farm_lower.py <assets/pixel>

원본은 farm-scene/farm_lower.png: farm-scene/main.js 를 ?lower=118 로 찍은 것 (480 × 388).
섬 옆면이 곧게 D 만큼 더 내려가고, 앞쪽 가장자리 (돌 · 버섯 · 덤불 · 울타리) · 절벽 · 폭포가 함께 내려가며,
넓어진 옆면에는 원래 섬과 같은 붓 (측백 · 사과나무 · 꽃덤불 · 돌 · 버섯 · 풀 · 들꽃) 으로 손으로 놓은 것들이 있다.

이 그림에 원래 농장 그림과 같은 계절 · 밤 (seasons.Land) 과 옥빛 연못 (farm_falls.paint) 을 입히고,
설계 y = TOP 아래만 잘라 farm_lower{_season}.webp · farm_lower_night{_season}.webp 로 쓴다 (4배).
게임에서는 원래 섬 그림 위, 설계 y = TOP 에 겹쳐 놓는다 (assets.ts 의 LOWER_D · LOWER_TOP).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

import farm_falls
from seasons import Land

D = 118  # 아래로 넓어지는 만큼 (설계 px). main.js 의 ?lower= · assets.ts 의 LOWER_D 와 같아야 한다.
TOP = 139  # 이 그림을 겹치는 설계 y (섬이 가장 넓은 줄)
SCALE = 4
here = Path(__file__).parent

# ambient.py 의 농장 (0 단계 오두막) 과 같은 값. 아래쪽에 새로 심은 나무도 가을 물든 색 · 낙엽 자리에 넣는다.
POCKETS = ((129, 63, 142, 72), (149, 61, 166, 70), (276, 57, 290, 67))
WINDOWS = ((198, 65, 6, 7), (239, 65, 6, 7), (222, 54, 5, 4))
TREES = [(146, 55, 0), (106, 62, 1), (78, 85, 2), (412, 88, 0), (70, 205, 1), (424, 240, 2)]
DROPS = TREES + [(60, 150, 0), (420, 165, 1), (130, 196 + D, 2), (350, 196 + D, 0), (50, 240, 2), (430, 280, 0)]
FIELDS = ((120, 360, 92, 180), (120, 360, 92 + D, 180 + D))  # 밭 두 곳: 낙엽 · 들꽃을 뿌리지 않는다


def both(land, make):
    """잎 · 꽃을 뿌리는 범위가 y 206 까지라, 아래로 D 만큼 옮겨 한 번 더 뿌리고 아래쪽만 합친다."""
    g = make(land, FIELDS[0])
    land.top = D
    low = make(land, FIELDS[1])
    land.top = 0
    g[206:] = low[206:]
    return g


def falls(scene):
    """옥빛 연못 · 물줄기 (farm_falls): 폭포가 원래 그림보다 D 아래에 있어 그만큼 내린 창에 칠한다."""
    g = scene.copy()
    win = g[D:D + farm_falls.Hh].astype(int)
    new, done = farm_falls.paint(win)
    win[done] = new[done]
    g[D:D + farm_falls.Hh] = win
    return g


def save(g, alpha, name, out):
    im = Image.fromarray(np.dstack([g, alpha])[TOP:].astype(np.uint8))
    im = im.resize((im.width * SCALE, im.height * SCALE), Image.NEAREST)
    im.save(out / name, lossless=True, method=6)
    print(name, im.size)


def main():
    out = Path(sys.argv[1])
    src = np.array(Image.open(here / 'farm-scene/farm_lower.png').convert('RGB')).astype(int)
    land = Land(src, water=(71, 93), pockets=POCKETS, water_rows=(178, 252 + D))
    alpha = np.where(land.sky, 0, 255)
    scenes = {
        '': land.farm,
        '_spring': both(land, lambda l, k: l.spring(keep=k)),
        '_autumn': both(land, lambda l, k: l.autumn(TREES, DROPS, k)),
        '_winter': land.winter(),
    }
    for season, g in scenes.items():
        day = falls(g)
        save(day, alpha, f'farm_lower{season}.webp', out)
        # 밤: 연못을 칠한 낮 그림을 밤으로 바꾸면 연못도 같은 식으로 어두워진다.
        save(land.night(day, WINDOWS), alpha, f'farm_lower_night{season}.webp', out)


if __name__ == '__main__':
    main()
