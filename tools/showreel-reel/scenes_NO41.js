/* NO.41 Google HRI plugin v8 — HRI 플러그인이 뭔지 하나만 확실히: 정의 → 4단계 → 채점 → 쓰임 */
const { ease, prog, win, kf, spring, clamp, lerp, rand, noise, split, stagger, css, h, s, cue } = REEL;
const DUR = 20.8;
REEL.config({ duration: DUR, fps: 30, width: 1080, height: 1920, audio: null });

const V = '#7C5CE0', VL = '#F1ECFF', BG = '#F4F3F0', CARD = '#FFFFFF', LINE = '#E6E4DF', TX = '#141414', SUB = '#6B6B6B', Y = '#FFE76A', DK = '#101018', RED = '#E5484D', RL = '#FDECEC', GR = '#1E9E5A';
const M = 88;
const B = [0, 3.4, 7.8, 12.6, 16.6, DUR];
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
  top.innerHTML = `<span class="k" style="color:${c}">NOT A ROBOT —— NO. 41 · <b style="color:${dark ? '#C9B8FF' : V}">BRAIN</b></span><span class="k" style="color:${c}">0${page} / 05</span>`;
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
  const w = H2 * 0.75, x0 = (1078 - w) / 2; g.drawImage(hum, 0, 0, 720, 960, x0, 0, w, H2);
  for (const [a, b] of [[x0 - 2, x0 + 90], [x0 + w + 2, x0 + w - 90]]) { const gr = g.createLinearGradient(a, 0, b, 0); gr.addColorStop(0, '#DFDED9'); gr.addColorStop(1, 'rgba(223,222,217,0)'); g.fillStyle = gr; g.fillRect(Math.min(a, b), 0, Math.abs(b - a), H2); }
  g.fillStyle = BG; g.fillRect(1078, 0, 4, H2);
  g.drawImage(rob, 0, 0, 1080, 1120, 1082, 0, 1078, H2); g.restore();
}


const card = (el, css_) => { const d = h('div', 'a', el); css(d, Object.assign({ background: CARD, border: `1px solid ${LINE}`, borderRadius: '32px', boxShadow: '0 10px 28px rgba(20,10,50,.06)' }, css_)); return d; };

