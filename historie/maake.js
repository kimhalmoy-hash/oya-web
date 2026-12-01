/* Pass på lompa! – sanntid: styr, løp og sving matboksen. window.OyaMaake.run() -> Promise<ratio 0..1|null> */
(() => {
const IMG = n => (window.OYA_IMG && OYA_IMG[n]) || `../img/${n}.webp`;
const rnd = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const soundOn = () => { try { return JSON.parse(localStorage.getItem('oya-save-v1') || '{}').sound !== false; } catch (e) { return true; } };
let ac = null;
function tone(f = 440, d = .12, type = 'sine', v = .07, when = 0, f2) {
  if (!soundOn()) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); } catch (e) {}
}
const S = {
  click: () => tone(880, .06, 'triangle', .05),
  swoop: () => tone(880, .32, 'sawtooth', .045, 0, 180),
  ok: () => { tone(660, .09, 'triangle', .07); tone(990, .12, 'triangle', .07, .07); },
  hit: () => tone(160, .22, 'square', .08, 0, 70),
  swing: () => { tone(320, .08, 'square', .06, 0, 520); tone(700, .1, 'triangle', .05, .05); },
  pick: () => { tone(784, .1, 'sine', .07); tone(1046, .14, 'sine', .06, .08); },
  hide: () => tone(200, .12, 'triangle', .04),
  star: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .2, 'triangle', .08, i * .09)),
  fail: () => tone(240, .22, 'sawtooth', .05, 0, 140),
  boss: () => { tone(110, .35, 'sawtooth', .08, 0, 70); tone(220, .25, 'square', .05, .2, 140); },
};
const HITL = [
  'Måka tok en bit av lompa. Sennepen er igjen. Trøst, eller?',
  '«SKRIK!» Den stjal den øverste skiva. Du har brød igjen. Bare brød.',
  'Hjelmen reddet hodet. Lompa reddet den ikke.',
  'Wenche kommer til å merke at det mangler en vaffel.',
];
const OKL = [
  'Den fløy videre mot kaia. Noen andres matboks, sikkert.',
  'Du hører et skuffet måkeskrik. Det er musikk.',
  '«Mitt!» tenkte måka. «Mitt,» sa matboksen.',
  'Fjær i lufta. Du nikker til den som en kollega.',
];

