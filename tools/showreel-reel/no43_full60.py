# NO.43 v4: 60fps 원본 프레임(슬로 0.5배를 블렌딩 없이) · 세로 풀화면 · 쨍한 색
# 크롭: 점수판(x 60~356, y 30~80) 밖이면 세로 592 전체(333x592 → 배율 3.24), 안 되면 y 80~(288x512)
import cv2, numpy as np, os, json, sys
from concurrent.futures import ProcessPoolExecutor
SRC = sys.argv[1]; OUT = '/home/claude/sr-no43/assets/full60'
tr = json.load(open(f'{SRC}/track2.json'))
def grade(up):
    lab = cv2.cvtColor(up, cv2.COLOR_BGR2LAB); l, a, b = cv2.split(lab)
    l = cv2.createCLAHE(clipLimit=1.8, tileGridSize=(8, 14)).apply(l)
    lf = l.astype(np.float32) / 255.0; lf = lf + 0.18 * (lf - 0.5) * (1 - np.abs(2 * lf - 1))   # S커브
    l = np.clip(255 * (lf ** 0.92), 0, 255).astype(np.uint8)
    a = np.clip((a.astype(np.float32) - 128) * 1.25 + 128, 0, 255).astype(np.uint8)
    b = np.clip((b.astype(np.float32) - 128) * 1.25 + 128, 0, 255).astype(np.uint8)
    up = cv2.cvtColor(cv2.merge([l, a, b]), cv2.COLOR_LAB2BGR)
    for r, amt in ((1.2, 0.55), (3.5, 0.25)):
        bl = cv2.GaussianBlur(up, (0, 0), r); up = cv2.addWeighted(up, 1 + amt, bl, -amt, 0)
    return up
def work(a):
    s, k, cx = a
    sr = cv2.dnn_superres.DnnSuperResImpl_create(); sr.readModel(f'{SRC}/models/FSRCNN_x4.pb'); sr.setModel('fsrcnn', 4)
    im = cv2.imread(f'{SRC}/r60/{s}/{k:04d}.png')
    x0 = int(round(cx - 166.5))
    if x0 >= 360 and x0 + 333 <= 1120: c = im[0:592, x0:x0 + 333]
    else:
        x0 = int(round(min(max(cx - 144, 0), 1120 - 288))); c = im[80:592, x0:x0 + 288]
    up = sr.upsample(c); up = cv2.resize(up, (1080, 1920), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{OUT}/{s}/{k:04d}.jpg', grade(up), [cv2.IMWRITE_JPEG_QUALITY, 96])
jobs = []
for s, d in tr.items():
    os.makedirs(f'{OUT}/{s}', exist_ok=True)
    n = len(os.listdir(f'{SRC}/r60/{s}')); xs = np.array(d['x'])
    for k in range(1, n + 1):
        t = (k - 1) / 60.0; jobs.append((s, k, float(np.interp(t * 30, np.arange(len(xs)), xs))))
with ProcessPoolExecutor(2) as ex: list(ex.map(work, jobs, chunksize=8))
print({s: len(os.listdir(f'{OUT}/{s}')) for s in tr})
