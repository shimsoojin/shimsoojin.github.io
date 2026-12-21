/* NO.41 Google HRI plugin — "거울 놀이": 사람 영상 ↔ 로봇이 같은 몸짓 */
const { ease, prog, win, kf, spring, clamp, lerp, rand, noise, split, stagger, css, h, s, cue } = REEL;
const DUR = 14.2;
REEL.config({ duration: DUR, fps: 30, width: 1080, height: 1920, audio: null });

const V = '#7C5CE0', VL = '#F1ECFF', BG = '#F4F3F0', CARD = '#FFFFFF', LINE = '#E6E4DF', TX = '#141414', SUB = '#6B6B6B', Y = '#FFE76A', DK = '#101018';
const M = 72;
const B = [0, 3.5, 7.0, 10.5, DUR];
const seq = (dir, n) => Array.from({ length: n }, (_, i) => REEL.img(`../assets/vid/${dir}/${String(i + 1).padStart(4, '0')}.jpg`));
const st = document.createElement('style');
st.textContent = `
#stage{background:${BG};color:${TX};font-family:Pretendard,sans-serif;letter-spacing:-0.02em}
.k{font-weight:700;color:${SUB};font-size:23px;letter-spacing:.12em}
.H{font-weight:800;font-size:64px;line-height:1.22;letter-spacing:-0.04em}
.cap{font-size:26px;color:${SUB};font-weight:600;line-height:1.45}
.bb{position:absolute;background:rgba(255,255,255,.97);color:#16121F;border-radius:44px;padding:26px 34px 28px;font-weight:650;font-size:40px;line-height:1.36;letter-spacing:-0.025em;
  box-shadow:0 2px 6px rgba(20,10,50,.08),0 18px 44px rgba(20,10,50,.22);border:1px solid rgba(20,10,50,.06)}
.bb .tag{display:inline-flex;align-items:center;font-size:21px;font-weight:800;color:${V};background:${VL};border-radius:999px;padding:6px 14px;margin-bottom:12px;letter-spacing:.02em}
.chip{display:inline-flex;align-items:center;gap:8px;font-size:24px;font-weight:800;border-radius:999px;padding:8px 18px}
.tail{position:absolute}
`;
document.head.appendChild(st);
function tail(el, x, y) { const t = s('svg', { viewBox: '0 0 70 56', width: 70, height: 56 }, el); t.setAttribute('class', 'tail');
  css(t, { left: x + 'px', top: y + 'px', width: '70px', height: '56px', transform: 'scaleY(-1)' }); s('path', { d: 'M8 0 L50 0 C 40 18, 22 38, 2 54 C 12 34, 14 16, 8 0 Z', fill: 'rgba(255,255,255,.97)' }, t); return t; }
function chrome(el, page, credit, dark) {
  const c = dark ? 'rgba(255,255,255,.82)' : SUB;
  const top = h('div', 'a', el); css(top, { left: M + 'px', right: M + 'px', top: '120px', display: 'flex', justifyContent: 'space-between' });
  top.innerHTML = `<span class="k" style="color:${c}">NOT A ROBOT —— NO. 41 · <b style="color:${dark ? '#C9B8FF' : V}">BRAIN</b></span><span class="k" style="color:${c}">0${page} / 04</span>`;
  if (credit) { const ft = h('div', 'a', el); css(ft, { left: M + 'px', top: '160px', fontSize: '19px', fontWeight: 600, color: dark ? 'rgba(255,255,255,.65)' : '#8A8A8A' }); ft.textContent = credit; }
}
function rise(e, lt, t0, d = 24) { const p = prog(lt, t0, 0.5, ease.snap); css(e, { opacity: p, transform: `translateY(${(1 - p) * d}px)` }); }
function pop(e, lt, t0) { const sp = spring(lt, t0, 2.3, 0.55); css(e, { opacity: prog(lt, t0, 0.12), transform: `scale(${lerp(0.82, 1, clamp(sp, 0, 1.08))})` }); }
function panel(el, x, y, w, hh, r, border) {
  const wrap = h('div', 'a', el); css(wrap, { left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px', borderRadius: r + 'px', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,.28)', border: border || 'none', boxSizing: 'border-box' });
  const c = h('canvas', '', wrap); c.width = w; c.height = hh; css(c, { width: '100%', height: '100%', display: 'block' });
  return { wrap, g: c.getContext('2d'), w, hh };
}
/* frames are 960x640 cells; cx = subject centre x, crop rows 90..630 */
function drawCover(P, img, zoom = 1, cx = 480) {
  const sh = 540 / zoom, sw = sh * P.w / P.hh, sy = 90 + (540 - sh) / 2;
  P.g.fillStyle = '#222'; P.g.fillRect(0, 0, P.w, P.hh);
  P.g.drawImage(img, clamp(cx - sw / 2, 0, 960 - sw), sy, sw, sh, 0, 0, P.w, P.hh);
}

