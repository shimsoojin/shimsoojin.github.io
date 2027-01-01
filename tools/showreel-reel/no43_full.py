# NO.43 v3: 세로 풀화면용 — 284x504 크롭(로봇 추적) → FSRCNN x4 → 1080x1920, 밝기·채도 살짝 올림
import cv2, numpy as np, os, json, sys
from concurrent.futures import ProcessPoolExecutor
SRC = sys.argv[1] if len(sys.argv) > 1 else '.'
OUT = '/home/claude/sr-no43/assets/full'
tr = json.load(open(f'{SRC}/track2.json'))
W = 284
def work(a):
    s, i, k, cx = a
    sr = cv2.dnn_superres.DnnSuperResImpl_create(); sr.readModel(f'{SRC}/models/FSRCNN_x4.pb'); sr.setModel('fsrcnn', 4)
    im = cv2.imread(f'{SRC}/r2/{i:05d}.png'); x0 = int(round(min(max(cx - W / 2, 0), 1120 - W)))
    up = sr.upsample(im[:, x0:x0 + W]); up = cv2.resize(up, (1080, 1920), interpolation=cv2.INTER_LANCZOS4)
    bl = cv2.GaussianBlur(up, (0, 0), 2.0); up = cv2.addWeighted(up, 1.45, bl, -0.45, 0)
    hsv = cv2.cvtColor(up, cv2.COLOR_BGR2HSV).astype(np.float32); hsv[..., 1] *= 1.12
    v = hsv[..., 2] / 255.0; hsv[..., 2] = np.clip(255 * (v ** 0.85) * 1.04, 0, 255)
    up = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)
    cv2.imwrite(f'{OUT}/{s}/{k:04d}.jpg', up, [cv2.IMWRITE_JPEG_QUALITY, 93])
jobs = []
for s, d in tr.items():
    os.makedirs(f'{OUT}/{s}', exist_ok=True)
    jobs += [(s, d['i0'] + j, j + 1, x) for j, x in enumerate(d['x'])]
with ProcessPoolExecutor(4) as ex: list(ex.map(work, jobs, chunksize=6))
print({s: len(d['x']) for s, d in tr.items()})
