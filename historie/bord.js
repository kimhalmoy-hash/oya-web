/* Først om bord! – den evig lange bussekøen etter skift. Snik og dytt deg fram – uten å bli tatt. window.OyaBord.run({trade}) -> Promise<ratio 0..1|null> */
(() => {
const IMG = n => (window.OYA_IMG && OYA_IMG[n]) || `../img/${n}.webp`;
const PP = (typeof PEOPLE !== 'undefined') ? PEOPLE : {};
const nm = (id, n, r) => ({ id, n: (PP[id] && PP[id].n) || n, r: (PP[id] && PP[id].r) || r, img: (PP[id] && PP[id].img) || 'n_' + id });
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
  click: () => { tone(880, .06, 'triangle', .05); tone(1320, .08, 'triangle', .04, .05); },
  bump: () => { tone(180, .12, 'square', .07, 0, 90); tone(140, .16, 'sawtooth', .04, .04); },
  step: () => { tone(90, .09, 'triangle', .14); },
  caught: () => { tone(1800, .18, 'square', .04); tone(1800, .5, 'square', .04, .22, 600); },
  dodge: () => { tone(660, .1, 'triangle', .07); tone(990, .16, 'triangle', .07, .08); },
  cool: () => { [784, 988, 1175].forEach((f, i) => tone(f, .14, 'triangle', .06, i * .07)); },
  fail: () => { tone(240, .14, 'sawtooth', .05, 0, 140); },
  star: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, .2, 'triangle', .08, i * .09)); },
  door: () => { tone(300, .2, 'square', .05); tone(220, .35, 'triangle', .04, .12); },
  honk: () => { tone(420, .22, 'square', .05); tone(420, .28, 'square', .05, .28); },
};

const DIST = {
  phone: { e: '📱', hint: 'Hen scroller. Nå!' },
  boots: { e: '🥾', hint: 'Broddene må bindes. Igjen.' },
  nordlys: { e: '🌌', hint: 'Nordlyset! Alle ser opp.' },
  kort: { e: '🪪', hint: 'Busskortet er i en av fjorten lommer.' },
  gjespe: { e: '😮', hint: 'Et gjespe så stort at hjelmen sklir.' },
  prat: { e: '💬', hint: 'Forteller om flensen som ikke ville. Del 3 av 7.' },
  lompe: { e: '🌭', hint: 'Kald pølse i lompe. Konsentrasjonen er på sennep.' },
  termos: { e: '☕', hint: 'Heller kaffe med hansker. Det går sakte.' },
  radio: { e: '📻', hint: 'Radioen kaller. Køen står.' },
  snus: { e: '🫣', hint: 'Leter etter siste snusen. Den er i brakka.' },
};
const DKEYS = Object.keys(DIST);
const DIST_LINE = {
  phone: 'Scroller på ferje.info … den er fortsatt innstilt.',
  boots: 'Binder broddene. De var allerede bundet.',
  nordlys: 'Nordlyset! Ingen ser deg. Nesten ingen.',
  kort: 'Busskortet er i den 11. lomma. Eller den 12.',
  gjespe: 'Gjesper så høyt at hjelmen sklir framover.',
  prat: '«…og da sa jeg til flensen, sa jeg …»',
  lompe: 'Kald pølse i lompe. Sennepen tar all oppmerksomhet.',
  termos: 'Heller kaffe med votter. Det går overalt. Saktes.',
  radio: '«Kommer, kommer … nei, jeg er i køen.»',
  snus: 'Leter etter siste snusen. Jakka henger i brakka.',
};

function bosses(trade) {
  const fm = { el: nm('formann_el', 'Bjørnar «Lynet» Hætta', 'Formann elektro'), mek: nm('formann_mek', 'Grete Moen', 'Formann mekanisk'), iso: nm('formann_iso', 'Rune «Stillas-Rune» Johansen', 'Formann ISO') }[trade] || nm('formann_el', 'Bjørnar', 'Formann');
  return [
    { ...nm('hvo', 'Arvid Pedersen', 'Hovedverneombud (HVO)'), w: 3, from: 0, caught: [
      'Køen er også en arbeidsplass. SJA for kø: Steg 1: Stå i kø. Steg 2: Ikke snik. Steg 3: Kaffe.',
      'Jeg er ikke sint. Jeg er bare … skuffa. Og litt sint. Bakerst, venn.',
      'Vi har en køkultur her. Den er lang. Den er tålmodig. Den er bak deg nå.'],
      ok: ['Arvid nikker. Du sto som en påle. Det er også verneutstyr.', '«Bra. Køen er en kø.» Han går videre og nynner.'] },
    { ...fm, w: 3, from: 0, caught: [
      'Bakerst. Og du holder toolbox talk om køkultur i morgen. 06:15. Med kø.',
      'Jeg sier ingenting. Jeg skriver det bare i dagboka. Med rød penn. Og ei lita pil bakover.',
      'Du har akkurat meldt deg frivillig til å telle hvor mange som står i kø. Alle. Hver dag. En uke.'],
      ok: ['Bra jobba. Du sto stille. Det er også fremdrift.', 'Formannen later som hen ikke så at du nesten snek. Profesjonelt.'] },
    { ...nm('teamlead', 'Mikkel Sara', 'Team lead'), w: 2, from: .12, caught: [
      'RUH registrert. Kategori: «Forbikjøring i bussekø». Tiltak: Bakerst. I en uke. Ish.',
      'Jeg lager et Synergi-avvik. Det får nummer 4712. Det er kø-nummeret ditt nå.',
      'Lessons learned: Køen har en rekkefølge. Du er lessonen. Bak.'],
      ok: ['👍 Grønn observasjon: sto i kø. Du er på tavla. I pluss, for en gangs skyld.', 'Mikkel gir deg et lite nikk. Det er som en medalje.'] },
    { ...nm('installasjonsleder', 'Heidi Nordvik', 'Installasjonsleder'), w: 2, from: .25, caught: [
      'Interessant køteknikk. Vi tar det på morgenmøtet. Med PowerPoint. 47 lysbilder. Om kø.',
      'Jeg ser et forbedringspotensial i køkulturen. Det blir en lysbildeserie. Du er slide 2.',
      'Vi stanser hele køen for en kort prat. Kort. Tre kvarter. Bakerst etterpå.'],
      ok: ['Det er sånn vi bygger kultur – ett stille steg om gangen.', 'Heidi smiler og skriver noe. Tror du det er positivt. Tror du.'] },
    { ...nm('hms', 'Siv Karlsen', 'HMS-rådgiver'), w: 2, from: .18, caught: [
      'Observasjonskort! «Snike i kø – din nye hobby». Laminert. Med glitter.',
      'Dette blir ukas HMS-tema: «Køen – din beste venn». Du er på plakaten. Bakerst.',
      'Jeg har en brosjyre om dette. Jeg har 400 brosjyrer om kø. En av dem er din.'],
      ok: ['Strålende! Du får et refleksbånd. Du har nå 32 refleksbånd.', 'Siv deler ut en klistremerke-stjerne. Den er laminert. Den passer på hjelmen.'] },
    { ...nm('cm', 'Tor Inge Strand', 'Construction Manager'), w: 1, from: .5, boss: 1, caught: [
      'Det finnes bare én Construction Manager på øya. Og han så deg. I køen. Som snek. Bakerst.',
      'Jeg innkaller ikke hele øya for dette. Jeg bare ser på deg. Det holder. Bak, takk.'],
      ok: ['Construction Manageren nikker i køen. Det skjer kanskje én gang i året. Ta bilde!', 'Han sier ingenting, men gir deg tommel opp. Legendarisk. Også i kø.'] },
  ];
}
const FAKES = [
  { ...nm('sjafor', 'Sjåfør-Svein', 'Bussjåfør'), img: 'n_sjafor', w: 2, ok: ['«Bare meg! Har noen sett termosen min? Og busskortet? Og nøkkelen?»', '«Slapp av, jeg skulle bare telle hvor mange som sover i køen. Ingen. Enda.»'], freeze: 'Du sto stille for bussjåføren. Han er rørt. Han har ikke opplevd det i en kø før.' },
  { n: 'Måka', r: 'Ikke leder (trolig)', img: 'n_maake', w: 2, ok: ['Det var bare måka. Den stjal lompa til ham foran. Ingen RUH for det.', 'Måka lander på speilet, ser på køen, og ler. Typisk Hammerfest.'], freeze: 'Du sto stille for ei måke. Måka er imponert. Køen er det ikke.' },
  { n: 'Reinen', r: 'Trafikant', img: 'n_rein', w: 2, ok: ['En rein i busslomma! Den krysser køen som om den har AT. Den har ingen interesse for plassen din.', 'Reinen ser på deg. Reinen dømmer deg ikke. Reinen vil bare hjem, den òg.'], freeze: 'Smart: du sto stille for reinen. Reinen er ikke HMS, men den var der først.' },
  { ...nm('betong', 'Kai-Rune Nilsen', 'Formann betong'), w: 2, ok: ['Kai-Rune: «Har noen en snus?» Han er ikke på jakt. Han er bare snusløs.', '«Psst, vet du om kantina har taco i morra?» Viktig info. Ikke en vernerunde.'], freeze: 'Du sto stille for Kai-Rune. «Skal du støpe deg fast, eller?»' },
  { ...nm('planlegger', 'Magnus «Gantt-Magnus» Myrvold', 'Planlegger'), w: 2, ok: ['«Køen er 4 minutter bak P6-planen. Jeg har lagt inn et nytt milepælspunkt: «Stå».»', '«Bare drikker kaffe. Og teller køen mot histogrammet. Som vanlig.»'], freeze: 'Du sto stille for planleggeren. Han legger det inn som aktivitet: «Fryse – 0,5 sek».' },
  { ...nm('kantine', 'Wenche', 'Kantinevert'), w: 1, ok: ['Wenche kommer med restvafler! Køen er plutselig en kafé. Du kan godt smette forbi mens de spiser.', '«Hjertevafler i krise. Køen er en krise. Kort sagt: vafler.»'], freeze: 'Du sto stille for vafler. Respekt. Og litt synd.' },
];
const CROWD = [
  nm('betong2', 'Tobias Eriksen', 'Betongarbeider'),
  nm('betong3', 'Sara Mathisen', 'Armering'),
  nm('brannvakt', 'Ole «Slukkern» Bakke', 'Brannvakt'),
  nm('teamlead_mek', 'Per Inge Sørli', 'Team lead mekanisk'),
  nm('teamlead_iso', 'Kristin Hågensen', 'Team lead ISO'),
  nm('teamlead_el', 'Hanne Mikalsen', 'Team lead elektro'),
  nm('planlegger2', 'Emma Strøm', 'Planlegger (junior)'),
  nm('miljo', 'Sindre Lie', 'Miljørådgiver'),
  nm('kvalitet', 'Marit Aune', 'Kvalitetsingeniør'),
  nm('op_drift', 'Jan Olav Hansen', 'Driftsoperatør'),
  nm('op_hms', 'Ingrid Nilsen', 'HMS-koordinator'),
  nm('mcing', 'Julie Pedersen', 'MC-ingeniør'),
  nm('feltingenior', 'Amina Warsame', 'Feltingeniør'),
  nm('feltingenior2', 'Erik Holm', 'Feltingeniør'),
  nm('formann_ror', 'Geir «Skiftnøkkel» Olsen', 'Formann rør'),
  nm('vakt', 'Roald', 'Portvakt'),
  nm('mc', 'Lene «Punch-Lene» Berg', 'MC-koordinator'),
  nm('sitemgr', 'Lise Hætta', 'Site manager'),
  nm('hmsleder', 'Bente Solli', 'HMS-leder'),
];
const TELL_TXT = { steps: 'Tunge fottrinn langs køen …', vest: 'En gul vest nærmer seg …', kaffe: '☕ Noen kommer med kaffekopp langs rekka …', blokk: 'Noen med ei skriveblokk …' };
const TELLS = ['steps', 'vest', 'kaffe', 'blokk'];
const BACKS = ['c_a', 'c_b', 'c_c', 'c_d', 'c_e', 'c_f', 'c_g'];
const BIG = 'c_big';
const LANES_X = [20, 50, 80];
// background crowd layers (x %, bottom %, height % of view, brightness)
const ROW2 = [10, 26, 42, 58, 74, 90].map((x, i) => ({ x, b: 16 + (i % 2), h: 30, br: .86 }));
const ROW3 = [4, 16, 28, 40, 52, 64, 76, 90].map((x, i) => ({ x, b: 28 + (i % 3), h: 20, br: .68 }));
const EVENTS = ['lompe', 'stokk', 'dor'];

