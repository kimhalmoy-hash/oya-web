/* Øya v2 – innhold. Alle personer er oppdiktet. Firmanavn samlet i CFG. */
const CFG={operator:'Operatøren',main:'Hovedentreprenøren',civil:'Nordbetong',version:'0.2 test'};
const PEOPLE={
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
  l1:{pre:[['formann','Velkommen til øya! Følg rørgata til MC-flagget. Stopp ved AT-tavlene.'],['hvo','Sikkerhet først – men du får lov å ha det gøy. 😄']],
      post:[['hvo','Sånn ja! Du ventet på dampen og stoppet ved tavlene. Sånn skal det være.']]},
  l2:{pre:[['teamlead','Kompressormodulen. Den kom sjøveien – største legoklossen i Finnmark.'],['planlegger','Du er 2 % bak planen. Bare så du vet det. 📊']],
      post:[['mc','A-punch lukket! Kompressoren er ett steg nærmere overlevering. 🔨']]},
  l3:{pre:[['hms','Kaia i polarnatt. Vindkast og is – og måker som vil ha matpakka di.'],['installasjonsleder','Ta det rolig. Hellere litt bak enn at noen går hjem skadd.']],
      post:[['cm','Dag 1 ferdig! Sola kommer tilbake i januar – til da har vi nordlyset. 🌌']]}
};
const HURT={
  steam:['hvo','Au, varmt! Vent til dampen stopper.','Tips: Damp kommer i pulser. Vent til den er borte og løp forbi.'],
  gas:['hms','Gassdetektoren piper! Gå over gassen.','Tips: Klatre opp og gå over den gule skyen.'],
  drop:['teamlead','Fallende gjenstand! Se etter rød skygge.','Tips: Den røde skyggen viser hvor ting lander. Vent til den har falt.'],
  gull:['kantine','Måka tok matpakka! 🥪','Tips: Vent til måka snur, og hopp under eller bak den.'],
  drum:['formann','Kabeltrommel! Hopp over den.','Tips: Hopp når trommelen ruller mot deg – den er lav.'],
  fall:['hvo','Oi! Arvid fisker deg opp. 🎣','Tips: Ta sats og hold hopp-knappen inne for lengre hopp.']
};
const HELMETS=[{c:'#f4f6f8',n:'Hvit',need:0},{c:'#ff8a3d',n:'Oransje',need:60},{c:'#3d8bff',n:'Blå',need:120},{c:'#ffc94a',n:'Gull',need:'stars9'}];