/* ① 풀블리드: 왼쪽 사람 | 오른쪽 Unitree G1 + 로봇 속마음 + 두 줄 제목 */
REEL.scene({ id: 's1', start: 0, end: B[1] - 0.5 / 30,
  setup(el) {
    this.hf = seq('hs', 120); this.rf = seq('g1s_tall', 126);
    const bg = h('div', 'full', el); css(bg, { background: '#000' });
    this.cv = h('canvas', 'full', el); this.cv.width = 1080; this.cv.height = 1920; this.g = this.cv.getContext('2d');
    const g1 = h('div', 'full', el); css(g1, { background: 'linear-gradient(rgba(0,0,0,.72) 0%, rgba(0,0,0,.35) 7%, rgba(0,0,0,0) 14%, rgba(0,0,0,0) 44%, rgba(0,0,0,.55) 53%, rgba(0,0,0,.9) 60%, #000 68%)' });
    this.lab = h('div', 'a', el); css(this.lab, { left: M + 'px', right: M + 'px', top: '1048px', display: 'flex', justifyContent: 'space-between', fontSize: '24px', fontWeight: 650, color: 'rgba(255,255,255,.66)' });
    this.lab.innerHTML = `<span>🎥 사람 영상 · 구글 샘플(AI 합성 인물)</span><span>🤖 Unitree G1 · MuJoCo</span>`;
    this.wrap = h('div', 'a', el); css(this.wrap, { left: '626px', top: '206px', transformOrigin: '15% 100%' });
    const b = h('div', 'bb', this.wrap); css(b, { position: 'relative', width: 'max-content', fontSize: '36px', padding: '20px 28px 22px' }); b.innerHTML = `<span class="tag">로봇 속마음 · 예시</span><br>따라 해볼게 ✋`;
    const t = s('svg', { viewBox: '0 0 70 56', width: 70, height: 56 }, this.wrap); t.setAttribute('class', 'a'); css(t, { left: '34px', top: '124px', transform: 'scale(.62)', transformOrigin: '0 0' }); s('path', { d: 'M8 0 L50 0 C 40 18, 22 38, 2 54 C 12 34, 14 16, 8 0 Z', fill: 'rgba(255,255,255,.97)' }, t);
    this.kick = h('div', 'a', el); css(this.kick, { left: M + 'px', top: '1140px', fontSize: '32px', fontWeight: 700, color: 'rgba(255,255,255,.9)' });
    this.kick.innerHTML = `오늘의 로봇 NO.41 · <span style="color:#C9B8FF">Google HRI 플러그인</span>`;
    this.t = h('div', 'a', el); css(this.t, { left: M + 'px', right: M + 'px', top: '1200px', fontSize: '84px', fontWeight: 850, lineHeight: 1.18, letterSpacing: '-0.045em', color: '#fff' });
    this.t.innerHTML = `사람 영상 하나 보고<br><span class="y" style="color:${Y};display:inline-block">경례</span> 배운 로봇`;
    chrome(el, 1, 'Video · Google 샘플 클립 · 로봇 렌더: MuJoCo', true);
  },
  render(lt) {
    const g = this.g, z = lerp(1.0, 1.04, lt / 3.4);
    g.fillStyle = '#DFDED9'; g.fillRect(0, 0, 538, 1920);
    const hh = 840 * z, ww = hh * 0.75; g.save(); g.beginPath(); g.rect(0, 0, 538, 1920); g.clip();
    g.drawImage(this.hf[salF(lt, 0)], 0, 0, 720, 960, 284 - ww * 0.5, 196 - (hh - 840) * 0.5, ww, hh); g.restore();
    g.save(); g.beginPath(); g.rect(542, 0, 538, 1920); g.clip();
    const rh = 1150 * 1.0 * z, rw = rh * 1080 / 2300; g.fillStyle = '#2B4466'; g.fillRect(542, 0, 538, 1920); g.drawImage(this.rf[Math.min(80, Math.floor(lt * 30) + 20)], 811 - rw / 2, 60 - (rh - 1150) * 0.3, rw, rh); g.restore();
    g.fillStyle = '#000'; g.fillRect(538, 0, 4, 1920);
    pop(this.wrap, lt, 0.7); rise(this.lab, lt, 0.3, 8);
    const yb = 1 + 0.08 * Math.max(0, 1 - Math.abs(lt - 1.0) / 0.25); this.t.querySelector('.y').style.transform = `scale(${yb})`;
  } });

