# 이번 주 로봇 5 — weekly carousel builder (template, week 48 = 2026-11-30)

Video carousel, 7 slides, 1080x1350 MP4. Cream #FFF6E5, Pretendard, Apple-style layout.

Setup (in this folder):
- `npm pack pretendard@1.3.9 && tar xzf pretendard-1.3.9.tgz` (fonts at package/dist/web/static/woff2)
- `pip install --break-system-packages --no-deps tinysoundfont scipy`; `git clone --depth 1 https://github.com/mrbumpy409/GeneralUser-GS gu` (music.py expects gu/GeneralUser-GS.sf2)
- Extract the week's reel footage (company video region only, no reel text/labels) from ../../reels/notarobotsf_NOxx.mp4:
  - stills: `fr/bg_<NO>.jpg` (crop=1080:H:0:Y, footage band is y≈300–1060 scene 1, y≈300–820 scenes 2–3)
  - 30fps sequences: `seq/<name>/%03d.jpg` (avoid fade dips between scenes)
- Edit `slides=[...]` and `SPECS`, cover() frames, then:
  - `python3 carousel.py` (stills) → `python3 carousel.py --anim` (all 7 frame sets, `--cover` / `--last` for one)
  - ffmpeg each `anim/sN/%03d.png` → x264 crf 15, yuv420p, faststart
  - `python3 music.py` → m8.wav (cover, 8s) / m6.wav (6s); mux AAC 192k
Cover = 8s: teacher 구구 (teacher2, no glasses) walks in from right, bubble 1 "지난주, 정리해줄게", bubble 2 "1번, <first story>", taps pointer, walks out.
Slides 2–7 = 6s. No 구구 drawing outside the cover. Slide 7 label "구구 생각", footer "from SF 구구".
