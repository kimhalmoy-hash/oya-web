/* Setebeltet! – bussen hjem fra skiftet. Hold for å slappe av, trykk for belte. window.OyaBelt.run({trade}) -> Promise<ratio 0..1> */
(() => {
const IMG = n => (window.OYA_IMG && OYA_IMG[n]) || `../img/${n}.webp`;
const PP = (typeof PEOPLE !== 'undefined') ? PEOPLE : {};
const nm = (id, n, r) => ({ n: (PP[id] && PP[id].n) || n, r: (PP[id] && PP[id].r) || r, img: (PP[id] && PP[id].img) || 'n_' + id });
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
  click: () => { tone(1400, .04, 'square', .05); tone(900, .06, 'square', .05, .05); },
  unclick: () => { tone(700, .05, 'square', .04); tone(1100, .05, 'square', .03, .05); },
  step: () => { tone(90, .09, 'triangle', .14); },
  creak: () => { tone(300, .5, 'sawtooth', .025, 0, 520); },
  slurp: () => { tone(500, .25, 'sine', .03, 0, 900); },
  caught: () => { tone(1800, .18, 'square', .04); tone(1800, .5, 'square', .04, .22, 600); },
  dodge: () => { tone(660, .1, 'triangle', .07); tone(990, .16, 'triangle', .07, .08); },
  cool: () => { [784, 988, 1175].forEach((f, i) => tone(f, .14, 'triangle', .06, i * .07)); },
  gull: () => { tone(1500, .18, 'sawtooth', .03, 0, 900); tone(1500, .22, 'sawtooth', .03, .22, 800); },
  brake: () => { tone(220, .6, 'sawtooth', .03, 0, 90); },
  snore: () => { tone(110, .5, 'sawtooth', .012, 0, 80); },
  star: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, .2, 'triangle', .08, i * .09)); },
};

const ACTS = {
  sove: { e: '😴', n: 'Sove', mul: 1.6, hint: 'Mest poeng – men du ser dårligere, og det tar litt tid å våkne.' },
  lompe: { e: '🌭', n: 'Pølse i lompe', mul: 1.25, hint: 'Godt og trygt. Bare litt søl.' },
  mobil: { e: '📱', n: 'Scrolle', mul: 1.0, hint: 'Skjermlyset gjør at du ser speilbildet i vinduet tydelig.' },
  prat: { e: '💬', n: 'Slarve', mul: .8, hint: 'Færre poeng, men sidemannen hvisker «psst!» før sjefen kommer.' },
};

