/* NO.41 Google HRI plugin v2 — "채점받는 손 인사": 사람 영상 → 로봇 → Gemini 채점 → 안전 규칙 */
const { ease, prog, win, kf, spring, clamp, lerp, rand, noise, split, stagger, css, h, s, cue } = REEL;
const DUR = 15.4;
REEL.config({ duration: DUR, fps: 30, width: 1080, height: 1920, audio: null });

const V = '#7C5CE0', VL = '#F1ECFF', BG = '#F4F3F0', CARD = '#FFFFFF', LINE = '#E6E4DF', TX = '#141414', SUB = '#6B6B6B', Y = '#FFE76A', DK = '#101018', RED = '#E5484D', RL = '#FDECEC', GR = '#1E9E5A';
const M = 72;
const B = [0, 3.2, 7.0, 11.4, DUR];
const seq = (dir, n) => Array.from({ length: n }, (_, i) => REEL.img(`../assets/vid/${dir}/${String(i + 1).padStart(4, '0')}.jpg`));
const st = document.createElement('style');
st.textContent = `
#stage{background:${BG};color:${TX};font-family:Pretendard,sans-serif;letter-spacing:-0.02em}
#stage *{box-sizing:border-box}
.k{font-weight:700;color:${SUB};font-size:26px;letter-spacing:.1em}
.H{font-weight:800;font-size:72px;line-height:1.22;letter-spacing:-0.04em}
.cap{font-size:30px;color:${SUB};font-weight:600;line-height:1.45}
.bb{position:absolute;background:rgba(255,255,255,.97);color:#16121F;border-radius:40px;padding:22px 30px 24px;font-weight:700;font-size:38px;line-height:1.3;letter-spacing:-0.025em;
  box-shadow:0 2px 6px rgba(20,10,50,.08),0 18px 44px rgba(20,10,50,.28)}
.bb .tag{display:inline-flex;font-size:20px;font-weight:800;color:${V};background:${VL};border-radius:999px;padding:5px 13px;margin-bottom:10px;letter-spacing:.02em}
.chip{display:inline-flex;align-items:center;gap:8px;font-size:24px;font-weight:800;border-radius:999px;padding:8px 18px;white-space:nowrap}
.row{display:flex;align-items:center;gap:18px;font-size:33px;font-weight:700;letter-spacing:-0.03em;padding:14px 0;border-bottom:1px solid ${LINE}}
.ic{flex:none;width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:900;color:#fff}
`;
document.head.appendChild(st);
function chrome(el, page, credit, dark) {
  const c = dark ? 'rgba(255,255,255,.82)' : SUB;
  const top = h('div', 'a', el); css(top, { left: M + 'px', right: M + 'px', top: '120px', display: 'flex', justifyContent: 'space-between' });
  top.innerHTML = `<span class="k" style="color:${c}">NOT A ROBOT —— NO. 41 · <b style="color:${dark ? '#C9B8FF' : V}">BRAIN</b></span><span class="k" style="color:${c}">0${page} / 04</span>`;
  if (credit) { const ft = h('div', 'a', el); css(ft, { left: M + 'px', top: '162px', fontSize: '22px', fontWeight: 600, color: dark ? 'rgba(255,255,255,.65)' : '#8A8A8A' }); ft.textContent = credit; }
}
function rise(e, lt, t0, d = 24) { const p = prog(lt, t0, 0.5, ease.snap); css(e, { opacity: p, transform: `translateY(${(1 - p) * d}px)` }); }
function pop(e, lt, t0, extra = '') { const sp = spring(lt, t0, 2.3, 0.55); css(e, { opacity: prog(lt, t0, 0.12), transform: `scale(${lerp(0.82, 1, clamp(sp, 0, 1.08))}) ${extra}` }); }
function panel(el, x, y, w, hh, r, border, shadow = '0 24px 60px rgba(0,0,0,.28)') {
  const wrap = h('div', 'a', el); css(wrap, { left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px', borderRadius: r + 'px', overflow: 'hidden', boxShadow: shadow, border: border || 'none', boxSizing: 'border-box' });
  const c = h('canvas', '', wrap); c.width = w; c.height = hh; css(c, { width: '100%', height: '100%', display: 'block' });
  return { wrap, g: c.getContext('2d'), w, hh };
}
/* frames are 960x640 cells (official GIF, upscaled); usable rows 90..630 */
function drawCover(P, img, zoom = 1, cx = 480) {
  const sh = 540 / zoom, sw = Math.min(960, sh * P.w / P.hh), sh2 = sw * P.hh / P.w, sy = 90 + (540 - sh2) / 2;
  P.g.drawImage(img, clamp(cx - sw / 2, 0, 960 - sw), sy, sw, sh2, 0, 0, P.w, P.hh);
}
function drawP(P, img, zoom = 1) { const sw = 720 / zoom, sh = sw * P.hh / P.w; P.g.drawImage(img, (720 - sw) / 2, Math.max(0, (960 - sh) / 2 - 20), sw, sh, 0, 0, P.w, P.hh); }
function drawFit(P, img, bg) { P.g.fillStyle = bg; P.g.fillRect(0, 0, P.w, P.hh); const hh = P.hh, w = hh * 0.75; P.g.drawImage(img, 0, 0, 720, 960, (P.w - w) / 2, 0, w, hh); }
function salF(lt, off = 0) { const n = 52, k = (Math.floor(lt * 24) + off) % (2 * n); return 36 + (k < n ? k : 2 * n - k - 1); }
function label(el, x, y, t, on) { const d = h('div', 'a chip', el); css(d, { left: x + 'px', top: y + 'px', background: on ? V : 'rgba(255,255,255,.94)', color: on ? '#fff' : TX, boxShadow: '0 4px 12px rgba(0,0,0,.18)' }); d.textContent = t; return d; }

/* 공통: 위쪽 영상 띠(y 200~760) — 왼쪽 사람(자르지 않음), 오른쪽 G1 렌더, 아래로 배경색에 녹아듦 (NO.40 띠 방식) */
function duo(el, top, hh) {
  const c = h('canvas', 'a', el); c.width = 2160; c.height = hh * 2; css(c, { left: 0, top: top + 'px', width: '1080px', height: hh + 'px' });
  const sc = h('div', 'a', el); css(sc, { left: 0, right: 0, top: top + 'px', height: hh + 'px', background: `linear-gradient(${BG} 0%, rgba(244,243,240,0) 10%, rgba(244,243,240,0) 78%, ${BG} 100%)` });
  return c.getContext('2d');
}
function drawDuo(g, hum, rob, hh, z = 1) {
  const H2 = hh * 2; g.save(); g.translate(1080, H2 * 0.55); g.scale(z, z); g.translate(-1080, -H2 * 0.55);
  g.fillStyle = '#DFDED9'; g.fillRect(0, 0, 1078, H2);
  const w = H2 * 0.75; g.drawImage(hum, 0, 0, 720, 960, (1078 - w) / 2, 0, w, H2);
  g.fillStyle = BG; g.fillRect(1078, 0, 4, H2);
  g.drawImage(rob, 0, 0, 1080, 1120, 1082, 0, 1078, H2); g.restore();
}

/* ① 풀블리드: 왼쪽 사람 | 오른쪽 Unitree G1 + 로봇 속마음 + 두 줄 제목 (NO.40 타이틀 방식) */
REEL.scene({ id: 's1', start: 0, end: B[1] - 0.5 / 30,
  setup(el) {
    this.hf = seq('hs', 120); this.rf = seq('g1s_tall', 126);
    const bg = h('div', 'full', el); css(bg, { background: '#000' });
    this.cv = h('canvas', 'full', el); this.cv.width = 1080; this.cv.height = 1920; this.g = this.cv.getContext('2d');
    const g1 = h('div', 'full', el); css(g1, { background: 'linear-gradient(rgba(0,0,0,.72) 0%, rgba(0,0,0,.35) 7%, rgba(0,0,0,0) 14%, rgba(0,0,0,0) 44%, rgba(0,0,0,.55) 54%, rgba(0,0,0,.9) 62%, #000 72%)' });
    this.lab = h('div', 'a', el); css(this.lab, { left: M + 'px', right: M + 'px', top: '1072px', display: 'flex', justifyContent: 'space-between', fontSize: '26px', fontWeight: 650, color: 'rgba(255,255,255,.66)' });
    this.lab.innerHTML = `<span>🎥 사람 영상 · 구글 샘플(AI 합성 인물)</span><span>🤖 Unitree G1 · MuJoCo</span>`;
    this.wrap = h('div', 'a', el); css(this.wrap, { left: '600px', top: '196px', transformOrigin: '15% 100%' });
    const b = h('div', 'bb', this.wrap); css(b, { position: 'relative', width: 'max-content', fontSize: '38px', padding: '20px 28px 22px' }); b.innerHTML = `<span class="tag">로봇 속마음 · 예시</span><br>이렇게…? 따라 해볼게 ✋`;
    const t = s('svg', { viewBox: '0 0 70 56', width: 70, height: 56 }, this.wrap); t.setAttribute('class', 'a'); css(t, { left: '40px', top: '120px' }); s('path', { d: 'M8 0 L50 0 C 40 18, 22 38, 2 54 C 12 34, 14 16, 8 0 Z', fill: 'rgba(255,255,255,.97)' }, t);
    this.kick = h('div', 'a', el); css(this.kick, { left: M + 'px', top: '1122px', fontSize: '34px', fontWeight: 700, color: 'rgba(255,255,255,.9)' });
    this.kick.innerHTML = `오늘의 로봇 NO.41 · <span style="color:#C9B8FF">Google HRI 플러그인</span>`;
    this.t = h('div', 'a', el); css(this.t, { left: M + 'px', right: '40px', top: '1180px', fontSize: '92px', fontWeight: 850, lineHeight: 1.16, letterSpacing: '-0.045em', color: '#fff' });
    this.t.innerHTML = `사람 영상 하나 보고<br><span class="y" style="color:${Y};display:inline-block">경례</span> 배운 로봇`;
    chrome(el, 1, 'Video · Google DeepMind 샘플 클립 · 로봇: MuJoCo로 렌더한 Unitree G1', true);
  },
  render(lt) {
    const g = this.g, z = lerp(1.0, 1.04, lt / 3.2);
    g.fillStyle = '#DFDED9'; g.fillRect(0, 0, 538, 1920);
    const hh = 860 * z, ww = hh * 0.75; g.save(); g.beginPath(); g.rect(0, 0, 538, 1920); g.clip();
    g.drawImage(this.hf[salF(lt, 0)], 0, 0, 720, 960, 284 - ww * 0.5, 190 - (hh - 860) * 0.5, ww, hh); g.restore();
    g.save(); g.beginPath(); g.rect(542, 0, 538, 1920); g.clip();
    const rh = 1150 * 1.08 * z, rw = rh * 1080 / 2300; g.drawImage(this.rf[Math.min(80, Math.floor(lt * 30) + 20)], 811 - rw / 2, 20 - (rh - 1242) * 0.3, rw, rh); g.restore();
    g.fillStyle = '#000'; g.fillRect(538, 0, 4, 1920);
    pop(this.wrap, lt, 0.7); rise(this.lab, lt, 0.3, 8);
    const yb = 1 + 0.08 * Math.max(0, 1 - Math.abs(lt - 1.0) / 0.25); this.t.querySelector('.y').style.transform = `scale(${yb})`;
  } });

/* ② HRI 플러그인이 뭐야? — 영상 띠 + 정의 + 흐름 3칸 */
REEL.scene({ id: 's2', start: B[1] - 0.5 / 30, end: B[2] - 0.5 / 30,
  setup(el) {
    this.hf = seq('hs', 120); this.rf = seq('g1s_bl', 126); this.g = duo(el, 200, 560);
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '790px' }); this.hd.innerHTML = `<span style="color:${V}">HRI 플러그인</span>이 뭐야?`;
    this.sb = h('div', 'a', el); css(this.sb, { left: M + 'px', right: M + 'px', top: '892px', fontSize: '32px', fontWeight: 650, color: SUB, lineHeight: 1.42 });
    this.sb.innerHTML = `HRI = Human-Robot Interaction, 사람과 로봇의 소통.<br>구글 AI 코딩 도구 <b style="color:${TX}">Antigravity</b>의 새 로봇 플러그인 4종 중 하나`;
    const box = (x, w, html, on) => { const d = h('div', 'a', el); css(d, { left: x + 'px', width: w + 'px', top: '1012px', height: '224px', background: on ? V : CARD, color: on ? '#fff' : TX, border: on ? 'none' : `1px solid ${LINE}`, borderRadius: '28px', padding: '22px 20px', boxShadow: on ? '0 14px 34px rgba(124,92,224,.32)' : '0 8px 24px rgba(20,10,50,.06)' }); d.innerHTML = html; return d; };
    this.b1 = box(72, 290, `<div style="font-size:24px;font-weight:850;color:${SUB};letter-spacing:.04em">넣는 것</div><div style="margin-top:10px;font-size:32px;font-weight:780;line-height:1.3">사람 영상<br>+ 내 로봇 모델<br>+ “따라 해 줘”</div>`, false);
    this.b2 = box(395, 290, `<div style="font-size:24px;font-weight:850;opacity:.85;letter-spacing:.04em">HRI 플러그인</div><div style="margin-top:10px;font-size:32px;font-weight:780;line-height:1.3">Gemini가<br>몸짓을 짜고<br>스스로 채점</div>`, true);
    this.b3 = box(718, 290, `<div style="font-size:24px;font-weight:850;color:${V};letter-spacing:.04em">나오는 것</div><div style="margin-top:10px;font-size:32px;font-weight:780;line-height:1.3">로봇용 몸짓<br>파일 + 확인 영상<br>→ 실제 로봇</div>`, false);
    css(this.b3, { border: `3px solid ${V}` });
    this.ar = [362, 685].map(x => { const d = h('div', 'a', el); css(d, { left: x + 'px', width: '33px', top: '1096px', textAlign: 'center', fontSize: '36px', fontWeight: 900, color: V }); d.textContent = '→'; return d; });
    this.ft = h('div', 'a cap', el); css(this.ft, { left: M + 'px', right: M + 'px', top: '1258px', fontSize: '27px' }); this.ft.innerHTML = `Gemini: 동작 체크리스트 → 관절 키프레임 → 시뮬레이션 → 채점 반복<br>누구나 무료 · Apache 2.0 · GitHub 공개 · 제스처 하나에 약 10~30분`;
    chrome(el, 2, 'Video · Google DeepMind 샘플 · MuJoCo(Unitree G1)');
  },
  render(lt) {
    drawDuo(this.g, this.hf[salF(lt, 20)], this.rf[Math.min(80, Math.floor(lt * 30) + 20)], 560, lerp(1.0, 1.07, lt / 3.8));
    rise(this.hd, lt, 0.0); rise(this.sb, lt, 0.2, 10);
    rise(this.b1, lt, 0.6); rise(this.ar[0], lt, 0.95, 8); rise(this.b2, lt, 1.1); rise(this.ar[1], lt, 1.45, 8); rise(this.b3, lt, 1.6); rise(this.ft, lt, 2.2, 8);
  } });

