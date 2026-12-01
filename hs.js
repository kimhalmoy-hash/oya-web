/* Øya shared highscore client – Cloudflare Worker + D1. */
(function(root){
let save=null, persistSave=()=>{ try{ if(save) localStorage.setItem('oya2',JSON.stringify(save)); }catch(e){} };
const URL='https://oya-highscore.kimhalmoy-6c0526.workers.dev';
const NAME_MIN=2, NAME_MAX=16;
const BAD=/\b(kuk|fitte|faen|helvete|hora|hore|homo|nigger|nigga|retard|pedo|rape|rapist|fuck|fucker|fucking|shit|asshole|bastard|cunt|dick|pussy|slut|whore|nazi|hitler|kill\s*yourself|kys)\b/i;

function bind(s,p){ save=s; if(typeof p==='function') persistSave=p; }

function ensureId(){
  if(!save.hsId){
    save.hsId=(root.crypto&&crypto.randomUUID)?crypto.randomUUID():('xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return (c==='x'?r:(r&0x3|0x8)).toString(16);}));
    persistSave();
  }
  return save.hsId;
}

function migrate(){
  ensureId();
  if(!save.seenGud){
    let ch=false;
    for(const k of Object.keys(save.lv||{})){
      const v=save.lv[k]; if(!v) continue;
      if(v.cleanStars==null&&(v.stars||v.best||v.done)){ v.cleanStars=v.stars||0; v.cleanBest=v.best||0; v.cleanDone=!!v.done; ch=true; }
    }
    if(ch) persistSave();
  }
}

function cleanName(raw){
  const n=String(raw||'').normalize('NFC').replace(/\s+/g,' ').trim();
  if(n.length<NAME_MIN||n.length>NAME_MAX) return {err:'length'};
  if(!/^[\p{L}\p{N}][\p{L}\p{N} \-'.]*$/u.test(n)) return {err:'chars'};
  if(BAD.test(n)) return {err:'name'};
  return {name:n};
}

function cleanLevels(){
  const o={};
  for(const [k,v] of Object.entries(save.lv||{})){
    if(!v) continue;
    if(v.cleanStars||v.cleanBest||v.cleanDone) o[k]={stars:v.cleanStars||0,best:v.cleanBest||0,done:!!v.cleanDone};
  }
  return o;
}

function recordClean(id,stars,best){
  const rec=save.lv[id]||{};
  rec.cleanStars=Math.max(rec.cleanStars||0,stars|0);
  rec.cleanBest=Math.max(rec.cleanBest||0,best|0);
  rec.cleanDone=true;
  save.lv[id]=rec;
}

function enqueue(){
  migrate();
  if(!save.hsName) return;
  save.hsQueue={id:ensureId(),name:save.hsName,levels:cleanLevels(),t:Date.now()};
  persistSave();
  return flush();
}

async function flush(){
  const q=save.hsQueue;
  if(!q) return {ok:false,err:'empty'};
  if(typeof navigator!=='undefined'&&navigator.onLine===false) return {ok:false,err:'offline'};
  try{
    const r=await fetch(URL+'/submit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id:q.id,name:q.name,levels:q.levels})});
    const d=await r.json();
    if(d&&d.ok){ save.hsQueue=null; save.hsLast=d; persistSave(); }
    return d||{ok:false,err:'server'};
  }catch(e){ return {ok:false,err:'net'}; }
}

async function board(){
  migrate();
  try{
    const r=await fetch(URL+'/board?pid='+encodeURIComponent(ensureId()));
    return await r.json();
  }catch(e){ return {ok:false,err:'net'}; }
}

async function del(id){
  migrate();
  const pid=id||ensureId();
  try{
    const r=await fetch(URL+'/delete',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id:pid})});
    const d=await r.json();
    if(d&&d.ok&&save&&pid===save.hsId){ save.hsLast=null; save.hsQueue=null; persistSave(); }
    return d||{ok:false,err:'server'};
  }catch(e){ return {ok:false,err:'net'}; }
}

function errText(err){
  return ({
    length:'Velg et navn på 2–16 tegn.',
    chars:'Bruk bokstaver, tall, mellomrom eller bindestrek.',
    name:'Det navnet kan vi ikke bruke. Prøv et annet.',
    range:'Poengene så urealistiske ut og ble avvist.',
    rate:'Litt for mange forsøk. Vent et øyeblikk.',
    net:'Ingen nett. Vi prøver igjen senere.',
    offline:'Ingen nett. Poengene ligger i kø.',
    origin:'Kunne ikke nå topplista herfra.',
    server:'Topplista svarte ikke. Prøv igjen.',
    empty:'Ingen poeng å sende ennå.'
  })[err]||'Noe gikk galt. Prøv igjen.';
}

if(typeof window!=='undefined'){
  window.addEventListener('online',()=>{ try{ flush(); }catch(e){} });
}

root.OyaHS={URL,bind,migrate,ensureId,cleanName,cleanLevels,recordClean,enqueue,flush,board,del,errText,NAME_MAX};
})(window);
