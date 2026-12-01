/* Hjelm i vinden – sveip mot hvert vindkast. window.OyaHjelm.run() */
(() => {
window.OyaHjelm = { run };
function run(opts = {}) {
  return new Promise(resolve => {
    const M = window.OyaMini, IMG = M.IMG;
    const G = M.shell({
      id: 'oyaHjelm', resolve, bestKey: 'oya-best-hjelm',
      hint: 'Sveip mot vinden!', wave: 'Kast 0',
      leave: 'Vil du forlate Hjelm i vinden? Fremgangen i denne runden går tapt.',
      css: `
#oyaHjelm .p{position:absolute;left:50%;bottom:6%;width:42%;max-width:220px;transform:translateX(-50%);pointer-events:none;z-index:5;filter:drop-shadow(0 10px 16px rgba(0,0,0,.5))}
#oyaHjelm .p img{width:100%;display:block}
#oyaHjelm .helm{position:absolute;width:16%;max-width:86px;left:50%;top:38%;transform:translate(-50%,-50%) rotate(-8deg);pointer-events:none;z-index:6;filter:drop-shadow(0 6px 8px rgba(0,0,0,.45));transition:filter .1s}
#oyaHjelm .helm img{width:100%;display:block}
#oyaHjelm .sock{position:absolute;right:8%;top:16%;width:18%;max-width:90px;height:70px;z-index:4;pointer-events:none}
#oyaHjelm canvas.wind{position:absolute;inset:0;z-index:3;pointer-events:none}
#oyaHjelm .gust{position:absolute;top:28%;left:50%;transform:translateX(-50%);z-index:8;font-weight:900;font-size:28px;color:#fff;text-shadow:0 2px 10px #053;letter-spacing:2px;pointer-events:none;opacity:0}
#oyaHjelm .gust.on{opacity:1;animation:hjpulse .5s ease-in-out infinite}
@keyframes hjpulse{50%{transform:translateX(-50%) scale(1.08)}}
#oyaHjelm .arrow{position:absolute;top:22%;z-index:8;font-size:64px;opacity:0;pointer-events:none;filter:drop-shadow(0 4px 8px #000);transition:opacity .15s}
#oyaHjelm .arrow.on{opacity:1}
@media (orientation:landscape) and (max-height:520px){
  #oyaHjelm .p{width:22%;max-width:140px;bottom:4%}
  #oyaHjelm .arrow{font-size:44px}
}`
    });
    const { q, R, view, S, clamp } = G;
    view.insertAdjacentHTML('afterbegin', `
      <div class="kbg" id="hjBg" style="background-image:url(${IMG('bg_kai')})"></div>
      <div class="kvig"></div>
      <canvas class="wind" id="hjC"></canvas>
      <div class="sock" id="hjSock"></div>
      <div class="arrow" id="hjAL" style="left:8%">⬅️</div>
      <div class="arrow" id="hjAR" style="right:8%">➡️</div>
      <div class="gust" id="hjG">SVEIP!</div>
      <div class="p"><img src="${IMG('p_hjelm')}" alt=""></div>
      <div class="helm" id="hjHelm"><img src="${IMG('helm')}" alt=""></div>`);
    // windsock css
    q('#hjSock').innerHTML = `<svg viewBox="0 0 80 70" width="100%" height="100%">
      <rect x="8" y="4" width="4" height="62" fill="#c9d4de"/>
      <polygon id="sockPoly" points="12,10 68,16 68,28 12,24" fill="#e85d2a"/>
    </svg>`;

    let held = 0, needed = 10, wave = 1, dir = 0, phase = 'idle', timer = 0, windowT = 0, nextAt = 1.4, lift = 0, liftDir = 0;
    let px = 0, particles = [], swipeLock = 0, tutorial = true, big = false, happy = 0;
    const cnv = q('#hjC'), ctx = cnv.getContext('2d');
    function size() { const r = view.getBoundingClientRect(); cnv.width = r.width; cnv.height = r.height; }
    size(); window.addEventListener('resize', size);

    function spawnGust(forceDir, slow) {
      dir = forceDir != null ? forceDir : (Math.random() < .5 ? -1 : 1);
      phase = 'tele';
      timer = slow ? 1.6 : Math.max(.55, 1.15 - wave * .08);
      windowT = slow ? 1.1 : Math.max(.42, .85 - wave * .05);
      big = !tutorial && wave >= 3 && Math.random() < .28;
      if (big) { timer += .2; windowT += .1; }
      S.whoosh();
      q('#hjG').textContent = big ? 'KULING!' : 'SVEIP!';
    }
    function sock(d, amp) {
      const mid = 22, flap = 56 * (d >= 0 ? 1 : -1) * Math.max(.2, amp);
      // dir +1 = wind from left (blows right), sock points right
      const x = d >= 0 ? 68 : -44;
      q('#sockPoly').setAttribute('points', d >= 0
        ? `12,10 ${12 + 56 * amp},16 ${12 + 56 * amp},28 12,24`
        : `12,10 ${12 - 56 * amp},16 ${12 - 56 * amp},28 12,24`);
      q('#sockPoly').setAttribute('fill', amp > .8 ? '#ff3b2a' : '#e85d2a');
    }

    // swipe
    let sx = 0, sy = 0, st = 0, down = false;
    function ptr(e, typ) {
      if (G.paused || G.ended) return;
      const t = e.changedTouches ? e.changedTouches[0] : e;
      if (typ === 'd') { down = true; sx = t.clientX; sy = t.clientY; st = G.t; }
      if (typ === 'u' && down) {
        down = false;
        const dx = t.clientX - sx, dy = t.clientY - sy, dt = G.t - st;
        if (Math.hypot(dx, dy) < 36 || dt > .7) return;
        const sdir = dx > 0 ? 1 : -1;
        trySwipe(sdir, t.clientX, t.clientY);
      }
    }
    view.addEventListener('pointerdown', e => { e.preventDefault(); ptr(e, 'd'); }, { passive: false });
    view.addEventListener('pointerup', e => ptr(e, 'u'));
    view.addEventListener('pointercancel', e => { down = false; });
    view.addEventListener('touchstart', e => { if (G.paused) return; e.preventDefault(); ptr(e, 'd'); }, { passive: false });
    view.addEventListener('touchend', e => ptr(e, 'u'));

    function trySwipe(sdir, x, y) {
      if (phase !== 'go' || swipeLock > 0) {
        if (phase === 'tele') { G.float('Vent…', '#ffc94a', x, y); }
        return;
      }
      // swipe against the gust: wind dir +1 blows right, swipe left (-1) into the wind
      const need = -dir;
      if (sdir === need) {
        const early = timer / windowT; // 1 just opened, 0 about to close
        const perfect = early > .35 && early < .85;
        const pts = Math.round((perfect ? 80 : 50) * (big ? 1.5 : 1) * G.mult());
        G.score += pts; G.combo++; G.pc();
        S.ok(); G.float(perfect ? 'PERFEKT +' + pts : '+' + pts, perfect ? '#ffc94a' : '#8fe38f', x, y);
        held++; happy = .4;
        phase = 'idle'; nextAt = G.t + (tutorial ? 1.2 : .55 + Math.random() * .4);
        if (tutorial) { tutorial = false; G.hint('Bra! Hold takten – sveip mot hvert kast.', 3); }
        q('#hjG').classList.remove('on'); q('#hjAL').classList.remove('on'); q('#hjAR').classList.remove('on');
        if (held >= needed) G.finish(true, false, { winTitle: 'Hjelmen sitter!', winLead: 'Vinden ga seg. Hjelmen er der den skal.' });
      } else {
        miss('Feil vei!', x, y);
      }
    }
    function miss(why, x, y) {
      if (phase === 'idle') return;
      phase = 'miss'; swipeLock = .4; G.lives--; G.combo = 0; S.hit(); G.shake();
      lift = 1; liftDir = dir;
      if (x) G.float(why, '#ff8a8a', x, y); else G.float(why, '#ff8a8a', R.getBoundingClientRect().left + R.clientWidth / 2, R.getBoundingClientRect().top + 180);
      q('#hjG').classList.remove('on'); q('#hjAL').classList.remove('on'); q('#hjAR').classList.remove('on');
      nextAt = G.t + 1.1;
      if (G.lives <= 0) G.finish(false, false, { failTitle: 'Hjelmen røk!', failLead: 'Et kast tok den. Prøv igjen når du er klar.' });
    }

    function tick(now) {
      if (G.ended) return;
      const dt = Math.min(.05, (now - G.last) / 1000); G.last = now; G.t += G.paused ? 0 : dt;
      if (!G.paused) {
        G.tickHint(dt);
        swipeLock = Math.max(0, swipeLock - dt);
        happy = Math.max(0, happy - dt);
        if (lift > 0) { lift = Math.max(0, lift - dt * 1.6); }
        wave = 1 + Math.floor(held / 3);
        if (phase === 'idle' && G.t >= nextAt && G.lives > 0) {
          spawnGust(tutorial ? -1 : null, tutorial);
        }
        if (phase === 'tele') {
          timer -= dt;
          const amp = 1 - timer / (tutorial ? 1.6 : 1.2);
          sock(dir, Math.min(1, .3 + amp));
          if (timer <= 0) { phase = 'go'; timer = windowT; q('#hjG').classList.add('on'); (dir < 0 ? q('#hjAL') : q('#hjAR')).classList.add('on'); if (tutorial) G.hint('Sveip mot vinden! ⬅️', 2.2); }
        } else if (phase === 'go') {
          timer -= dt;
          sock(dir, 1);
          if (timer <= 0) miss('For seint!');
        } else sock(dir || 1, .25 + Math.sin(G.t * 3) * .08);

        // particles
        const w = cnv.width, h = cnv.height;
        if (phase === 'tele' || phase === 'go') {
          for (let i = 0; i < (big ? 6 : 3); i++) particles.push({ x: dir > 0 ? -10 : w + 10, y: Math.random() * h * .7, vx: dir * (220 + Math.random() * 280), vy: 20 + Math.random() * 40, life: 1.2 });
        }
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(230,245,255,.55)'; ctx.lineWidth = 2;
        particles = particles.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; if (p.life <= 0) return false; ctx.globalAlpha = Math.min(1, p.life); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .05, p.y); ctx.stroke(); return true; });
        ctx.globalAlpha = 1;

        const helm = q('#hjHelm');
        const lean = (phase === 'go' || phase === 'tele' ? dir : 0) * (phase === 'go' ? 14 : 6);
        const ly = lift > 0 ? -lift * 90 : 0;
        const lx = lift > 0 ? liftDir * lift * 80 : 0;
        helm.style.top = (38 + ly * 0.05) + '%';
        helm.style.left = `calc(50% + ${lx + lean}px)`;
        helm.style.opacity = lift > 0.04 ? '1' : '0';
        helm.style.transform = `translate(-50%,-50%) rotate(${-8 + lean + (lift > 0 ? liftDir * lift * 40 : 0)}deg)`;
        q('#hjBg').style.transform = `translateX(${-dir * (phase === 'go' ? 6 : 2)}px)`;
        G.hud('Kast ' + held + '/' + needed);
      }
      G.raf = requestAnimationFrame(tick);
    }
    G.intro({
      title: 'Hjelm i vinden',
      text: 'Vindkastene på kaia prøver å rive av deg hjelmen. Sveip <b>mot</b> hvert kast i takt – inn i vinden.',
      how: [['⬅️➡️', 'Sveip mot kastet når pilen lyser'], ['🌬️', 'Vindpølsen og snøen viser retningen'], ['⭐', 'Riktig takt gir combo og flere poeng']],
      best: +localStorage.getItem('oya-best-hjelm') || 0, go: 'Ut på kaia ▶'
    }).then(ok => { if (ok) { G.hint('Første kastet kommer fra venstre. Sveip mot vinden! ⬅️', 4.2); G.last = performance.now(); G.raf = requestAnimationFrame(tick); } });

    window.__hjelm = {
      _debug: () => ({ held, needed, phase, dir, lives: G.lives, score: G.score, t: G.t }),
      _swipe: d => trySwipe(d, R.getBoundingClientRect().left + 200, R.getBoundingClientRect().top + 300),
      _force: what => {
        if (what === 'win') { held = needed; G.score += 400; G.finish(true, false, { winTitle: 'Hjelmen sitter!' }); }
        if (what === 'gust') { nextAt = G.t; phase = 'idle'; }
        if (what === 'go') { if (phase !== 'go') { phase = 'go'; timer = 2; dir = dir || -1; q('#hjG').classList.add('on'); (dir < 0 ? q('#hjAL') : q('#hjAR')).classList.add('on'); } }
      }
    };
  });
}
})();
