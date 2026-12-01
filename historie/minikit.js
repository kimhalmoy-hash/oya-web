/* OyaMini – delt skall for nye minispill. window.OyaMini.shell({...}) */
(() => {
const IMG = n => (window.OYA_IMG && OYA_IMG[n]) || `../img/${n}.webp`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = a => a[Math.floor(Math.random() * a.length)];
let ac = null;
function tone(f = 440, d = .12, type = 'sine', v = .07, when = 0, f2) {
  const on = (() => { try { return JSON.parse(localStorage.getItem('oya-save-v1') || '{}').sound !== false; } catch (e) { return true; } })();
  if (!on) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); } catch (e) {}
}
const S = {
  click: () => tone(880, .06, 'triangle', .05),
  ok: () => { tone(660, .09, 'triangle', .07); tone(990, .12, 'triangle', .07, .07); },
  bad: () => tone(200, .16, 'square', .07, 0, 90),
  hit: () => tone(160, .22, 'square', .08, 0, 70),
  swoosh: () => tone(700, .2, 'sawtooth', .04, 0, 180),
  ding: () => { tone(784, .1, 'sine', .07); tone(1046, .14, 'sine', .06, .08); },
  star: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .2, 'triangle', .08, i * .09)),
  fail: () => tone(240, .22, 'sawtooth', .05, 0, 140),
  whoosh: () => tone(400, .28, 'sine', .05, 0, 140),
};
const baseCSS = id => `
#${id}{position:absolute;inset:0;z-index:30;overflow:hidden;touch-action:none;background:#06121f;font-family:Nunito,system-ui,sans-serif;color:#f3f7fb;user-select:none}
#${id} .kview{position:absolute;inset:0;overflow:hidden;touch-action:none}
#${id} .kbg{position:absolute;inset:-4% -6% -8%;background-size:cover;background-position:center;transform-origin:50% 60%}
#${id} .kvig{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(5,15,28,.3) 0%,rgba(5,15,28,0) 22%,rgba(8,16,30,.2) 100%)}
#${id} .khud{position:absolute;top:0;left:0;right:0;z-index:12;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:calc(env(safe-area-inset-top) + 8px) calc(env(safe-area-inset-right) + 56px) 6px calc(env(safe-area-inset-left) + 110px);pointer-events:none}
#${id}:has(.kcard) .khud,#${id}:has(.kcard) .kpause{visibility:hidden;pointer-events:none}
#${id} .pill{background:rgba(10,24,40,.86);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:5px 9px;font-weight:900;font-size:14px;white-space:nowrap}
#${id} .khud .sp{flex:1}
#${id} .combo{color:#ffc94a}
#${id} .combo.kpc{animation:ompop .35s}
@keyframes ompop{50%{transform:scale(1.35)}}
#${id} .kpause{position:absolute;top:calc(env(safe-area-inset-top) + 8px);right:calc(env(safe-area-inset-right) + 8px);z-index:13;width:44px;height:44px;border-radius:14px;background:rgba(10,24,40,.9);border:1px solid rgba(255,255,255,.22);font-size:18px;color:#fff}
#${id} .khint{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 16px);transform:translateX(-50%);z-index:11;max-width:92%;padding:8px 14px;border-radius:16px;background:rgba(10,24,40,.9);border:1px solid rgba(255,201,74,.45);color:#ffc94a;font-weight:800;font-size:14.5px;text-align:center;pointer-events:none;line-height:1.3}
#${id} .khint.off{opacity:0;transition:opacity .4s}
#${id} .kft{position:absolute;z-index:11;font-weight:900;font-size:20px;text-shadow:0 2px 6px #000;pointer-events:none;animation:omft 1.1s ease-out forwards}
@keyframes omft{from{opacity:0;transform:translateY(8px)}20%{opacity:1}to{opacity:0;transform:translateY(-46px)}}
#${id} .kbub{position:absolute;z-index:9;max-width:250px;background:#fff;color:#0b1f33;border-radius:14px;padding:8px 11px;font-weight:800;font-size:13.5px;line-height:1.25;box-shadow:0 6px 18px rgba(0,0,0,.45);pointer-events:none;animation:omin .25s ease}
@keyframes omin{from{opacity:0;transform:translateY(6px) scale(.9)}}
#${id} .kcard{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 56px) 18px calc(env(safe-area-inset-bottom) + 12px);background:rgba(4,10,20,.66);animation:omin .2s}
#${id} .kcard .pn{width:100%;max-width:400px;background:rgba(10,24,40,.97);border:1px solid rgba(255,255,255,.16);border-radius:22px;padding:18px;box-shadow:0 14px 40px rgba(0,0,0,.6);max-height:100%;overflow:auto;display:flex;flex-direction:column}
#${id} .kcard h3{margin:0 0 8px;font-size:22px;text-align:center}
#${id} .kcard p{margin:6px 0;font-size:14.5px;line-height:1.4;color:#dce6ef}
#${id} .kcard .how{display:grid;grid-template-columns:34px 1fr;gap:6px 8px;align-items:center;font-size:14px;margin:8px 0}
#${id} .kcard .how b{font-size:22px;text-align:center}
#${id} .kcard .krow{display:flex;gap:8px;margin-top:12px;flex:none}
#${id} .kcard .krow button{flex:1;padding:12px;border-radius:14px;font-weight:900;font-size:15px;background:#ff8a3d;color:#0b1f33;border:0}
#${id} .kcard .krow button.sec{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.18)}
#${id} .kcard .res{display:flex;gap:8px;justify-content:center;margin:8px 0;flex-wrap:wrap}
#${id} .kcard .res div{background:rgba(255,255,255,.07);border-radius:12px;padding:6px 10px;text-align:center;font-weight:900;font-size:18px}
#${id} .kcard .res small{display:block;font-size:10.5px;color:#a9bccd}
#${id} .kcard .st{text-align:center;font-size:34px;letter-spacing:4px}
#${id}.hit .kview{animation:omshake .4s linear}
@keyframes omshake{25%{transform:translate(-8px,3px)}75%{transform:translate(6px,-2px)}}
@media (orientation:landscape) and (max-height:520px){
  #${id} .khint{font-size:13px;padding:5px 10px;bottom:calc(env(safe-area-inset-bottom) + 8px)}
  #${id} .kcard .pn{padding:10px 14px}#${id} .kcard h3{font-size:18px}
  #${id} .kcard p{margin:3px 0;font-size:13px}#${id} .kcard .how{font-size:12.5px}
}
`;

