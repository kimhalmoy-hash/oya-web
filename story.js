/* Øya v2 – innhold. Alle personer er oppdiktet. Firmanavn samlet i CFG. */
const CFG={operator:'Operatøren',main:'Hovedentreprenøren',civil:'Nordbetong',version:'1.0.10'};
const PEOPLE={
  hmsleder:{n:'Bente',r:'HMS-leder',img:'n_hmsleder'},
  miljo:{n:'Sindre',r:'Miljørådgiver',img:'n_miljo'},
  kvalitet:{n:'Marit',r:'Kvalitetsingeniør',img:'n_kvalitet'},
  brannvakt:{n:'Ole «Slukkern»',r:'Brannvakt',img:'n_brannvakt'},
  teamlead_mek:{n:'Per Inge',r:'Team lead mekanisk',img:'n_teamlead_mek'},
  teamlead_iso:{n:'Kristin',r:'Team lead ISO',img:'n_teamlead_iso'},
  teamlead_el:{n:'Hanne',r:'Team lead elektro',img:'n_teamlead_el'},
  planlegger2:{n:'Emma',r:'Planlegger (junior)',img:'n_planlegger2'},
  direktor:{n:'Arne',r:'Prosjektdirektør',img:'n_direktor'},
  sitemgr:{n:'Lise',r:'Site manager',img:'n_sitemgr'},
  betong2:{n:'Tobias',r:'Betongarbeider, '+CFG.civil,img:'n_betong2'},
  betong3:{n:'Sara',r:'Armering, '+CFG.civil,img:'n_betong3'},
  op_drift:{n:'Jan Olav',r:'Driftsoperatør, '+CFG.operator,img:'n_op_drift'},
  op_hms:{n:'Ingrid',r:'HMS-koordinator, '+CFG.operator,img:'n_op_hms'},
  mcing:{n:'Julie',r:'MC-ingeniør',img:'n_mcing'},
  feltingenior2:{n:'Erik',r:'Feltingeniør',img:'n_feltingenior2'},
  formann_ror:{n:'Geir «Skiftnøkkel»',r:'Formann rør',img:'n_formann_ror'},
  vakt:{n:'Roald',r:'Portvakt',img:'n_vakt'},

  formann_el:{n:'Bjørnar «Lynet»',r:'Formann elektro',img:'n_formann_el'},
  formann_mek:{n:'Grete',r:'Formann mekanisk',img:'n_formann_mek'},
  formann_iso:{n:'Stillas-Rune',r:'Formann ISO',img:'n_formann_iso'},
  teamlead:{n:'Mikkel',r:'Team lead',img:'n_teamlead'},
  installasjonsleder:{n:'Heidi',r:'Installasjonsleder',img:'n_installasjonsleder'},
  planlegger:{n:'Gantt-Magnus',r:'Planlegger',img:'n_planlegger'},
  hms:{n:'Siv',r:'HMS-rådgiver',img:'n_hms'},
  hvo:{n:'Arvid',r:'Hovedverneombud',img:'n_hvo'},
  feltingenior:{n:'Amina',r:'Feltingeniør',img:'n_feltingenior'},
  mc:{n:'Punch-Lene',r:'MC-koordinator',img:'n_mc'},
  omrade:{n:'Nils Arne',r:'Områdeansvarlig, '+CFG.operator,img:'n_omrade'},
  cm:{n:'Tor Inge',r:'Construction Manager',img:'n_cm'},
  betong:{n:'Kai-Rune',r:'Formann betong, '+CFG.civil,img:'n_betong'},
  kantine:{n:'Wenche',r:'Kantinevert',img:'n_kantine'}
};
const TRADES={
  el:{name:'Ida',fag:'Elektriker',img:'p_elektro',formann:'formann_el',icon:'⚡',abil:'Strøm',
      pitch:'Kobler strøm til utstyr og tenner lyktestolper. Sterkere hodelykt i mørket.',nodeTxt:'Strøm på!'},
  mek:{name:'Jonas',fag:'Mekanisk',img:'p_mek',formann:'formann_mek',icon:'🔧',abil:'Skiftnøkkel',
      pitch:'Åpner ventiler og stenger damplekkasjer med skiftnøkkelen.',nodeTxt:'Ventil åpnet!'},
  iso:{name:'Marek',fag:'ISO',img:'p_iso',formann:'formann_iso',icon:'🪵',abil:'Planke',
      pitch:'Legger ut stillasplanker over hull (3 ruter bred). Monterer stillas på et blunk.',nodeTxt:'Stillas montert!'}
};
const PERKS={
  brodder:{e:'🥾',n:'Brodder',d:'Godt grep på isen'},
  lys:{e:'🔦',n:'Ekstra lys',d:'Større lyskjegle i mørket'},
  termos:{e:'☕',n:'Termos',d:'Tåler én smell per liv'}
};
const STORY={
  b1:{pre:[['teamlead','Installasjonsleder Heidi vil ha et lite møte. «Lite».'],['installasjonsleder','Tre dokumenter: AT, SJA og sjekkliste. Og jeg har noen action items til deg. 😅']],
      post:[['installasjonsleder','Alt signert! Du er god. Ta med deg en kaffe ut. ☕']]},
  b2:{pre:[['sitemgr','Byggemøtet med Construction Manager. Det finnes bare én av ham.'],['cm','Fem A-punch må lukkes før MC. Og jeg snakker fort. Hold følge!']],
      post:[['cm','Alle punch lukket! MC-overlevering er signert. Godt jobba i dag! 🏁'],['direktor','Prosjektdirektøren her: bra innsats! Vi ses på Dag 2. 👏']]},
  l1:{pre:[['formann','Velkommen til øya! Følg rørgata til MC-flagget. Stopp ved AT-tavlene.'],['hvo','Sikkerhet først – men du får lov å ha det gøy. 😄']],
      post:[['hvo','Sånn ja! Du ventet på dampen og stoppet ved tavlene. Sånn skal det være.']]},
  l2:{pre:[['teamlead','Kompressormodulen. Den kom sjøveien – største legoklossen i Finnmark.'],['planlegger','Du er 2 % bak planen. Bare så du vet det. 📊']],
      post:[['mc','A-punch lukket! Kompressoren er ett steg nærmere overlevering. 🔨']]},
  l3:{pre:[['hms','Kaia i polarnatt. Vindkast og is – og måker som vil ha matpakka di.'],['installasjonsleder','Ta det rolig. Hellere litt bak enn at noen går hjem skadd.']],
      post:[['cm','Sånn! Dag 1 er i boks. I morgen rydder vi etter stormen – og Arne kommer på walkdown. 🌌']]},
  l4:{pre:[['hvo','Natten tok hardt i rørgata. Løse planker og is overalt.'],['formann','Hold deg i bevegelse på de løse bordene. Står du stille, raser de.']],
      post:[['hvo','Bra. Du ventet på det som falt, og du sto ikke stille på de løse plankene.']]},
  l5:{pre:[['feltingenior','Ny transformatorstasjon. Kabelgatene er spenningssatt i pulser.'],['hvo','Vent til gnisten slukker. Elektriker? Du kan slå av med HANDLING.']],
      post:[['mc','Stasjonen er ett steg nærmere overlevering. Pent jobba i grøfta.']]},
  l6:{pre:[['teamlead_mek','Inne i kompressormodulen er det trangt og lavt under taket.'],['formann','Du dukker av deg selv når rørene kommer. Hopp bare der taket er høyt nok.']],
      post:[['feltingenior','Gjennom hele modulen uten å slå hodet. Nesten. 😄']]},
  b3:{pre:[['sitemgr','Arne, prosjektdirektøren, vil ha en walkdown. Han har mer krise enn i går.'],['direktor','Åtte punch-punkter før vi er i mål. Og jeg deler ut action items i et ras. Hold følge!']],
      post:[['direktor','Alle punkter lukket. Sånn vil jeg ha det – rolig i hodet, raskt i beina. 👏']]},
  l7:{pre:[['hms','Skip ved kai, kran i sving og glatte dekkplater. Polarnatt.'],['installasjonsleder','Se etter skyggen under lasta. Vent til kroken svinger unna, så går du.']],
      post:[['cm','Lasta er i ro, dekket er bak deg. Bra timing.']]},
  b4:{pre:[['sitemgr','Siste etappe tilbake til brakka. Mørkt – men nordlyset viser veien av og til.'],['sitemgr','Når du er framme, lukker vi de siste punktene. Overtid, ja. Men vi går hjem.']],
      post:[['sitemgr','Ferdig. Brakka lyser, nordlyset står, og du får gå av skiftet. Godt jobba. 🌌'],['direktor','To dager, og du holder hodet kaldt. Vi ses i rotasjonen.']]}
};
const HURT={
  hvo:['hvo','Hei hei! Sperret sone uten AT? Tilbake til tavla, venn. 😄','Tips: Vent til HVO snur ryggen til – eller gå en annen vei.'],
  hms:['hmsleder','Stopp! Sperret område. Vi tar en runde tilbake til AT-tavla.','Tips: Se hvilken vei hun ser. Gå når ryggen er mot deg.'],
  action:['installasjonsleder','Et nytt action item traff deg! Tilbake til start av møtet.','Tips: Lave lapper hopper du over. Høye går du under. På plankene er du trygg.'],
  steam:['hvo','Au, varmt! Vent til dampen stopper.','Tips: Damp kommer i pulser. Vent til den er borte og løp forbi.'],
  gas:['hms','Gassdetektoren piper! Gå over gassen.','Tips: Klatre opp og gå over den gule skyen.'],
  drop:['teamlead','Fallende gjenstand! Se etter rød skygge.','Tips: Den røde skyggen viser hvor ting lander. Vent til den har falt.'],
  gull:['kantine','Måka tok matpakka! 🥪','Tips: Vent til måka snur, og hopp under eller bak den.'],
  drum:['formann','Kabeltrommel! Hopp over den.','Tips: Hopp når trommelen ruller mot deg – den er lav.'],
  fall:['hvo','Oi! Arvid fisker deg opp. 🎣','Tips: Ta sats og hold hopp-knappen inne for lengre hopp.'],
  spark:['hvo','Au! Spenning i kabelgata. Vent til gnisten slukker.','Tips: Gnisten går i pulser. Vent, eller slå av med HANDLING hvis du er elektriker.'],
  hook:['installasjonsleder','Kranlasta svingte inn i deg! Se etter skyggen.','Tips: Vent til kroken svinger unna, så løp under eller bak.']
};
const BOSSLINE={
  installasjonsleder:['AT – signert! ✍️','SJA – signert! To igjen… nei, én!','Sjekklista! Alt signert!'],
  cm:['A-punch 1 lukket!','A-punch 2 – bra!','Halvveis! Jeg har flere action items…','Nesten! Én igjen!','Alle lukket! MC kan signeres!'],
  direktor:['Punch 1 – bra start!','To! Tempo, men trygt.','Tre, fire… jeg har flere.','Halvveis. Krisen er ekte.','Fem lukket!','Seks – hold følge!','Nesten! Én igjen!','Alle åtte lukket. Walkdown ferdig!'],
  sitemgr:['Første punkt i mørket.','To. Brakka venter.','Halvveis. Nordlyset hjelper.','Fire. Ikke løp i blinde.','Nesten hjem!','Siste punkt lukket. Skiftet er over.']
};
const PLANLINE={skip:[['planlegger','Planendring: du er foran planen! Snarvei! ⏩'],['planlegger2','Materiellet kom tidlig! Hopp rett videre. ⏩']],
  back:[['planlegger','Ny revisjon av planen! Tilbake til start. ⏪ Beklager!'],['planlegger2','Øh… planen ble endret igjen. Start på nytt? ⏪']]};
const CPLINE=['AT signert ✔','SJA gjennomgått ✔','AT var utløpt – fornyet ✔','Grønn tag sjekket ✔'];
const TACO=['kantine','Tacofredag i kantina! 🌮 +10 tagger og ekstra termos!'];
const HELMETS=[{c:'#f4f6f8',n:'Hvit',need:0},{c:'#ff8a3d',n:'Oransje',need:60},{c:'#3d8bff',n:'Blå',need:120},{c:'#3fd68b',n:'Grønn',need:220},{c:'#ffc94a',n:'Gull',need:'stars',n2:12}];