/* ① 거울 놀이: 사람이 손 흔들면, 로봇도 손 흔든다 */
REEL.scene({ id: 's1', start: 0, end: B[1] - 0.5 / 30,
  setup(el) {
    const bg = h('div', 'full', el); css(bg, { background: DK });
    this.hf = seq('h_wave', 60); this.rf = seq('r_wave', 60);
    this.L = panel(el, 36, 236, 492, 620, 36); this.R = panel(el, 552, 236, 492, 620, 36, `4px solid ${V}`);
    const lab = (x, t, on) => { const d = h('div', 'a chip', el); css(d, { left: x + 'px', top: '262px', background: on ? V : 'rgba(255,255,255,.92)', color: on ? '#fff' : TX }); d.textContent = t; return d; };
    lab(60, '🎥 사람 영상', false); lab(576, '🤖 로봇 · 시뮬레이션', true);
    this.arrow = h('div', 'a', el); css(this.arrow, { left: '494px', top: '500px', width: '92px', height: '92px', borderRadius: '50%', background: Y, color: TX, fontSize: '52px', fontWeight: 900, textAlign: 'center', lineHeight: '88px', boxShadow: '0 10px 24px rgba(0,0,0,.35)' }); this.arrow.textContent = '→';
    this.wrap = h('div', 'a', el); css(this.wrap, { left: '560px', top: '890px', transformOrigin: '20% 0%' });
    const b = h('div', 'bb', this.wrap); css(b, { position: 'relative', width: 'max-content' });
    b.innerHTML = `<span class="tag">로봇 속마음 · 예시</span><br>이렇게…? 따라 해볼게 👋`;
    tail(this.wrap, 60, -40);
    this.kick = h('div', 'a', el); css(this.kick, { left: M + 'px', top: '1120px', fontSize: '30px', fontWeight: 700, color: 'rgba(255,255,255,.9)' });
    this.kick.innerHTML = `오늘의 로봇 NO.41 · <span style="color:#C9B8FF">Google HRI 플러그인</span>`;
    this.t = h('div', 'a', el); css(this.t, { left: M + 'px', right: '48px', top: '1176px', fontSize: '84px', fontWeight: 840, lineHeight: 1.18, letterSpacing: '-0.04em', color: '#fff' });
    this.t.innerHTML = `사람 영상 보고<br><span class="y" style="color:${Y};display:inline-block">손 흔드는 법</span> 배운 로봇`;
    chrome(el, 1, 'Video · Google DeepMind', true);
  },
  render(lt) {
    const k = (Math.floor(lt * 10) + 14) % 60;
    const z = lerp(1.0, 1.08, lt / 3.5);
    drawCover(this.L, this.hf[k], z, 470); drawCover(this.R, this.rf[k], z, 420);
    css(this.arrow, { transform: `translateX(${Math.sin(lt * 5) * 6}px) scale(${0.9 + 0.1 * clamp(spring(lt, 0.2, 2.3, 0.55), 0, 1.1)})` });
    pop(this.wrap, lt, 0.9);
    const yb = 1 + 0.08 * Math.max(0, 1 - Math.abs(lt - 0.8) / 0.25); this.t.querySelector('.y').style.transform = `scale(${yb})`;
  } });

