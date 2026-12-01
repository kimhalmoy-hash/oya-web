/* Øya – en rotasjon på Melkøya. Historie og innhold.
   Alle personer er oppdiktet. Firmanavn ligger samlet i CFG, så de er lette å bytte. */
const CFG = {
  operator: 'Operatøren',          // anleggseier/driftsselskap
  main: 'Hovedentreprenøren',      // vi
  civil: 'Nordbetong',             // oppdiktet civil/betong-underleverandør
  project: 'Prosjektet',
  version: '1.0.11'
};

const PEOPLE = {
  formann_el: {n:'Bjørnar «Lynet» Hætta', r:'Formann elektro', img:'n_formann_el', d:'Leder elektrikerne ute i felt. Fordeler jobbene, sjekker at AT og SJA er på plass og at kablene havner der tegningen sier. 30 år i faget og en termos som aldri blir tom.'},
  formann_mek: {n:'Grete Moen', r:'Formann mekanisk', img:'n_formann_mek', d:'Leder rørleggere og mekanikere. Passer på rekkefølge, moment og pakninger. Streng på flenser, myk på folk.'},
  formann_iso: {n:'Rune «Stillas-Rune» Johansen', r:'Formann ISO', img:'n_formann_iso', d:'Leder isolatører, stillasbyggere og overflatefolk. Ler høyest i brakka og har alltid en grønn stillastag i lomma.'},
  teamlead: {n:'Mikkel Sara', r:'Team lead', img:'n_teamlead', d:'Formennenes leder i et område. Holder trådene mellom fagene, planen og folkene, og løser floker før de blir knuter.'},
  installasjonsleder: {n:'Heidi Nordvik', r:'Installasjonsleder', img:'n_installasjonsleder', d:'Leder team leadene og hele installasjonen på øya. Ser helheten: sikkerhet, fremdrift og kvalitet. Kaffekoppen er en del av uniformen.'},
  planlegger: {n:'Magnus «Gantt-Magnus» Myrvold', r:'Planlegger', img:'n_planlegger', d:'Lager planen som binder sammen tusenvis av aktiviteter. Fargekoder alt – også lunsjen.'},
  hms: {n:'Siv Karlsen', r:'HMS-rådgiver', img:'n_hms', d:'En av mange HMS-roller på prosjektet. Holder dagens HMS-tema, følger opp observasjonskort og er ute i felt mer enn på kontoret.'},
  hvo: {n:'Arvid Pedersen', r:'Hovedverneombud (HVO)', img:'n_hvo', d:'Arbeidstakernes øverste verneombud på prosjektet – for alle fag og firma. Kan stanse farlig arbeid. Snill som en julenisse, bestemt som en fjellvegg.'},
  feltingenior: {n:'Amina Warsame', r:'Feltingeniør', img:'n_feltingenior', d:'Ingeniør ute på anlegget. Løser avvik mellom tegning og virkelighet, oppdaterer «redline»-tegninger og svarer på tekniske spørsmål.'},
  mc: {n:'Lene «Punch-Lene» Berg', r:'MC-koordinator', img:'n_mc', d:'Mechanical Complete: sjekker at alt er montert, testet og dokumentert før systemet overleveres. A-punch må lukkes før overlevering, B-punch kan tas etterpå.'},
  omrade: {n:'Nils Arne Eira', r:'Områdeansvarlig, '+CFG.operator, img:'n_omrade', d:'Fra '+CFG.operator.toLowerCase()+', som eier og driver anlegget. Åpner og lukker arbeidstillatelser (AT) i området, og vet hva som er i drift rundt deg. Operatøren har sine egne folk i mange av de samme rollene: HMS, ingeniører, ferdigstillelse og ledelse.'},
  cm: {n:'Tor Inge Strand', r:'Construction Manager', img:'n_cm', d:'Det finnes bare én av ham på øya. Øverste leder for byggingen her ute, over installasjonsledere og fagledere, og jobber tett med prosjektledelsen og managerne.'},
  betong: {n:'Kai-Rune Nilsen', r:'Formann betong, '+CFG.civil, img:'n_betong', d:'Underleverandør på bygg og anlegg: fundamenter, betongbygg og grunnarbeid. Holder betongen varmere enn seg selv om vinteren.'},
  kantine: {n:'Wenche', r:'Kantinevert', img:'n_kantine', d:'Uoffisiell sjef for moralen på øya. Hjertevafler i krise, taco på tirsdag.'}
};

