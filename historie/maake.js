/* Pass på lompa! – måkene stuper etter matpakka di på vei over øya. window.OyaMaake.run() -> Promise<ratio 0..1|null> */
(() => {
const IMG = n => (window.OYA_IMG && OYA_IMG[n]) || `../img/${n}.webp`;
const rnd = a => a[Math.floor(Math.random() * a.length)];
const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
const soundOn = () => { try { return JSON.parse(localStorage.getItem('oya-save-v1') || '{}').sound !== false; } catch (e) { return true; } };
let ac = null;
function tone(f = 440, d = .12, type = 'sine', v = .07, when = 0, f2) {
  if (!soundOn()) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); } catch (e) {}
}
const S = {
  click: () => { tone(880, .06, 'triangle', .05); },
  swoop: () => { tone(880, .28, 'sawtooth', .04, 0, 220); },
  ok: () => { tone(660, .1, 'triangle', .07); tone(990, .14, 'triangle', .07, .08); },
  hit: () => { tone(180, .2, 'square', .07, 0, 90); },
  cry: () => { tone(1400, .12, 'square', .035, 0, 900); tone(1200, .16, 'square', .03, .14, 700); },
  star: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, .2, 'triangle', .08, i * .09)); },
  fail: () => { tone(240, .2, 'sawtooth', .05, 0, 140); },
};
const KINDS = {
  dodge: { hint: 'SVEIP UNNA!', cls: 'kdodge', ok: 'Unna! Måka bet i luften.', pts: 45 },
  duck: { hint: 'DUKK!', cls: 'kduck', ok: 'Dukket! Den suset rett over hjelmen.', pts: 55 },
  shield: { hint: 'MATBOKS OPP!', cls: 'kshield', ok: 'Matboksen i været! Den hakket i plasten, ikke i lompa.', pts: 70 },
};
const HIT = [
  'Måka tok en bit av lompa. Sennepen er igjen. Trøst, eller?',
  '«SKRIK!» Den stjal den øverste skiva. Du har brød igjen. Bare brød.',
  'Hjelmen reddet hodet. Lompa reddet den ikke.',
  'Wenche kommer til å merke at det mangler en vaffel.',
];
const OKX = [
  'Den fløy videre mot kaia. Noen andres matboks, sikkert.',
  'Du hører et skuffet måkeskrik. Det er musikk.',
  'HVO later som han ikke så at du kjempet mot en måke. Profesjonelt.',
  '«Mitt!» tenkte måka. «Mitt,» sa matboksen.',
];