const css = `
#maake{position:absolute;inset:0;z-index:30;overflow:hidden;touch-action:none;background:#06121f;font-family:Nunito,system-ui,sans-serif;color:#f3f7fb;user-select:none}
#maake .kview{position:absolute;inset:0;overflow:hidden;touch-action:none;cursor:pointer}
#maake .kbg{position:absolute;inset:-8% -6% -14%;background-size:cover;background-position:center 42%;transform-origin:50% 70%;will-change:transform}
#maake .kvig{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(5,15,28,.28) 0%,rgba(5,15,28,0) 22%,rgba(8,16,30,.15) 100%)}
#maake .ksnow{position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(2px 2px at 20% 30%,#fff,transparent),radial-gradient(2px 2px at 70% 20%,#fff,transparent),radial-gradient(1.5px 1.5px at 40% 70%,#fff,transparent),radial-gradient(2px 2px at 85% 60%,#fff,transparent);animation:msnow 7s linear infinite;opacity:.7}
@keyframes msnow{to{background-position:16px 180px,-12px 160px,10px 200px,-8px 170px}}
#maake .khud{position:absolute;top:0;left:0;right:0;z-index:12;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:calc(env(safe-area-inset-top) + 8px) calc(env(safe-area-inset-right) + 56px) 6px calc(env(safe-area-inset-left) + 110px);pointer-events:none}
#maake:has(.kcard) .khud,#maake:has(.kcard) .kpause{visibility:hidden;pointer-events:none}
#maake .pill{background:rgba(10,24,40,.86);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:5px 9px;font-weight:900;font-size:14px;white-space:nowrap}
#maake .khud .sp{flex:1}
#maake .kroute{flex:1 1 100%;min-width:0;padding:3px 9px 5px}
#maake .kroute .rb{height:8px;border-radius:5px;background:rgba(255,255,255,.15);overflow:hidden;margin-top:3px}
#maake .kroute .rb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff8a3d,#ffc94a 60%,#3fd68b);border-radius:5px}
#maake .kroute small{display:flex;justify-content:space-between;font-size:9.5px;color:#a9bccd;font-weight:800}
#maake .combo{color:#ffc94a}
#maake .combo.kpc{animation:mpop .35s}
@keyframes mpop{50%{transform:scale(1.35)}}
#maake .kpause{position:absolute;top:calc(env(safe-area-inset-top) + 8px);right:calc(env(safe-area-inset-right) + 8px);z-index:13;width:44px;height:44px;border-radius:14px;background:rgba(10,24,40,.9);border:1px solid rgba(255,255,255,.22);font-size:18px;color:#fff;box-shadow:0 4px 12px rgba(0,0,0,.45)}
#maake .khint{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 18px);transform:translateX(-50%);z-index:11;max-width:92%;padding:8px 14px;border-radius:16px;background:rgba(10,24,40,.88);border:1px solid rgba(255,201,74,.45);color:#ffc94a;font-weight:800;font-size:14.5px;text-align:center;pointer-events:none;line-height:1.3}
#maake .khint.off{opacity:0;transition:opacity .4s}
#maake canvas.kfx{position:absolute;inset:0;pointer-events:none;z-index:8}
#maake .player{position:absolute;bottom:2%;width:28%;max-width:200px;transform:translateX(-50%);z-index:6;pointer-events:none;transform-origin:50% 100%;transition:none}
#maake .player img{width:100%;height:auto;display:block;filter:drop-shadow(0 12px 16px rgba(0,0,0,.55));animation:mwalk .45s ease-in-out infinite alternate}
@keyframes mwalk{to{transform:translateY(-1.6%)}}
#maake .player.sprint img{animation-duration:.28s}
#maake .player.hide{transform:translateX(-50%) scale(.9) translateY(8%);filter:brightness(.75)}
#maake .player.hide img{animation:none}
#maake .player.swing .box{opacity:1;transform:translate(-30%,-110%) rotate(-70deg) scale(1.2)}
#maake .box{position:absolute;left:72%;top:22%;width:30%;opacity:.95;transform:translate(-50%,0) rotate(-6deg);transition:transform .12s,opacity .12s;filter:drop-shadow(0 4px 6px #000);font-size:42px;line-height:1;text-align:center;transform-origin:20% 80%}
#maake .player.hide .box{opacity:.2}
#maake .gull{position:absolute;z-index:7;pointer-events:none;transform:translate(-50%,-50%)}
#maake .gull img{height:100%;width:auto;display:block;filter:drop-shadow(0 8px 10px rgba(0,0,0,.45))}
#maake .gull.fly img{animation:mflap .26s ease-in-out infinite alternate}
@keyframes mflap{to{transform:rotate(-7deg) translateY(-4%)}}
#maake .gull.boss img{filter:drop-shadow(0 10px 16px rgba(0,0,0,.55)) saturate(1.15) contrast(1.05)}
#maake .gboss{position:absolute;left:50%;top:-8px;transform:translateX(-50%);background:#ff8a3d;color:#1a0c00;font-weight:900;font-size:10px;padding:2px 7px;border-radius:8px;white-space:nowrap}
#maake .shad{position:absolute;border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.55),rgba(0,0,0,0) 70%);pointer-events:none;z-index:3;transform:translate(-50%,-50%);opacity:.85}
#maake .cover{position:absolute;transform:translate(-50%,0);pointer-events:none;z-index:5;transform-origin:50% 100%;filter:drop-shadow(0 14px 16px rgba(0,0,0,.55))}
#maake .cover .roof{position:absolute;left:-10%;right:-10%;top:0;height:18%;border-radius:3px 3px 1px 1px;background:linear-gradient(180deg,#4a3d2c 0%,#2c2418 40%,#1a140e 100%);box-shadow:inset 0 2px 0 rgba(255,220,160,.15),0 6px 10px rgba(0,0,0,.4);z-index:2}
#maake .cover .roof::after{content:"";position:absolute;left:4%;right:4%;top:35%;height:2px;background:rgba(0,0,0,.35)}
#maake .cover.scaf .pole{position:absolute;bottom:0;width:6%;background:linear-gradient(90deg,#8a7a3a,#5a4a18 40%,#3d320e);top:16%;box-shadow:inset 1px 0 0 rgba(255,220,120,.35),3px 0 0 #2a2208}
#maake .cover.scaf .pole.l{left:12%}
#maake .cover.scaf .pole.r{right:12%}
#maake .cover.scaf .plank{position:absolute;left:2%;right:2%;height:9%;background:linear-gradient(180deg,#6a5133,#3e2e1c);border-top:1px solid rgba(200,160,110,.35);box-shadow:0 3px 0 #1a120a}
#maake .cover.scaf .tag{position:absolute;right:8%;top:22%;width:16%;height:10%;background:#2f6a38;border-radius:1px;box-shadow:0 1px 2px #000;z-index:3}
#maake .cover.cont .body{position:absolute;inset:16% 3% 0;background:linear-gradient(90deg,#7a2a14 0%,#c44a22 8%,#e06a32 18%,#a83818 50%,#d35528 82%,#6a1e0e 100%);border-radius:2px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.4),0 10px 18px rgba(0,0,0,.5);overflow:hidden}
#maake .cover.cont .body::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 7%,rgba(0,0,0,.18) 7% 8%)}
#maake .cover.cont .body::after{content:"C-12";position:absolute;right:8%;top:18%;font:900 11px Nunito,sans-serif;color:rgba(255,230,200,.7);letter-spacing:.04em}
#maake .cover .safe{position:absolute;left:10%;right:10%;bottom:0;height:32%;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.45));pointer-events:none;z-index:1}
#maake .lompe{position:absolute;transform:translate(-50%,0);z-index:4;pointer-events:none;font-size:28px;filter:drop-shadow(0 6px 6px rgba(0,0,0,.5));animation:mlbob 1s ease-in-out infinite alternate}
@keyframes mlbob{to{transform:translate(-50%,-6px)}}
#maake .kbub{position:absolute;z-index:9;max-width:250px;background:#fff;color:#0b1f33;border-radius:14px;padding:8px 11px;font-weight:800;font-size:13.5px;line-height:1.25;box-shadow:0 6px 18px rgba(0,0,0,.45);pointer-events:none;animation:min .25s ease}
@keyframes min{from{opacity:0;transform:translateY(6px) scale(.9)}}
#maake .kft{position:absolute;z-index:11;font-weight:900;font-size:20px;text-shadow:0 2px 6px #000;pointer-events:none;animation:mft 1.1s ease-out forwards}
@keyframes mft{from{opacity:0;transform:translateY(8px)}20%{opacity:1}to{opacity:0;transform:translateY(-46px)}}
#maake .kcard{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 56px) 18px calc(env(safe-area-inset-bottom) + 12px);background:rgba(4,10,20,.66);animation:min .2s}
#maake .kcard .pn{width:100%;max-width:400px;background:rgba(10,24,40,.97);border:1px solid rgba(255,255,255,.16);border-radius:22px;padding:18px;box-shadow:0 14px 40px rgba(0,0,0,.6);max-height:100%;overflow:auto;display:flex;flex-direction:column}
#maake .kcard h3{margin:0 0 8px;font-size:22px;text-align:center}
#maake .kcard p{margin:6px 0;font-size:14.5px;line-height:1.4;color:#dce6ef}
#maake .kcard .how{display:grid;grid-template-columns:34px 1fr;gap:6px 8px;align-items:center;font-size:14px;margin:8px 0}
#maake .kcard .how b{font-size:22px;text-align:center}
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
  #maake .player{width:16%;max-width:120px;bottom:0}
  #maake .box{font-size:28px}
  #maake .khint{font-size:13px;padding:5px 10px;bottom:calc(env(safe-area-inset-bottom) + 8px)}
  #maake .kcard .pn{padding:10px 14px}#maake .kcard h3{font-size:18px}
  #maake .kcard p{margin:3px 0;font-size:13px}#maake .kcard .how{font-size:12.5px}
  #maake .kroute{flex:none;display:none}
  #maake .lompe{font-size:22px}
}
`;

