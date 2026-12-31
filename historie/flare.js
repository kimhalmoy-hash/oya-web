/* Nyttårsfakkelen – installasjonslederen klatrer opp i flaren og tenner fyrverkeriet. window.OyaFlare.run() */
(() => {
window.OyaFlare = { run };
function run(opts = {}) {
  return new Promise(resolve => {
    const M = window.OyaMini;
    const G = M.shell({
      id: 'oyaFlare', resolve, bestKey: 'oya-best-flare',
      hint: 'Hold inne for å klatre!', wave: '',
      leave: 'Vil du forlate Nyttårsfakkelen? Fremgangen i denne runden går tapt.',
      css: `
#oyaFlare{background:#0a0f3a}
#oyaFlare canvas.flc{position:absolute;inset:0;width:100%;height:100%;z-index:2;touch-action:none}
#oyaFlare .khud{padding-left:calc(env(safe-area-inset-left) + 104px);padding-right:calc(env(safe-area-inset-right) + 58px);gap:5px}
#oyaFlare .pill{border-radius:999px;padding:5px 11px;font-size:14px;background:rgba(18,22,70,.82);border:1.5px solid rgba(255,255,255,.22);box-shadow:0 3px 0 rgba(0,0,0,.25)}
#oyaFlare .khud .combo{color:#ffe27a}
#oyaFlare .khint{bottom:calc(env(safe-area-inset-bottom) + 118px);border-radius:999px;background:rgba(20,18,70,.9);border:2px solid #ffd35a;color:#fff3bf;font-size:15px;box-shadow:0 4px 0 rgba(0,0,0,.3)}
#oyaFlare .flctl{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 14px);z-index:12;display:flex;justify-content:center;align-items:center;gap:14px;pointer-events:none}
#oyaFlare .flb{pointer-events:auto;border:0;color:#fff;font-family:inherit;font-weight:900;touch-action:none;-webkit-tap-highlight-color:transparent}
#oyaFlare .flside{width:66px;height:66px;border-radius:50%;font-size:30px;background:radial-gradient(circle at 35% 30%,#7fd3ff,#2b7be0 60%,#1b4fa8);box-shadow:0 6px 0 #123a80,0 10px 18px rgba(0,0,0,.35),inset 0 -4px 8px rgba(0,0,0,.18)}
#oyaFlare .flside:active,#oyaFlare .flside.dn{transform:translateY(4px);box-shadow:0 2px 0 #123a80}
#oyaFlare .flclimb{width:150px;height:84px;border-radius:42px;font-size:19px;line-height:1.05;background:radial-gradient(circle at 35% 25%,#ffe08a,#ff9f2e 55%,#f26a1b);color:#4a1d00;box-shadow:0 7px 0 #b8430c,0 12px 22px rgba(0,0,0,.4),inset 0 -5px 10px rgba(160,40,0,.25);text-shadow:0 1px 0 rgba(255,255,255,.35)}
#oyaFlare .flclimb small{display:block;font-size:12px;font-weight:800;opacity:.85}
#oyaFlare .flclimb.dn{transform:translateY(5px);box-shadow:0 2px 0 #b8430c}
#oyaFlare .flclimb.pulse{animation:flpulse 1s ease-in-out infinite}
@keyframes flpulse{50%{transform:scale(1.06);filter:brightness(1.12)}}
#oyaFlare .fllight{position:absolute;left:0;right:0;margin:0 auto;bottom:calc(env(safe-area-inset-bottom) + 22px);z-index:13;width:250px;height:78px;border-radius:40px;border:0;font-family:inherit;font-weight:900;font-size:22px;color:#fff;background:radial-gradient(circle at 35% 25%,#ff8ad8,#f0306a 55%,#b3124f);box-shadow:0 7px 0 #7a0a36,0 0 30px rgba(255,90,160,.7)}
#oyaFlare .flwarn{position:absolute;left:50%;top:22%;transform:translateX(-50%);z-index:10;padding:8px 18px;border-radius:999px;font-weight:900;font-size:22px;background:rgba(255,255,255,.92);color:#1b2a6b;box-shadow:0 5px 0 rgba(0,0,0,.25);pointer-events:none;opacity:0;transition:opacity .15s;white-space:nowrap}
#oyaFlare .flwarn.on{opacity:1}
#oyaFlare .flwarn.gust{background:#fff3a6;color:#7a3b00}
#oyaFlare .kcard .pn{border-radius:28px;background:linear-gradient(180deg,rgba(34,30,100,.98),rgba(16,16,58,.98));border:2px solid rgba(255,214,110,.45)}
#oyaFlare .kcard .krow button{border-radius:999px;background:linear-gradient(180deg,#ffb347,#ff7a1f);box-shadow:0 4px 0 #b8430c}
#oyaFlare .kcard .krow button.sec{background:rgba(255,255,255,.12);box-shadow:none}
#oyaFlare:has(.kcard) .flctl,#oyaFlare:has(.kcard) .khint,#oyaFlare:has(.kcard) .fllight,#oyaFlare:has(.kcard) .flwarn{visibility:hidden}
@media (orientation:landscape) and (max-height:520px){
  #oyaFlare .flctl{bottom:calc(env(safe-area-inset-bottom) + 6px)}
  #oyaFlare .flclimb{height:64px;width:140px}
  #oyaFlare .flside{width:56px;height:56px}
  #oyaFlare .khint{bottom:calc(env(safe-area-inset-bottom) + 80px)}
}`
    });
    const { q, R, view, S, clamp } = G;
    view.insertAdjacentHTML('afterbegin', `<canvas class="flc" id="flC"></canvas><div class="kvig"></div>
      <div class="flwarn" id="flWarn"></div>
      <div class="flctl" id="flCtl">
        <button class="flb flside" id="flL" aria-label="Flytt til venstre side">◀</button>
        <button class="flb flclimb pulse" id="flUp" aria-label="Hold for å klatre">KLATRE<small>hold inne</small></button>
        <button class="flb flside" id="flR" aria-label="Flytt til høyre side">▶</button>
      </div>
      <button class="fllight" id="flLight" style="display:none">🎆 TENN!</button>`);
    q('#kScore').textContent = '⭐ 0';
    q('#kCombo').textContent = '🎆 0';
    q('#kLives').textContent = '🦺';
    q('#kWave').textContent = '0 m';

    const cv = q('#flC'), ctx = cv.getContext('2d');
    let W = 0, H = 0, DPR = 1;
    function size() { const r = view.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); DPR = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); }
    size(); window.addEventListener('resize', size);

    const TOP = 120, SH = 11, CS = 1.4, PPM = 26, LADW = 118, SPEED = 4.6;
    const P = { h: 0, side: 0, sx: 0, slip: 0, slipFrom: 0, slipTo: 0, stun: 0, climbAnim: 0 };
    let holding = false, t = 0, state = 'intro', rockets = 0, slips = 0, score = 0;
    let cam = 0, shakeT = 0, harness = 0, showT = 0;
    const parts = [], fw = [], rocketsFly = [], floats = [];
    const snow = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.2, v: .3 + Math.random() * .6, p: Math.random() * 6 }));

    const HZ = [];
    const gust = (h, warn = 1.3, dur = 1.7) => HZ.push({ type: 'gust', h, warn, dur, ph: 'idle', tm: 0, dir: Math.random() < .5 ? -1 : 1, hit: false });
    const ice = (h, side, len = 7) => HZ.push({ type: 'ice', h, side, len, hit: false });
    const swing = (h, side, sp = 1.6, amp = 1) => HZ.push({ type: 'swing', h, side, sp, amp, ph: Math.random() * 6, hit: false, kind: HZ.length % 2 ? 'bucket' : 'hook' });
    const item = (h, side, kind = 'rocket') => HZ.push({ type: 'item', h, side, kind, got: false });
    item(7, 0); item(12, 1, 'spark');
    gust(19); item(24, 0, 'spark');
    ice(30, 0); item(33, 1);
    swing(41, 1); item(45, 0);
    gust(51); item(55, 1, 'spark');
    ice(60, 1); item(63, 0);
    swing(70, 0, 1.9); item(74, 1);
    gust(80, 1.2, 1.8); item(84, 0, 'spark');
    ice(88, 0); swing(100, 1, 2.0); item(93, 1);
    gust(104, 1.2, 1.6); item(110, 0); item(114, 1, 'spark');
    const ITEMS = HZ.filter(z => z.type === 'item').length;

    const sideX = s => (s ? 1 : -1) * LADW * .27;
    const cx = () => W / 2;

    const upBtn = q('#flUp'), lBtn = q('#flL'), rBtn = q('#flR'), lightBtn = q('#flLight'), warn = q('#flWarn');
    const canPlay = () => !G.paused && !G.ended && state === 'climb';
    let physHold = false;
    function setHold(v, phys) { if (phys !== undefined) physHold = phys; if (v && !canPlay()) v = false; holding = v; upBtn.classList.toggle('dn', v); if (v) upBtn.classList.remove('pulse'); }
    upBtn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { upBtn.setPointerCapture(e.pointerId); } catch (x) {} setHold(true, true); });
    ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture'].forEach(ev => upBtn.addEventListener(ev, () => setHold(false, false)));
    function move(s) { if (!canPlay() || P.slip > 0 || P.stun > 0) return; if (P.side !== s) { P.side = s; S.click(); } }
    lBtn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); lBtn.classList.add('dn'); move(0); });
    rBtn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); rBtn.classList.add('dn'); move(1); });
    [lBtn, rBtn].forEach(b => ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, () => b.classList.remove('dn'))));
    let vd = null;
    cv.addEventListener('pointerdown', e => {
      e.preventDefault(); if (!canPlay()) return;
      vd = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; setHold(true, true);
    });
    const vup = e => {
      physHold = false;
      if (!vd) return; const d = vd; vd = null; setHold(false, false);
      const dt = performance.now() - d.t, dist = Math.hypot(e.clientX - d.x, e.clientY - d.y);
      if (dt < 260 && dist < 18) { const r = cv.getBoundingClientRect(); move(d.x - r.left < r.width / 2 ? 0 : 1); }
    };
    cv.addEventListener('pointerup', vup); cv.addEventListener('pointercancel', () => { vd = null; setHold(false, false); });
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    function kd(e) { if (e.repeat) return; if (e.code === 'Space' || e.code === 'ArrowUp') setHold(true, true); if (e.code === 'ArrowLeft') move(0); if (e.code === 'ArrowRight') move(1); if (e.code === 'Enter' && state === 'top') light(); }
    function ku(e) { if (e.code === 'Space' || e.code === 'ArrowUp') setHold(false, false); }
    lightBtn.addEventListener('click', e => { e.preventDefault(); light(); });

    function hud() {
      q('#kScore').textContent = '⭐ ' + Math.floor(score);
      q('#kCombo').textContent = '🎆 ' + rockets + '/' + ITEMS;
      q('#kWave').textContent = Math.floor(P.h) + ' m';
    }
    function say(txt, cls, dur = 1.2) { warn.textContent = txt; warn.className = 'flwarn on' + (cls ? ' ' + cls : ''); warnT = dur; }
    let warnT = 0;
    function pop(txt, col) { floats.push({ txt, col, t: 0, h: P.h }); }
    function slip(why, dist) {
      if (P.slip > 0) return;
      slips++; P.slip = .9; P.slipFrom = P.h; P.slipTo = Math.max(0, P.h - dist); setHold(false);
      harness = 1.4; shakeT = .35; S.whoosh(); setTimeout(() => M.tone(520, .18, 'triangle', .06, 0, 760), 500);
      pop(why, '#ffe27a');
      G.hint('Selen tok deg! 🦺 Ingen fare – bare klatre videre.', 2.6);
    }
    function burst(x, y, col, n = 10, sp = 120) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = sp * (.3 + Math.random() * .7); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: .5 + Math.random() * .5, col, r: 2 + Math.random() * 3 }); } }

    let started = false;
    function update(dt) {
      t += dt;
      if (warnT > 0) { warnT -= dt; if (warnT <= 0) warn.classList.remove('on'); }
      if (shakeT > 0) shakeT -= dt;
      if (harness > 0) harness -= dt;
      P.sx += ((P.side ? 1 : 0) - P.sx) * Math.min(1, dt * 12);
      if (state === 'climb') {
        for (const z of HZ) {
          if (z.type !== 'gust') continue;
          const near = P.h > z.h - 9 && P.h < z.h + 3;
          if (z.ph === 'idle' && near) { z.ph = 'warn'; z.tm = z.warn; S.whoosh(); say('💨 Vindkast på vei – slipp!', 'gust', z.warn + .2); }
          else if (z.ph === 'warn') { z.tm -= dt; if (z.tm <= 0) { z.ph = 'gust'; z.tm = z.dur; z.hit = false; say('🌬️ VINDKAST! Hold fast!', 'gust', z.dur); } }
          else if (z.ph === 'gust') {
            z.tm -= dt;
            if (holding && P.slip <= 0 && near) { z.hit = true; slip('Oi! Vinden tok tak!', 6); }
            if (z.tm <= 0) { z.ph = 'done'; if (!z.hit) { score += 40; pop('+40 holdt fast!', '#9dffb0'); S.ok(); } G.hint('Hold inne for å klatre videre!', 2); }
          }
        }
        if (P.slip > 0) {
          P.slip -= dt; const k = 1 - Math.max(0, P.slip) / .9; const e = 1 - Math.pow(1 - k, 3);
          P.h = P.slipFrom + (P.slipTo - P.slipFrom) * e;
          if (P.slip <= 0) { P.h = P.slipTo; P.stun = .25; }
        } else {
          if (P.stun > 0) P.stun -= dt;
          if (!holding && physHold && P.stun <= 0 && !HZ.some(z => z.type === 'gust' && z.ph === 'gust')) setHold(true);
          if (holding && P.stun <= 0) {
            if (!started) { started = true; G.hint('Flott! Bytt side med ◀ ▶ eller trykk på venstre/høyre halvdel.', 3.2); }
            P.h += SPEED * dt; P.climbAnim += dt * 9; score += SPEED * dt * 2;
            for (const z of HZ) if (z.type === 'ice' && !z.hit && P.side === z.side && P.h >= z.h && P.h <= z.h + z.len) { z.hit = true; slip('Hups! Glatt is! 🧊', 5); }
            for (const z of HZ) if (z.type === 'swing' && P.side === z.side && Math.abs(P.h - z.h) < 1.6) {
              const a = Math.sin(t * z.sp + z.ph); if (Math.abs(a) < .55 && z.cool !== 1) { z.cool = 1; slip('Dult! Den svingende ' + (z.kind === 'hook' ? 'kroken' : 'bøtta') + ' dyttet deg.', 5); }
            }
          }
        }
        for (const z of HZ) if (z.type === 'swing' && Math.abs(P.h - z.h) > 3) z.cool = 0;
        for (const z of HZ) if (z.type === 'item' && !z.got && z.side === P.side && Math.abs(P.h - z.h) < 1.5) {
          z.got = true; rockets++; const pts = z.kind === 'rocket' ? 60 : 40; score += pts; S.ding();
          pop((z.kind === 'rocket' ? '🚀 +' : '✨ +') + pts, '#ffe27a');
          burst(cx() + sideX(z.side) + (z.side ? 50 : -50), sy(z.h), z.kind === 'rocket' ? '#ff6fae' : '#fff3a0', 14, 150);
        }
        for (const z of HZ) {
          if (z.type === 'ice' && !z.seen && P.h > z.h - 10 && P.h < z.h) { z.seen = true; G.hint('🧊 Is på ' + (z.side ? 'høyre' : 'venstre') + ' side! Bytt til ' + (z.side ? 'venstre ◀' : 'høyre ▶') + '.', 3.2); }
          if (z.type === 'swing' && !z.seen && P.h > z.h - 11 && P.h < z.h) { z.seen = true; G.hint('🪣 Noe svinger på ' + (z.side ? 'høyre' : 'venstre') + ' side. Gå til ' + (z.side ? 'venstre ◀' : 'høyre ▶') + ', eller vent til det svinger bort.', 3.4); }
        }
        if (P.h >= TOP) { P.h = TOP; reachTop(); }
      } else if (state === 'show') {
        showT += dt;
        if (showT < 7.8 && Math.random() < dt * 5.5) launch();
        for (const r of rocketsFly) { r.t += dt; r.x += r.vx * dt; r.y += r.vy * dt; r.vy += 60 * dt; if (r.t > r.dur) { explode(r.x, r.y, r.col, r.kind); r.dead = true; M.tone(90 + Math.random() * 60, .35, 'sawtooth', .05, 0, 40); M.tone(1800, .25, 'triangle', .02, .02, 400); } }
        for (let i = rocketsFly.length - 1; i >= 0; i--) if (rocketsFly[i].dead) rocketsFly.splice(i, 1);
        if (showT > 9.2 && !G.ended) endShow();
      }
      const target = state === 'climb' || state === 'intro' ? P.h : TOP + 1;
      cam += (target - cam) * Math.min(1, dt * 6);
      for (const p of parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.fw ? 70 : 160) * dt; p.vx *= .985; }
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].t > parts[i].life) parts.splice(i, 1);
      for (const f of floats) f.t += dt;
      for (let i = floats.length - 1; i >= 0; i--) if (floats[i].t > 1.2) floats.splice(i, 1);
      for (const s of snow) { s.y += s.v * dt * .08; s.x += Math.sin(t * .7 + s.p) * dt * .01; if (s.y > 1.05) { s.y = -.05; s.x = Math.random(); } }
      hud();
    }
    const playerScreenY = () => H * .60;
    function sy(h) { return playerScreenY() + (cam - h) * PPM; }

    function reachTop() {
      state = 'top'; setHold(false); holding = false; score += 200; S.star();
      q('#flCtl').style.display = 'none'; lightBtn.style.display = 'block';
      G.hint('Du er på toppen! Trykk TENN! 🎆', 6);
      
    }
    function light() {
      if (state !== 'top') return;
      state = 'show'; showT = 0; lightBtn.style.display = 'none'; S.swoosh();
      q('#kHint').classList.add('off');
      for (let i = 0; i < 4; i++) setTimeout(() => { if (state === 'show') launch(); }, i * 250);
    }
    const COLS = ['#ff4f8b', '#ffd23f', '#4fe3ff', '#9dff5a', '#c77dff', '#ff8a3d', '#ffffff', '#ff5a5a'];
    function launch() {
      const x0 = cx() + (Math.random() - .5) * W * .5;
      const y0 = sy(TOP + 3);
      rocketsFly.push({ x: x0, y: y0, vx: (Math.random() - .5) * 90, vy: -(300 + Math.random() * 170), t: 0, dur: .75 + Math.random() * .45, col2: COLS[Math.floor(Math.random() * COLS.length)], col: COLS[Math.floor(Math.random() * COLS.length)], kind: Math.random() < .3 ? 'ring' : 'burst' });
      M.tone(300, .5, 'sine', .03, 0, 1200);
    }
    function explode(x, y, col, kind) {
      const n = kind === 'ring' ? 70 : 90;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + Math.random() * .1, s = (kind === 'ring' ? 190 : 110 + Math.random() * 170);
        parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: 1.6 + Math.random() * .9, col: Math.random() < .15 ? '#fff6c8' : col, r: 3.2 + Math.random() * 3, fw: true });
      }
      for (let i = 0; i < 36; i++) { const a = (i / 36) * 6.283, s = 70 + Math.random() * 30; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: 1.4, col: '#fff4b8', r: 2.6, fw: true }); }
      fw.push({ x, y, t: 0, col });
    }
    function endShow() {
      const got = rockets;
      score += got * 10;
      const stars = got >= ITEMS - 2 && slips <= 2 ? 3 : got >= ITEMS / 2 ? 2 : 1;
      const best = +localStorage.getItem('oya-best-flare') || 0;
      const sc = Math.floor(score);
      G.score = sc;
      G.finish(true, false, { stars, winTitle: 'Godt nytt år! 🎆', winLead: 'Installasjonslederen tente fyrverkeriet på toppen av flaren. Hele øya jubler!',
        statsHtml: `<div>${sc}<small>poeng${sc > best ? ' · rekord!' : ''}</small></div><div>120 m<small>høyde</small></div><div>${got}/${ITEMS}<small>raketter</small></div><div>${Math.max(best, sc)}<small>beste</small></div>` });
      cleanup();
    }
    function cleanup() { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('resize', size); if (window.__flare && window.__flare.G === G) window.__flare = null; }

    function rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); }
    function drawSky() {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1a1466'); g.addColorStop(.45, '#2a2a8f'); g.addColorStop(1, '#123a78');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.save();
      for (let i = 0; i < 60; i++) { const x = ((i * 97.3) % 100) / 100 * W, y = (((i * 53.7) % 100) / 100 * H * .8 + cam * 2) % (H * .8); const tw = .5 + .5 * Math.sin(t * 2 + i); ctx.globalAlpha = .35 + .6 * tw; ctx.fillStyle = '#fff'; circle(x, y, i % 5 === 0 ? 1.8 : 1.1); ctx.fill(); }
      ctx.restore();
      for (let b = 0; b < 3; b++) {
        ctx.beginPath();
        const base = H * (.10 + b * .07) + Math.sin(t * .3 + b) * 8 + (cam * 1.2) % 40;
        ctx.moveTo(-20, base);
        for (let x = -20; x <= W + 20; x += 16) ctx.lineTo(x, base + Math.sin(x * .012 + t * .6 + b * 2) * 26 + Math.sin(x * .03 + t) * 8);
        for (let x = W + 20; x >= -20; x -= 16) ctx.lineTo(x, base + 70 + b * 10 + Math.sin(x * .012 + t * .6 + b * 2) * 26);
        ctx.closePath();
        const ag = ctx.createLinearGradient(0, base - 30, 0, base + 90);
        const cols = [['rgba(60,255,170,', 'rgba(60,255,170,0)'], ['rgba(120,140,255,', 'rgba(190,90,255,0)'], ['rgba(255,90,200,', 'rgba(255,90,200,0)']][b];
        ag.addColorStop(0, cols[0] + '0)'); ag.addColorStop(.35, cols[0] + (b === 0 ? '.55)' : '.32)')); ag.addColorStop(1, cols[1]);
        ctx.fillStyle = ag; ctx.fill();
      }
      const mx = W * .82, my = H * .16 + cam * .6;
      const mg = ctx.createRadialGradient(mx, my, 10, mx, my, 70); mg.addColorStop(0, 'rgba(255,250,220,.55)'); mg.addColorStop(1, 'rgba(255,250,220,0)');
      ctx.fillStyle = mg; circle(mx, my, 70); ctx.fill();
      const mm = ctx.createRadialGradient(mx - 8, my - 8, 4, mx, my, 30); mm.addColorStop(0, '#fffdf0'); mm.addColorStop(1, '#ffe9a8');
      ctx.fillStyle = mm; circle(mx, my, 28); ctx.fill();
    }
    function drawLand() {
      const horizon = sy(-6);
      if (horizon > H + 200) return;
      ctx.fillStyle = '#1b2566';
      ctx.beginPath(); ctx.moveTo(0, horizon + 10);
      for (let x = 0; x <= W; x += 20) ctx.lineTo(x, horizon - 40 - Math.abs(Math.sin(x * .009 + 1)) * 70 - Math.sin(x * .023) * 14);
      ctx.lineTo(W, horizon + 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(235,245,255,.85)';
      ctx.beginPath();
      for (let x = 0; x <= W; x += 20) { const y = horizon - 40 - Math.abs(Math.sin(x * .009 + 1)) * 70 - Math.sin(x * .023) * 14; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      for (let x = W; x >= 0; x -= 20) { const y = horizon - 40 - Math.abs(Math.sin(x * .009 + 1)) * 70 - Math.sin(x * .023) * 14; ctx.lineTo(x, y + 16); }
      ctx.closePath(); ctx.globalAlpha = .55; ctx.fill(); ctx.globalAlpha = 1;
      const sg = ctx.createLinearGradient(0, horizon, 0, horizon + 260); sg.addColorStop(0, '#1f5fa8'); sg.addColorStop(1, '#0d2d5e');
      ctx.fillStyle = sg; ctx.fillRect(0, horizon, W, H - horizon + 400);
      ctx.strokeStyle = 'rgba(150,220,255,.35)'; ctx.lineWidth = 2;
      for (let i = 0; i < 9; i++) { const y = horizon + 18 + i * 22; ctx.beginPath(); for (let x = 0; x < W; x += 12) ctx.lineTo(x, y + Math.sin(x * .05 + t * 1.5 + i) * 2); ctx.stroke(); }
      ctx.fillStyle = '#e9f3ff';
      ctx.beginPath(); ctx.moveTo(-10, horizon + 70); ctx.quadraticCurveTo(W * .25, horizon + 18, W * .55, horizon + 40); ctx.quadraticCurveTo(W * .8, horizon + 56, W + 10, horizon + 36); ctx.lineTo(W + 10, horizon + 120); ctx.lineTo(-10, horizon + 120); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 7; i++) {
        const x = W * (.04 + i * .14), y = horizon + 44 + (i % 2) * 8, w = 34 + (i % 3) * 10, h = 22 + (i % 2) * 10;
        const bg = ctx.createLinearGradient(x, y - h, x, y); bg.addColorStop(0, '#7f8fc9'); bg.addColorStop(1, '#46538f');
        ctx.fillStyle = bg; rr(x, y - h, w, h, 6); ctx.fill();
        ctx.fillStyle = '#ffe27a'; for (let k = 0; k < 3; k++) { ctx.globalAlpha = .7 + .3 * Math.sin(t * 3 + i + k); rr(x + 5 + k * 10, y - h + 7, 5, 6, 2); ctx.fill(); } ctx.globalAlpha = 1;
      }
    }
    function drawTower() {
      const x = cx(), half = LADW / 2 + 26;
      const yTop = sy(TOP + SH), yBot = sy(-14);
      for (const s of [-1, 1]) {
        const lx = x + s * half;
        const lg = ctx.createLinearGradient(lx - 11, 0, lx + 11, 0); lg.addColorStop(0, '#ff7a3a'); lg.addColorStop(.45, '#ffb15e'); lg.addColorStop(1, '#d9481c');
        ctx.fillStyle = lg; rr(lx - 11, yTop, 22, yBot - yTop, 11); ctx.fill();
      }
      ctx.lineCap = 'round';
      const hStart = Math.floor((cam - (H - playerScreenY()) / PPM) / 6) * 6 - 6, hEnd = Math.min(cam + playerScreenY() / PPM + 8, TOP + SH - .5);
      for (let h = hStart; h < hEnd; h += 6) {
        const y1 = sy(h), y2 = sy(h + 6);
        ctx.strokeStyle = '#ff8f45'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(x - half, y1); ctx.lineTo(x + half, y2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + half, y1); ctx.lineTo(x - half, y2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,220,170,.55)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x - half, y1 - 2); ctx.lineTo(x + half, y2 - 2); ctx.stroke();
      }
      for (const s of [-1, 1]) {
        const lx = x + s * LADW / 2;
        const lg = ctx.createLinearGradient(lx - 7, 0, lx + 7, 0); lg.addColorStop(0, '#fff1a8'); lg.addColorStop(.5, '#ffd23f'); lg.addColorStop(1, '#e09a10');
        ctx.fillStyle = lg; rr(lx - 7, yTop, 14, yBot - yTop, 7); ctx.fill();
      }
      const r0 = Math.floor(hStart / 1.5) * 1.5;
      for (let h = r0; h < hEnd; h += 1.5) {
        const y = sy(h);
        let icy = null;
        for (const z of HZ) if (z.type === 'ice' && h >= z.h - .3 && h <= z.h + z.len + .3) icy = z;
        const rg = ctx.createLinearGradient(0, y - 5, 0, y + 5);
        if (icy) {
          rg.addColorStop(0, '#f2fdff'); rg.addColorStop(.5, '#9fe6ff'); rg.addColorStop(1, '#4fb4ee');
          ctx.fillStyle = rg;
          const xa = icy.side ? x - 4 : x - LADW / 2, xb = icy.side ? x + LADW / 2 : x + 4; rr(xa, y - 5, xb - xa, 10, 5); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.9)'; circle(xa + 10, y - 2, 2); ctx.fill(); circle(xb - 14, y + 1, 1.6); ctx.fill();
          ctx.fillStyle = '#ffd23f'; rr(icy.side ? x - LADW / 2 : x + 4, y - 4.5, LADW / 2 - 4, 9, 4.5); ctx.fill();
        } else { rg.addColorStop(0, '#fff4b8'); rg.addColorStop(.5, '#ffd23f'); rg.addColorStop(1, '#d9900c'); ctx.fillStyle = rg; rr(x - LADW / 2, y - 4.5, LADW, 9, 4.5); ctx.fill(); }
      }
      ctx.strokeStyle = 'rgba(255,240,200,.35)'; ctx.lineWidth = 4;
      for (let h = Math.floor(hStart / 4.5) * 4.5; h < hEnd; h += 4.5) { const y = sy(h); ctx.beginPath(); ctx.ellipse(x, y, LADW / 2 + 16, 9, 0, 0, Math.PI); ctx.stroke(); }
      for (let h = 30; h < TOP; h += 30) {
        const y = sy(h); if (y < -60 || y > H + 60) continue;
        const pg = ctx.createLinearGradient(0, y, 0, y + 16); pg.addColorStop(0, '#ffe27a'); pg.addColorStop(1, '#f08a1e');
        ctx.fillStyle = pg; rr(x - half - 34, y, (half + 34) * 2, 16, 8); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '900 12px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(h + ' m', x + half + 16, y + 12);
      }
      const yb = sy(0);
      if (yb < H + 100) { ctx.fillStyle = '#f4fbff'; ctx.beginPath(); ctx.ellipse(x, yb + 34, half + 70, 26, 0, 0, 6.29); ctx.fill(); }
      const yt = sy(TOP);
      if (yt < H + 200) {
        const sg = ctx.createLinearGradient(x - 26, 0, x + 26, 0); sg.addColorStop(0, '#ff6a3a'); sg.addColorStop(.5, '#ffb070'); sg.addColorStop(1, '#c93a1a');
        ctx.fillStyle = sg; rr(x - 24, sy(TOP + SH), 48, SH * PPM + 4, 14); ctx.fill();
        ctx.fillStyle = '#ffe27a'; rr(x - 30, sy(TOP + SH) - 6, 60, 16, 8); ctx.fill();
        const fy = sy(TOP + SH) - 6, fl = 1 + Math.sin(t * 9) * .08 + Math.sin(t * 13) * .05;
        const glow = ctx.createRadialGradient(x, fy - 40, 5, x, fy - 40, 150); glow.addColorStop(0, 'rgba(255,190,80,.55)'); glow.addColorStop(1, 'rgba(255,120,40,0)');
        ctx.fillStyle = glow; circle(x, fy - 40, 150); ctx.fill();
        const flame = (sc, c1, c2) => { ctx.beginPath(); ctx.moveTo(x - 22 * sc, fy); ctx.bezierCurveTo(x - 30 * sc, fy - 52 * sc * fl, x - 8 * sc, fy - 76 * sc * fl, x + Math.sin(t * 7) * 8, fy - 120 * sc * fl); ctx.bezierCurveTo(x + 10 * sc, fy - 76 * sc * fl, x + 30 * sc, fy - 52 * sc * fl, x + 22 * sc, fy); ctx.closePath(); const fg = ctx.createLinearGradient(0, fy, 0, fy - 120 * sc); fg.addColorStop(0, c1); fg.addColorStop(1, c2); ctx.fillStyle = fg; ctx.fill(); };
        flame(1, '#ff5a1f', '#ffd23f'); flame(.62, '#ffb02e', '#fff6b0');
        const pg = ctx.createLinearGradient(0, yt, 0, yt + 20); pg.addColorStop(0, '#fff0a0'); pg.addColorStop(1, '#f08a1e');
        ctx.fillStyle = pg; rr(x - half - 60, yt, (half + 60) * 2, 20, 10); ctx.fill();
        ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        for (const s of [-1, 1]) { const rx = x + s * (half + 52); ctx.beginPath(); ctx.moveTo(rx, yt); ctx.lineTo(rx, yt - 44); ctx.stroke(); ctx.beginPath(); ctx.moveTo(rx, yt - 42); ctx.lineTo(x + s * (LADW / 2 + 4), yt - 42); ctx.stroke(); }
        for (const s of [-1, 1]) {
          const bx = x + s * (half + 22);
          ctx.fillStyle = s < 0 ? '#ff4f8b' : '#4fc3ff'; rr(bx - 20, yt - 34, 40, 34, 9); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.35)'; rr(bx - 20, yt - 34, 40, 10, 6); ctx.fill();
          for (let k = -1; k <= 1; k++) { ctx.fillStyle = COLS[(k + 3 + (s > 0 ? 2 : 0)) % COLS.length]; rr(bx + k * 11 - 4, yt - 62, 8, 32, 4); ctx.fill(); ctx.fillStyle = '#fff6b0'; circle(bx + k * 11, yt - 64, 3.5); ctx.fill(); }
        }
      }
    }
    function drawHazards() {
      const x = cx();
      for (const z of HZ) {
        const y = sy(z.h); if (y < -160 || y > H + 160) continue;
        if (z.type === 'item' && !z.got) {
          const ix = x + sideX(z.side) + (z.side ? 50 : -50), iy = y + Math.sin(t * 3 + z.h) * 4;
          const gl = ctx.createRadialGradient(ix, iy, 2, ix, iy, 30); gl.addColorStop(0, 'rgba(255,240,160,.75)'); gl.addColorStop(1, 'rgba(255,240,160,0)');
          ctx.fillStyle = gl; circle(ix, iy, 30); ctx.fill();
          ctx.save(); ctx.translate(ix, iy);
          if (z.kind === 'rocket') {
            ctx.rotate(z.side ? .25 : -.25);
            const rg = ctx.createLinearGradient(-7, 0, 7, 0); rg.addColorStop(0, '#ff3f7f'); rg.addColorStop(.5, '#ff8fbf'); rg.addColorStop(1, '#d4205f');
            ctx.fillStyle = rg; rr(-7, -16, 14, 32, 7); ctx.fill();
            ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.moveTo(-7, -12); ctx.quadraticCurveTo(0, -30, 7, -12); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#fff'; rr(-7, 0, 14, 5, 2); ctx.fill();
            ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 16); ctx.quadraticCurveTo(6, 24, 2, 30); ctx.stroke();
          } else {
            ctx.rotate(-.3);
            ctx.fillStyle = '#c9a36a'; rr(-2, -4, 4, 26, 2); ctx.fill();
            const sp = ctx.createRadialGradient(0, -8, 1, 0, -8, 14); sp.addColorStop(0, '#fff'); sp.addColorStop(.4, '#fff27a'); sp.addColorStop(1, 'rgba(255,200,60,0)');
            ctx.fillStyle = sp; circle(0, -8, 14); ctx.fill();
            ctx.strokeStyle = '#fff6b0'; ctx.lineWidth = 1.5; for (let k = 0; k < 6; k++) { const a = t * 4 + k * 1.05; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(Math.cos(a) * 12, -8 + Math.sin(a) * 12); ctx.stroke(); }
          }
          ctx.restore();
        }
        if (z.type === 'ice') {
          const ix = x + sideX(z.side) + (z.side ? 52 : -52), iy = sy(z.h + z.len / 2);
          ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🧊', ix, iy + 8);
        }
        if (z.type === 'swing') {
          const s = z.side ? 1 : -1, px = x + s * (LADW / 2 + 26), py = sy(z.h + 7);
          const a = Math.sin(t * z.sp + z.ph);
          const ang = s * (0.15 + (a + 1) / 2 * 0.95 * z.amp);
          const L = 7 * PPM;
          const ox = px - s * Math.sin(ang) * L, oy = py + Math.cos(ang) * L;
          ctx.strokeStyle = '#e8eefc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ox, oy); ctx.stroke();
          ctx.fillStyle = '#ffd23f'; circle(px, py, 6); ctx.fill();
          ctx.save(); ctx.translate(ox, oy);
          if (z.kind === 'hook') {
            ctx.fillStyle = '#ffcf3a'; rr(-13, -4, 26, 22, 8); ctx.fill();
            ctx.strokeStyle = '#9aa6c8'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, 30); ctx.arc(6 * s, 30, 6, Math.PI, 0, s < 0); ctx.stroke();
            ctx.fillStyle = '#3a3f66'; rr(-13, 4, 26, 5, 2); ctx.fill();
          } else {
            const bg = ctx.createLinearGradient(-16, 0, 16, 0); bg.addColorStop(0, '#5ad1ff'); bg.addColorStop(.5, '#a8ecff'); bg.addColorStop(1, '#2a8fd6');
            ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.lineTo(12, 28); ctx.quadraticCurveTo(0, 34, -12, 28); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 0, 16, 5, 0, 0, 6.29); ctx.fill();
            ctx.fillStyle = '#ff6fae'; ctx.beginPath(); ctx.ellipse(0, 1, 12, 3.5, 0, 0, 6.29); ctx.fill();
          }
          ctx.restore();
          if (Math.abs(a) < .55) { ctx.fillStyle = 'rgba(255,120,120,.95)'; ctx.font = '900 22px Nunito'; ctx.textAlign = 'center'; ctx.fillText('!', x + sideX(z.side), y - 26); }
        }
      }
    }
    function drawWind() {
      const g = HZ.find(z => z.type === 'gust' && (z.ph === 'warn' || z.ph === 'gust'));
      if (!g) return;
      const strong = g.ph === 'gust';
      ctx.save();
      ctx.globalAlpha = strong ? .85 : .35;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = strong ? 4 : 2.5; ctx.lineCap = 'round';
      for (let i = 0; i < (strong ? 16 : 7); i++) {
        const yy = ((i * 71) % 100) / 100 * H; const sp = strong ? 520 : 220;
        const xx = ((t * sp * g.dir + i * 137) % (W + 160) + W + 160) % (W + 160) - 80;
        const len = 40 + (i % 3) * 26;
        ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + g.dir * len / 2, yy - 8, xx + g.dir * len, yy); ctx.stroke();
      }
      ctx.restore();
    }
    function drawChar() {
      const x = cx() + sideX(0) + (sideX(1) - sideX(0)) * P.sx;
      let y = sy(P.h);
      const onTop = state !== 'climb' && state !== 'intro';
      if (onTop) y = sy(TOP) - 2;
      const climb = holding && P.slip <= 0 && state === 'climb';
      const bob = climb ? Math.sin(P.climbAnim) * 2 : Math.sin(t * 2) * 1;
      const slipK = P.slip > 0 ? 1 : 0;
      ctx.save(); ctx.translate(x, y + bob); ctx.scale(CS, CS);
      if (slipK) ctx.rotate(Math.sin(t * 30) * .06);
      const lp = climb ? Math.sin(P.climbAnim) : 0;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#2c3566'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(-8, -34); ctx.lineTo(-11, -18 + lp * 5); ctx.lineTo(-12, -4 + lp * 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -34); ctx.lineTo(11, -18 - lp * 5); ctx.lineTo(12, -4 - lp * 6); ctx.stroke();
      ctx.fillStyle = '#ffd23f'; rr(-18, -8 + lp * 6, 13, 8, 4); ctx.fill(); rr(6, -8 - lp * 6, 13, 8, 4); ctx.fill();
      ctx.strokeStyle = '#e8ff6a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-16, -14 + lp * 5); ctx.lineTo(-6, -14 + lp * 5); ctx.moveTo(6, -14 - lp * 5); ctx.lineTo(16, -14 - lp * 5); ctx.stroke();
      const bg = ctx.createRadialGradient(-8, -62, 4, 0, -52, 34); bg.addColorStop(0, '#ffb15a'); bg.addColorStop(.6, '#ff7a1f'); bg.addColorStop(1, '#e4540c');
      ctx.fillStyle = bg; rr(-19, -74, 38, 44, 16); ctx.fill();
      ctx.fillStyle = '#fff36a'; rr(-19, -58, 38, 6, 3); ctx.fill(); rr(-19, -46, 38, 6, 3); ctx.fill();
      ctx.strokeStyle = '#3a2a6a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-12, -72); ctx.lineTo(8, -34); ctx.moveTo(12, -72); ctx.lineTo(-8, -34); ctx.stroke();
      ctx.fillStyle = '#ffd23f'; circle(0, -53, 4); ctx.fill();
      const ap = climb ? Math.sin(P.climbAnim + Math.PI) : 0;
      ctx.strokeStyle = '#ff7a1f'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(-15, -68); ctx.quadraticCurveTo(-24, -84, -14 + (P.side ? 10 : 0), -96 + ap * 6 + (onTop ? 30 : 0)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(15, -68); ctx.quadraticCurveTo(24, -84, 14 + (P.side ? 0 : -10), -96 - ap * 6 + (onTop ? 30 : 0)); ctx.stroke();
      ctx.fillStyle = '#ffe0b8'; if (!onTop) { circle(-14 + (P.side ? 10 : 0), -97 + ap * 6, 5.5); ctx.fill(); circle(14 + (P.side ? 0 : -10), -97 - ap * 6, 5.5); ctx.fill(); }
      ctx.fillStyle = '#4a2c1a'; ctx.beginPath(); ctx.ellipse(-16, -80, 5, 10, .3, 0, 6.29); ctx.fill();
      const hg = ctx.createRadialGradient(-6, -90, 3, 0, -84, 19); hg.addColorStop(0, '#ffe8cc'); hg.addColorStop(1, '#f2b98a');
      ctx.fillStyle = hg; circle(0, -84, 16.5); ctx.fill();
      ctx.fillStyle = '#f2b98a'; circle(-16, -82, 4); ctx.fill(); circle(16, -82, 4); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-5.5, -86, 3.8, 4.4, 0, 0, 6.29); ctx.fill(); ctx.beginPath(); ctx.ellipse(6, -86, 3.8, 4.4, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#2a2340'; circle(-5, -87.4, 2.4); ctx.fill(); circle(6.5, -87.4, 2.4); ctx.fill();
      ctx.fillStyle = '#fff'; circle(-4.3, -88.4, 1); ctx.fill(); circle(7.2, -88.4, 1); ctx.fill();
      ctx.fillStyle = 'rgba(255,110,110,.45)'; circle(-10.5, -80, 3.2); ctx.fill(); circle(11.5, -80, 3.2); ctx.fill();
      ctx.strokeStyle = '#8a3a2a'; ctx.lineWidth = 1.8; ctx.beginPath();
      if (slipK || harness > .6) ctx.arc(1, -78.5, 3.2, 0, 6.29); else ctx.arc(1, -81.5, 5, .15 * Math.PI, .85 * Math.PI);
      ctx.stroke();
      const wg = ctx.createRadialGradient(-6, -104, 3, 0, -97, 22); wg.addColorStop(0, '#ffffff'); wg.addColorStop(.7, '#f1f4ff'); wg.addColorStop(1, '#c3cbe6');
      ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(0, -95, 18.5, Math.PI, 0); ctx.quadraticCurveTo(18.5, -91, 0, -91); ctx.quadraticCurveTo(-18.5, -91, -18.5, -95); ctx.fill();
      ctx.fillStyle = '#ffffff'; rr(-23.5, -94.5, 47, 6, 3); ctx.fill();
      ctx.fillStyle = '#ff8a1f'; rr(-3, -113.5, 6, 16, 3); ctx.fill();
      if (harness > 0) {
        ctx.strokeStyle = `rgba(255,226,122,${Math.min(1, harness)})`; ctx.lineWidth = 3; ctx.setLineDash([6, 5]);
        ctx.beginPath(); ctx.moveTo(0, -53); ctx.lineTo(P.side ? 30 : -30, -120); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🦺', P.side ? 36 : -36, -118);
      }
      ctx.restore();
      if (state === 'show') { const sx0 = x + 22, sy0 = y - 100; const sp = ctx.createRadialGradient(sx0, sy0, 1, sx0, sy0, 22); sp.addColorStop(0, '#fff'); sp.addColorStop(.4, '#ffe66a'); sp.addColorStop(1, 'rgba(255,200,60,0)'); ctx.fillStyle = sp; circle(sx0, sy0, 22); ctx.fill(); }
    }
    function drawFloats() {
      ctx.textAlign = 'center'; ctx.font = '900 20px Nunito, sans-serif';
      for (const f of floats) { const y = sy(f.h) - 215 - f.t * 40; ctx.globalAlpha = 1 - f.t / 1.2; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(10,10,40,.7)'; ctx.strokeText(f.txt, cx(), y); ctx.fillStyle = f.col; ctx.fillText(f.txt, cx(), y); }
      ctx.globalAlpha = 1;
    }
    function drawParts() {
      for (const p of parts) {
        const a = 1 - p.t / p.life; ctx.globalAlpha = Math.max(0, a);
        if (p.fw) { ctx.shadowColor = p.col; ctx.shadowBlur = 10; ctx.globalAlpha *= .6 + .4 * Math.sin(p.t * 30); }
        ctx.fillStyle = p.col; circle(p.x, p.y, p.r * (p.fw ? .6 + .4 * a : 1)); ctx.fill();
        if (p.fw) { ctx.strokeStyle = p.col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .05, p.y - p.vy * .05); ctx.stroke(); }
      }
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
      for (const r of rocketsFly) { ctx.fillStyle = '#fff3b0'; circle(r.x, r.y, 3); ctx.fill(); ctx.strokeStyle = 'rgba(255,220,140,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - r.vx * .06, r.y - r.vy * .06); ctx.stroke(); }
      for (let i = fw.length - 1; i >= 0; i--) { const f = fw[i]; f.t += 1 / 60; if (f.t > .5) { fw.splice(i, 1); continue; } ctx.globalAlpha = (1 - f.t / .5) * .6; const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, 40 + f.t * 200); g.addColorStop(0, '#fff'); g.addColorStop(.3, f.col); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; circle(f.x, f.y, 40 + f.t * 200); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    function drawSnow() {
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      for (const s of snow) { circle(s.x * W, s.y * H, s.r); ctx.fill(); }
    }
    function drawMeter() {
      const x = W - 16, y0 = H * .24, y1 = H * .72;
      ctx.fillStyle = 'rgba(15,15,60,.55)'; rr(x - 6, y0, 12, y1 - y0, 6); ctx.fill();
      const k = clamp(P.h / TOP, 0, 1);
      const g = ctx.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, '#ff8a3d'); g.addColorStop(1, '#ffe27a');
      ctx.fillStyle = g; rr(x - 4, y1 - (y1 - y0) * k, 8, (y1 - y0) * k, 4); ctx.fill();
      ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🎆', x, y0 - 6);
      ctx.fillStyle = '#fff'; circle(x, y1 - (y1 - y0) * k, 6); ctx.fill();
    }
    function drawShowText() {
      if (state === 'show' && showT > .8) {
        const k = Math.min(1, (showT - .8) / .6), pulse = 1 + Math.sin(showT * 4) * .03;
        ctx.save(); ctx.translate(W / 2, H * .36); ctx.scale(k * pulse, k * pulse);
        ctx.textAlign = 'center'; ctx.font = `900 ${Math.min(54, W * .13)}px Nunito, sans-serif`;
        ctx.lineWidth = 10; ctx.strokeStyle = '#5a1260'; ctx.lineJoin = 'round'; ctx.strokeText('Godt nytt år!', 0, 0);
        const g = ctx.createLinearGradient(0, -40, 0, 10); g.addColorStop(0, '#fff7b0'); g.addColorStop(1, '#ffb02e'); ctx.fillStyle = g; ctx.fillText('Godt nytt år!', 0, 0);
        ctx.font = `900 ${Math.min(26, W * .065)}px Nunito, sans-serif`; ctx.lineWidth = 7; ctx.strokeText('2027 ✨ fra toppen av flaren', 0, 40); ctx.fillStyle = '#fff'; ctx.fillText('2027 ✨ fra toppen av flaren', 0, 40);
        ctx.restore();
      }
    }
    function draw() {
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.save();
      if (shakeT > 0) ctx.translate((Math.random() - .5) * 10 * shakeT / .35, (Math.random() - .5) * 8 * shakeT / .35);
      drawSky(); drawLand(); drawTower(); drawHazards(); drawChar(); drawWind(); drawSnow(); drawParts(); drawFloats();
      if (state === 'climb') drawMeter();
      drawShowText();
      ctx.restore();
    }

    function loop(now) {
      if (G.ended) return;
      const dt = Math.min(.05, (now - G.last) / 1000 || 0); G.last = now;
      if (!G.paused) { G.t += dt; update(dt); G.tickHint(dt); }
      draw();
      G.raf = requestAnimationFrame(loop);
    }

    window.__flare = { G, dbg: () => ({ state, h: +P.h.toFixed(2), side: P.side, holding, score: Math.floor(score), rockets, slips, paused: G.paused, ended: G.ended, gust: (HZ.find(z => z.type === 'gust' && (z.ph === 'warn' || z.ph === 'gust')) || {}).ph || null,
      ice: HZ.filter(z => z.type === 'ice').map(z => ({ h: z.h, side: z.side, len: z.len })), swing: HZ.filter(z => z.type === 'swing').map(z => ({ h: z.h, side: z.side, a: +Math.sin(t * z.sp + z.ph).toFixed(2) })), items: HZ.filter(z => z.type === 'item').map(z => ({ h: z.h, side: z.side, got: z.got })) }) };

    const best = +localStorage.getItem('oya-best-flare') || 0;
    G.intro({ title: '🎆 Nyttårsfakkelen', text: 'Det er nyttårsaften, og installasjonslederen har lovet å tenne fyrverkeriet på toppen av flaren. 120 meter opp, med sele, hjelm og godt humør!',
      how: [['🧗', 'Hold inne KLATRE (eller hold fingeren på skjermen) for å klatre opp.'], ['◀▶', 'Bytt side med pilene, eller trykk kort på venstre/høyre halvdel.'], ['💨', 'Vindkast: slipp knappen og hold deg fast til det er over.'], ['🧊🪣', 'Is og svingende ting: bytt til den andre siden.'], ['🚀', 'Plukk raketter og stjerneskudd på veien.'], ['🦺', 'Skjer det noe, tar selen deg. Du sklir bare litt ned.']],
      best: best || '', go: 'Klatre! ▶' }).then(ok => {
      if (!ok) { cleanup(); return; }
      state = 'climb'; G.hint('Hold inne KLATRE for å klatre opp! 🧗', 4);
      G.last = performance.now(); G.raf = requestAnimationFrame(loop);
    });
    G.last = performance.now();
    const idle = () => { if (state === 'intro' && !G.ended) { t += .016; cam = 0; draw(); requestAnimationFrame(idle); } };
    requestAnimationFrame(idle);
    const origFinish = G.finish;
    G.finish = (won, quit, extra) => { if (quit) cleanup(); return origFinish(won, quit, extra); };
  });
}
})();
