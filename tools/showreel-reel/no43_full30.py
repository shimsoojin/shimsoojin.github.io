# NO.43 v4: 실제 속도(30fps, 블렌딩 없음) · S3만 minterpolate 60fps를 0.5배 · 세로 풀화면 · 쨍한 색 · 흑백 없음
# full: y 0~576, 324폭(배율 3.33) / low: 점수판 피해서 y 80~576, 279폭. 한 장면 안에서는 같은 크롭 크기.
import cv2, numpy as np, os, json, sys
from concurrent.futures import ProcessPoolExecutor
SRC = sys.argv[1]; OUT = '/home/claude/sr-no43/assets/full30'
tr = json.load(open(f'{SRC}/track3.json'))
def grade(up):
    lab = cv2.cvtColor(up, cv2.COLOR_BGR2LAB); l, a, b = cv2.split(lab)
    l = cv2.createCLAHE(clipLimit=1.8, tileGridSize=(8, 14)).apply(l)
    lf = l.astype(np.float32) / 255.0; lf = lf + 0.18 * (lf - 0.5) * (1 - np.abs(2 * lf - 1))
    l = np.clip(255 * (lf ** 0.92), 0, 255).astype(np.uint8)
    a = np.clip((a.astype(np.float32) - 128) * 1.25 + 128, 0, 255).astype(np.uint8)
    b = np.clip((b.astype(np.float32) - 128) * 1.25 + 128, 0, 255).astype(np.uint8)
    up = cv2.cvtColor(cv2.merge([l, a, b]), cv2.COLOR_LAB2BGR)
    for r, amt in ((1.2, 0.55), (3.5, 0.25)):
        bl = cv2.GaussianBlur(up, (0, 0), r); up = cv2.addWeighted(up, 1 + amt, bl, -amt, 0)
    return up
def work(a):
    s, k, cx, mode = a
    sr = cv2.dnn_superres.DnnSuperResImpl_create(); sr.readModel(f'{SRC}/models/FSRCNN_x4.pb'); sr.setModel('fsrcnn', 4)
    im = cv2.imread(f'{SRC}/r30/{s}/{k:04d}.png')
    if mode == 'full': y0, y1, w = 0, 576, 324
    else: y0, y1, w = 80, 576, 279
    x0 = int(round(min(max(cx - w / 2, 0), 1120 - w)))
    up = sr.upsample(im[y0:y1, x0:x0 + w]); up = cv2.resize(up, (1080, 1920), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{OUT}/{s}/{k:04d}.jpg', grade(up), [cv2.IMWRITE_JPEG_QUALITY, 96])
jobs = []
for s, d in tr.items():
    os.makedirs(f'{OUT}/{s}', exist_ok=True)
    n = len(os.listdir(f'{SRC}/r30/{s}'))
    kk = np.array(d['k'], float) * (n / d['k'][-1]) if s == 'S3' else np.array(d['k'], float)
    xs = np.interp(np.arange(1, n + 1), kk, d['x'])
    xs = np.convolve(np.pad(xs, 6, 'edge'), np.ones(13) / 13, 'valid')
    jobs += [(s, k, float(xs[k - 1]), d['mode']) for k in range(1, n + 1)]
with ProcessPoolExecutor(2) as ex: list(ex.map(work, jobs, chunksize=8))
print({s: len(os.listdir(f'{OUT}/{s}')) for s in tr})