function bez(p0, p1, p2, t) {
  const u = 1 - t;
  return { x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y };
}

function run() {
  return new Promise(resolvePromise => {
    if (!document.getElementById('maakecss')) { const st = document.createElement('style'); st.id = 'maakecss'; st.textContent = css; document.head.appendChild(st); }
    const host = document.getElementById('stage') || document.body;
    const R = document.createElement('div'); R.id = 'maake';
    const best = +localStorage.getItem('oya-maake-best') || 0;
    R.innerHTML = `
      <div class="kview" id="kView">
        <div class="kbg" id="kBg" style="background-image:url('${IMG('bg_maake')}')"></div>
        <div class="ksnow"></div><div class="kvig"></div>
        <canvas class="kfx" id="kFx"></canvas>
        <div id="kWorld"></div>
        <div class="player" id="mMe"><div class="box">🍱</div><img alt="" src="${IMG('p_walk')}"></div>
      </div>
      <button class="kpause" id="kPause" aria-label="Pause">⏸</button>
      <div class="khud"><div class="pill" id="kScore">🏷️ 0</div><div class="pill combo" id="kCombo">x1</div><div class="sp"></div>
      <div class="pill" id="kWave">Mot kantina</div><div class="pill lives" id="kLives">🥪🥪🥪</div>
      <div class="kroute pill"><small><span>Brakka</span><span>Rørgata</span><span>Kantina</span></small><div class="rb"><i id="kRoute"></i></div></div></div>
      <div class="khint" id="kHint">Dra for å styre. Trykk for å svinge matboksen. Hold for å løpe.</div>`;
    host.appendChild(R);
    const q = s => R.querySelector(s);
    const view = q('#kView'), meEl = q('#mMe'), world = q('#kWorld'), fx = q('#kFx'), bgEl = q('#kBg'), hintEl = q('#kHint');
    const ctx = fx.getContext('2d');
    const NAV = window.OyaNav || { set() {}, ask(a, y) { y(); } };
    const toMain = () => { location.href = '../index.html'; };
    const LEAVE = 'Vil du forlate måkeangrepet? Matpakka di i denne runden går tapt.';

    let t = 0, score = 0, combo = 0, lives = 3, paused = true, ended = false, last = 0, raf = 0;
    let px = 50, targetX = 50, vx = 0, sprint = 0, sprintHeld = false, swingT = 0, hide = false, invul = 0, warnLeft = 1;
    let dist = 0, taught = 0, hintT = 5, boss = null, bossIntro = 0;
    let held = false, holdT = 0, p0x = 0, p0y = 0, p0t = 0;
    const WALK = .032, RUN = .062, GOAL = 1;
    let stats = { shoo: 0, hide: 0, pick: 0, hit: 0, sprint: 0 };
    const gulls = [], covers = [], lompes = [], parts = [], arcs = [];

    function card(html) { const c = document.createElement('div'); c.className = 'kcard'; c.innerHTML = `<div class="pn">${html}</div>`; R.appendChild(c); return c; }
    function hint(s, dur = 3.2) { hintEl.textContent = s; hintEl.classList.remove('off'); hintT = dur; }
    function float(txt, col, x, y) {
      const d = document.createElement('div'); d.className = 'kft'; d.textContent = txt; if (col) d.style.color = col;
      const rr = R.getBoundingClientRect(); d.style.left = (x - rr.left - 40) + 'px'; d.style.top = (y - rr.top - 8) + 'px';
      R.appendChild(d); setTimeout(() => d.remove(), 1100);
    }
    function bubble(txt) {
      R.querySelectorAll('.kbub').forEach(b => b.remove());
      const d = document.createElement('div'); d.className = 'kbub'; d.textContent = txt;
      const r = meEl.getBoundingClientRect(), rr = R.getBoundingClientRect();
      d.style.left = (r.left - rr.left + r.width * .55) + 'px'; d.style.top = (r.top - rr.top - 8) + 'px';
      R.appendChild(d); setTimeout(() => d.remove(), 2400);
    }
    function feathers(x, y, n = 10, big = false) {
      for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * (big ? 220 : 140), vy: -40 - Math.random() * 160, rot: Math.random() * 6, vr: (Math.random() - .5) * 8, life: .5 + Math.random() * .6, w: big ? 7 : 4 });
    }
    function shake() { R.classList.remove('hit'); void R.offsetWidth; R.classList.add('hit'); }
    const pc = () => { const c = q('#kCombo'); c.classList.remove('kpc'); void c.offsetWidth; c.classList.add('kpc'); };
    const mult = () => Math.min(4, 1 + combo * .25);
    function size() { const r = view.getBoundingClientRect(); fx.width = r.width; fx.height = r.height; return r; }

    function proj(z) { // z 1 far → 0 at player
      const t = clamp(1 - z, 0, 1.15);
      return { y: 18 + t * 62, sc: 0.18 + t * 0.95, op: z > 1.05 ? 0 : 1 };
    }

    function addCover(kind, x, z) {
      const el = document.createElement('div'); el.className = 'cover ' + (kind === 'cont' ? 'cont' : 'scaf');
      el.innerHTML = kind === 'cont'
        ? `<div class="roof"></div><div class="body"></div><div class="safe"></div>`
        : `<div class="roof"></div><div class="pole l"></div><div class="pole r"></div><div class="plank" style="top:36%"></div><div class="plank" style="top:58%"></div><div class="tag"></div><div class="safe"></div>`;
      world.appendChild(el);
      covers.push({ kind, x, z, w: kind === 'cont' ? 22 : 20, el });
    }
    function addLompe(x, z) {
      const el = document.createElement('div'); el.className = 'lompe'; el.textContent = '🥪'; world.appendChild(el);
      lompes.push({ x, z, el, got: false });
    }
    function addGull(opts = {}) {
      const g = {
        x: opts.x ?? (Math.random() < .5 ? 8 + Math.random() * 16 : 76 + Math.random() * 16),
        y: opts.y ?? (18 + Math.random() * 12),
        state: 'circle', t: 0, cx: 0, cy: 0, ang: Math.random() * 6, rad: 8 + Math.random() * 8,
        side: Math.random() < .5 ? -1 : 1, kind: opts.kind || rnd(['stoop', 'sideL', 'sideR', 'slash']),
        tel: opts.tel ?? (1.3 + Math.random() * .5), dive: opts.dive ?? (1.0 + Math.random() * .35),
        boss: !!opts.boss, hp: opts.hp || 1, inv: 0, el: null, sh: null, path: null, tx: 50
      };
      if (opts.x == null && g.boss) { g.x = 50; g.y = 20; }
      g.cx = g.x; g.cy = g.y;
      const el = document.createElement('div'); el.className = 'gull fly';
      el.innerHTML = `<img alt="" src="${IMG(g.x > 50 ? 'gull_fly_r' : 'gull_fly')}">${g.boss ? '<div class="gboss">🐦 MÅKESJEFEN</div>' : ''}`;
      if (g.boss) el.classList.add('boss');
      const sh = document.createElement('div'); sh.className = 'shad';
      world.appendChild(sh); world.appendChild(el);
      g.el = el; g.sh = sh; gulls.push(g); return g;
    }
    function startDive(g) {
      g.state = 'dive'; g.t = 0;
      const lead = sprintHeld ? 10 : 4;
      g.tx = clamp(px + (targetX - px) * 0.4 + (Math.random() - .5) * lead, 10, 90);
      const p0 = { x: g.x, y: g.y }, p2 = { x: g.tx, y: 78 };
      let p1;
      if (g.kind === 'sideL') p1 = { x: 8 + Math.random() * 18, y: 20 + Math.random() * 20 };
      else if (g.kind === 'sideR') p1 = { x: 74 + Math.random() * 18, y: 20 + Math.random() * 20 };
      else if (g.kind === 'slash') p1 = { x: lerp(p0.x, p2.x, .4), y: 48 };
      else p1 = { x: lerp(p0.x, p2.x, .45) + (Math.random() - .5) * 16, y: Math.min(p0.y, 22) - 6 };
      g.path = { p0, p1, p2 }; g.el.classList.remove('fly');
      g.el.querySelector('img').src = IMG('gull_dive');
      arcs.push({ path: g.path, t: 0, life: g.dive, boss: g.boss });
      S.swoop();
    }
    function shoo(g, pts) {
      g.state = 'flee'; g.t = 0; g.hp -= 1;
      const r = g.el.getBoundingClientRect();
      feathers(r.left + r.width / 2, r.top + r.height / 2, g.boss ? 16 : 9, g.boss);
      if (g.boss && g.hp > 0) {
        g.state = 'circle'; g.inv = .8; g.cx = g.x; g.cy = Math.max(10, g.y - 8);
        g.el.classList.add('fly'); g.el.querySelector('img').src = IMG(g.x > 50 ? 'gull_fly_r' : 'gull_fly');
        combo++; stats.shoo++; score += pts; pc(); S.ok();
        float('TRFF! ' + g.hp + ' igjen', '#ffc94a', r.left, r.top);
        return;
      }
      combo++; stats.shoo++; const got = Math.round(pts * mult()); score += got; pc(); S.ok();
      float((g.boss ? 'Sjefen trakk! +' : 'Shoo! +') + got, '#3fd68b', r.left, r.top);
      if (!g.boss && Math.random() < .45) bubble(rnd(OKL));
    }
    function hitPlayer(g) {
      if (invul > 0 || hide) {
        if (hide) { stats.hide++; S.hide(); const r = g.el.getBoundingClientRect(); feathers(r.left, r.top, 6); float('Under tak!', '#5cc8ff', r.left, r.top); }
        g.state = 'flee'; g.t = 0; return;
      }
      if (warnLeft > 0 && !g.boss) {
        warnLeft--; hint('Den tok nesten lompa! Dra unna, skjul deg, eller sving matboksen.');
        g.state = 'flee'; g.t = 0; S.click(); return;
      }
      lives--; stats.hit++; combo = 0; invul = 1.15; shake(); S.hit();
      const r = meEl.getBoundingClientRect(); feathers(r.left + r.width / 2, r.top + 20, 14, true);
      bubble(rnd(HITL));
      float('−🥪', '#ff5a5a', r.left, r.top);
      g.state = 'flee'; g.t = 0;
      if (lives <= 0) finish(false, false);
    }

    function placeWorld(dt) {
      hide = false;
      covers.forEach(c => {
        c.z -= (sprintHeld ? RUN : WALK) * dt * 2.2;
        const p = proj(c.z);
        const w = (c.kind === 'cont' ? 34 : 30) * p.sc;
        c.el.style.left = c.x + '%'; c.el.style.bottom = (100 - p.y - 8) + '%';
        c.el.style.width = w + '%'; c.el.style.height = (w * 1.15) + '%';
        c.el.style.opacity = String(p.op); c.el.style.zIndex = String(4 + Math.round((1 - c.z) * 4));
        if (c.z < 0.16 && c.z > -0.12 && Math.abs(px - c.x) < c.w * 0.7) hide = true;
      });
      for (let i = covers.length - 1; i >= 0; i--) if (covers[i].z < -0.4) { covers[i].el.remove(); covers.splice(i, 1); }
      lompes.forEach(l => {
        if (l.got) return;
        l.z -= (sprintHeld ? RUN : WALK) * dt * 2.2;
        const p = proj(l.z);
        l.el.style.left = l.x + '%'; l.el.style.bottom = (100 - p.y) + '%'; l.el.style.fontSize = (18 + p.sc * 22) + 'px'; l.el.style.opacity = String(p.op);
        if (l.z < 0.18 && l.z > -0.12 && Math.abs(px - l.x) < 14) {
          l.got = true; l.el.remove(); stats.pick++; const got = Math.round(80 * mult()); score += got; S.pick();
          const r = meEl.getBoundingClientRect(); float('Lompe! +' + got, '#ffc94a', r.left, r.top);
        }
      });
      for (let i = lompes.length - 1; i >= 0; i--) if (lompes[i].got || lompes[i].z < -0.4) { lompes[i].el.remove(); lompes.splice(i, 1); }
    }

    function stepGull(g, dt) {
      if (g.inv > 0) g.inv -= dt;
      if (g.state === 'circle') {
        g.ang += dt * (g.boss ? 2.2 : 2.6) * g.side;
        g.x = g.cx + Math.sin(g.ang) * g.rad;
        g.y = g.cy + Math.cos(g.ang * 1.1) * (g.rad * .35);
        g.t += dt;
        if (g.t > g.tel && (!g.boss || bossIntro <= 0)) startDive(g);
      } else if (g.state === 'dive') {
        g.t += dt; const u = clamp(g.t / g.dive, 0, 1);
        const e = u * u * (3 - 2 * u); // smooth
        const p = bez(g.path.p0, g.path.p1, g.path.p2, e);
        g.x = p.x; g.y = p.y;
        if (u >= 1) {
          // impact
          const near = Math.abs(g.tx - px) < (g.boss ? 14 : 11) && g.y > 62;
          const sw = swingT > 0 && Math.abs(g.x - px) < 22 && g.y > 48;
          if (sw && g.inv <= 0) shoo(g, g.boss ? 160 : 70);
          else if (near) hitPlayer(g);
          else { g.state = 'flee'; g.t = 0; }
        }
      } else if (g.state === 'flee') {
        g.t += dt; g.y -= dt * 70; g.x += (g.x >= 50 ? 1 : -1) * dt * 40;
        if (g.t > .7) g.state = 'gone';
      }
      const h = g.boss ? 26 : 16;
      g.el.style.left = g.x + '%'; g.el.style.top = g.y + '%';
      g.el.style.height = (g.state === 'dive' ? h + (g.y / 80) * (g.boss ? 18 : 14) : (g.boss ? 24 : 14)) + '%';
      g.el.style.zIndex = String(g.y > 60 ? 8 : 7);
      g.el.style.opacity = g.state === 'flee' ? String(clamp(1 - g.t * 1.4, 0, 1)) : (g.inv > 0 && (g.inv * 12) % 2 < 1 ? '.55' : '1');
      // shadow at predicted / current ground
      const sx = g.state === 'dive' ? lerp(g.x, g.tx, clamp(g.t / g.dive, 0, 1)) : g.x;
      const sc = g.state === 'dive' ? 0.4 + (g.t / g.dive) * 1.6 : 0.35;
      g.sh.style.left = sx + '%'; g.sh.style.top = '80%';
      g.sh.style.width = (10 * sc * (g.boss ? 1.4 : 1)) + '%'; g.sh.style.height = (4 * sc) + '%';
      g.sh.style.opacity = g.state === 'gone' ? '0' : (g.state === 'dive' ? '.9' : '.35');
    }

    function spawnForDist() {
      // scheduled props
      if (taught >= 2 && !covers.some(c => c._id === 't1') && dist > .1 && dist < .14) { const c = (addCover('scaf', 28, .85), covers[covers.length - 1]); c._id = 't1'; }
      if (dist > .22 && !covers.some(c => c._id === 'c1')) { addCover('cont', 72, 1); covers[covers.length - 1]._id = 'c1'; }
      if (dist > .38 && !covers.some(c => c._id === 'c2')) { addCover('scaf', 22, 1); covers[covers.length - 1]._id = 'c2'; }
      if (dist > .55 && !covers.some(c => c._id === 'c3')) { addCover('cont', 50, 1); covers[covers.length - 1]._id = 'c3'; }
      if (dist > .18 && !lompes.some(l => l._id === 'p1')) { addLompe(62, .9); lompes[lompes.length - 1]._id = 'p1'; }
      if (dist > .42 && !lompes.some(l => l._id === 'p2')) { addLompe(30, 1); lompes[lompes.length - 1]._id = 'p2'; }
      if (dist > .64 && !lompes.some(l => l._id === 'p3')) { addLompe(78, 1); lompes[lompes.length - 1]._id = 'p3'; }
      // regular gulls until boss
      if (!boss && taught >= 1) {
        const active = gulls.filter(g => g.state !== 'gone').length;
        const cap = dist < .25 ? 1 : dist < .45 ? 2 : 3;
        const lastG = Math.max(0, ...gulls.map(g => g._at || 0));
        const gap = dist < .3 ? 2.6 : dist < .5 ? 1.8 : 1.25;
        if (active < cap && (t - lastG) > gap) {
          const g = addGull({ tel: Math.max(.7, 1.5 - dist), dive: Math.max(.7, 1.15 - dist * .3) });
          g._at = t;
        }
      }
      if (!boss && dist >= .78) {
        boss = addGull({ boss: true, x: 50, y: 14, tel: 1.6, dive: 1.15, hp: 3, kind: 'stoop' });
        bossIntro = 2.2; S.boss(); hint('Måkesjefen! Sving når den kommer tett – eller skjul deg under tak.');
        q('#kWave').textContent = '🐦 Måkesjefen';
      }
    }

    function tutorial(dt) {
      if (taught === 0) {
        if (Math.abs(px - 50) > 8 || t > 4) { taught = 1; hint('Trykk for å svinge matboksen når måka kommer tett!'); const g = addGull({ x: 20, y: 14, tel: 1.6, dive: 1.3, kind: 'stoop' }); g.cx = 24; g._at = t; }
      } else if (taught === 1 && t > 8) { taught = 2; hint('Gå under stillaset eller containeren når den stuper!'); }
      else if (taught === 2 && t > 13) { taught = 3; hint('Hold inne for å løpe mot kantina.'); }
      else if (taught === 3 && (sprintHeld || t > 18)) { taught = 4; hint('Framme ved kantina venter Måkesjefen. Lykke til!'); }
    }

    function drawFx(dt) {
      const r = size(), w = r.width, h = r.height;
      ctx.clearRect(0, 0, w, h);
      // dive arcs
      for (let i = arcs.length - 1; i >= 0; i--) {
        const a = arcs[i]; a.t += dt; if (a.t > a.life + .15) { arcs.splice(i, 1); continue; }
        ctx.beginPath(); ctx.setLineDash([8, 7]);
        ctx.strokeStyle = a.boss ? 'rgba(255,138,61,.8)' : 'rgba(255,201,74,.7)';
        ctx.lineWidth = a.boss ? 3.5 : 2.5;
        const N = 18;
        for (let k = 0; k <= N; k++) {
          const p = bez(a.path.p0, a.path.p1, a.path.p2, k / N);
          const x = p.x / 100 * w, y = p.y / 100 * h;
          k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke(); ctx.setLineDash([]);
      }
      // feathers
      parts.forEach(p => {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 280 * dt; p.rot += p.vr * dt; p.life -= dt;
        const a = clamp(p.life * 2, 0, 1);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(240,240,245,${a})`;
        ctx.beginPath(); ctx.ellipse(0, 0, p.w, p.w * 0.4, 0, 0, 7); ctx.fill();
        ctx.restore();
      });
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1);
    }

    function swing() {
      if (ended || paused || swingT > 0 || hide) return;
      swingT = .32; S.swing();
      // hit any close diving/circling gull
      gulls.forEach(g => {
        if (g.state === 'gone' || g.inv > 0) return;
        const close = Math.abs(g.x - px) < 22 && g.y > 42 && g.y < 88;
        if (close && (g.state === 'dive' || g.state === 'circle')) shoo(g, g.boss ? 160 : 55);
      });
    }

    function updHud() {
      q('#kScore').textContent = '🏷️ ' + Math.floor(score);
      q('#kCombo').textContent = 'x' + (Math.round(mult() * 100) / 100);
      q('#kLives').textContent = '🥪'.repeat(Math.max(0, lives)) + (lives <= 0 ? '—' : '');
      q('#kRoute').style.width = (clamp(dist, 0, 1) * 100) + '%';
      if (!boss) q('#kWave').textContent = dist < .33 ? 'Fra brakka' : dist < .66 ? 'Rørgata' : 'Mot kantina';
      meEl.classList.toggle('sprint', sprintHeld);
      meEl.classList.toggle('hide', hide);
      meEl.classList.toggle('swing', swingT > 0);
      meEl.style.left = px + '%';
      meEl.style.transform = `translateX(-50%) ${hide ? 'scale(.9) translateY(8%)' : ''} rotate(${clamp(vx * 0.15, -8, 8)}deg)`;
      const zoom = 1 + dist * 0.1 + (sprintHeld ? .03 : 0);
      bgEl.style.transform = `scale(${zoom}) translate(${(50 - px) * 0.04}%, ${-dist * 4}%)`;
    }

    function tick(now) {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      if (paused || ended) { drawFx(0); return; }
      t += dt; if (invul > 0) invul -= dt; if (swingT > 0) swingT -= dt; if (bossIntro > 0) bossIntro -= dt;
      if (hintT > 0) { hintT -= dt; if (hintT <= 0) hintEl.classList.add('off'); }
      // movement
      if (held) { holdT += dt; sprintHeld = holdT > .18; } else sprintHeld = false;
      if (sprintHeld) stats.sprint += dt;
      const spd = 210; // % per sec toward target
      const prev = px;
      px += (targetX - px) * clamp(spd * dt / 100, 0, 1);
      vx = (px - prev) / Math.max(dt, .001);
      px = clamp(px, 8, 92);
      dist += (sprintHeld ? RUN : WALK) * dt;
      placeWorld(dt);
      tutorial(dt);
      spawnForDist();
      gulls.forEach(g => stepGull(g, dt));
      for (let i = gulls.length - 1; i >= 0; i--) if (gulls[i].state === 'gone') {
        const g = gulls[i];
        const wasBoss = g.boss;
        g.el.remove(); g.sh.remove(); gulls.splice(i, 1);
        if (wasBoss && g.hp <= 0) { boss = null; finish(true, false); }
      }
      // win if reached end and no boss (boss handles finish)
      if (dist >= GOAL && !boss && !gulls.some(g => g.boss)) finish(true, false);
      drawFx(dt); updHud();
    }

    // input
    function ptrPos(e) {
      const r = view.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 };
    }
    view.addEventListener('pointerdown', e => {
      if (paused || ended || e.button) return;
      e.preventDefault(); view.setPointerCapture(e.pointerId);
      const p = ptrPos(e); held = true; holdT = 0; p0x = p.x; p0y = p.y; p0t = t; targetX = p.x;
    });
    view.addEventListener('pointermove', e => {
      if (!held || paused || ended) return;
      const p = ptrPos(e); targetX = p.x;
    });
    function ptrUp(e) {
      if (!held) return; held = false;
      const dur = t - p0t; const p = e && e.clientX != null ? ptrPos(e) : { x: p0x, y: p0y };
      const moved = Math.hypot(p.x - p0x, p.y - p0y);
      if (dur < .2 && moved < 8) swing();
      sprintHeld = false;
    }
    view.addEventListener('pointerup', ptrUp);
    view.addEventListener('pointercancel', ptrUp);
    function kd(e) {
      if (paused || ended) return;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { targetX = clamp(targetX - 10, 8, 92); e.preventDefault(); }
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') { targetX = clamp(targetX + 10, 8, 92); e.preventDefault(); }
      else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { held = true; holdT = 1; e.preventDefault(); }
      else if (e.code === 'Space' || e.code === 'KeyK' || e.code === 'KeyM') { e.preventDefault(); swing(); }
    }
    function ku(e) { if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { held = false; sprintHeld = false; } }
    addEventListener('keydown', kd); addEventListener('keyup', ku);

    const navPlay = () => NAV.set({ compact: true, back: () => finish(true, true), home: toMain, confirm: LEAVE,
      onAsk: () => { paused = true; }, onCancel: () => { if (!R.querySelector('.kcard') && !ended) { paused = false; last = performance.now(); } } });
    document.addEventListener('visibilitychange', vis);
    function vis() { if (document.hidden && !paused && !ended) pauseCard(); }
    q('#kPause').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (!paused && !ended) pauseCard(); });

    function pauseCard() {
      if (ended || R.querySelector('.kcard')) return;
      paused = true;
      const res = () => { c.remove(); paused = false; last = performance.now(); navPlay(); };
      NAV.set({ compact: true, back: res, backFree: true, home: toMain, confirm: LEAVE, onAsk: () => { paused = true; }, onCancel: () => {} });
      const c = card(`<h3>⏸ Pause</h3><p style="text-align:center">Måkene venter. Lompa òg – hvis den er igjen.</p>
        <div class="krow"><button id="pG">Fortsett ▶</button></div>
        <div class="krow"><button class="sec" id="pQ">Avslutt</button><button class="sec" id="pH">⌂ Hovedmeny</button></div>`);
      c.querySelector('#pG').onclick = res;
      c.querySelector('#pQ').onclick = () => { c.remove(); finish(true, true); };
      c.querySelector('#pH').onclick = () => { NAV.ask(LEAVE, () => { c.remove(); finish(true, true); toMain(); }); };
    }

    function finish(won, quit) {
      if (ended) return; ended = true; paused = true; cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', vis);
      const sc = Math.floor(score);
      const boarded = !quit && lives > 0 && won;
      const stars = quit ? 0 : !boarded ? (sc >= 200 ? 1 : 0) : (lives === 3 && sc >= 500 ? 3 : lives >= 2 && sc >= 260 ? 3 : lives >= 1 && sc >= 150 ? 2 : 1);
      const nb = sc > best; if (nb && !quit) localStorage.setItem('oya-maake-best', sc);
      const done = () => { R.remove(); resolvePromise(quit ? null : (stars >= 3 ? 1 : stars === 2 ? .8 : boarded ? .55 : .35)); };
      if (quit) return done();
      if (boarded) S.star(); else S.fail();
      const title = boarded ? (stars >= 3 ? 'Lompa er i behold! 🏁' : 'Framme ved kantina! 🥪') : 'Måkene vant i dag 🐦';
      const lead = boarded
        ? (stats.hit === 0 ? 'Ikke en krone av sennep tapt. Måkesjefen holder krisemøte på taket. Wenche nikker.'
          : lives === 1 ? 'Du kom fram med restene. Det er fortsatt en matpakke. Teknisk sett.'
          : 'Framme! En måke ser etter deg fra takrennen. Du later som du ikke har mer mat.')
        : 'Matboksen er tom, og du står midt i rørgata. En måke takker for måltidet. Wenche har heldigvis mer i kantina.';
      const c = card(`<h3>${title}</h3><div class="st">${[1, 2, 3].map(i => i <= stars ? '⭐' : '☆').join('')}</div><p style="text-align:center">${lead}</p>
        <div class="res"><div>${sc}<small>poeng${nb ? ' · rekord!' : ''}</small></div><div>${stats.shoo}<small>jagd</small></div><div>${stats.pick}<small>lomper</small></div><div>${lives}<small>igjen</small></div></div>
        <p style="text-align:center;font-size:12.5px;color:#a9bccd">PS: Ikke mat måkene med vilje. De kan allerede regelverket bedre enn oss.</p><div class="krow"><button id="cEnd">Videre ▶</button></div>`);
      NAV.set({ back: done, home: toMain }); c.querySelector('#cEnd').onclick = done;
    }

    const intro = card(`<h3>🐦 Pass på lompa!</h3><p style="text-align:center">Du går fra brakka til kantina med matboksen. På Melkøya er måkene ikke måker. De er luftbårne prosjekttyver.</p>
      <div class="how">
      <b>👈👉</b><span><b style="font-size:14px">Dra</b> for å styre fritt over stien.</span>
      <b>👊</b><span><b style="font-size:14px">Trykk</b> for å svinge matboksen og jage måka.</span>
      <b>🏃</b><span><b style="font-size:14px">Hold inne</b> for å løpe. Gå under stillas og containere når de stuper.</span>
      </div>
      <p style="text-align:center;font-size:12.5px;color:#a9bccd">Best: ${best} poeng. Tre lomper. Mot slutten venter Måkesjefen.</p>
      <div class="krow"><button class="sec" id="iBack">◀ Tilbake</button><button id="iGo">Ut i rørgata! ▶</button></div>`);
    NAV.set({ back: () => { intro.remove(); finish(false, true); }, home: toMain });
    intro.querySelector('#iGo').onclick = () => { intro.remove(); tone(440, .01, 'sine', .001); paused = false; last = performance.now(); navPlay(); size(); raf = requestAnimationFrame(tick); hint('Dra til siden for å styre – du går automatisk framover.'); };
    intro.querySelector('#iBack').onclick = () => { intro.remove(); finish(false, true); };

    R._debug = () => ({ t, score, combo, lives, dist, x: px, sprint: sprintHeld, hide, swing: swingT > 0, gulls: gulls.map(g => ({ state: g.state, x: g.x, y: g.y, boss: !!g.boss, hp: g.hp })), covers: covers.length, lompes: lompes.filter(l => !l.got).length, boss: !!boss, ended, paused, taught, stats: { ...stats } });
    R._steer = x => { targetX = clamp(x, 8, 92); };
    R._swing = () => swing();
    R._sprint = on => { if (on) { held = true; holdT = 1; sprintHeld = true; } else { held = false; sprintHeld = false; } };
    R._force = kind => {
      if (ended || paused) return;
      if (kind === 'dive' || kind === 'stoop' || kind === 'sideL' || kind === 'sideR' || kind === 'slash') {
        const g = addGull({ x: kind === 'sideR' ? 86 : kind === 'sideL' ? 12 : 22, y: 12, tel: .4, dive: 1.1, kind: kind === 'dive' ? 'stoop' : kind });
        g.t = 99; startDive(g);
      } else if (kind === 'boss') { dist = Math.max(dist, .78); spawnForDist(); }
      else if (kind === 'lompe') addLompe(px, .06);
      else if (kind === 'cover' || kind === 'scaf' || kind === 'cont') addCover(kind === 'cont' ? 'cont' : 'scaf', px, .2);
    };
    window.__maake = R;
  });
}
window.OyaMaake = { run };
})();
