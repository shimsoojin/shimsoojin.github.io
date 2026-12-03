// NO.28 옵티머스 화성행 — 출발 안내판(스플릿 플랩) 콘셉트. concept.md 참고.
const { ease, prog, kf, clamp, lerp, rand, noise, css, h, cue } = REEL;
REEL.config({ duration: 14.4, fps: 30, width: 1080, height: 1920, audio: '../audio/mix.wav' });
const F = 1 / REEL.fps;
const POOL = '가나다라마바사아자차카타파하화성달옵티머스먼저행년월0123456789';

// ── 스플릿 플랩 타일 묶음 ───────────────────────────────
// sched: [[시각, '문자열'], …]  각 칸은 i*stag 만큼 늦게 넘어가고, 넘어가는 동안 무작위 글자를 돈다
function flaps(el, n, x, y, w, hh, fs, gap = 8) {
  const cells = [];
  for (let i = 0; i < n; i++) {
    const d = h('div', 'tile', el);
    css(d, { left: x + i * (w + gap) + 'px', top: y + 'px', width: w + 'px', height: hh + 'px', fontSize: fs + 'px' });
    const sp = h('span', '', d); h('i', '', d);
    cells.push({ d, sp });
  }
  return {
    cells,
    set(t, sched, stag = 0.05, salt = 1) {
      cells.forEach((c, i) => {
        let k = -1;
        for (let j = 0; j < sched.length; j++) if (t >= sched[j][0] + i * stag) k = j;
        const cur = k >= 0 ? (sched[k][1][i] || ' ') : ' ';
        const t0 = k >= 0 ? sched[k][0] + i * stag : -9;
        const dur = 0.28 + rand(i, salt + k) * 0.22;
        const lt = t - t0;
        if (k >= 0 && lt < dur) {
          const step = Math.floor(lt * 26);
          const ch = POOL[Math.floor(rand(i * 31 + step, salt + 7) * POOL.length)];
          c.sp.textContent = ch;
          const f = (lt * 26) % 1;
          css(c.sp, { transform: `scaleY(${1 - 0.55 * Math.sin(Math.PI * f)})` });
        } else {
          c.sp.textContent = cur === ' ' ? '' : cur;
          css(c.sp, { transform: 'scaleY(1)' });
        }
      });
    },
    alpha(a, dy = 0) { cells.forEach(c => css(c.d, { opacity: a, transform: `translateY(${dy}px)` })); },
  };
}
const txt = (el, cls, html, st) => { const d = h('div', cls, el); d.innerHTML = html; css(d, st); return d; };
const show = (el, p, dy = 26) => css(el, { opacity: p, transform: `translateY(${(1 - p) * dy}px)` });
// 장면 들어오기·나가기(퇴장은 위로 밀리며 사라진다)
function edge(root, lt, dur, first, last) {
  // 들어올 때: 아래에서 밀고 올라온다(푸시). 나갈 때: 위로 밀리며 흐려진다
  const pin = first ? 1 : prog(lt, 0, 0.3, ease.outCubic);
  const pout = last ? 0 : prog(lt, dur - 0.2, 0.18, ease.inCubic);
  css(root, { opacity: Math.min(1, pin * 1.6) * (1 - pout), transform: `translateY(${(1 - pin) * 520 - pout * 220}px)` });
}
function common(el, page, foot) {
  const lab = txt(el, 'lab', 'NOT A ROBOT —— NO. 28 · <b>ROBOT</b>', {});
  const ft = h('div', 'foot', el); ft.innerHTML = `<span>${foot}</span><span>${page} / 04</span>`;
  return { lab, ft };
}