/* ② HRI 플러그인이 뭐야? — 한 줄 정의 + 예전 vs 지금 */
REEL.scene({ id: 's2', start: B[1] - 0.5 / 30, end: B[2] - 0.5 / 30,
  setup(el) {
    this.hf = seq('hs', 120); this.rf = seq('g1s_bl', 126); this.g = duo(el, 200, 520);
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '752px' }); this.hd.innerHTML = `<span style="color:${V}">HRI 플러그인</span>이 뭐야?`;
    this.df = h('div', 'a', el); css(this.df, { left: M + 'px', right: M + 'px', top: '856px', fontSize: '40px', fontWeight: 800, lineHeight: 1.32, letterSpacing: '-0.03em' });
    this.df.innerHTML = `사람 영상을 보고, 로봇 몸짓을<br>대신 만들어 주는 AI 도구`;
    this.sb = h('div', 'a', el); css(this.sb, { left: M + 'px', right: M + 'px', top: '976px', fontSize: '27px', fontWeight: 620, color: SUB, lineHeight: 1.45 });
    this.sb.innerHTML = `HRI = Human-Robot Interaction · 구글 AI 코딩 도구<br>Antigravity에 끼우는 확장 기능 · 무료 공개`;
    const W2 = (1080 - 2 * M - 24) / 2;
    this.c1 = card(el, { left: M + 'px', width: W2 + 'px', top: '1086px', height: '250px', padding: '26px 28px' });
    this.c1.innerHTML = `<div style="font-size:25px;font-weight:800;color:${SUB}">예전</div><div style="margin-top:8px;font-size:29px;font-weight:720;line-height:1.35">사람이 관절 각도를<br>한 프레임씩 찍는다</div><div style="margin-top:14px;font-size:46px;font-weight:850;color:#8E8E8A;letter-spacing:-0.03em">몇 시간~몇 주</div>`;
    this.c2 = card(el, { left: (M + W2 + 24) + 'px', width: W2 + 'px', top: '1086px', height: '250px', padding: '24px 26px', background: VL, border: `3px solid ${V}` });
    this.c2.innerHTML = `<div style="font-size:25px;font-weight:800;color:${V}">HRI 플러그인</div><div style="margin-top:8px;font-size:29px;font-weight:720;line-height:1.35">사람 영상 한 편을<br>보여 주면 끝</div><div style="margin-top:14px;font-size:46px;font-weight:850;color:${V};letter-spacing:-0.03em">10~30분</div>`;
    chrome(el, 2, 'Source · Google Developers Blog · GitHub(gesture-refinement)');
  },
  render(lt) {
    drawDuo(this.g, this.hf[salF(lt, 20)], this.rf[Math.min(80, Math.floor(lt * 30) + 20)], 520, lerp(1.0, 1.06, lt / 4.4));
    rise(this.hd, lt, 0.0); rise(this.df, lt, 0.3); rise(this.sb, lt, 0.7, 10); rise(this.c1, lt, 1.3); rise(this.c2, lt, 1.9);
  } });

/* ③ Gemini가 하는 일, 4단계 — 단계가 차례로 켜진다 */
REEL.scene({ id: 's3', start: B[2] - 0.5 / 30, end: B[3] - 0.5 / 30,
  setup(el) {
    this.hf = seq('hs', 120); this.rf = seq('g1s_bl', 126); this.g = duo(el, 200, 440);
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '668px' }); this.hd.innerHTML = `안에서 Gemini가 하는 일`;
    const steps = [['체크리스트 만들기', '사람 영상에서 ‘경례의 핵심’ 2~4개 + 팔 자세 4요소'],
      ['관절 계획 짜기', '어느 관절을 언제, 얼마나 움직일지 키프레임으로'],
      ['시뮬레이션에서 해 보기', 'MuJoCo에서 여러 각도로 재생, 머리와 거리·관절 속도 측정'],
      ['채점하고 고치기', '사람 vs 로봇 영상을 비교, 기준을 넘을 때까지 최대 3번']];
    this.rows = steps.map(([t, d], i) => { const r = card(el, { left: M + 'px', right: M + 'px', top: `${780 + i * 150}px`, height: '134px', padding: '20px 26px', display: 'flex', alignItems: 'center', gap: '22px' });
      r.innerHTML = `<div class="n" style="flex:none;width:62px;height:62px;border-radius:50%;background:#ECE9F7;color:${V};font-size:32px;font-weight:900;display:flex;align-items:center;justify-content:center">${i + 1}</div><div><div style="font-size:35px;font-weight:820;letter-spacing:-0.03em">${t}</div><div style="margin-top:4px;font-size:26px;font-weight:620;color:${SUB};line-height:1.35">${d}</div></div>`; return r; });
    chrome(el, 3, 'Source · Google DeepMind 공개 코드(gesture-refinement)');
  },
  render(lt) {
    drawDuo(this.g, this.hf[salF(lt, 40)], this.rf[Math.min(80, Math.floor(lt * 30) + 20)], 440, lerp(1.0, 1.06, lt / 4.8));
    rise(this.hd, lt, 0.0);
    const on = clamp(Math.floor((lt - 0.5) / 1.05), -1, 3);
    this.rows.forEach((r, i) => { rise(r, lt, 0.25 + i * 0.18, 18); const act = i === on;
      r.style.background = act ? VL : CARD; r.style.border = act ? `3px solid ${V}` : `1px solid ${LINE}`;
      const n = r.querySelector('.n'); n.style.background = act ? V : (i < on ? '#CFC6F2' : '#ECE9F7'); n.style.color = act ? '#fff' : V; });
  } });

