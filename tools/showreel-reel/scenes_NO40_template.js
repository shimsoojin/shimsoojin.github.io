/* NO.40 Amazon FAR-1 Manipulation — v3: 장면당 아이디어 1개, 넉넉한 여백, 다듬은 말풍선 컴포넌트 */
const { ease, prog, win, kf, spring, clamp, lerp, rand, noise, split, stagger, css, h, s, cue } = REEL;
REEL.config({ duration: 15.4, fps: 30, width: 1080, height: 1920, audio: null });

/* 토큰: 8px 그리드, 좌우 여백 72, 블록 간격 56 이상, 글자 단계 H 64 / 본문 42 / 캡션 26 */
const V = '#7C5CE0', VL = '#F1ECFF', BG = '#F4F3F0', CARD = '#FFFFFF', LINE = '#E6E4DF', TX = '#141414', SUB = '#6B6B6B', Y = '#FFE76A';
const M = 72;
const B = [0, 3.78, 7.79, 11.47, 15.4];
const seq = (dir, n) => Array.from({ length: n }, (_, i) => REEL.img(`../assets/vid/${dir}/${String(i + 1).padStart(4, '0')}.jpg`));
const st = document.createElement('style');
st.textContent = `
#stage{background:${BG};color:${TX};font-family:Pretendard,sans-serif;letter-spacing:-0.02em}
.k{font-weight:700;color:${SUB};font-size:23px;letter-spacing:.12em}
.H{font-weight:800;font-size:64px;line-height:1.22;letter-spacing:-0.04em}
.cap{font-size:26px;color:${SUB};font-weight:600;line-height:1.45}
/* 말풍선 컴포넌트 */
.bb{position:absolute;background:rgba(255,255,255,.97);color:#16121F;border-radius:44px;padding:30px 38px 32px;font-weight:650;font-size:42px;line-height:1.36;letter-spacing:-0.025em;
  box-shadow:0 1px 0 rgba(255,255,255,.9) inset,0 2px 6px rgba(20,10,50,.08),0 18px 44px rgba(20,10,50,.18);border:1px solid rgba(20,10,50,.06)}
.bb .tag{display:inline-flex;align-items:center;gap:8px;font-size:21px;font-weight:800;color:${V};background:${VL};border-radius:999px;padding:6px 14px;margin-bottom:14px;letter-spacing:.02em}
.bb .em{display:inline-block;font-size:44px;margin-left:6px}
.bb.sm{font-size:40px;padding:24px 34px;border-radius:38px;box-shadow:0 2px 6px rgba(20,10,50,.06),0 12px 30px rgba(20,10,50,.10)}
.tail{position:absolute;width:44px;height:30px}
`;
document.head.appendChild(st);
function tail(el, x, y, flip) { const t = s('svg', { viewBox: '0 0 70 56', width: 70, height: 56 }, el); t.setAttribute('class', 'tail');
  css(t, { left: x + 'px', top: y + 'px', width: '70px', height: '56px', transform: flip ? 'scaleX(-1)' : '', filter: 'drop-shadow(0 8px 10px rgba(20,10,50,.12))' }); s('path', { d: 'M8 0 L50 0 C 40 18, 22 38, 2 54 C 12 34, 14 16, 8 0 Z', fill: 'rgba(255,255,255,.97)' }, t); return t; }
function chrome(el, page, credit, dark) {
  const c = dark ? 'rgba(255,255,255,.82)' : SUB;
  const top = h('div', 'a', el); css(top, { left: M + 'px', right: M + 'px', top: '120px', display: 'flex', justifyContent: 'space-between' });
  top.innerHTML = `<span class="k" style="color:${c}">NOT A ROBOT —— NO. 40 · <b style="color:${dark ? '#C9B8FF' : V}">BRAIN</b></span><span class="k" style="color:${c}">0${page} / 04</span>`;
  if (credit) { const ft = h('div', 'a', el); css(ft, { left: M + 'px', top: '160px', fontSize: '19px', fontWeight: 600, color: dark ? 'rgba(255,255,255,.65)' : '#8A8A8A' }); ft.textContent = credit; }
}
function rise(e, lt, t0, d = 24) { const p = prog(lt, t0, 0.5, ease.snap); css(e, { opacity: p, transform: `translateY(${(1 - p) * d}px)` }); }
function pop(e, lt, t0) { const sp = spring(lt, t0, 2.3, 0.55); css(e, { opacity: prog(lt, t0, 0.12), transform: `scale(${lerp(0.82, 1, clamp(sp, 0, 1.08))})` }); }
function band(el, top, hgt) { const c = h('canvas', 'a', el); c.width = 1180; c.height = 662; css(c, { left: 0, top: top + 'px', width: '1080px', height: hgt + 'px', objectFit: 'cover' });
  const sc = h('div', 'a', el); css(sc, { left: 0, right: 0, top: top + 'px', height: hgt + 'px', background: `linear-gradient(${BG} 0%, rgba(244,243,240,0) 16%, rgba(244,243,240,0) 66%, ${BG} 100%)` }); return c.getContext('2d'); }