// ── S1 훅: 화성을 걷는 옵티머스 + 출발 안내판 ─────────────────
REEL.scene({
  id: 's01', start: 0, end: cue('scene.s02') - 0.5 * F,
  setup(el) {
    this.root = h('div', 'full', el);
    const r = this.root;
    this.v = h('div', 'vid', r); css(this.v, { top: '300px', height: '700px' });
    this.im = REEL.img('../assets/img/c1.jpg'); this.v.appendChild(this.im);
    css(this.im, { transformOrigin: '44% 66%' });
    h('div', 'fade', this.v);
    this.tag = txt(r, '', 'SpaceX 발표 CG · 2025.5', { position: 'absolute', right: '72px', top: '322px', background: 'rgba(17,17,17,.62)', color: '#fff', fontSize: '26px', fontWeight: 700, padding: '8px 16px', borderRadius: '10px' });
    const c = common(r, '01', 'Video · SpaceX'); this.lab = c.lab; this.ft = c.ft;
    this.pill = txt(r, '', '머스크의 약속 · 2025년 3월', { position: 'absolute', left: '72px', top: '968px', background: 'var(--accent)', color: '#fff', fontSize: '34px', fontWeight: 800, padding: '8px 20px', borderRadius: '10px' });
    // 안내판: [화][성][행]  [2][0][2][6][말]
    this.capA = txt(r, '', '행선지', { position: 'absolute', left: '72px', top: '1040px', fontSize: '24px', fontWeight: 700, color: '#888' });
    this.capB = txt(r, '', '출발', { position: 'absolute', left: '420px', top: '1040px', fontSize: '24px', fontWeight: 700, color: '#888' });
    this.fa = flaps(r, 3, 72, 1074, 92, 120, 76);
    this.fb = flaps(r, 5, 420, 1074, 92, 120, 76);
    this.h1 = txt(r, 'h1', '옵티머스, 2026년 말<br>화성행.', { top: '1228px', fontSize: '104px' });
    this.sub = txt(r, '', '지금이 그 2026년 말이다.', { position: 'absolute', left: '72px', top: '1478px', fontSize: '50px', fontWeight: 850, color: 'var(--accent)', letterSpacing: '-1.5px' });
  },
  render(lt, ctx) {
    edge(this.root, lt, ctx.dur, true, false);
    const punch = prog(lt, 2.72, 0.32, ease.outCubic);
    css(this.im, { transform: `scale(${lerp(1.06, 1.16, ease.inOutSine(clamp(lt / 2.7))) + punch * 0.34}) translateY(${lerp(0, -1.5, ctx.p)}%)` });
    const a8 = prog(lt, 0.8, 0.35, ease.outCubic);
    show(this.tag, a8, 12); show(this.lab, a8, 12); show(this.ft, a8, 0);
    show(this.pill, prog(lt, 0.35, 0.35, ease.outBack), 20);
    // 0초 이전부터 넘어가는 중 → 첫 프레임에 이미 움직인다
    this.fa.set(lt, [[-0.4, '화성행']], 0.07, 3);
    this.fb.set(lt, [[-0.36, '2026말']], 0.06, 5);
    const cp = prog(lt, 0.5, 0.3); show(this.capA, cp, 8); show(this.capB, cp, 8);
    // 헤드라인은 0초에 보이고, 첫 0.3초에 살짝 내려앉는다
    const hp = prog(lt, 0, 0.32, ease.outCubic);
    css(this.h1, { transform: `translateY(${(1 - hp) * 18}px)` });
    show(this.sub, prog(lt, 1.7, 0.4, ease.outCubic), 22);
  },
});

