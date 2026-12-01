/* Anleggsquiz – hva går i systemene på Hammerfest LNG. window.OyaQuiz.run({story,n,trade}) -> Promise<ratio 0..1|null> */
(() => {
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const DISC = {
  pros: { e: '🛢️', n: 'Prosess / operatør' },
  mek: { e: '🔧', n: 'Mekanisk' },
  el: { e: '⚡', n: 'Elektro' },
  inst: { e: '🎛️', n: 'Instrument / automasjon' },
  hms: { e: '🦺', n: 'HMS / sikkerhet' },
  lab: { e: '🧪', n: 'Lab' },
  plan: { e: '📅', n: 'Vedlikeholdsplanlegging' },
  iso: { e: '🪜', n: 'Stillas / isolasjon' },
};

/*
  typ: mc | order | drag | disc
  a: index into opts for mc/disc, or array of correct ids in order, or {id:target}
*/
const BANK = [
  { id:'ror', typ:'mc', disc:'pros',
    q:'Brønnstrømmen fra Snøhvit-feltet kommer til Melkøya gjennom hva?',
    opts:['En 143 km lang rørledning fra undervannsanlegget','En lasteslange fra et produksjonsskip','En kort kai-ledning fra en plattform i sikte','Tankbil over fjellet'],
    a:0,
    why:'Snøhvit er bygd ut med undervannsbrønner uten installasjoner på havoverflaten. Brønnstrømmen går i en 143 kilometer lang rørledning til landanlegget på Melkøya.',
    src:'Equinor, «Snøhvit, Melkøya and Hammerfest LNG».' },
  { id:'subsea', typ:'mc', disc:'pros',
    q:'Hva er spesielt med utbyggingen av Snøhvit sammenlignet med mange andre felt?',
    opts:['Det er ingen overflateinstallasjoner på feltet – bare undervannsanlegg','Det er Norges største oljeplattform','Gassen brennes på feltet og sendes som strøm','Alt prosesseres ferdig på havbunnen til LNG'],
    a:0,
    why:'Snøhvit var den første store utbyggingen på norsk sokkel uten overflateinstallasjoner. Prosessering til LNG skjer på land, på Melkøya.',
    src:'Equinor, «Snøhvit, Melkøya and Hammerfest LNG».' },
  { id:'slug', typ:'mc', disc:'pros',
    q:'Hva er rollen til væskefangeren (slug catcher) i innløpet på Melkøya?',
    opts:['Å skille brønnstrømmen i gass, kondensat og vann/frostvæske','Å kjøle gassen direkte til −163 °C','Å lage elektrisk kraft av gassen','Å tømme hele rørledningen til sjø'],
    a:0,
    why:'Når blandingen kommer i land, ledes den først gjennom en væskefanger. Der skilles gass, kondensat og vann/frostvæske slik at de kan gå videre i hver sine systemer.',
    src:'Equinor, «Informasjon om risiko og beredskap – Hammerfest LNG» (2021).' },
  { id:'meg', typ:'mc', disc:'pros',
    q:'Hva brukes MEG (monoetylenglykol) til i Snøhvit-systemet?',
    opts:['Å hindre at det dannes hydrater (is-lignende plugger) i rørledningene','Å smøre kompressorene i kjølesystemet','Å farge gassen så lekkasjer synes','Å erstatte smøreolje i pumper'],
    a:0,
    why:'MEG er en frostvæske som hindrer hydratdannelse i rørledningene fra feltet. På anlegget tas MEG imot, regenereres, lagres og sendes ut igjen i rørene.',
    src:'Equinor, nyhet 18. nov. 2025 om MEG-tanker på HLNG.' },
  { id:'vann', typ:'mc', disc:'pros',
    q:'Hva skjer med vannet som skilles ut av brønnstrømmen, ifølge Equinors offentlige beskrivelse?',
    opts:['Det renses i et biologisk renseanlegg før det slippes til sjø','Det pumpes ubehandlet rett i havet','Det kjøles ned og selges som drikkevann','Det reinjiseres i LNG-tankene'],
    a:0,
    why:'Vann/frostvæske-blandingen skilles i et eget anlegg. Frostvæsken (MEG) brukes om igjen, mens vannet renses i et biologisk renseanlegg før utslipp til sjø.',
    src:'Equinor, risiko- og beredskapsheftet for Hammerfest LNG (2021).' },
  { id:'co2hvor', typ:'mc', disc:'pros',
    q:'Hvor blir CO₂ av etter at den er skilt ut av gassen på Melkøya?',
    opts:['Den sendes i rør tilbake til feltet og lagres i en formasjon under havbunnen','Den slippes alltid rett ut gjennom fakkelen','Den blandes inn i LNG-en for å gjøre den tyngre','Den selges som tørris i Hammerfest'],
    a:0,
    why:'CO₂ skilles fra naturgassen på land og sendes tilbake til Snøhvit-feltet, der den injiseres og lagres i en geologisk formasjon (offentlig omtalt som Tubåen, under en skiferkappe). Dette er et av de tidlige CCS-prosjektene i Norge.',
    src:'Equinor, «CO2-lagring på Snøhvit startet» (2008) og snohvit-siden.' },
  { id:'amin', typ:'mc', disc:'pros',
    q:'Hvordan skilles CO₂ typisk fra naturgassen i prosessen Equinor har beskrevet offentlig?',
    opts:['Med en aminløsning som binder CO₂, og som så slipper den løs igjen ved annen temperatur og trykk','Ved å fryse gassen til is og børste av CO₂','Med en stor magnet som trekker ut karbon','Ved å blande gassen med sjøvann i væskefangeren'],
    a:0,
    why:'Equinor har beskrevet at amin og naturgass møtes i en tank ved høyt trykk og moderat temperatur. Aminet binder CO₂. I neste trinn, med lavere trykk og høyere temperatur, skilles CO₂ ut igjen og går til injeksjonssystemet.',
    src:'Equinor, «CO2-lagring på Snøhvit startet» (2008).' },
  { id:'tørr', typ:'mc', disc:'pros',
    q:'Hvorfor må vann fjernes fra gassen før den kjøles ned til LNG?',
    opts:['Fordi vann kan fryse og danne hydrater i den kalde delen av anlegget','Fordi vann gjør LNG brunt','Fordi vann er eksplosivt i seg selv ved −163 °C','Fordi vannet skal brukes som kjølemedium i MFC-syklusen'],
    a:0,
    why:'Equinor beskriver at CO₂ og vann fjernes før nedkjølingen. I LNG-anlegg må gassen være svært tørr: is og hydrater kan tette varmevekslere og rør i den kalde seksjonen.',
    src:'Equinor, risikoheftet (2021) og «Production start-up at Hammerfest LNG» (2022).' },
  { id:'hg', typ:'mc', disc:'mek',
    q:'Hvorfor fjerner LNG-anlegg i det hele tatt spor av kvikksølv før den kalde seksjonen? (allmenn LNG-kunnskap)',
    opts:['For å verne aluminiumsvarmevekslere mot flytende-metall-forsprøing','For å gi LNG bedre lukt','For å gjøre gassen elektrisk ledende','For å farge kjølemediet blått'],
    a:0,
    why:'Kvikksølv kan angripe aluminiumslegeringer i kryogene varmevekslere (flytende-metall-forsprøing). Derfor har LNG-anlegg typisk kvikksølvfjerning. Quizzen sier ikke hvilken teknologi som står på Melkøya – det er ikke spesifisert i kildene vi har brukt.',
    src:'Allmenn pretreat-litteratur, bl.a. Mokhatab et al., Gas Processing & LNG (2019).' },
  { id:'frac', typ:'mc', disc:'pros',
    q:'Hva er rollen til fraksjoneringen i et slikt LNG-anlegg?',
    opts:['Å ta ut tyngre komponenter (som propan og butan) blant annet for å treffe brennverdi og få LPG som produkt','Å splitte vann i hydrogen og oksygen','Å lage MEG av naturgass','Å kjøle sjøvannet før det går tilbake i fjorden'],
    a:0,
    why:'I den offentlige prosessbeskrivelsen tas tyngre komponenter ut etter forkjøling, blant annet for å justere brennverdien. De tyngre komponentene går til LPG-systemet. LNG, LPG og kondensat er de tre produktene som skips ut.',
    src:'Oil & Gas Journal (2007) og Equinor, snohvit-siden.' },
  { id:'mfc', typ:'mc', disc:'pros',
    q:'Hvilken kjøleprosess brukes til å lage LNG på Hammerfest LNG?',
    opts:['Linde/Statoil Mixed Fluid Cascade (MFC) med tre blandingskjølemediesykluser','En vanlig husholdningsfryser i stor skala','Bare sjøvann uten kjølemedium','En enkelt propansyklus uten flere trinn'],
    a:0,
    why:'MFC ble utviklet av Linde og Statoil. På Hammerfest brukes den arktiske varianten med tre uavhengige sykluser med blandingskjølemedium: forkjøling, flytendegjøring og underkjøling. I varmere klima kan forkjølingen i MFC-familien være propan – det er ikke løsningen som er beskrevet for Melkøya.',
    src:'Linde Engineering, «World-Scale LNG Plants» og MFC-brosjyren.' },
  { id:'temp', typ:'mc', disc:'pros',
    q:'Omtrent hvor kald blir naturgassen når den er blitt til LNG og skal lagres på tank?',
    opts:['Ca. −163 °C','Ca. 0 °C','Ca. −20 °C, som en fryser','Ca. −273 °C, det absolutte nullpunkt'],
    a:0,
    why:'Equinor oppgir at gassen kjøles til om lag −163 °C. Da blir den flytende, og volumet reduseres omtrent 620 ganger – det er derfor den kan skipes i tanker.',
    src:'Equinor, «Production start-up at Hammerfest LNG» (2022) og risikoheftet (2021).' },
  { id:'tanker', typ:'mc', disc:'pros',
    q:'Hvordan er lagringstankene på Melkøya beskrevet offentlig?',
    opts:['To tanker for LNG (ca. −163 °C), én for LPG (ca. −35 °C) og én for kondensat','Åtte identiske oljetanker','Bare én felles tank for alle produkter','Ingen tanker – alt går rett i skipet fra røret'],
    a:0,
    why:'Ifølge Equinors beredskapshefte lagres LNG i to store tanker ved ca. −163 °C, LPG i en tank ved ca. −35 °C, og kondensat i en egen tank. Spesialskip henter produktene.',
    src:'Equinor, «Informasjon om risiko og beredskap – Hammerfest LNG» (2021).' },
  { id:'sjo', typ:'mc', disc:'mek',
    q:'Hva brukes sjøvann til i Hammerfest LNG-konseptet, ifølge Linde?',
    opts:['Direkte kjøling av kompressorkjølere og hovedkondensatoren i kjøleprosessen','Som råstoff til LNG','Til å vaske MEG-en så den blir drikkelig','Til å drive turbinene i stedet for gass'],
    a:0,
    why:'Linde beskriver at Hammerfest-konseptet bruker direkte sjøvannskjøling for alle kompressorkjølere og for hovedkondensatoren til kjølemediet. Sjøvann er altså et hjelpesystem (utility), ikke et produktsystem.',
    src:'Linde, «LNG Technology» (MFC-brosjyre).' },
  { id:'kraft', typ:'mc', disc:'el',
    q:'Hvordan får anlegget i dag hovedsakelig kraft, og hva er planen i Snøhvit Future?',
    opts:['I dag fra gassturbiner på Melkøya; fra 2030 er planen elektrifisering med kraft fra land','I dag bare fra solceller; planen er mer diesel','I dag fra kjernekraft; planen er gass','Anlegget har aldri hatt egne turbiner'],
    a:0,
    why:'Linde beskriver et elektrisk kompressorkonsept der kraften kommer fra effektive aero-derivative gassturbiner (med spinnvarmegjenvinning). Snøhvit Future skal elektrifisere anlegget med landstrøm fra 2030 og dermed kutte de årlige utslippene fra turbinene med om lag 850 000 tonn CO₂. Landkompresjon er planlagt fra 2029.',
    src:'Linde MFC-brosjyre; Equinor, «Why is Snøhvit Future so important?».' },
  { id:'future', typ:'mc', disc:'pros',
    q:'Hvorfor skal Snøhvit Future ha kompresjon på land?',
    opts:['For å holde oppe gass-strømmen til anlegget når reservoartrykket faller','For å lage mer CO₂ til fakkelen','For å tømme LNG-tankene fortere','For å erstatte væskefangeren'],
    a:0,
    why:'Etter hvert faller trykket i reservoaret. Landkompresjon skal bidra til å holde platåproduksjonen oppe og sikre at gassen fortsatt kommer fram til Melkøya. Equinor planlegger oppstart av denne kompresjonen i 2029.',
    src:'Equinor, «Why is Snøhvit Future so important?» og nyhet 7. okt. 2026.' },
  { id:'n2', typ:'mc', disc:'pros',
    q:'Hvilken rolle kan nitrogen ha i et LNG-anlegg som Hammerfest?',
    opts:['Både som stoff som tas ut av gassen i sluttfasen, og som inert hjelpegass i systemer og tanker','Bare som drivstoff i turbinene','Bare som smakstilsetning i LNG','Nitrogen brukes ikke i slike anlegg'],
    a:0,
    why:'Linde omtaler uttak av nitrogen (end-flash / nitrogen rejection) i Hammerfest-konseptet. I tillegg er nitrogen en typisk inert hjelpegass, og Equinor har offentlig omtalt nitrogen i forbindelse med trykkontroll i MEG-tanker. Quizzen går ikke lenger enn det.',
    src:'Linde MFC-brosjyre; Equinor, MEG-omtale 2025.' },
  { id:'luft', typ:'mc', disc:'inst',
    q:'Hva brukes instrumentluft typisk til på et prosessanlegg?',
    opts:['Å drive og styre pneumatiske ventiler og instrumenter','Å kjøle ned LNG-tankene','Å erstatte MEG i rørledningen','Å holde nordlyset i gang'],
    a:0,
    why:'Instrumentluft er et hjelpesystem (utility). Tørr, ren luft brukes til å styre ventiler og annet pneumatisk utstyr. Dette er allmenn anleggskunnskap, ikke en Melkøya-spesifikk påstand om et bestemt trykk eller anlegg.',
    src:'Allmenn kunnskap om utilities på prosessanlegg.' },
  { id:'fakkel', typ:'mc', disc:'hms',
    q:'Hva er typisk rollen til fakkelen på et gassanlegg?',
    opts:['Å brenne av gass som må trykkavlastes, på en kontrollert og mer sikker måte enn fritt utslipp','Å varme opp kantina','Å lage nitrogen av luft','Å sende LNG ut til skipet'],
    a:0,
    why:'Fakkelen er et sikkerhetssystem: når gass må avlastes, kan den brennes kontrollert i stedet for å slippes uforbrent ut. Quizzen beskriver prinsippet, ikke Melkøyas spesifikke fakkeldesign.',
    src:'Allmenn prosesssikkerhet.' },
  { id:'esd', typ:'mc', disc:'inst',
    q:'Hva er forskjellen på ESD og F&G, på et allment nivå?',
    opts:['F&G oppdager brann og gass; ESD er nødavstillingen som stenger og trykkavlaster anlegget trygt','ESD er lunsjordningen; F&G er førstehjelp','De er to navn på samme MEG-pumpe','F&G lager strøm; ESD lager varme'],
    a:0,
    why:'Fire & Gas-systemet (F&G) oppdager brann og gasslekkasje. Emergency shutdown (ESD) er den automatiske eller manuelle nødavstillingen som skal bringe anlegget til en trygg tilstand. Dette er standard tenkning, uten settpunkt fra Melkøya.',
    src:'Allmenn prosesssikkerhet / IEC-tenkning om ESD og F&G.' },
  { id:'order1', typ:'order', disc:'pros',
    q:'Sett hovedtrinnene i rekkefølge, fra feltet til skipet. (Forenklet, offentlig flyt.)',
    opts:[
      {id:'p', t:'Brønnstrøm i rør fra Snøhvit'},
      {id:'s', t:'Væskefanger skiller gass, kondensat og vann/MEG'},
      {id:'c', t:'CO₂ og vann fjernes fra gassen'},
      {id:'l', t:'Gassen kjøles til LNG (MFC)'},
      {id:'t', t:'Lagring på tank og utskiping'},
    ],
    a:['p','s','c','l','t'],
    why:'Offentlig flyt i grove trekk: rør inn, væskefanger, rensing (CO₂ og vann – og i praksis også tyngre komponenter/LPG i egne trinn), så flytendegjøring, så tank og skip. Fraksjonering og MEG-regenerering går i delvis parallelle løp og er bevisst slått sammen her for å holde rekkefølgen lærbar.',
    src:'Equinor (risikoheftet, snohvit-siden, 2022-oppstart) og Linde/OGJ for MFC.' },
  { id:'drag1', typ:'drag', disc:'pros',
    q:'Dra – eller trykk først på strømmen, så på riktig system – og match det som hører sammen.',
    opts:[
      {id:'bronn', t:'Brønnstrøm fra feltet', to:'ror', ok:'143 km rørledning / innløp'},
      {id:'co2', t:'CO₂ etter rensing', to:'inj', ok:'Rør tilbake til feltet for lagring'},
      {id:'lng', t:'Ferdig avkjølt LNG', to:'tank', ok:'LNG-tanker og utskiping'},
      {id:'megs', t:'MEG (frostvæske)', to:'hyd', ok:'Hydrathindring, regenereres og sendes ut igjen'},
    ],
    targets:[
      {id:'ror', t:'Rørledning og væskefanger'},
      {id:'inj', t:'CO₂-reinjeksjon'},
      {id:'tank', t:'Lagring og kai'},
      {id:'hyd', t:'MEG-regenerering'},
    ],
    why:'Hver strøm har en jobb: brønnstrømmen skal inn og skilles, CO₂ skal tilbake i undergrunnen, LNG skal på tank og skip, og MEG skal gjøre jobben sin i røret og komme i retur.',
    src:'Equinor: snohvit-siden, risikoheftet (2021) og MEG-omtale 2025.' },
  { id:'d_flens', typ:'disc', disc:'mek',
    q:'En flens i rørgata lekker. Hvem rykker typisk ut for å tette og etter-trekke – etter at det er gjort trygt?',
    opts:['mek','el','lab','iso'],
    a:0,
    why:'Mekanisk fag eier typisk flenser, pakninger, pumper og ventiler som maskin. Elektro eier kabler og motorer, lab tar prøver, stillas/iso bygger tilkomst og isolasjon. I praksis samarbeider fagene, og HMS/operatør sørger for at jobben er sikker før noen går inn.',
    src:'Allmenn fagfordeling på et prosessanlegg (opplæringsnivå).' },
  { id:'d_kabel', typ:'disc', disc:'el',
    q:'En 400 V-motor til en pumpe trekker ikke. Hvem feilsøker typisk tilførsel, vern og kabel?',
    opts:['el','pros','iso','lab'],
    a:0,
    why:'Elektro eier typisk motorer, kabler, tavler og vern. Operatør kan bekrefte om pumpen skal gå, men feilsøking av tilførselen er elektroarbeid – med riktig AT og sikring.',
    src:'Allmenn fagfordeling.' },
  { id:'d_trans', typ:'disc', disc:'inst',
    q:'En nivåtransmitter på en tank viser feil, og en reguleringsventil «pumpen» urolig. Hvem eier typisk det?',
    opts:['inst','mek','plan','iso'],
    a:0,
    why:'Instrument/automasjon eier transmittere, reguleringssløyfer og ofte pådragsventilenes styring. Mekaniker kan eie selve ventilen som mekanikk, men feil i måling og regulering peker først på instrument.',
    src:'Allmenn fagfordeling.' },
  { id:'d_stillas', typ:'disc', disc:'iso',
    q:'Det trengs sikker tilkomst seks meter over bakken for å isolere et rør. Hvem bygger typisk stillaset og isolasjonen?',
    opts:['iso','el','lab','pros'],
    a:0,
    why:'Stillas og isolasjon (ISO) bygger tilkomst og kledning/isolasjon. Ingen andre fag skal improvisere et «lite stillas» av paller – det er en klassiker i SJA-en.',
    src:'Allmenn fagfordeling og vanlig stillaspraksis.' },
  { id:'d_prove', typ:'disc', disc:'lab',
    q:'Det skal tas en prøve av rik MEG eller kondensat for å sjekke sammensetning. Hvem gjør typisk analysen?',
    opts:['lab','el','iso','plan'],
    a:0,
    why:'Laboratoriet analyserer prøver av blant annet MEG, kondensat og gass. Prøvetakingen selv gjøres etter prosedyrer, ofte i samarbeid med operatør, fordi prøvepunkter kan være risikofylte.',
    src:'Allmenn fagfordeling. Equinor har offentlig omtalt analyser av MEG-væske, uten at quizzen går inn på interne punktnummer.' },
  { id:'d_rev', typ:'disc', disc:'plan',
    q:'En kompressor trenger en planlagt stans om seks uker, med deler, stillas og flere fag samtidig. Hvem syr typisk det sammen?',
    opts:['plan','lab','iso','hms'],
    a:0,
    why:'Vedlikeholdsplanlegging (og ofte en vedlikeholdskoordinator / planlegger) legger revisjoner og tverrfaglige jobber i tid, med materiell og ressurser. HMS godkjenner ikke planen alene, og ISO bygger stillaset når det er planlagt.',
    src:'Allmenn fagfordeling / vedlikeholdsplanlegging.' },
  { id:'d_alarm', typ:'disc', disc:'hms',
    q:'Generalalarmen går. Hvem har typisk hovedansvar for mønstring, telling og at folk faktisk går til riktig plass – i samarbeid med operatør og beredskap?',
    opts:['hms','lab','iso','mek'],
    a:0,
    why:'HMS og beredskapsorganisasjonen eier øvelser, mønstring og evakueringsprinsipper. Alle fag skal møte fram. Operatør styrer anlegget, men «går du til riktig plass?» er et HMS- og beredskapsansvar alle er en del av.',
    src:'Allmenn beredskapstenkning; spillet har allerede en mønstringsøvelse i historien.' },
  { id:'d_esd', typ:'disc', disc:'inst',
    q:'Hvem vedlikeholder typisk detektorer, logikk og signaler i F&G- og ESD-løkker?',
    opts:['inst','iso','lab','plan'],
    a:0,
    why:'Instrument/automasjon vedlikeholder typisk detektorer og sikkerhetssystemenes signaler, ofte sammen med elektro på krafttilførsel og med operatør på funksjonstest. Dette er prinsipielt, ikke en beskrivelse av et bestemt Equinor-oppsett.',
    src:'Allmenn fagfordeling rundt sikkerhetssystemer.' },
];

const css = `
#quiz{position:absolute;inset:0;z-index:30;overflow:hidden;background:#06121f;font-family:Nunito,system-ui,sans-serif;color:#f3f7fb;touch-action:manipulation}
#quiz .qwrap{height:100%;box-sizing:border-box;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top) + 56px) 16px calc(env(safe-area-inset-bottom) + 12px);min-height:0}
#quiz .qhud{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px}
#quiz .pill{background:rgba(10,24,40,.86);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:5px 9px;font-weight:900;font-size:13.5px;white-space:nowrap}
#quiz .sp{flex:1}
#quiz .bar{height:8px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden;flex:1 1 100%}
#quiz .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff8a3d,#ffc94a 60%,#3fd68b);transition:width .3s}
#quiz .panel{flex:1;min-height:0;overflow:auto;background:rgba(10,24,40,.92);border:1px solid rgba(255,255,255,.14);border-radius:22px;padding:16px 16px 14px;box-shadow:0 14px 40px rgba(0,0,0,.45)}
#quiz .cta{flex:none;margin-top:10px;display:flex;gap:8px}
#quiz .cta .go{margin-top:0}
#quiz .mc{display:flex;flex-direction:column}
#quiz h3{margin:0 0 8px;font-size:20px;line-height:1.3}
#quiz .lead{color:#a9bccd;font-weight:800;font-size:12.5px;margin:0 0 10px}
#quiz .opt{display:block;width:100%;text-align:left;margin:0 0 8px;padding:12px 14px;border-radius:14px;border:2px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;font-weight:800;font-size:15px;line-height:1.35}
#quiz .opt:active{transform:scale(.99)}
#quiz .opt.on{border-color:#ffc94a;background:rgba(255,201,74,.15)}
#quiz .opt.ok{border-color:#3fd68b;background:rgba(63,214,139,.18)}
#quiz .opt.bad{border-color:#ff5a5a;background:rgba(255,90,90,.18)}
#quiz .opt.off{opacity:.45;pointer-events:none}
#quiz .why{margin-top:10px;background:rgba(255,255,255,.06);border-radius:14px;padding:10px 12px;font-size:14px;line-height:1.4;color:#dce6ef}
#quiz .why small{display:block;margin-top:6px;color:#a9bccd;font-size:11.5px}
#quiz .go{margin-top:12px;width:100%;padding:13px;border:0;border-radius:14px;background:#ff8a3d;color:#0b1f33;font-weight:900;font-size:16px}
#quiz .go.sec{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.18)}
#quiz .row{display:flex;gap:8px;margin-top:12px}
#quiz .row .go{flex:1;margin-top:0}
#quiz .chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
#quiz .chip{font-size:11.5px;font-weight:800;background:rgba(255,255,255,.08);border-radius:999px;padding:3px 8px;border:1px solid rgba(255,255,255,.12)}
#quiz .chip.on{border-color:#ffc94a;color:#ffc94a}
#quiz .ord{display:flex;align-items:center;gap:8px;margin:0 0 8px}
#quiz .ord .opt{margin:0;flex:1}
#quiz .ord button{flex:none;width:44px;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;font-size:18px;font-weight:900}
#quiz .tg{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
#quiz .tgt{min-height:72px;border:2px dashed rgba(255,255,255,.25);border-radius:14px;padding:8px;font-weight:800;font-size:13px}
#quiz .tgt.ok{border-style:solid;border-color:#3fd68b}
#quiz .tgt .got{display:block;margin-top:4px;color:#ffc94a;font-size:12.5px}
#quiz .st{text-align:center;font-size:34px;letter-spacing:4px;margin:8px 0}
#quiz .res{display:flex;gap:8px;justify-content:center;margin:8px 0;flex-wrap:wrap}
#quiz .res div{background:rgba(255,255,255,.07);border-radius:12px;padding:6px 10px;text-align:center;font-weight:900;font-size:18px}
#quiz .res small{display:block;font-size:10.5px;color:#a9bccd}
@media (orientation:landscape) and (max-height:520px){
  #quiz .qwrap{padding:calc(env(safe-area-inset-top) + 48px) 14px 8px}
  #quiz .panel{padding:8px 12px;border-radius:16px}
  #quiz h3{font-size:15px;margin-bottom:4px}
  #quiz .opt{padding:8px 10px;font-size:13px;margin-bottom:6px}
  #quiz .why{font-size:12.5px;padding:7px 10px;margin-top:6px}
  #quiz .mc{display:grid;grid-template-columns:1fr 1fr;gap:6px}
  #quiz .mc .opt{margin:0}
  #quiz .lead{font-size:11.5px;margin-bottom:6px}
  #quiz .chips{margin:0 0 6px}
  #quiz .go{padding:10px;font-size:15px}
}
`;

function loadBadges(){ try { return JSON.parse(localStorage.getItem('oya-quiz-badges') || '{}'); } catch(e){ return {}; } }
function saveBadges(b){ localStorage.setItem('oya-quiz-badges', JSON.stringify(b)); }

function run(opts = {}) {
  return new Promise(resolvePromise => {
    if (!document.getElementById('quizcss')) { const st = document.createElement('style'); st.id = 'quizcss'; st.textContent = css; document.head.appendChild(st); }
    const host = document.getElementById('stage') || document.body;
    const story = !!opts.story;
    const N = opts.n || (story ? 5 : 10);
    const badges = loadBadges();
    const R = document.createElement('div'); R.id = 'quiz';
    host.appendChild(R);
    const NAV = window.OyaNav || { set() {}, ask(a, y) { y(); } };
    const toMain = () => { location.href = '../index.html'; };
    const LEAVE = 'Vil du forlate quizen? Framgangen i denne runden går tapt.';

    const easy = ['ror','slug','meg','co2hvor','temp','mfc','tanker','d_stillas','d_kabel','order1'];
    let pool = story ? BANK.filter(q => easy.includes(q.id)) : BANK.slice();
    if (pool.length < N) pool = BANK.slice();
    const set = (() => {
      const need = Math.min(N, pool.length);
      const by = {}; pool.forEach(q => { (by[q.typ] = by[q.typ] || []).push(q); });
      const picked = [], used = new Set();
      for (const typ of ['disc', 'mc', 'order', 'drag']) {
        const cand = shuffle(by[typ] || []);
        if (cand[0] && picked.length < need) { picked.push(cand[0]); used.add(cand[0].id); }
      }
      for (const q of shuffle(pool.filter(q => !used.has(q.id)))) {
        if (picked.length >= need) break;
        picked.push(q);
      }
      return shuffle(picked);
    })();
    let i = 0, correct = 0, done = false, answered = false, pick = null;
    const per = {};

    function quit(v){ if (done) return; done = true; R.remove(); resolvePromise(v); }
    function navPlay(){ NAV.set({ compact:true, back:() => NAV.ask ? NAV.ask(LEAVE, () => quit(null)) : quit(null), home:toMain, confirm:LEAVE }); }

    function intro(){
      navPlay();
      const earned = Object.keys(badges).filter(k => badges[k] >= 3);
      R.innerHTML = `<div class="qwrap"><div class="panel">
        <h3>🧠 Anleggsquiz</h3>
        <p>Hva går i systemene på Hammerfest LNG – og hvilket fag tar jobben? Allmenn, offentlig kunnskap, laget for å lære. Ikke en test i interne prosedyrer.</p>
        <p class="lead">${story ? 'En kort runde midt i rørgata – fem spørsmål.' : 'Ti spørsmål, flere oppgavetyper. Tre rette i et fag gir merke.'}</p>
        <div class="chips">${Object.entries(DISC).map(([k,d]) => `<span class="chip ${badges[k]>=3?'on':''}">${d.e} ${d.n}${badges[k]>=3?' ✓':''}</span>`).join('')}</div>
        <p class="lead">Kilder: Equinor (Snøhvit, Hammerfest LNG, Snøhvit Future) og Linde (MFC). Offentlig informasjon, opplæringsnivå.</p>
      </div>
      <div class="cta"><button class="go sec" id="iBack">◀ Tilbake</button><button class="go" id="iGo">${story?'Sett i gang ▶':'Start runden ▶'}</button></div></div>`;
      R.querySelector('#iBack').onclick = () => quit(null);
      R.querySelector('#iGo').onclick = () => { i = 0; correct = 0; showQ(); };
      NAV.set({ back:() => quit(null), home:toMain });
    }

    function showQ(){
      if (i >= set.length) return end();
      answered = false; pick = null;
      const Q = set[i];
      navPlay();
      R.innerHTML = `<div class="qwrap">
        <div class="qhud"><div class="pill">${i+1} / ${set.length}</div>${Q.typ==='disc'?`<div class="pill">🤔 Hvilket fag?</div>`:`<div class="pill" id="qDisc">${DISC[Q.disc].e} ${DISC[Q.disc].n}</div>`}<div class="sp"></div><div class="pill">✅ ${correct}</div>
        <div class="bar"><i style="width:${(i/set.length)*100}%"></i></div></div>
        <div class="panel" id="qP"><div class="lead">${Q.typ==='order'?'Sett i rekkefølge':Q.typ==='drag'?'Match strøm og system':Q.typ==='disc'?'Hvilket fag?':'Velg ett svar'}</div>
        <h3>${Q.q}</h3>
        <div id="qBody" class="${(Q.typ==='mc'||Q.typ==='disc')?'mc':''}"></div>
        <div id="qWhy"></div>
      </div>
        <div class="cta"><button class="go" id="qNext" style="display:none">Videre ▶</button></div></div>`;
      const body = R.querySelector('#qBody');
      if (Q.typ === 'mc' || Q.typ === 'disc') renderMC(Q, body);
      else if (Q.typ === 'order') renderOrder(Q, body);
      else renderDrag(Q, body);
      R.querySelector('#qNext').onclick = () => { i++; showQ(); };
    }

    function lock(){ answered = true; R.querySelectorAll('#qBody .opt, #qBody button').forEach(b => { if (!b.classList.contains('keep')) b.classList.add('off'); }); }
    function explain(Q, ok){
      per[Q.disc] = (per[Q.disc] || 0) + (ok ? 1 : 0);
      if (ok) { correct++; badges[Q.disc] = (badges[Q.disc] || 0) + 1; saveBadges(badges); }
      const el = R.querySelector('#qWhy');
      const got = badges[Q.disc] >= 3;
      el.innerHTML = `<div class="why"><b>${ok ? 'Riktig!' : 'Ikke helt.'}</b> ${Q.why}${got && ok ? ' <b>Merke i '+DISC[Q.disc].n+'!</b>' : ''}<small>${Q.src}</small></div>`;
      if (Q.typ === 'disc') {
        const pill = R.querySelector('.qhud .pill:nth-child(2)');
        if (pill) { pill.id='qDisc'; pill.textContent = DISC[Q.disc].e + ' ' + DISC[Q.disc].n; }
      }
      R.querySelector('#qNext').style.display = 'block';
    }

    function renderMC(Q, body){
      const ansKey = Q.typ === 'disc' ? Q.opts[Q.a] : null;
      const items = shuffle(Q.typ === 'disc'
        ? Q.opts.map(k => ({ lab: `${DISC[k].e} ${DISC[k].n}`, ok: k === ansKey, key: k }))
        : Q.opts.map((lab, idx) => ({ lab, ok: idx === Q.a })));
      items.forEach((it, idx) => {
        const b = document.createElement('button'); b.className = 'opt'; b.textContent = it.lab; b.dataset.i = String(idx);
        b.onclick = () => {
          if (answered) return;
          lock();
          b.classList.add(it.ok ? 'ok' : 'bad');
          if (!it.ok) {
            [...body.querySelectorAll('.opt')].forEach((el, i) => { if (items[i].ok) el.classList.add('ok'); });
          }
          explain(Q, it.ok);
        };
        body.appendChild(b);
      });
    }

    function renderOrder(Q, body){
      let items = shuffle(Q.opts);
      const draw = () => {
        body.innerHTML = '';
        items.forEach((it, idx) => {
          const row = document.createElement('div'); row.className = 'ord';
          const up = document.createElement('button'); up.textContent = '▲'; up.className='keep';
          const down = document.createElement('button'); down.textContent = '▼'; down.className='keep';
          const lab = document.createElement('div'); lab.className = 'opt keep'; lab.textContent = (idx+1)+'. '+it.t;
          up.onclick = () => { if (answered || idx===0) return; [items[idx-1], items[idx]] = [items[idx], items[idx-1]]; draw(); };
          down.onclick = () => { if (answered || idx===items.length-1) return; [items[idx+1], items[idx]] = [items[idx], items[idx+1]]; draw(); };
          row.append(up, lab, down); body.appendChild(row);
        });
        if (!answered) {
          let go = body.querySelector('#ordGo'); if (go) go.remove();
          go = document.createElement('button'); go.className='go keep'; go.id='ordGo'; go.textContent='Sjekk rekkefølgen';
          go.onclick = () => {
            if (answered) return;
            const ok = items.map(x => x.id).join() === Q.a.join();
            lock();
            [...body.querySelectorAll('.opt')].forEach((el, idx) => el.classList.add(items[idx].id === Q.a[idx] ? 'ok' : 'bad'));
            explain(Q, ok);
          };
          body.appendChild(go);
        }
      };
      draw();
    }

    function renderDrag(Q, body){
      const left = document.createElement('div');
      const map = {};
      const streams = shuffle(Q.opts);
      streams.forEach(s => {
        const b = document.createElement('button'); b.className='opt keep'; b.textContent = s.t; b.dataset.id=s.id;
        b.onclick = () => {
          if (answered) return;
          left.querySelectorAll('.opt').forEach(o => o.classList.remove('on'));
          b.classList.add('on'); pick = s.id;
        };
        left.appendChild(b);
      });
      const grid = document.createElement('div'); grid.className='tg';
      shuffle(Q.targets).forEach(tg => {
        const d = document.createElement('div'); d.className='tgt keep'; d.innerHTML = `<span>${tg.t}</span><span class="got"></span>`;
        d.onclick = () => {
          if (answered || !pick) return;
          map[pick] = tg.id;
          // remove from other targets
          grid.querySelectorAll('.tgt').forEach(x => {
            const g = x.querySelector('.got');
            const id = Object.keys(map).find(k => map[k] === x.dataset.id && k);
          });
          // redraw got labels
          grid.querySelectorAll('.tgt').forEach(x => {
            const ids = Object.keys(map).filter(k => map[k] === x.dataset.id);
            const names = ids.map(id => Q.opts.find(o => o.id===id).t);
            x.querySelector('.got').textContent = names.join(', ');
            x.classList.toggle('ok', names.length>0);
          });
          left.querySelectorAll('.opt').forEach(o => { if (map[o.dataset.id]) o.classList.add('off'); o.classList.remove('on'); });
          pick = null;
        };
        d.dataset.id = tg.id;
        grid.appendChild(d);
      });
      body.append(left, grid);
      const go = document.createElement('button'); go.className='go keep'; go.textContent='Sjekk match';
      go.onclick = () => {
        if (answered) return;
        const ok = Q.opts.every(s => map[s.id] === s.to);
        lock();
        Q.opts.forEach(s => {
          const tgt = grid.querySelector(`.tgt[data-id="${s.to}"]`);
          if (tgt) tgt.classList.add(map[s.id]===s.to ? 'ok' : 'bad');
        });
        explain(Q, ok);
      };
      body.appendChild(go);
    }

    function end(){
      const acc = correct / set.length;
      const stars = acc >= .9 ? 3 : acc >= .65 ? 2 : acc >= .4 ? 1 : (correct>0?1:0);
      const title = acc >= .9 ? 'Anleggskjent! 🏁' : acc >= .65 ? 'Godt jobba!' : 'Mer å lære – og det er poenget.';
      const earned = Object.entries(DISC).filter(([k]) => (badges[k]||0) >= 3);
      R.innerHTML = `<div class="qwrap"><div class="panel">
        <h3>${title}</h3>
        <div class="st">${[1,2,3].map(k => k<=stars?'⭐':'☆').join('')}</div>
        <p style="text-align:center">${correct} av ${set.length} riktige. ${earned.length ? 'Merker: '+earned.map(([k,d])=>d.e+' '+d.n).join(', ')+'.' : 'Få tre rette i et fag for merke.'}</p>
        <div class="res"><div>${Math.round(acc*100)}%<small>rett</small></div><div>${earned.length}<small>fagmerke</small></div></div>
        <p class="lead" style="text-align:center">Alle svar i spillet er forankret i offentlig informasjon. Se KILDER.md i prosjektet. Dette erstatter ikke opplæring på anlegget.</p>
      </div>
        <div class="cta"><button class="go" id="cEnd">Videre ▶</button></div></div>`;
      NAV.set({ back:() => quit(acc), home:toMain });
      R.querySelector('#cEnd').onclick = () => quit(acc);
    }

    R._debug = () => {
      const Q = set[i];
      const hud = (R.querySelector('.qhud')||{}).innerText || '';
      const opts = [...R.querySelectorAll('#qBody > .opt, #qBody .mc .opt')].map(e => e.textContent);
      const leak = Q && Q.typ === 'disc' && !answered && hud.includes(DISC[Q.disc].n);
      return { i, n:set.length, correct, q:Q&&Q.id, typ:Q&&Q.typ, disc:Q&&Q.disc, answered, ended:done, story, started: !R.querySelector('#iGo') && !!R.querySelector('#qBody'), hud, opts, leak };
    };
    R._answer = ok => { /* test helper: click first or force */ };
    window.__quiz = R;
    intro();
  });
}
window.OyaQuiz = { run };
})();