/* ① 풀블리드 + 로봇 속마음 말풍선 + 두 줄 제목 */
REEL.scene({ id: 's1', start: 0, end: B[1] - 0.5 / 30,
  setup(el) {
    this.fr = seq('s1', 76);
    this.cv = h('canvas', 'full', el); this.cv.width = 1080; this.cv.height = 1920; this.g = this.cv.getContext('2d');
    const g1 = h('div', 'full', el); css(g1, { background: 'linear-gradient(rgba(0,0,0,.38) 0%, rgba(0,0,0,0) 16%, rgba(0,0,0,0) 48%, rgba(0,0,0,.55) 62%, rgba(0,0,0,.88) 76%, #000 100%)' });
    this.wrap = h('div', 'a', el); css(this.wrap, { left: '360px', top: '290px', width: '660px', height: '300px', transformOrigin: '10% 100%' });
    const b = h('div', 'bb', this.wrap); css(b, { left: 0, top: 0, width: 'max-content' });
    b.innerHTML = `<span class="tag">로봇 속마음 · 추론 예시</span><br>바코드 보이나?<span class="em">🤔</span><br>아직… 조금만 더 돌려볼게`;
    this.t1 = tail(this.wrap, 46, 0); this.bub = b;
    this.kick = h('div', 'a', el); css(this.kick, { left: M + 'px', top: '1130px', fontSize: '30px', fontWeight: 700, color: 'rgba(255,255,255,.9)' });
    this.kick.innerHTML = `오늘의 로봇 NO.40 · <span style="color:#C9B8FF">Amazon FAR-1</span>`;
    this.t = h('div', 'a', el); css(this.t, { left: M + 'px', right: '48px', top: '1188px', fontSize: '84px', fontWeight: 840, lineHeight: 1.18, letterSpacing: '-0.04em', color: '#fff' });
    this.t.innerHTML = `생각을 말로 적었더니<br><span class="y" style="color:${Y};display:inline-block">2배</span> 빨라진 아마존 로봇`;
    chrome(el, 1, 'Video · Amazon FAR', true);
  },
  render(lt) {
    const k = Math.min(75, Math.floor(lt * 60 * 0.34));
    const hh = 1920 * lerp(1.0, 1.06, lt / 3.6), w = hh * 1180 / 662;
    this.g.drawImage(this.fr[k], 540 - w * (575 / 1180), 960 - hh / 2 - 120, w, hh);
    // 꼬리를 말풍선 아래쪽에 붙인다(첫 렌더 후 높이 기준)
    this.t1.style.top = (this.bub.offsetHeight - 4) + 'px';
    pop(this.wrap, lt, 0.25);
    const yb = 1 + 0.1 * Math.max(0, 1 - Math.abs(lt - 0.9) / 0.25); this.t.querySelector('.y').style.transform = `scale(${yb})`;
  } });