// ── S2 원래 계획: 나란히 앉은 옵티머스 + 3단계 안내판 ─────────────
REEL.scene({
  id: 's02', start: cue('scene.s02') - 0.5 * F, end: cue('scene.s03') - 0.5 * F,
  setup(el) {
    this.root = h('div', 'full', el); const r = this.root;
    this.v = h('div', 'vid', r); css(this.v, { top: '300px', height: '520px' });
    this.frames = []; for (let i = 1; i <= 106; i++) this.frames.push(`../assets/img/c2/${String(i).padStart(3, '0')}.jpg`);
    this.imgs = this.frames.map(src => REEL.img(src));
    this.cvs = h('canvas', '', this.v); this.cvs.width = 1080; this.cvs.height = 540;
    css(this.cvs, { position: 'absolute', left: 0, top: '-10px', width: '1080px', height: '540px', transformOrigin: '50% 55%' });
    this.im = this.cvs; this.cg = this.cvs.getContext('2d');
    h('div', 'fade', this.v);
    const c = common(r, '02', 'Video · SpaceX (발표 CG) · Source · SpaceX, Space.com'); this.lab = c.lab; this.ft = c.ft;
    this.k = txt(r, '', 'SpaceX 화성 계획 · 2025년 5월 발표', { position: 'absolute', left: '72px', top: '846px', fontSize: '30px', fontWeight: 800, color: 'var(--accent)' });
    const rows = [['2026', '옵티머스, Starship 탑승'], ['착륙', '먼저 내려, 화성을 걷는다'], ['2028', '발전·채굴·건설·집 짓기']];
    this.rows = rows.map((rw, i) => {
      const y = 900 + i * 118;
      const f = flaps(r, 4, 72, y, 66, 96, 56, 6);
      const tx = txt(r, '', rw[1], { position: 'absolute', left: '372px', top: y + 22 + 'px', fontSize: '44px', fontWeight: 750, letterSpacing: '-1.2px' });
      return { f, tx, s: rw[0] };
    });
    this.line = txt(r, 'h1', '사람보다 먼저 가는 건,<br><span style="color:var(--accent)">로봇.</span>', { top: '1290px', fontSize: '88px' });
  },
  render(lt, ctx) {
    edge(this.root, lt, ctx.dur, false, false);
    const i = clamp(Math.floor(lt * 30), 0, this.frames.length - 1);
    this.cg.drawImage(this.imgs[i], 0, 0, 1080, 540);
    // 위에서 열리는 마스크 + 천천히 확대
    const op = prog(lt, 0, 0.32, ease.outCubic);
    css(this.v, { clipPath: `inset(0 0 ${(1 - op) * 100}% 0)` });
    const push = prog(lt, 2.15, 0.55, ease.inOutCubic);
    css(this.im, { transformOrigin: '82% 55%', transform: `translateX(${lerp(2.5, -2.5, ctx.p) * (1 - push)}%) scale(${1.06 + push * 0.42})` });
    show(this.k, prog(lt, 0.08, 0.3, ease.outCubic), 14);
    const a = prog(lt, 0.2, 0.3); show(this.lab, 1, 0); show(this.ft, a, 0);
    this.rows.forEach((rw, j) => {
      const t0 = 0.22 + j * 0.36;
      rw.f.alpha(prog(lt, t0 - 0.12, 0.12));
      rw.f.set(lt, [[t0, rw.s === '착륙' ? '착륙  ' : rw.s]], 0.05, 11 + j);
      const tp = prog(lt, t0 + 0.18, 0.4, ease.outCubic);
      css(rw.tx, { opacity: tp, clipPath: `inset(0 ${(1 - tp) * 100}% 0 0)`, transform: `translateX(${(1 - tp) * -16}px)` });
    });
    const lp = prog(lt, 1.85, 0.42, ease.outBack);
    css(this.line, { opacity: clamp(lp * 1.4), transform: `translateY(${(1 - lp) * 40}px)` });
  },
});

