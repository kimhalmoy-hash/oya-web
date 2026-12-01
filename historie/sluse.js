/* Slusa – kort, hansker og 17 lommer før køen bjeffer. window.OyaSluse.run() */
(() => {
window.OyaSluse = { run };
function run(opts = {}) {
  return new Promise(resolve => {
    const M = window.OyaMini, IMG = M.IMG, clamp = M.clamp, rnd = M.rnd;
    const G = M.shell({
      id: 'oyaSluse', resolve, bestKey: 'oya-best-sluse',
      hint: 'Finn kortet. 17 lommer, og bare én er riktig.',
      wave: 'Lommer', leave: 'Vil du forlate Slusa? Fremgangen i denne runden går tapt.',
      css: `
#oyaSluse .vest{position:absolute;left:50%;top:14%;transform:translateX(-50%);width:88%;max-width:360px;z-index:5}
#oyaSluse .pocks{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
#oyaSluse .pock{aspect-ratio:1.15;border-radius:12px;background:linear-gradient(#2a4a2a,#1a331a);border:2px solid #0d1f0d;box-shadow:inset 0 -10px 0 rgba(0,0,0,.25),0 4px 8px rgba(0,0,0,.35);font-weight:900;color:#c9e0c9;font-size:13px;position:relative;overflow:hidden}
#oyaSluse .pock:active{transform:scale(.96)}
#oyaSluse .pock.open{background:linear-gradient(#3a2a12,#1f160a);border-color:#c9a227}
#oyaSluse .pock .it{position:absolute;inset:8%;display:flex;align-items:center;justify-content:center}
#oyaSluse .pock .it img{max-width:90%;max-height:90%;object-fit:contain;filter:drop-shadow(0 2px 4px #000)}
#oyaSluse .pock.glow{box-shadow:0 0 0 2px #ffc94a,0 0 16px rgba(255,201,74,.6)}
#oyaSluse .hands{position:absolute;left:50%;top:20%;transform:translateX(-50%);width:90%;max-width:380px;z-index:6;display:none;gap:16px;justify-content:space-around}
#oyaSluse .hands.on{display:flex}
#oyaSluse .hand{width:42%;aspect-ratio:.85;border:3px dashed rgba(255,255,255,.45);border-radius:40% 40% 36% 36%;background:rgba(10,24,40,.45);display:flex;align-items:center;justify-content:center;font-weight:800;color:#c9d4de;font-size:13px;text-align:center;padding:8px}
#oyaSluse .hand.ok{border-color:#3ecf6a;background:rgba(62,207,106,.18)}
#oyaSluse .glove{position:absolute;z-index:8;width:26%;max-width:120px;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(0,0,0,.4))}
#oyaSluse .glove img{width:100%;display:block}
#oyaSluse .reader{position:absolute;left:50%;top:22%;transform:translateX(-50%);width:86%;max-width:340px;z-index:6;display:none}
#oyaSluse .reader.on{display:block}
#oyaSluse .slot{height:28px;border-radius:8px;background:#111;border:3px solid #c9a227;box-shadow:inset 0 0 12px #000;position:relative}
#oyaSluse .slot .arr{position:absolute;top:-36px;left:8%;right:8%;text-align:center;font-weight:900;color:#ffc94a;font-size:15px}
#oyaSluse .card{position:absolute;z-index:9;width:34%;max-width:140px;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(0,0,0,.4))}
#oyaSluse .card img{width:100%;display:block}
#oyaSluse .qbar{position:absolute;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom) + 8px);z-index:10;height:14px;background:rgba(0,0,0,.45);border-radius:8px;overflow:hidden;border:1px solid rgba(255,255,255,.15)}
#oyaSluse .qbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3ecf6a,#ffc94a,#e23)}
#oyaSluse .crowd{position:absolute;left:0;right:0;bottom:0;height:28%;z-index:3;pointer-events:none;display:flex;justify-content:center;align-items:flex-end;gap:2%;padding:0 4%}
#oyaSluse .crowd img{width:22%;max-width:90px;filter:drop-shadow(0 -4px 8px rgba(0,0,0,.4))}
#oyaSluse .vakt{position:absolute;right:2%;top:12%;width:20%;max-width:90px;z-index:4;pointer-events:none;border-radius:50%;overflow:hidden;border:2px solid rgba(255,255,255,.25)}
#oyaSluse .vakt img{width:100%;display:block}
#oyaSluse .khint{bottom:calc(env(safe-area-inset-bottom) + 28px)}
#oyaSluse .glove{width:22%;max-width:110px}
@media (orientation:landscape) and (max-height:520px){ #oyaSluse .glove{width:14%;max-width:80px;bottom:2%!important} }
@media (orientation:landscape) and (max-height:520px){
  #oyaSluse .vest{top:8%;width:56%;max-width:300px}
  #oyaSluse .pocks{gap:5px}
  #oyaSluse .crowd{height:22%}
}`
    });
    const { q, R, view, S } = G;
    const JUNK = [
      { t: 'Snus', e: '🥫' }, { t: 'Nøkler', e: '🔑' }, { t: 'Lompe!', e: '🌯' },
      { t: 'Teip', e: '📎' }, { t: 'Kvittering', e: '🧾' }, { t: 'Skrue', e: '🔩' },
      { t: 'Tyggegummi', e: '🍬' }, { t: 'Hanskevott?', e: '🧦' }, { t: 'Penn', e: '🖊️' },
      { t: 'Lapp', e: '📝' }, { t: 'Binder', e: '📎' }, { t: 'Ørepropper', e: '🎧' },
      { t: 'Isbit?', e: '🧊' }, { t: 'Tomt', e: '…' }, { t: 'Lommelykt', e: '🔦' }, { t: 'Plaster', e: '🩹' }
    ];
    view.insertAdjacentHTML('afterbegin', `
      <div class="kbg" id="slBg" style="background-image:url(${IMG('bg_gate')})"></div>
      <div class="kvig"></div>
      <div class="vakt"><img src="${IMG('n_vakt')}" alt=""></div>
      <div class="crowd" id="slCr">
        <img src="${IMG('c_a')}" alt=""><img src="${IMG('c_c')}" alt=""><img src="${IMG('c_e')}" alt=""><img src="${IMG('c_g')}" alt="">
      </div>
      <div class="vest" id="slVest"><div class="pocks" id="slPocks"></div></div>
      <div class="hands" id="slHands"><div class="hand" id="hL">Venstre hånd</div><div class="hand" id="hR">Høyre hånd</div></div>
      <div class="reader" id="slRead">
        <div class="slot" id="slSlot"><div class="arr" id="slArr">Dra kortet gjennom slissen →</div></div>
      </div>`);
    R.insertAdjacentHTML('beforeend', `<div class="qbar"><i id="slQ"></i></div>`);

    let phase = 'pockets', bark = 0, found = 0, gL = false, gR = false, swiped = false, tutorial = true;
    let cardAt = 0, opened = new Set(), firstWrong = true;
    const NP = 17;

    function buildPockets() {
      const box = q('#slPocks'); box.innerHTML = '';
      cardAt = tutorial ? 4 : Math.floor(Math.random() * NP);
      const junk = JUNK.slice().sort(() => Math.random() - .5);
      for (let i = 0; i < NP; i++) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'pock'; b.dataset.i = i;
        if (tutorial && i === cardAt) b.classList.add('glow');
        b.innerHTML = `<span class="it"></span>`;
        b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); openPock(i, b, e); });
        box.appendChild(b);
      }
    }
    function openPock(i, b, e) {
      if (phase !== 'pockets' || G.paused || G.ended || opened.has(i)) return;
      opened.add(i); b.classList.add('open'); b.classList.remove('glow');
      const it = b.querySelector('.it');
      if (i === cardAt) {
        it.innerHTML = `<img src="${IMG('kort')}" alt="kort">`;
        found = 1; G.score += 120 * G.mult(); G.combo++; S.ok(); G.float('Kortet!', '#ffc94a', e.clientX, e.clientY);
        setTimeout(() => startGloves(), 550);
      } else {
        const j = JUNK[i % JUNK.length];
        it.textContent = j.e;
        G.score = Math.max(0, G.score - 8);
        S.bad(); G.float(j.t, '#ffc94a', e.clientX, e.clientY);
        bark = Math.min(1, bark + (tutorial ? .06 : .12));
        if (firstWrong) { firstWrong = false; G.hint('Ikke der. Prøv en annen lomme – køen venter.', 2.4); }
      }
    }

    function startGloves() {
      phase = 'gloves';
      q('#slVest').style.display = 'none';
      q('#slHands').classList.add('on');
      G.hud('Hansker');
      G.hint('Dra hanskene på begge hendene.', 3.4);
      // two glove sprites at bottom
      [['gA', -1], ['gB', 1]].forEach(([id, side], n) => {
        const d = document.createElement('div'); d.className = 'glove'; d.id = id;
        d.innerHTML = `<img src="${IMG('hansker')}" alt="">`;
        d.style.left = (side < 0 ? '8%' : 'auto'); if (side > 0) d.style.right = '8%';
        d.style.bottom = '18%';
        view.appendChild(d);
        bindDrag(d, (x, y, ev) => dropGlove(d, x, y, ev, n));
      });
    }
    function bindDrag(el, onUp) {
      let d = false;
      el.style.pointerEvents = 'auto';
      el.addEventListener('pointerdown', e => {
        if (G.paused) return; e.preventDefault(); d = true; el.setPointerCapture(e.pointerId);
        move(e);
      });
      function move(e) {
        if (!d) return;
        const rr = view.getBoundingClientRect();
        el.style.left = (e.clientX - rr.left - el.offsetWidth / 2) + 'px';
        el.style.top = (e.clientY - rr.top - el.offsetHeight / 2) + 'px';
        el.style.bottom = 'auto'; el.style.right = 'auto';
      }
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', e => { if (!d) return; d = false; onUp(e.clientX, e.clientY, e); });
    }
    function dropGlove(el, x, y, ev, n) {
      const L = q('#hL').getBoundingClientRect(), Rct = q('#hR').getBoundingClientRect();
      const inL = x > L.left && x < L.right && y > L.top && y < L.bottom;
      const inR = x > Rct.left && x < Rct.right && y > Rct.top && y < Rct.bottom;
      if (inL && !gL) { gL = true; q('#hL').classList.add('ok'); q('#hL').textContent = '✓'; el.style.display = 'none'; S.ok(); G.score += 70 * G.mult(); G.float('Venstre!', '#8fe38f', x, y); }
      else if (inR && !gR) { gR = true; q('#hR').classList.add('ok'); q('#hR').textContent = '✓'; el.style.display = 'none'; S.ok(); G.score += 70 * G.mult(); G.float('Høyre!', '#8fe38f', x, y); }
      else { S.bad(); bark = Math.min(1, bark + .08); G.float('På hånden!', '#ffc94a', x, y); }
      if (gL && gR) setTimeout(() => startSwipe(), 400);
    }

    let swipeStart = null, cardEl;
    function startSwipe() {
      phase = 'swipe';
      q('#slHands').classList.remove('on');
      q('#slRead').classList.add('on');
      G.hud('Kortet');
      G.hint('Dra kortet gjennom slissen, i pilens retning.', 3.6);
      cardEl = document.createElement('div'); cardEl.className = 'card';
      cardEl.innerHTML = `<img src="${IMG('kort')}" alt="">`;
      cardEl.style.left = '8%'; cardEl.style.top = '58%';
      view.appendChild(cardEl);
      cardEl.style.pointerEvents = 'auto';
      cardEl.addEventListener('pointerdown', e => {
        if (G.paused || swiped) return; e.preventDefault();
        swipeStart = { x: e.clientX, y: e.clientY };
        cardEl.setPointerCapture(e.pointerId);
      });
      cardEl.addEventListener('pointermove', e => {
        if (!swipeStart) return;
        const rr = view.getBoundingClientRect();
        cardEl.style.left = (e.clientX - rr.left - 50) + 'px';
        cardEl.style.top = (e.clientY - rr.top - 30) + 'px';
      });
      cardEl.addEventListener('pointerup', e => {
        if (!swipeStart || swiped) return;
        const dx = e.clientX - swipeStart.x, dy = e.clientY - swipeStart.y;
        const slot = q('#slSlot').getBoundingClientRect();
        const midY = (slot.top + slot.bottom) / 2;
        const through = Math.abs(e.clientY - midY) < 48 && Math.abs((swipeStart.y) - midY) < 80;
        swipeStart = null;
        if (through && dx > 70) {
          swiped = true; G.score += 200 + Math.round((1 - bark) * 180) + G.lives * 40;
          S.ding(); G.float('PIP – grønt!', '#8fe38f', e.clientX, e.clientY);
          q('#slArr').textContent = 'GRØNT LYS ✓';
          q('#slArr').style.color = '#3ecf6a';
          setTimeout(() => G.finish(true, false, { winTitle: 'Gjennom slusa!', winLead: 'Kort, hansker og alle lommene – og køen rakk nesten ikke å bjeffe.', statsHtml: `<div>${Math.floor(G.score)}<small>poeng</small></div><div>${Math.round((1 - bark) * 100)}%<small>rolig kø</small></div>` }), 450);
        } else if (through && dx < -40) {
          S.bad(); bark = Math.min(1, bark + .16); G.shake();
          G.float('Feil vei!', '#ff8a8a', e.clientX, e.clientY);
          G.hint('Den andre veien – følg pilen →', 2.2);
        } else {
          S.bad(); G.float('Gjennom slissen!', '#ffc94a', e.clientX, e.clientY);
        }
      });
    }

    function tick(now) {
      if (G.ended) return;
      const dt = Math.min(.05, (now - G.last) / 1000); G.last = now; G.t += G.paused ? 0 : dt;
      if (!G.paused) {
        G.tickHint(dt);
        const rate = tutorial && phase === 'pockets' && opened.size === 0 ? .012 : (phase === 'pockets' ? .035 : .05);
        bark = Math.min(1, bark + rate * dt);
        q('#slQ').style.width = (bark * 100) + '%';
        q('#slCr').style.transform = `translateY(${-bark * 18}px) scale(${1 + bark * .08})`;
        if (bark >= 1) {
          G.lives--; bark = .45; S.hit(); G.shake(); G.combo = 0;
          G.float('Køen bjeffer!', '#ff8a8a', view.getBoundingClientRect().left + 180, view.getBoundingClientRect().top + 200);
          G.hint('Skynd deg – de bak deg har dårlig tid.', 2.2);
          if (G.lives <= 0) return G.finish(false, false, { failTitle: 'Køen kokte over', failLead: 'De bak deg begynte å bjeffe. Ta lommer, hansker og kort i roligere tempo neste gang – men litt fortere.' });
        }
        if (phase === 'pockets') G.hud('Lommer ' + opened.size + '/' + NP);
      }
      G.raf = requestAnimationFrame(tick);
    }

    buildPockets();
    G.intro({
      title: 'Slusa',
      text: 'Du skal gjennom porten med kort, hansker og 17 lommer – før køen bak deg begynner å bjeffe. Først lomma med kortet, så hanskene, så et rent sveip.',
      how: [['🧥', 'Trykk på lommene til du finner kortet'], ['🧤', 'Dra hanskene på begge hendene'], ['🪪', 'Dra kortet gjennom slissen i pilens retning']],
      best: +localStorage.getItem('oya-best-sluse') || 0, go: 'Frem til porten ▶'
    }).then(ok => { if (ok) { G.hint('En lomme lyser litt. Start der – køen er ennå blid.', 4.2); G.last = performance.now(); G.raf = requestAnimationFrame(tick); } });

    window.__sluse = {
      _debug: () => ({ phase, bark, found, gL, gR, swiped, cardAt, lives: G.lives, score: G.score }),
      _open: i => { const b = q('#slPocks').querySelector(`[data-i="${i}"]`); if (b) openPock(i, b, { clientX: 200, clientY: 240 }); },
      _force: what => {
        if (what === 'win') { G.score += 400; G.finish(true, false, { winTitle: 'Gjennom slusa!' }); }
        if (what === 'card') { const b = q('#slPocks').querySelector(`[data-i="${cardAt}"]`); if (b) openPock(cardAt, b, { clientX: 200, clientY: 240 }); }
        if (what === 'gloves') { gL = gR = true; if (phase === 'pockets') startGloves(); startSwipe(); }
        if (what === 'swipe') startSwipe();
      }
    };
  });
}
})();