const css = `
#bord{position:absolute;inset:0;z-index:30;overflow:hidden;touch-action:none;background:#06121f;font-family:Nunito,system-ui,sans-serif;color:#f3f7fb}
#bord .kview{position:absolute;inset:0 0 34% 0;overflow:hidden;touch-action:none}
#bord .kbg{position:absolute;inset:-4px;background-size:cover;background-position:center 40%;filter:saturate(1.06) contrast(1.04)}
#bord .kvig{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(5,15,28,.35) 0%,rgba(5,15,28,0) 22%,rgba(5,15,28,0) 62%,rgba(8,16,30,.28) 100%)}
#bord .ksnow{position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(2px 2px at 20% 30%,#fff,transparent),radial-gradient(2px 2px at 70% 20%,#fff,transparent),radial-gradient(1.5px 1.5px at 40% 70%,#fff,transparent),radial-gradient(2px 2px at 85% 60%,#fff,transparent),radial-gradient(1px 1px at 10% 80%,#fff,transparent),radial-gradient(1.5px 1.5px at 55% 40%,#fff,transparent);animation:ksnow 9s linear infinite;opacity:.7}
@keyframes ksnow{from{background-position:0 0,0 0,0 0,0 0,0 0,0 0}to{background-position:20px 220px,-16px 180px,12px 240px,-10px 200px,8px 160px,-14px 210px}}
#bord.kshake .kview{animation:kshake .45s linear}
@keyframes kshake{0%,100%{transform:translate(0)}25%{transform:translate(-8px,3px)}50%{transform:translate(7px,-2px)}75%{transform:translate(-4px,2px)}}
#bord .khud{position:absolute;top:0;left:0;right:0;z-index:12;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:calc(env(safe-area-inset-top) + 8px) calc(env(safe-area-inset-right) + 56px) 6px calc(env(safe-area-inset-left) + 110px)}
#bord:has(.kcard) .khud,#bord:has(.kcard) .kpause{visibility:hidden;pointer-events:none}
#bord .pill{background:rgba(10,24,40,.86);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:5px 9px;font-weight:900;font-size:14px;white-space:nowrap}
#bord .khud .sp{flex:1}
#bord .kroute{flex:1 1 100%;min-width:0;padding:3px 9px 5px}
#bord .kroute .rb{height:8px;border-radius:5px;background:rgba(255,255,255,.15);overflow:hidden;margin-top:3px}
#bord .kroute .rb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff8a3d,#ffc94a 60%,#3fd68b);border-radius:5px;transition:width .35s}
#bord .kroute small{display:flex;justify-content:space-between;font-size:9.5px;color:#a9bccd;font-weight:800}
#bord .combo{color:#ffc94a}
#bord .combo.kpc{animation:kpop .35s}
@keyframes kpop{50%{transform:scale(1.35)}}
#bord .kpause{position:absolute;top:calc(env(safe-area-inset-top) + 8px);right:calc(env(safe-area-inset-right) + 8px);z-index:13;width:44px;height:44px;border-radius:14px;background:rgba(10,24,40,.9);border:1px solid rgba(255,255,255,.22);font-size:18px;color:#fff;box-shadow:0 4px 12px rgba(0,0,0,.45)}
#bord .kcrowd{position:absolute;inset:0;z-index:3;pointer-events:none;transform-origin:50% 100%;transition:transform .45s cubic-bezier(.2,.8,.2,1)}
#bord .kcrowd.adv{transform:scale(1.06) translateY(1.5%)}
#bord .kcrowd.shuf{animation:kshuf .7s ease-in-out}
@keyframes kshuf{25%{transform:translateX(-3%) rotate(-.6deg)}60%{transform:translateX(3%) rotate(.6deg)}}
#bord .kp{position:absolute;transform:translateX(-50%);transform-origin:50% 100%;pointer-events:none}
#bord .kp img{display:block;height:100%;width:auto;transform-origin:50% 100%;filter:brightness(var(--br,1)) drop-shadow(0 10px 14px rgba(0,0,0,.55));animation:ksway var(--sd,3.4s) ease-in-out var(--dl,0s) infinite alternate}
#bord .kp::after{content:'';position:absolute;left:8%;right:8%;bottom:-3%;height:8%;border-radius:50%;background:radial-gradient(ellipse at center,rgba(0,0,0,.55),rgba(0,0,0,0) 70%);z-index:-1}
#bord .kp.turn img{animation:kturn 1.5s ease-in-out}
#bord .kp.phone img{animation:kphone 2.4s ease-in-out infinite alternate}
@keyframes ksway{0%{transform:translateX(0) rotate(-.9deg)}50%{transform:translateX(1.6%) rotate(.5deg)}100%{transform:translateX(-1.2%) rotate(1.1deg)}}
@keyframes kturn{30%,70%{transform:scaleX(-1) rotate(-2deg)}}
@keyframes kphone{0%{transform:rotate(-1.5deg) translateY(0)}100%{transform:rotate(1.5deg) translateY(1%)}}
#bord .kl{position:absolute;bottom:-6%;height:50%;transform:translateX(-50%);transform-origin:50% 100%;z-index:5;pointer-events:none;transition:transform .34s ease,opacity .34s,filter .25s}
#bord .kl .bod{height:100%;width:auto;display:block;transform-origin:50% 100%;filter:drop-shadow(0 14px 18px rgba(0,0,0,.6));animation:ksway var(--sd,3.2s) ease-in-out var(--dl,0s) infinite alternate;transition:filter .25s}
#bord .kl::after{content:'';position:absolute;left:4%;right:4%;bottom:12%;height:7%;border-radius:50%;background:radial-gradient(ellipse at center,rgba(0,0,0,.6),rgba(0,0,0,0) 70%);z-index:-1}
#bord .kl.side{filter:brightness(.78) saturate(.9);z-index:4}
#bord .kl.me{z-index:6}
#bord .kl.dist .bod{filter:drop-shadow(0 0 9px rgba(63,214,139,.55)) drop-shadow(0 14px 18px rgba(0,0,0,.6))}
#bord .kl.alert .bod{animation:kturn 1.4s ease-in-out infinite;filter:drop-shadow(0 0 12px rgba(255,201,74,.5)) drop-shadow(0 14px 18px rgba(0,0,0,.6))}
#bord .kl.passL{transform:translateX(-190%) rotate(-12deg);opacity:0}
#bord .kl.passR{transform:translateX(90%) rotate(12deg);opacity:0}
#bord .kl.enter{transform:translateX(-50%) translateY(-18%) scale(.62);opacity:.4;transition:none}
#bord .kl .emoji{position:absolute;right:2%;top:10%;font-size:30px;filter:drop-shadow(0 2px 4px #000);animation:kpop .4s}
#bord .kl .gap{position:absolute;left:50%;top:-2%;transform:translateX(-50%);font-size:12px;font-weight:900;background:rgba(63,214,139,.92);color:#06231a;border-radius:999px;padding:2px 8px;white-space:nowrap;display:none}
#bord .kl.side.dist .gap{display:block;animation:kpop .4s}
#bord .kl .nm{position:absolute;left:50%;bottom:22%;transform:translateX(-50%);background:rgba(10,24,40,.86);border:1px solid rgba(255,255,255,.16);border-radius:10px;padding:3px 9px;white-space:nowrap;font-weight:900;font-size:13px;line-height:1.15;display:none}
#bord .kl.me .nm{display:block}
#bord .kl .nm small{display:block;font-size:10.5px;color:#ffc94a}
#bord .kl.kbig{height:60%;bottom:-8%}
#bord .kl.kbig .bod{filter:brightness(.96) drop-shadow(0 16px 20px rgba(0,0,0,.65))}
#bord .kl.kbig.me::before{content:'🫣 Gjem deg!';position:absolute;left:50%;top:8%;transform:translateX(-50%);font-size:12px;font-weight:900;background:rgba(92,200,255,.92);color:#04203a;border-radius:999px;padding:2px 8px;white-space:nowrap;z-index:2}
#bord .kmark{position:absolute;bottom:2%;width:18%;height:5%;transform:translateX(-50%);border-radius:50%;border:3px solid rgba(255,201,74,.85);box-shadow:0 0 14px rgba(255,201,74,.6);z-index:7;pointer-events:none;transition:left .25s ease}
#bord .kme{position:absolute;left:-14%;bottom:-12%;width:52%;max-width:280px;z-index:8;pointer-events:none;text-align:left;transition:transform .3s ease,left .25s ease}
#bord .kme img{width:100%;height:auto;display:block;filter:drop-shadow(0 10px 16px rgba(0,0,0,.45))}
#bord.ducked .kme{transform:translateY(22%) scale(.92)}
#bord.ducked .kview .kcrowd{transform:translateY(6%) scale(1.04)}
#bord.ducked .kview::after{content:'🫣 Gjemt';position:absolute;left:50%;top:22%;transform:translateX(-50%);z-index:9;background:rgba(92,200,255,.92);color:#04203a;font-weight:900;border-radius:999px;padding:5px 12px}
#bord.sprint .kcrowd{transform:translateX(-22%) scale(1.02);transition:transform 1.3s linear}
#bord.sprint .kme{left:72%;transform:rotate(6deg)}
#bord.surge .kcrowd{animation:ksurge .5s ease-in-out infinite alternate}
@keyframes ksurge{to{transform:translateY(-1.5%) scale(1.03)}}
#bord .kswipe{position:absolute;left:50%;bottom:30%;transform:translateX(-50%);z-index:9;font-size:34px;pointer-events:none;animation:kswipe 1.2s ease-in-out infinite;filter:drop-shadow(0 3px 6px #000)}
@keyframes kswipe{0%,100%{transform:translateX(-120%)}50%{transform:translateX(20%)}}
#bord .kevt{position:absolute;left:50%;top:22%;transform:translateX(-50%);z-index:9;background:rgba(255,201,74,.95);color:#0b1f33;font-weight:900;border-radius:14px;padding:6px 12px;font-size:14px;white-space:nowrap;pointer-events:none;animation:kin .25s ease}
#bord .kwatch{position:absolute;left:-50%;top:36%;width:108px;margin-left:-54px;z-index:7;pointer-events:none;transition:left .7s cubic-bezier(.2,.8,.2,1);text-align:center}
#bord .kwatch.on{left:7%}
#bord .kwatch.look{left:15%}
#bord .kwatch.go{left:118%}
#bord .kwatch .hd{width:72px;height:72px;margin:0 auto;border-radius:50%;background-size:cover;border:3px solid #ff5a5a;box-shadow:0 8px 18px rgba(0,0,0,.6);position:relative;z-index:2}
#bord .kwatch.fake .hd{border-color:#5cc8ff}
#bord .kwatch .bd{width:78px;height:86px;margin:-10px auto 0;border-radius:36px 36px 12px 18px;background:linear-gradient(180deg,#f0c14a 0 18%,#2a4a2a 18% 28%,#e36a1a 28% 78%,#1a1a1a 78%);box-shadow:0 8px 16px rgba(0,0,0,.45)}
#bord .kwatch .btag{position:absolute;top:-22px;left:50%;transform:translateX(-50%);background:#0b1f33;border:1px solid rgba(255,255,255,.2);border-radius:8px;padding:2px 7px;font-size:11px;font-weight:900;white-space:nowrap;z-index:3}
#bord .kwatch .eyes{position:absolute;top:20px;right:-12px;font-size:26px;display:none;z-index:3}
#bord .kwatch.look .eyes{display:block;animation:kpop .4s}
#bord .kwatch .cup{position:absolute;left:-8px;top:58px;font-size:26px;z-index:3}
#bord .kbub{position:absolute;z-index:9;max-width:250px;background:#fff;color:#0b1f33;border-radius:14px;padding:8px 11px;font-weight:800;font-size:13.5px;line-height:1.25;box-shadow:0 6px 18px rgba(0,0,0,.45);pointer-events:none;animation:kin .25s ease}
@keyframes kin{from{opacity:0;transform:translateY(6px) scale(.9)}}
#bord .kwarn{position:absolute;left:50%;top:14%;transform:translateX(-50%);z-index:9;background:rgba(255,90,90,.92);color:#fff;font-weight:900;border-radius:999px;padding:6px 14px;font-size:14px;white-space:nowrap;animation:kin .2s ease, kblink .5s ease-in-out infinite alternate;pointer-events:none}
#bord .kwarn.soft{background:rgba(10,24,40,.9);border:1px solid #ffc94a;color:#ffc94a;animation:kin .2s ease}
@keyframes kblink{to{opacity:.65}}
#bord .kft{position:absolute;z-index:11;font-weight:900;font-size:20px;text-shadow:0 2px 6px #000;pointer-events:none;animation:kft 1.3s ease-out forwards}
@keyframes kft{from{opacity:0;transform:translateY(10px) scale(.7)}15%{opacity:1;transform:translateY(0) scale(1.15)}to{opacity:0;transform:translateY(-46px)}}
#bord .kmebar{position:absolute;left:0;right:0;bottom:0;height:34%;z-index:8;background:linear-gradient(180deg,#0f2244,#081428);border-top:2px solid rgba(255,201,74,.35);display:flex;flex-direction:column;padding:8px 10px calc(env(safe-area-inset-bottom) + 10px);gap:8px}
#bord .khint{text-align:center;font-weight:800;font-size:13.5px;color:#ffc94a;min-height:1.2em;line-height:1.25}
#bord .kctrl{flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1.55fr 1fr;gap:8px;min-height:0}
#bord .kbtn.sm{border-radius:16px;font-size:13.5px;flex-direction:row;gap:6px}
#bord .kbtn.sm b{font-size:20px}
#bord .kbtn.dukk{border-color:#5cc8ff;background:#0c2a40}
#bord .kbtn.dukk small{color:#bfe8ff}
#bord .kbtn.rundt{border-color:#ffc94a;background:#3a3010}
#bord .kbtn.rundt small{color:#ffe7a8}
#bord .kbtn.off{opacity:.45;filter:saturate(.4);animation:none}
#bord .kbtn{flex:1;border-radius:20px;border:3px solid #3fd68b;background:#0f3424;color:#fff;font-weight:900;font-size:15px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;touch-action:manipulation;box-shadow:0 0 0 0 rgba(63,214,139,.5)}
#bord .kbtn b{font-size:28px;line-height:1}
#bord .kbtn small{font-size:11px;font-weight:800;color:#c8f5dc}
#bord .kbtn.dytt{border-color:#ff8a3d;background:#3a2410}
#bord .kbtn.dytt small{color:#ffd7b0}
#bord .kbtn.go{animation:kurge .55s ease-in-out infinite alternate}
#bord .kbtn.dytt.go{animation:kurge2 .55s ease-in-out infinite alternate}
@keyframes kurge{to{box-shadow:0 0 0 10px rgba(63,214,139,0);transform:scale(1.03)}}
@keyframes kurge2{to{box-shadow:0 0 0 8px rgba(255,138,61,0)}}
#bord .kbtn:active{transform:scale(.96)}
#bord.looking .kbtn{border-color:#ff5a5a;background:#3a1420;box-shadow:none;animation:none}
#bord.looking .kbtn small{color:#ffc0c0}
#bord .kcard{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 56px) 18px calc(env(safe-area-inset-bottom) + 12px);background:rgba(4,10,20,.66);animation:kin .2s}
#bord .kcard .pn{width:100%;max-width:400px;background:rgba(10,24,40,.97);border:1px solid rgba(255,255,255,.16);border-radius:22px;padding:18px;box-shadow:0 14px 40px rgba(0,0,0,.6);max-height:100%;overflow:hidden;display:flex;flex-direction:column}
#bord .kcard .how{overflow:auto;min-height:0;flex:1 1 auto}
#bord .kcard .krow{flex:none}
#bord .kcard h3{margin:0 0 8px;font-size:22px;text-align:center}
#bord .kcard p{margin:6px 0;font-size:14.5px;line-height:1.4;color:#dce6ef}
#bord .kcard .who{display:flex;gap:12px;align-items:center;margin:6px 0 8px}
#bord .kcard .who div{width:70px;height:70px;border-radius:50%;background-size:cover;border:3px solid #ff5a5a;flex:none}
#bord .kcard .who b{display:block;font-size:16px}#bord .kcard .who small{color:#ffc94a;font-weight:800}
#bord .kcard .q{background:#fff;color:#0b1f33;border-radius:14px;padding:10px 12px;font-weight:800;font-size:15px;line-height:1.35}
#bord .kcard .stamp{display:inline-block;transform:rotate(-8deg);border:3px solid #ff5a5a;color:#ff5a5a;border-radius:8px;padding:2px 10px;font-weight:900;letter-spacing:1px;margin:8px auto 0}
#bord .kcard .krow{display:flex;gap:8px;margin-top:12px}
#bord .kcard .krow button{flex:1;padding:12px;border-radius:14px;font-weight:900;font-size:15px;background:#ff8a3d;color:#0b1f33}
#bord .kcard .krow button.sec{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.18)}
#bord .kcard .how{display:grid;grid-template-columns:34px 1fr;gap:6px 8px;align-items:center;font-size:14px;margin:8px 0}
#bord .kcard .how b{font-size:24px;text-align:center}
#bord .kcard .res{display:flex;gap:8px;justify-content:center;margin:8px 0;flex-wrap:wrap}
#bord .kcard .res div{background:rgba(255,255,255,.07);border-radius:12px;padding:6px 10px;text-align:center;font-weight:900;font-size:18px}
#bord .kcard .res small{display:block;font-size:10.5px;color:#a9bccd}
#bord .kcard .st{text-align:center;font-size:34px;letter-spacing:4px}
#bord .lives{letter-spacing:1px}
@media (orientation:landscape) and (max-height:520px){
  #bord .kbg{background-position:center 52%}
  #bord .kview{inset:0 0 38% 0}#bord .kmebar{height:38%;padding-top:5px;gap:5px}
  #bord .kl{height:120%;bottom:-44%}
  #bord .kl.kbig{height:138%;bottom:-50%}
  #bord .kl .nm{bottom:44%;font-size:11px}
  #bord .kl .emoji{top:4%}
  #bord .kp{transform:translateX(-50%) scale(1.9);bottom:auto}
  #bord .kmark{display:none}
  #bord .kme{width:22%;max-width:150px;bottom:-22%;left:-4%}
  #bord .kctrl{grid-template-columns:1.3fr 1.3fr 1fr 1fr;grid-template-rows:1fr}
  #bord .kbtn.sm{flex-direction:column;gap:1px}
  #bord .kbtn b{font-size:20px}
  #bord .kcard .pn{padding:10px 14px}#bord .kcard h3{font-size:18px;margin-bottom:4px}
  #bord .kcard p{margin:3px 0;font-size:13px}#bord .kcard .how{font-size:12.5px;gap:3px 8px;margin:4px 0}
  #bord .kcard .how b{font-size:18px}#bord .kcard .krow button{padding:10px}
}
`;

