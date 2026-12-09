# @notarobotsf 릴스 — showreel 스킬 파이프라인 (12/3부터 기본)

사용자 결정(12/2): "내일부터 이 스킬로 만들어". 스킬: https://github.com/revfactory/showreel

## 준비 (매 세션)
```bash
git clone -q --depth 1 https://github.com/revfactory/showreel ~/.claude/skills/showreel   # 없으면
S=~/.claude/skills/showreel/scripts
python3 $S/preflight.py                      # ElevenLabs·codex 없음 → 합성/코드 그래픽 경로
python3 $S/new_project.py ~/sr-noXX --ratio 9:16 --duration 15
# 폰트: 이 환경은 cdn·Google Fonts 접속이 막혀 Pretendard 확보 실패 →
#   npm i pretendard 후 PretendardVariable.woff2 를 ~/sr-noXX/reel/fonts/ 에 넣고 new_project.py 를 한 번 더 실행
cp index.html ~/sr-noXX/reel/index.html      # 브랜드 색 토큰·.lab/.foot/.vid/.tile/.h1 스타일(라이트 기준, 다크 날은 토큰만 교체)
```
렌더러는 시스템 Chrome(/usr/bin/google-chrome)을 쓴다.

## 순서 (SKILL.md 0~11단계를 뉴스 릴스에 맞춘 것)
1. 콘셉트 후보 3개 → 1개 고르기(첫 1초 장면, 장면 구성, 한글을 쓰는 방식). `concept.md`에 기록. NO.28은 "공항 출발 안내판(스플릿 플랩)".
2. 브랜드 고정값은 바꾸지 않는다: 그리드 모드 팔레트(다크/라이트), Pretendard, 반말 평서체, 13~15초, 4장면(훅 → 구조 → 증거 → 한 장 요약+한 줄+펀치라인),
   상단 라벨 "NOT A ROBOT —— NO. XX · 카테고리", 하단 "Video · 회사 / Source · 매체" + "0N / 04", 단색 배경(도트 금지), 금지 문구(스타일 가이드 3장).
3. 음악: **12/8부터 재즈힙합(사용자: "Nujabes dj shota 느낌으로 배경음악은 앞으로 깔아줘")** — `music_jazzhop.py --no <NO> --dur <길이> --pings <장면 경계들> --sf gu/GeneralUser-GS.sf2 --out audio/music/music.wav`. 변형 5개가 NO % 5로 돈다. 리뷰 메시지에 변형 이름을 적는다. 아래 로파이 규칙은 이전 기록.
   (이전) **매일 다른 로파이(12/3 사용자 요청)** — `music_lofi_daily.py --no <NO> --dur <길이> --pings <장면 경계들> --sf gu/GeneralUser-GS.sf2 --out audio/music/music.wav`. 프리셋 7개(로즈·나일론 기타·칼림바·재즈 피아노·비브라폰·테이프 신스·뮤직박스, 78~90BPM, 키·진행·드럼·질감이 다름)가 NO % 7로 돈다. 리뷰 메시지에 그날 프리셋 이름을 적는다. (이전 고정곡: 로파이 칠합 오리지널(`music_lofi.py`, GeneralUser GS + tinysoundfont, 86BPM, 코드 안 음만, 리버브 꼬리 + 1.5초 페이드). 장면 경계를 마디/전환 핑에 맞춘다.
4. `script.json`(lines: [], scenes, sfx, music) → `music_tools.py analyze` → `timeline.py --music-analysis`.
5. 사용자 녹화본은 크롭(UI·자막·워터마크·실존 인물 제외) 후 30fps JPG 시퀀스로 `assets/img/cN/` 에 두고, 장면에서 `REEL.img`로 전부 미리 불러 canvas `drawImage`로 그린다(img.src 교체는 캡처가 늦어 쓰지 않는다).
6. `scenes.js` 작성(참고: `scenes_NO28.js` — flaps() 스플릿 플랩, edge() 푸시 전환, 펀치 인, 캔버스 궤도 그림). 시각은 `cue('scene.sNN')`.
7. 스틸 → `contact_sheet.py` 로 보고 고친다 → 초안 `render.mjs --scale 0.5` → `motion_check.py`(1초 넘는 멈춤 0곳 목표) → 최종 `render.mjs --sub 4 --format png --workers 2`
   → `mix.py`(-14 LUFS) → `finish.py --name notarobotsf_NOXX` → `qa_check.py`. 시트는 반드시 Read로 본다.
8. 커버는 기존 방식(HTML 1080x1920, 킥커 "오늘의 로봇 NO.xx · 카테고리", 질문형 제목).

## 참고 수치 (NO.28 샘플)
- 최종 렌더 14.4초 = 약 84초(워커 2, 서브 4). 멈춘 화면 39%·큰 움직임 p90 4.7(쇼릴 기준 8%·15 미달, 글자 읽을 시간 때문). 1초 넘는 멈춤 0곳.
- 플랩 효과음은 음악 대비 작게 나옴 → 필요하면 gain_db를 더 올린다.