function bosses(trade) {
  const fm = { el: nm('formann_el', 'Bjørnar «Lynet» Hætta', 'Formann elektro'), mek: nm('formann_mek', 'Grete Moen', 'Formann mekanisk'), iso: nm('formann_iso', 'Rune «Stillas-Rune» Johansen', 'Formann ISO') }[trade] || nm('formann_el', 'Bjørnar', 'Formann');
  return [
    { ...nm('hvo', 'Arvid Pedersen', 'Hovedverneombud (HVO)'), w: 3, from: 0, caught: [
      'Nå setter vi oss ned og lager en SJA for setebeltet. Steg 1: Hva kan gå galt? Steg 2: Alt.',
      'Jeg har ikke sint. Jeg er bare … skuffa. Og litt sint. Og jeg har med meg skjema.',
      'Setebeltet er ditt personlige verneutstyr nummer én. Nummer to er hjelmen. Den har du i fanget. Hvorfor?'],
      ok: ['Klikk-klakk! Det er den vakreste lyden på øya.', 'Arvid nikker fornøyd og går videre. Han nynner «Belte på, alle mann».', 'Fint belte. Er det nytt? Det kler deg.'] },
    { ...fm, w: 3, from: 0, caught: [
      'Obligatorisk toolbox talk om belter i morgen kl. 06:15. Du holder den. Med PowerPoint.',
      'Du har akkurat meldt deg frivillig til å telle setebelter på alle bussene. Alle.',
      'Jeg sier ingenting. Jeg skriver det bare i dagboka. Med rød penn.'],
      ok: ['Bra jobba! Du får vindusplass i morgen også.', 'Belte på? Rått. Da kan du sove trygt, du.'] },
    { ...nm('teamlead', 'Mikkel Sara', 'Team lead'), w: 2, from: .15, caught: [
      'RUH registrert. Kategori: «Beltefri i 70». Tiltak: Du leser hele prosedyren høyt. På bussen. I morgen.',
      'Jeg lager et Synergi-avvik. Det får nummer 4711. Det er ditt nå, for alltid.',
      'Vi tar en lessons learned på dette. Du er lessonen.'],
      ok: ['Godt eksempel! Jeg tar et bilde til nyhetsbrevet.', '👍 Grønn observasjon. Du er på tavla i morgen.'] },
    { ...nm('installasjonsleder', 'Heidi Nordvik', 'Installasjonsleder'), w: 2, from: .3, caught: [
      'Jeg ser et forbedringspotensial i beltekulturen. Det blir en lysbildeserie på 47 sider.',
      'Vi stanser hele bussen for en kort sikkerhetsprat. Kort. Tre kvarter.',
      'Interessant. Vi tar det på morgenmøtet. Foran alle. Med bilder.'],
      ok: ['Det er sånn vi bygger sikkerhetskultur – ett klikk om gangen.', 'Heidi smiler og skriver noe positivt i notatboka. Tror du.'] },
    { ...nm('hms', 'Siv Karlsen', 'HMS-rådgiver'), w: 2, from: .2, caught: [
      'Observasjonskort! Jeg har laminert det. Det har glitter.',
      'Dette blir ukas HMS-tema: «Beltet – din beste venn». Du er på plakaten.',
      'Jeg har en brosjyre om dette. Jeg har 400 brosjyrer om dette.'],
      ok: ['Strålende! Du får et refleksbånd. Du har nå 31 refleksbånd.', 'Siv deler ut en klistremerke-stjerne. Den er laminert.'] },
    { ...nm('cm', 'Tor Inge Strand', 'Construction Manager'), w: 1, from: .55, boss: 1, caught: [
      'Jeg innkaller hele øya til sikkerhetsstans. Ikke for din skyld. Jo. For din skyld.',
      'Det finnes bare én Construction Manager på øya. Og han så deg. Uten belte.'],
      ok: ['Construction Manageren nikker. Det skjer kanskje én gang i året. Ta bilde!', 'Han sier ingenting, men gir deg tommel opp. Legendarisk.'] },
  ];
}
const FAKES = [
  { ...nm('sjafor', 'Sjåfør-Svein', 'Bussjåfør'), img: 'n_sjafor', tell: 'steps', w: 2, ok: ['«Bare meg! Har noen sett termosen min?»', '«Slapp av, jeg skulle bare telle hvor mange som sover. Alle.»'], buck: 'Du spente deg fast for bussjåføren. Han er rørt. Han har ikke opplevd det før.' },
  { n: 'Måka', r: 'Ikke leder (trolig)', img: 'n_maake', tell: 'window', w: 2, ok: ['Det var bare måka. Den stjal pommes frites-en til sidemannen. Ingen RUH for det.', 'Måka ser inn, ler, og flyr. Typisk Hammerfest.'], buck: 'Du spente deg fast for en måke. Måka er imponert.' },
  { n: 'Reinen', r: 'Trafikant', img: 'n_rein', tell: 'rein', w: 2, ok: ['En rein i veien! Bussen bremser … og reinen går. Den har ingen interesse for setebeltet ditt.', 'Reinen ser på deg. Reinen dømmer deg ikke. Reinen vil bare krysse veien.'], buck: 'Smart: du spente deg fast før reinen. Reinen er ikke HMS, men den var der først.' },
  { ...nm('betong', 'Kai-Rune Nilsen', 'Formann betong'), tell: 'creak', w: 2, ok: ['Kai-Rune snur seg: «Har noen en snus?» Han er ikke på jakt. Han er bare snusløs.', '«Psst, vet du om kantina har taco i morra?» Viktig info. Ikke farlig.'], buck: 'Kai-Rune ser beltet ditt: «Skal du ut og fly, eller?»' },
  { ...nm('planlegger', 'Magnus «Gantt-Magnus» Myrvold', 'Planlegger'), tell: 'coffee', w: 2, ok: ['«Bussen er 3 minutter bak P6-planen. Jeg har lagt inn et nytt milepælspunkt: «Sove».»', '«Bare drikker kaffe. Og oppdaterer Gantt-diagrammet. På bussen. Som vanlig.»'], buck: 'Du spente deg fast for planleggeren. Han legger det inn som aktivitet i planen: «Belte – 0,5 sek».' },
];
const TELLS = ['steps', 'window', 'creak', 'coffee'];
const TELL_TXT = { steps: 'Tunge fottrinn i midtgangen …', window: 'Et speilbilde i vinduet …', creak: 'Setet foran knirker …', coffee: '☕ Noen står i midtgangen …', rein: 'Noe i veien foran!' };