function inject(id, extra) {
  const sid = id + 'css';
  if (document.getElementById(sid)) return;
  const st = document.createElement('style'); st.id = sid; st.textContent = baseCSS(id) + (extra || ''); document.head.appendChild(st);
}
function you(opts) {
  const t = (opts && opts.trade) || (() => { try { return (JSON.parse(localStorage.getItem('oya-save-v1') || '{}').progress || {}).trade || JSON.parse(localStorage.getItem('oya2') || '{}').trade; } catch (e) { return 'el'; } })() || 'el';
  const names = { el: 'Ida', mek: 'Jonas', iso: 'Marek' };
  return { trade: t, name: names[t] || 'Ida', fag: { el: 'elektro', mek: 'mekanisk', iso: 'ISO' }[t] || 'elektro' };
}
function starsOf({ quit, boarded, lives, score }) {
  if (quit) return 0;
  if (!boarded) return score >= 200 ? 1 : 0;
  if (lives === 3 && score >= 450) return 3;
  if (lives >= 2 && score >= 240) return 3;
  if (lives >= 1 && score >= 140) return 2;
  return 1;
}
function ratioOf(stars, boarded, quit) {
  if (quit) return null;
  return stars >= 3 ? 1 : stars === 2 ? .8 : boarded ? .55 : .35;
}