/* ② 어떻게? 사람 영상 → 체크리스트 → 시뮬레이션 → Gemini 채점 ↺ */
REEL.scene({ id: 's2', start: B[1] - 0.5 / 30, end: B[2] - 0.5 / 30,
  setup(el) {
    this.hf = seq('h_raise', 60); this.rf = seq('r_raise', 60);
    this.L = panel(el, 112, 200, 400, 540, 32); this.R = panel(el, 568, 200, 400, 540, 32, `4px solid ${V}`);
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '790px' }); this.hd.innerHTML = `짧은 사람 영상 하나로,<br>어떻게 따라 할까?`;
    const steps = [['🎥', '사람 영상에서 동작 체크리스트'], ['🤖', '시뮬레이션에서 로봇이 따라 하기'], ['👀', 'Gemini가 보고 채점, 다르면 다시']];
    this.st = steps.map(([e, t], i) => { const d = h('div', 'a', el); const on = i == 2;
      css(d, { left: (M + i * 30) + 'px', top: `${970 + i * 118}px`, background: on ? VL : CARD, border: `${on ? 3 : 1}px solid ${on ? V : LINE}`, borderRadius: '28px', padding: '18px 28px', display: 'flex', alignItems: 'center', gap: '18px', fontSize: '38px', fontWeight: 750, transformOrigin: '0 50%' });
      d.innerHTML = `<span style="font-size:42px">${e}</span><span>${t}</span>${on ? `<span class="loop" style="display:inline-block;font-size:42px;color:${V};margin-left:6px">↺</span>` : ''}`; return d; });
    this.loop = this.st[2].querySelector('.loop');
    this.nt = h('div', 'a cap', el); css(this.nt, { left: M + 'px', right: M + 'px', top: '1330px' }); this.nt.textContent = 'MuJoCo 시뮬레이션 · 여러 각도로 렌더 · 관절 속도·간격 점검';
    chrome(el, 2, 'Video · Google DeepMind');
  },
  render(lt) {
    const k = Math.floor(lt * 10) % 60;
    drawCover(this.L, this.hf[k], 1.0, 480); drawCover(this.R, this.rf[k], 1.0, 430);
    rise(this.hd, lt, 0.0); this.st.forEach((d, i) => pop(d, lt, 0.4 + i * 0.5));
    if (this.loop) this.loop.style.transform = `rotate(${-lt * 360}deg)`;
    rise(this.nt, lt, 2.2, 10);
  } });