// ── S3 반전: 달은 10일마다, 화성은 26개월마다 ──────────────────
REEL.scene({
  id: 's03', start: cue('scene.s03') - 0.5 * F, end: cue('scene.s04') - 0.5 * F,
  setup(el) {
    this.root = h('div', 'full', el); const r = this.root;
    const c = common(r, '03', 'Source · Fox Business, NBC News (머스크 X, 2026.2.9)'); this.lab = c.lab; this.ft = c.ft;
    this.t1 = txt(r, 'h1', '그런데 2026년 2월,<br>방향이 바뀌었다.', { top: '312px', fontSize: '84px' });
    this.q = txt(r, '', '<span style="color:#888;font-size:28px;font-weight:800">머스크 · X 게시물</span><br>“SpaceX는 이미 초점을 옮겼다.<br>스스로 커지는 달 도시로.”', { position: 'absolute', left: '72px', right: '72px', top: '530px', fontSize: '40px', fontWeight: 700, lineHeight: 1.38, letterSpacing: '-1px', background: '#fff', border: '2px solid var(--line)', borderRadius: '24px', padding: '22px 30px' });
    const cv = h('canvas', '', r); cv.width = 1080; cv.height = 760;
    css(cv, { position: 'absolute', left: 0, top: '700px', width: '1080px', height: '760px' });
    this.cv = cv; this.g = cv.getContext('2d');
    this.line = txt(r, '', '자주 갈 수 있는 곳부터. <span style="color:var(--accent)">달 먼저.</span>', { position: 'absolute', left: '72px', top: '1470px', fontSize: '52px', fontWeight: 850, letterSpacing: '-1.6px' });
  },
  render(lt, ctx) {
    edge(this.root, lt, ctx.dur, false, false);
    show(this.lab, 1, 0); show(this.ft, prog(lt, 0.2, 0.3), 0);
    const tp = prog(lt, 0.0, 0.36, ease.outCubic);
    css(this.t1, { opacity: tp, transform: `translateY(${(1 - tp) * 30}px)` });
    show(this.q, prog(lt, 0.32, 0.4, ease.outCubic), 24);
    show(this.line, prog(lt, 2.15, 0.4, ease.outCubic), 22);
    // 궤도 그림
    const zin = prog(lt, 0.7, 2.6, ease.inOutSine);
    css(this.cv, { transformOrigin: '50% 47%', transform: `scale(${1 + zin * 0.1})` });
    const g = this.g; g.clearRect(0, 0, 1080, 760);
    const dp = prog(lt, 0.4, 0.4, ease.outCubic);
    if (dp <= 0) return;
    g.save(); g.globalAlpha = dp;
    const ein = prog(lt, 0.35, 0.75, ease.outCubic), mein = prog(lt, 0.55, 0.75, ease.outCubic);
    const E = { x: lerp(-120, 270, ein), y: 360 }, M = { x: lerp(1220, 850, mein), y: lerp(250, 360, mein) };
    const moonR = 175, ang = -Math.PI / 2 + lt * 0.9;
    const moon = { x: E.x + Math.cos(ang) * moonR, y: E.y + Math.sin(ang) * moonR };
    g.setLineDash([6, 10]); g.strokeStyle = 'rgba(17,17,17,.28)'; g.lineWidth = 2;
    g.beginPath(); g.arc(E.x, E.y, moonR, 0, Math.PI * 2); g.stroke();
    const arcP = prog(lt, 0.5, 0.8, ease.inOutCubic);
    const cx = (E.x + M.x) / 2, cy = E.y - 250;
    g.beginPath();
    for (let k = 0; k <= 60; k++) {
      const u = k / 60 * arcP;
      const x = (1 - u) ** 2 * (E.x + 70) + 2 * (1 - u) * u * cx + u * u * (M.x - 52);
      const y = (1 - u) ** 2 * E.y + 2 * (1 - u) * u * cy + u * u * M.y;
      if (k) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.stroke(); g.setLineDash([]);
    g.fillStyle = '#3E6FD1'; g.beginPath(); g.arc(E.x, E.y, 70, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#CFC8B8'; g.beginPath(); g.arc(moon.x, moon.y, 28, 0, Math.PI * 2); g.fill();
    // 달로 가는 배: 0.42초마다 하나씩(= 10일마다)
    g.fillStyle = '#D9771F';
    for (let k = 0; k < 14; k++) {
      const t0 = 0.6 + k * 0.3, u = (lt - t0) / 0.42;
      if (u < 0 || u > 1) continue;
      const a2 = -Math.PI / 2 + t0 * 0.9 + 0.45;
      const tx = E.x + Math.cos(a2) * moonR, ty = E.y + Math.sin(a2) * moonR;
      const e = ease.inOutCubic(u);
      g.beginPath(); g.arc(lerp(E.x, tx, e), lerp(E.y, ty, e), 10, 0, Math.PI * 2); g.fill();
    }
    // 화성 + 26개월 창(링이 천천히 찬다)
    // 26개월 창이 열리면 화성행 배 한 척이 긴 호를 따라 간다
    const sp = prog(lt, 1.55, 1.1, ease.inOutCubic);
    if (sp > 0 && sp < 1) {
      const u = sp, x = (1 - u) ** 2 * (E.x + 70) + 2 * (1 - u) * u * cx + u * u * (M.x - 52), y = (1 - u) ** 2 * E.y + 2 * (1 - u) * u * cy + u * u * M.y;
      g.fillStyle = '#D9771F'; g.beginPath(); g.arc(x, y, 14, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#C2502E'; g.beginPath(); g.arc(M.x, M.y, 52, 0, Math.PI * 2); g.fill();
    const ring = prog(lt, 0.7, 0.85, ease.linear);
    g.strokeStyle = '#D9771F'; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.arc(M.x, M.y, 80, -Math.PI / 2, -Math.PI / 2 + ring * Math.PI * 2); g.stroke();
    if (ring >= 1) {
      const u = prog(lt, 1.55, 0.4, ease.outCubic);
      g.globalAlpha = dp * (1 - u) * 0.6; g.beginPath(); g.arc(M.x, M.y, 80 + u * 40, 0, Math.PI * 2); g.stroke(); g.globalAlpha = dp;
    }
    g.fillStyle = '#111'; g.font = '850 50px Pretendard'; g.textAlign = 'center';
    g.fillText('달', E.x, E.y + 262); g.fillText('화성', M.x, M.y + 262);
    g.font = '650 36px Pretendard'; g.fillStyle = '#555';
    g.fillText('10일마다 출발 · 이틀', E.x, E.y + 316);
    g.fillText('26개월에 한 번 · 6개월', M.x, M.y + 316);
    g.restore();
  },
});

// ── S4 안내판이 바뀐다 + 한 장 요약 + 펀치라인 ─────────────────
REEL.scene({
  id: 's04', start: cue('scene.s04') - 0.5 * F, end: 14.4,
  setup(el) {
    this.root = h('div', 'full', el); const r = this.root;
    const c = common(r, '04', 'Source · Reuters · Space.com · Fox Business'); this.lab = c.lab; this.ft = c.ft;
    this.cap = txt(r, '', '행선지 변경 · 2026년 2월', { position: 'absolute', left: '72px', top: '352px', fontSize: '30px', fontWeight: 800, color: 'var(--accent)' });
    this.fd = flaps(r, 3, 72, 400, 112, 144, 92, 10);
    this.note = txt(r, '', '화성 도시는 그다음', { position: 'absolute', left: '470px', top: '452px', fontSize: '40px', fontWeight: 750, color: '#444', letterSpacing: '-1px' });
    const G = [['2026말', '원래 화성 출발'], ['26개월', '화성 가는 창 간격'], ['5~7년', '화성 도시 시작']];
    this.g = G.map((gg, i) => {
      const x = 72 + i * 316;
      const f = flaps(r, 4, x, 650, 64, 88, 50, 6);
      const cp = txt(r, '', gg[1], { position: 'absolute', left: x + 'px', top: '752px', fontSize: '27px', fontWeight: 700, color: '#666' });
      return { f, cp, s: gg[0] };
    });
    this.card = txt(r, '', '사람이 못 가는 곳의 첫 출근자는,<br>로봇이다.', { position: 'absolute', left: '72px', right: '72px', top: '880px', fontSize: '44px', fontWeight: 800, letterSpacing: '-1.4px', lineHeight: 1.35, background: 'var(--tint)', border: '2px solid #F3D9BF', borderRadius: '26px', padding: '28px 34px' });
    this.p = txt(r, 'h1', '옵티머스 화성행,<br><span style="color:var(--accent)">달 다음 차례.</span>', { top: '1180px', fontSize: '100px' });
    this.fade = h('div', 'full', el); css(this.fade, { background: 'var(--bg)', opacity: 0 });
  },
  render(lt, ctx) {
    edge(this.root, lt, ctx.dur, false, true);
    show(this.lab, 1, 0); show(this.ft, prog(lt, 0.2, 0.3), 0);
    show(this.cap, prog(lt, 0, 0.3), 10);
    this.fd.set(lt, [[-1, '화성행'], [0.15, '달먼저']], 0.08, 21);
    show(this.note, prog(lt, 0.75, 0.35, ease.outCubic), 12);
    this.g.forEach((gg, i) => {
      const t0 = 0.55 + i * 0.12;
      gg.f.alpha(prog(lt, t0 - 0.1, 0.12));
      gg.f.set(lt, [[t0, gg.s]], 0.04, 31 + i);
      show(gg.cp, prog(lt, t0 + 0.3, 0.3), 8);
    });
    show(this.card, prog(lt, 1.05, 0.4, ease.outCubic), 24);
    const pp = prog(lt, 1.7, 0.45, ease.outBack);
    css(this.p, { opacity: clamp(pp * 1.4), transform: `translateY(${(1 - pp) * 44}px)` });
    css(this.fade, { opacity: prog(lt, ctx.dur - 0.35, 0.35, ease.linear) });
  },
});