/* ④ 채점 예시: 한 군데 어긋나면 55 → 다 맞으면 70 */
REEL.scene({ id: 's4', start: B[3] - 0.5 / 30, end: B[4] - 0.5 / 30,
  setup(el) {
    this.hf = seq('hs', 120); this.rf = seq('g1s_bc', 135); this.g = duo(el, 200, 520);
    this.st = h('div', 'a chip', el); css(this.st, { left: M + 'px', top: '748px', fontSize: '27px', color: '#fff' });
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '824px', fontSize: '66px' }); this.hd.innerHTML = `채점은 이렇게`;
    const W2 = (1080 - 2 * M - 24) / 2;
    this.c1 = card(el, { left: M + 'px', width: W2 + 'px', top: '930px', height: '236px', padding: '26px 30px' });
    this.c1.innerHTML = `<div style="font-size:30px;font-weight:750;color:${SUB}">🖐 한 군데 어긋나면</div><div style="display:flex;align-items:baseline;gap:10px;margin-top:10px"><span class="n1" style="font-size:120px;font-weight:850;color:#8E8E8A;line-height:1;font-variant-numeric:tabular-nums">0</span><span style="font-size:30px;font-weight:850;color:${RED}">최대</span></div>`;
    this.c2 = card(el, { left: (M + W2 + 24) + 'px', width: W2 + 'px', top: '930px', height: '236px', padding: '24px 28px', background: VL, border: `3px solid ${V}` });
    this.c2.innerHTML = `<div style="font-size:30px;font-weight:750;color:${V}">✅ 체크리스트 전부</div><div style="display:flex;align-items:baseline;gap:10px;margin-top:10px"><span class="n2" style="font-size:120px;font-weight:850;color:${V};line-height:1;font-variant-numeric:tabular-nums">0</span><span class="ok" style="font-size:30px;font-weight:850;color:${V}">통과</span></div>`;
    this.n1 = this.c1.querySelector('.n1'); this.n2 = this.c2.querySelector('.n2'); this.ok = this.c2.querySelector('.ok');
    this.nt = h('div', 'a cap', el); css(this.nt, { left: M + 'px', right: M + 'px', top: '1196px', fontSize: '27px' }); this.nt.innerHTML = `70점 = 모든 요소를 보여줬다 (사람 영상끼리 비교해도 약 70)<br>예시 장면 · 점수 규칙은 Google 공개 코드 그대로`;
    chrome(el, 4, 'Video · Google DeepMind 샘플 · MuJoCo(Unitree G1)');
  },
  render(lt) {
    const R2 = 2.35;
    drawDuo(this.g, this.hf[salF(lt, 60)], this.rf[Math.min(134, Math.floor(lt * 30))], 520, lerp(1.0, 1.06, lt / 4.0));
    const r2 = lt >= R2;
    this.st.textContent = r2 ? '라운드 2 · 손끝을 이마로, 손바닥 아래로' : '라운드 1 · 손이 이마 옆, 손바닥이 앞';
    css(this.st, { background: r2 ? V : RED, opacity: prog(lt, 0.2, 0.2) });
    rise(this.hd, lt, 0.0); rise(this.c1, lt, 0.3); rise(this.c2, lt, 0.5);
    this.n1.textContent = Math.round(prog(lt, 0.6, 0.9, ease.outCubic) * 55);
    this.n2.textContent = Math.round(prog(lt, R2 + 0.3, 0.8, ease.outCubic) * 70);
    css(this.ok, { opacity: prog(lt, R2 + 1.1, 0.2) });
    rise(this.nt, lt, R2 + 1.2, 8);
  } });