const css = `
#maake{position:absolute;inset:0;z-index:30;overflow:hidden;touch-action:none;background:#06121f;font-family:Nunito,system-ui,sans-serif;color:#f3f7fb}
#maake .kview{position:absolute;inset:0 0 34% 0;overflow:hidden;touch-action:none}
#maake .kbg{position:absolute;inset:-6% -4% -10%;background-size:cover;background-position:center 40%;transition:transform 8s linear}
#maake .kbg.walk{transform:scale(1.08) translateY(-2%)}
#maake .kvig{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(5,15,28,.25) 0%,rgba(5,15,28,0) 24%,rgba(8,16,30,.2) 100%)}
#maake .ksnow{position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(2px 2px at 20% 30%,#fff,transparent),radial-gradient(2px 2px at 70% 20%,#fff,transparent),radial-gradient(1.5px 1.5px at 40% 70%,#fff,transparent),radial-gradient(2px 2px at 85% 60%,#fff,transparent);animation:msnow 8s linear infinite;opacity:.7}
@keyframes msnow{to{background-position:16px 180px,-12px 160px,10px 200px,-8px 170px}}
#maake .khud{position:absolute;top:0;left:0;right:0;z-index:12;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:calc(env(safe-area-inset-top) + 8px) calc(env(safe-area-inset-right) + 56px) 6px calc(env(safe-area-inset-left) + 110px)}
#maake:has(.kcard) .khud,#maake:has(.kcard) .kpause{visibility:hidden;pointer-events:none}
#maake .pill{background:rgba(10,24,40,.86);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:5px 9px;font-weight:900;font-size:14px;white-space:nowrap}
#maake .khud .sp{flex:1}
#maake .kroute{flex:none;min-width:0;padding:3px 9px 5px;background:rgba(10,24,40,.55);border:0}
#maake .kroute .rb{height:8px;border-radius:5px;background:rgba(255,255,255,.15);overflow:hidden;margin-top:3px}
#maake .kroute .rb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff8a3d,#ffc94a 60%,#3fd68b);border-radius:5px;transition:width .35s}
#maake .kroute small{display:flex;justify-content:space-between;font-size:9.5px;color:#a9bccd;font-weight:800}
#maake .combo{color:#ffc94a}
#maake .combo.kpc{animation:mpop .35s}
@keyframes mpop{50%{transform:scale(1.35)}}
#maake .kpause{position:absolute;top:calc(env(safe-area-inset-top) + 8px);right:calc(env(safe-area-inset-right) + 8px);z-index:13;width:44px;height:44px;border-radius:14px;background:rgba(10,24,40,.9);border:1px solid rgba(255,255,255,.22);font-size:18px;color:#fff;box-shadow:0 4px 12px rgba(0,0,0,.45)}
#maake .kmebar{position:absolute;left:0;right:0;bottom:0;height:34%;z-index:8;background:linear-gradient(180deg,#0f2244,#081428);border-top:2px solid rgba(255,201,74,.35);display:flex;flex-direction:column;padding:8px 10px calc(env(safe-area-inset-bottom) + 10px);gap:8px}
#maake .khint{text-align:center;font-weight:800;font-size:13.5px;color:#ffc94a;min-height:1.2em;line-height:1.25}
#maake .kctrl{flex:1;display:flex;gap:10px;min-height:0}
#maake .kbtn{flex:1;border-radius:20px;border:3px solid #5cc8ff;background:#0c2a40;color:#fff;font-weight:900;font-size:15px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;touch-action:manipulation}
#maake .kbtn b{font-size:28px;line-height:1}
#maake .kbtn small{font-size:11px;font-weight:800;color:#bfe8ff}
#maake .kbtn.mat{border-color:#ff8a3d;background:#3a2410}
#maake .kbtn.mat small{color:#ffd7b0}
#maake .kbtn.go{background:#1a6a96;box-shadow:0 0 0 4px rgba(92,200,255,.75);animation:murge .55s ease-in-out infinite alternate}
@keyframes murge{to{box-shadow:0 0 0 10px rgba(92,200,255,0);transform:scale(1.03)}}
#maake .kbtn.mat.go{background:#5a3510;box-shadow:0 0 0 4px rgba(255,138,61,.8);animation:murge2 .55s ease-in-out infinite alternate}
@keyframes murge2{to{box-shadow:0 0 0 10px rgba(255,138,61,0)}}
#maake .kbtn:active,#maake .kbtn.on{transform:scale(.96);filter:brightness(1.15)}
#maake .lane{position:absolute;bottom:0;width:28%;height:42%;transform:translateX(-50%);pointer-events:none;z-index:4}
#maake .shad{position:absolute;bottom:6%;width:22%;height:10%;transform:translateX(-50%) scale(.2);border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.65),rgba(0,0,0,0) 70%);opacity:0;z-index:3;pointer-events:none;transition:left .25s}
#maake .shad.on{opacity:1}
#maake .shad.kdodge{box-shadow:0 0 0 3px rgba(255,201,74,.85)}
#maake .shad.kduck{box-shadow:0 0 0 3px rgba(92,200,255,.9)}
#maake .shad.kshield{box-shadow:0 0 0 3px rgba(255,138,61,.95)}
#maake .player{position:absolute;bottom:-4%;width:34%;max-width:200px;transform:translateX(-50%);z-index:6;transition:left .22s ease,transform .2s;pointer-events:none;transform-origin:50% 100%}
#maake .player img{width:100%;height:auto;display:block;filter:drop-shadow(0 12px 16px rgba(0,0,0,.55));animation:mwalk .5s ease-in-out infinite alternate}
@keyframes mwalk{to{transform:translateY(-1.5%)}}
#maake .player.duck{transform:translateX(-50%) scaleY(.62) translateY(18%);transition:transform .12s}
#maake .player.duck img{animation:none}
#maake .player.shield .box{opacity:1;transform:translate(-50%,-10%) rotate(-8deg) scale(1.15)}
#maake .box{position:absolute;left:72%;top:18%;width:28%;opacity:.15;transform:translate(-50%,20%);transition:transform .14s,opacity .14s;filter:drop-shadow(0 4px 6px #000);font-size:42px;line-height:1;text-align:center}
#maake .gull{position:absolute;z-index:7;pointer-events:none;transform:translate(-50%,-50%);transition:none}
#maake .gull img{height:100%;width:auto;display:block;filter:drop-shadow(0 8px 10px rgba(0,0,0,.45))}
#maake .gull.fly img{animation:mflap .28s ease-in-out infinite alternate}
@keyframes mflap{to{transform:rotate(-6deg) translateY(-4%)}}
#maake .tel{position:absolute;left:50%;top:auto;bottom:10%;transform:translateX(-50%);z-index:14;font-weight:900;border-radius:999px;padding:10px 20px;font-size:22px;letter-spacing:.04em;white-space:nowrap;pointer-events:none;animation:mpop .25s ease;box-shadow:0 8px 24px rgba(0,0,0,.45)}
#maake .tel.kdodge{background:rgba(255,201,74,.95);color:#0b1f33}
#maake .tel.kduck{background:rgba(92,200,255,.95);color:#04203a}
#maake .tel.kshield{background:rgba(255,138,61,.95);color:#2a1400}
#maake .kbub{position:absolute;z-index:9;max-width:250px;background:#fff;color:#0b1f33;border-radius:14px;padding:8px 11px;font-weight:800;font-size:13.5px;line-height:1.25;box-shadow:0 6px 18px rgba(0,0,0,.45);pointer-events:none;animation:min .25s ease}
@keyframes min{from{opacity:0;transform:translateY(6px) scale(.9)}}
#maake .kft{position:absolute;z-index:11;font-weight:900;font-size:20px;text-shadow:0 2px 6px #000;pointer-events:none;animation:mft 1.2s ease-out forwards}
@keyframes mft{from{opacity:0;transform:translateY(8px)}20%{opacity:1}to{opacity:0;transform:translateY(-40px)}}
#maake .kcard{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 56px) 18px calc(env(safe-area-inset-bottom) + 12px);background:rgba(4,10,20,.66);animation:min .2s}
#maake .kcard .pn{width:100%;max-width:400px;background:rgba(10,24,40,.97);border:1px solid rgba(255,255,255,.16);border-radius:22px;padding:18px;box-shadow:0 14px 40px rgba(0,0,0,.6);max-height:100%;overflow:hidden;display:flex;flex-direction:column}
#maake .kcard h3{margin:0 0 8px;font-size:22px;text-align:center}
#maake .kcard p{margin:6px 0;font-size:14.5px;line-height:1.4;color:#dce6ef}
#maake .kcard .how{display:grid;grid-template-columns:34px 1fr;gap:6px 8px;align-items:center;font-size:14px;margin:8px 0;overflow:auto}
#maake .kcard .how b{font-size:24px;text-align:center}
#maake .kcard .krow{display:flex;gap:8px;margin-top:12px;flex:none}
#maake .kcard .krow button{flex:1;padding:12px;border-radius:14px;font-weight:900;font-size:15px;background:#ff8a3d;color:#0b1f33;border:0}
#maake .kcard .krow button.sec{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.18)}
#maake .kcard .res{display:flex;gap:8px;justify-content:center;margin:8px 0;flex-wrap:wrap}
#maake .kcard .res div{background:rgba(255,255,255,.07);border-radius:12px;padding:6px 10px;text-align:center;font-weight:900;font-size:18px}
#maake .kcard .res small{display:block;font-size:10.5px;color:#a9bccd}
#maake .kcard .st{text-align:center;font-size:34px;letter-spacing:4px}
#maake.hit .kview{animation:mshake .4s linear}
@keyframes mshake{25%{transform:translate(-8px,3px)}75%{transform:translate(6px,-2px)}}
@media (orientation:landscape) and (max-height:520px){
  #maake .kview{inset:0 0 32% 0}#maake .kmebar{height:32%;padding-top:4px;gap:4px}
  #maake .player{width:16%;max-width:120px;bottom:-8%}
  #maake .kbtn b{font-size:20px}#maake .kbtn{font-size:14px;border-radius:16px}
  #maake .tel{font-size:18px;padding:7px 14px;bottom:6%}
  #maake .kroute{display:none}#maake .khint{font-size:12.5px}
  #maake .kcard .pn{padding:10px 14px}#maake .kcard h3{font-size:18px}
  #maake .kcard p{margin:3px 0;font-size:13px}#maake .kcard .how{font-size:12.5px}
  #maake .gull{ /* keep visible below hud */ }
}
`;

