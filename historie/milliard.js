/* Velkommen til Milliardklubben – åtte korte oppdrag på anlegget. window.OyaMilliard.run()
   Hendelsene er løst inspirert av offentlige granskinger. Alle personer og firma er oppdiktet. */
(() => {
window.OyaMilliard = { run, SC: () => SC };
const N_RUN = 8;
const fmt = n => (Math.round(n * 10) / 10).toFixed(1).replace('.', ',');
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- oppdragene ---------- */
const SC = [
  { id: 'sveis', title: 'Sveis på rør i drift', img: 'ml_sveis', loss: 4.2, time: 8,
    who: 'Kåre, sveiser', say: '«Det er bare en liten sveis. Jeg er ferdig før kaffen.»',
    hint: 'Det damper fra flensen ved siden av. Hva stanser arbeidet før buen slås?',
    src: 'Inspirert av ekte hendelser: varmt arbeid der gnister møtte damp fra en rørlinje som ikke var ordentlig isolert (granskinger fra US Chemical Safety Board).',
    type: 'items', target: 'Dra mot bildet (eller trykk)', items: [
      { e: '🛑', t: 'Stoppkort', ok: 1, win: 'Arbeidet stanset. Gasstest og ny tillatelse først. Kåre: «Men jeg var jo nesten ferdig …»' },
      { e: '🔥', t: 'Mer ampere', fail: '«Litt mer ampere, så går det raskere!» Det gikk. Alt gikk.' },
      { e: '🥪', t: 'Gi ham matpakke', fail: 'Kåre spiste med én hånd og sveiste med den andre. Multitasking.' } ],
    timeout: 'Buen ble slått. Dampen fra flensen likte det veldig godt.' },
  { id: 'habitat', title: 'Hull i habitatet', img: 'ml_habitat', loss: 2.8, time: 9,
    who: 'Rolf, mekaniker', say: '«Slangen rekker ikke inn. Jeg skjærer bare et lite hull i teltet.»',
    hint: 'Habitatet holder gassen ute med overtrykk. Hva skjer med overtrykket når du skjærer et hull?',
    src: 'Inspirert av bransjeanbefaling om sveisehabitat: overtrykket holder gass borte fra varmt arbeid, og mister du det, må alt stoppe.',
    type: 'choice', opts: [
      { e: '✂️', t: 'Skjær et lite hull – ingen merker det', fail: 'Overtrykket forsvant på sekunder. Habitat-vakta ble blek, og ESD-knappen fikk ny bruker: alle.' },
      { e: '🚪', t: 'Bruk døra, selv om den er tre meter unna', ok: 1, win: 'Slangen gikk gjennom slusa. Rolf gikk tre meter. Ingen mistet noe annet enn tid.' },
      { e: '🩹', t: 'Teip over hullet etterpå', fail: 'Teip er ikke brannklassifisert, selv om den er sølvfarget.' } ],
    timeout: 'Rolf lot vinkelsliperen svare. Teltet fikk et vindu mot utsiden.' },
  { id: 'varmekabel', title: 'Kortslutning i varmekabelen', img: 'ml_varmekabel', loss: 1.9, time: 9,
    who: 'Tor, elektriker', say: '«Jeg sjekker bare om den er spenningsførende ved å tikke borti med skrutrekkeren.»',
    hint: 'Hvilket verktøy måler spenning uten å bli en del av kretsen?',
    src: 'Inspirert av ekte hendelse: brann i et teknisk rom, trolig startet av elektrisk energi i en 230 V-forsyning (Havtil-gransking, 2025).',
    type: 'items', target: 'Dra mot koblingsboksen (eller trykk)', items: [
      { e: '🪛', t: 'Skrutrekker', fail: 'Pang! Kortslutning i varmekabelen. Skrutrekkeren er ikke lenger det vi kaller «isolert».' },
      { e: '🥄', t: 'Kaffeskje', fail: 'Skjeen er også ledende. Kaffen er nå litt mer av en opplevelse.' },
      { e: '📟', t: 'Spenningstester', ok: 1, win: 'Spenningsfri først, så jobb. Tor: «Dette tok jo lenger tid.» Ja. Det var poenget.' } ],
    timeout: 'Tor tikket borti. Konklusjon: ja, den var spenningsførende.' },
  { id: 'hetolje', title: 'Overskuddsvarme', img: 'ml_hetolje', loss: 6.4,
    who: 'Operatøren', say: '«Jeg åpner bare hetoljeventilen litt for å bli kvitt overskuddsvarmen. Turbinen står jo stille.»',
    hint: 'Skru ventilen igjen – trykk SKRU IGJEN fort, til ventilen er på 0 %.',
    src: 'Inspirert av ekte hendelse: brann i luftinntaket til en gassturbin etter at en varmoljeventil ble holdt åpen mens turbinen sto (Petroleumstilsynets gransking, 2021).',
    type: 'valve', timeout: 'Filteret ble veldig, veldig varmt.' },
  { id: 'bledeplugg', title: 'Bleedpluggen', img: 'ml_bledeplugg', loss: 3.7, time: 10,
    who: 'Ola, tekniker', say: '«Alle bleedplugger jeg har sett skrus inn for å stenge. Dette er vel bare en plugg?»',
    hint: 'Les den gule lappen på bildet før du bestemmer deg.', tag: 'TAG: skrus UT for å stenge',
    src: 'Inspirert av ekte hendelse: gasslekkasje fordi en blødeplugg av uvanlig type sto åpen (Havtil-gransking, 2024).',
    type: 'choice', opts: [
      { e: '↻', t: 'Skru INN – som alltid', fail: 'Pluggen sto åpen. Gassen kom på uanmeldt besøk, og anlegget måtte tenke seg om i åtte dager.' },
      { e: '🏷️', t: 'Les lappen – denne skrus UT', ok: 1, win: 'Riktig. Lappen står der av en grunn. Ola: «Jeg skal lage en lapp til lappen.»' },
      { e: '📞', t: 'Ring han som sluttet i 2019', fail: 'Han tar ikke telefonen. Det er litt av problemet.' } ],
    timeout: 'Ola ventet litt for lenge på inspirasjon. Gassen ventet ikke.' },
  { id: 'stillas', title: 'Stillasrøret', img: 'ml_stillas', loss: 2.1, survive: 8,
    who: 'Svein, stillasbygger', say: '«Åtte meter stillasrør i kuling – hva kan gå galt?»',
    hint: 'Hold ◀ ▶ nede og hold pilen i det grønne. Ikke la rørspissen nå røde knapper.',
    src: 'Inspirert av ekte hendelse: en last som pendlet og dunket borti noe under en løfteoperasjon, slik at en gjenstand falt (Petroleumstilsynets gransking av fallende gjenstand).',
    type: 'balance', win: 'Rørspissen holdt seg på trygg avstand fra både ventil og knapp. Svein: «Det var ingen vind. Bare litt fri bevegelse.»',
    fail: 'Rørspissen fant knappen. Av alle de tingene den kunne truffet.', timeout: '' },
  { id: 'maake', title: 'Måke i turbininntaket', img: 'ml_maake', loss: 5.3, time: 10,
    who: 'Wenche, kantina', say: '«Den vil ha lompe. Hvis den får lompe, flyr den bort. Tror jeg.»',
    hint: 'Trykk KAST når markøren står i det grønne feltet – bort fra inntaket.',
    src: 'Inspirert av ekte hendelse: biologisk materiale i et turbininntak kan senke selvantennelsestemperaturen i filtrene (Petroleumstilsynets gransking, 2021).',
    type: 'gull', win: 'Lompa landet på kaia. Måken fulgte etter. Turbinen fikk fortsette uten ekstra proteiner.',
    fail: 'Måken tok lompa – og turbinen tok måken. Slikt blir det trip av.', timeout: 'Måken ble lei av å vente og valgte selv. Den valgte feil.' },
  { id: 'kaffe', title: 'Kaffe på kontrollpanelet', img: 'ml_kaffe', loss: 1.2, time: 6,
    who: 'Sjefen', say: '«… og derfor er strategien klar!» (Sjefen peker med hele armen. Kaffekoppen er ikke med på strategien.)',
    hint: 'Dra koppen til det grønne underlaget, eller trykk på den flere ganger.',
    src: 'Inspirert av ekte hendelse: elektrisk brann i et rom ved siden av kontrollrommet – røyken tvang kontrollrommet til å evakueres (Havtil-gransking, 2025).',
    type: 'cup', win: 'Koppen står trygt på underlaget. Panelet er tørt, sjefen er uvitende, og kaffen er fortsatt varm.',
    fail: 'Koppen valgte panelet. Panelet valgte ESD.', timeout: '' },
  { id: 'nyansatt', title: 'Den røde knappen', img: 'ml_nyansatt', loss: 0.9, survive: 8,
    who: 'Ny-ansatt', say: '«Hva skjer hvis jeg trykker på den? Bare nysgjerrig!»',
    hint: 'Trykk KAST KVIKK LUNSJ hver gang nysgjerrigheten stiger. Sjokolade slår knapper.',
    src: 'Inspirert av vanlige hendelsestyper: feil knapp eller nødstopp aktiveres ved en feil – et gjenganger-tema i rapporter om menneskelige faktorer.',
    type: 'hire', win: 'Han fikk en Kvikk Lunsj og en omvisning i stedet. Beste første dag noensinne.',
    fail: 'Knappen ble trykket. Gratulerer, du er nå en del av historien. Og anlegget er en del av nedstengningen.', timeout: '' },
  { id: 'sjef', title: 'Hva gjør denne knappen?', img: 'ml_sjef', loss: 1.5, time: 8,
    who: 'Sjefen', say: '«Hva gjør egentlig denne knappen, sa du?»',
    hint: 'Sjefen er nysgjerrig. Hva kan du lede oppmerksomheten hans mot?',
    src: 'Inspirert av vanlige hendelsestyper: nysgjerrige gjester og feil knapp – et gjenganger-tema i rapporter om menneskelige faktorer.',
    type: 'choice', opts: [
      { e: '🤷', t: '«Ingenting, sjef.»', fail: '«Da kan jo ikke skade å trykke!» sa sjefen, og det gjorde han. Det kunne skade.' },
      { e: '📊', t: '«La meg vise deg organisasjonskartet!»', ok: 1, win: 'Sjefen glemte knappen helt. Han ble borte i tre timer og kom ut med et nytt kart.' },
      { e: '🔴', t: '«Prøv selv.»', fail: 'Dette var ikke nøkkelen til karrieren. Det var nøkkelen til trippen.' } ],
    timeout: 'Mens du tenkte, tenkte sjefen også. Han tenkte «trykk».' },
  { id: 'gassmaaler', title: 'Måleren piper', img: 'ml_gassmaaler', loss: 3.1, time: 9,
    who: 'Leif, operatør', say: '«Den er sikkert ødelagt. Den pleier å pipe.»',
    hint: 'En gassmåler som piper kan bety gass. Hva er tryggest?',
    src: 'Inspirert av ekte hendelse: gassmåleren slo ut gjentatte ganger og man antok først at måleren var feil (Havtil-gransking av kjemisk eksponering, 2025).',
    type: 'choice', opts: [
      { e: '🔇', t: 'Skru av lyden', fail: 'Måleren var ikke ødelagt. Gassen var ikke ødelagt heller.' },
      { e: '🏃', t: 'Gå ut av området og meld fra', ok: 1, win: 'Kontrollrommet fikk beskjed, området ble sperret, og måleren fikk æren (og ny kaffe).' },
      { e: '🔋', t: 'Bytt batteri', fail: 'Nytt batteri, samme gass.' } ],
    timeout: 'Pipelyden ble en del av lydbildet, som alt annet.' }
];

const HVO_L = ['«Jeg skal ikke si «hva var det jeg sa». Jeg skal bare se på deg.»', '«Alarmen virker i alle fall. Det er jo en trøst.»', '«Gult kort? Rødt kort? Jeg tror vi gikk rett til svart.»', '«Jeg så det ikke. Jeg så det ikke. Jeg så det.»'];
const BOSS_L = ['«Fakkelen ser veldig flott ut fra kontoret mitt. Dessverre.»', '«Bare rolig, folkens. Det er bare noen milliarder.»', '«Noen må ringe Oslo. Ikke jeg.»', '«Hvem trykket? … Nei, la oss ta det etterpå.»'];
const COL_L = ['«Jeg tok med lompa. Prioriteringer.»', '«Telle hjelmer, alle på bussen! … Hvor er Kåre?» – «Bakerst. Han sveiser fortsatt i hodet.»', '«Mønstringsliste: alle til stede. Mest fordi ingen ville gå glipp av dette.»', '«Det er helt greit. Jeg trengte uansett en lang helg.»'];

const CSS = `
#oyaMilliard .mlbg{position:absolute;inset:-3%;background:center/cover no-repeat;filter:brightness(.42) saturate(.9);transform:scale(1.05)}
#oyaMilliard .mlwrap{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top) + 56px) 12px calc(env(safe-area-inset-bottom) + 10px);max-width:540px;margin:0 auto;overflow:hidden}
#oyaMilliard .mlL{width:100%;flex:none;position:relative}
#oyaMilliard .mlR{width:100%;flex:1;min-height:0;display:flex;flex-direction:column;gap:7px}
#oyaMilliard .mlcard{position:relative;width:100%;aspect-ratio:4/3;border-radius:18px;overflow:hidden;border:2px solid rgba(255,255,255,.2);box-shadow:0 10px 30px rgba(0,0,0,.55);background:#0a1626}
#oyaMilliard .mlcard img.mlimg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .15s linear}
#oyaMilliard .mlttl{position:absolute;left:8px;top:8px;background:rgba(10,24,40,.88);border:1px solid rgba(255,201,74,.55);color:#ffc94a;font-weight:900;font-size:13.5px;padding:4px 10px;border-radius:12px;max-width:80%}
#oyaMilliard .mlnum{position:absolute;right:8px;top:8px;background:rgba(10,24,40,.88);border-radius:12px;font-weight:900;font-size:12px;padding:4px 8px;color:#c9d8e6}
#oyaMilliard .mlbub{position:absolute;left:8px;right:8px;bottom:8px;background:rgba(255,255,255,.95);color:#0b1f33;border-radius:14px;padding:7px 11px;font-weight:800;font-size:13px;line-height:1.28;box-shadow:0 6px 16px rgba(0,0,0,.5)}
#oyaMilliard .mlbub b{display:block;font-size:11px;color:#b3401a;letter-spacing:.02em;margin-bottom:1px}
#oyaMilliard .mltag{position:absolute;right:10px;top:42px;background:#ffd23f;color:#1d1400;font-weight:900;font-size:12.5px;padding:5px 9px;border-radius:6px;transform:rotate(3deg);box-shadow:0 4px 10px rgba(0,0,0,.5);max-width:46%;text-align:center;line-height:1.15}
#oyaMilliard .mlfx{position:absolute;inset:0;pointer-events:none}
#oyaMilliard .mlfx.red{animation:mlred .5s ease 2;background:rgba(255,30,20,.55)}
@keyframes mlred{50%{background:rgba(255,30,20,0)}}
#oyaMilliard .mlfx.green{animation:mlgrn .7s ease 1;background:rgba(60,230,120,.4)}
@keyframes mlgrn{to{background:rgba(60,230,120,0)}}
#oyaMilliard .mltimer{height:11px;border-radius:7px;background:rgba(0,0,0,.5);overflow:hidden;border:1px solid rgba(255,255,255,.18);flex:none}
#oyaMilliard .mltimer i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#e23,#ffc94a,#3ecf6a);background-size:300% 100%;transition:none}
#oyaMilliard .khint{display:none}
#oyaMilliard .mlwrap.pre,#oyaMilliard .mlwrap.post{visibility:hidden}
#oyaMilliard .mlhint{flex:none;text-align:center;font-weight:800;font-size:13.5px;line-height:1.3;color:#ffc94a;background:rgba(10,24,40,.88);border:1px solid rgba(255,201,74,.45);border-radius:14px;padding:6px 10px}
#oyaMilliard .mlsrc{font-size:10.8px;line-height:1.3;color:#9fb6c9;font-style:italic;flex:none;padding:0 2px}
#oyaMilliard .mlctl{display:flex;flex-direction:column;gap:7px;justify-content:center;flex:1;min-height:0}
#oyaMilliard .mlb{display:flex;align-items:center;gap:10px;text-align:left;width:100%;min-height:52px;padding:8px 12px;border-radius:15px;background:rgba(12,26,44,.94);border:2px solid rgba(255,255,255,.2);color:#f3f7fb;font-weight:900;font-size:14.5px;line-height:1.2;font-family:inherit;cursor:pointer}
#oyaMilliard .mlb .em{font-size:26px;flex:none;width:34px;text-align:center}
#oyaMilliard .mlb:active{transform:scale(.97)}
#oyaMilliard .mlb.glow,#oyaMilliard .mlit.glow{border-color:#ffc94a;box-shadow:0 0 0 3px rgba(255,201,74,.35),0 0 18px rgba(255,201,74,.6);animation:mlpulse .8s ease-in-out infinite}
@keyframes mlpulse{50%{transform:scale(1.025)}}
#oyaMilliard .mlb.mlbig{justify-content:center;min-height:64px;font-size:18px;background:linear-gradient(#ff9a4a,#e0661a);color:#1b0f04;border-color:#ffd9a8}
#oyaMilliard .mlb.mlsec{min-height:42px;font-size:12.5px;opacity:.9}
#oyaMilliard .mlb.picked{border-color:#ff6b6b;background:rgba(80,12,12,.95)}
#oyaMilliard .mlitems{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#oyaMilliard .mlit{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:86px;padding:6px 4px;border-radius:15px;background:rgba(12,26,44,.94);border:2px solid rgba(255,255,255,.2);color:#f3f7fb;font-weight:900;font-size:12.5px;text-align:center;line-height:1.15;touch-action:none;cursor:grab;font-family:inherit}
#oyaMilliard .mlit .em{font-size:36px;line-height:1}
#oyaMilliard .mltgt{text-align:center;font-weight:800;font-size:12.5px;color:#ffc94a}
#oyaMilliard .mlghost{position:fixed;z-index:60;font-size:48px;pointer-events:none;transform:translate(-50%,-50%);filter:drop-shadow(0 6px 8px rgba(0,0,0,.6))}
#oyaMilliard .mlgauge{position:relative;height:26px;border-radius:13px;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.2);overflow:hidden}
#oyaMilliard .mlgauge i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#3ecf6a,#ffc94a,#e23);background-size:var(--gs,100%) 100%}
#oyaMilliard .mlgauge span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:12.5px;text-shadow:0 1px 3px #000}
#oyaMilliard .mlbal{position:relative;height:38px;border-radius:12px;background:linear-gradient(90deg,#8d1d1d 0 8%,#b38a1e 8% 24%,#1f7a3d 24% 76%,#b38a1e 76% 92%,#8d1d1d 92%);border:2px solid rgba(255,255,255,.3);overflow:hidden}
#oyaMilliard .mlbal b{position:absolute;top:2px;bottom:2px;width:12px;margin-left:-6px;border-radius:6px;background:#fff;box-shadow:0 0 10px #fff,0 2px 4px #000}
#oyaMilliard .mlpair{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#oyaMilliard .mlzone{position:relative;height:46px;border-radius:12px;overflow:hidden;border:2px solid rgba(255,255,255,.3);background:linear-gradient(90deg,#1f7a3d 0 34%,#4a5563 34% 66%,#8d1d1d 66%)}
#oyaMilliard .mlzone span{position:absolute;top:50%;transform:translateY(-50%);font-size:11.5px;font-weight:900;text-shadow:0 1px 2px #000}
#oyaMilliard .mlzone b{position:absolute;top:2px;bottom:2px;width:10px;margin-left:-5px;border-radius:5px;background:#fff;box-shadow:0 0 10px #fff}
#oyaMilliard .mldesk{position:relative;height:96px;border-radius:14px;border:2px solid rgba(255,255,255,.25);background:linear-gradient(#5a3f26,#3a2616);overflow:hidden;touch-action:none}
#oyaMilliard .mldanger{position:absolute;left:0;top:0;bottom:0;width:30%;background:repeating-linear-gradient(135deg,rgba(220,40,30,.55) 0 10px,rgba(60,10,10,.6) 10px 20px);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:11.5px;text-align:center;text-shadow:0 1px 2px #000}
#oyaMilliard .mlcoast{position:absolute;right:8%;top:50%;width:64px;height:64px;margin-top:-32px;border-radius:50%;border:3px dashed #5cf08a;background:rgba(60,200,100,.25);display:flex;align-items:flex-end;justify-content:center;font-size:10px;font-weight:900;color:#c6ffd6;padding-bottom:2px}
#oyaMilliard .mlcup{position:absolute;top:50%;font-size:46px;margin:-26px 0 0 -23px;touch-action:none;cursor:grab;line-height:1;filter:drop-shadow(0 6px 6px rgba(0,0,0,.5))}
#oyaMilliard .mlverd{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:14px;text-align:center;background:rgba(6,22,14,.78);animation:omin .25s}
#oyaMilliard .mlverd.bad{background:rgba(40,6,6,.82)}
#oyaMilliard .mlverd h4{margin:0;font-size:26px}
#oyaMilliard .mlverd p{margin:0;font-size:14px;line-height:1.35;font-weight:800;color:#e9f3ee}
#oyaMilliard .mlverd small{font-size:13px;font-weight:900;color:#6fe28a}
/* trip */
#oyaMilliard .mltrip{position:absolute;inset:0;z-index:18;background:#050b14;overflow:hidden}
#oyaMilliard .mltrip .tbg{position:absolute;inset:0;background:center/cover no-repeat;animation:mlzoom 4s ease-out forwards}
@keyframes mlzoom{from{transform:scale(1.02)}to{transform:scale(1.12)}}
#oyaMilliard .mltrip .tshade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.65),rgba(0,0,0,0) 28%,rgba(0,0,0,0) 52%,rgba(0,0,0,.88))}
#oyaMilliard .mltrip .tred{position:absolute;inset:0;background:rgba(255,20,10,.5);animation:mlred .6s ease infinite;mix-blend-mode:screen;pointer-events:none}
#oyaMilliard .mltrip .tban{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 58px);text-align:center;font-weight:900;font-size:25px;letter-spacing:.04em;text-shadow:0 3px 10px #000;padding:0 10px;animation:omin .3s}
#oyaMilliard .mltrip .tban small{display:block;font-size:13px;letter-spacing:0;font-weight:800;color:#ffd2cc;margin-top:3px}
#oyaMilliard .mltrip .tbot{position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 14px);display:flex;flex-direction:column;gap:10px;align-items:center}
#oyaMilliard .mltrip .tsay{display:flex;gap:10px;align-items:center;background:rgba(255,255,255,.95);color:#0b1f33;border-radius:16px;padding:8px 12px 8px 8px;max-width:480px;font-weight:800;font-size:14px;line-height:1.3;animation:omin .3s;box-shadow:0 8px 22px rgba(0,0,0,.6)}
#oyaMilliard .mltrip .tsay img{width:52px;height:52px;border-radius:50%;object-fit:cover;flex:none;border:2px solid #ffc94a}
#oyaMilliard .mltrip .tsay b{display:block;font-size:11px;color:#b3401a}
#oyaMilliard .mltrip .tally{font-weight:900;font-size:34px;color:#ff5a4a;text-shadow:0 3px 12px #000;text-align:center;line-height:1}
#oyaMilliard .mltrip .tally small{display:block;font-size:12px;color:#ffd2cc;letter-spacing:.1em;text-transform:uppercase;margin-top:3px}
#oyaMilliard .mltrip .tskip{position:absolute;right:10px;bottom:calc(env(safe-area-inset-bottom) + 10px);z-index:2;background:rgba(10,24,40,.8);border:1px solid rgba(255,255,255,.3);color:#fff;font-weight:800;font-size:12px;padding:6px 10px;border-radius:12px;font-family:inherit}
#oyaMilliard.trip .kpause,#oyaMilliard.trip .khud{visibility:hidden}
#oyaMilliard .mlwin{position:absolute;inset:0;z-index:18;background:#050b14}
#oyaMilliard .mlwin .tbg{position:absolute;inset:0;background:center/cover no-repeat;animation:mlzoom 5s ease-out forwards}
#oyaMilliard .mlwin .tshade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.5),rgba(0,0,0,0) 30%,rgba(0,0,0,0) 50%,rgba(0,0,0,.85))}
@media (orientation:landscape) and (max-height:520px){
  #oyaMilliard .mlwrap{flex-direction:row;max-width:none;padding:calc(env(safe-area-inset-top) + 52px) 12px 8px;gap:12px;align-items:stretch}
  #oyaMilliard .mlL{width:50%;flex:none}
  #oyaMilliard .mlbub{position:static;margin-top:6px;font-size:11.5px;padding:5px 9px}
  #oyaMilliard .mlR{flex:1}
  #oyaMilliard .mlb{min-height:44px;padding:5px 10px;font-size:13px}
  #oyaMilliard .mlb .em{font-size:22px}
  #oyaMilliard .mlit{min-height:66px}#oyaMilliard .mlit .em{font-size:28px}
  #oyaMilliard .mlsrc{font-size:10px}
  #oyaMilliard .mltrip .tban{top:calc(env(safe-area-inset-top) + 8px);font-size:20px;left:120px;right:70px}
  #oyaMilliard .mltrip .tbot{flex-direction:row;align-items:flex-end;justify-content:space-between}
  #oyaMilliard .mltrip .tally{font-size:26px}
  #oyaMilliard .mlverd h4{font-size:20px}#oyaMilliard .mlverd p{font-size:12px}
}`;

/* ---------- spillet ---------- */
function run(opts = {}) {
  return new Promise(resolve => {
    const M = window.OyaMini, IMG = M.IMG, S = M.S, tone = M.tone, rnd = M.rnd, clamp = M.clamp;
    const only = new URLSearchParams(location.search).get('ml');
    const G = M.shell({
      id: 'oyaMilliard', resolve, bestKey: 'oya-best-milliard',
      hint: 'Les oppdraget og se på bildet. Én feil, så er du medlem.',
      wave: 'Oppdrag 1/' + N_RUN, lifeIcon: '💰',
      leave: 'Vil du forlate Milliardklubben? Fremgangen i denne runden går tapt.',
      pauseText: 'Anlegget venter. Det er det det er best til.',
      css: CSS,
      body: `<div class="mlbg" style="background-image:url(${IMG('bg_pipe')})"></div><div class="kvig"></div>
        <div class="mlwrap pre" id="mlWrap"><div class="mlL"><div class="mlcard" id="mlCard"><img class="mlimg" id="mlImg" alt=""><div class="mlttl" id="mlTtl"></div><div class="mlnum" id="mlNum"></div><div class="mltag" id="mlTag" style="display:none"></div><div class="mlfx" id="mlFx"></div></div><div class="mlbub" id="mlBub"></div></div>
        <div class="mlR"><div class="mltimer" id="mlTimer"><i id="mlBar"></i></div><div class="mlhint" id="mlHint"></div><div class="mlctl" id="mlCtl"></div><div class="mlsrc" id="mlSrc"></div></div></div>`
    });
    const { q, R, view } = G;
    const card = q('#mlCard'), ctl = q('#mlCtl'), bar = q('#mlBar');
    let order = only ? [SC.find(s => s.id === only) || SC[0]] : shuf(SC).slice(0, N_RUN);
    if (only) order = Array.from({ length: N_RUN }, () => order[0]);
    // første oppdrag er alltid et lett, fast ett
    if (!only) { const e = order.findIndex(s => s.id === 'sveis' || s.id === 'sjef' || s.id === 'habitat'); if (e > 0) [order[0], order[e]] = [order[e], order[0]]; }
    let idx = 0, cur = null, cleared = 0, saved = 0, hints = 0, tripping = false, timers = [], sirenIv = 0;
    const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
    const hud2 = () => { G.hud(''); q('#kWave').style.display = 'none'; q('#kLives').textContent = '💰 +' + fmt(saved) + ' mrd'; };
    const rc = () => card.getBoundingClientRect();
    G.hint = (t) => { q('#mlHint').textContent = t; };
    G.R.addEventListener('contextmenu', e => e.preventDefault());

    function setBar(frac, mode) {
      frac = clamp(frac, 0, 1); bar.style.width = (frac * 100) + '%';
      bar.style.backgroundSize = frac > 0 ? (100 / frac) + '% 100%' : '100% 100%';
      if (mode === 'progress') { bar.style.backgroundPosition = '100% 0'; bar.style.background = 'linear-gradient(90deg,#3a9bd6,#3ecf6a)'; }
    }
    function btn(cls, em, label, onTap) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'mlb ' + cls;
      b.innerHTML = (em ? `<span class="em">${em}</span>` : '') + `<span>${label}</span>`;
      b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!G.paused && !G.ended && cur && !cur.done) { onTap(e, b); } });
      return b;
    }

    /* ---- kontekst per oppdrag ---- */
    function start(def) {
      q('#mlWrap').classList.remove('pre');
      const C = { def, t: 0, done: false, tmax: def.time ? def.time * clamp(1 - idx * .03, .78, 1) : 0, tleft: 0, mode: 'timer', update: null, glowEls: [], glowAt: 3.4, glowed: false, tries: 0 };
      cur = C; C.tleft = C.tmax;
      q('#mlImg').src = IMG(def.img); q('#mlImg').style.transform = '';
      q('#mlTtl').textContent = def.title; q('#mlNum').textContent = (idx + 1) + ' / ' + N_RUN;
      q('#mlBub').innerHTML = `<b>${def.who}</b>${def.say}`;
      const tg = q('#mlTag'); if (def.tag) { tg.style.display = ''; tg.textContent = def.tag; } else tg.style.display = 'none';
      q('#mlSrc').textContent = def.src;
      const f = q('#mlFx'); f.className = 'mlfx';
      ctl.innerHTML = ''; setBar(1);
      bar.style.background = ''; bar.style.backgroundSize = '';
      G.hint(def.hint, 6); hud2();
      ({ items: buildItems, choice: buildChoice, valve: buildValve, balance: buildBalance, gull: buildGull, cup: buildCup, hire: buildHire }[def.type])(C, def);
      S.click();
    }
    function glow() { if (cur && !cur.glowed && !cur.done) { cur.glowed = true; hints++; cur.glowEls.forEach(e => e.classList.add('glow')); } }
    function win(line, why) {
      const C = cur; if (!C || C.done) return; C.done = true;
      cleared++; const gain = C.def.loss * .9; saved += gain;
      const bonus = C.tmax && C.mode === 'timer' ? Math.round(C.tleft * 8) : 30;
      G.combo++; G.score += (100 + bonus) * G.mult(); G.pc(); S.ok(); S.ding();
      q('#mlFx').className = 'mlfx green';
      const v = document.createElement('div'); v.className = 'mlverd'; v.innerHTML = `<h4>✅ Anlegget går videre!</h4><p>${line}</p><small>+${fmt(gain)} mrd spart</small>`; card.appendChild(v);
      const r = rc(); G.float('+' + fmt(gain) + ' mrd', '#6fe28a', r.left + r.width / 2, r.top + r.height / 2);
      hud2(); setBar(C.mode === 'progress' ? 1 : C.tleft / (C.tmax || 1));
      later(() => { idx++; v.remove(); next(); }, 2300);
    }
    function fail(line, why) {
      const C = cur; if (!C || C.done) return; C.done = true; tripping = true;
      G.combo = 0; S.bad(); S.hit(); G.shake();
      q('#mlFx').className = 'mlfx red';
      const v = document.createElement('div'); v.className = 'mlverd bad'; v.innerHTML = `<h4>💥 Å nei …</h4><p>${line}</p>`; card.appendChild(v);
      hud2();
      later(() => trip(C.def, line), 1700);
    }
    function next() {
      if (idx >= N_RUN) return winRun();
      start(order[idx]);
    }

    /* ---- typer ---- */
    function buildChoice(C, def) {
      shuf(def.opts).forEach(o => {
        const b = btn('', o.e, o.t, () => { if (o.ok) win(o.win); else { b.classList.add('picked'); fail(o.fail); } });
        if (o.ok) C.glowEls.push(b);
        ctl.appendChild(b);
      });
      C.onTimeout = () => fail(def.timeout);
    }
    function buildItems(C, def) {
      const t = document.createElement('div'); t.className = 'mltgt'; t.textContent = '⬇ ' + def.target; ctl.appendChild(t);
      const grid = document.createElement('div'); grid.className = 'mlitems'; ctl.appendChild(grid);
      shuf(def.items).forEach(o => {
        const el = document.createElement('button'); el.type = 'button'; el.className = 'mlit'; el.innerHTML = `<span class="em">${o.e}</span><span>${o.t}</span>`;
        if (o.ok) C.glowEls.push(el);
        const apply = () => { if (C.done) return; if (o.ok) win(o.win); else fail(o.fail); };
        bindDrag(el, o.e, apply); grid.appendChild(el);
      });
      C.onTimeout = () => fail(def.timeout);
    }
    function bindDrag(el, emoji, apply) {
      el.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation(); if (G.paused || G.ended || !cur || cur.done) return;
        const sx = e.clientX, sy = e.clientY; let ghost = null, moved = 0;
        try { el.setPointerCapture(e.pointerId); } catch (x) {}
        const mv = ev => { moved = Math.max(moved, Math.hypot(ev.clientX - sx, ev.clientY - sy));
          if (moved > 12) { if (!ghost) { ghost = document.createElement('div'); ghost.className = 'mlghost'; ghost.textContent = emoji; R.appendChild(ghost); el.style.opacity = .4; }
            ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; } };
        const up = ev => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
          el.style.opacity = ''; if (ghost) ghost.remove(); const r = rc();
          const over = ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top - 20 && ev.clientY < r.bottom + 20;
          if (moved <= 12 || over) apply(); };
        el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      });
    }
    function buildValve(C, def) {
      let open = 60, temp = .14; C.tmax = 0; C.glowAt = 2.2;
      const g = document.createElement('div'); g.className = 'mlgauge'; g.innerHTML = `<i id="vT"></i><span id="vTx"></span>`; ctl.appendChild(g);
      const b1 = btn('mlbig', '🛞', 'SKRU IGJEN', () => { if (open <= 0) return; open = Math.max(0, open - 8); S.click(); tone(300 + (60 - open) * 6, .06, 'square', .05);
        const r = rc(); G.float('klikk', '#ffc94a', r.left + r.width * .3, r.top + r.height * .55);
        if (open <= 0) win('Ventilen står på 0 %. Filteret kjølnet, og 40 000 insekter måtte finne seg en ny plass.'); });
      const b2 = btn('mlsec', '🔓', 'Åpne mer – det kjøler vel ned?', () => { open = Math.min(100, open + 20); temp = Math.min(1, temp + .1); S.bad(); G.float('Neida!', '#ff8a8a', rc().left + 80, rc().top + 80); });
      ctl.appendChild(b1); ctl.appendChild(b2); C.glowEls.push(b1);
      C.update = dt => { temp += dt * (open / 60) * .17 * (1 + (1 - clamp(1 - idx * .03, .78, 1)) * 1.5); if (open <= 0) temp = Math.max(.1, temp - dt * .3);
        g.querySelector('#vT').style.width = (temp * 100) + '%'; g.querySelector('#vT').style.setProperty('--gs', (100 / Math.max(.05, temp)) + '%');
        g.querySelector('#vTx').textContent = `🌡️ Filterboks ${Math.round(20 + temp * 380)} °C · Ventil ${Math.round(open)} %`;
        setBar(1 - temp);
        if (temp >= 1) fail(def.timeout + ' Selvantennelse. Fakling anbefales.'); };
    }
    function buildBalance(C, def) {
      C.mode = 'progress'; C.tmax = def.survive; let p = .0, v = 0, wind = 0, dir = 0, danger = 0;
      const bal = document.createElement('div'); bal.className = 'mlbal'; bal.innerHTML = '<b id="bP"></b>'; ctl.appendChild(bal);
      const pair = document.createElement('div'); pair.className = 'mlpair'; ctl.appendChild(pair);
      const mk = (d, lab) => { const b = btn('mlbig', '', lab, () => {}); b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); dir = d; try { b.setPointerCapture(e.pointerId); } catch (x) {} };
        const off = () => { if (dir === d) dir = 0; }; b.onpointerup = off; b.onpointercancel = off; b.onlostpointercapture = off; pair.appendChild(b); return b; };
      mk(-1, '◀'); mk(1, '▶');
      const key = e => { if (e.key === 'ArrowLeft') dir = e.type === 'keydown' ? -1 : 0; if (e.key === 'ArrowRight') dir = e.type === 'keydown' ? 1 : 0; };
      document.addEventListener('keydown', key); document.addEventListener('keyup', key);
      C.cleanup = () => { document.removeEventListener('keydown', key); document.removeEventListener('keyup', key); };
      const diff = 2 - clamp(1 - idx * .03, .78, 1);
      C.update = dt => { C.tleft = C.tmax - C.t;
        wind += (Math.random() - .5) * 14 * dt * diff; wind *= (1 - .3 * dt); wind = clamp(wind, -1.3, 1.3);
        v += (wind * 2 + dir * 3.2) * dt; v *= (1 - .6 * dt); p += v * dt; p = clamp(p, -1.1, 1.1);
        bal.querySelector('#bP').style.left = (50 + p * 50) + '%'; q('#mlImg').style.transform = `rotate(${(p * 1.6).toFixed(2)}deg) scale(1.06)`;
        if (Math.abs(p) > .86) { danger += dt; if (danger > .45) return fail(def.fail); } else danger = Math.max(0, danger - dt * .5);
        setBar(C.t / C.tmax, 'progress');
        if (C.t >= C.tmax) win(def.win); };
      C.glowEls.push(...pair.children);
    }
    function buildGull(C, def) {
      const z = document.createElement('div'); z.className = 'mlzone'; z.innerHTML = '<span style="left:8px">✅ KAIA</span><span style="left:50%;transform:translate(-50%,-50%);opacity:.8">bom</span><span style="right:8px">💥 INNTAKET</span><b id="gM"></b>'; ctl.appendChild(z);
      const b = btn('mlbig', '🥔', 'KAST LOMPA!', () => { const m = marker(C.t); C.tries++;
        if (m < .34) { win(def.win); }
        else if (m > .66) { fail(def.fail); }
        else { S.bad(); G.float('Bom!', '#ffc94a', rc().left + rc().width / 2, rc().top + 50); if (C.tries >= 3) fail('Måken ga opp lompa-ventingen og flyttet inn i turbinen.'); else G.hint('Bom! Prøv igjen – sikt mot grønt.', 2.2); } });
      ctl.appendChild(b); C.glowEls.push(z);
      const diff = 2 - clamp(1 - idx * .03, .78, 1);
      const marker = t => .5 + .5 * Math.sin(t * 2.5 * diff);
      C.update = dt => { z.querySelector('#gM').style.left = (marker(C.t) * 100) + '%'; };
      C.onTimeout = () => fail(def.timeout);
    }
    function buildCup(C, def) {
      const desk = document.createElement('div'); desk.className = 'mldesk'; desk.innerHTML = '<div class="mldanger">⚠ PANEL</div><div class="mlcoast">UNDERLAG</div><div class="mlcup" id="cup">☕</div>'; ctl.appendChild(desk);
      const hintEl = document.createElement('div'); hintEl.className = 'mltgt'; hintEl.textContent = '⬆ Dra koppen til det grønne underlaget – eller trykk på den'; ctl.appendChild(hintEl);
      const cup = desk.querySelector('#cup'); let x = .14, drag = false;
      const place = () => { cup.style.left = (x * 100) + '%'; };
      const goalX = () => { const r = desk.getBoundingClientRect(), c = desk.querySelector('.mlcoast').getBoundingClientRect(); return (c.left + c.width / 2 - r.left) / r.width; };
      const check = () => { if (x >= goalX() - .06 && !C.done) win(def.win); };
      cup.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (G.paused || C.done) return; drag = true; C.moved = 0; C.sx = e.clientX; try { cup.setPointerCapture(e.pointerId); } catch (x2) {} });
      cup.addEventListener('pointermove', e => { if (!drag) return; const r = desk.getBoundingClientRect(); C.moved = Math.max(C.moved, Math.abs(e.clientX - C.sx)); x = clamp((e.clientX - r.left) / r.width, .06, .94); place(); check(); });
      const up = () => { if (!drag) return; drag = false; if (C.moved < 8) { x = clamp(x + .26, .06, .94); S.click(); place(); check(); } };
      cup.addEventListener('pointerup', up); cup.addEventListener('pointercancel', () => { drag = false; });
      place(); C.glowEls.push(desk.querySelector('.mlcoast'));
      C.update = dt => { C.tleft = Math.max(0, C.tmax - C.t); const tilt = 1 - C.tleft / C.tmax; cup.style.transform = `rotate(${(tilt * 55 + Math.sin(C.t * 14) * 3 * tilt).toFixed(1)}deg)`; setBar(C.tleft / C.tmax); };
      C.onTimeout = () => fail(def.fail);
    }
    function buildHire(C, def) {
      C.mode = 'progress'; C.tmax = def.survive; let cur_ = .1, taps = 0;
      const g = document.createElement('div'); g.className = 'mlgauge'; g.innerHTML = '<i id="hC"></i><span id="hTx">Nysgjerrighet</span>'; ctl.appendChild(g);
      const lines = ['«Ooh, sjokolade!»', '«Hmm, en til?»', '«Men hva gjør knappen?»', '«Jeg tar med en for senere!»'];
      const b1 = btn('mlbig', '🍫', 'KAST KVIKK LUNSJ!', () => { cur_ = Math.max(0, cur_ - .34); taps++; S.ok(); q('#mlBub').innerHTML = `<b>${def.who}</b>${rnd(lines)}`; const r = rc(); G.float('🍫', '#ffc94a', r.left + r.width * .3, r.top + r.height * .6); });
      const b2 = btn('mlsec', '🔴', 'Trykk selv, for å vise ham hvor lite det skjer', () => fail(def.fail));
      ctl.appendChild(b1); ctl.appendChild(b2); C.glowEls.push(b1);
      const diff = 2 - clamp(1 - idx * .03, .78, 1);
      C.update = dt => { cur_ += dt * (.12 + C.t * .02) * diff; g.querySelector('#hC').style.width = (cur_ * 100) + '%'; g.querySelector('#hC').style.setProperty('--gs', (100 / Math.max(.05, cur_)) + '%');
        g.querySelector('#hTx').textContent = 'Nysgjerrighet ' + Math.round(cur_ * 100) + ' %'; setBar(C.t / C.tmax, 'progress');
        if (cur_ >= 1) return fail(def.fail); if (C.t >= C.tmax) win(def.win); };
    }

    /* ---- tick ---- */
    function tick(now) {
      const dt = Math.min(.05, (now - G.last) / 1000); G.last = now;
      const C = cur;
      if (C && !C.done && !G.paused && !G.ended && !tripping) {
        C.t += dt;
        if (C.tmax && C.mode === 'timer') { C.tleft = Math.max(0, C.tmax - C.t); setBar(C.tleft / C.tmax); }
        if (C.update) C.update(dt);
        if (!C.done && C.glowAt && !C.glowed && C.t > C.glowAt) glow();
        if (!C.done && C.tmax && C.mode === 'timer' && C.tleft <= 0 && C.onTimeout) { C.tleft = 0; C.onTimeout(); }
        if (C.tleft < 3 && C.tmax && C.mode === 'timer' && Math.floor(C.t * 4) !== C.lastBeep) { C.lastBeep = Math.floor(C.t * 4); if (Math.floor(C.tleft * 2) !== C.lb2) { C.lb2 = Math.floor(C.tleft * 2); tone(520, .04, 'square', .02); } }
      }
      G.tickHint(dt);
      G.raf = requestAnimationFrame(tick);
    }

    /* ---- trip: alarm, fakling, evakuering ---- */
    function siren(on) {
      clearInterval(sirenIv); if (!on) return; let k = 0;
      const beep = () => { tone(k++ % 2 ? 620 : 880, .32, 'sawtooth', .05); }; beep(); sirenIv = setInterval(beep, 360);
    }
    function trip(def, line) {
      if (G.ended) return;
      if (cur && cur.cleanup) cur.cleanup();
      R.classList.add('trip'); tripping = true; G.paused = true;
      const loss = def.loss + (Math.random() * 1.6 - .4) + (cleared * .15);
      const T = document.createElement('div'); T.className = 'mltrip';
      T.innerHTML = `<div class="tbg" id="tBg"></div><div class="tshade"></div><div class="tred" id="tRed"></div><div class="tban" id="tBan"></div><div class="tbot"><div class="tsay" id="tSay"></div><div class="tally"><span id="tVal">0,0</span> mrd<small>milliarder tapt</small></div></div><button class="tskip" id="tSkip">Hopp over ▶</button>`;
      R.appendChild(T);
      const tq = s => T.querySelector(s);
      const phases = [
        { img: 'ml_trip_alarm', ban: '🚨 PRODUKSJON STOPPET', sub: 'ESD-nedstenging utløst. ' + line, who: 'HVO', face: 'n_hvo', say: rnd(HVO_L), red: true, ms: 3600 },
        { img: 'ml_trip_fakkel', ban: '🔥 FAKLER – trykket slippes ut', sub: 'Fakkelen lyser opp natta (og regnskapet).', who: 'Installasjonsleder', face: 'n_installasjonsleder', say: rnd(BOSS_L), red: false, ms: 3600 },
        { img: 'ml_trip_buss', ban: '🚌 ØYA EVAKUERES', sub: 'Alle til mønstringsplass. Ro i rekkene, ikke i regnskapet.', who: 'Kollega', face: 'n_teamlead', say: rnd(COL_L), red: false, ms: 3800 }
      ];
      let ph = -1, t0 = performance.now(), total = phases.reduce((a, p) => a + p.ms, 0), tl = 0, over = false;
      function show(i) {
        ph = i; const p = phases[i];
        tq('#tBg').style.backgroundImage = `url(${IMG(p.img)})`; tq('#tBg').style.animation = 'none'; void tq('#tBg').offsetWidth; tq('#tBg').style.animation = '';
        tq('#tRed').style.display = p.red ? '' : 'none';
        tq('#tBan').innerHTML = `${p.ban}<small>${p.sub}</small>`; tq('#tBan').style.animation = 'none'; void tq('#tBan').offsetWidth; tq('#tBan').style.animation = '';
        tq('#tSay').innerHTML = `<img src="${IMG(p.face)}" alt=""><div><b>${p.who}</b>${p.say}</div>`; tq('#tSay').style.animation = 'none'; void tq('#tSay').offsetWidth; tq('#tSay').style.animation = '';
        if (i === 0) { siren(true); } else if (i === 1) { siren(false); tone(90, .8, 'sawtooth', .09, 0, 40); tone(180, .6, 'triangle', .05, .1, 60); } else { [392, 330, 262].forEach((f, k) => tone(f, .25, 'triangle', .06, k * .22)); }
      }
      show(0);
      NAV_trip();
      const iv = setInterval(() => {
        if (over) return; const e = performance.now() - t0;
        const k = Math.min(1, e / (total - 700)); const val = loss * (1 - Math.pow(1 - k, 2));
        tq('#tVal').textContent = fmt(val);
        let acc = 0, np = 0; for (let i = 0; i < phases.length; i++) { acc += phases[i].ms; if (e >= acc) np = i + 1; }
        if (np < phases.length && np !== ph) show(np);
        if (e >= total) { fin(); }
      }, 80);
      later(() => { const s = tq('#tSkip'); if (s) s.style.visibility = 'visible'; }, 1800); tq('#tSkip').style.visibility = 'hidden';
      tq('#tSkip').onclick = () => fin();
      function fin() {
        if (over) return; over = true; clearInterval(iv); siren(false); tq('#tVal').textContent = fmt(loss); T.remove(); R.classList.remove('trip');
        endLost(def, loss);
      }
      function NAV_trip() { G.NAV.set({ compact: true, back: () => fin(), home: () => { siren(false); G.toMain(); } }); }
    }
    function rankOf(n) { return n <= 1 ? 'Gullkort fra dag én' : n <= 3 ? 'Sølvmedlem' : n <= 5 ? 'Bronsemedlem' : 'Nesten-medlem (prøv hardere)'; }
    function endLost(def, loss) {
      q('#mlWrap').classList.add('post');
      const stars = cleared >= 6 ? 2 : cleared >= 3 ? 1 : 0;
      const nr = 4000 + Math.floor(Math.random() * 6000);
      G.lives = 1;
      G.finish(false, false, { stars, failTitle: 'Velkommen til Milliardklubben! 🥂',
        failLead: `Du er medlem nr. ${nr}. Medlemskapet kostet ${fmt(loss)} milliarder – kortet kommer med bussen. Rang: ${rankOf(cleared)}.`,
        statsHtml: `<div>${cleared}/${N_RUN}<small>oppdrag klart</small></div><div>${fmt(loss)}<small>mrd tapt</small></div><div>${Math.floor(G.score)}<small>poeng</small></div>` });
    }
    function winRun() {
      tripping = true; G.paused = true;
      const W = document.createElement('div'); W.className = 'mlwin';
      W.innerHTML = `<div class="tbg" style="background-image:url(${IMG('ml_vinn')})"></div><div class="tshade"></div><div class="tban" style="position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 58px);text-align:center;font-weight:900;font-size:25px;text-shadow:0 3px 10px #000;padding:0 10px">🏆 Anlegget gikk som det skulle<small style="display:block;font-size:13px;font-weight:800;color:#fff3c8;margin-top:3px">0 kroner tapt. Medlemskap i Milliardklubben: avslått.</small></div>`;
      q('#mlWrap').classList.add('post'); R.appendChild(W); [523, 659, 784, 1046, 1318].forEach((f, k) => tone(f, .22, 'triangle', .07, k * .1));
      G.NAV.set({ compact: true, back: () => fin(), home: G.toMain });
      const t = later(() => fin(), 3600); const sk = document.createElement('button'); sk.className = 'tskip'; sk.textContent = 'Videre ▶'; sk.style.cssText = 'position:absolute;right:10px;bottom:14px;background:rgba(10,24,40,.8);border:1px solid rgba(255,255,255,.3);color:#fff;font-weight:800;font-size:12px;padding:6px 10px;border-radius:12px;font-family:inherit'; sk.onclick = () => fin(); W.appendChild(sk);
      let over = false;
      function fin() {
        if (over) return; over = true; clearTimeout(t); W.remove(); G.lives = 3;
        const stars = hints <= 2 ? 3 : 2;
        G.finish(true, false, { stars, winTitle: 'Medlemskap avslått! 🏆', winLead: `Du holdt anlegget i gang og sparte omtrent ${fmt(saved)} milliarder. HVO vil gjerne ha deg i vernerunden. Kåre vil ha tilbake sveiseutstyret.`,
          statsHtml: `<div>${cleared}/${N_RUN}<small>oppdrag klart</small></div><div>${fmt(saved)}<small>mrd spart</small></div><div>${Math.floor(G.score)}<small>poeng</small></div>` });
      }
    }
    const origFinish = G.finish;
    G.finish = (won, quit, extra) => { siren(false); timers.forEach(clearTimeout); clearInterval(sirenIv); if (cur && cur.cleanup) cur.cleanup(); return origFinish(won, quit, extra); };

    G.intro({
      title: 'Velkommen til Milliardklubben',
      text: 'Åtte oppdrag på anlegget. Alt går fint – til noen skal «bare» sveise, skjære eller trykke på noe. Stopp det før noe tripper. Én feil, og du blir medlem.',
      how: [['👀', 'Les oppdraget og se på bildet'], ['👆', 'Trykk, dra eller hold – det står hva som gjelder'], ['🚨', 'Én feil = trip, fakling og evakuering']],
      best: +localStorage.getItem('oya-best-milliard') || 0, go: 'Start vakta ▶'
    }).then(ok => { if (ok) { G.last = performance.now(); next(); G.raf = requestAnimationFrame(tick); } });

    window.__milliard = {
      _debug: () => ({ id: cur && cur.def.id, idx, cleared, saved, hints, done: cur && cur.done, tripping, t: cur && cur.t }),
      _list: () => SC.map(s => s.id),
      _win: () => { if (cur) win(cur.def.say); },
      _fail: () => { if (cur) fail('Test-feil.'); },
      _skip: () => { const s = R.querySelector('.tskip'); if (s) s.click(); }
    };
  });
}
})();