/* ② 한 가지 비교: 54 → 114 */
REEL.scene({ id: 's2', start: B[1] - 0.5 / 30, end: B[2] - 0.5 / 30,
  setup(el) {
    this.fr = seq('s2', 162); this.g = band(el, 200, 560);
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '790px' }); this.hd.innerHTML = `처음 보는 물건,<br>한 시간에 몇 개 스캔?`;
    this.row = h('div', 'a', el); css(this.row, { left: M + 'px', right: M + 'px', top: '1000px', display: 'flex', gap: '24px' });
    this.row.innerHTML = `
      <div class="c1" style="flex:1;background:${CARD};border:1px solid ${LINE};border-radius:36px;padding:34px 36px">
        <div style="font-size:30px;font-weight:700;color:${SUB}">🏃 그냥 움직일 때</div>
        <div class="n1" style="font-size:120px;font-weight:850;color:#8E8E8A;line-height:1.05;margin-top:12px;font-variant-numeric:tabular-nums">0</div></div>
      <div class="c2" style="flex:1;background:${VL};border:3px solid ${V};border-radius:36px;padding:32px 34px">
        <div style="font-size:30px;font-weight:700;color:${V}">💭 생각하고 움직일 때</div>
        <div class="n2" style="font-size:120px;font-weight:850;color:${V};line-height:1.05;margin-top:12px;font-variant-numeric:tabular-nums">0</div></div>`;
    this.c1 = this.row.querySelector('.c1'); this.c2 = this.row.querySelector('.c2'); this.n1 = this.row.querySelector('.n1'); this.n2 = this.row.querySelector('.n2');
    this.cc = h('div', 'a', el); css(this.cc, { left: M + 'px', right: M + 'px', top: '1290px', fontSize: '48px', fontWeight: 800, letterSpacing: '-0.03em' }); this.cc.innerHTML = `말로 생각했더니, <span style="color:${V}">2.1배</span>`;
    this.nt = h('div', 'a cap', el); css(this.nt, { left: M + 'px', right: M + 'px', top: '1370px' }); this.nt.textContent = '로봇 4대 · 3시간 41분 · 처음 보는 물건 1,000개+ · 아마존 자체 평가';
    chrome(el, 2, 'Video · Amazon FAR');
  },
  render(lt) {
    this.g.drawImage(this.fr[Math.min(161, Math.floor(lt * 30))], 0, 0);
    rise(this.hd, lt, 0.0); rise(this.c1, lt, 0.3); rise(this.c2, lt, 0.5);
    this.n1.textContent = Math.round(prog(lt, 0.5, 0.7, ease.outCubic) * 54);
    this.n2.textContent = Math.round(prog(lt, 1.0, 1.2, ease.outCubic) * 114);
    const pp = 1 + 0.05 * Math.max(0, 1 - Math.abs(lt - 2.25) / 0.2); css(this.n2, { transform: `scale(${pp})`, transformOrigin: '0 50%' });
    rise(this.cc, lt, 2.3); rise(this.nt, lt, 2.7, 10);
  } });

/* ③ 로봇의 혼잣말 3단계 → HRI 한 줄 */
REEL.scene({ id: 's3', start: B[2] - 0.5 / 30, end: B[3] - 0.5 / 30,
  setup(el) {
    this.fr = seq('s3', 70);
    const c = h('canvas', 'a', el); c.width = 1035; c.height = 582; css(c, { left: 0, top: '200px', width: '1080px', height: '560px', objectFit: 'cover' }); this.g = c.getContext('2d');
    const sc = h('div', 'a', el); css(sc, { left: 0, right: 0, top: '200px', height: '560px', background: `linear-gradient(${BG} 0%, rgba(244,243,240,0) 16%, rgba(244,243,240,0) 66%, ${BG} 100%)` });
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '760px' }); this.hd.innerHTML = `움직이기 전에, 혼잣말`;
    const steps = [['잡았다. 바코드 보이나?', '📦'], ['아직 가려졌네, 돌려 잡자', '🔄'], ['보인다! 스캔하고 분류', '✅']];
    this.st = steps.map(([t, e], i) => { const w = h('div', 'a', el); css(w, { left: (M + i * 40) + 'px', top: `${880 + i * 142}px`, transformOrigin: '0% 100%' });
      const b = h('div', 'bb sm', w); css(b, { position: 'relative', display: 'inline-block', background: i == 2 ? VL : 'rgba(255,255,255,.97)' }); b.innerHTML = `${t}<span class="em" style="font-size:40px">${e}</span>`; return w; });
    this.hri = h('div', 'a', el); css(this.hri, { left: M + 'px', right: M + 'px', top: '1330px', fontSize: '46px', fontWeight: 800, lineHeight: 1.3, letterSpacing: '-0.03em' });
    this.hri.innerHTML = `생각이 보이면,<br><span style="color:${V}">왜 그렇게 움직이는지도 보인다.</span>`;
    chrome(el, 3, 'Video · Amazon FAR');
  },
  render(lt) {
    this.g.drawImage(this.fr[Math.min(69, Math.floor(lt * 30 * 0.6))], 0, 0);
    rise(this.hd, lt, 0.0); this.st.forEach((d, i) => pop(d, lt, 0.35 + i * 0.55)); rise(this.hri, lt, 2.2);
  } });

