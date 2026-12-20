# EP.01 "가끔요" — pinned Gugu reel (Substack invite), work in progress

Status (2026-12-19): v7 sent for review (stamped 또또또, 항복 flag, baby Gugus scene, 구구.exe 응답 없음, moon face, ending wink). NOT approved, NOT posted.
Source of truth for decisions: project doc `claude/notarobotsf-log-EP01.md`.

## Rebuild from scratch
```
mkdir -p /home/claude/ep01 && cp tools/gugu-ep01/* /home/claude/ep01/ && cd /home/claude/ep01
npm i @fontsource/jua @fontsource/gaegu pretendard
git clone --depth 1 https://github.com/mrbumpy409/GeneralUser-GS gu
pip install --break-system-packages --no-deps tinysoundfont
python3 snap.py 1.5,9.0,13.6,17.2,21.0        # stills st_*.jpg to check
python3 render.py                              # 684 frames (22.8 s @30fps, 2x → Lanczos) into fr/
python3 ../shimsoojin.github.io/tools/showreel-reel/music_lofi_daily.py --preset 0 --dur 22.8 \
   --pings 3.2,7.6,11.2,15.0,18.3 --sf gu/GeneralUser-GS.sf2 --out music.wav
mkdir -p out && ffmpeg -y -framerate 30 -i fr/%04d.png -i music.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11" \
   -c:v libx264 -crf 14 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/notarobotsf_EP01.mp4
# cover = frame 0045 (1.5 s) → out/notarobotsf_EP01_cover.jpg
```
render.py reads the font-preload string from snap.py; paths are absolute to /home/claude/ep01.

## Timeline (reel.html setT)
- 0–3.2 cover: night room, Gugu tucked in duvet, sunk into big pillow, typing on small laptop (screen light on face), chocolate milk + tangerines on duvet, bedside lamp, window with moon. Title "가끔요" (yellow marker), sub "뉴스 말고, 구구가 가끔 쓰는 글".
- 3.2–7.6 day (cream): Gugu chomps news (냠냠냠), 32 news cards rain down and bury Gugu, +99 badge, heading swaps to big stamped "비슷한 소식이 또, 또, 또.", white 항복 flag pops out of the pile.
- 7.6–11.2: "일하고, 육아하고, 살다 보면 체할 것 같을 때가 있어요": two baby Gugus (hair tuft) — one hops on mom's head "엄마! 엄마!", one tugs at her side "놀아줘~" — while her phone pings "띵동! 또 속보"; tired squeeze eyes; popup "구구.exe 응답 없음 🫠 [기다리기][초코우유 먹이기]".
- 11.2–15.0 night: "그럴 땐 아주 랜덤한 주제로, 마음의 소리를 써요" + 3 real published Substack titles.
- 15.0–18.3: "그리고 요즘, 쓰고 있는 글…" + 3 teaser titles (blinking cursor).
- 18.3–22.8: "빠른 뉴스가 좀 지겨울 땐 여기서 천천히 얘기해요", milk cheers "짠!", Substack card + "프로필 링크에 있어요".