/* ③ Gemini 채점: 한 번만 흔들면 55 → 사람처럼 여러 번 70 (NO.40 숫자 카드 방식) */
REEL.scene({ id: 's3', start: B[2] - 0.5 / 30, end: B[3] - 0.5 / 30,
  setup(el) {
    this.hf = seq('hs', 120); this.rf = seq('g1s_bc', 135); this.g = duo(el, 200, 560);
    this.st = h('div', 'a chip', el); css(this.st, { left: M + 'px', top: '772px', fontSize: '28px', color: '#fff' });
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '846px' }); this.hd.innerHTML = `로봇 경례,<br>Gemini가 채점한다`;
    this.row = h('div', 'a', el); css(this.row, { left: M + 'px', right: M + 'px', top: '1046px', display: 'flex', gap: '24px' });
    this.row.innerHTML = `
      <div class="c1" style="flex:1;background:${CARD};border:1px solid ${LINE};border-radius:36px;padding:30px 34px">
        <div style="font-size:33px;font-weight:750;color:${SUB}">🖐 한 군데 어긋나면</div>
        <div style="display:flex;align-items:baseline;gap:10px;margin-top:8px"><span class="n1" style="font-size:128px;font-weight:850;color:#8E8E8A;line-height:1;font-variant-numeric:tabular-nums">0</span><span style="font-size:32px;font-weight:850;color:${RED}">최대</span></div></div>
      <div class="c2" style="flex:1;background:${VL};border:3px solid ${V};border-radius:36px;padding:28px 32px">
        <div style="font-size:33px;font-weight:750;color:${V}">✅ 체크리스트 전부</div>
        <div style="display:flex;align-items:baseline;gap:10px;margin-top:8px"><span class="n2" style="font-size:128px;font-weight:850;color:${V};line-height:1;font-variant-numeric:tabular-nums">0</span><span class="ok" style="font-size:32px;font-weight:850;color:${V}">통과</span></div></div>`;
    this.c1 = this.row.querySelector('.c1'); this.c2 = this.row.querySelector('.c2'); this.n1 = this.row.querySelector('.n1'); this.n2 = this.row.querySelector('.n2'); this.ok = this.row.querySelector('.ok');
    this.cc = h('div', 'a', el); css(this.cc, { left: M + 'px', right: M + 'px', top: '1296px', fontSize: '44px', fontWeight: 800, letterSpacing: '-0.03em' }); this.cc.innerHTML = `70점 = <span style="color:${V}">모든 요소를 보여줬다</span>`;
    this.nt = h('div', 'a cap', el); css(this.nt, { left: M + 'px', right: M + 'px', top: '1366px', fontSize: '27px' }); this.nt.textContent = '하나라도 ‘부분’이면 최대 55 · 사람 영상끼리도 약 70 · 예시 장면';
    chrome(el, 3, 'Video · Google DeepMind 샘플 · MuJoCo(Unitree G1)');
  },
  render(lt) {
    const R2 = 2.35;
    drawDuo(this.g, this.hf[salF(lt, 20)], this.rf[Math.min(134, Math.floor(lt * 30))], 560, lerp(1.0, 1.07, lt / 4.4));
    const r2 = lt >= R2;
    this.st.textContent = r2 ? '라운드 2 · 손끝을 이마로, 손바닥 아래로' : '라운드 1 · 손이 이마 옆, 손바닥이 앞';
    css(this.st, { background: r2 ? V : RED, opacity: prog(lt, 0.2, 0.2) });
    rise(this.hd, lt, 0.0); rise(this.c1, lt, 0.35); rise(this.c2, lt, 0.55);
    this.n1.textContent = Math.round(prog(lt, 0.7, 0.9, ease.outCubic) * 55);
    this.n2.textContent = Math.round(prog(lt, R2 + 0.3, 0.8, ease.outCubic) * 70);
    css(this.ok, { opacity: prog(lt, R2 + 1.1, 0.2) });
    const pp = 1 + 0.05 * Math.max(0, 1 - Math.abs(lt - (R2 + 1.15)) / 0.2); css(this.n2, { transform: `scale(${pp})`, transformOrigin: '0 70%' });
    rise(this.cc, lt, R2 + 1.2); rise(this.nt, lt, R2 + 1.5, 8);
  } });

