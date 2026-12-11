(() => {
  'use strict';

  /* ===== EDIT THESE ===== */
  const CONFIG = {
    first: 'Kent',
    last: 'Catubig',
    mark: 'KC',
    email: 'kentlaurence.catubig@nmsc.edu.ph',
    github: 'https://github.com/',
    instagram: 'https://www.instagram.com/transcen_dence'
  };

  const SKILLS = [
    { m: 'HTML',      u: 'Semantic markup, forms, accessibility',   f: 5, l: 'Daily use' },
    { m: 'CSS',        u: 'Layout, animation, 3D transforms',        f: 4, l: 'Strong' },
    { m: 'JavaScript', u: 'DOM, state, async code, small tools',     f: 4, l: 'Strong' },
  ];
  /* ====================== */

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const P = { x: -1000, y: -1000, last: 0, seen: false };

  /* ---------- config text ---------- */
  $$('[data-cfg]').forEach(el => {
    const k = el.dataset.cfg;
    if (k === 'github' || k === 'instagram') el.href = CONFIG[k];
    else el.textContent = CONFIG[k];
  });
  $('.name').setAttribute('aria-label', CONFIG.first + ' ' + CONFIG.last);

  /* ---------- portrait: show monogram if the photo file is missing ---------- */
  (function portrait() {
    const box = $('#portrait'), img = $('img', box);
    const miss = () => box.classList.add('nophoto');
    img.addEventListener('error', miss);
    if (img.complete && img.naturalWidth === 0) miss();
  })();

  /* ---------- theme ---------- */
  const themeBtn = $('#theme');
  const themeLbl = $('#themeLbl');
  function setTheme(t, save) {
    root.setAttribute('data-theme', t);
    themeBtn.setAttribute('aria-pressed', String(t === 'light'));
    themeLbl.textContent = t === 'light' ? 'Vellum' : 'Blueprint';
    if (save) { try { localStorage.setItem('kc-theme', t); } catch (e) {} }
    readColors();
  }
  themeBtn.addEventListener('click', () => setTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light', true));

  /* ---------- toast + copy ---------- */
  const toastEl = $('#toast');
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; }, 2200);
  }
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(CONFIG.email); toast('Email copied'); }
    catch (e) {
      const r = document.createRange(); r.selectNodeContents($('#mail'));
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      toast('Press Ctrl+C to copy');
    }
  }));

  /* ---------- hero name: split into magnetic letters ---------- */
  const letters = [];
  (function buildName() {
    let n = 0;
    $$('.name .line').forEach(line => {
      const text = CONFIG[line.dataset.name];
      line.textContent = '';
      [...text].forEach(ch => {
        const s = document.createElement('span'); s.className = 'ltr'; s.setAttribute('aria-hidden', 'true');
        const i = document.createElement('i'); i.textContent = ch;
        i.style.setProperty('--n', n); i.style.setProperty('--r', ((n * 37) % 50 - 25) + 'deg');
        s.appendChild(i); line.appendChild(s);
        letters.push({ el: s, ox: 0, oy: 0, hot: 0, moved: false }); n++;
      });
    });
  })();

  function magnet() {
    if (!P.seen || reduce) return;
    const R = 240;
    for (const L of letters) {
      const r = L.el.getBoundingClientRect();
      const mx = r.left + r.width / 2 - L.ox, my = r.top + r.height / 2 - L.oy;
      const dx = mx - P.x, dy = my - P.y, d = Math.hypot(dx, dy);
      let tx = 0, ty = 0, f = 0;
      if (d < R) { f = 1 - d / R; const k = f * f * 110; tx = dx / (d || 1) * k; ty = dy / (d || 1) * k; }
      L.ox += (tx - L.ox) * 0.14; L.oy += (ty - L.oy) * 0.14;
      if (Math.abs(L.ox) > 0.05 || Math.abs(L.oy) > 0.05 || L.moved) {
        L.el.style.transform = `translate3d(${L.ox.toFixed(1)}px,${L.oy.toFixed(1)}px,0) rotate(${(L.ox * 0.18).toFixed(1)}deg)`;
        L.moved = true;
      }
      if (Math.abs(f - L.hot) > 0.02) { L.hot = f; L.el.style.setProperty('--hot', f.toFixed(2)); }
    }
  }

  /* ---------- compass dial ---------- */
  const dialSvg = $('#dialsvg'), needle = $('#needle'), brg = $('#brg');
  (function buildTicks() {
    const g = $('#ticks'); const NS = 'http://www.w3.org/2000/svg';
    for (let i = 0; i < 72; i++) {
      const a = i * 5, major = i % 6 === 0, rad = (a - 90) * Math.PI / 180;
      const r1 = 192, r2 = major ? 168 : 180;
      const ln = document.createElementNS(NS, 'line');
      ln.setAttribute('x1', (200 + r1 * Math.cos(rad)).toFixed(2)); ln.setAttribute('y1', (200 + r1 * Math.sin(rad)).toFixed(2));
      ln.setAttribute('x2', (200 + r2 * Math.cos(rad)).toFixed(2)); ln.setAttribute('y2', (200 + r2 * Math.sin(rad)).toFixed(2));
      ln.style.setProperty('--i', i); if (major) ln.setAttribute('class', 'maj');
      g.appendChild(ln);
      if (major) {
        const t = document.createElementNS(NS, 'text');
        t.setAttribute('x', (200 + 150 * Math.cos(rad)).toFixed(2)); t.setAttribute('y', (203 + 150 * Math.sin(rad)).toFixed(2));
        t.textContent = String(a).padStart(3, '0'); g.appendChild(t);
      }
    }
  })();
  let needleA = 0, lastBrg = -1;
  function dial(now) {
    const r = dialSvg.getBoundingClientRect();
    let target;
    if (P.seen && now - P.last < 4000) target = Math.atan2(P.y - (r.top + r.height / 2), P.x - (r.left + r.width / 2)) * 180 / Math.PI + 90;
    else target = Math.sin(now / 1500) * 70 + 20;
    const diff = ((target - needleA + 540) % 360) - 180;
    needleA += diff * 0.12;
    needle.setAttribute('transform', `rotate(${needleA.toFixed(2)} 200 200)`);
    const b = ((Math.round(needleA) % 360) + 360) % 360;
    if (b !== lastBrg) { lastBrg = b; brg.textContent = String(b).padStart(3, '0'); }
  }

  /* ---------- lattice background ---------- */
  const cv = $('#lattice'), cx = cv.getContext('2d');
  let W, H, DPR, S, colDot = 'rgba(180,210,255,.4)', colAcc = '#ffd23f';
  const waves = [];
  function size() {
    DPR = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    S = W < 640 ? 28 : 36;
    if (reduce) lattice(0);
  }
  function readColors() {
    const cs = getComputedStyle(root);
    colDot = cs.getPropertyValue('--dot').trim() || colDot;
    colAcc = cs.getPropertyValue('--accent').trim() || colAcc;
    if (reduce && W) lattice(0);
  }
  function lattice(now) {
    cx.clearRect(0, 0, W, H);
    const oy = -((scrollY * 0.18) % S), R = 170;
    for (let y = oy; y < H + S; y += S) {
      for (let x = 0; x < W + S; x += S) {
        let dx = 0, dy = 0, hot = 0;
        if (!reduce) {
          const px = x - P.x, py = y - P.y, d = Math.hypot(px, py);
          if (d < R) { const f = 1 - d / R, k = f * f * 26; dx += px / (d || 1) * k; dy += py / (d || 1) * k; hot = f; }
          for (const w of waves) {
            const age = (now - w.t) / 1000; if (age > 1.6) continue;
            const rr = age * 620, wx = x - w.x, wy = y - w.y, wd = Math.hypot(wx, wy);
            const g = Math.exp(-(((wd - rr) / 55) ** 2)) * Math.exp(-age * 1.6), k = g * 34;
            dx += wx / (wd || 1) * k; dy += wy / (wd || 1) * k; if (g > hot) hot = g;
          }
        }
        const arm = 2 + hot * 5, X = x + dx, Y = y + dy;
        if (hot > 0.08) { cx.globalAlpha = Math.min(1, 0.3 + hot * 0.9); cx.fillStyle = colAcc; }
        else { cx.globalAlpha = 1; cx.fillStyle = colDot; }
        cx.fillRect(X - arm, Y, arm * 2 + 1, 1);
        cx.fillRect(X, Y - arm, 1, arm * 2 + 1);
      }
    }
    cx.globalAlpha = 1;
  }
  addEventListener('pointerdown', e => { waves.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (waves.length > 4) waves.shift(); });

  /* ---------- crosshair ---------- */
  const hx = $('#hx'), hy = $('#hy'), tag = $('#tag');
  const pad = v => String(Math.max(0, Math.round(v))).padStart(4, '0');
  function crosshair() {
    if (!fine || !P.seen) return;
    hx.hidden = hy.hidden = tag.hidden = false;
    hx.style.transform = `translateY(${P.y}px)`;
    hy.style.transform = `translateX(${P.x}px)`;
    tag.style.transform = `translate(${Math.min(P.x + 14, innerWidth - 130)}px,${Math.min(P.y + 14, innerHeight - 28)}px)`;
    tag.textContent = `X ${pad(P.x)}  Y ${pad(P.y + scrollY)}`;
  }
  addEventListener('pointermove', e => { P.x = e.clientX; P.y = e.clientY; P.last = performance.now(); P.seen = true; }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { hx.hidden = hy.hidden = tag.hidden = true; P.seen = false; });

  /* ---------- skills table ---------- */
  const bom = $('.bom');
  SKILLS.forEach((s, r) => {
    const row = document.createElement('div'); row.className = 'row'; row.setAttribute('role', 'row');
    const segs = Array.from({ length: 5 }, (_, i) => `<span class="seg${i < s.f ? ' on' : ''}" style="--i:${i}"></span>`).join('');
    row.style.setProperty('--r', r);
    row.innerHTML = `<span class="no" role="cell">${String(r + 1).padStart(2, '0')}</span>` +
      `<span class="mat" role="cell"></span><span class="use" role="cell"></span>` +
      `<span class="fit" role="cell"><span class="segs" aria-hidden="true">${segs}</span><small>${s.l}</small></span>`;
    row.querySelector('.mat').textContent = s.m; row.querySelector('.use').textContent = s.u;
    row.querySelectorAll('.seg').forEach(el => el.style.setProperty('--r', r));
    bom.appendChild(row);
  });
  if (!reduce) bom.classList.add('arm');
  new IntersectionObserver((es, ob) => es.forEach(e => { if (e.isIntersecting) { bom.classList.add('in'); ob.disconnect(); } }), { threshold: 0.3 }).observe(bom);

  /* ---------- headings scramble + nav highlight ---------- */
  function scramble(el) {
    const t = el.dataset.t || el.textContent; el.dataset.t = t;
    const glyphs = '01<>/{}[]#$%'; let f = 0; const n = 18;
    (function step() {
      el.textContent = [...t].map((c, i) => c === ' ' ? c : (i < f * t.length / n ? c : glyphs[Math.random() * glyphs.length | 0])).join('');
      if (f++ < n) setTimeout(step, 28); else el.textContent = t;
    })();
  }
  if (!reduce) {
    const hio = new IntersectionObserver((es, ob) => es.forEach(e => { if (e.isIntersecting) { scramble(e.target); ob.unobserve(e.target); } }), { threshold: 0.8 });
    $$('.sheet-head h2').forEach(h => hio.observe(h));
  }
  const links = $$('.nav a');
  const navIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + e.target.id)));
  }), { rootMargin: '-40% 0px -50% 0px', threshold: 0 });
  $$('.sheet').forEach(s => navIO.observe(s));

  /* ================= CALCULATOR ================= */
  const OPS = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  const isOp = t => t in OPS;
  const norm = x => Number.isFinite(x) ? parseFloat(x.toPrecision(12)) : x;
  let tokens = [], justEval = false, errState = false, lastExpr = '', bigStr = '';

  const bigCh = $('#bigCh'), bigSr = $('#bigSr'), exprEl = $('#expr'), tapeEl = $('#tape');

  function evalTokens(tk) {
    const a = tk.slice(); if (a.length && isOp(a[a.length - 1])) a.pop();
    if (!a.length) return 0;
    const nums = [parseFloat(a[0])], ops = [];
    for (let i = 1; i < a.length; i += 2) {
      const op = a[i], n = parseFloat(a[i + 1]);
      if (op === '*') nums[nums.length - 1] *= n;
      else if (op === '/') { if (n === 0) return NaN; nums[nums.length - 1] /= n; }
      else { ops.push(op); nums.push(n); }
    }
    let r = nums[0];
    ops.forEach((op, i) => { r = op === '+' ? r + nums[i + 1] : r - nums[i + 1]; });
    return r;
  }
  function fmtTyped(s) {
    if (/e/i.test(s)) return s;
    const sign = s.startsWith('-') ? '-' : '', body = s.replace('-', ''), parts = body.split('.');
    return sign + parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (parts.length > 1 ? '.' + parts[1] : '');
  }
  function exprText(tk) {
    let s = tk.map(t => isOp(t) ? ` ${OPS[t]} ` : fmtTyped(t)).join('').trim();
    if (s.length > 24) s = '…' + s.slice(-23);
    return s;
  }
  function setBig(str) {
    const prev = bigStr; bigStr = str;
    const chars = [...str];
    bigCh.innerHTML = chars.map((c, i) => {
      const fromRight = chars.length - 1 - i;
      const changed = prev[prev.length - 1 - fromRight] !== c;
      return `<span class="ch${changed && !reduce ? ' roll' : ''}" style="--k:${fromRight}">${c}</span>`;
    }).join('');
    bigSr.textContent = str;
    $('#big').style.fontSize = Math.max(18, Math.min(42, 224 / (Math.max(chars.length, 1) * 0.6))) + 'px';
  }
  function render() {
    let big, small = '';
    if (errState) { big = 'ERR'; small = lastExpr; }
    else if (justEval) { big = fmtTyped(tokens[0]); small = lastExpr + ' ='; }
    else {
      const last = tokens[tokens.length - 1];
      if (last === undefined) big = '0';
      else if (isOp(last)) { const v = norm(evalTokens(tokens)); big = Number.isFinite(v) ? fmtTyped(String(v)) : 'ERR'; }
      else big = fmtTyped(last);
      small = tokens.length > 1 ? exprText(tokens) : '';
    }
    exprEl.textContent = small;
    setBig(big);
  }
  function addTape(e, r) {
    const li = document.createElement('li');
    const a = document.createElement('span'); a.className = 'te'; a.textContent = e;
    const b = document.createElement('span'); b.className = 'tr'; b.textContent = '= ' + r;
    li.append(a, b); tapeEl.prepend(li);
    while (tapeEl.children.length > 6) tapeEl.lastChild.remove();
  }

  /* sound */
  let snd = false, ac;
  function click(freq) {
    if (!snd) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = 'square'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 0.4, t + 0.04);
      g.gain.setValueAtTime(0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(t + 0.06);
    } catch (e) {}
  }
  const soundBtn = $('#sound');
  soundBtn.addEventListener('click', () => {
    snd = !snd; soundBtn.setAttribute('aria-pressed', String(snd)); soundBtn.textContent = snd ? 'Sound on' : 'Sound off'; click(900);
  });

  function press(k) {
    click(k === '=' ? 560 : 880);
    if (errState) { errState = false; tokens = []; justEval = false; if (k === 'C' || k === 'B') { render(); return; } }
    const idx = tokens.length - 1, last = tokens[idx];

    if (/^\d$/.test(k)) {
      if (justEval) { tokens = []; justEval = false; }
      const l = tokens[tokens.length - 1];
      if (l === undefined || isOp(l)) tokens.push(k);
      else {
        if (l.replace(/\D/g, '').length >= 12) { render(); return; }
        tokens[tokens.length - 1] = l === '0' ? k : l === '-0' ? '-' + k : l + k;
      }
    } else if (k === '.') {
      if (justEval) { tokens = ['0.']; justEval = false; }
      else if (last === undefined || isOp(last)) tokens.push('0.');
      else if (!last.includes('.')) tokens[idx] = last + '.';
    } else if (k in OPS) {
      if (tokens.length === 0) return;
      justEval = false;
      if (isOp(last)) tokens[idx] = k; else tokens.push(k);
    } else if (k === 'C') { tokens = []; justEval = false; }
    else if (k === 'B') {
      if (justEval) { tokens = []; justEval = false; }
      else if (last !== undefined) {
        if (isOp(last)) tokens.pop();
        else { const s = last.slice(0, -1); if (s === '' || s === '-') tokens.pop(); else tokens[idx] = s; }
      }
    } else if (k === '%') {
      if (last !== undefined && !isOp(last)) tokens[idx] = String(norm(parseFloat(last) / 100));
    } else if (k === 'N') {
      if (justEval) tokens = [String(-parseFloat(tokens[0]))];
      else if (last === undefined || isOp(last)) tokens.push('-0');
      else tokens[idx] = last.startsWith('-') ? last.slice(1) : '-' + last;
    } else if (k === '=') {
      if (justEval || tokens.length < 3) return;
      const r = evalTokens(tokens);
      lastExpr = exprText(isOp(tokens[tokens.length - 1]) ? tokens.slice(0, -1) : tokens);
      if (!Number.isFinite(r)) { errState = true; tokens = []; }
      else { const res = String(norm(r)); addTape(lastExpr, fmtTyped(res)); tokens = [res]; justEval = true; }
    }
    render();
  }

  $('#plate').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); });

  /* keyboard, only while the project sheet is on screen */
  let calcOn = false;
  new IntersectionObserver(es => es.forEach(e => { calcOn = e.isIntersecting; }), { threshold: 0.1 }).observe($('#s4'));
  function flash(k) {
    const b = document.querySelector('[data-k="' + k + '"]'); if (!b) return;
    b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 110);
  }
  addEventListener('keydown', e => {
    if (!calcOn || e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key; let k = null;
    if (/^[0-9]$/.test(key)) k = key;
    else if (key === '.' || key === ',') k = '.';
    else if ('+-*/'.includes(key) && key.length === 1) k = key;
    else if (key === 'x' || key === 'X') k = '*';
    else if (key === '%') k = '%';
    else if (key === '=') k = '=';
    else if (key === 'Enter') { if (e.target.closest && e.target.closest('button,a')) return; k = '='; }
    else if (key === 'Backspace') k = 'B';
    else if (key === 'Escape' || key === 'c' || key === 'C') k = 'C';
    if (k === null) return;
    e.preventDefault(); press(k); flash(k);
  });

  /* 3D tilt + exploded view */
  const stage = $('#stage'), calc = $('#calc'), btnEx = $('#explode');
  const cur = { rx: 0, ry: 0, rz: 0, s: 1 };
  let exploded = false, touched = false, calcSeen = false;
  function tilt(now, instant) {
    const r = stage.getBoundingClientRect();
    const nx = P.seen ? Math.max(-1, Math.min(1, (P.x - (r.left + r.width / 2)) / (innerWidth / 2))) : 0;
    const ny = P.seen ? Math.max(-1, Math.min(1, (P.y - (r.top + r.height / 2)) / (innerHeight / 2))) : 0;
    const t = exploded
      ? { rx: 58 - ny * 4, ry: 0, rz: -38 + nx * 7 + (reduce ? 0 : Math.sin(now / 1800) * 2.5), s: 0.78 }
      : { rx: -ny * 10, ry: nx * 16, rz: 0, s: 1 };
    const k = instant ? 1 : 0.09;
    for (const key in t) cur[key] += (t[key] - cur[key]) * k;
    calc.style.transform = `scale(${cur.s.toFixed(3)}) rotateX(${cur.rx.toFixed(2)}deg) rotateY(${cur.ry.toFixed(2)}deg) rotateZ(${cur.rz.toFixed(2)}deg)`;
  }
  function explode(on, byUser) {
    if (byUser) touched = true;
    exploded = on; stage.classList.toggle('exploded', on);
    btnEx.setAttribute('aria-pressed', String(on)); btnEx.textContent = on ? 'Assemble' : 'Exploded view';
    if (reduce) tilt(0, true);
  }
  btnEx.addEventListener('click', () => explode(!exploded, true));
  $$('.legend button').forEach(b => {
    const on = () => { calc.dataset.hl = b.dataset.layer; }, off = () => { calc.dataset.hl = ''; };
    b.addEventListener('mouseenter', on); b.addEventListener('focus', on);
    b.addEventListener('mouseleave', off); b.addEventListener('blur', off);
  });
  /* first time the calculator comes into view, it explodes once, then reassembles */
  new IntersectionObserver((es, ob) => es.forEach(e => {
    if (e.isIntersecting && !calcSeen) {
      calcSeen = true; ob.disconnect();
      if (!reduce && !touched) { explode(true); setTimeout(() => { if (!touched) explode(false); }, 2800); }
    }
  }), { threshold: 0.6 }).observe(stage);

  /* seed the display and tape with a worked example */
  tokens = ['1024', '/', '16']; press('=');

  /* ---------- main loop ---------- */
  let heroOn = true, frames = 0;
  new IntersectionObserver(es => es.forEach(e => { heroOn = e.isIntersecting; }), { threshold: 0 }).observe($('#s1'));
  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    if (++frames % 45 === 0) readColors();
    lattice(now);
    crosshair();
    if (heroOn) { magnet(); dial(now); }
    if (calcOn || exploded) tilt(now, false);
  }

  /* ---------- start ---------- */
  size(); addEventListener('resize', size);
  const saved = (() => { try { return localStorage.getItem('kc-theme'); } catch (e) { return null; } })();
  setTheme(saved || root.getAttribute('data-theme') || 'dark', false);
  if (reduce) { tilt(0, true); dial(0); }
  else requestAnimationFrame(loop);
})();