const PEOPLE_EXTRA = {
  hmsleder:{n:'Bente Solli', r:'HMS-leder', img:'n_hmsleder', d:'Leder HMS-arbeidet på prosjektet. Går vernerunder, følger opp hendelser og sørger for at alle kommer hjem i like mange deler som de kom.'},
  miljo:{n:'Sindre Lie', r:'Miljørådgiver', img:'n_miljo', d:'E-en i HMS(K) – miljø. Avfallssortering, utslipp og støy. Har aldri sett en feilsortert snusboks han ikke fant.'},
  kvalitet:{n:'Marit Aune', r:'Kvalitetsingeniør', img:'n_kvalitet', d:'K-en i HMSK. Sjekker at prosedyrer, sertifikater og dokumentasjon er i orden – og at det som er bygget er det som er tegnet.'},
  brannvakt:{n:'Ole «Slukkern» Bakke', r:'Brannvakt', img:'n_brannvakt', d:'Står vakt ved varme arbeider med slukkeutstyr og gassmåler. Har sett alt, og slukket det meste.'},
  teamlead_mek:{n:'Per Inge Sørli', r:'Team lead mekanisk', img:'n_teamlead_mek', d:'Leder formennene i mekanisk. Radioen sitter fastgrodd i hånda.'},
  teamlead_iso:{n:'Kristin Hågensen', r:'Team lead ISO', img:'n_teamlead_iso', d:'Leder isolering, stillas og overflate. Klatrer fortere enn de fleste går.'},
  teamlead_el:{n:'Hanne Mikalsen', r:'Team lead elektro', img:'n_teamlead_el', d:'Leder formennene i elektro. Vet hvor hver eneste kabeltrommel på øya står.'},
  planlegger2:{n:'Emma Strøm', r:'Planlegger (junior)', img:'n_planlegger2', d:'Ny planlegger. Har oppdaget at planen endres oftere enn været i Hammerfest.'},
  direktor:{n:'Arne Kvalvik', r:'Prosjektdirektør', img:'n_direktor', d:'Øverste leder for prosjektet. Kommer på besøk av og til – da blir brakka plutselig veldig ryddig.'},
  sitemgr:{n:'Lise Hætta', r:'Site manager', img:'n_sitemgr', d:'Har ansvar for alt praktisk på byggeplassen: rigg, brakker, adgang, busser og snørydding.'},
  betong2:{n:'Tobias Eriksen', r:'Betongarbeider, '+CFG.civil, img:'n_betong2', d:'Står i støpen fra morgen til kveld. Sier at betong er som brunost: det tar tid før det setter seg.'},
  betong3:{n:'Sara Mathisen', r:'Armeringsarbeider, '+CFG.civil, img:'n_betong3', d:'Binder armering raskere enn du rekker å si «overdekning».'},
  op_drift:{n:'Jan Olav Hansen', r:'Driftsoperatør, '+CFG.operator, img:'n_op_drift', d:'Kjører anlegget som er i drift rundt prosjektet. Vet nøyaktig hvilke rør som har gass i seg akkurat nå.'},
  op_hms:{n:'Ingrid Nilsen', r:'HMS-koordinator, '+CFG.operator, img:'n_op_hms', d:'Operatørens HMS-person. Går vernerunder sammen med prosjektet.'},
  mcing:{n:'Julie Pedersen', r:'MC-ingeniør', img:'n_mcing', d:'Jobber med Punch-Lene: sjekklister, tester og systemer som skal overleveres.'},
  feltingenior2:{n:'Erik Holm', r:'Feltingeniør', img:'n_feltingenior2', d:'Bærer alltid minst tre tegninger. Én av dem er nyeste revisjon.'},
  formann_ror:{n:'Geir «Skiftnøkkel» Olsen', r:'Formann rør', img:'n_formann_ror', d:'Leder rørsveiserne og rørleggerne. Skiftnøkkelen hans har eget navn.'},
  vakt:{n:'Roald', r:'Portvakt', img:'n_vakt', d:'Første og siste du ser hver dag. Husker navnet ditt etter én gang.'},
};
Object.assign(PEOPLE, PEOPLE_EXTRA);
const SJA_CFG = {
    el:{title:'SJA: Terminering', lead:'Finn de tre ekte farene. Trykk på kortene.', items:[
      {t:'Spenning – må måles spenningsløs, låses og merkes',ok:1},{t:'Tunge kabeltrommer – klemfare ved trekking',ok:1},{t:'Skarp kabelkniv – kuttskader',ok:1},
      {t:'Nordlyset kan blende deg',ok:0,w:'Vakkert, men ikke farlig innendørs 😄'},{t:'Haier i kabelgrøfta',ok:0,w:'Ingen haier på Melkøya. Lovet.'},{t:'For sterk kaffe',ok:0,w:'Diskutabelt, men ikke en SJA-fare.'}]},
    mek:{title:'SJA: Flensbolting', lead:'Finn de tre ekte farene. Trykk på kortene.', items:[
      {t:'Restgass eller trykk i røret – bekreft tomt og blindet',ok:1},{t:'Klemfare mellom flensene',ok:1},{t:'Tunge løft – bruk talje og riktig løfteutstyr',ok:1},
      {t:'Røret kan bli fornærmet',ok:0,w:'Rør har ingen følelser. Flenser kanskje.'},{t:'Planleggeren kan ringe',ok:0,w:'Skummelt, men ikke farlig.'},{t:'Måker som stjeler matpakka',ok:0,w:'Ekte problem – men ikke i SJA-en.'}]},
    iso:{title:'SJA: Isolering på stillas', lead:'Finn de tre ekte farene. Trykk på kortene.', items:[
      {t:'Fall fra høyde – grønn tag og sele der det kreves',ok:1},{t:'Fallende gjenstander – sikre verktøy og plater',ok:1},{t:'Kulde og vind – frostskader',ok:1},
      {t:'Isbjørn på kaia',ok:0,w:'Det er Svalbard. Her er det måker.'},{t:'At stillaset blir for pent',ok:0,w:'Det finnes ikke for pene stillaser.'},{t:'At kaffen fryser',ok:0,w:'Trist, men ikke farlig.'}]}
  };
