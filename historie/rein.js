/* Reinsdyr på veien – lokk reinen bort med Kvikk Lunsj og smett forbi. window.OyaRein.run() */
(() => {
window.OyaRein = { run };
function run(opts = {}) {
  return new Promise(resolve => {
    const M = window.OyaMini, IMG = M.IMG, clamp = M.clamp;
    const G = M.shell({
      id: 'oyaRein', resolve, bestKey: 'oya-best-rein',
      hint: 'Dra en Kvikk Lunsj ut i snøen ved siden av veien.',
      wave: 'Veien', leave: 'Vil du forlate Reinsdyr på veien? Fremgangen i denne runden går tapt.',
      css: `
#oyaRein .road{position:absolute;left:50%;top:0;bottom:0;width:42%;max-width:280px;transform:translateX(-50%);background:linear-gradient(90deg,rgba(40,40,44,.0),rgba(60,62,68,.55) 8%,rgba(70,72,80,.5) 50%,rgba(60,62,68,.55) 92%,rgba(40,40,44,0));z-index:2;pointer-events:none}
#oyaRein .road::before,#oyaRein .road::after{content:"";position:absolute;top:0;bottom:0;width:3px;background:repeating-linear-gradient(180deg,#f0c000 0 16px,transparent 16px 28px);opacity:.7}
#oyaRein .road::before{left:10%}#oyaRein .road::after{right:10%}
#oyaRein .rein{position:absolute;left:50%;top:30%;width:38%;max-width:200px;transform:translateX(-50%);z-index:6;pointer-events:none;filter:drop-shadow(0 10px 14px rgba(0,0,0,.45));transition:filter .2s}
#oyaRein .rein img{width:100%;display:block}
#oyaRein .p{position:absolute;left:50%;bottom:6%;width:26%;max-width:140px;transform:translateX(-50%);z-index:7;pointer-events:none;filter:drop-shadow(0 8px 12px rgba(0,0,0,.5))}
#oyaRein .p img{width:100%;display:block}
#oyaRein .bar{position:absolute;z-index:8;width:16%;max-width:80px;pointer-events:none;filter:drop-shadow(0 4px 6px rgba(0,0,0,.4))}
#oyaRein .bar img{width:100%;display:block}
#oyaRein .hand{position:absolute;z-index:9;width:16%;max-width:80px;pointer-events:none;display:none}
#oyaRein .hand img{width:100%;display:block}
#oyaRein .pocket{position:absolute;left:8px;bottom:calc(env(safe-area-inset-bottom) + 8px);z-index:10;display:flex;gap:6px}
#oyaRein .pocket button{width:64px;height:52px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(10,24,40,.88);padding:4px}
#oyaRein .pocket button img{width:100%;height:100%;object-fit:contain}
#oyaRein .pocket button.gone{opacity:.3;pointer-events:none}
#oyaRein .sneak{position:absolute;right:8px;bottom:calc(env(safe-area-inset-bottom) + 8px);z-index:10;padding:12px 16px;border-radius:16px;background:#ff8a3d;color:#0b1f33;font-weight:900;border:0;display:none}
#oyaRein .sneak.on{display:block}
#oyaRein .khint{bottom:calc(env(safe-area-inset-bottom) + 72px)}
@media (orientation:landscape) and (max-height:520px){
  #oyaRein .rein{width:20%;max-width:130px;top:22%}
  #oyaRein .p{width:14%;max-width:90px}
}`
    });
    const { q, R, view, S } = G;
    view.insertAdjacentHTML('afterbegin', `
      <div class="kbg" id="rnBg" style="background-image:url(${IMG('bg_gate')})"></div>
      <div class="kvig"></div>
      <div class="road"></div>
      <div class="rein" id="rnR"><img src="${IMG('rein_body')}" alt=""></div>
      <div class="p" id="rnP"><img src="${IMG('p_walk')}" alt=""></div>
      <div class="hand" id="rnHand"><img src="${IMG('kvikk')}" alt=""></div>`);
    R.insertAdjacentHTML('beforeend', `
      <div class="pocket" id="rnPock">
        <button type="button" data-i="0"><img src="${IMG('kvikk')}" alt="Kvikk Lunsj"></button>
        <button type="button" data-i="1"><img src="${IMG('kvikk')}" alt="Kvikk Lunsj"></button>
        <button type="button" data-i="2"><img src="${IMG('kvikk')}" alt="Kvikk Lunsj"></button>
      </div>
      <button class="sneak" id="rnGo" type="button">Smett forbi ▶</button>`);

    // coords in view: x -1..1 (0 road), y 0 top 1 bottom
    let rx = 0, ry = .32, look = 0, mood = 'block', bars = 3;
    let px = 0, py = .86, sneaking = false, sneakT = 0;
    let barsOn = [], dragging = null, dragI = -1, eaten = 0, tutorial = true, passed = false, scare = 0;

    function placeRein() {
      const rr = view.getBoundingClientRect();
      const el = q('#rnR');
      el.style.left = (50 + rx * 38) + '%';
      el.style.top = (ry * 100) + '%';
      el.style.transform = `translateX(-50%) scaleX(${look >= 0 ? 1 : -1})`;
    }
    function placeP() {
      q('#rnP').style.left = (50 + px * 38) + '%';
      q('#rnP').style.bottom = ((1 - py) * 70 + 4) + '%';
    }

    q('#rnPock').addEventListener('pointerdown', e => {
      const b = e.target.closest('button'); if (!b || G.paused || G.ended) return;
      e.preventDefault(); e.stopPropagation();
      dragI = +b.dataset.i; dragging = { x: e.clientX, y: e.clientY };
      const h = q('#rnHand'); h.style.display = 'block'; moveHand(e.clientX, e.clientY);
      S.click();
    });
    function moveHand(x, y) {
      const rr = view.getBoundingClientRect();
      q('#rnHand').style.left = (x - rr.left - 30) + 'px';
      q('#rnHand').style.top = (y - rr.top - 20) + 'px';
    }
    view.addEventListener('pointermove', e => { if (dragging) moveHand(e.clientX, e.clientY); });
    function drop(e) {
      if (!dragging) return;
      const rr = view.getBoundingClientRect();
      const nx = clamp(((e.clientX - rr.left) / rr.width - .5) / .38, -1.2, 1.2);
      const ny = clamp((e.clientY - rr.top) / rr.height, .08, .8);
      q('#rnHand').style.display = 'none';
      const onRoad = Math.abs(nx) < .28;
      if (onRoad) {
        G.float('Ikke midt i veien!', '#ffc94a', e.clientX, e.clientY);
        S.bad(); dragging = null; dragI = -1; return;
      }
      // place bar
      const d = document.createElement('div'); d.className = 'bar';
      d.innerHTML = `<img src="${IMG('kvikk')}" alt="">`;
      view.appendChild(d);
      const rec = { el: d, x: nx, y: ny, eaten: false };
      barsOn.push(rec);
      d.style.left = (50 + nx * 38) + '%'; d.style.top = (ny * 100) + '%'; d.style.transform = 'translate(-50%,-50%)';
      const btn = q('#rnPock').querySelector(`[data-i="${dragI}"]`);
      if (btn) btn.classList.add('gone');
      bars--; dragging = null; dragI = -1;
      S.ok(); G.float('Lokkemat!', '#8fe38f', e.clientX, e.clientY);
      if (tutorial) { tutorial = false; G.hint('Reinen tar en sniff. Vent til den går til siden, så smetter du.', 3.4); }
      mood = 'lure';
    }
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', () => { if (dragging) { q('#rnHand').style.display = 'none'; dragging = null; } });

    q('#rnGo').addEventListener('pointerdown', e => {
      e.preventDefault(); if (G.paused || G.ended || sneaking) return;
      if (mood !== 'eat' && Math.abs(rx) < .35) { G.hint('Lokk den lenger ut i snøen først!', 2); S.bad(); return; }
      sneaking = true; sneakT = 0; S.swoosh();
    });

    function tick(now) {
      if (G.ended) return;
      const dt = Math.min(.05, (now - G.last) / 1000); G.last = now; G.t += G.paused ? 0 : dt;
      if (!G.paused) {
        G.tickHint(dt);
        scare = Math.max(0, scare - dt);
        // reindeer AI
        const target = barsOn.find(b => !b.eaten);
        if (mood === 'lure' && target) {
          const dx = target.x - rx, dy = target.y - ry;
          const dist = Math.hypot(dx, dy) || 1;
          rx += (dx / dist) * .28 * dt; ry += (dy / dist) * .22 * dt;
          look = dx;
          if (dist < .12) {
            target.eaten = true; target.el.style.opacity = '0'; setTimeout(() => target.el.remove(), 400);
            eaten++; G.score += 80 * G.mult(); G.combo++; S.ding();
            mood = 'eat';
            G.float('Mums!', '#ffc94a', view.getBoundingClientRect().left + view.clientWidth * (.5 + rx * .38), view.getBoundingClientRect().top + ry * view.clientHeight);
            G.hint('Nå! Smett forbi mens den er opptatt.', 3);
          }
        } else if (mood === 'eat') {
          // stay, chew, maybe wander farther off road
          rx += Math.sign(rx || (Math.random() < .5 ? -1 : 1)) * .06 * dt;
          ry += .02 * dt;
        } else if (mood === 'block') {
          rx += (0 - rx) * 1.2 * dt; ry += (.32 - ry) * 1.2 * dt;
        }
        if (mood !== 'block' && Math.abs(rx) > .32) q('#rnGo').classList.add('on');
        else if (!sneaking) q('#rnGo').classList.remove('on');

        if (sneaking) {
          sneakT += dt;
          py -= .42 * dt;
          // sneak around the reindeer on the opposite side
          const side = rx >= 0 ? -1 : 1;
          px += (side * .55 - px) * 3 * dt;
          if (Math.hypot(px - rx, py - ry) < .16 && mood !== 'eat') {
            // too close and looking
            sneaking = false; py = .86; px = 0; mood = 'block'; scare = 1;
            G.lives--; G.combo = 0; S.hit(); G.shake();
            G.float('Den snudde!', '#ff8a8a', view.getBoundingClientRect().left + view.clientWidth / 2, view.getBoundingClientRect().top + 240);
            G.hint('Den så deg. Lokk den lenger vekk med en ny Kvikk Lunsj.', 3);
            if (G.lives <= 0) return G.finish(false, false, { failTitle: 'Reinen stenger igjen', failLead: 'Den ble skremt og tok veien tilbake. Prøv med roligere lokking.' });
          }
          if (py < .12) {
            passed = true; G.score += 300 + G.lives * 80 + eaten * 40; S.star();
            return G.finish(true, false, { winTitle: 'Veien er din!', winLead: 'Reinen står i snøen med Kvikk Lunsj, og du smetter inn mot anlegget.', statsHtml: `<div>${Math.floor(G.score)}<small>poeng</small></div><div>${eaten}<small>sjokolader</small></div>` });
          }
        }
        if (bars <= 0 && !target && mood !== 'eat' && !passed && !sneaking) {
          G.hint('Ingen flere Kvikk Lunsj. Vent til den er ferdig – eller den tar veien igjen.', 2);
          if (mood !== 'eat' && Math.abs(rx) < .3) {
            // failed lure
          }
        }
        placeRein(); placeP();
        G.hud(eaten ? 'Opptatt' : 'Stenger veien');
      }
      G.raf = requestAnimationFrame(tick);
    }

    G.intro({
      title: 'Reinsdyr på veien',
      text: 'En rein stenger veien inn mot anlegget. Lokk den ut i snøen med en Kvikk Lunsj, og smett forbi mens den er opptatt. Ikke midt i veien – og ikke skrem den.',
      how: [['🍫', 'Dra en Kvikk Lunsj ut i snøen ved siden av veien'], ['🦌', 'Vent til den går bort og begynner å spise'], ['🚶', 'Trykk «Smett forbi» når den er opptatt']],
      best: +localStorage.getItem('oya-best-rein') || 0, go: 'Frem til veien ▶'
    }).then(ok => { if (ok) { G.hint('Dra en Kvikk Lunsj ut i snøen ved siden av veien.', 4.4); placeRein(); placeP(); G.last = performance.now(); G.raf = requestAnimationFrame(tick); } });

    window.__rein = {
      _debug: () => ({ rx, ry, px, py, mood, bars, eaten, sneaking, lives: G.lives }),
      _toss: (x, y) => { // place a bar without UI
        if (bars <= 0) return;
        const d = document.createElement('div'); d.className = 'bar'; d.innerHTML = `<img src="${IMG('kvikk')}" alt="">`;
        view.appendChild(d); const rec = { el: d, x, y, eaten: false }; barsOn.push(rec);
        d.style.left = (50 + x * 38) + '%'; d.style.top = (y * 100) + '%'; d.style.transform = 'translate(-50%,-50%)';
        bars--; mood = 'lure';
        const btn = q('#rnPock').querySelector('button:not(.gone)'); if (btn) btn.classList.add('gone');
      },
      _sneak: () => { sneaking = true; sneakT = 0; },
      _force: what => {
        if (what === 'win') { G.score += 400; G.finish(true, false, { winTitle: 'Veien er din!' }); }
        if (what === 'eat') { rx = .55; ry = .36; mood = 'eat'; q('#rnGo').classList.add('on'); }
      }
    };
  });
}
})();