/* ④ 두뇌·몸·창고 비교 → 펀치라인 */
REEL.scene({ id: 's4', start: B[3] - 0.5 / 30, end: 15.4,
  setup(el) {
    this.hd = h('div', 'a H', el); css(this.hd, { left: M + 'px', right: M + 'px', top: '250px' }); this.hd.innerHTML = `로봇 회사마다,<br>가진 게 다르다`;
    const rows = [['Tuesday Labs', '두뇌는 빌리고, 몸을 만든다', '🦾'], ['Physical Intelligence', '몸 없이, 두뇌만 만든다', '🧠'], ['Amazon FAR', '두뇌·몸·창고, 다 가졌다', '🏭']];
    this.rows = rows.map(([a, b, e], i) => { const d = h('div', 'a', el); const on = i == 2;
      css(d, { left: M + 'px', right: M + 'px', top: `${470 + i * 172}px`, background: on ? VL : CARD, border: `${on ? 3 : 1}px solid ${on ? V : LINE}`, borderRadius: '32px', padding: '26px 34px', display: 'flex', alignItems: 'center', gap: '26px' });
      d.innerHTML = `<div style="font-size:56px">${e}</div><div><div style="font-size:25px;font-weight:800;color:${on ? V : SUB}">${a}</div><div style="font-size:42px;font-weight:750;margin-top:4px">${b}</div></div>`; return d; });
    this.sm = h('div', 'a cap', el); css(this.sm, { left: M + 'px', right: M + 'px', top: '990px' }); this.sm.textContent = 'FAR-1 기본 모델은 아마존 로봇 약 500대에서 사용 중(보도)';
    this.pu = h('div', 'a H', el); css(this.pu, { left: M + 'px', right: M + 'px', top: '1110px', fontSize: '66px' }); this.pu.innerHTML = `말로 생각하는 로봇,<br><span style="color:${V}">처음 보는 물건에 강해졌다.</span>`;
    this.nt = h('div', 'a cap', el); css(this.nt, { left: M + 'px', right: M + 'px', top: '1310px', fontSize: '23px' }); this.nt.textContent = '회사 발표·자체 평가 · 사람은 토트 채우기·고장 수리만 · 모델 가중치 비공개';
    chrome(el, 4, '');
  },
  render(lt) {
    rise(this.hd, lt, 0.0); this.rows.forEach((d, i) => rise(d, lt, 0.25 + i * 0.3)); rise(this.sm, lt, 1.3, 10); rise(this.pu, lt, 1.8); rise(this.nt, lt, 2.4, 10);
  } });

const SUBS = [[0.1, 3.68, '아마존 로봇들이,<br>처음 보는 물건 천 개를 스캔했어요.'],
  [3.88, 7.69, '움직이기 전에 생각을 말로 적게 했더니,<br>두 배 넘게 빨라졌대요.'],
  [7.89, 11.37, '로봇이 무슨 생각을 하는지 보이면,<br>옆에서 일하기도 편하겠죠.'],
  [11.57, 14.91, '두뇌, 몸, 창고까지 다 가진 아마존,<br>다음이 궁금해지네요.']];
REEL.scene({ id: 'subs', start: 0, end: 15.4,
  setup(el) {
    this.box = h('div', 'a', el); css(this.box, { left: 0, right: 0, top: '1468px', display: 'flex', justifyContent: 'center' });
    this.sp = h('div', '', this.box); css(this.sp, { background: 'rgba(17,17,17,.78)', color: '#fff', fontSize: '36px', fontWeight: 700, lineHeight: 1.4, padding: '16px 34px', borderRadius: '34px', textAlign: 'center', maxWidth: '960px', letterSpacing: '-0.02em' });
    this.fade = h('div', 'full', el); css(this.fade, { background: BG, opacity: 0 });
  },
  render(lt) {
    let on = null; for (const x of SUBS) if (lt >= x[0] - 0.05 && lt <= x[1] + 0.1) on = x;
    if (on) { if (this.sp.innerHTML !== on[2]) this.sp.innerHTML = on[2]; css(this.box, { opacity: clamp((lt - on[0] + 0.05) / 0.12, 0, 1) * clamp((on[1] + 0.1 - lt) / 0.1, 0, 1) }); }
    else css(this.box, { opacity: 0 });
    css(this.fade, { opacity: prog(lt, 15.4 - 0.35, 0.35, ease.linear) });
  } });