/* ⑤ 어디에 쓸까 + 안전 + 펀치라인 (영상 없이 카드만, 크게) */
REEL.scene({ id: 's5', start: B[4] - 0.5 / 30, end: DUR,
  setup(el) {
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '236px', fontSize: '76px' }); this.hd.innerHTML = `그래서, <span style="color:${V}">어디에 쓸까?</span>`;
    const items = [['🏨', '호텔 안내 로봇', '인사 · 엘리베이터 가리키기 · 고개 숙여 인사<br>(구글이 든 예시)'],
      ['🤖', '몸이 전혀 다른 로봇도', '탁상 로봇 Tinybot에 몸짓 20가지를 옮겼다'],
      ['⚠️', '안전이 먼저', '머리 근처·너무 빠른 동작은 점수가 높아도 탈락']];
    this.rows = items.map(([e, t, d], i) => { const r = card(el, { left: M + 'px', right: M + 'px', top: `${380 + i * 186}px`, height: '166px', padding: '24px 30px', display: 'flex', alignItems: 'center', gap: '26px' });
      r.innerHTML = `<div style="font-size:60px;line-height:1">${e}</div><div><div style="font-size:40px;font-weight:830;letter-spacing:-0.03em">${t}</div><div style="margin-top:6px;font-size:29px;font-weight:620;color:${SUB};line-height:1.35">${d}</div></div>`; return r; });
    this.pu = h('div', 'a H', el); css(this.pu, { left: M + 'px', right: M + 'px', top: '1000px', fontSize: '80px', lineHeight: 1.18 }); this.pu.innerHTML = `로봇 몸짓도, 이제<br><span style="color:${V}">영상 한 편이면 된다.</span>`;
    this.in = h('div', 'a', el); css(this.in, { left: M + 'px', right: M + 'px', top: '1218px', fontSize: '34px', fontWeight: 700, color: SUB, lineHeight: 1.4 }); this.in.innerHTML = `일 잘하는 손 다음은, <b style="color:${TX}">사람과 통하는 몸짓.</b>`;
    chrome(el, 5, 'Source · Google DeepMind 공개 코드 · 회사 발표 · 시뮬레이션 기준');
  },
  render(lt) {
    rise(this.hd, lt, 0.0); this.rows.forEach((r, i) => rise(r, lt, 0.3 + i * 0.35)); rise(this.pu, lt, 1.7); rise(this.in, lt, 2.3, 10);
  } });

const SUBS = [[0.1, 3.3, '구글이 로봇한테 몸짓을 가르치는<br>HRI 플러그인을 공개했어요.'],
  [3.5, 7.7, '예전엔 사람이 관절 각도를 하나하나 찍었는데,<br>이제 사람 영상 한 편이면 돼요.'],
  [7.9, 12.5, 'Gemini가 동작을 체크리스트로 쪼개고,<br>시뮬레이션에서 시켜 보고, 직접 채점해요.'],
  [12.7, 16.5, '한 군데만 어긋나도 55점,<br>다 맞아야 70점으로 통과예요.'],
  [16.7, 20.4, '호텔 로봇의 인사나 길 안내처럼,<br>사람 곁 로봇의 몸짓을 만드는 도구예요.']];
REEL.scene({ id: 'subs', start: 0, end: DUR,
  setup(el) {
    this.box = h('div', 'a', el); css(this.box, { left: 0, right: 0, top: '1468px', display: 'flex', justifyContent: 'center' });
    this.sp = h('div', '', this.box); css(this.sp, { background: 'rgba(17,17,17,.78)', color: '#fff', fontSize: '38px', fontWeight: 720, lineHeight: 1.38, padding: '18px 36px', borderRadius: '34px', textAlign: 'center', maxWidth: '944px', letterSpacing: '-0.02em' });
    this.fade = h('div', 'full', el); css(this.fade, { background: BG, opacity: 0 });
  },
  render(lt) {
    let on = null; for (const x of SUBS) if (lt >= x[0] - 0.05 && lt <= x[1] + 0.1) on = x;
    if (on) { if (this.sp.innerHTML !== on[2]) this.sp.innerHTML = on[2]; css(this.box, { opacity: clamp((lt - on[0] + 0.05) / 0.12, 0, 1) * clamp((on[1] + 0.1 - lt) / 0.1, 0, 1) }); }
    else css(this.box, { opacity: 0 });
    css(this.fade, { opacity: prog(lt, DUR - 0.35, 0.35, ease.linear) });
  } });