function run(opts = {}) {
  return new Promise(resolvePromise => {
    if (!document.getElementById('bordcss')) { const st = document.createElement('style'); st.id = 'bordcss'; st.textContent = css; document.head.appendChild(st); }
    const host = document.getElementById('stage') || document.body;
    const trade = opts.trade || (() => { try { return JSON.parse(localStorage.getItem('oya2') || '{}').trade; } catch (e) { return null; } })() || 'el';
    const meShoulder = { el: 'q_shoulder_el', mek: 'q_shoulder_mek', iso: 'q_shoulder_iso' }[trade] || 'q_shoulder_el';
    const BOSS = bosses(trade);
    const best = +(localStorage.getItem('oya-bord-best') || 0);
    const START = 18;
    const TRIP = 90;
    const R = document.createElement('div'); R.id = 'bord';
    R.innerHTML = `<div class="kview"><div class="kbg" style="background-image:url(${IMG('bg_mengde')})"></div><div class="ksnow"></div><div class="kvig"></div>
      <div class="kcrowd" id="kCrowd"><div id="kRows"></div><div id="kLanes"></div></div><div class="kmark" id="kMark"></div>
      <div class="kwatch" id="kWatch"><div class="btag"></div><div class="hd"></div><div class="bd"></div><div class="eyes">👀</div><div class="cup hidden">☕</div></div>
      <div class="kme"><img alt="" src="${IMG(meShoulder)}"></div>
      </div>
      <button class="kpause" id="kPause" aria-label="Pause">⏸</button>
      <div class="khud"><div class="pill" id="kScore">🏷️ 0</div><div class="pill combo" id="kCombo">x1</div><div class="sp"></div>
      <div class="pill" id="kAhead">18 foran</div><div class="pill lives" id="kLives">❤️❤️❤️</div>
      <div class="kroute pill"><small><span>Bakerst</span><span>Midten</span><span>Døra</span></small><div class="rb"><i id="kRoute"></i></div></div></div>
      <div class="kmebar"><div class="khint" id="kHint">Skiftet er over. Køen er evig lang.</div>
      <div class="kctrl">
        <button class="kbtn" id="kSnik"><b>🥷</b>Snik<small>når hen ser vekk</small></button>
        <button class="kbtn dytt" id="kDytt"><b>👉</b>Dytt<small>2× = kraftdytt</small></button>
        <button class="kbtn sm dukk off" id="kDukk"><b>🫣</b><span>Dukk<small> bak storkaren</small></span></button>
        <button class="kbtn sm rundt" id="kRundt"><b>🏃</b><span>Rundt køen<small> skipper 4</small></span></button>
      </div></div>`;
    host.appendChild(R);
    const q = s => R.querySelector(s);
    const watchEl = q('#kWatch'), lanesEl = q('#kLanes'), rowsEl = q('#kRows'), crowdEl = q('#kCrowd'), markEl = q('#kMark'), viewEl = q('.kview');
    let laneEls = [], me = 1;
    const fe = () => laneEls[me] || lanesEl;
    const short = n => n.split(' ')[0].replace(/«.*»/, '').trim() || n;

    function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
    function person() { const c = rnd(CROWD); return { ...c, n: c.n, back: rnd(BACKS) }; }
    let line = [];
    const pool = shuffle(CROWD);
    for (let i = 0; i < START; i++) line.push({ ...(pool[i % pool.length]), key: 'p' + i, back: BACKS[i % BACKS.length] });
    let passed = [];

    let t = 0, score = 0, combo = 0, lives = 3, paused = true, ended = false, lock = 0;
    let ev = null, gap = 11, last = 0, raf = 0, boardT = 7.5;
    let firstLeaders = 0, taught = 0, stats = { snik: 0, dytt: 0, cool: 0, caught: 0, stand: 0, dobbel: 0, rundt: 0, dukk: 0, swipe: 0, gjemt: 0 };
    const lanes = [0, 1, 2].map(i => ({ state: i === 1 ? 'distract' : 'alert', typ: i === 1 ? 'kort' : null, time: 0, dur: i === 1 ? 6.2 : 3 + i, back: BACKS[(i * 2 + 1) % BACKS.length], big: false }));
    let front = lanes[me];
    let duckT = 0, sprintT = 0, rundtCD = 0, surgeT = 0, evtT = 15, evt = null, holdT = 0, dyttPend = 0, turnT = 1.2;
    let rowBacks = [...ROW3, ...ROW2].map(() => rnd(BACKS));
    const looking = () => ev && ev.phase === 'look' && !ev.fake;
    const fakeLook = () => ev && ev.phase === 'look' && ev.fake;
    const canSneak = () => (front.state === 'distract' || duckT > 0) && (!looking() || duckT > 0) && lock <= 0 && sprintT <= 0 && !ended && !paused && line.length > 0;
    const mult = () => Math.min(4, 1 + combo * .25);

    function pc() { const c = q('#kCombo'); c.classList.remove('kpc'); void c.offsetWidth; c.classList.add('kpc'); }
    function float(txt, x, y, c) { const d = document.createElement('div'); d.className = 'kft'; d.textContent = txt; d.style.left = x + 'px'; d.style.top = y + 'px'; if (c) d.style.color = c; R.appendChild(d); setTimeout(() => d.remove(), 1300); }
    function midFloat(txt, c) { const rr = R.getBoundingClientRect(), fr = fe().getBoundingClientRect(); float(txt, fr.left - rr.left + fr.width / 2 - 40, fr.top - rr.top - 8, c); }
    function bubble(txt, el, dy = -10) { R.querySelectorAll('.kbub').forEach(b => b.remove()); if (!txt) return; const b = document.createElement('div'); b.className = 'kbub'; b.textContent = txt; R.appendChild(b);
      const rr = R.getBoundingClientRect(), er = (el || fe()).getBoundingClientRect(); const x = Math.max(8, Math.min(rr.width - 258, er.left - rr.left + er.width / 2 - 120)); b.style.left = x + 'px'; b.style.top = Math.max(54, er.top - rr.top + dy - 46) + 'px'; return b; }
    function warn(txt, soft) { R.querySelectorAll('.kwarn').forEach(b => b.remove()); if (!txt) return; const w = document.createElement('div'); w.className = 'kwarn' + (soft ? ' soft' : ''); w.textContent = txt; q('.kview').appendChild(w); }
    function hint(txt, hold) { q('#kHint').textContent = txt || ''; if (hold) holdT = t + hold; }
    function card(html) { const c = document.createElement('div'); c.className = 'kcard'; c.innerHTML = `<div class="pn">${html}</div>`; R.appendChild(c); return c; }

    function sprite(s, b, z) {
      const ph = Math.random() < .2 ? ' phone' : '';
      return `<div class="kp${ph}" style="left:${s.x}%;bottom:${s.b}%;height:${s.h}%;z-index:${z};--br:${s.br};--sd:${(2.6 + Math.random() * 1.8).toFixed(2)}s;--dl:-${(Math.random() * 3).toFixed(2)}s"><img alt="" src="${IMG(b)}"></div>`;
    }
    function drawLine() {
      const n = line.length;
      const c3 = Math.max(0, Math.min(ROW3.length, n - 4)), c2 = Math.max(0, Math.min(ROW2.length, n - 1));
      const keep = (arr, c) => arr.filter((_, i) => c >= arr.length || (i * c) % arr.length < c);
      const html = [];
      keep(ROW3, c3).forEach((s, i) => html.push(sprite(s, rowBacks[i], 1)));
      keep(ROW2, c2).forEach((s, i) => html.push(sprite(s, rowBacks[ROW3.length + i], 2)));
      rowsEl.innerHTML = html.join('');
    }
    function renderLanes(enterLane) {
      lanesEl.style.opacity = line.length ? 1 : 0;
      lanesEl.innerHTML = lanes.map((L, i) => {
        const cls = ['kl', i === me ? 'me' : 'side', L.state === 'distract' ? 'dist' : '', L.state === 'alert' ? 'alert' : '', L.big ? 'kbig' : '', i === enterLane ? 'enter' : ''].join(' ');
        const p = i === me ? line[0] : null;
        return `<div class="${cls}" data-lane="${i}" style="left:${LANES_X[i]}%;--sd:${(2.8 + i * .37).toFixed(2)}s;--dl:-${(i * .9).toFixed(1)}s"><img class="bod" alt="" src="${IMG(L.big ? BIG : L.back)}">${L.state === 'distract' && DIST[L.typ] ? `<div class="emoji">${DIST[L.typ].e}</div>` : ''}<div class="gap">Glipe!</div>${p ? `<div class="nm"><b>${short(p.n)}</b><small>${p.r}</small></div>` : ''}</div>`;
      }).join('');
      laneEls = [...lanesEl.children];
      if (enterLane != null && laneEls[enterLane]) { const el = laneEls[enterLane]; void el.offsetWidth; el.style.transition = 'transform .4s cubic-bezier(.2,.8,.2,1),opacity .3s'; el.classList.remove('enter'); }
      markEl.style.left = LANES_X[me] + '%';
      const sw = q('.kswipe'); if (sw && stats.swipe) sw.remove();
    }
    function setFrontFace(enter) { front = lanes[me]; renderLanes(enter); }
    function newLane(i, first) {
      const d = 1 - line.length / START, L = lanes[i];
      if (first) { Object.assign(L, { state: 'distract', typ: 'kort', time: 0, dur: 6.4, big: false }); return; }
      if (Math.random() < lerp(.56, .4, d)) Object.assign(L, { state: 'distract', typ: rnd(DKEYS), time: 0, dur: lerp(3.6, 1.8, d) * (0.85 + Math.random() * .4) });
      else Object.assign(L, { state: 'alert', typ: null, time: 0, dur: lerp(1.6, 2.6, d) * (0.8 + Math.random() * .4) });
    }
    function newFrontState(first) {
      newLane(me, first);
      const L = lanes[me]; L.back = rnd(BACKS); L.big = !first && taught >= 2 && Math.random() < .26;
      front = lanes[me];
    }
    function setLane(ni) {
      if (paused || ended || sprintT > 0) return;
      ni = Math.max(0, Math.min(2, ni)); if (ni === me) return;
      if (ev && ev.phase === 'look') ev.moved = true; // you shuffled sideways while someone looked – no bonus, but no RUH
      me = ni; front = lanes[me]; stats.swipe++; S.step();
      if (line.length > 2) { const k = 1 + Math.floor(Math.random() * Math.min(3, line.length - 1)); [line[0], line[k]] = [line[k], line[0]]; }
      if (duckT > 0) duckEnd();
      lock = Math.max(lock, .1); renderLanes();
      if (front.state === 'distract') hint('Glipe! Trykk Snik.', 1.2);
      else if (front.big) hint('Storkaren! 🫣 Dukk – så kan du snike i skyggen hans.', 1.6);
      upd();
    }
    function sideGap() { for (const i of [me - 1, me + 1]) if (i >= 0 && i < 3 && lanes[i].state === 'distract') return i; return -1; }
    function tipText() {
      if (taught >= 1 && !stats.swipe) return 'Sveip ← → på bildet (eller trykk på en glipe) for å bytte rad.';
      if (taught >= 2 && !stats.dobbel) return 'Tips: Trykk Dytt to ganger fort = kraftdytt. 2 plasser – men det bråker.';
      if (taught >= 2 && !stats.rundt && line.length > 7) return 'Tips: 🏃 Rundt køen skipper 4 – men alle sjefer ser deg.';
      return null;
    }
    function teachSwipe() {
      const side = me === 2 ? 1 : me + 1;
      Object.assign(lanes[me], { state: 'alert', typ: null, time: 0, dur: 6 });
      Object.assign(lanes[side], { state: 'distract', typ: 'phone', time: 0, dur: 7 });
      renderLanes();
      if (!q('.kswipe')) { const h = document.createElement('div'); h.className = 'kswipe'; h.textContent = side > me ? '👆➡️' : '⬅️👆'; viewEl.appendChild(h); }
      hint('Hen foran følger med. Glipa er ved siden av – sveip dit!', 3);
    }
    function duckEnd() { duckT = 0; R.classList.remove('ducked'); }
    const DUKK_LINES = ['Du krymper deg bak storkaren. Han merker ingenting. Han er et fjell i refleks.', '«Er det noen bak meg?» «Nei», sa du.', 'Gjemt bak 120 kilo refleksvest. Tryggeste plassen på øya.'];
    function dukk(e) {
      if (e) e.preventDefault(); if (paused || ended || sprintT > 0) return;
      if (!front.big) { S.fail(); hint('Ingen storkar foran deg å gjemme seg bak. Se etter 🫣.', 1.6); return; }
      duckT = 2.8; R.classList.add('ducked'); stats.dukk++; S.click();
      bubble(rnd(DUKK_LINES), fe()); hint('Gjemt! Nå kan du snike forbi storkaren – også når noen ser.', 2); upd();
    }
    const RUNDT_GO = ['«Skal bare … hente noe … der framme!»', 'Du jogger langs køen med lua i handa. Elegant? Nei. Effektivt? Kanskje.', '«Sorry! Skal bare levere en … ting!»'];
    const RUNDT_OK = ['Fire plasser! Ingen sjef så det. Køen stirrer. Du stirrer på snøen.', 'Rundt køen og inn igjen. Som en rein i lyskrysset.', '«Var ikke du bak oss?» «Nei.»'];
    const RUNDT_CAUGHT = ['Løpe rundt køen? Dette er ikke stafett. Bakerst, og du går vernerunden i morgen.', 'Jeg så deg sprinte. I brodder. Langs køen. Det blir RUH – og en tegning av det.'];
    function rundt(e) {
      if (e) e.preventDefault(); if (paused || ended || lock > 0 || sprintT > 0) return;
      if (rundtCD > 0) { S.fail(); hint(`Pusten! Rundt køen igjen om ${Math.ceil(rundtCD)} s.`, 1.2); return; }
      if (line.length < 2) { hint('Du er nesten framme – bare snik!', 1.2); return; }
      if (looking()) { ev.moved = true; return caught(ev.who, 'rundt'); }
      duckEnd(); sprintT = 1.35; rundtCD = 9; R.classList.add('sprint'); S.step(); setTimeout(S.step, 170); setTimeout(S.step, 340);
      bubble(rnd(RUNDT_GO), fe()); hint('Du springer langs køen! Håper ingen sjef ser …', 1.5);
      if (!ev && taught >= 2 && Math.random() < .55) gap = Math.min(gap, .3);
      upd();
    }
    function finishRundt() {
      R.classList.remove('sprint');
      const skip = Math.min(4, line.length);
      for (let i = 0; i < skip; i++) passed.push(line.shift());
      const pts = Math.round(110 * mult()); score += pts; combo++; stats.rundt++; pc(); S.dodge();
      crowdEl.classList.add('adv'); setTimeout(() => crowdEl.classList.remove('adv'), 420);
      rowBacks.push(...rowBacks.splice(0, 3));
      if (!line.length) { upd(); return finish(); }
      newFrontState(false); setFrontFace(me); drawLine();
      midFloat('Rundt køen! +' + pts, '#ffc94a'); bubble(rnd(RUNDT_OK), fe()); hint(line.length + ' igjen til døra.', 1.5); upd();
    }
    function crowdEvent(name) {
      name = name || rnd(EVENTS);
      q('.kevt') && q('.kevt').remove();
      const box = document.createElement('div'); box.className = 'kevt';
      evt = { name, t: name === 'dor' ? 3.2 : name === 'lompe' ? 2.8 : 1.3, box };
      if (name === 'lompe') { lanes.forEach(L => Object.assign(L, { state: 'distract', typ: 'lompe', time: 0, dur: 2.8 })); box.textContent = '🌭 Noen mistet lompa! Alle ser ned – snik!'; S.bump(); }
      else if (name === 'stokk') { lanes.forEach((L, i) => { newLane(i); L.back = rnd(BACKS); L.big = Math.random() < .25; }); crowdEl.classList.add('shuf'); setTimeout(() => crowdEl.classList.remove('shuf'), 750); rowBacks = shuffle(rowBacks); drawLine(); box.textContent = '🔀 Gjengen stokker seg – finn en ny glipe!'; S.step(); }
      else { surgeT = 3.2; R.classList.add('surge'); box.textContent = '🚪 Døra går opp! Alle presser på – DYTT!'; S.door(); if (line.length > 1) { line.pop(); drawLine(); } }
      viewEl.appendChild(box); front = lanes[me]; renderLanes(); hint(box.textContent, evt.t); upd();
    }
    function endEvent() { if (evt && evt.box) evt.box.remove(); if (evt && evt.name === 'dor') { surgeT = 0; R.classList.remove('surge'); } evt = null; evtT = lerp(14, 9, 1 - line.length / START) + Math.random() * 5; }

    function upd() {
      q('#kScore').textContent = '🏷️ ' + Math.floor(score);
      q('#kCombo').textContent = 'x' + mult().toFixed(2).replace(/\.?0+$/, '');
      q('#kLives').textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives);
      const ahead = line.length;
      q('#kAhead').textContent = ahead === 0 ? 'Døra!' : ahead + ' foran';
      q('#kRoute').style.width = Math.min(100, ((START - ahead) / START) * 100) + '%';
      const look = looking();
      R.classList.toggle('looking', look);
      q('#kSnik').classList.toggle('go', canSneak());
      q('#kDytt').classList.toggle('go', (front.state === 'distract' || surgeT > 0) && !look && lock <= 0 && !paused && !ended);
      const db = q('#kDukk'); db.classList.toggle('off', !front.big || !line.length); db.classList.toggle('go', !!front.big && duckT <= 0 && !!ev && !ev.fake);
      const rb = q('#kRundt'); rb.classList.toggle('off', rundtCD > 0 || sprintT > 0 || line.length < 2); rb.querySelector('small').textContent = rundtCD > 0 ? ` ${Math.ceil(rundtCD)} s` : ' skipper 4';
      if (look) {
        q('#kSnik').querySelector('small').textContent = duckT > 0 ? 'i skyggen!' : 'stå stille!';
        q('#kDytt').querySelector('small').textContent = 'stå stille!';
      } else {
        q('#kSnik').querySelector('small').textContent = front.state === 'distract' ? 'når hen ser vekk' : 'vent til hen ser vekk';
        q('#kDytt').querySelector('small').textContent = surgeT > 0 ? 'DYTT! DYTT!' : '2× = kraftdytt';
      }
      if (!ev && !evt && !paused && !ended && t >= holdT && sprintT <= 0) {
        const sg = sideGap();
        if (canSneak() && front.state === 'distract') hint((taught < 1 ? 'Nå! ' : '') + DIST[front.typ].hint);
        else if (duckT > 0) hint('Gjemt bak storkaren – snik forbi ham nå!');
        else if (front.big) hint('Storkaren foran deg! 🫣 Dukk – og snik i skyggen hans.');
        else if (sg >= 0) hint(`Glipe ${sg > me ? 'til høyre →' : '← til venstre'}! Sveip dit eller trykk på glipa.`);
        else if (front.state === 'alert') hint('Hen ser seg rundt. Vent … eller prøv et forsiktig dytt.');
      }
    }

    function pickWeighted(list) { const tot = list.reduce((s, x) => s + x.w, 0); let r = Math.random() * tot; for (const x of list) { r -= x.w; if (r <= 0) return x; } return list[0]; }

    function spawn() {
      const d = 1 - line.length / START;
      const fakeP = firstLeaders < 2 ? 0 : lerp(.22, .42, d);
      const fake = Math.random() < fakeP;
      const who = fake ? pickWeighted(FAKES) : pickWeighted(BOSS.filter(b => d >= b.from));
      if (!fake) firstLeaders++;
      const tell = rnd(TELLS);
      const tellT = lerp(2.7, 1.15, d) * (0.85 + Math.random() * .3) + (firstLeaders <= 1 && !fake ? .8 : 0);
      ev = { who, tell, fake, phase: 'tell', time: 0, tellT, lookT: lerp(1.7, 1.05, d), stood: false, moved: false };
      startTell(ev);
    }
    function startTell(e) {
      const w = e.who;
      watchEl.className = 'kwatch on' + (e.fake ? ' fake' : '');
      watchEl.querySelector('.hd').style.backgroundImage = `url(${IMG(w.img)})`;
      watchEl.querySelector('.btag').textContent = w.r;
      watchEl.querySelector('.cup').classList.toggle('hidden', e.tell !== 'kaffe');
      warn((e.fake ? '' : '') + TELL_TXT[e.tell], e.fake);
      hint(TELL_TXT[e.tell]);
      S.step();
      if (e.tell === 'kaffe') bubble('«Jeg bare går langs køen, jeg …» ☕', watchEl);
    }
    function startLook(e) {
      e.phase = 'look'; e.time = 0;
      watchEl.classList.add('look');
      const w = e.who;
      if (e.fake) {
        warn('👀 ' + (w.n.split(' ')[0]) + ' … eller?', true);
        hint('Det er kanskje ikke en sjef. Du kan godt snike videre.');
        bubble(rnd(['Hmm?', 'Bare meg!', 'Har noen sett …?', 'Hei?']), watchEl);
      } else {
        warn('👀 ' + w.n.split(' ')[0] + ' ser langs køen!');
        hint('Stå stille! Ikke snik og ikke dytt.');
        bubble(rnd(['Sååå …', 'Alle har det fint i køen?', 'Bare en kjapp runde …', 'Hmm …']), watchEl);
      }
    }
    function settleLook(e) {
      e.phase = 'leave'; e.time = 0; warn('');
      watchEl.classList.remove('look'); watchEl.classList.add('go');
      const w = e.who;
      if (e.fake) {
        if (e.stood && !e.moved) { bubble(w.freeze, watchEl); midFloat('😅', '#ffc94a'); hint(w.freeze); }
        else { const pts = Math.round(30 * mult()); score += pts; combo++; stats.cool++; S.cool(); pc(); bubble(rnd(w.ok), watchEl); midFloat('Iskald! 🧊 +' + pts, '#5cc8ff'); hint(rnd(w.ok)); }
        return;
      }
      if (!e.moved) { const hid = duckT > 0; const pts = Math.round((hid ? 65 : 50) * mult()); score += pts; combo++; stats.stand++; if (hid) stats.gjemt++; S.dodge(); pc(); bubble(hid ? 'Hmm … bare en stor refleksvest her. Ingen bak den. Sikkert.' : rnd(w.ok), watchEl); midFloat((hid ? 'Gjemt! +' : 'Uskyldig! +') + pts, hid ? '#5cc8ff' : '#3fd68b'); hint(rnd(w.ok)); }
    }
    function clearEv() { watchEl.className = 'kwatch'; warn(''); ev = null; gap = lerp(3.6, 1.4, 1 - line.length / START) + Math.random() * lerp(1.5, .7, 1 - line.length / START); setTimeout(() => { if (!ev) bubble(''); }, 900); }

    const FAIL_SNIK = [
      'Hen snur seg: «Køen er en kø, ikke en motorvei.»',
      '«Jeg sto her først, jeg. Siden 17:48. Jeg har klokke.»',
      'Hjelmen treffer hjelmen. «Oi! Nei. Bak.»',
      '«Pent i køen, sa formannen. Pent.»',
    ];
    const OK_SNIK = [
      'Snik! Hen ser en annen vei. Du er vinden.',
      'Ett skritt til venstre, ett fram. Klassisk.',
      'Du er en skygge i oransje. Umulig, men det funket.',
      '«Unnskyld, jeg skulle bare …» og så var du forbi.',
    ];
    const OK_DYTT = [
      'Et lite dytt, et lite «sorry», én plass fram.',
      'Hen mister kaffen – nesten. «Det er greit. Den var kald.»',
      '«Unnskyld! Bare smetter forbi. Hyggelig skift!»',
      'Et vennlig dytt. Køen bølger. Du bølger med – framover.',
    ];
    const FAIL_DYTT = [
      'Hen blokkerer: «Nei nei, jeg sto her først.»',
      'Dyttet treffer en termos. Termosen overlever. Du rykker ikke.',
      '«Oi! Køen er ikke en rutsjebane.» Hen smiler. Litt.',
    ];

    const DOBBEL_OK = ['KRAFTDYTT! To plasser. Folk sier «hei!» på to forskjellige dialekter.', 'Dobbeldytt! Termosen flyr. Du flyr òg – framover.', 'To plasser på ett dytt. Køen kjenner det i knærne.'];
    const FAIL_DOBBEL = ['Kraftdyttet treffer en mur av refleks. Muren dytter tilbake.', '«Hallo! Dette er en kø, ikke en scrum.»'];
    function noise() {
      if (ev && ev.phase === 'tell' && !ev.fake) { ev.time = ev.tellT; hint('Det smalt! Noen snur seg mot lyden …', 1); }
      else if (!ev && taught >= 2 && Math.random() < .5) gap = Math.min(gap, .5);
    }
    function tryMove(kind) {
      if (paused || ended || lock > 0 || sprintT > 0 || !line.length) return;
      if (ac && ac.state === 'suspended') ac.resume();
      const shield = duckT > 0;
      if (looking()) { if (ev) ev.moved = true; if (!shield) return caught(ev.who); }
      if (fakeLook() && ev) ev.moved = true;
      if (kind === 'snik') {
        if (front.state !== 'distract' && !shield) {
          S.fail(); combo = 0; pc(); midFloat('Ikke nå!', '#ff8a3d'); bubble(rnd(FAIL_SNIK), fe()); hint(rnd(FAIL_SNIK), 1.4); upd(); return;
        }
        return pass('snik', shield);
      }
      if (kind === 'dobbel') {
        if (surgeT <= 0 && !shield && front.state === 'alert' && Math.random() < .42) {
          S.bump(); combo = 0; pc(); midFloat('Bom!', '#ff8a3d'); bubble(rnd(FAIL_DOBBEL), fe()); hint(rnd(FAIL_DOBBEL), 1.4); noise(); upd(); return;
        }
        noise(); return pass('dobbel', shield);
      }
      // dytt
      if (surgeT <= 0 && !shield && front.state === 'alert' && Math.random() < .32) {
        S.fail(); combo = 0; pc(); midFloat('Oi!', '#ff8a3d'); bubble(rnd(FAIL_DYTT), fe()); hint(rnd(FAIL_DYTT), 1.4);
        gap = Math.min(gap, 1.1); // a little more visible
        upd(); return;
      }
      return pass('dytt', shield);
    }
    function pass(kind, shield) {
      const p = line[0]; if (!p) return;
      const steps = kind === 'dobbel' ? Math.min(2, line.length) : 1;
      const base = { snik: 45, dytt: 35, dobbel: 85 }[kind] + (shield ? 25 : 0) + (surgeT > 0 ? 15 : 0);
      const pts = Math.round(base * mult());
      score += pts; combo++; stats[kind]++; if (shield) stats.gjemt++;
      if (kind === 'snik') S.click(); else { S.bump(); if (kind === 'dobbel') setTimeout(S.bump, 110); }
      pc(); midFloat((shield ? 'I skyggen! +' : kind === 'snik' ? 'Snik! +' : kind === 'dobbel' ? 'KRAFTDYTT! +' : 'Dytt! +') + pts, kind === 'snik' ? '#3fd68b' : kind === 'dobbel' ? '#ff8a3d' : '#ffc94a');
      bubble(rnd(kind === 'snik' ? OK_SNIK : kind === 'dobbel' ? DOBBEL_OK : OK_DYTT), fe());
      const wasTaught = taught; if (taught < 2) taught++;
      fe().classList.add(Math.random() < .5 ? 'passL' : 'passR');
      if (shield) duckEnd();
      lock = kind === 'dobbel' ? .55 : .42;
      R.classList.add('kshake'); setTimeout(() => R.classList.remove('kshake'), 420);
      crowdEl.classList.add('adv'); setTimeout(() => crowdEl.classList.remove('adv'), 420);
      setTimeout(() => {
        if (ended) return;
        for (let i = 0; i < steps && line.length; i++) passed.push(line.shift());
        rowBacks.push(rowBacks.shift());
        if (!line.length) { upd(); return finish(); }
        newFrontState(false); setFrontFace(me); drawLine();
        if (wasTaught === 0 && !stats.swipe) teachSwipe();
        else hint(tipText() || (line.length + ' igjen til døra.'), 2.2);
        upd();
      }, 280);
      upd();
    }
    function caught(w, how) {
      combo = 0; S.caught(); bubble('');
      paused = true; warn('');
      const warnOnly = stats.caught === 0;
      if (!warnOnly) { stats.caught++; lives--; }
      upd();
      duckEnd(); sprintT = 0; R.classList.remove('sprint');
      const back = warnOnly ? 0 : Math.min(passed.length + 3, 2 + (stats.caught > 1 ? 1 : 0) + (how === 'rundt' ? 1 : 0));
      const title = warnOnly ? '😬 Nesten tatt!' : '🚨 Tatt i køen!';
      const qtxt = warnOnly
        ? 'Jeg så det. Neste gang blir det observasjonskort. Køen er en kø – og du får en sjanse til. Ingen RUH. Ennå.'
        : (how === 'rundt' ? rnd(RUNDT_CAUGHT) : rnd(w.caught));
      const c = card(`<h3>${title}</h3><div class="who"><div style="background-image:url(${IMG(w.img)})"></div><span><b>${w.n}</b><small>${w.r}</small></span></div><div class="q">«${qtxt}»</div>
        <div style="text-align:center"><span class="stamp">${warnOnly ? 'ADVARSEL' : rnd(['RUH REGISTRERT', 'KØKULTUR 06:15', 'OBSERVASJONSKORT', 'AVVIK #4712', 'BAKERST, VENN'])}</span></div>
        <p style="text-align:center">${warnOnly ? 'Ingen liv mistet – stå stille neste gang noen ser langs køen.' : (lives > 0 ? `${'❤️'.repeat(lives)} igjen – du rykker ${back} plasser bak. Køen tilgir. Nesten.` : 'Tre RUH-er! Du er offisielt bakerst. Svein lukker dørene med et trist honk.')}</p><div class="krow"><button id="cGo">${lives > 0 ? (warnOnly ? 'Skjønner! ▶' : 'Tilbake i køen ▶') : 'Se resultat'}</button></div>`);
      c.querySelector('#cGo').onclick = () => {
        c.remove();
        if (lives <= 0) return finish();
        for (let i = 0; i < back; i++) {
          const p = passed.pop() || { ...person(), key: 'b' + t + i }; if (!p.back) p.back = rnd(BACKS);
          line.unshift(p);
        }
        if (back) { newFrontState(false); setFrontFace(); drawLine(); }
        clearEv();
        paused = false; last = performance.now(); hint(warnOnly ? 'Bra. Når noen ser: stå stille. Ellers: snik videre!' : 'Nytt forsøk. Køen er fortsatt lang. Det går bra.');
        navPlay(); upd();
      };
    }

    function trySnik(e) { if (e) e.preventDefault(); tryMove('snik'); }
    function tryDytt(e) { if (e) e.preventDefault(); tryMove('dytt'); }
    function onDytt(e) {
      if (e) e.preventDefault(); if (paused || ended) return;
      if (dyttPend) { clearTimeout(dyttPend); dyttPend = 0; return tryMove('dobbel'); }
      dyttPend = setTimeout(() => { dyttPend = 0; tryMove('dytt'); }, 300);
    }
    q('#kSnik').addEventListener('pointerdown', trySnik);
    q('#kDytt').addEventListener('pointerdown', onDytt);
    q('#kDukk').addEventListener('pointerdown', dukk);
    q('#kRundt').addEventListener('pointerdown', rundt);
    let sx = null, sy = 0;
    viewEl.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; sx = e.clientX; sy = e.clientY; });
    viewEl.addEventListener('pointercancel', () => { sx = null; });
    viewEl.addEventListener('pointerup', e => {
      if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy)) return setLane(me + (dx > 0 ? 1 : -1));
      if (Math.abs(dx) < 14 && Math.abs(dy) < 14) { const r = viewEl.getBoundingClientRect(); const fx = (e.clientX - r.left) / r.width * 100; let bi = 0; LANES_X.forEach((x, i) => { if (Math.abs(fx - x) < Math.abs(fx - LANES_X[bi])) bi = i; }); setLane(bi); }
    });
    const kd = e => { if (e.repeat) return; if (e.code === 'KeyS' || e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); tryMove('snik'); } else if (e.code === 'KeyD' || e.code === 'Enter') { e.preventDefault(); onDytt(); } else if (e.code === 'KeyF') { e.preventDefault(); tryMove('dobbel'); } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); setLane(me - 1); } else if (e.code === 'ArrowRight') { e.preventDefault(); setLane(me + 1); } else if (e.code === 'ArrowDown' || e.code === 'KeyX') { e.preventDefault(); dukk(); } else if (e.code === 'KeyR') { e.preventDefault(); rundt(); } else if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); if (!paused && !ended) pauseCard(); } };
    addEventListener('keydown', kd);

    const NAV = window.OyaNav || { set() {}, ask(a, y) { y(); } }; const toMain = () => { location.href = '../index.html'; };
    const LEAVE = 'Vil du forlate køen? Plassen din på denne runden går tapt.';
    const navPlay = () => NAV.set({ compact: true, back: () => finish(true), home: toMain, confirm: LEAVE,
      onAsk: () => { paused = true; upd(); }, onCancel: () => { if (!R.querySelector('.kcard') && !ended) { paused = false; last = performance.now(); } } });
    const vis = () => { if (document.hidden && !paused && !ended) pauseCard(); }; document.addEventListener('visibilitychange', vis);
    q('#kPause').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (!paused && !ended) pauseCard(); });

    function pauseCard() {
      if (ended || R.querySelector('.kcard')) return;
      paused = true; upd();
      const res = () => { c.remove(); paused = false; last = performance.now(); navPlay(); };
      NAV.set({ compact: true, back: res, backFree: true, home: toMain, confirm: LEAVE, onAsk: () => { paused = true; }, onCancel: () => {} });
      const c = card(`<h3>⏸ Pause</h3><p style="text-align:center">Køen venter. Bussen òg. Svein leter fortsatt etter termosen.</p>
        <div class="krow"><button id="pG">Fortsett ▶</button></div>
        <div class="krow"><button class="sec" id="pQ">Avslutt</button><button class="sec" id="pH">⌂ Hovedmeny</button></div>`);
      c.querySelector('#pG').onclick = res;
      c.querySelector('#pQ').onclick = () => { c.remove(); finish(true); };
      c.querySelector('#pH').onclick = () => { NAV.ask(LEAVE, () => { c.remove(); finish(true); toMain(); }); };
    }

    function tick(now) {
      raf = requestAnimationFrame(tick); const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (paused || ended) return;
      t += dt; if (lock > 0) lock -= dt;
      if (rundtCD > 0) rundtCD -= dt;
      if (duckT > 0) { duckT -= dt; if (duckT <= 0) duckEnd(); }
      if (surgeT > 0) surgeT -= dt;
      if (evt) { evt.t -= dt; if (evt.t <= 0) endEvent(); }
      else if (taught >= 2 && !ev && sprintT <= 0 && line.length > 1 && t < TRIP - 4) { evtT -= dt; if (evtT <= 0) crowdEvent(); }
      if (sprintT > 0) {
        sprintT -= dt;
        if (looking() || (ev && !ev.fake && ev.phase === 'tell' && ev.time > ev.tellT * .5)) { sprintT = 0; R.classList.remove('sprint'); return caught(ev.who, 'rundt'); }
        if (sprintT <= 0) finishRundt();
      }
      turnT -= dt; if (turnT <= 0) { turnT = .8 + Math.random() * 1.6; const ps = rowsEl.children; if (ps.length) { const el = ps[Math.floor(Math.random() * ps.length)]; el.classList.add('turn'); setTimeout(() => el.classList.remove('turn'), 1500); } }
      // auto-board at the front of the whole queue
      if (line.length > 0 && (taught >= 1 || t >= 14)) {
        boardT -= dt;
        if (boardT <= 0) {
          boardT = lerp(7.2, 5.6, t / TRIP) + Math.random() * .8;
          if (line.length > 1) { line.pop(); drawLine(); upd(); }
          else if (t > 12) { // last person in front may board late, then it's your turn
            // only auto-clear the last person if time is nearly up – otherwise player must sneak
            if (t > TRIP - 8) { line.shift(); if (!line.length) { upd(); return finish(); } newFrontState(false); setFrontFace(); drawLine(); }
          }
        }
      }
      // lane mood cycles (the person in front of you + the two neighbouring gaps)
      if (line.length && lock <= 0 && !evt) {
        let ch = false;
        lanes.forEach((L, i) => {
          L.time += dt; if (L.time < L.dur) return; ch = true;
          if (i === me && taught < 1) { Object.assign(L, { time: 0, state: 'distract', typ: L.typ || 'kort', dur: 5 }); }
          else if (q('.kswipe') && !stats.swipe) { L.time = 0; }
          else newLane(i);
        });
        if (ch) { front = lanes[me]; renderLanes(); }
      }
      if (!ev) { gap -= dt; if (gap <= 0 && !evt && line.length && t < TRIP - 3 && taught >= 2 && t >= 10) spawn(); }
      else {
        ev.time += dt;
        if (ev.phase === 'tell') {
          if (ev.time >= ev.tellT) startLook(ev);
        } else if (ev.phase === 'look') {
          if (!ev.moved && !ev.stood) ev.stood = true;
          if (ev.time >= ev.lookT) settleLook(ev);
        } else if (ev.phase === 'leave') {
          if (ev.time > 1.0) clearEv();
        }
      }
      if (t >= TRIP && line.length > 0 && (!ev || ev.phase === 'leave')) finish();
      upd();
    }

    function finish(quit) {
      if (ended) return; ended = true; paused = true; cancelAnimationFrame(raf); removeEventListener('keydown', kd); document.removeEventListener('visibilitychange', vis);
      const sc = Math.floor(score); const boarded = lives > 0 && !quit && line.length === 0;
      const left = Math.max(0, TRIP - t);
      const stars = !boarded ? (quit ? 0 : 1) : (stats.caught === 0 && (left >= 18 || sc >= 700) || sc >= 1100 || (stats.caught <= 1 && left >= 22) ? 3 : 2);
      const nb = sc > best; if (nb && !quit) localStorage.setItem('oya-bord-best', sc);
      const done = () => { R.remove(); resolvePromise(quit ? null : (stars >= 3 ? 1 : stars === 2 ? .8 : boarded ? .5 : .4)); };
      if (quit) return done();
      if (boarded) { S.door(); setTimeout(S.star, 200); } else S.honk();
      const title = boarded ? (stars >= 3 ? 'Vindusplass! 🏁' : 'Om bord! 🚌') : 'Bussen gikk! 🚌💨';
      const lead = boarded
        ? (stats.caught === 0 ? 'Først om bord, null RUH! Svein nikker. Vindusplassen er din – og termosen hans sto der hele tida.'
          : stats.caught === 1 ? 'Om bord med én RUH. Formannen kaller det «en læringsmulighet». Setet ved midtgangen er også et sete.'
          : 'Om bord med to RUH-er. Du har fått en egen mappe hos HMS. Den heter «Kø».')
        : (lives <= 0 ? 'Tre RUH-er. Du er bakerst, og dørene går igjen. Svein: «Det kommer en til. Om tjue minutter. Ish.»'
          : 'Køen vant i dag. Svein honker trist. Neste buss er en evighet – cirka tolv minutter.');
      const c = card(`<h3>${title}</h3><div class="st">${[1, 2, 3].map(i => i <= stars ? '⭐' : '☆').join('')}</div><p style="text-align:center">${lead}</p>
        <div class="res"><div>${sc}<small>poeng${nb ? ' · rekord!' : ''}</small></div><div>${stats.snik}<small>snik</small></div><div>${stats.dytt + stats.dobbel}<small>dytt</small></div><div>${stats.rundt}<small>rundt</small></div><div>${stats.caught}<small>RUH</small></div></div>
        <p style="text-align:center;font-size:12.5px;color:#a9bccd">PS: I virkeligheten står vi pent i kø. Vindusplass kommer til den som venter òg. 🚌</p><div class="krow"><button id="cEnd">Videre ▶</button></div>`);
      NAV.set({ back: done, home: toMain }); c.querySelector('#cEnd').onclick = done;
    }

    // intro
    newFrontState(true); setFrontFace(); drawLine(); upd();
    const intro = card(`<h3>🚌 Først om bord!</h3><p style="text-align:center">Skiftet er over. Busslomma på Melkøya. Køen er evig lang – som vanlig. Alle vil ha vindusplass.</p>
      <div class="how"><b>🥷</b><span><b style="font-size:14px">Snik</b> når hen foran ser vekk – mobil, brodder, nordlys eller busskortet i den 11. lomma.</span>
      <b>👆</b><span><b style="font-size:14px">Sveip ← →</b> (eller trykk på en person) for å bytte glipe i folkemengden. Grønn = glipe.</span>
      <b>👉</b><span><b style="font-size:14px">Dytt</b> = ett steg. <b style="font-size:14px">2× fort</b> = kraftdytt, to steg – men det smeller.</span>
      <b>🫣</b><span><b style="font-size:14px">Dukk</b> bak storkaren – da kan du snike forbi ham selv når sjefen ser.</span>
      <b>🏃</b><span><b style="font-size:14px">Rundt køen</b> skipper fire, men du er synlig for alle sjefer.</span>
      <b>👀</b><span>Når HVO eller en leder kikker langs køen: <b>stå stille</b>. Ikke alt er en sjef – ei måke gir «Iskald!»-bonus.</span>
      <b>❤️</b><span>Tre liv, kombo og stjerner. Lompe i snøen og døra som går opp skjer når du minst venter det.</span></div>
      <p style="text-align:center;font-size:12px;color:#a9bccd">PC: S = snik · D = dytt (F = kraft) · ← → = glipe · X = dukk · R = rundt · Esc = pause${best ? ` · Rekord: ${best}` : ''}</p>
      <div class="krow"><button class="sec" id="iBack">◀ Tilbake</button><button id="iGo">I køen! ▶</button></div>`);
    NAV.set({ back: () => { intro.remove(); finish(true); }, home: toMain });
    intro.querySelector('#iGo').onclick = () => { intro.remove(); tone(440, .01, 'sine', .001); paused = false; last = performance.now(); navPlay(); hint('Hen foran leter etter busskortet. Trykk Snik!'); };
    intro.querySelector('#iBack').onclick = () => { intro.remove(); finish(true); };
    raf = requestAnimationFrame(tick);
    R._debug = () => ({ t, score, combo, lives, ahead: line.length, me, lanes: lanes.map(L => L.state[0] + (L.big ? 'B' : '')), front: { state: front.state, typ: front.typ, big: front.big, name: line[0] && line[0].n }, ev: ev && { phase: ev.phase, fake: ev.fake, who: ev.who.n, stood: ev.stood, moved: ev.moved }, evt: evt && evt.name, duck: duckT > 0, sprint: sprintT > 0, rundtCD: +rundtCD.toFixed(1), stats: { ...stats }, ended, paused, canSneak: canSneak(), looking: looking(), lock });
    R._force = name => { if (!ended) { if (evt) endEvent(); crowdEvent(name); } };
    R._big = () => { lanes[me].big = true; front = lanes[me]; renderLanes(); upd(); };
    R._teach = () => { taught = 2; holdT = 0; const sw = q('.kswipe'); if (sw) sw.remove(); stats.swipe = stats.swipe || 1; };
    window.__bord = R;
  });
}
window.OyaBord = { run };
})();
