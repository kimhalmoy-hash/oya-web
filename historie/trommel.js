/* Kabeltrommelen – rull trommelen ned rørgata uten å treffe sperringer. window.OyaTrommel.run() */
(() => {
window.OyaTrommel = { run };
function run(opts = {}) {
  return new Promise(resolve => {
    const M = window.OyaMini, IMG = M.IMG, clamp = M.clamp;
    const G = M.shell({
      id: 'oyaTrommel', resolve, bestKey: 'oya-best-trommel',
      hint: 'Dra til siden for å styre. Slipp for å bremse.',
      wave: '0 m', leave: 'Vil du forlate Kabeltrommelen? Fremgangen i denne runden går tapt.',
      css: `
#oyaTrommel .lane{position:absolute;inset:0;overflow:hidden}
#oyaTrommel .obs{position:absolute;z-index:5;border-radius:6px;box-shadow:0 4px 10px rgba(0,0,0,.4)}
#oyaTrommel .obs.cone{width:36px;height:52px;background:linear-gradient(#ff8a3d,#e85d2a);clip-path:polygon(50% 0,100% 100%,0 100%);border-radius:0}
#oyaTrommel .obs.bar{height:16px;background:repeating-linear-gradient(90deg,#f0c000,#f0c000 10px,#1a1a1a 10px 20px);border-radius:3px}
#oyaTrommel .obs.crate{background:#8a5a32;border:2px solid #5a3a1c;border-radius:4px}
#oyaTrommel .goal{position:absolute;left:10%;right:10%;height:70px;z-index:4;background:linear-gradient(180deg,rgba(62,207,106,.15),rgba(62,207,106,.45));border:3px dashed #3ecf6a;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:900;color:#c8ffd6;text-shadow:0 2px 6px #000}
#oyaTrommel .drum{position:absolute;left:50%;bottom:10%;width:34%;max-width:180px;transform:translateX(-50%);z-index:7;pointer-events:none;filter:drop-shadow(0 10px 14px rgba(0,0,0,.5));transform-origin:50% 80%}
#oyaTrommel .drum img{width:100%;display:block}
#oyaTrommel .spd{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 8px);transform:translateX(-50%);z-index:10;width:70%;max-width:280px;height:8px;background:rgba(0,0,0,.4);border-radius:6px;overflow:hidden;pointer-events:none}
#oyaTrommel .spd i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3ecf6a,#ffc94a,#e23);border-radius:6px}
#oyaTrommel .khint{bottom:calc(env(safe-area-inset-bottom) + 28px)}
@media (orientation:landscape) and (max-height:520px){
  #oyaTrommel .drum{width:18%;max-width:110px;bottom:8%}
}`
    });
    const { q, R, view, S } = G;
    view.insertAdjacentHTML('afterbegin', `
      <div class="kbg" id="trBg" style="background-image:url(${IMG('bg_pipe')})"></div>
      <div class="kvig"></div>
      <div class="lane" id="trLane"></div>
      <div class="drum" id="trDrum"><img src="${IMG('trommel')}" alt=""></div>`);
    R.insertAdjacentHTML('beforeend', `<div class="spd"><i id="trSpd"></i></div>`);

    const GOAL = 220;
    let y = 0, x = 0, vx = 0, spd = 0, rot = 0, down = false, tx = 0, tutorial = true;
    let hits = [], objs = [], finished = false, nextSpawn = 12;
    const lane = q('#trLane');

    function addObs(kind, ox, oy, w) {
      const d = document.createElement('div');
      d.className = 'obs ' + kind;
      if (kind === 'bar') d.style.width = (w || 80) + 'px';
      if (kind === 'crate') { d.style.width = (w || 54) + 'px'; d.style.height = '44px'; }
      lane.appendChild(d);
      objs.push({ el: d, kind, x: ox, y: oy, w: kind === 'cone' ? 36 : (w || 80), h: kind === 'bar' ? 16 : kind === 'crate' ? 44 : 52, hit: false });
    }
    // learn-by-playing stretch
    addObs('cone', -.35, 28);
    addObs('cone', .4, 48);
    addObs('bar', 0, 72, 90);
    addObs('crate', -.45, 100, 60);
    addObs('cone', .15, 118);
    addObs('bar', -.25, 145, 110);
    addObs('crate', .4, 168, 70);
    addObs('cone', -.2, 188);
    const goal = document.createElement('div'); goal.className = 'goal'; goal.textContent = 'VERKSTED  ▼'; lane.appendChild(goal);

    function layout() {
      const rr = view.getBoundingClientRect();
      const roadW = rr.width * .78;
      objs.forEach(o => {
        const py = (o.y - y) / 55 * rr.height + rr.height * 0.18;
        o.el.style.left = (rr.width / 2 + o.x * roadW / 2 - o.w / 2) + 'px';
        o.el.style.top = py + 'px';
        o.el.style.display = (py < -80 || py > rr.height + 40) ? 'none' : 'block';
        o._px = rr.width / 2 + o.x * roadW / 2; o._py = py;
      });
      const gy = (GOAL - y) / 55 * rr.height + rr.height * 0.18;
      goal.style.top = gy + 'px';
      goal.style.display = gy > rr.height + 40 ? 'none' : 'block';
      const drum = q('#trDrum');
      drum.style.left = `calc(50% + ${x * roadW / 2}px)`;
      drum.style.transform = `translateX(-50%) rotate(${rot}deg)`;
      q('#trBg').style.backgroundPosition = `center ${(-y * 4) % 200}px`;
    }

    view.addEventListener('pointerdown', e => {
      if (G.paused || G.ended) return;
      if (e.target.closest('.kpause')) return;
      down = true; const rr = view.getBoundingClientRect();
      tx = clamp((e.clientX - rr.left - rr.width / 2) / (rr.width * .39), -1, 1);
    });
    view.addEventListener('pointermove', e => {
      if (!down || G.paused) return;
      const rr = view.getBoundingClientRect();
      tx = clamp((e.clientX - rr.left - rr.width / 2) / (rr.width * .39), -1, 1);
    });
    const up = () => { down = false; };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);

    function tick(now) {
      if (G.ended) return;
      const dt = Math.min(.05, (now - G.last) / 1000); G.last = now; G.t += G.paused ? 0 : dt;
      if (!G.paused) {
        G.tickHint(dt);
        if (tutorial && y > 20) { tutorial = false; G.hint('Sperringene kommer tettere. Hold unna den gule stripa!', 3); }
        const acc = down ? 18 : -28;
        spd = clamp(spd + acc * dt, 0, tutorial && y < 16 ? 16 : 32);
        y += spd * dt;
        if (down) vx += (tx - x) * 6 * dt;
        else vx *= Math.pow(.08, dt);
        vx *= Math.pow(.35, dt);
        x = clamp(x + vx * dt * 4.2, -1, 1);
        rot += spd * dt * 28;
        G.score += spd * dt * 1.6 * G.mult();

        // collisions vs drum at bottom ~10%
        const rr = view.getBoundingClientRect();
        const dy = rr.height * .78; // drum center-ish
        const dw = Math.min(rr.width * .34, 180) * .7, dh = dw * .7;
        const dx = rr.width / 2 + x * (rr.width * .78) / 2;
        objs.forEach(o => {
          if (o.hit) return;
          if (o._py == null) return;
          const ox = o._px, oy = o._py + o.h / 2;
          if (Math.abs(ox - dx) < (dw / 2 + o.w / 2) * .72 && Math.abs(oy - dy) < (dh / 2 + o.h / 2) * .7) {
            o.hit = true; o.el.style.opacity = '.35';
            G.lives--; G.combo = 0; S.hit(); G.shake(); spd *= .35; vx = -x * 1.2;
            G.float('Oisann!', '#ff8a8a', ox, o._py);
            if (G.lives <= 0) return G.finish(false, false, { failTitle: 'Trommelen kilt seg!', failLead: 'En sperring tok den. Prøv igjen med roligere fart inn i svingene.' });
          }
        });
        if (G.ended) return;
        if (y >= GOAL && !finished) {
          finished = true;
          G.score += 300 + G.lives * 80; S.ding();
          return G.finish(true, false, { winTitle: 'Framme på verkstedet!', winLead: 'Trommelen rullet hele rørgata uten å sette seg fast – nesten.', statsHtml: `<div>${Math.floor(G.score)}<small>poeng</small></div><div>${G.lives}<small>liv</small></div>` });
        }
        q('#trSpd').style.width = (spd / 32 * 100) + '%';
        G.hud(Math.round(y) + ' m');
        layout();
      }
      G.raf = requestAnimationFrame(tick);
    }

    G.intro({
      title: 'Kabeltrommelen',
      text: 'Du triller en tung kabeltrommel ned rørgata. Hold unna kjegler, kasser og sperringer – og slipp for å bremse før det blir trangt.',
      how: [['👆', 'Dra til siden for å styre'], ['✋', 'Slipp for å bremse'], ['🚧', 'Unngå sperringene hele veien til verkstedet']],
      best: +localStorage.getItem('oya-best-trommel') || 0, go: 'Rull i vei ▶'
    }).then(ok => { if (ok) { G.hint('Dra til siden for å styre. Slipp for å bremse.', 4); layout(); G.last = performance.now(); G.raf = requestAnimationFrame(tick); } });

    window.__trommel = {
      _debug: () => ({ y, x, spd, lives: G.lives, score: G.score, objs: objs.length }),
      _steer: v => { down = true; tx = clamp(v, -1, 1); },
      _brake: () => { down = false; },
      _force: what => {
        if (what === 'win') { y = GOAL; G.score += 400; G.finish(true, false, { winTitle: 'Framme på verkstedet!' }); }
        if (what === 'mid') { y = 80; }
      }
    };
  });
}
})();