/* ④ 점수가 높아도 탈락하는 몸짓 → 펀치라인 */
REEL.scene({ id: 's4', start: B[3] - 0.5 / 30, end: DUR,
  setup(el) {
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '226px', fontSize: '76px' }); this.hd.innerHTML = `점수가 높아도<br><span style="color:${RED}">탈락</span>하는 몸짓`;
    const cards = [['🙋', '머리에 너무 가까운 손', '경례·손 인사처럼 머리 근처 동작은 거리를 잰다', '탈락', RED],
      ['🐢', '사람 템포 그대로', '사람 손짓은 관절이 초당 4~9라디안, 한도를 넘으면', '탈락', RED],
      ['🖐', '못 하는 동작 요구', '손가락 없는 로봇엔 ‘가리키기’를 처음부터 빼고 채점', '미리 제외', V]];
    this.cs = cards.map(([e, t, d, b, c], i) => { const el2 = h('div', 'a', el);
      css(el2, { left: M + 'px', right: M + 'px', top: `${446 + i * 176}px`, height: '160px', background: CARD, border: `1px solid ${LINE}`, borderRadius: '30px', padding: '22px 28px', display: 'flex', gap: '22px', alignItems: 'center', boxShadow: '0 10px 30px rgba(20,10,50,.06)' });
      el2.innerHTML = `<div style="font-size:54px;line-height:1">${e}</div><div style="flex:1"><div style="display:flex;align-items:center;gap:12px"><span style="font-size:39px;font-weight:830;letter-spacing:-0.03em">${t}</span><span class="x" style="display:inline-block;font-size:24px;font-weight:850;color:#fff;background:${c};border-radius:10px;padding:4px 12px">${b}</span></div><div style="margin-top:6px;font-size:29px;font-weight:620;color:${SUB}">${d}</div></div>`; return el2; });
    this.pu = h('div', 'a H', el); css(this.pu, { left: M + 'px', right: M + 'px', top: '994px', fontSize: '80px' }); this.pu.innerHTML = `사람처럼 보이되,<br><span style="color:${V}">사람보다 천천히.</span>`;
    this.in = h('div', 'a', el); css(this.in, { left: M + 'px', right: M + 'px', top: '1202px', fontSize: '33px', fontWeight: 700, color: SUB, lineHeight: 1.4 }); this.in.innerHTML = `사람 옆에서는, 사람처럼 보이는 것보다 안전한 게 먼저.`;
    this.nt = h('div', 'a cap', el); css(this.nt, { left: M + 'px', right: M + 'px', top: '1300px', fontSize: '27px' }); this.nt.textContent = '회사 공개 자료 · 시뮬레이션은 균형·모터 힘 미점검 · 실제 로봇은 따로 검증';
    chrome(el, 4, 'Source · Google DeepMind 공개 코드');
  },
  render(lt) {
    rise(this.hd, lt, 0.0); this.cs.forEach((c, i) => rise(c, lt, 0.3 + i * 0.3));
    this.cs.forEach((c, i) => { const x = c.querySelector('.x'); const p = spring(lt, 0.55 + i * 0.3, 2.6, 0.45); x.style.transform = `scale(${lerp(1.15, 1, clamp(p, 0, 1.1))})`; x.style.opacity = prog(lt, 0.55 + i * 0.3, 0.08); });
    rise(this.pu, lt, 1.5); rise(this.in, lt, 2.1, 10); rise(this.nt, lt, 2.5, 8);
  } });