const css = `
#belt{position:absolute;inset:0;z-index:30;overflow:hidden;touch-action:none;background:#06121f;font-family:Nunito,system-ui,sans-serif;color:#f3f7fb}
#belt .bview{position:absolute;inset:0 0 34% 0;overflow:hidden}
#belt .bbg{position:absolute;inset:-14px;background-size:cover;background-position:center 46%;animation:bsway 3.2s ease-in-out infinite}
#belt.shake .bbg{animation:bshake .5s linear}
@keyframes bsway{0%,100%{transform:translate(0,0) rotate(0)}50%{transform:translate(3px,2px) rotate(.25deg)}}
@keyframes bshake{0%,100%{transform:translate(0)}20%{transform:translate(-9px,4px)}40%{transform:translate(8px,-3px)}60%{transform:translate(-6px,2px)}80%{transform:translate(4px,-1px)}}
#belt .blights{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,transparent 0 6%,rgba(255,190,90,.22) 7%,transparent 10% 90%,rgba(255,190,90,.22) 93%,transparent 94%);background-size:100% 260%;animation:blight 2.4s linear infinite;mix-blend-mode:screen}
@keyframes blight{from{background-position:0 -130%}to{background-position:0 130%}}
#belt .bdark{position:absolute;inset:0;background:radial-gradient(circle at 50% 60%,rgba(0,0,0,.25),rgba(0,0,0,.92));opacity:0;transition:opacity .5s;pointer-events:none;z-index:6}
#belt.sleep .bdark{opacity:.72}
#belt .bhud{position:absolute;top:0;left:0;right:0;z-index:12;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:calc(env(safe-area-inset-top) + 8px) 8px 6px calc(env(safe-area-inset-left) + 110px)}
#belt .bhud .route{margin-left:-102px}
#belt .pill{background:rgba(10,24,40,.86);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:5px 9px;font-weight:900;font-size:14px;white-space:nowrap}
#belt .bx{width:38px;height:38px;border-radius:12px;background:rgba(10,24,40,.86);border:1px solid rgba(255,255,255,.14);font-size:17px;flex:none}
#belt .route{flex:1 1 100%;min-width:0;padding:3px 9px 5px}
#belt .bhud .sp{flex:1}
#belt .route .rb{height:8px;border-radius:5px;background:rgba(255,255,255,.15);overflow:hidden;margin-top:3px}
#belt .route .rb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3fd68b,#ffc94a);border-radius:5px}
#belt .route small{display:flex;justify-content:space-between;font-size:9.5px;color:#a9bccd;font-weight:800}
#belt .combo{color:#ffc94a}
#belt .combo.bpc{animation:bpop .35s}
@keyframes bpop{50%{transform:scale(1.35)}}
#belt .fig{position:absolute;left:50%;top:44%;width:110px;margin-left:-55px;transform-origin:50% 100%;z-index:5;transition:transform .2s;pointer-events:none}
#belt .fig .hd{width:76px;height:76px;margin:0 auto;border-radius:50%;background-size:cover;background-position:center;border:3px solid #ffc94a;box-shadow:0 6px 18px rgba(0,0,0,.6);position:relative;z-index:2}
#belt .fig .bd{width:104px;height:84px;margin:-14px auto 0;border-radius:44px 44px 12px 12px;background:linear-gradient(180deg,transparent 46%,#d8dde2 46% 54%,transparent 54%),linear-gradient(90deg,#e8692a,#ff8a3d 50%,#e8692a);box-shadow:0 8px 20px rgba(0,0,0,.55)}
#belt .fig.hvo .bd{background:linear-gradient(180deg,transparent 46%,#d8dde2 46% 54%,transparent 54%),linear-gradient(90deg,#b9d42a,#e3f04a 50%,#b9d42a)}
#belt .fig .btag{position:absolute;top:-24px;left:50%;transform:translateX(-50%);background:#0b1f33;border:1px solid rgba(255,255,255,.2);border-radius:8px;padding:2px 7px;font-size:11px;font-weight:900;white-space:nowrap}
#belt .fig .eyes{position:absolute;top:22px;right:-8px;font-size:26px;z-index:3;display:none}
#belt .fig.look .eyes{display:block;animation:bpop .4s}
#belt .fig.flip .hd{transform:scaleX(-1)}
#belt .fig .cup{position:absolute;left:-6px;top:58px;font-size:28px;z-index:3}
#belt .ghost{position:absolute;left:3%;top:24%;width:96px;height:96px;border-radius:50%;background-size:cover;opacity:0;filter:blur(1.5px) saturate(.6);mix-blend-mode:screen;transition:opacity .5s;z-index:4;pointer-events:none}
#belt.mobil .ghost{filter:blur(.5px);mix-blend-mode:normal}
#belt .seat{position:absolute;right:9%;top:50%;width:120px;height:120px;z-index:4;pointer-events:none;opacity:0;transform:translateY(30px);transition:opacity .25s,transform .25s}
#belt .seat.wob,#belt .seat.up{opacity:1;transform:none}
#belt .seat .hd{position:absolute;left:22px;top:60px;width:76px;height:76px;border-radius:50%;background-size:cover;border:3px solid #ffc94a;transition:top .35s cubic-bezier(.2,1.4,.4,1)}
#belt .seat .back{position:absolute;left:0;right:0;top:62px;height:70px;border-radius:30px 30px 12px 12px;background:radial-gradient(ellipse at 50% 20%,#3b5799,#1e3061 70%,#15224a);border:2px solid #0c1733;box-shadow:inset 0 0 0 5px rgba(255,255,255,.04),inset 0 -10px 18px rgba(0,0,0,.45),0 8px 16px rgba(0,0,0,.5);z-index:2}
#belt .seat.up .hd{top:-6px}
#belt .seat.wob .back{animation:bwob .25s linear infinite}
@keyframes bwob{50%{transform:rotate(2.5deg)}}
#belt .rein{position:absolute;left:50%;top:21%;width:84px;height:84px;margin-left:-42px;border-radius:50%;background-size:cover;border:3px solid #fff;z-index:4;transform:scale(0);transition:transform .4s cubic-bezier(.2,1.4,.4,1);pointer-events:none}
#belt .rein.on{transform:scale(1)}
#belt .bub{position:absolute;z-index:9;max-width:250px;background:#fff;color:#0b1f33;border-radius:14px;padding:8px 11px;font-weight:800;font-size:13.5px;line-height:1.25;box-shadow:0 6px 18px rgba(0,0,0,.45);pointer-events:none;animation:bin .25s ease}
@keyframes bin{from{opacity:0;transform:translateY(6px) scale(.9)}}
#belt .warn{position:absolute;left:50%;top:15%;transform:translateX(-50%);z-index:9;background:rgba(255,90,90,.92);color:#fff;font-weight:900;border-radius:999px;padding:6px 14px;font-size:14px;white-space:nowrap;animation:bin .2s ease, bblink .5s ease-in-out infinite alternate;pointer-events:none}
#belt .warn.soft{background:rgba(10,24,40,.9);border:1px solid #ffc94a;color:#ffc94a;animation:bin .2s ease}
@keyframes bblink{to{opacity:.65}}
#belt .ft{position:absolute;z-index:11;font-weight:900;font-size:20px;text-shadow:0 2px 6px #000;pointer-events:none;animation:bft 1.3s ease-out forwards}
@keyframes bft{from{opacity:0;transform:translateY(10px) scale(.7)}15%{opacity:1;transform:translateY(0) scale(1.15)}to{opacity:0;transform:translateY(-46px)}}
#belt .me{position:absolute;left:0;right:0;bottom:0;height:34%;z-index:8;background:linear-gradient(180deg,#0f2244,#081428);border-top:2px solid rgba(255,201,74,.35);display:flex;flex-direction:column;padding:8px 10px calc(env(safe-area-inset-bottom) + 10px);gap:8px}
#belt .acts{display:flex;gap:6px}
#belt .act{flex:1;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:4px 2px;font-size:11px;font-weight:800;color:#a9bccd;line-height:1.1}
#belt .act b{display:block;font-size:20px}
#belt .act.on{background:rgba(255,201,74,.18);border-color:#ffc94a;color:#fff}
#belt .ctrl{flex:1;display:flex;gap:10px;min-height:0}
#belt .pad{flex:1.45;position:relative;border-radius:20px;background:linear-gradient(180deg,#2d4a86,#1b2f5a);border:2px solid #0f1d3a;box-shadow:inset 0 -6px 0 rgba(0,0,0,.25);display:flex;align-items:center;gap:10px;padding:8px 12px;touch-action:none;overflow:hidden}
#belt .pad.held{background:linear-gradient(180deg,#3a5fa8,#24407a);box-shadow:inset 0 3px 10px rgba(0,0,0,.35)}
#belt .pad .me-hd{width:62px;height:62px;flex:none;border-radius:50%;background-size:cover;border:3px solid #fff;position:relative}
#belt .pad .strap{position:absolute;left:-12px;top:22px;width:150px;height:16px;background:repeating-linear-gradient(90deg,#3b3f45 0 6px,#50565e 6px 12px);transform:rotate(38deg) scaleX(0);transform-origin:0 50%;transition:transform .22s ease;border-radius:4px;box-shadow:0 2px 4px rgba(0,0,0,.5);z-index:3}
#belt.on .pad .strap{transform:rotate(38deg) scaleX(1)}
#belt .pad .bae{position:absolute;left:48px;top:2px;font-size:26px;z-index:4;transition:transform .2s}
#belt .pad.held .bae{animation:bpop 1s ease-in-out infinite}
#belt .pad .pt{font-weight:900;font-size:15px;line-height:1.15}
#belt .pad .pt small{display:block;font-weight:700;font-size:11.5px;color:#a9bccd}
#belt .meter{position:absolute;left:0;bottom:0;height:5px;background:#3fd68b;width:0;transition:width .15s}
#belt .bbtn{flex:1;border-radius:20px;border:3px solid #ff5a5a;background:#3a1420;color:#fff;font-weight:900;font-size:15px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;touch-action:none;box-shadow:0 0 0 0 rgba(255,90,90,.6)}
#belt .bbtn b{font-size:30px}
#belt.on .bbtn{border-color:#3fd68b;background:#0f3424}
#belt .bbtn.urge{animation:burge .5s ease-in-out infinite alternate}
@keyframes burge{to{box-shadow:0 0 0 10px rgba(255,90,90,0)}}
#belt .bcard{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(4,10,20,.66);animation:bin .2s}
#belt .bcard .pn{width:100%;max-width:400px;background:rgba(10,24,40,.97);border:1px solid rgba(255,255,255,.16);border-radius:22px;padding:18px;box-shadow:0 14px 40px rgba(0,0,0,.6);max-height:100%;overflow:auto}
#belt .bcard h3{margin:0 0 8px;font-size:22px;text-align:center}
#belt .bcard p{margin:6px 0;font-size:14.5px;line-height:1.4;color:#dce6ef}
#belt .bcard .who{display:flex;gap:12px;align-items:center;margin:6px 0 8px}
#belt .bcard .who div{width:70px;height:70px;border-radius:50%;background-size:cover;border:3px solid #ff5a5a;flex:none}
#belt .bcard .who b{display:block;font-size:16px}#belt .bcard .who small{color:#ffc94a;font-weight:800}
#belt .bcard .q{background:#fff;color:#0b1f33;border-radius:14px;padding:10px 12px;font-weight:800;font-size:15px;line-height:1.35}
#belt .bcard .stamp{display:inline-block;transform:rotate(-8deg);border:3px solid #ff5a5a;color:#ff5a5a;border-radius:8px;padding:2px 10px;font-weight:900;letter-spacing:1px;margin:8px auto 0}
#belt .bcard .brow{display:flex;gap:8px;margin-top:12px}
#belt .bcard .brow button{flex:1;padding:12px;border-radius:14px;font-weight:900;font-size:15px;background:#ff8a3d;color:#0b1f33}
#belt .bcard .brow button.sec{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.18)}
#belt .bcard .how{display:grid;grid-template-columns:34px 1fr;gap:6px 8px;align-items:center;font-size:14px;margin:8px 0}
#belt .bcard .how b{font-size:24px;text-align:center}
#belt .bcard .res{display:flex;gap:8px;justify-content:center;margin:8px 0}
#belt .bcard .res div{background:rgba(255,255,255,.07);border-radius:12px;padding:6px 10px;text-align:center;font-weight:900;font-size:18px}
#belt .bcard .res small{display:block;font-size:10.5px;color:#a9bccd}
#belt .bcard .st{text-align:center;font-size:34px;letter-spacing:4px}
#belt .lives{letter-spacing:1px}
@media (orientation:landscape) and (max-height:520px){#belt .bview{inset:0 0 40% 0}#belt .me{height:40%;padding-top:5px;gap:5px}#belt .act b{font-size:16px}#belt .act{font-size:10px}#belt .pad .me-hd{width:48px;height:48px}#belt .fig{top:24%;width:90px;margin-left:-45px}#belt .fig .hd{width:58px;height:58px}#belt .fig .bd{width:84px;height:60px}#belt .seat{top:34%}}
`;

