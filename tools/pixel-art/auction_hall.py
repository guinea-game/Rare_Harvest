"""경매장 진열대 방 (320×180, 4배): 받은 그림 (ref/auction_hall_ref.png) 을 도트로.  python auction_hall.py <assets/pixel> [work dir]

그림에 박힌 글자 · 버튼 (제목 · 골드 · 나가기 · 아래 안내 · 진열대 위 '+' 칸) 은 게임이 따로 그리므로 지운다:
그 자리는 위 · 아래 줄 색으로 세로로 메운다 (벽 · 바닥 · 테두리가 가로 띠라 자연스럽다).
그다음 도트 한 칸 (약 4.5px) 마다 가운데 색을 찍고 64색으로 맞춘다. 진열대 자리는 src/components/Auction.tsx 의 STAND_X · CUSHION_Y.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

here = Path(__file__).parent
im = Image.open(here / 'ref/auction_hall_ref.png').convert('RGB')
BOX = (11, 172, 1462, 975)  # 금테 포함 그림 자리
a = np.asarray(im.crop(BOX)).astype(float)
H, W = a.shape[:2]

# 지울 자리 (잘라 낸 그림 기준 x0, y0, x1, y1, 메우는 법)
#   flat: 판 안쪽 색 하나로 (글자만 지우고 판은 살린다) · right/left: 그 줄의 오른쪽/왼쪽 옆 색을 가로로 끌어온다 (가로 띠 배경) · vert: 위 줄 색을 세로로
HOLES = [
    (30, 24, 236, 66, 'flat'),     # 제목판 안 '경매장' 글자 · 망치 (판은 그대로, 글자는 게임이)
    (1136, 14, 1446, 72, 'left'),  # 골드 · 나가기 (게임이 그 자리에 그린다)
    (455, 744, 1016, 778, 'flat'), # 아래 안내판 안 글자 (판은 그대로)
    (478, 196, 548, 262, 'vert'),  # 진열대 위 '+' 칸 셋 (게임이 그린다)
    (694, 196, 764, 262, 'vert'),
    (910, 196, 980, 262, 'vert'),
]
for x0, y0, x1, y1, how in HOLES:
    if how == 'flat':
        # 판 바탕은 어둡고 글자는 밝다: 어두운 쪽 절반의 중앙값이 판 색.
        px = a[y0:y1, x0:x1].reshape(-1, 3)
        lum = px.mean(axis=1)
        a[y0:y1, x0:x1] = np.median(px[lum <= np.percentile(lum, 40)], axis=0)
    elif how == 'left':
        for y in range(y0, y1):
            a[y, x0:x1] = a[y, x0 - 2]
    elif how == 'right':
        for y in range(y0, y1):
            a[y, x0:x1] = a[y, x1 + 1]
    else:
        a[y0:y1, x0:x1] = a[y0 - 3, x0:x1]

OW, OH = 320, 180
cw, ch = W / OW, H / OH
g = np.zeros((OH, OW, 3), np.uint8)
for y in range(OH):
    for x in range(OW):
        blk = a[int(y * ch + ch * 0.3):int(y * ch + ch * 0.7) + 1, int(x * cw + cw * 0.3):int(x * cw + cw * 0.7) + 1].reshape(-1, 3)
        g[y, x] = np.median(blk, axis=0)
t = Image.fromarray(g).quantize(64, method=Image.Quantize.FASTOCTREE).convert('RGB')
big = t.resize((OW * 4, OH * 4), Image.NEAREST)
big.save(Path(sys.argv[1]) / 'auction_hall.png', optimize=True)
if len(sys.argv) > 2:
    big.save(Path(sys.argv[2]) / 'auction_hall.png')
print('auction hall →', sys.argv[1])