const LANES = [22, 50, 78];
const WAVE = [
  { kinds: ['dodge'], tel: 2.1, dive: 1.15, gap: 1.4 },
  { kinds: ['duck'], tel: 1.9, dive: 1.05, gap: 1.2 },
  { kinds: ['shield'], tel: 1.8, dive: 1.0, gap: 1.1 },
  { kinds: ['dodge', 'duck'], tel: 1.45, dive: .9, gap: .85 },
  { kinds: ['dodge', 'shield', 'duck'], tel: 1.25, dive: .82, gap: .7 },
  { kinds: ['dodge', 'shield', 'duck', 'dodge'], tel: 1.1, dive: .75, gap: .55 },
  { kinds: ['shield', 'duck', 'dodge', 'shield'], tel: 1.0, dive: .7, gap: .45 },
];

function run(opts = {}) {
  return new Promise(resolvePromise => {
    if (!document.getElementById('maakecss')) { const st = document.createElement('style'); st.id = 'maakecss'; st.textContent = css; document.head.appendChild(st); }
    const host = document.getElementById('stage') || document.body;
    const best = +(localStorage.getItem('oya-maake-best') || 0);
    const R = document.createElement('div'); R.id = 'maake';
    R.innerHTML = `<div class="kview">
      <div class="kbg walk" style="background-image:url(${IMG('bg_maake')})"></div>
      <div class="ksnow"></div><div class="kvig"></div>
      <div class="shad" id="mShad"></div>
      <div class="gull hidden" id="mGull"><img alt="" src="${IMG('gull_fly')}"></div>
      <div class="player" id="mMe"><div class="box">🍱</div><img alt="" src="${IMG('p_walk')}"></div>
      <div class="tel hidden" id="mTel"></div>
      </div>
      <button class="kpause" id="kPause" aria-label="Pause">⏸</button>
      <div class="khud"><div class="pill" id="kScore">🏷️ 0</div><div class="pill combo" id="kCombo">x1</div><div class="sp"></div>
      <div class="pill" id="kWave">Bølge 1</div><div class="pill lives" id="kLives">🥪🥪🥪</div></div>
      <div class="kmebar"><div class="kroute pill"><small><span>Brakka</span><span>Rørgata</span><span>Kantina</span></small><div class="rb"><i id="kRoute"></i></div></div>
      <div class="khint" id="kHint">Skyggen under deg vokser når måka stuper.</div>
      <div class="kctrl">
        <button class="kbtn" id="kDukk"><b>⬇️</b>Dukk<small>sveip ned eller trykk</small></button>
        <button class="kbtn mat" id="kMat"><b>🍱</b>Matboks<small>løft mot nebbet</small></button>
      </div></div>`;
    host.appendChild(R);
    const q = s => R.querySelector(s);
    const view = q('.kview'), meEl = q('#mMe'), shad = q('#mShad'), gull = q('#mGull'), telEl = q('#mTel');

    let t = 0, score = 0, combo = 0, lives = 3, paused = true, ended = false, last = 0, raf = 0;
    let lane = 1, duckT = 0, shldT = 0, lock = 0, taught = 0, warnLeft = 1;
    let wave = 0, wi = 0, ev = null, gap = 0.8, dist = 0;
    const GOAL = 7;
    const looking = () => ev && ev.phase === 'dive';
    const mult = () => Math.min(4, 1 + combo * .25);
    let stats = { dodge: 0, duck: 0, shield: 0, hit: 0 };

    const pc = () => { const c = q('#kCombo'); c.classList.remove('kpc'); void c.offsetWidth; c.classList.add('kpc'); };
    function float(txt, c) { const d = document.createElement('div'); d.className = 'kft'; d.textContent = txt; const r = meEl.getBoundingClientRect(), rr = R.getBoundingClientRect(); d.style.left = (r.left - rr.left + r.width / 2 - 40) + 'px'; d.style.top = (r.top - rr.top - 8) + 'px'; if (c) d.style.color = c; R.appendChild(d); setTimeout(() => d.remove(), 1200); }
    function bubble(txt) { R.querySelectorAll('.kbub').forEach(b => b.remove()); if (!txt) return; const b = document.createElement('div'); b.className = 'kbub'; b.textContent = txt; R.appendChild(b); const rr = R.getBoundingClientRect(), er = meEl.getBoundingClientRect(); b.style.left = Math.max(8, Math.min(rr.width - 258, er.left - rr.left - 20)) + 'px'; b.style.top = Math.max(54, er.top - rr.top - 56) + 'px'; }
    function hint(txt) { q('#kHint').textContent = txt || ''; }
    function card(html) { const c = document.createElement('div'); c.className = 'kcard'; c.innerHTML = `<div class="pn">${html}</div>`; R.appendChild(c); return c; }
    function setLane(i) { if (ended || paused || duckT > 0) return; i = Math.max(0, Math.min(2, i)); if (i === lane) return; lane = i; S.click(); place(); }
    function place() {
      meEl.style.left = LANES[lane] + '%';
      meEl.classList.toggle('duck', duckT > 0);
      meEl.classList.toggle('shield', shldT > 0);
      q('#kDukk').classList.toggle('on', duckT > 0);
      q('#kMat').classList.toggle('on', shldT > 0);
    }
    function upd() {
      q('#kScore').textContent = '🏷️ ' + Math.floor(score);
      q('#kCombo').textContent = 'x' + mult().toFixed(2).replace(/\.?0+$/, '');
      q('#kLives').textContent = '🥪'.repeat(lives) + '▫️'.repeat(3 - lives);
      q('#kWave').textContent = 'Bølge ' + Math.min(GOAL, wave + 1) + '/' + GOAL;
      q('#kRoute').style.width = Math.min(100, (dist / GOAL) * 100) + '%';
      if (ev && ev.phase !== 'gone') {
        const K = KINDS[ev.kind];
        q('#kDukk').classList.toggle('go', ev.kind === 'duck');
        q('#kMat').classList.toggle('go', ev.kind === 'shield');
      } else { q('#kDukk').classList.remove('go'); q('#kMat').classList.remove('go'); }
    }
    function startEv(kind, tel, dive) {
      ev = { kind, phase: 'tel', time: 0, tel, dive, lane: evLane(kind), fromX: 18 + Math.random() * 64, fromY: 22 + Math.random() * 16 };
      if (kind === 'duck') ev.lane = lane; // low swoop at you
      S.cry();
      const K = KINDS[kind];
      telEl.className = 'tel ' + K.cls; telEl.textContent = K.hint; telEl.classList.remove('hidden');
      shad.className = 'shad on ' + K.cls;
      shad.style.left = (kind === 'duck' ? LANES[lane] : LANES[ev.lane]) + '%';
      shad.style.transform = 'translateX(-50%) scale(.35)';
      gull.classList.remove('hidden'); gull.className = 'gull fly';
      gull.querySelector('img').src = IMG(Math.random() < .5 ? 'gull_fly' : 'gull_fly_r');
      hint(kind === 'dodge' ? 'Skyggen vokser i den fila – sveip til siden!' : kind === 'duck' ? 'Den kommer lavt! Trykk Dukk.' : 'Den går for matboksen! Løft den!');
      drawGull(0);
    }
    function evLane(kind) {
      if (kind === 'duck') return lane;
      // prefer player's lane, sometimes a neighbour (readable, not cheap)
      if (Math.random() < .7) return lane;
      return Math.max(0, Math.min(2, lane + (Math.random() < .5 ? -1 : 1)));
    }
    function drawGull(p) {
      // p 0..1 during tel: circling above, p 0..1 during dive: stoop to impact
      const Lx = ev.kind === 'duck' ? LANES[lane] : LANES[ev.lane];
      if (ev.phase === 'tel') {
        const x = ev.fromX + Math.sin(ev.time * 6) * 6;
        const y = ev.fromY + Math.cos(ev.time * 5) * 3;
        gull.style.left = x + '%'; gull.style.top = y + '%'; gull.style.height = '14%';
        const sc = 0.35 + p * 1.4;
        shad.style.left = Lx + '%';
        shad.style.transform = `translateX(-50%) scale(${sc})`;
      } else if (ev.phase === 'dive') {
        const e = p * p;
        gull.style.left = (ev.fromX + (Lx - ev.fromX) * e) + '%';
        gull.style.top = (ev.fromY + (72 - ev.fromY) * e) + '%';
        gull.style.height = (14 + e * 28) + '%';
        shad.style.left = Lx + '%';
        shad.style.transform = `translateX(-50%) scale(${1.75 + e})`;
      }
    }
    function beginDive() {
      ev.phase = 'dive'; ev.time = 0;
      gull.className = 'gull dive';
      gull.querySelector('img').src = IMG('gull_dive');
      S.swoop();
    }
    function resolve() {
      const need = ev.kind;
      let ok = false;
      if (need === 'dodge') ok = lane !== ev.lane;
      else if (need === 'duck') ok = duckT > 0;
      else if (need === 'shield') ok = shldT > 0 || lane !== ev.lane;
      telEl.classList.add('hidden');
      shad.className = 'shad';
      if (ok) {
        const pts = Math.round(KINDS[need].pts * (need === 'shield' && shldT > 0 ? 1 : need === 'shield' ? .7 : 1) * mult());
        score += pts; combo++; stats[need]++; pc(); S.ok();
        float((need === 'shield' && shldT > 0 ? 'Matboks! +' : need === 'duck' ? 'Dukk! +' : 'Unna! +') + pts, '#3fd68b');
        bubble(rnd(need === 'shield' ? [KINDS.shield.ok, ...OKX] : [KINDS[need].ok, ...OKX]));
        if (taught < 3) taught++;
      } else {
        const grace = warnLeft > 0 && wave === 0;
        if (grace) { warnLeft--; S.fail(); float('Nesten!', '#ffc94a'); bubble('Nesten! Den pustet deg i nakken. Prøv igjen – sveip ut av skyggen.'); hint('Ingen lompe tapt. Sveip til siden når skyggen vokser.'); }
        else {
          lives--; stats.hit++; combo = 0; pc(); S.hit();
          R.classList.add('hit'); setTimeout(() => R.classList.remove('hit'), 400);
          float('Lompa!', '#ff8a3d'); bubble(rnd(HIT));
          hint(lives > 0 ? (rnd(HIT) + ' ' + lives + ' matpakke' + (lives > 1 ? 'r' : '') + ' igjen.') : 'Matboksen er tom.');
        }
      }
      ev.phase = 'gone'; ev.time = 0;
      // fly off
      upd();
      if (lives <= 0) { ev = null; return finish(false); }
    }

    function maybeSpawn() {
      if (ev || ended || paused) return;
      const W = WAVE[Math.min(WAVE.length - 1, wave)];
      if (wi >= W.kinds.length) {
        wi = 0; wave++; dist = wave;
        if (wave >= GOAL) return finish(true);
        gap = 1.1; hint('Bølge ' + (wave + 1) + '! Måkene har fått smaken.');
        return;
      }
      const kind = (wave === 0 && wi === 0 && taught === 0) ? 'dodge' : W.kinds[wi];
      wi++;
      startEv(kind, W.tel, W.dive);
    }

    function holdFor(fallback) {
      if (ev && (ev.phase === 'tel' || ev.phase === 'dive')) {
        const left = ev.phase === 'tel' ? (ev.tel - ev.time + ev.dive) : (ev.dive - ev.time);
        return Math.max(fallback, left + .25);
      }
      return fallback;
    }
    function tryDuck(e) { if (e) e.preventDefault(); if (paused || ended) return; duckT = holdFor(.7); shldT = 0; place(); S.click(); }
    function tryMat(e) { if (e) e.preventDefault(); if (paused || ended) return; shldT = holdFor(.8); duckT = 0; place(); S.click(); }

    q('#kDukk').addEventListener('pointerdown', tryDuck);
    q('#kMat').addEventListener('pointerdown', tryMat);
    let sx = null, sy = 0;
    view.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
    view.addEventListener('pointercancel', () => { sx = null; });
    view.addEventListener('pointerup', e => {
      if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dy) > 36 && dy > Math.abs(dx)) return tryDuck();
      if (Math.abs(dy) > 36 && -dy > Math.abs(dx)) return tryMat();
      if (Math.abs(dx) > 30) return setLane(lane + (dx > 0 ? 1 : -1));
    });
    const kd = e => {
      if (e.repeat) return;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); setLane(lane - 1); }
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); setLane(lane + 1); }
      else if (e.code === 'ArrowDown' || e.code === 'KeyX' || e.code === 'KeyS') { e.preventDefault(); tryDuck(); }
      else if (e.code === 'Space' || e.code === 'KeyM' || e.code === 'ArrowUp') { e.preventDefault(); tryMat(); }
      else if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); if (!paused && !ended) pauseCard(); }
    };
    addEventListener('keydown', kd);

    const NAV = window.OyaNav || { set() {}, ask(a, y) { y(); } }; const toMain = () => { location.href = '../index.html'; };
    const LEAVE = 'Vil du forlate måkeangrepet? Matpakka di i denne runden går tapt.';
    const navPlay = () => NAV.set({ compact: true, back: () => finish(true, true), home: toMain, confirm: LEAVE,
      onAsk: () => { paused = true; upd(); }, onCancel: () => { if (!R.querySelector('.kcard') && !ended) { paused = false; last = performance.now(); } } });
    document.addEventListener('visibilitychange', vis);
    function vis() { if (document.hidden && !paused && !ended) pauseCard(); }
    q('#kPause').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (!paused && !ended) pauseCard(); });

    function pauseCard() {
      if (ended || R.querySelector('.kcard')) return;
      paused = true; upd();
      const res = () => { c.remove(); paused = false; last = performance.now(); navPlay(); };
      NAV.set({ compact: true, back: res, backFree: true, home: toMain, confirm: LEAVE, onAsk: () => { paused = true; }, onCancel: () => {} });
      const c = card(`<h3>⏸ Pause</h3><p style="text-align:center">Måkene venter. Lompa òg – hvis den er igjen.</p>
        <div class="krow"><button id="pG">Fortsett ▶</button></div>
        <div class="krow"><button class="sec" id="pQ">Avslutt</button><button class="sec" id="pH">⌂ Hovedmeny</button></div>`);
      c.querySelector('#pG').onclick = res;
      c.querySelector('#pQ').onclick = () => { c.remove(); finish(true, true); };
      c.querySelector('#pH').onclick = () => { NAV.ask(LEAVE, () => { c.remove(); finish(true, true); toMain(); }); };
    }

    function tick(now) {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      if (paused || ended) return;
      t += dt; if (lock > 0) lock -= dt;
      if (duckT > 0) { duckT -= dt; if (duckT <= 0) place(); }
      if (shldT > 0) { shldT -= dt; if (shldT <= 0) place(); }
      if (!ev) { gap -= dt; if (gap <= 0) maybeSpawn(); }
      else {
        ev.time += dt;
        if (ev.phase === 'tel') {
          drawGull(ev.time / ev.tel);
          if (ev.kind === 'duck') shad.style.left = LANES[lane] + '%';
          if (ev.time >= ev.tel) beginDive();
        } else if (ev.phase === 'dive') {
          drawGull(ev.time / ev.dive);
          if (ev.time >= ev.dive) resolve();
        } else if (ev.phase === 'gone') {
          const p = Math.min(1, ev.time / .45);
          gull.style.top = (72 - p * 80) + '%'; gull.style.left = (parseFloat(gull.style.left) + (ev.lane >= 1 ? 1.2 : -1.2)) + '%';
          gull.style.height = (42 - p * 30) + '%';
          if (ev.time > .5) { ev = null; gull.classList.add('hidden'); gap = WAVE[Math.min(WAVE.length - 1, wave)].gap; }
        }
      }
      place(); upd();
    }

    function finish(won, quit) {
      if (ended) return; ended = true; paused = true; cancelAnimationFrame(raf); removeEventListener('keydown', kd); document.removeEventListener('visibilitychange', vis);
      const sc = Math.floor(score);
      const boarded = !quit && lives > 0 && (won || wave >= GOAL);
      const stars = quit ? 0 : !boarded ? (sc >= 200 ? 1 : 0) : (lives === 3 && sc >= 500 ? 3 : lives >= 2 && sc >= 280 ? 3 : lives >= 1 && sc >= 180 ? 2 : 1);
      const nb = sc > best; if (nb && !quit) localStorage.setItem('oya-maake-best', sc);
      const done = () => { R.remove(); resolvePromise(quit ? null : (stars >= 3 ? 1 : stars === 2 ? .8 : boarded ? .55 : .35)); };
      if (quit) return done();
      if (boarded) S.star(); else S.fail();
      const title = boarded ? (stars >= 3 ? 'Lompa er i behold! 🏁' : 'Framme ved kantina! 🥪') : 'Måkene vant i dag 🐦';
      const lead = boarded
        ? (stats.hit === 0 ? 'Ikke en krone av sennep tapt. Wenche nikker anerkjennende. Måkene holder et krisemøte på taket.'
          : lives === 1 ? 'Du kom fram med restene. Det er fortsatt en matpakke. Teknisk sett.'
          : 'Framme! En måke ser etter deg fra takrennen. Du later som du ikke har mer mat.')
        : 'Matboksen er tom, og du står midt i rørgata. En måke takker for måltidet. Wenche har heldigvis mer i kantina.';
      const c = card(`<h3>${title}</h3><div class="st">${[1, 2, 3].map(i => i <= stars ? '⭐' : '☆').join('')}</div><p style="text-align:center">${lead}</p>
        <div class="res"><div>${sc}<small>poeng${nb ? ' · rekord!' : ''}</small></div><div>${stats.dodge + stats.duck + stats.shield}<small>unngått</small></div><div>${stats.hit}<small>bit</small></div><div>${lives}<small>lompe</small></div></div>
        <p style="text-align:center;font-size:12.5px;color:#a9bccd">PS: Ikke mat måkene med vilje. De kan allerede regelverket bedre enn oss.</p><div class="krow"><button id="cEnd">Videre ▶</button></div>`);
      NAV.set({ back: done, home: toMain }); c.querySelector('#cEnd').onclick = done;
    }

    place(); upd();
    const intro = card(`<h3>🐦 Pass på lompa!</h3><p style="text-align:center">Du går fra brakka til kantina med matboksen. På Melkøya er måkene ikke måker. De er luftbårne prosjekttyver.</p>
      <div class="how"><b>👆</b><span><b style="font-size:14px">Sveip ← →</b> på bildet når skyggen vokser i fila di – eller når merket sier «SVEIP UNNA!»</span>
      <b>⬇️</b><span><b style="font-size:14px">Dukk</b> når den kommer lavt. Sveip ned eller trykk knappen.</span>
      <b>🍱</b><span><b style="font-size:14px">Løft matboksen</b> når den går for lompa. Sveip opp eller trykk Matboks.</span>
      <b>🥪</b><span>Tre matpakker. Kombo øker poengene. Sju bølger over rørgata – så er du framme.</span></div>
      <p style="text-align:center;font-size:12px;color:#a9bccd">PC: ← → = side · ↓/X = dukk · mellomrom = matboks · Esc = pause${best ? ` · Rekord: ${best}` : ''}</p>
      <div class="krow"><button class="sec" id="iBack">◀ Tilbake</button><button id="iGo">Ut i rørgata! ▶</button></div>`);
    NAV.set({ back: () => { intro.remove(); finish(false, true); }, home: toMain });
    intro.querySelector('#iGo').onclick = () => { intro.remove(); tone(440, .01, 'sine', .001); paused = false; last = performance.now(); navPlay(); hint('Første måka kretser. Når skyggen vokser: sveip unna!'); };
    intro.querySelector('#iBack').onclick = () => { intro.remove(); finish(false, true); };
    raf = requestAnimationFrame(tick);
    R._debug = () => ({ t, score, combo, lives, wave, wi, lane, duck: duckT > 0, shield: shldT > 0, ev: ev && { kind: ev.kind, phase: ev.phase, lane: ev.lane }, ended, paused, dist, stats: { ...stats } });
    R._force = kind => { if (!ended && !paused) { if (ev) ev = null; startEv(kind || 'dodge', 1.6, 1); } };
    window.__maake = R;
  });
}
window.OyaMaake = { run };
})();