function run(opts = {}) {
  return new Promise(resolvePromise => {
    if (!document.getElementById('beltcss')) { const st = document.createElement('style'); st.id = 'beltcss'; st.textContent = css; document.head.appendChild(st); }
    const host = document.getElementById('stage') || document.body;
    const trade = opts.trade || (() => { try { return JSON.parse(localStorage.getItem('oya2') || '{}').trade; } catch (e) { return null; } })() || 'el';
    const meImg = { el: 'p_elektro', mek: 'p_mek', iso: 'p_iso' }[trade] || 'p_elektro';
    const BOSS = bosses(trade);
    const best = +(localStorage.getItem('oya-belt-best') || 0);
    const R = document.createElement('div'); R.id = 'belt';
    R.innerHTML = `<div class="bview"><div class="bbg" style="background-image:url(${IMG('bg_buss')})"></div><div class="blights"></div>
      <div class="ghost"></div><div class="rein" style="background-image:url(${IMG('n_rein')})"></div>
      <div class="seat"><div class="hd"></div><div class="back"></div></div>
      <div class="fig hidden"><div class="btag"></div><div class="hd"></div><div class="bd"></div><div class="eyes">👀</div><div class="cup hidden">☕</div></div>
      <div class="bdark"></div></div>
      <div class="bhud"><div class="pill" id="bScore">0</div><div class="pill combo" id="bCombo">x1</div><div class="sp"></div><div class="pill lives" id="bLives">❤️❤️❤️</div>
      <div class="route pill"><small><span>Melkøya</span><span>Tunnelen</span><span>Hammerfest</span></small><div class="rb"><i id="bRoute"></i></div></div></div>
      <div class="me"><div class="acts">${Object.entries(ACTS).map(([k, a]) => `<button class="act" data-a="${k}"><b>${a.e}</b>${a.n}</button>`).join('')}</div>
      <div class="ctrl"><div class="pad" id="bPad"><div class="me-hd" style="background-image:url(${IMG(meImg)})"></div><div class="strap"></div><div class="bae" id="bAe">😴</div><div class="pt" id="bPt">Hold inne<small>for å slappe av</small></div><div class="meter" id="bMeter"></div></div>
      <button class="bbtn" id="bBelt"><b>🔓</b><span>Belte AV</span></button></div></div>`;
    host.appendChild(R);
    const q = s => R.querySelector(s);
    const view = q('.bview'), fig = q('.fig'), ghost = q('.ghost'), seat = q('.seat'), rein = q('.rein');
    // state
    const TRIP = 80; let t = 0, score = 0, combo = 0, lives = 3, belt = false, held = false, act = 'sove', paused = true, ended = false, chill = 0, beltLock = 0;
    let ev = null, gap = 2.5, last = 0, raf = 0, stats = { dodge: 0, cool: 0, caught: 0, panic: 0 }, firstLeaders = 0;
    const mult = () => Math.min(4, 1 + combo * .25);
    function setAct(k) { act = k; R.querySelectorAll('.act').forEach(b => b.classList.toggle('on', b.dataset.a === k)); q('#bAe').textContent = ACTS[k].e; R.classList.toggle('mobil', k === 'mobil'); upd(); }
    function upd() {
      q('#bScore').textContent = '🏷️ ' + Math.floor(score); q('#bCombo').textContent = 'x' + mult().toFixed(2).replace(/\.?0+$/, '');
      q('#bLives').textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives); q('#bRoute').style.width = Math.min(100, t / TRIP * 100) + '%';
      R.classList.toggle('on', belt); R.classList.toggle('sleep', held && act === 'sove' && !belt);
      const b = q('#bBelt'); b.querySelector('b').textContent = belt ? '🔒' : '🔓'; b.querySelector('span').textContent = belt ? 'Belte PÅ' : 'Belte AV';
      q('#bPad').classList.toggle('held', held); q('#bPt').innerHTML = held ? (belt ? 'Beltet gnager …<small>bare litt poeng</small>' : ACTS[act].n + ' …<small>slipp for å følge med</small>') : 'Hold inne<small>for å slappe av</small>';
    }
    function float(txt, x, y, c) { const d = document.createElement('div'); d.className = 'ft'; d.textContent = txt; d.style.left = x + 'px'; d.style.top = y + 'px'; if (c) d.style.color = c; R.appendChild(d); setTimeout(() => d.remove(), 1300); }
    function bubble(txt, el, dy = -10) { R.querySelectorAll('.bub').forEach(b => b.remove()); if (!txt) return; const b = document.createElement('div'); b.className = 'bub'; b.textContent = txt; R.appendChild(b);
      const rr = R.getBoundingClientRect(), er = (el || view).getBoundingClientRect(); const x = Math.max(8, Math.min(rr.width - 258, er.left - rr.left + er.width / 2 - 120)); b.style.left = x + 'px'; b.style.top = Math.max(54, er.top - rr.top + dy - 46) + 'px'; return b; }
    function warn(txt, soft) { R.querySelectorAll('.warn').forEach(b => b.remove()); if (!txt) return; const w = document.createElement('div'); w.className = 'warn' + (soft ? ' soft' : ''); w.textContent = txt; view.appendChild(w); }
    function toggleBelt() {
      if (paused || ended) return; if (beltLock > 0) return;
      const wake = held && act === 'sove' && !belt ? .35 : 0; // waking up takes a moment
      const doit = () => { belt = !belt; belt ? S.click() : S.unclick(); if (belt && !(ev && ev.phase !== 'gone')) stats.panic++; const r = q('#bBelt').getBoundingClientRect(), rr = R.getBoundingClientRect(); float(belt ? 'KLIKK!' : 'klakk', r.left - rr.left + r.width / 2 - 30, r.top - rr.top - 10, belt ? '#3fd68b' : '#ffc94a'); upd(); };
      if (wake) { beltLock = wake; float('*gjesp*', 20, R.clientHeight * .6); setTimeout(doit, wake * 1000); } else doit();
    }
    // input
    const pad = q('#bPad');
    const down = e => { e.preventDefault(); if (paused) return; held = true; if (ac && ac.state === 'suspended') ac.resume(); upd(); };
    const up = e => { held = false; upd(); };
    pad.addEventListener('pointerdown', down); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => pad.addEventListener(n, up));
    q('#bBelt').addEventListener('pointerdown', e => { e.preventDefault(); toggleBelt(); });
    R.querySelectorAll('.act').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); setAct(b.dataset.a); tone(660, .05, 'triangle', .05); }));
    const kd = e => { if (e.repeat) return; if (e.code === 'Space') { e.preventDefault(); down(e); } else if (e.code === 'KeyB' || e.code === 'Enter' || e.code === 'ArrowUp') { e.preventDefault(); toggleBelt(); } else if (/Digit[1-4]/.test(e.code)) setAct(Object.keys(ACTS)[+e.code.slice(5) - 1]); };
    const ku = e => { if (e.code === 'Space') up(e); };
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    const NAV = window.OyaNav || { set() {}, ask(a, y) { y(); } }; const toMain = () => { location.href = '../index.html'; };
    const navPlay = () => NAV.set({ compact: true, back: () => finish(true), home: toMain, confirm: 'Vil du gå av bussen? Poengene på denne turen går tapt.',
      onAsk: () => { paused = true; held = false; upd(); }, onCancel: () => { if (!R.querySelector('.bcard') && !ended) { paused = false; last = performance.now(); } } });
    const vis = () => { if (document.hidden && !paused && !ended) pauseCard(); }; document.addEventListener('visibilitychange', vis);

    // events
    function pickWeighted(list) { const tot = list.reduce((s, x) => s + x.w, 0); let r = Math.random() * tot; for (const x of list) { r -= x.w; if (r <= 0) return x; } return list[0]; }
    function spawn() {
      const d = t / TRIP; const fakeP = firstLeaders < 2 ? 0 : lerp(.22, .42, d);
      const fake = Math.random() < fakeP; let who, tell;
      if (fake) { who = pickWeighted(FAKES); tell = who.tell; } else { who = pickWeighted(BOSS.filter(b => d >= b.from)); tell = rnd(TELLS); firstLeaders++; }
      const tellT = lerp(2.5, 1.05, d) * (0.85 + Math.random() * .3) + (act === 'prat' && held ? .6 : 0);
      ev = { who, tell, fake, phase: 'tell', time: 0, tellT, checkT: lerp(1.3, 1.0, d), again: !fake && d > .35 && Math.random() < lerp(.15, .4, d), steps: 0 };
      startTell(ev);
    }
    function startTell(e) {
      const w = e.who; const soft = held && act === 'sove' && !belt;
      if (e.tell === 'steps' || e.tell === 'coffee') { fig.className = 'fig' + (w.img === 'n_hvo' ? ' hvo' : ''); fig.querySelector('.hd').style.backgroundImage = `url(${IMG(w.img)})`; fig.querySelector('.btag').textContent = soft ? '???' : w.r; fig.querySelector('.cup').classList.toggle('hidden', e.tell !== 'coffee'); figPos(0, e.tell); }
      if (e.tell === 'window') { ghost.style.backgroundImage = `url(${IMG(w.img)})`; ghost.style.opacity = soft ? .12 : (act === 'mobil' ? .55 : .3); }
      if (e.tell === 'creak') { seat.querySelector('.hd').style.backgroundImage = `url(${IMG(w.img)})`; seat.className = 'seat wob'; S.creak(); }
      if (e.tell === 'rein') { rein.classList.add('on'); S.brake(); R.classList.add('shake'); setTimeout(() => R.classList.remove('shake'), 520); }
      if (e.tell === 'coffee') { S.slurp(); bubble('«Jeg bare drikker kaffe, jeg …» ☕', fig); }
      warn((soft ? '💤 ' : '') + TELL_TXT[e.tell], e.fake && e.tell === 'rein');
      if (act === 'prat' && held && !belt && !e.fake) setTimeout(() => { if (ev === e && e.phase === 'tell') bubble('Sidemannen: «Psst! Sjefen!» 🤫', pad, -6); }, 120);
      if (!belt) q('#bBelt').classList.add('urge');
    }
    function figPos(p, tell) { // p 0..1 approach
      const s = tell === 'coffee' ? .78 : lerp(.42, 1, p); const top = tell === 'coffee' ? 44 : lerp(30, 52, p);
      fig.style.top = top + '%'; fig.style.transform = `scale(${s})`; }
    function startCheck(e) {
      e.phase = 'check'; e.time = 0; q('#bBelt').classList.remove('urge');
      const w = e.who;
      if (e.tell === 'steps' || e.tell === 'coffee') { fig.classList.add('look'); if (e.tell === 'coffee') fig.classList.add('flip'); fig.querySelector('.btag').textContent = w.r; }
      if (e.tell === 'window') { ghost.style.opacity = 0; fig.className = 'fig look' + (w.img === 'n_hvo' ? ' hvo' : ''); fig.querySelector('.hd').style.backgroundImage = `url(${IMG(w.img)})`; fig.querySelector('.btag').textContent = w.r; fig.querySelector('.cup').classList.add('hidden'); figPos(1, 'steps'); if (w.img === 'n_maake') S.gull(); }
      if (e.tell === 'creak') { seat.className = 'seat up'; }
      warn(e.fake ? '' : '👀 ' + w.n.split(' ')[0] + ' ser din vei!');
      if (!e.fake) bubble(rnd(['Hmm …', 'Sååå …', 'Hei, hei …', 'Alle har det fint her bak?', 'Bare en kjapp runde …']), e.tell === 'creak' ? seat : fig);
    }
    function settle(e, caught) {
      e.phase = 'leave'; e.time = 0; warn(''); const w = e.who; const tgt = e.tell === 'creak' ? seat : e.tell === 'rein' ? rein : fig;
      const rr = R.getBoundingClientRect(), tr = tgt.getBoundingClientRect(); const fx = tr.left - rr.left + tr.width / 2 - 40, fy = tr.top - rr.top;
      if (e.fake) {
        if (belt) { bubble(w.buck, tgt); float('😅', fx, fy); }
        else { const pts = Math.round(30 * mult()); score += pts; combo++; stats.cool++; S.cool(); bubble(rnd(w.ok), tgt); float('Iskald! 🧊 +' + pts, fx, fy, '#5cc8ff'); pc(); }
        if (w.img === 'n_maake' && e.tell === 'window') {}
        return;
      }
      if (!caught) { const pts = Math.round(50 * mult()); score += pts; combo++; stats.dodge++; S.dodge(); bubble(rnd(w.ok), tgt); float('Klarert! +' + pts, fx, fy, '#3fd68b'); pc(); return; }
      stats.caught++; lives--; combo = 0; S.caught(); held = false; upd(); bubble('');
      paused = true; const extra = act === 'lompe' ? ' …og hvorfor er det lompesmuler på vernebrillene?' : act === 'sove' ? ' …og du har sikkel på refleksvesten.' : act === 'mobil' ? ' …og legg vekk TikTok, vi er i 70 km/t.' : '';
      const c = card(`<h3>🚨 Tatt uten belte!</h3><div class="who"><div style="background-image:url(${IMG(w.img)})"></div><span><b>${w.n}</b><small>${w.r}</small></span></div><div class="q">«${rnd(w.caught)}${extra}»</div>
        <div style="text-align:center"><span class="stamp">${rnd(['RUH REGISTRERT', 'SJA PÅKREVD', 'TOOLBOX TALK 06:15', 'OBSERVASJONSKORT', 'AVVIK #4711'])}</span></div>
        <p style="text-align:center">${lives > 0 ? `${'❤️'.repeat(lives)} igjen – spenn deg fast neste gang!` : 'Tre RUH-er! Bussen snur og kjører deg rett på HMS-kurs.'}</p><div class="brow"><button id="cGo">${lives > 0 ? 'Videre ▶' : 'Se resultat'}</button></div>`);
      c.querySelector('#cGo').onclick = () => { c.remove(); if (lives <= 0) return finish(); paused = false; last = performance.now(); };
    }
    function pc() { const c = q('#bCombo'); c.classList.remove('bpc'); void c.offsetWidth; c.classList.add('bpc'); upd(); }
    function clearEv() { fig.className = 'fig hidden'; ghost.style.opacity = 0; seat.className = 'seat'; rein.classList.remove('on'); warn(''); ev = null; gap = lerp(3.2, 1.15, t / TRIP) + Math.random() * lerp(1.6, .8, t / TRIP); setTimeout(() => { if (!ev) bubble(''); }, 1100); }
    function card(html) { const c = document.createElement('div'); c.className = 'bcard'; c.innerHTML = `<div class="pn">${html}</div>`; R.appendChild(c); return c; }
    function pauseCard() { paused = true; held = false; upd(); const res = () => { c.remove(); paused = false; last = performance.now(); navPlay(); }; NAV.set({ compact: true, back: res, backFree: true, home: toMain, confirm: 'Vil du gå av bussen? Poengene på denne turen går tapt.' }); const c = card(`<h3>⏸ Pause</h3><p style="text-align:center">Bussen venter. Sjefene òg.</p><div class="brow"><button class="sec" id="pQ">Avslutt</button><button id="pG">Fortsett ▶</button></div>`); c.querySelector('#pG').onclick = res; c.querySelector('#pQ').onclick = () => { c.remove(); finish(true); }; }

    function tick(now) {
      raf = requestAnimationFrame(tick); const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (paused || ended) return;
      t += dt; if (beltLock > 0) beltLock -= dt;
      if (held) { const m = belt ? .2 : ACTS[act].mul * mult(); score += dt * 10 * m; if (!belt) { chill += dt; if (chill >= 5) { chill = 0; combo++; pc(); float('Chill-bonus! 😎', 20, R.clientHeight * .55, '#ffc94a'); } } if (act === 'sove' && !belt && Math.random() < dt * .6) S.snore(); } else chill = Math.max(0, chill - dt * 2);
      q('#bMeter').style.width = (chill / 5 * 100) + '%';
      if (!ev) { gap -= dt; if (gap <= 0 && t < TRIP - 2.5) spawn(); }
      else {
        ev.time += dt;
        if (ev.phase === 'tell') {
          const p = ev.time / ev.tellT; if (ev.tell === 'steps') { figPos(p, 'steps'); const st = Math.floor(p * 5); if (st > ev.steps) { ev.steps = st; S.step(); } }
          if (p >= 1) startCheck(ev);
        } else if (ev.phase === 'check') {
          if (!ev.fake && !belt && ev.time > .18) settle(ev, true);
          else if (ev.time >= ev.checkT) { if (!ev.fake && ev.again) { ev.again = false; ev.phase = 'fake-leave'; ev.time = 0; fig.classList.remove('look'); seat.className = 'seat'; bubble('Ok, ha det bra a!', ev.tell === 'creak' ? seat : fig); warn(''); } else settle(ev, false); }
        } else if (ev.phase === 'fake-leave') {
          if (ev.time > .75) { ev.phase = 'check'; ev.time = 0; if (ev.tell === 'creak') seat.className = 'seat up'; else fig.classList.add('look'); bubble('…forresten! 👀', ev.tell === 'creak' ? seat : fig); warn('👀 Den gamle «snu-seg-igjen»!'); S.creak(); }
        } else if (ev.phase === 'leave') { if (ev.time > 1.0) clearEv(); }
      }
      if (t >= TRIP && (!ev || ev.phase === 'leave')) finish();
      upd();
    }
    function finish(quit) {
      if (ended) return; ended = true; paused = true; cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', vis);
      const sc = Math.floor(score); const arrived = lives > 0 && !quit; const stars = !arrived ? (quit ? 0 : 1) : sc >= 2600 ? 3 : sc >= 1400 ? 2 : 1;
      const nb = sc > best; if (nb && !quit) localStorage.setItem('oya-belt-best', sc);
      const done = () => { R.remove(); resolve_(quit ? null : (stars >= 3 ? 1 : stars === 2 ? .8 : arrived ? .5 : .4)); };
      if (quit) return done();
      S.star();
      const title = arrived ? 'Fremme i Hammerfest! 🏁' : 'Bussen snudde! 🚌↩️';
      const lead = arrived ? (stats.caught === 0 ? 'Null RUH! Arvid vurderer å ramme inn beltet ditt.' : stats.caught === 1 ? 'Én RUH. Formannen sier det er «en læringsmulighet».' : 'To RUH-er. Du har fått en egen mappe hos HMS. Den er tykk.') : 'Tre RUH-er på én tur. Du er nå offisielt øyas mest kjente beltenekter.';
      const c = card(`<h3>${title}</h3><div class="st">${[1, 2, 3].map(i => i <= stars ? '⭐' : '☆').join('')}</div><p style="text-align:center">${lead}</p>
        <div class="res"><div>${sc}<small>poeng${nb ? ' · rekord!' : ''}</small></div><div>${stats.dodge}<small>klarert</small></div><div>${stats.cool}<small>iskald</small></div><div>${stats.caught}<small>RUH</small></div></div>
        <p style="text-align:center;font-size:12.5px;color:#a9bccd">PS: I virkeligheten bruker vi beltet hele turen – også når ingen ser. 🦺</p><div class="brow"><button id="cEnd">Videre ▶</button></div>`);
      NAV.set({ back: done, home: toMain }); c.querySelector('#cEnd').onclick = done;
    }
    const resolve_ = resolvePromise;
    // intro
    setAct('sove'); upd();
    const intro = card(`<h3>🚌 Setebeltet!</h3><p style="text-align:center">Skiftet er over. Bussen fra Melkøya til Hammerfest. Endelig fri … nesten.</p>
      <div class="how"><b>✋</b><span><b style="font-size:14px">Hold inne</b> på setet for å slappe av og samle poeng.</span><b>🔒</b><span><b style="font-size:14px">Trykk</b> på beltet når HVO eller en leder ser din vei.</span><b>👂</b><span>Følg med på fottrinn, speilbilder, knirkende seter og folk som «bare drikker kaffe».</span><b>🐦</b><span>Ikke alt er en sjef. Holder du deg rolig for en måke, får du «Iskald!»-bonus.</span><b>❤️</b><span>Tre liv. Kombo øker poengene. Det blir vanskeligere jo nærmere byen.</span></div>
      <p style="text-align:center;font-size:12px;color:#a9bccd">PC: mellomrom = slappe av · B = belte · 1–4 = aktivitet${best ? ` · Rekord: ${best}` : ''}</p><div class="brow"><button class="sec" id="iBack">◀ Tilbake</button><button id="iGo">Kjør! ▶</button></div>`);
    NAV.set({ back: () => { intro.remove(); finish(true); }, home: toMain });
    intro.querySelector('#iGo').onclick = () => { intro.remove(); tone(440, .01, 'sine', .001); paused = false; last = performance.now(); navPlay(); };
    intro.querySelector('#iBack').onclick = () => { intro.remove(); finish(true); };
    raf = requestAnimationFrame(tick);
    R._debug = () => ({ t, score, combo, lives, belt, held, ev: ev && { phase: ev.phase, fake: ev.fake, tell: ev.tell, who: ev.who.n }, ended, paused });
    window.__belt = R;
  });
}
window.OyaBelt = { run };
})();
