/* Radiostøyen – trykk på linja som er til deg i et kor av radioer. window.OyaRadio.run() */
(() => {
window.OyaRadio = { run };
function run(opts = {}) {
  return new Promise(resolve => {
    const M = window.OyaMini, IMG = M.IMG, rnd = M.rnd;
    const you = M.you(opts);
    const ME = you.name;
    const FAG = you.fag;
    const G = M.shell({
      id: 'oyaRadio', resolve, bestKey: 'oya-best-radio',
      hint: 'Trykk på linja som er til deg – navnet eller faget ditt.',
      wave: '0/10', leave: 'Vil du forlate Radiostøyen? Fremgangen i denne runden går tapt.',
      css: `
#oyaRadio .stagebg{position:absolute;inset:0;background:#071018}
#oyaRadio .rad{position:absolute;right:4%;bottom:8%;width:26%;max-width:130px;z-index:5;pointer-events:none;filter:drop-shadow(0 8px 12px rgba(0,0,0,.5))}
#oyaRadio .rad img{width:100%;display:block}
#oyaRadio .lines{position:absolute;inset:12% 4% 22%;z-index:8;pointer-events:none}
#oyaRadio .line{position:absolute;left:0;right:0;display:flex;gap:8px;align-items:flex-start;pointer-events:auto;cursor:pointer;padding:2px}
#oyaRadio .line .av{width:48px;height:48px;border-radius:50%;object-fit:cover;flex:none;border:2px solid rgba(255,255,255,.3);background:#123}
#oyaRadio .line .bub{flex:1;background:rgba(255,255,255,.94);color:#0b1f33;border-radius:14px 14px 14px 4px;padding:8px 11px;font-weight:800;font-size:14px;line-height:1.3;box-shadow:0 6px 16px rgba(0,0,0,.45)}
#oyaRadio .line.mine .bub{background:#fff3c4;box-shadow:0 0 0 2px #ffc94a,0 6px 16px rgba(0,0,0,.45)}
#oyaRadio .line.fade .bub{opacity:.55}
#oyaRadio .line.wrong .bub{background:#ffd0d0}
#oyaRadio .static{position:absolute;inset:0;z-index:9;pointer-events:none;opacity:0;background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(255,255,255,.08) 2px,rgba(255,255,255,.08) 3px)}
#oyaRadio .static.on{opacity:1;animation:rstat .35s}
@keyframes rstat{50%{opacity:.8}to{opacity:0}}
#oyaRadio .who{position:absolute;left:4%;bottom:8%;z-index:6;background:rgba(10,24,40,.88);border:1px solid rgba(255,201,74,.4);border-radius:12px;padding:8px 10px;font-weight:800;font-size:13px;color:#ffc94a;max-width:58%}
#oyaRadio .khint{bottom:calc(env(safe-area-inset-bottom) + 86px)}
@media (orientation:landscape) and (max-height:520px){
  #oyaRadio .rad{width:14%;max-width:80px;bottom:4%}
  #oyaRadio .line .av{width:36px;height:36px}
  #oyaRadio .line .bub{font-size:12.5px;padding:6px 9px}
}`
    });
    const { q, R, view, S } = G;
    const av = n => IMG(n);
    view.insertAdjacentHTML('afterbegin', `
      <div class="kbg" id="rdBg" style="background-image:url(${IMG('bg_brakke')})"></div>
      <div class="kvig"></div>
      <div class="static" id="rdStat"></div>
      <div class="lines" id="rdLines"></div>
      <div class="rad"><img src="${IMG('radio')}" alt=""></div>
      <div class="who" id="rdWho">Du er <b>${ME}</b> · ${FAG}<br>Hør etter navnet eller faget ditt.</div>`);

    const need = 10;
    let got = 0, slotY = [0, 1, 2, 3], tutorial = true, nextAt = 1.1, live = [];

    const others = [
      ['n_formann_el', 'Grete', 'Grete på elektro, kan du ta målingen i felt 4?'],
      ['n_formann_mek', 'Stillas-Rune', 'Stillas-Rune, er taggen grønn på stillaset ved 12?'],
      ['n_hvo', 'HVO', 'HVO til porten, vi trenger en runde mer.'],
      ['n_teamlead', 'Laget', 'Alle på kaia, gå unna kranen – løft i gang.'],
      ['n_planlegger', 'Plan', 'Plan til laget, fundamentet er klart klokka ti.'],
      ['n_vakt', 'Vakt', 'Vakt til slusa, en buss er på vei inn.'],
      ['n_installasjonsleder', 'IL', 'Installasjon til kran, hold lasta – vindkast.'],
      ['n_cm', 'CM', 'CM til brakka, vi tar sjekken etter lunsj.'],
      ['n_formann_iso', 'ISO-laget', 'ISO-laget på tank, ikke den nye, bare de faste.'],
      ['n_formann_el', 'Magnus', 'Magnus, kan du hente en skjøte i containeren?'],
      ['n_formann_mek', 'Inga', 'Inga på rør, flensen er klar når du er det.'],
    ];
    const mine = [
      ['n_formann_' + (you.trade === 'mek' ? 'mek' : you.trade === 'iso' ? 'iso' : 'el'), ME, ME + ', kan du ta den målingen nå?'],
      ['n_formann_mek', 'Formann', ME + ' på ' + FAG + ', kom inn på kanal to.'],
      ['n_hvo', 'HVO', 'HVO til ' + ME + ' – husk vernet på kaia.'],
      ['n_teamlead', 'Laget', ME + ', det er deg jeg roper etter!'],
      ['n_installasjonsleder', 'IL', 'Installasjon til ' + ME + ', vi trenger deg ved modulen.'],
      ['n_formann_el', 'Formann', 'Den nye på ' + FAG + ' – ' + ME + ' – svar hvis du hører.'],
      ['n_planlegger', 'Plan', ME + ', kan du bekrefte at du er på vei?'],
      ['n_formann_iso', 'Formann', FAG + '-vakt, ' + ME + ', en runde til venstre.'],
    ];

    function spawn(isMine, slow) {
      const src = isMine ? rnd(mine) : rnd(others);
      const hold = slow ? 3.6 : Math.max(1.15, 2.4 - got * .12);
      const used = new Set(live.map(l => l.slot));
      let slot = [0, 1, 2, 3, 4].find(s => !used.has(s));
      if (slot == null) return;
      const el = document.createElement('div');
      el.className = 'line' + (isMine ? ' mine' : '');
      el.style.top = (slot * 19) + '%';
      el.innerHTML = `<img class="av" src="${av(src[0])}" alt=""><div class="bub"><b>${src[1]}:</b> ${src[2]}</div>`;
      q('#rdLines').appendChild(el);
      const rec = { el, mine: isMine, life: hold, slot, dead: false };
      live.push(rec);
      el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); tap(rec, e); });
      S.click();
    }
    function flash() {
      const s = q('#rdStat'); s.classList.remove('on'); void s.offsetWidth; s.classList.add('on');
    }
    function kill(rec) { rec.dead = true; rec.el.remove(); live = live.filter(l => l !== rec); }
    function tap(rec, e) {
      if (G.paused || G.ended || rec.dead) return;
      const x = e.clientX, y = e.clientY;
      if (rec.mine) {
        const pts = Math.round((60 + rec.life * 20) * G.mult());
        G.score += pts; G.combo++; G.pc(); S.ok(); G.float('DET ER MEG +' + pts, '#ffc94a', x, y);
        got++; kill(rec);
        if (tutorial) { tutorial = false; G.hint('Bra! Flere roper samtidig – hold på ditt navn.', 3); }
        if (got >= need) return G.finish(true, false, { winTitle: 'Du hørte ditt eget rop!', winLead: 'I koret av radioer fant du linja som var til deg.', statsHtml: `<div>${Math.floor(G.score)}<small>poeng</small></div><div>${got}<small>riktige</small></div>` });
      } else {
        rec.el.classList.add('wrong');
        G.lives--; G.combo = 0; S.bad(); G.shake(); flash();
        G.float('Feil linje!', '#ff8a8a', x, y);
        kill(rec);
        if (G.lives <= 0) G.finish(false, false, { failTitle: 'For mye støy', failLead: 'Du svarte på feil kanal. Prøv igjen når det er roligere i øret.' });
      }
    }

    function tick(now) {
      if (G.ended) return;
      const dt = Math.min(.05, (now - G.last) / 1000); G.last = now; G.t += G.paused ? 0 : dt;
      if (!G.paused) {
        G.tickHint(dt);
        if (G.t >= nextAt && live.length < (tutorial ? 1 : got >= 6 ? 3 : 2)) {
          const mustMine = !live.some(l => l.mine);
          const isMine = tutorial || mustMine || Math.random() < .45;
          spawn(isMine, tutorial);
          nextAt = G.t + (tutorial ? 0 : (got >= 6 ? .55 : .9) + Math.random() * .5);
        }
        live.slice().forEach(l => {
          l.life -= dt;
          const a = Math.max(0, l.life / 2);
          if (l.life < .7) l.el.classList.add('fade');
          l.el.style.opacity = String(Math.max(.25, Math.min(1, l.life / .4)));
          if (l.life <= 0) {
            if (l.mine) {
              G.lives--; G.combo = 0; S.hit(); G.shake(); flash();
              G.float('Du misset ropet!', '#ff8a8a', R.getBoundingClientRect().left + 160, R.getBoundingClientRect().top + 200);
              if (G.lives <= 0) { kill(l); return G.finish(false, false, { failTitle: 'Ropet forsvant', failLead: 'Linja di rakk å dø ut. Prøv igjen – hold øynene på navnet ditt.' }); }
            }
            kill(l);
          }
        });
        G.hud(got + '/' + need);
      }
      G.raf = requestAnimationFrame(tick);
    }

    G.intro({
      title: 'Radiostøyen',
      text: 'Formannen roper i et kor av radioer. Du er <b>' + ME + '</b> på ' + FAG + '. Trykk på den linja som faktisk er til deg – før den dør ut.',
      how: [['📻', 'Flere samtaler går samtidig'], ['👆', 'Trykk bare på ropet med navnet eller faget ditt'], ['⏳', 'Linjene forsvinner – vær rask, men ikke gjett']],
      best: +localStorage.getItem('oya-best-radio') || 0, go: 'Skru opp ▶'
    }).then(ok => { if (ok) { G.hint('Første ropet er til deg. Trykk på linja med navnet ditt.', 4); G.last = performance.now(); G.raf = requestAnimationFrame(tick); } });

    window.__radio = {
      _debug: () => ({ got, need, live: live.map(l => ({ mine: l.mine, life: l.life })), lives: G.lives, score: G.score, me: ME }),
      _tapMine: () => { const m = live.find(l => l.mine); if (m) tap(m, { clientX: 200, clientY: 240, preventDefault() {}, stopPropagation() {} }); },
      _force: what => {
        if (what === 'win') { got = need; G.score += 400; G.finish(true, false, { winTitle: 'Du hørte ditt eget rop!' }); }
        if (what === 'spawn') spawn(true, true);
      }
    };
  });
}
})();