/* ③ 몇 시간~몇 주 → 몇 분 */
REEL.scene({ id: 's3', start: B[2] - 0.5 / 30, end: B[3] - 0.5 / 30,
  setup(el) {
    this.jb = seq('jb', 95);
    const c = h('canvas', 'a', el); c.width = 1180; c.height = 666; css(c, { left: 0, top: '200px', width: '1080px', height: '560px', objectFit: 'cover' }); this.g = c.getContext('2d');
    const sc = h('div', 'a', el); css(sc, { left: 0, right: 0, top: '200px', height: '560px', background: `linear-gradient(${BG} 0%, rgba(244,243,240,0) 14%, rgba(244,243,240,0) 70%, ${BG} 100%)` });
    this.tag = h('div', 'a chip', el); css(this.tag, { left: M + 'px', top: '690px', background: 'rgba(255,255,255,.95)', color: TX, boxShadow: '0 6px 16px rgba(0,0,0,.12)' }); this.tag.textContent = '🎄 Tinybot 4대 · 배운 몸짓으로 Jingle Bells';
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '800px' }); this.hd.innerHTML = `로봇 몸짓 하나 만드는 데`;
    const card = (top, icon, who, big, on) => { const d = h('div', 'a', el);
      css(d, { left: M + 'px', right: M + 'px', top: top + 'px', background: on ? VL : CARD, border: `${on ? 3 : 1}px solid ${on ? V : LINE}`, borderRadius: '32px', padding: '24px 32px' });
      d.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-size:30px;font-weight:750;color:${on ? V : SUB}">${icon} ${who}</span><span style="font-size:58px;font-weight:850;color:${on ? V : '#8E8E8A'};letter-spacing:-0.03em">${big}</span></div>
        <div style="margin-top:14px;height:20px;border-radius:10px;background:${on ? '#E2D8FF' : '#ECEAE5'};overflow:hidden"><div class="bar" style="height:100%;width:0;border-radius:10px;background:${on ? V : '#B9B7B0'}"></div></div>`; return d; };
    this.c1 = card(920, '🎞', '사람이 한 프레임씩', '몇 시간~몇 주', false);
    this.c2 = card(1090, '🎥', '짧은 영상으로', '몇 분', true);
    this.b1 = this.c1.querySelector('.bar'); this.b2 = this.c2.querySelector('.bar');
    this.nt = h('div', 'a cap', el); css(this.nt, { left: M + 'px', right: M + 'px', top: '1270px' }); this.nt.textContent = 'Google 발표 기준 · 실제 로봇 Tinybot엔 20가지 몸짓을 옮겼다';
    chrome(el, 3, 'Video · Google DeepMind');
  },
  render(lt) {
    this.g.drawImage(this.jb[Math.floor(lt * 10) % 95], 0, 0);
    rise(this.tag, lt, 0.2, 10); rise(this.hd, lt, 0.0); rise(this.c1, lt, 0.35); rise(this.c2, lt, 0.75);
    css(this.b1, { width: (prog(lt, 0.5, 1.4, ease.outCubic) * 100) + '%' });
    css(this.b2, { width: (prog(lt, 1.0, 0.35, ease.outCubic) * 6) + '%' });
    rise(this.nt, lt, 1.9, 10);
  } });

/* ④ 일 잘하는 손 다음은, 사람에게 읽히는 몸짓 */
REEL.scene({ id: 's4', start: B[3] - 0.5 / 30, end: DUR,
  setup(el) {
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '250px' }); this.hd.innerHTML = `로봇 두뇌 경쟁,<br>구글은 <span style="color:${V}">몸짓</span>까지`;
    const rows = [['Physical Intelligence π1', '7분 가까이 이어서 일하는 손', '🧠'], ['Amazon FAR-1', '생각하고 집는 손', '🏭'], ['Google HRI 플러그인', '사람에게 읽히는 몸짓', '👋']];
    this.rows = rows.map(([a, b, e], i) => { const d = h('div', 'a', el); const on = i == 2;
      css(d, { left: M + 'px', right: M + 'px', top: `${470 + i * 172}px`, background: on ? VL : CARD, border: `${on ? 3 : 1}px solid ${on ? V : LINE}`, borderRadius: '32px', padding: '26px 34px', display: 'flex', alignItems: 'center', gap: '26px' });
      d.innerHTML = `<div class="em" style="font-size:56px;display:inline-block">${e}</div><div><div style="font-size:25px;font-weight:800;color:${on ? V : SUB}">${a}</div><div style="font-size:42px;font-weight:750;margin-top:4px">${b}</div></div>`; return d; });
    this.wave = this.rows[2].querySelector('.em');
    this.sm = h('div', 'a cap', el); css(this.sm, { left: M + 'px', right: M + 'px', top: '990px' }); this.sm.textContent = '플러그인 4종 전부 Apache 2.0 · GitHub에 공개';
    this.pu = h('div', 'a H', el); css(this.pu, { left: M + 'px', right: M + 'px', top: '1100px', fontSize: '64px' }); this.pu.innerHTML = `일 잘하는 손 다음은,<br><span style="color:${V}">사람에게 읽히는 몸짓.</span>`;
    this.nt = h('div', 'a cap', el); css(this.nt, { left: M + 'px', right: M + 'px', top: '1296px', fontSize: '23px' }); this.nt.textContent = '회사 발표 · 시뮬레이션은 균형·모터 힘 한계 미점검 · 실제 로봇은 따로 검증';
    chrome(el, 4, '');
  },
  render(lt) {
    rise(this.hd, lt, 0.0); this.rows.forEach((d, i) => rise(d, lt, 0.25 + i * 0.3)); rise(this.sm, lt, 1.3, 10); rise(this.pu, lt, 1.7); rise(this.nt, lt, 2.3, 10);
    css(this.wave, { transform: `rotate(${Math.sin(lt * 9) * 16 * prog(lt, 0.9, 0.3)}deg)`, transformOrigin: '70% 90%' });
  } });

const SUBS = [[0.1, 3.4, '구글이 로봇한테<br>몸짓을 가르치는 도구를 공개했어요.'],
  [3.6, 6.9, '사람이 움직이는 짧은 영상만 넣으면,<br>로봇이 그 몸짓을 따라 해요.'],
  [7.1, 10.4, '손으로 몇 시간, 몇 주씩 짜던 동작이,<br>이제 몇 분이래요.'],
  [10.6, 13.9, '로봇이 손 흔들고 고개 숙이면,<br>말 안 해도 마음이 좀 통하겠죠.']];
REEL.scene({ id: 'subs', start: 0, end: DUR,
  setup(el) {
    this.box = h('div', 'a', el); css(this.box, { left: 0, right: 0, top: '1468px', display: 'flex', justifyContent: 'center' });
    this.sp = h('div', '', this.box); css(this.sp, { background: 'rgba(17,17,17,.78)', color: '#fff', fontSize: '36px', fontWeight: 700, lineHeight: 1.4, padding: '16px 34px', borderRadius: '34px', textAlign: 'center', maxWidth: '960px', letterSpacing: '-0.02em' });
    this.fade = h('div', 'full', el); css(this.fade, { background: BG, opacity: 0 });
  },
  render(lt) {
    let on = null; for (const x of SUBS) if (lt >= x[0] - 0.05 && lt <= x[1] + 0.1) on = x;
    if (on) { if (this.sp.innerHTML !== on[2]) this.sp.innerHTML = on[2]; css(this.box, { opacity: clamp((lt - on[0] + 0.05) / 0.12, 0, 1) * clamp((on[1] + 0.1 - lt) / 0.1, 0, 1) }); }
    else css(this.box, { opacity: 0 });
    css(this.fade, { opacity: prog(lt, DUR - 0.35, 0.35, ease.linear) });
  } });
