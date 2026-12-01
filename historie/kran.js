/* Kran i kuling – hold for å fire, vip/dra for å motvirke svai. window.OyaKran.run() */
(() => {
window.OyaKran = { run };
function run(opts = {}) {
  return new Promise(resolve => {
    const M = window.OyaMini, IMG = M.IMG, clamp = M.clamp;
    const G = M.shell({
      id: 'oyaKran', resolve, bestKey: 'oya-best-kran',
      hint: 'Hold nede for å fire. Dra eller vipp for å holde lasta midt over puta.',
      wave: 'Høyde —', leave: 'Vil du forlate Kran i kuling? Fremgangen i denne runden går tapt.',
      onExit: () => { window.removeEventListener('deviceorientation', onOri); window.removeEventListener('resize', size); },
      css: `
#oyaKran .cable{position:absolute;left:50%;top:0;width:3px;background:linear-gradient(#c9d4de,#8a97a6);transform-origin:50% 0;z-index:5;pointer-events:none;box-shadow:0 0 4px #000}
#oyaKran .mod{position:absolute;left:50%;width:34%;max-width:180px;transform:translate(-50%,0);z-index:6;pointer-events:none;filter:drop-shadow(0 12px 16px rgba(0,0,0,.5))}
#oyaKran .mod img{width:100%;display:block}
#oyaKran .pad{position:absolute;left:50%;bottom:11%;width:42%;max-width:240px;height:28px;transform:translateX(-50%);border-radius:8px;background:repeating-linear-gradient(90deg,#f0c000 0 14px,#1a1a1a 14px 28px);box-shadow:0 0 0 3px #f0c000,0 8px 16px rgba(0,0,0,.4);z-index:4}
#oyaKran .pad.ok{box-shadow:0 0 0 3px #3ecf6a,0 0 22px rgba(62,207,106,.6)}
#oyaKran .pad.bad{box-shadow:0 0 0 3px #e23,0 0 18px rgba(226,34,51,.5)}
#oyaKran .khint{bottom:calc(env(safe-area-inset-bottom) + 78px)}
#oyaKran .pad{bottom:20%}
#oyaKran .hold{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 10px);transform:translateX(-50%);z-index:12;min-width:200px;padding:14px 22px;border-radius:18px;background:#ff8a3d;color:#0b1f33;font-weight:900;font-size:16px;border:0;box-shadow:0 6px 16px rgba(0,0,0,.4)}
#oyaKran .hold.down{background:#ffc94a;transform:translateX(-50%) scale(.98)}
#oyaKran .tbtn{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 8px);z-index:12;width:56px;height:56px;border-radius:16px;background:rgba(10,24,40,.88);border:1px solid rgba(255,255,255,.22);color:#fff;font-size:26px;font-weight:900}
#oyaKran .tL{left:calc(env(safe-area-inset-left) + 8px)}
#oyaKran .tR{right:calc(env(safe-area-inset-right) + 8px)}
#oyaKran .gyro{position:absolute;top:calc(env(safe-area-inset-top) + 102px);left:50%;transform:translateX(-50%);z-index:11;font-size:11.5px;font-weight:800;color:#c9d4de;background:rgba(10,24,40,.7);padding:3px 8px;border-radius:8px;pointer-events:none;max-width:70%;text-align:center}
@media (orientation:landscape) and (max-height:520px){
  #oyaKran .mod{width:18%;max-width:120px}
  #oyaKran .hold{padding:8px 16px;font-size:14px;min-width:160px}
  #oyaKran .pad{height:18px;bottom:28%}
  #oyaKran .khint{bottom:calc(env(safe-area-inset-bottom) + 58px)}
}`
    });
    const { q, R, view, S } = G;
    view.insertAdjacentHTML('afterbegin', `
      <div class="kbg" id="krBg" style="background-image:url(${IMG('bg_kran')})"></div>
      <div class="kvig"></div>
      <div class="pad" id="krPad"></div>
      <div class="cable" id="krCab"></div>
      <div class="mod" id="krMod"><img src="${IMG('modul')}" alt=""></div>`);
    R.insertAdjacentHTML('beforeend', `
      <div class="gyro" id="krGyro">Dra til siden om telefonen ikke vipper</div>
      <button class="tbtn tL" id="krL" type="button" aria-label="Venstre">◀</button>
      <button class="tbtn tR" id="krR" type="button" aria-label="Høyre">▶</button>
      <button class="hold" id="krHold" type="button">Hold for å fire ▼</button>`);

    let h = 1, x = 0, vx = 0, wind = 0, gustT = 2.6, holding = false, landed = 0;
    let gyro = 0, hasGyro = false, cal = null, dragX = 0, dragging = false, btnL = 0, btnR = 0, tutorial = true, bumps = 0, w0;
    function size() { w0 = view.getBoundingClientRect().width; }
    size(); window.addEventListener('resize', size);

    function onOri(e) {
      if (e.gamma == null && e.beta == null) return;
      const land = window.innerWidth > window.innerHeight;
      let raw = land ? (e.beta || 0) : (e.gamma || 0);
      // landscape left/right can also be gamma depending on rotation
      if (land && Math.abs(e.gamma || 0) > Math.abs(e.beta || 0)) raw = e.gamma;
      if (cal == null) cal = raw;
      gyro = clamp((raw - cal) / 22, -1, 1);
      if (!hasGyro) { hasGyro = true; q('#krGyro').textContent = 'Vipper ✓  ·  du kan fortsatt dra'; }
    }
    window.addEventListener('deviceorientation', onOri, true);
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      // iOS – permission may be denied; fallback remains
      try { DeviceOrientationEvent.requestPermission().then(s => { if (s === 'granted') window.addEventListener('deviceorientation', onOri, true); }).catch(() => {}); } catch (e) {}
    }

    q('#krHold').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); holding = true; q('#krHold').classList.add('down'); });
    const upH = () => { holding = false; q('#krHold').classList.remove('down'); };
    window.addEventListener('pointerup', upH);
    window.addEventListener('pointercancel', upH);
    function holdBtn(el, set) {
      const d = e => { e.preventDefault(); e.stopPropagation(); set(1); };
      const u = e => { set(0); };
      el.addEventListener('pointerdown', d); el.addEventListener('pointerup', u); el.addEventListener('pointerleave', u); el.addEventListener('pointercancel', u);
    }
    holdBtn(q('#krL'), v => btnL = v); holdBtn(q('#krR'), v => btnR = v);

    let lastPX = 0;
    view.addEventListener('pointerdown', e => {
      if (G.paused || G.ended) return;
      if (e.target.closest('.hold, .tbtn, .kpause')) return;
      dragging = true; lastPX = e.clientX;
    });
    view.addEventListener('pointermove', e => {
      if (!dragging || G.paused) return;
      const w = w0 || view.getBoundingClientRect().width;
      dragX = clamp(dragX + (e.clientX - lastPX) / (w * .32), -1, 1);
      lastPX = e.clientX;
    });
    view.addEventListener('pointerup', () => { dragging = false; });
    view.addEventListener('pointercancel', () => { dragging = false; });

    function layout() {
      const rr = view.getBoundingClientRect();
      const px = x * rr.width * .38;
      const top = 4 + (1 - h) * (rr.height * .52);
      const cabH = top + 8;
      const cab = q('#krCab'), mod = q('#krMod');
      cab.style.height = cabH + 'px';
      cab.style.transform = `translateX(${px}px)`;
      mod.style.top = top + 'px';
      mod.style.transform = `translate(calc(-50% + ${px}px), 0) rotate(${x * 10}deg)`;
      const pad = q('#krPad');
      const ok = Math.abs(x) < .22;
      pad.classList.toggle('ok', h < .22 && ok);
      pad.classList.toggle('bad', h < .22 && !ok);
    }

    function tick(now) {
      if (G.ended) return;
      const dt = Math.min(.05, (now - G.last) / 1000); G.last = now; G.t += G.paused ? 0 : dt;
      if (!G.paused) {
        G.tickHint(dt);
        if (tutorial && G.t > 3.5) { tutorial = false; G.hint('Vinden tar mer nå. Hold lasta over de gule stripene.', 3); }
        gustT -= dt;
        if (gustT <= 0) {
          wind = (Math.random() < .5 ? -1 : 1) * (tutorial ? .18 : (.35 + Math.random() * .45));
          gustT = tutorial ? 3.2 : 1.6 + Math.random() * 1.6;
          S.whoosh(); G.hint(wind > 0 ? 'Kast fra venstre!' : 'Kast fra høyre!', 1.4);
        }
        wind *= Math.pow(.55, dt); // decay
        const steer = clamp((hasGyro ? gyro : 0) + dragX + (btnR - btnL), -1, 1);
        // counter sway: player steer fights x
        vx += (wind * 1.4 - x * .55 - steer * 1.7) * dt;
        vx *= Math.pow(.18, dt); // damping? too strong. milder:
        vx *= Math.pow(.46, dt);
        x = clamp(x + vx * dt * 2.2, -1.05, 1.05);
        if (!dragging && btnL === 0 && btnR === 0) dragX *= Math.pow(.25, dt);

        const rate = holding ? (tutorial ? .18 : .22) : -0.04; // rise slowly if not holding
        if (h > 0.02 || holding) h = clamp(h - rate * dt, 0, 1);

        if (h < .16 && Math.abs(x) > .38) {
          // bump
          G.lives--; G.combo = 0; S.hit(); G.shake(); bumps++;
          h = Math.min(1, h + .28); vx = -x * .8; x *= .6;
          G.float('Svai!', '#ff8a8a', R.getBoundingClientRect().left + R.clientWidth / 2, R.getBoundingClientRect().top + 200);
          if (G.lives <= 0) return G.finish(false, false, { failTitle: 'Lasta svingte ut!', failLead: 'Putene fikk ikke pakken. Prøv igjen når det er roligere.' });
        }
        if (h <= 0.02 && Math.abs(x) <= .22) {
          landed += dt;
          if (landed > .35) {
            const pts = Math.round((400 + G.lives * 80) * (bumps === 0 ? 1.2 : 1));
            G.score += pts; S.ding();
            return G.finish(true, false, { winTitle: 'Modul på plass!', winLead: 'Lasta står der den skal. Installasjonsleder nikker.', statsHtml: `<div>${Math.floor(G.score)}<small>poeng</small></div><div>${G.lives}<small>liv</small></div><div>${bumps}<small>støt</small></div>` });
          }
        } else landed = 0;

        if (holding && Math.abs(x) < .16) { G.score += 12 * dt * G.mult(); if (Math.abs(x) < .08) { G.combo = Math.min(12, G.combo + dt * 2); } }
        else if (Math.abs(x) > .4) G.combo = Math.max(0, G.combo - dt * 3);

        q('#krBg').style.transform = `translateX(${-x * 8}px)`;
        G.hud('Høyde ' + Math.round(h * 18) + ' m');
        layout();
      }
      G.raf = requestAnimationFrame(tick);
    }

    G.intro({
      title: 'Kran i kuling',
      text: 'Du skal sette en modul på plass mens vinden svinger lasta. Hold inne for å fire, og vipp telefonen – eller dra / bruk knappene – for å holde den over puta.',
      how: [['👇', 'Hold «Fire» for å senke lasta'], ['↕️', 'Vipp, dra eller bruk ◀ ▶ mot svaien'], ['🟨', 'Sett den ned når den er midt over de gule stripene']],
      best: +localStorage.getItem('oya-best-kran') || 0, go: 'Ta løftet ▶'
    }).then(ok => { if (ok) { G.hint('Hold nede for å fire. Dra eller vipp for å holde lasta midt over puta.', 4.4); G.last = performance.now(); layout(); G.raf = requestAnimationFrame(tick); } });

    window.__kran = {
      _debug: () => ({ h, x, vx, wind, holding, hasGyro, lives: G.lives, score: G.score }),
      _hold: v => { holding = !!v; q('#krHold').classList.toggle('down', holding); },
      _steer: v => { dragX = clamp(v, -1, 1); },
      _force: what => {
        if (what === 'win') { h = 0; x = 0; G.score += 500; G.finish(true, false, { winTitle: 'Modul på plass!' }); }
        if (what === 'center') { x = 0; vx = 0; wind = 0; }
        if (what === 'low') { h = 0.08; x = 0; vx = 0; }
      }
    };
  });
}
})();
