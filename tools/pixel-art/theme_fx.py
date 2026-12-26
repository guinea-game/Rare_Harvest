"""테마 그림 공용: 가림판 읽기 (자홍 지붕 · 창), 고드름, 창 불빛. themed_isles.py · plaza.py 가 쓴다."""
import numpy as np
from PIL import Image
from seasons import rgb


def masks(path, farm, sky, up=0):
    """가림판에서 원본과 달라진 자리만: 자홍 = 지붕, 원본에서 밝은 창호지 · 유리 = 창."""
    m = np.array(Image.open(path).convert('RGB')).astype(int)
    if up:
        m = np.vstack([np.repeat(m[:1], up, axis=0), m])
    changed = np.abs(m - farm).sum(2) > 24
    r, g, b = m[..., 0], m[..., 1], m[..., 2]
    roof = changed & (r > 90) & (b > 90) & (g < 0.55 * np.minimum(r, b)) & ~sky
    fr, fg, fb = farm[..., 0], farm[..., 1], farm[..., 2]
    lamp = (r > 170) & (g > 120) & (b < 0.75 * g) & (np.abs(r - g) < 90) & (fr > fg + 40)   # 가림판 노랑 · 원본 붉은 등
    paper = changed & ~roof & (((fr > 200) & (fg > 190) & (fb > 150)) | lamp) & ~sky
    return roof, paper


def icicles(g, roof):
    h, w = roof.shape
    for x in range(w):
        col = roof[:, x]
        if x % 3 or not col.any():
            continue
        for y in np.where(col & ~np.roll(col, -1))[0]:
            n = 1 + (x * 7 % 3)
            for j in range(1, n + 1):
                if y + j < h and not roof[y + j, x]:
                    g[y + j, x] = rgb('#e6f4ff' if j < n else '#a8cce8')


def lanterns(night, paper, sky):
    """창에만 불빛: 둘레로 따뜻하게 번진다."""
    ys, xs = np.where(paper)
    glow = np.zeros(paper.shape, float)
    for y, x in zip(ys[::3], xs[::3]):
        y0, y1, x0, x1 = max(0, y - 9), y + 10, max(0, x - 10), x + 11
        yy, xx = np.mgrid[y0:y1, x0:x1]
        d = np.hypot(xx - x, (yy - y) * 1.15)
        glow[y0:y1, x0:x1] = np.maximum(glow[y0:y1, x0:x1], np.where(d < 4, 0.36, np.where(d < 7, 0.22, np.where(d < 10, 0.1, 0))))
    m = (glow > 0) & ~sky
    night[m] = night[m] * (1 - glow[m, None]) + np.array((255, 186, 92)) * glow[m, None]
    night[paper] = (255, 210, 120)
    return night
