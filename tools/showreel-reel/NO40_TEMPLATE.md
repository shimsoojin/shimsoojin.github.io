# NO.40 visual template (showreel engine)

`scenes_NO40_template.js` is the reference scene file for @notarobotsf news reels (NO.40 v5, approved 12/18).
See the project style guide sections 7-1 to 7-3 for the rules.

How to reuse:
1. `python3 <showreel>/scripts/new_project.py <dir> --ratio 9:16 --duration 15 --fps 30`
2. Put PretendardVariable.woff2 in `<dir>/reel/fonts/` and run new_project.py again.
3. Copy this file to `<dir>/reel/scenes.js`, then change: NO number, palette (grid mode / category color),
   scene boundaries `B` (= voice sentence starts), footage folders `assets/vid/s1..s3`, texts, and `SUBS`.
4. Footage frames: `assets/vid/s1` (title, 60fps), `s2`, `s3` (30fps) as 0001.jpg...
5. Render: `node <showreel>/scripts/render.mjs --dir reel --out out/video.mp4 --sub 4 --format png --workers 3 --crf 14 --preset slow`
6. Music: `music_lofi_daily.py --preset 5 --dur <len> --pings <B1,B2,B3>`; mix voice (music -7 dB + sidechain).