const TRADES = {
  el: {name:'Ida', fag:'Elektriker', img:'p_elektro', formann:'formann_el', bg:'bg_trafo', place:'Ny transformatorstasjon',
       pitch:'Kabeltrekking, terminering og måling. Du er med på å gi øya strøm fra land.'},
  mek: {name:'Jonas', fag:'Mekanisk', img:'p_mek', formann:'formann_mek', bg:'bg_pipe', place:'Kompressormodulen',
       pitch:'Rør, flenser og moment. Du bolter sammen hjertet i den nye kompressoren.'},
  iso: {name:'Marek', fag:'ISO', img:'p_iso', formann:'formann_iso', bg:'bg_kai', place:'Kaia ved LNG-tankene',
       pitch:'Isolatør, stillas og overflate. Du holder −163 °C inne og vær og vind ute.'}
};

const BADGES = {
  obs:{e:'📝',n:'Første observasjonskort'},
  stopp:{e:'✋',n:'Mål, lås, merk'},
  sja:{e:'🧠',n:'SJA-skarp'},
  perfekt:{e:'🎯',n:'Fagstolthet'},
  avvik:{e:'📐',n:'Avvik meldt riktig'},
  nabo:{e:'🤝',n:'God nabo'},
  vind:{e:'🌬️',n:'Mot vinden'},
  punch:{e:'🔨',n:'Punch-knuser'},
  taco:{e:'🌮',n:'Lagspiller'}
};