const SUBS = [[0.1, 3.1, '구글이 로봇한테<br>몸짓을 가르치는 도구를 공개했어요.'],
  [3.3, 6.9, '사람 영상이랑 로봇 모델을 넣으면,<br>로봇용 경례를 만들어 줘요.'],
  [7.1, 11.3, 'Gemini가 채점하는데,<br>한 군데만 어긋나도 55점에서 막혀요.'],
  [11.5, 15.0, '너무 빠르거나 머리에 가까우면 탈락.<br>사람처럼, 하지만 더 천천히요.']];
REEL.scene({ id: 'subs', start: 0, end: DUR,
  setup(el) {
    this.box = h('div', 'a', el); css(this.box, { left: 0, right: 0, top: '1468px', display: 'flex', justifyContent: 'center' });
    this.sp = h('div', '', this.box); css(this.sp, { background: 'rgba(17,17,17,.78)', color: '#fff', fontSize: '40px', fontWeight: 720, lineHeight: 1.38, padding: '18px 36px', borderRadius: '34px', textAlign: 'center', maxWidth: '960px', letterSpacing: '-0.02em' });
    this.fade = h('div', 'full', el); css(this.fade, { background: BG, opacity: 0 });
  },
  render(lt) {
    let on = null; for (const x of SUBS) if (lt >= x[0] - 0.05 && lt <= x[1] + 0.1) on = x;
    if (on) { if (this.sp.innerHTML !== on[2]) this.sp.innerHTML = on[2]; css(this.box, { opacity: clamp((lt - on[0] + 0.05) / 0.12, 0, 1) * clamp((on[1] + 0.1 - lt) / 0.1, 0, 1) }); }
    else css(this.box, { opacity: 0 });
    css(this.fade, { opacity: prog(lt, DUR - 0.35, 0.35, ease.linear) });
  } });