function shell(opts) {
  const id = opts.id, leave = opts.leave || 'Vil du forlate spillet? Fremgangen i denne runden går tapt.';
  inject(id, opts.css || '');
  const host = document.getElementById('stage') || document.body;
  const R = document.createElement('div'); R.id = id;
  R.innerHTML = `<div class="kview" id="kView">${opts.body || ''}</div>
    <button class="kpause" id="kPause" aria-label="Pause">⏸</button>
    <div class="khud"><div class="pill" id="kScore">🏷️ 0</div><div class="pill combo" id="kCombo">x1</div><div class="sp"></div>
    <div class="pill" id="kWave">${opts.wave || ''}</div><div class="pill lives" id="kLives">❤️❤️❤️</div></div>
    <div class="khint" id="kHint">${opts.hint || ''}</div>`;
  host.appendChild(R);
  const q = s => R.querySelector(s);
  const view = q('#kView');
  const NAV = window.OyaNav || { set() {}, ask(a, y) { y(); } };
  const toMain = () => { location.href = '../index.html'; };
  let hintT = 0;
  const api = {
    R, q, view, IMG, S, tone, clamp, rnd, you, leave, toMain, NAV, id,
    paused: true, ended: false, last: 0, raf: 0, t: 0,
    score: 0, combo: 0, lives: 3, hintT: 0,
  };
  function card(html) { const c = document.createElement('div'); c.className = 'kcard'; c.innerHTML = `<div class="pn">${html}</div>`; R.appendChild(c); return c; }
  function hint(s, dur = 3.4) { const el = q('#kHint'); el.textContent = s; el.classList.remove('off'); api.hintT = dur; hintT = dur; }
  function float(txt, col, x, y) {
    const d = document.createElement('div'); d.className = 'kft'; d.textContent = txt; if (col) d.style.color = col;
    const rr = R.getBoundingClientRect(); d.style.left = (x - rr.left - 40) + 'px'; d.style.top = (y - rr.top - 8) + 'px';
    R.appendChild(d); setTimeout(() => d.remove(), 1100);
  }
  function shake() { R.classList.remove('hit'); void R.offsetWidth; R.classList.add('hit'); }
  function pc() { const c = q('#kCombo'); c.classList.remove('kpc'); void c.offsetWidth; c.classList.add('kpc'); }
  function mult() { return Math.min(4, 1 + api.combo * .25); }
  function hud(extra) {
    q('#kScore').textContent = '🏷️ ' + Math.floor(api.score);
    q('#kCombo').textContent = 'x' + (Math.round(mult() * 100) / 100);
    q('#kLives').textContent = (opts.lifeIcon || '❤️').repeat(Math.max(0, api.lives)) || '—';
    if (extra) q('#kWave').textContent = extra;
  }
  function navPlay() {
    NAV.set({ compact: true, back: () => api.finish(false, true), home: toMain, confirm: leave,
      onAsk: () => { api.paused = true; }, onCancel: () => { if (!R.querySelector('.kcard') && !api.ended) { api.paused = false; api.last = performance.now(); } } });
  }
  function pauseCard() {
    if (api.ended || R.querySelector('.kcard')) return;
    api.paused = true;
    const res = () => { c.remove(); api.paused = false; api.last = performance.now(); navPlay(); };
    NAV.set({ compact: true, back: res, backFree: true, home: toMain, confirm: leave, onAsk: () => { api.paused = true; }, onCancel: () => {} });
    const c = card(`<h3>⏸ Pause</h3><p style="text-align:center">${opts.pauseText || 'Vi tar en pust.'}</p>
      <div class="krow"><button id="pG">Fortsett ▶</button></div>
      <div class="krow"><button class="sec" id="pQ">Avslutt</button><button class="sec" id="pH">⌂ Hovedmeny</button></div>`);
    c.querySelector('#pG').onclick = res;
    c.querySelector('#pQ').onclick = () => { c.remove(); api.finish(false, true); };
    c.querySelector('#pH').onclick = () => { NAV.ask(leave, () => { c.remove(); api.finish(false, true); toMain(); }); };
  }
  q('#kPause').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (!api.paused && !api.ended) pauseCard(); });
  document.addEventListener('visibilitychange', vis);
  function vis() { if (document.hidden && !api.paused && !api.ended) pauseCard(); }
  function intro({ title, text, how, best, go }) {
    const rows = (how || []).map(([e, t]) => `<b>${e}</b><span>${t}</span>`).join('');
    const c = card(`<h3>${title}</h3><p style="text-align:center">${text || ''}</p>
      <div class="how">${rows}</div>
      <p style="text-align:center;font-size:12.5px;color:#a9bccd">${best ? 'Best: ' + best + ' poeng.' : ''} ${opts.foot || ''}</p>
      <div class="krow"><button class="sec" id="iBack">◀ Tilbake</button><button id="iGo">${go || 'Start ▶'}</button></div>`);
    NAV.set({ back: () => { c.remove(); api.finish(false, true); }, home: toMain });
    return new Promise(res => {
      c.querySelector('#iGo').onclick = () => { c.remove(); tone(440, .01, 'sine', .001); api.paused = false; api.last = performance.now(); navPlay(); res(true); };
      c.querySelector('#iBack').onclick = () => { c.remove(); api.finish(false, true); res(false); };
    });
  }
  function finish(won, quit, extra = {}) {
    if (api.ended) return; api.ended = true; api.paused = true;
    cancelAnimationFrame(api.raf);
    document.removeEventListener('visibilitychange', vis);
    if (opts.onExit) opts.onExit();
    const boarded = !quit && api.lives > 0 && won;
    const score = Math.floor(api.score);
    const stars = extra.stars != null ? extra.stars : starsOf({ quit, boarded, lives: api.lives, score });
    const bestKey = opts.bestKey; const best = +localStorage.getItem(bestKey || '') || 0;
    const nb = score > best; if (nb && !quit && bestKey) localStorage.setItem(bestKey, score);
    const done = () => { R.remove(); opts.resolve(ratioOf(stars, boarded, quit)); };
    if (quit) return done();
    if (boarded) S.star(); else S.fail();
    const title = boarded ? (extra.winTitle || (stars >= 3 ? 'Stjernescore! 🏁' : 'Framme!')) : (extra.failTitle || 'Ikke denne gangen');
    const lead = boarded ? (extra.winLead || 'Bra jobba.') : (extra.failLead || 'Prøv igjen når du er klar.');
    const stats = extra.statsHtml || `<div>${score}<small>poeng${nb ? ' · rekord!' : ''}</small></div><div>${api.lives}<small>liv</small></div>`;
    const c = card(`<h3>${title}</h3><div class="st">${[1, 2, 3].map(i => i <= stars ? '⭐' : '☆').join('')}</div>
      <p style="text-align:center">${lead}</p><div class="res">${stats}</div>
      <div class="krow"><button id="cEnd">Videre ▶</button></div>`);
    NAV.set({ back: done, home: toMain }); c.querySelector('#cEnd').onclick = done;
  }
  api.card = card; api.hint = hint; api.float = float; api.shake = shake; api.pc = pc; api.mult = mult; api.hud = hud;
  api.navPlay = navPlay; api.pauseCard = pauseCard; api.intro = intro; api.finish = finish;
  api.tickHint = dt => { if (api.hintT > 0) { api.hintT -= dt; if (api.hintT <= 0) q('#kHint').classList.add('off'); } };
  return api;
}
window.OyaMini = { IMG, tone, S, inject, you, shell, clamp, rnd, starsOf };
})();