/* ---------- DAG 1 ---------- */
const DAY1 = [
// 0 – Porten
async (G,P,T) => {
  await G.scene('bg_gate','Porten på Melkøya','Dag 1 · 06:05');
  await G.nar('Polarnatt. Bussen ruller opp fra Melkøysundtunnelen – over to kilometer lang og 62 meter under havet. Foran deg ligger en hel øy full av lys.');
  await G.nar(`Det er din første dag på ${CFG.project.toLowerCase()} som ${P.fag.toLowerCase()}. Kortleseren i porten blinker…`);
  await G.nar('…rødt. Adgangskortet ditt virker ikke. Køen bak deg begynner å trampe i snøen.');
  await G.pick([
    {t:'Smett gjennom sperren bak en kollega', fx:{s:-8}, bad:['hvo','Hei, du! Alle skal registreres inn og ut. Går alarmen, er det sånn vi vet at du er trygg – eller at vi må lete etter deg.']},
    {t:'Gå til vaktbua og få kortet sjekket', fx:{s:5,f:-2}, go: async()=>{ await G.meet('vakt'); await G.say('vakt','Første dag? Velkommen! Kurset ditt er bare ikke registrert ennå – det fikser vi.'); await G.nar('Kurset ditt var bare ikke registrert ennå. Fem minutter og en pappkopp kaffe senere piper kortet grønt. 🟢'); }},
    {t:'Ring formannen og spør hva du skal gjøre', fx:{l:3,f:-3}, go: async()=>{ await G.say(P.formann,'Gå til vaktbua, så kommer jeg ned og henter deg. Det skjer med alle første dag!'); await G.nar('Ti minutter senere er du inne. Kortet piper grønt. 🟢'); }}
  ], 'Alle må registreres inn og ut av anlegget. Det er sånn mønstringen vet hvem som er på øya hvis alarmen går.');
  await G.nar('Kortet er grønt – men slusa krever fortsatt hansker, kort og at du finner det i en av de 17 lommene.');
  if (G.mini.sluse) {
    const r = await G.mini.sluse();
    if (r == null) await G.nar('Du vinker til vakta og går gjennom når køen gir seg. Neste gang tar du lommene i roligere tempo.');
    else if (r >= .8) { await G.nar('PIP – grønt, hansker på, køen rakk nesten ikke å sukke.'); G.fx({s:2}); }
    else await G.nar('Gjennom, med et par feil lommer og et skjevt blikk fra vakta. Du er inne.');
  }
},
// 1 – Morgenmøte
async (G,P,T) => {
  await G.scene('bg_brakke','Brakka – morgenmøte','06:40');
  await G.meet(P.formann);
  await G.say(P.formann, T({
    el:'Du må være Ida! Velkommen til øya. Her er kaffen svart og kablene lange. Sett deg – morgenmøtet starter 06:45, og her starter vi presis.',
    mek:'Jonas? Bra. Hjelmen på, telefonen i lomma. Vi har en flens i kompressormodulen som venter på deg.',
    iso:'MAREK! Endelig! Tre stillaser roper på deg, og en rørgate som fryser uten deg. Hah! Sett deg, sett deg.'}));
  await G.meet('teamlead');
  await G.say('teamlead','God morgen, alle. Dagens plan: elektro terminerer i den nye transformatorstasjonen, mekanisk bolter i kompressormodulen, ISO isolerer langs kaia. Og '+CFG.civil+' støper i dag – betongbiler på hovedveien fra ni til elleve.');
  await G.meet('hms');
  await G.say('hms','Dagens HMS-tema: glatte trapper. Det er minus tolv og vind fra nordøst. Brodder på, og meld fra om alt som ser rart ut. Hvert observasjonskort er gull!');
  await G.nar('Du kom nettopp opp den utvendige trappa til brakka. Den var blank som en skøytebane – og ingen sand.');
  const c = await G.pick([
    {t:'Si det i møtet og skriv et observasjonskort', fx:{s:8,l:3}, go: async()=>{ await G.say('hms','Sånn ja! Første kort fra den nye. Trappa får sand før lunsj – og vi ser på hvorfor den ble glemt.'); await G.badge('obs'); }},
    {t:'Strø litt sand selv etter møtet', fx:{s:3,f:-1}, go: async()=>{ await G.say('hms','Fint gjort! Men skriv et kort også – da fikser vi årsaken, ikke bare trappa.'); }},
    {t:'Si ingenting – du er ny og vil ikke mase', fx:{s:-6}, bad:['hvo','Her finnes ingen dumme meldinger. Det er de usagte som er farlige. Prøv igjen – vi lytter.']}
  ], 'Det som ikke meldes, blir ikke fikset. Et observasjonskort tar ett minutt.');
  await G.meet('hvo');
  await G.say('hvo','Jeg er Arvid, hovedverneombud – HVO. Jeg er her for alle: elektro, mek, ISO, betonggutta, alle. Ser du noe farlig, har du både rett og plikt til å si stopp. Dette røde kortet? Det er ditt også.');
  await G.meet('installasjonsleder');
  await G.say('installasjonsleder','Kort fra meg: vi ligger litt bak i kompressormodulen. Men jeg vil heller være litt bak enn at noen går hjem skadd. Jobb trygt, folkens – så tar vi igjen resten med god planlegging.');
  await G.meet('sitemgr');
  await G.say('sitemgr','Og en ting til: Prosjektdirektøren kommer på besøk i dag. Ikke panikk. Men rydd brakka. Og gjem kakeboksen. 🍰');
  await G.say('teamlead',`${P.name}, du går med ${PEOPLE[P.formann].n.split(' ')[0]} i dag. Første stopp: arbeidstillatelsen.`);
  await G.nar('Ute i kulda kaker radioene. Formannen roper i et kor av samtaler.');
  if (G.mini.radio) {
    const r = await G.mini.radio();
    if (r == null) await G.nar('Du skrur ned volumet og går mot AT-kontoret.');
    else if (r >= .8) { await G.nar('Der. I koret av radioer hørte du ditt eget navn.'); G.fx({l:2}); }
    else await G.nar('Du svarte på et par feil kanaler, men kom deg gjennom støyen.');
  }
},
// 2 – AT og SJA
async (G,P,T) => {
  await G.scene('bg_kontor','AT-kontoret','07:20');
  await G.nar(`Arbeidstillatelse – AT. Dette er et anlegg i drift, med gass i rørene. Ingen jobb starter før ${CFG.operator.toLowerCase()} har klarert den.`);
  await G.meet('omrade');
  await G.say('omrade', T({
    el:'AT for terminering i transformatorstasjonen. Kursen er frakoblet fra vår side – men spenningsløst er ikke spenningsløst før dere har målt det selv.',
    mek:'AT for bolting av flens i kompressormodulen. Systemet er tomt og blindet. Gassdetektoren skal være på deg hele tiden.',
    iso:'AT for isolering langs kaia. LNG-skipet kommer i morgen, så i dag har dere kaia for dere selv. Arbeid i høyden: stillaset skal ha grønn tag.'}));
  await G.say('omrade','Og en ting til: AT-en er delt i deloppgaver, og hver deloppgave har sin egen risikovurdering. Det er ikke byråkrati. Det er sånn vi kommer hjem.');
  await G.say(P.formann,'Da tar vi SJA – sikker jobbanalyse – på stedet. Hva er farene i jobben vår i dag?');
  const r = await G.mini.sja(T(SJA_CFG));
  if(r>=.99){ await G.say(P.formann,'Rent bord! Du tenker som en gammel traver.'); await G.badge('sja'); G.fx({s:6}); }
  else { await G.say(P.formann,'Bra – du fant alle til slutt. Det er derfor vi tar SJA sammen.'); G.fx({s:3}); }
},
// 3 – Fagjobben
async (G,P,T) => {
  const tr = TRADES[P.trade];
  await G.scene(tr.bg, tr.place, '08:10');
  if(P.trade==='el'){
    await G.nar('Først skal en kabeltrommel trilles på plass i rørgata.');
    if (G.mini.trommel) {
      const r = await G.mini.trommel();
      if (r == null) await G.nar('Dere tar en annen vei rundt sperringene. Trommelen kommer etter.');
      else if (r >= .8) { await G.nar('Trommelen rullet hele gata uten å kile seg. Bjørnar nikker.'); G.fx({k:3}); }
      else await G.nar('Et par kjegler veltet, men trommelen er der den skal.');
    }
    await G.say('formann_el','Dette er hjertet i elektrifiseringen, Ida. Snart kommer strømmen fra land hit, og gassturbinene får hvile. I dag terminerer vi en kabel til en ny motor. Men først…');
    await G.pick([
      {t:'Mål at det er spenningsløst, sett egen lås og merkelapp', fx:{s:8}, go: async()=>{ await G.say('formann_el','Riktig svar. Din hånd, din måling, din lås. Hver gang.'); await G.badge('stopp'); }},
      {t:'Spør Bjørnar om han allerede har målt', fx:{s:3}, go: async()=>{ await G.say('formann_el','Jeg har målt. Men du skal også. Din hånd, din måling.'); }},
      {t:'AT-en sier frakoblet – bare sett i gang', fx:{s:-10}, bad:['hvo','Stopp litt! «Ifølge papiret» er ikke det samme som målt. Mål, lås og merk – hver gang.']}
    ], 'Før du jobber på elektrisk utstyr: mål selv at det er spenningsløst, lås og merk.');
    const a = await G.mini.term();
    const b = await G.mini.gauge({title:'Isolasjonsmåling', lead:'Megg kabelen: trykk «Nå!» når nåla står i det grønne feltet. Tre målinger.', label:'MΩ', speed:1.0});
    const q = (a+b)/2; G.fx({k:Math.round(q*12)-2, f:4});
    if(q>.95) await G.badge('perfekt');
    await G.say('formann_el', q>.7?'Nydelig. Rett farge, rett klemme, ryddig måling. Det her kan du!':'Godt forsøk! Vi tar en runde til i morgen, så sitter det.');
    await G.meet('feltingenior');
    await G.say('feltingenior','Hei! Amina, feltingeniør. Tegningen din sier at lederen skal i rekkeklemme X12 – men det skapet har bare til X11. Ser du det samme?');
  }
  if(P.trade==='mek'){
    await G.nar('Før boltingen skal en modul fires på plass – og vinden har tatt i.');
    if (G.mini.kran) {
      const r = await G.mini.kran();
      if (r == null) await G.nar('Kranføreren tar løftet selv denne gangen. Du holder deg unna svingradiusen.');
      else if (r >= .8) { await G.nar('Modulen står der den skal. Installasjonsleder nikker fra bakken.'); G.fx({k:3}); }
      else await G.nar('Lasta svingte litt, men den kom ned på putene.');
    }
    await G.say('formann_mek','Kompressormodulen. Den kom sjøveien i høst – største legoklossen i Finnmark. Når den går, holder den trykket oppe i gassen fra feltet. I dag bolter vi en flens.');
    await G.pick([
      {t:'Sjekk pakningen, rengjør flensflatene og smør boltene', fx:{k:8}, go: async()=>{ await G.say('formann_mek','Sånn ja. Halve jobben er forarbeid.'); }},
      {t:'Spør om det finnes en prosedyre for boltetrekking', fx:{k:4,l:2}, go: async()=>{ await G.say('formann_mek','Godt spørsmål! Ja – den ligger i AT-pakka. Vi følger den.'); }},
      {t:'Ta slagtrekkeren, så går det fort', fx:{k:-8,s:-4}, bad:['formann_mek','Nei, du. Kritiske flenser trekkes med kalibrert moment i riktig rekkefølge. Ellers lekker det – og lekkasje på et gassanlegg vil vi ikke ha.']}
    ], 'Kritiske flenser: rene flater, riktig pakning, smurte bolter, kalibrert moment og stjernemønster.');
    const a = await G.mini.star();
    const b = await G.mini.gauge({title:'Momenttrekking', lead:'Trekk til riktig moment: trykk «Nå!» når nåla står i det grønne. Tre runder.', label:'Nm', speed:1.15});
    const q=(a+b)/2; G.fx({k:Math.round(q*12)-2, f:4});
    if(q>.95) await G.badge('perfekt');
    await G.say('formann_mek', q>.7?'Pent. Jevnt trukket, ingen skjeve pakninger. Jeg skal si det til Mikkel.':'Bra jobba for første dag. Rekkefølgen sitter snart i fingrene.');
    await G.meet('feltingenior');
    await G.say('feltingenior','Hei! Amina, feltingeniør. Rørsupporten her står 30 centimeter fra der tegningen sier. Har noen flyttet den, eller er tegningen feil?');
  }
  if(P.trade==='iso'){
    await G.nar('På kaia tar vinden i hjelmen. Hold den der den skal.');
    if (G.mini.hjelm) {
      const r = await G.mini.hjelm();
      if (r == null) await G.nar('Du strammer reima ekstra og går videre. Hjelmen sitter – så vidt.');
      else if (r >= .8) { await G.nar('Hjelmen sitter. Vinden gir seg, og du går mot stillaset.'); G.fx({s:2}); }
      else await G.nar('Et kast tok nesten hjelmen, men du fikk den på igjen.');
    }
    await G.say('formann_iso','Kaia! Se på dem – LNG-tankene der borte holder 125 000 kubikk hver. Rørene her går med minus 163 grader. Uten oss blir det is på alt. Første stopp: stillaset.');
    const ok = await G.mini.scaffold();
    G.fx(ok?{s:8}:{s:2});
    if(ok) await G.badge('stopp');
    await G.say('formann_iso','Stillaslaget kom med fotlisten på et blunk. Grønn tag, dato i dag – nå kan vi jobbe!');
    const b = await G.mini.gauge({title:'Kledning med overlapp', lead:'Legg aluminiumskledningen: trykk «Nå!» når platen står over merket. Tre plater.', label:'mm', speed:.95});
    G.fx({k:Math.round(b*12)-2, f:4});
    if(b>.95) await G.badge('perfekt');
    await G.say('formann_iso','Platene skal overlappe nedover som takstein, så vannet renner av. Ellers blir det is under kledningen – og da er isolasjonen borte.');
    await G.meet('feltingenior');
    await G.say('feltingenior','Hei! Amina, feltingeniør. Tegningen sier 100 mm isolasjon på denne linja, men lageret har sendt 80 mm. Hva gjør vi?');
  }
  await G.pick([
    {t:'Meld avviket og la Amina sjekke siste revisjon', fx:{k:8,f:-2}, go: async()=>{
      await G.say('feltingenior', T({el:'Fant det! Det er revisjon D som gjelder – X11 er riktig. Jeg oppdaterer redline-tegningen nå.',
        mek:'Supporten ble flyttet for å gi plass til en kabelstige. Ny revisjon er på vei – jeg merker den i tegningen.',
        iso:'100 mm er riktig. Jeg bestiller riktig materiale til i morgen. Dere tar en annen linje i mellomtiden.'}));
      await G.badge('avvik'); }},
    {t:'Løs det selv og noter det på en lapp', fx:{k:-8}, bad:['mc','Nei, nei! Da stemmer ikke dokumentasjonen når vi skal overlevere. Avvik går gjennom systemet.']}
  ], 'Når tegning og virkelighet ikke stemmer: meld avvik. Feltingeniøren sørger for riktig revisjon.');
},
// 4 – Kantina
async (G,P,T) => {
  await G.scene('bg_kantine','Kantina','11:15');
  await G.meet('kantine');
  await G.say('kantine','Taco i dag, vennen! Og hjertevafler til dessert. De nye får ta to.');
  await G.meet('planlegger');
  await G.say('planlegger','Hei! Magnus, planlegger. Jeg har fargekodet lunsjen min. Gul er mais.');
  await G.say('planlegger',`Apropos: ${P.fag.toLowerCase()} ligger to prosent bak i planen. Kan dere ta litt overtid i kveld?`);
  await G.pick([
    {t:'Henvis til formannen – og foreslå å bytte rekkefølge på to jobber', fx:{f:5,l:3}, go: async()=>{ await G.say('planlegger','Å! Det er… faktisk en bedre plan. Nå må jeg bytte farge på den.'); }},
    {t:'«Klart, vi jobber til vi blir ferdige!»', fx:{f:6,l:-6,s:-3}, go: async()=>{ await G.say('teamlead','Overtid avtaler vi med formann og team lead – og ikke etter lange skift i kulda. Slitne folk gjør feil.'); }},
    {t:'Spør om tacoen er med i planen', fx:{l:5}, go: async()=>{ await G.say('planlegger','Taco er en milepæl. Selvfølgelig.'); await G.badge('taco'); }}
  ], 'Endringer i plan og arbeidstid går via formann og team lead. Planleggeren er glad for gode ideer.');
  await G.say('kantine','Her, ta med ei lompe og matboksen til ettermiddagen. Og hold godt fast – måkene her ute er ikke til å spøke med.');
  await G.nar('Du går ut av kantina. Det er mørkt, og noe skriker over hodet…');
  if (G.mini.maake) {
    const r = await G.mini.maake();
    if (r == null) await G.nar('Du tok en omvei bak en container. Måkene protesterte, men lompa overlevde.');
    else if (r >= .95) await G.nar('Fremme ved brakka med matboksen i behold. En måke sitter på et rør og planlegger runde to.');
    else if (r >= .65) await G.nar('Lompa klarte seg. Hjelmen har et lite merke. Wenche ville vært stolt.');
    else await G.nar('En måke fikk et napp i plasten, men du kom fram. Wenche har heldigvis mer i kantina.');
  }
  await G.nar('Ute er det fortsatt mørkt. Sola kommer ikke over horisonten igjen før i slutten av januar. Hodelykta er din beste venn.');
},
// 4b – Planendring!
async (G,P,T) => {
  await G.scene('bg_kontor','Planleggerkontoret','11:50');
  await G.meet('planlegger2');
  await G.say('planlegger2','Øh … planen er endret. Materiellet til jobben din står fast et sted mellom Rotterdam og Hammerfest. 📦');
  await G.say('planlegger','Plan B! Eller … plan F. A til E har vi allerede brukt i dag.');
  await G.pick([
    {t:'Spør hva som er neste jobb – og lag ny SJA for den', fx:{s:4,f:4}, go: async()=>{ await G.say('planlegger','Endelig noen som spør! Du tar forberedelsene, så er vi klare når materiellet kommer.'); }},
    {t:'Ta en «snarvei»: start neste jobb uten ny AT', fx:{f:2,s:-8}, bad:['hmsleder','Stopp der! Ny jobb = ny AT og ny SJA. Snarveier finnes bare i plattformspill. 😉']},
    {t:'Kjør til Hammerfest og hent materiellet selv', fx:{f:-4}, bad:['planlegger2','Du har ikke bil, ikke tollpapirer, og bussen går ikke før 18:00. 🙃']}
  ], 'Når planen endres, endres risikoen. Ny jobb betyr ny AT og ny SJA.');
  await G.nar('Fem minutter senere: «Materiellet er kommet!» Planen endres igjen. Gantt-Magnus puster i en papirpose. 🛍️');
},
// 5 – Betong
async (G,P,T) => {
  await G.scene('bg_betong','Det nye betongbygget','12:05');
  await G.nar('På veien til bygget står det plutselig en rein midt i veibanen.');
  if (G.mini.rein) {
    const r = await G.mini.rein();
    if (r == null) await G.nar('Du venter. Reinen går videre når den er ferdig med å se på deg.');
    else if (r >= .8) { await G.nar('Reinen står i snøen med Kvikk Lunsj, og du smetter inn mot anlegget.'); G.fx({l:2}); }
    else await G.nar('Den snudde en gang, men veien er din nå.');
  }
  await G.meet('betong');
  await G.say('betong',`Hei hei! ${CFG.civil} her. Vi støper fundament til det nye bygget. Betongbilene går i skytteltrafikk, så veien er sperra en stund til.`);
  await G.say('betong','Betongen får varmeteppe i kulda. Den har det bedre enn oss!');
  await G.nar(`Problemet: ${PEOPLE[P.formann].n.split(' ')[0]} trenger en materialkasse fra lageret på andre siden av sperringa.`);
  await G.pick([
    {t:`Avtal en pause mellom bilene med ${PEOPLE.betong.n.split(' ')[0]} og gå med signalmann`, fx:{s:5,l:5,f:2}, go: async()=>{ await G.say('betong','Sånn skal det gjøres! Neste bil om sju minutter – jeg følger deg over.'); await G.badge('nabo'); }},
    {t:'Vent til støpen er ferdig', fx:{s:2,f:-5}, go: async()=>{ await G.say('betong','Trygt valg! Men spør neste gang – vi finner alltid en luke.'); }},
    {t:'Smett rundt sperringa – det er bare 20 meter', fx:{s:-8}, bad:['hvo','Betongbiler som rygger og folk til fots er en dårlig miks. Sperringa er der av en grunn. Snakk med dem – de hjelper deg gjerne.']}
  ], 'Sperringer respekteres alltid. Samarbeid på tvers av firma løser det meste.');
},
// 6b – Vernerunde
async (G,P,T) => {
  await G.scene('bg_pipe','Vernerunde i rørgata','12:40');
  await G.meet('hmsleder'); await G.meet('op_hms');
  await G.say('hmsleder','Vernerunde! Meg, Arvid og HMS-koordinatoren fra '+CFG.operator.toLowerCase()+'. Vi ser etter ting som kan gå galt – ikke etter syndebukker.');
  await G.say('op_hms','Ser du stigen der borte? Den står løst mot et rør, uten sikring. Hva gjør du?');
  await G.pick([
    {t:'Sperr den av, si fra til eieren og skriv et kort', fx:{s:6,l:2}, go: async()=>{ await G.say('hvo','Perfekt. Stigen var lånt bort av … planleggeren. Han skal få et lite kurs. 😄'); }},
    {t:'Gjem deg bak en container til de har gått', fx:{l:-4}, bad:['hvo','Jeg ser deg, altså. Hjelmen stikker opp. Vi er ikke politi – kom fram, så fikser vi stigen sammen! 😄']},
    {t:'Klatre opp og test om den holder', fx:{s:-8}, bad:['hmsleder','Nei nei nei! Vi tester ikke ting med kroppen vår. Prøv igjen.']}
  ], 'Usikret stige = sperr av og meld. Ingen tester med egen kropp.');
  await G.meet('kvalitet'); await G.say('kvalitet','Og fra K-en i HMSK: dokumentasjonen på stigen mangler også. Kvalitet er sikkerhet på papir.');
  await G.meet('miljo'); await G.say('miljo','Og hvem kastet snusboksen i metallkonteineren? Jeg finner deg. ♻️');
},
// 6 – Gassalarm-øvelse
async (G,P,T) => {
  await G.scene('bg_storm','Gassalarm-øvelse','13:30');
  await G.nar('BRØØØT – BRØØØT! Generalalarmen går. Det er en varslet øvelse, men alle gjør som om den er ekte.');
  await G.say('hms','Stopp arbeidet, sikre det du holder på med, og gå til mønstringspunktet. Se på vindpølsa!');
  const ok = await G.mini.muster();
  G.fx(ok?{s:8,l:3}:{s:3});
  if(ok) await G.badge('vind');
  await G.say('installasjonsleder','Alle telt opp på seks minutter. Det er bra! Tusen takk, alle sammen – tilbake til jobb, rolig og trygt.');
},
// 7 – MC
async (G,P,T) => {
  const tr = TRADES[P.trade];
  await G.scene(tr.bg, tr.place, '14:45');
  await G.meet('mc');
  await G.say('mc','Hei, jeg er Lene fra MC – mechanical complete. Før noe kan overleveres, skal alt være montert, testet og dokumentert. Jeg går over det dere har gjort.');
  await G.say('mc', T({el:'Én leder mangler merking. Det er en A-punch – den må lukkes før overlevering.',
    mek:'Én bolt mangler momentmerke. A-punch – den må lukkes før overlevering.',
    iso:'Endeplaten på kledningen er ikke tettet. A-punch – den må lukkes før overlevering.'}));
  await G.pick([
    {t:'Fiks den nå – det tar ti minutter', fx:{k:8,f:2}, go: async()=>{ await G.say('mc','Lukket! Jeg krysser den ut. Du blir populær hos meg.'); await G.badge('punch'); }},
    {t:'Be henne skrive den som B-punch, så tar du den senere', fx:{k:-3}, go: async()=>{ await G.say('mc','A er A, vennen. Det som stopper overlevering, tar vi nå. Kom, vi gjør det sammen.'); G.fx({k:4}); }},
    {t:'Si at det var sånn da du kom', fx:{l:-6}, go: async()=>{ await G.say('mc','Jeg har bilde fra i går. Hehe. Det gjør ingenting – vi fikser det sammen.'); G.fx({k:4}); }}
  ], 'A-punch må lukkes før overlevering. Små ting fikset med en gang sparer mye tid senere.');
},
// 8 – CM og hjem
async (G,P,T) => {
  await G.scene('bg_title','Melkøya ved skiftslutt','17:50');
  await G.meet('cm');
  await G.say('cm','Hei. Tor Inge, construction manager. Det er bare én av meg på øya – heldigvis for dere. Første dag?');
  await G.say('cm','Hva var det viktigste du lærte i dag?');
  await G.pick([
    {t:'At ingen jobb er så viktig at den ikke kan gjøres trygt', fx:{s:3}, go: async()=>{ await G.say('cm','Det er det beste svaret jeg har hørt denne uka.'); }},
    {t:'At alle fag henger sammen – betong, stillas, elektro og mek', fx:{l:4}, go: async()=>{ await G.say('cm','Akkurat. Ingen bygger et sånt anlegg alene.'); }},
    {t:'At Wenche lager de beste vaflene nord for polarsirkelen', fx:{l:6}, go: async()=>{ await G.say('cm','Hah! Det er strengt tatt ikke en hemmelighet.'); }}
  ]);
  await G.meet('direktor');
  await G.say('direktor','Arne, prosjektdirektør. Jeg hørte at du sa stopp da noe var usikkert i dag. Akkurat sånn vil vi ha det. 👏');
  await G.say('cm','Sees i morgen. Og husk: sola kommer tilbake i slutten av januar. Til da har vi nordlyset.');
  await G.nar('Ute i busslomma er køen allerede evig lang. Som vanlig etter skift. Alle vil ha vindusplass.');
  await G.meet('sitemgr');
  await G.say('sitemgr','To busser, tretti mann, og Svein som har mistet termosen igjen. Lykke til i køen.');
  if (G.mini.bord) {
    const r = await G.mini.bord();
    if (r == null) await G.nar('Du stilte deg pent i køen. Det tok en stund. Det gjør det alltid.');
    else if (r >= .95) await G.nar('Vindusplass! Svein nikker. Beltet klikker, og øya lyser bak deg som en juleby.');
    else if (r >= .65) await G.nar('Om bord! Setet ved midtgangen er også et sete. Beltet klikker.');
    else await G.nar('Du kom deg nesten først. Nesten. Det kommer en buss til – og den òg har kø.');
  }
  await G.nar('Bussen går ned i tunnelen. Bak deg lyser øya som en juleby. Dag 1 av 14 er ferdig.');
}
];
