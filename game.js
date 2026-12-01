(()=>{
'use strict';
const {TS,PH}=PHYS;
const $=s=>document.querySelector(s);
const IMG=n=>(window.OYA_IMG&&OYA_IMG[n])||`img/${n}.webp`;
const Q=new URLSearchParams(location.search);
const REPLAY=Q.get('replay'), FAST=Q.has('fast');
const cv=$('#cv'), ctx=cv.getContext('2d');
const images={}; function img(n){ if(!images[n]){ const i=new Image(); i.src=IMG(n); images[n]=i; } return images[n]; }
['lvl1_bg','lvl2_bg','lvl3_bg','map_bg','title_wide'].forEach(img);
/* ---------- save ---------- */
const SK='oya2';
const PK='oya2-profiles';
function newId(){ return (window.crypto&&crypto.randomUUID)?crypto.randomUUID():('xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return (c==='x'?r:(r&0x3|0x8)).toString(16);})); }
function blankSave(id){ return {trade:null,perk:'brodder',helmet:0,lv:{},tags:0,sound:true,music:true,seenCtrl:false,hsId:id||newId(),hsName:''}; }
function readJson(k){ try{ return JSON.parse(localStorage.getItem(k)||'null'); }catch(e){ return null; } }
function bootProfiles(){
  const bag=readJson(PK);
  if(bag&&bag.players&&typeof bag.players==='object'&&bag.current&&bag.players[bag.current]){
    const s=bag.players[bag.current]; if(s&&!s.hsId) s.hsId=bag.current; return bag;
  }
  const legacy=readJson(SK);
  const s=legacy?legacy:blankSave();
  if(!s.hsId) s.hsId=newId();
  if(s.hsName==null) s.hsName='';
  return {current:s.hsId, players:{[s.hsId]:s}};
}
let profiles=bootProfiles();
let save=profiles.players[profiles.current];
const persist=()=>{ if(!save.hsId) save.hsId=newId(); profiles.current=save.hsId; profiles.players[save.hsId]=save; try{ localStorage.setItem(PK,JSON.stringify(profiles)); localStorage.setItem(SK,JSON.stringify(save)); }catch(e){} };
persist();
if(window.OyaHS) OyaHS.bind(save,persist);
function esc(s){ return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function playerLabel(s){ return (s&&s.hsName)||'Uten navn'; }
function profileStars(s){ return Object.values((s&&s.lv)||{}).reduce((a,l)=>a+(l.stars||0),0); }
function bindSave(){ if(window.OyaHS) OyaHS.bind(save,persist); }
function switchTo(id){ if(!profiles.players[id]) return false; if(save&&save.hsId!==id) persist(); stopGame(); profiles.current=id; save=profiles.players[id]; bindSave(); persist(); return true; }
function createPlayer(name){ persist(); const s=blankSave(); s.hsName=name||''; if(save){ s.sound=!!save.sound; s.music=save.music!==false; } profiles.players[s.hsId]=s; return switchTo(s.hsId); }
async function removePlayer(id){
  const ids=Object.keys(profiles.players);
  if(ids.length<2||!profiles.players[id]) return false;
  if(window.OyaHS) await OyaHS.del(id);
  const was=save.hsId===id;
  delete profiles.players[id];
  if(was){ const next=Object.keys(profiles.players)[0]; profiles.current=next; save=profiles.players[next]; bindSave(); }
  persist(); return true;
}
function players(done){
  stopGame(); TITLE=false; const back=()=>{(done||title)();}; NAV.set({back, home:title});
  const rows=Object.values(profiles.players).map(s=>{
    const on=s.hsId===save.hsId;
    return `<button type="button" class="prow ${on?'on':''}" data-id="${s.hsId}"><span class="pn">${esc(playerLabel(s))}</span><span class="ps">⭐ ${profileStars(s)} · 🏷️ ${s.tags||0}</span>${on?'<span class="now">Aktiv</span>':''}</button>`;
  }).join('');
  ui(`<div class="modal"><div class="panel hs-panel"><h3>Spillere</h3>
    <div class="sub">Flere kan spille på samme enhet. Hver spiller har egen fremgang, og kallenavnet vises på alle poeng i den felles lista.</div>
    <div class="plist">${rows}</div>
    <label class="hslabel">Ny spiller <input id="pName" maxlength="${(window.OyaHS&&OyaHS.NAME_MAX)||16}" placeholder="Kallenavn"></label>
    <div class="row"><button class="btn" id="pNew">Ny spiller ▶</button></div>
    <div class="hsstatus" id="pStatus"></div>
    ${Object.keys(profiles.players).length>1?`<div class="row"><button class="btn sec" id="pDel">Slett aktiv spiller</button></div>`:''}
  </div></div>`);
  document.querySelectorAll('.prow').forEach(b=>b.onclick=()=>{ const id=b.dataset.id; if(id===save.hsId){ back(); return; } SFX.tap(); switchTo(id); back(); });
  on('#pNew',()=>{
    const chk=OyaHS.cleanName($('#pName').value);
    if(chk.err){ SFX.bump(); $('#pStatus').textContent=OyaHS.errText(chk.err); return; }
    SFX.tap(); createPlayer(chk.name); back();
  });
  on('#pDel',async ()=>{
    if(Object.keys(profiles.players).length<2) return;
    if(!confirm('Slette den aktive spilleren på denne enheten? Poeng på den felles lista slettes også.')) return;
    await removePlayer(save.hsId); SFX.tap(); back();
  });
}
function gudOn(){ return !!(save&&save.gud); }
function setGud(on){ const v=!!on; const ch=v!==!!(save&&save.gud); save.gud=v; if(v) save.seenGud=true; persist(); if(G&&G.p) G.p.gud=v; if(ch){ if(v) SFX.star(); else SFX.tap(); if(G&&!G.paused&&!G.done) music(true); updHud(); } }
function gudPal(t){ const pal=['#ffe14a','#fff6b0','#ff8ad8','#7ae8ff','#ffffff','#ffd23f']; return pal[(t>>2)%pal.length]; }

const totalStars=()=>Object.values(save.lv).reduce((a,l)=>a+(l.stars||0),0);
/* ---------- audio ---------- */
let AC=null, master=null, musicGain=null;
function ac(){ if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); master=AC.createGain(); master.gain.value=.9; master.connect(AC.destination); musicGain=AC.createGain(); musicGain.gain.value=save.music?.22:0; musicGain.connect(master);}catch(e){} } if(AC&&AC.state==='suspended') AC.resume(); return AC; }
function tone(f,d=.1,type='square',v=.06,when=0,slide=0,dest){ if(!save.sound||!ac()) return; const t=AC.currentTime+when; const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v,t+.008); g.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(g).connect(dest||master); o.start(t); o.stop(t+d+.03); }
function noise(d=.2,v=.05,hp=800){ if(!save.sound||!ac()) return; const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate), a=b.getChannelData(0); for(let i=0;i<a.length;i++) a[i]=(Math.random()*2-1)*(1-i/a.length); const s=AC.createBufferSource(); s.buffer=b; const f=AC.createBiquadFilter(); f.type='highpass'; f.frequency.value=hp; const g=AC.createGain(); g.gain.value=v; s.connect(f).connect(g).connect(master); s.start(); }
const SFX={
  jump:()=>tone(330,.16,'square',.05,0,2.2), land:()=>noise(.06,.04,300), tag:()=>{tone(988,.07,'square',.045);tone(1319,.12,'square',.045,.06)},
  gold:()=>[784,988,1175,1568].forEach((f,i)=>tone(f,.14,'triangle',.07,i*.07)), hurt:()=>{tone(300,.3,'sawtooth',.05,0,.4)}, spring:()=>tone(220,.3,'triangle',.08,0,3.5),
  cp:()=>[523,659,784].forEach((f,i)=>tone(f,.15,'triangle',.07,i*.08)), node:()=>{noise(.25,.05,1500);[392,523,659,784].forEach((f,i)=>tone(f,.12,'square',.05,i*.06))},
  bump:()=>tone(160,.1,'square',.06,0,1.5), goal:()=>[523,659,784,1046,784,1046,1319].forEach((f,i)=>tone(f,.2,'triangle',.08,i*.11)), tap:()=>tone(700,.04,'triangle',.04),
  plank:()=>{noise(.08,.05,600);tone(260,.08,'square',.04)}, steamoff:()=>{noise(.4,.05,2000);tone(500,.2,'triangle',.05,0,.5)}, star:()=>[1046,1319,1568].forEach((f,i)=>tone(f,.18,'triangle',.07,i*.09))
};
let musicTimer=null, musicStep=0;
function music(on){ clearInterval(musicTimer); musicTimer=null; if(!on||!save.music) return; ac(); const gud=!!save.gud;
  const prog=gud?[[69,73,76],[64,68,71],[72,76,79],[67,71,74]]:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]; const mf=m=>440*Math.pow(2,(m-69)/12);
  musicTimer=setInterval(()=>{ if(!AC||!save.music) return; const ch=prog[Math.floor(musicStep/8)%4]; const s=musicStep%8; if(s===0) tone(mf(ch[0]-12),1.1,'triangle',gud?.11:.09,0,0,musicGain); tone(mf(ch[s%3]+(s>3?12:0)),.22,'triangle',gud?.07:.05,0,0,musicGain); if(s===4) tone(mf(ch[0]-12),.5,'triangle',.07,0,0,musicGain); if(gud&&s%2===0) tone(mf(ch[0]+12+((s*3)%7)),.12,'triangle',.045,0,0,musicGain); musicStep++; },gud?155:230); }
/* ---------- input ---------- */
const keys={}; const inp={l:0,r:0,j:0,jp:0,act:0};
addEventListener('keydown',e=>{ if(e.repeat) { if(['Space','ArrowUp','ArrowDown'].includes(e.code)) e.preventDefault(); return; } keys[e.code]=1; if(['Space','ArrowUp','KeyW','KeyZ','KeyK'].includes(e.code)) inp.jp=1; if(['KeyX','KeyE','ShiftLeft','ShiftRight','KeyJ','ArrowDown','KeyS'].includes(e.code)) inp.act=1; if(['Escape','KeyP'].includes(e.code)&&G) togglePause(); if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault(); });
addEventListener('keyup',e=>{ keys[e.code]=0; });
const touch={l:0,r:0,j:0};
function bindTouch(){
  const mv=$('#tMove'), tl=$('#tL'), tr=$('#tR'); const ptrs=new Map();
  const upd=()=>{ touch.l=0; touch.r=0; for(const x of ptrs.values()){ const r=mv.getBoundingClientRect(); if(x<r.left+r.width/2) touch.l=1; else touch.r=1; } tl.classList.toggle('on',!!touch.l); tr.classList.toggle('on',!!touch.r); };
  mv.addEventListener('pointerdown',e=>{ e.preventDefault(); mv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId,e.clientX); upd(); ac(); });
  mv.addEventListener('pointermove',e=>{ if(ptrs.has(e.pointerId)){ ptrs.set(e.pointerId,e.clientX); upd(); } });
  const end=e=>{ ptrs.delete(e.pointerId); upd(); }; mv.addEventListener('pointerup',end); mv.addEventListener('pointercancel',end);
  const jb=$('#tJump'); jb.addEventListener('pointerdown',e=>{ e.preventDefault(); jb.setPointerCapture(e.pointerId); touch.j=1; inp.jp=1; jb.classList.add('on'); ac(); });
  const je=()=>{ touch.j=0; jb.classList.remove('on'); }; jb.addEventListener('pointerup',je); jb.addEventListener('pointercancel',je);
  const ab=$('#tAct'); ab.addEventListener('pointerdown',e=>{ e.preventDefault(); inp.act=1; ab.classList.add('on'); setTimeout(()=>ab.classList.remove('on'),120); });
}
bindTouch();
const isTouch=()=>matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
function readInput(){ return {l:!!(keys.ArrowLeft||keys.KeyA||touch.l), r:!!(keys.ArrowRight||keys.KeyD||touch.r), j:!!(keys.Space||keys.ArrowUp||keys.KeyW||keys.KeyZ||keys.KeyK||touch.j), jp:!!inp.jp, act:!!inp.act}; }
/* ---------- canvas size ---------- */
let DPR=1, CW=0, CH=0;
function resize(){ DPR=Math.min(2,devicePixelRatio||1); CW=innerWidth; CH=innerHeight; cv.width=Math.round(CW*DPR); cv.height=Math.round(CH*DPR); }
addEventListener('resize',resize); resize();
/* ---------- floaters & bubble ---------- */
function floater(text,wx,wy,color='#fff'){ const s=w2s(wx,wy); const d=document.createElement('div'); d.className='ft'; d.textContent=text; d.style.left=s.x+'px'; d.style.top=s.y+'px'; d.style.color=color; $('#floaters').appendChild(d); setTimeout(()=>d.remove(),1250); }
let bubbleKey=null, bubbleTimer=null;
function bubble(who,text,ms){ const p=PEOPLE[who]||PEOPLE.hvo; $('#bImg').src=IMG(p.img); $('#bName').textContent=p.n+' · '+p.r; $('#bTxt').textContent=text; const b=$('#bubble'); b.classList.remove('hidden'); b.style.animation='none'; void b.offsetWidth; b.style.animation=''; clearTimeout(bubbleTimer); if(ms) bubbleTimer=setTimeout(()=>{b.classList.add('hidden'); bubbleKey=null;},ms); }
function hideBubble(){ $('#bubble').classList.add('hidden'); bubbleKey=null; }
/* ---------- tile sprites ---------- */
function mk(w,h,fn){ const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'); fn(g,w,h); return c; }
function rr(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
function lin(g,y0,y1,stops){ const l=g.createLinearGradient(0,y0,0,y1); stops.forEach(([o,c])=>l.addColorStop(o,c)); return l; }
function snowCap(g,w){ g.fillStyle='#eef6ff'; g.beginPath(); g.moveTo(0,10); for(let x=0;x<=w;x+=8) g.quadraticCurveTo(x+4,(x/8)%2?2:5,x+8,8+((x/8)%3)); g.lineTo(w,0); g.lineTo(0,0); g.closePath(); g.fill(); g.fillStyle='rgba(160,200,240,.6)'; g.fillRect(0,9,w,2); }
const TILESETS={};
function tileset(style){
  if(TILESETS[style]) return TILESETS[style];
  const S=64, T={};
  const outdoor=style!=='hall';
  T.fill=mk(S,S,(g)=>{ g.fillStyle=style==='quay'?'#3b4a5c':style==='hall'?'#2e3742':'#33404f'; g.fillRect(0,0,S,S); g.fillStyle='rgba(255,255,255,.05)'; for(let i=0;i<6;i++){ g.fillRect((i*23)%S,(i*37)%S,10,3);} g.strokeStyle='rgba(0,0,0,.35)'; g.lineWidth=2; g.strokeRect(1,1,S-2,S-2); });
  T.top=mk(S,S,(g)=>{ g.drawImage(T.fill,0,0);
    if(style==='hall'){ g.fillStyle=lin(g,0,16,[[0,'#5d6b79'],[1,'#3b4652']]); g.fillRect(0,0,S,16); for(let x=-16;x<S;x+=16){ g.fillStyle='#ffc94a'; g.beginPath(); g.moveTo(x,16); g.lineTo(x+8,16); g.lineTo(x+16,10); g.lineTo(x+8,10); g.fill(); } g.fillStyle='#1b222b'; g.fillRect(0,16,S,3); }
    else { g.fillStyle=lin(g,0,20,[[0,'#7d8fa3'],[1,'#4b5b6d']]); g.fillRect(0,0,S,20); g.strokeStyle='rgba(20,30,40,.55)'; g.lineWidth=2; for(let x=4;x<S;x+=10){ g.beginPath(); g.moveTo(x,4); g.lineTo(x+6,18); g.stroke(); } g.fillStyle='#1b2530'; g.fillRect(0,20,S,3); snowCap(g,S); } });
  T.ice=mk(S,S,(g)=>{ g.drawImage(T.fill,0,0); g.fillStyle=lin(g,0,22,[[0,'#e8fbff'],[.5,'#9fe3ff'],[1,'#5cb8e6']]); g.fillRect(0,0,S,22); g.fillStyle='rgba(255,255,255,.85)'; g.fillRect(8,5,18,3); g.fillRect(36,10,12,2); g.fillStyle='#2b6e94'; g.fillRect(0,22,S,2); });
  T.snow=mk(S,S,(g)=>{ g.drawImage(T.fill,0,0); g.fillStyle=lin(g,0,28,[[0,'#ffffff'],[.45,'#eef6ff'],[1,'#c8d8ea']]); g.fillRect(0,0,S,28); g.fillStyle='rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(0,16); g.quadraticCurveTo(12,4,24,14); g.quadraticCurveTo(36,6,S,15); g.lineTo(S,0); g.lineTo(0,0); g.fill(); g.fillStyle='#9fb4c8'; g.fillRect(0,28,S,2); });
  T.plank=mk(S,S,(g)=>{ g.fillStyle='#8b949e'; g.fillRect(0,22,S,5); g.fillStyle=lin(g,4,22,[[0,'#d9a15a'],[1,'#9b6630']]); rr(g,0,4,S,18,3); g.fill(); g.strokeStyle='#5c3a17'; g.lineWidth=2; g.stroke(); g.strokeStyle='rgba(92,58,23,.5)'; g.beginPath(); g.moveTo(4,13); g.lineTo(S-4,13); g.stroke(); if(outdoor){ g.fillStyle='#eef6ff'; rr(g,2,0,S-4,7,3); g.fill(); } g.fillStyle='#c9d1d9'; g.beginPath(); g.arc(8,30,4,0,7); g.arc(S-8,30,4,0,7); g.fill(); });
  T.loose=mk(S,S,(g)=>{ g.fillStyle='#8b949e'; g.fillRect(0,22,S,5); g.fillStyle=lin(g,4,22,[[0,'#c48a3a'],[1,'#7a4a1c']]); rr(g,0,4,S,18,3); g.fill(); g.strokeStyle='#4a2a0d'; g.lineWidth=2; g.stroke(); g.strokeStyle='rgba(40,20,8,.6)'; g.beginPath(); g.moveTo(6,8); g.lineTo(18,18); g.moveTo(S-8,7); g.lineTo(S-20,18); g.stroke(); g.fillStyle='#3a2414'; g.fillRect(S/2-2,6,3,14); if(outdoor){ g.fillStyle='rgba(238,246,255,.7)'; rr(g,2,0,S-4,5,3); g.fill(); } });
  T.tray=mk(S,S,(g)=>{ g.fillStyle='#a9b4be'; g.fillRect(0,4,S,4); g.fillRect(0,18,S,4); for(let x=4;x<S;x+=12) g.fillRect(x,4,4,18); g.fillStyle='#151515'; rr(g,0,9,S,5,2); g.fill(); g.fillStyle='#e8762c'; rr(g,0,13,S,4,2); g.fill(); g.strokeStyle='#5b6670'; g.lineWidth=1.5; g.strokeRect(0,4,S,18); });
  const crate=(used)=>mk(S,S,(g)=>{ g.fillStyle=lin(g,0,S,used?[[0,'#7a6a55'],[1,'#56493a']]:[[0,'#f0b54a'],[1,'#c47f1f']]); rr(g,2,2,S-4,S-4,8); g.fill(); g.strokeStyle='#4a2f0d'; g.lineWidth=3; g.stroke(); g.strokeStyle='rgba(74,47,13,.5)'; g.beginPath(); g.moveTo(8,8); g.lineTo(S-8,S-8); g.moveTo(S-8,8); g.lineTo(8,S-8); g.stroke(); if(!used){ g.fillStyle='#fff'; g.beginPath(); g.arc(S/2,S/2,15,0,7); g.fill(); g.fillStyle='#2fa84f'; g.font='900 22px Nunito,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('!',S/2,S/2+1); } });
  T.crate=crate(false); T.crateUsed=crate(true);
  T.spring=mk(S,S,(g)=>{ g.fillStyle='#39434e'; rr(g,6,40,S-12,22,5); g.fill(); g.strokeStyle='#c9d1d9'; g.lineWidth=5; g.beginPath(); for(let i=0;i<4;i++){ g.moveTo(14,40-i*7); g.lineTo(S-14,36-i*7);} g.stroke(); for(let x=0;x<S;x+=16){ g.fillStyle=(x/16)%2?'#1b1b1b':'#ffc94a'; g.fillRect(x,8,16,10);} g.strokeStyle='#111'; g.lineWidth=2; g.strokeRect(1,8,S-2,10); });
  T.vent=mk(S,S,(g)=>{ g.fillStyle=lin(g,0,S,[[0,'#9aa7b4'],[1,'#5a6672']]); rr(g,12,10,S-24,S-10,4); g.fill(); g.strokeStyle='#28323c'; g.lineWidth=3; g.stroke(); g.fillStyle='#c0392b'; g.beginPath(); g.arc(S/2,34,13,0,7); g.fill(); g.strokeStyle='#7d1f16'; g.stroke(); g.strokeStyle='#fff'; g.lineWidth=3; g.beginPath(); g.moveTo(S/2-9,34); g.lineTo(S/2+9,34); g.moveTo(S/2,25); g.lineTo(S/2,43); g.stroke(); g.fillStyle='#28323c'; g.fillRect(8,4,S-16,8); });
  T.bridge=mk(S,S,(g)=>{ g.fillStyle=lin(g,0,26,[[0,'#ff9b4a'],[1,'#c9561a']]); g.fillRect(0,0,S,24); g.strokeStyle='rgba(60,20,0,.6)'; g.lineWidth=2; for(let x=0;x<S;x+=8){ g.beginPath(); g.moveTo(x,2); g.lineTo(x+8,22); g.stroke(); } g.fillStyle='#ffc94a'; g.fillRect(0,0,S,3); g.fillStyle='#3a2414'; g.fillRect(0,24,S,4); });
  T.ghost=mk(S,S,(g)=>{ g.setLineDash([6,5]); g.strokeStyle='rgba(255,201,74,.55)'; g.lineWidth=3; g.strokeRect(3,3,S-6,22); });
  T.ceil=mk(S,S,(g)=>{ g.fillStyle='#232b35'; g.fillRect(0,0,S,S); g.fillStyle='#39434f'; g.fillRect(0,S-10,S,10); g.fillStyle='#ffc94a'; for(let x=0;x<S;x+=16) g.fillRect(x,S-10,8,4); });
  return TILESETS[style]=T;
}
/* ---------- worker drawing ---------- */
const OUT='#0d1722';
function shape(g,path,fill,lw=1.6){ g.beginPath(); path(); g.fillStyle=fill; g.fill(); g.lineWidth=lw; g.strokeStyle=OUT; g.stroke(); }
function limb(g,x,y,len,w,ang,fill,end){ g.save(); g.translate(x,y); g.rotate(ang); shape(g,()=>rr(g,-w/2,0,w,len,w/2),fill); if(end){ shape(g,()=>rr(g,-w/2-1,len-4,w+(end==='boot'?5:2),6,3),end==='boot'?'#3b2a1e':'#2b2f36'); } g.restore(); }
function drawWorker(g,x,y,trade,a,helmet){
  // a: {run:0..1, t, air, vy, face, squash, blink}
  g.save(); g.translate(x,y); g.scale(a.face,1);
  const sq=a.squash||1; g.scale(1/Math.sqrt(sq),sq);
  const sw=a.air?0:Math.sin(a.t*0.33)*0.75*a.run;
  const bob=a.air?0:Math.abs(Math.sin(a.t*0.33))*1.6*a.run;
  g.translate(0,-bob);
  const navy='#1f3557', orange='#ff7a2e', skin='#f2c29b';
  if(a.gud){ const c=gudPal(a.t|0), c2=gudPal((a.t|0)+3); a.body=c; a.vest=c2; a.limb=c; a.htxt=''; helmet=gudPal((a.t|0)+5); }
  const limbC=a.limb||navy, armC=a.limb||'#1b2f4e', legC=a.limb||'#1c3352';
  // back item
  const npc=!['el','mek','iso'].includes(trade);
  if(trade==='iso'){ g.save(); g.translate(-9,-30); g.rotate(-0.25); shape(g,()=>rr(g,-5,-4,10,22,4),'#cfd8e0'); g.fillStyle='#9fb0bf'; g.fillRect(-5,2,10,2); g.restore(); }
  if(trade==='el'){ g.save(); shape(g,()=>{ g.moveTo(-6,-38); g.quadraticCurveTo(-14,-30,-10,-22); g.lineTo(-7,-23); g.quadraticCurveTo(-10,-30,-4,-36); },'#e8c25a'); g.restore(); }
  // back leg/arm
  const legA=a.air?(a.vy<0?-0.7:0.35):sw, armA=a.air?-2.3:-sw*0.9;
  limb(g,-2,-14,13,6.5,legA,limbC==navy?'#162a45':limbC,'boot');
  limb(g,-3,-27,11,5,armA*0.9+0.2,armC,'hand');
  // body
  shape(g,()=>rr(g,-9,-30,18,18,5),a.body||navy);
  g.fillStyle=a.vest||orange; g.fillRect(-9,-30,18,5); g.fillStyle='#d9e3ea'; g.fillRect(-9,-18,18,2.5); if(a.gud){ g.fillStyle='rgba(255,255,255,.7)'; g.fillRect(-9,-23,18,2.2); g.fillRect(-9,-16.5,18,1.4); }
  if(a.tie){ g.fillStyle='#fff'; g.fillRect(-2,-30,5,10); g.fillStyle='#1b2a4a'; g.beginPath(); g.moveTo(0.5,-29); g.lineTo(2.5,-22); g.lineTo(0.5,-19); g.lineTo(-1.5,-22); g.fill(); } g.strokeStyle=OUT; g.lineWidth=1.6; g.beginPath(); rr(g,-9,-30,18,18,5); g.stroke();
  if(!npc){ g.fillStyle='#2b2f36'; rr(g,3,-24,5,6,1.5); g.fill(); g.fillStyle='#3fd68b'; g.fillRect(4.5,-22.5,2,2); }
  // front leg
  limb(g,2,-14,13,6.5,a.air?(a.vy<0?0.9:-0.2):-sw,legC,'boot');
  // head
  shape(g,()=>g.arc(1,-36,7.2,0,Math.PI*2),skin);
  if(trade==='mek'){ shape(g,()=>{ g.moveTo(-4,-35); g.quadraticCurveTo(1,-25,8,-33); g.lineTo(8,-36); g.quadraticCurveTo(2,-31,-4,-35); },'#6b4226',1.2); }
  if(trade==='iso'){ g.fillStyle='rgba(60,50,40,.35)'; g.beginPath(); g.arc(2,-32,5,0.2,Math.PI-0.2); g.fill(); }
  g.fillStyle=OUT; if(!a.blink) { g.beginPath(); g.arc(4.6,-37,1.3,0,7); g.fill(); } else g.fillRect(3.4,-37,2.6,0.8);
  g.fillStyle='rgba(255,120,120,.45)'; g.beginPath(); g.arc(4,-34,1.8,0,7); g.fill();
  if(trade==='el'){ g.fillStyle='#f2c94c'; g.beginPath(); g.arc(-4,-36,4,0,7); g.fill(); }
  // helmet
  shape(g,()=>{ g.moveTo(-8,-39); g.quadraticCurveTo(-7,-48,1,-48.5); g.quadraticCurveTo(9,-48,9.5,-39); g.closePath(); },helmet);
  shape(g,()=>rr(g,-9,-40.5,21,3,1.5),helmet,1.3);
  g.fillStyle='#ffe066'; g.beginPath(); g.arc(10,-40.6,1.8,0,7); g.fill(); g.strokeStyle=OUT; g.lineWidth=1; g.stroke();
  { const ht=a.htxt||''; if(ht){ g.save(); g.translate(-0.4,-43.8); g.scale(a.face,1); g.fillStyle=a.htc||'#0b2f6b'; g.font=`900 ${ht.length>4?4.9:5.6}px Nunito,Arial,sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillText(ht,0,0.3); g.restore(); } }
  // front arm + tool
  g.save(); g.translate(3,-27); g.rotate(a.air?-2.6:sw*0.9-0.1);
  shape(g,()=>rr(g,-2.5,0,5,11,2.5),a.limb||'#24406a');
  if(trade==='el'){ shape(g,()=>rr(g,-3.5,9,7,9,1.5),'#f2c200',1.2); g.fillStyle='#222'; g.fillRect(-2,11,4,3); }
  if(trade==='mek'){ g.save(); g.translate(0,11); g.rotate(1.3); shape(g,()=>{ rr(g,-1.8,-2,3.6,14,1.5); },'#b8c4cf',1.2); shape(g,()=>{ g.arc(0,13,3.6,0,7); },'#b8c4cf',1.2); g.restore(); }
  if(trade==='iso'){ shape(g,()=>rr(g,-3,9,6,5,2),'#2b2f36',1.2); }
  if(trade==='plan'){ shape(g,()=>rr(g,-6,9,12,8,1.5),'#c9d1d9',1.2); g.fillStyle='#5cc8ff'; g.fillRect(-4.5,10.5,9,5); }
  if(trade==='boss'||trade==='hvo'){ shape(g,()=>rr(g,-4,9,8,10,1.5),'#f5f1e6',1.2); g.fillStyle='#9aa'; g.fillRect(-2.5,12,5,1); g.fillRect(-2.5,14.5,5,1); }
  g.restore();
  g.restore();
}
/* ---------- level runtime ---------- */
let G=null; let sc=1;
function w2s(wx,wy){ return {x:(wx-(G?G.cam.x:0))*sc, y:(wy-(G?G.cam.y:0))*sc}; }
const TR=()=>TRADES[save.trade||'el'];
function startLevel(li,runL){
  const L=runL||LEVELS[li]; const W=PHYS.parse({map:L.map_rows,wind:L.wind,dark:L.dark,boss:L.boss,sea:L.sea,aurora:L.aurora,whiteout:L.whiteout});
  const st=PHYS.newState();
  G={li,L,W,st,f:0,p:null,cam:{x:0,y:0},cp:-1,mode:runL?'run':'plat',tacoGot:new Set(),warpN:0,tagsGot:new Set(),goldGot:new Set(),crates:new Set(),bonus:0,planks:[],plankN:3,deaths:0,hurtN:{},dead:0,shield:0,inv:0,done:0,parts:[],snow:[],t:0,squash:1,sqv:0,blink:0,paused:false,readSigns:new Set(),nodeAnim:{},lampsLit:new Set(),seenNodeHint:false,shake:0,replay:null,ts:TILESETS,windWarn:false,time0:performance.now()};
  TITLE=false; G.perk=REPLAY?null:save.perk; G.shield=G.perk==='termos'?1:0;
  G.p=PHYS.newPlayer(W); G.p.grip=G.perk==='brodder'; G.p.gud=gudOn();
  G.style=L.mid==='hall'?'hall':L.mid==='quay'?'quay':'rack'; tileset(G.style);
  for(let i=0;i<70;i++) G.snow.push({x:Math.random(),y:Math.random(),s:.4+Math.random()*1.2,r:.6+Math.random()*1.8});
  G.mid=buildMid(G.style,W);
  if(L.boss){ G.bossT=0; setTimeout(()=>{ if(G&&G.L===L) bubble(L.boss.who,L.signs[0][1],4200); },600); }
  $('#hud').classList.remove('hidden'); if($('#hGud')) $('#hGud').classList.toggle('hidden',!gudOn()); $('#hName').textContent=runL?'⏱':L.name; $('#hPlank').classList.toggle('hidden',save.trade!=='iso');
  $('#touch').classList.toggle('hidden',!isTouch()); $('#tAct').textContent=TR().icon;
  updHud(); ui(''); hideBubble(); snapCam(); navLevel();
  if(REPLAY){ fetch(`dev/${REPLAY}.json`).then(r=>r.ok?r.json():false).then(a=>{ if(G) G.replay=a||false; }).catch(()=>{ if(G) G.replay=false; }); }
  if(isTouch() && innerHeight>innerWidth){ const d=document.createElement('div'); d.className='rot'; d.textContent='📱↻ Tips: snu telefonen for større utsyn'; document.body.appendChild(d); setTimeout(()=>d.remove(),5200); }
  if(!save.seenCtrl && !REPLAY){ save.seenCtrl=true; persist(); G.paused=true; controlsHelp(()=>{G.paused=false;}); }
  music(true);
}
function buildMid(style,W){ const arr=[]; let seed=7; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; }; const len=W.w*TS*0.6+2000; for(let x=-200;x<len;x+=60+rnd()*140){ arr.push({x,h:80+rnd()*170,w:30+rnd()*90,k:Math.floor(rnd()*4),l:rnd()}); } return arr; }
function updHud(){ if(!G) return; const hg=$('#hGud'); if(hg) hg.classList.toggle('hidden',!gudOn()); $('#hGold').classList.toggle('hidden',!G.W.gold.length&&!G.W.docs.length); $('#hTags b').textContent=G.tagsGot.size+G.bonus; $('#hTags span').textContent=G.W.tags.length; $('#hGold').textContent=G.W.docs.length?`📄 ${popc(G.st.docs)}/${G.W.docs.length}`:G.W.gold.map((_,i)=>G.goldGot.has(i)?'⛑️':'◯').join(''); $('#hPlank b').textContent=G.plankN; }
function popc(n){ let c=0; while(n){ c+=n&1; n>>=1; } return c; }
function bumpHud(id){ const e=$(id); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
function viewSize(){ sc=Math.min(CH/(11.5*TS), CW/(12*TS)); return {vw:CW/sc, vh:CH/sc}; }
function camTarget(){ const {vw,vh}=viewSize(); const lw=G.W.w*TS, lh=G.W.h*TS; let x=G.p.x-vw*0.42+G.p.face*30; x=Math.max(0,Math.min(lw-vw,x)); if(vw>lw) x=(lw-vw)/2; let y; if(vh>lh+TS*2) y=lh-vh*0.72; else { y=G.p.y-vh*0.6; y=Math.max(0,Math.min(lh-vh,y)); } return {x,y}; }
function snapCam(){ const t=camTarget(); G.cam.x=t.x; G.cam.y=t.y; }
function parts(x,y,n,o){ for(let i=0;i<n;i++) G.parts.push({x,y,vx:(Math.random()-.5)*(o.sp||3),vy:(Math.random()-.5)*(o.sp||3)-(o.up||0),life:o.life||40,max:o.life||40,c:o.c||'#fff',r:o.r||3,g:o.g==null?.15:o.g,shape:o.shape}); }
function act(){
  const p=G.p, st=G.st, W=G.W;
  const ni=PHYS.nearNode(W,st,p);
  if(ni>=0){ st.nodes|=1<<ni; G.nodeAnim[ni]=G.f; SFX.node(); floater(TR().nodeTxt,W.nodes[ni].x,W.nodes[ni].y-60,'#ffc94a'); parts(W.nodes[ni].x,W.nodes[ni].y-20,24,{c:'#ffc94a',sp:6,up:2}); G.shake=8; hideBubble(); return true; }
  if(REPLAY) return false;
  if(save.trade==='mek'){ const vi=PHYS.nearVent(W,st,p); if(vi>=0){ st.steamOff.add(vi); SFX.steamoff(); G.bonus+=2; floater('Ventil stengt ✔ +2',W.vents[vi].x+16,W.vents[vi].y-20,'#3fd68b'); updHud(); return true; } }
  if(save.trade==='el'){ const li=W.lamps.findIndex((l,i)=>!G.lampsLit.has(i)&&Math.abs(l.x-p.x)<50&&Math.abs(l.y-p.y)<50); if(li>=0){ G.lampsLit.add(li); SFX.node(); G.bonus+=2; floater('Lys på ⚡ +2',W.lamps[li].x,W.lamps[li].y-90,'#ffe066'); updHud(); return true; }
    const si=PHYS.nearSpark(W,st,p); if(si>=0){ st.sparkOff.add(si); SFX.steamoff(); G.bonus+=3; floater('Spenning av ⚡ +3',W.sparks[si].x+16,W.sparks[si].y-16,'#ffe066'); updHud(); return true; } }
  if(save.trade==='iso'){ if(G.plankN<=0){ floater('Tom for planker – finn en kasse',p.x,p.y-60,'#ff9b9b'); return true; }
    let c,r; if(p.ground){ c=Math.floor((p.x+p.face*TS*0.9)/TS); r=Math.floor(p.y/TS); } else { c=Math.floor(p.x/TS); r=Math.ceil(p.y/TS); }
    const cs=p.ground?[c,c+p.face,c+2*p.face]:[c-1,c,c+1]; let n=0;
    for(const cc of cs){ const k=r*W.w+cc; if(r>=0&&r<W.h&&cc>=0&&cc<W.w&&!PHYS.solid(W,st,cc,r)&&!PHYS.oneway(W,st,cc,r)){ st.dyn.set(k,1); G.planks.push({k,c:cc,r,t:G.f}); n++; parts(cc*TS+16,r*TS+4,6,{c:'#d9a15a',sp:4}); } else if(p.ground) break; }
    if(n){ G.plankN--; SFX.plank(); updHud(); } else floater('Ingen plass for planke her',p.x,p.y-60,'#ffd0a0'); return true; }
  return false;
}
function hurt(cause){
  if(gudOn()) return;
  if(G.inv>0) return;
  if(G.shield>0){ G.shield--; G.inv=90; SFX.bump(); floater('☕ Termosen reddet deg!',G.p.x,G.p.y-60,'#ffc94a'); return; }
  G.dead=55; G.deaths++; G.hurtN[cause]=(G.hurtN[cause]||0)+1; SFX.hurt(); G.shake=10;
  const h=HURT[cause]; let who=h[0]==='formann'?TR().formann:h[0]; if(cause==='action'&&G.L.boss) who=G.L.boss.who;
  bubble(who, G.hurtN[cause]>=2?h[2]:h[1], G.hurtN[cause]>=2?4200:2400);
  parts(G.p.x,G.p.y-20,20,{c:'#ffffff',sp:5,up:2});
  if(REPLAY) window.__replay={result:'hurt',cause,f:G.f,x:G.p.x};
}
function respawn(){ const cp=G.cp>=0?G.W.cps[G.cp]:null; const grip=G.p.grip; G.p=PHYS.newPlayer(G.W,cp); G.p.grip=grip; G.p.gud=gudOn(); G.inv=60; G.shield=G.perk==='termos'?1:0; if(save.trade==='iso') G.plankN=Math.max(G.plankN,3); G.st.dyn.clear(); G.planks=[]; updHud(); snapCam(); }
function tick(){
  const W=G.W, p=G.p;
  let i;
  if(G.replay){ const m=G.replay[G.f]||0; i={l:!!(m&1),r:!!(m&2),j:!!(m&4),jp:!!(m&8),act:!!(m&16)}; }
  else i=readInput();
  inp.jp=0; inp.act=0;
  G.f++; G.t++;
  if(G.done){ G.done++; p.vx*=0.9; if(G.done%6===0) parts(W.flag.x+(Math.random()-.5)*200,W.flag.y-160,6,{c:['#ffc94a','#3fd68b','#5cc8ff','#ff8a3d'][G.done%4],sp:5,shape:'conf',life:70,g:.08}); if(G.done===100) finishLevel(); return; }
  if(G.dead){ G.dead--; if(G.dead===0) respawn(); return; }
  if(G.replay===null && REPLAY) { G.f--; return; }
  if(i.act) act();
  const wasAir=!p.ground;
  const ev=PHYS.step(p,i,W,G.f,G.st);
  if(G.inv>0) G.inv--;
  if(gudOn()&&G.p&&G.f%3===0) parts(G.p.x,G.p.y-18,2,{c:gudPal(G.t||G.f),sp:3,life:20,r:2,up:1});
  for(const e of ev){
    if(e==='jump'){ SFX.jump(); G.squash=1.18; parts(p.x,p.y,6,{c:'#dfe9f3',sp:2,life:20}); }
    else if(e==='land'){ SFX.land(); G.squash=0.8; parts(p.x,p.y,8,{c:'#eef6ff',sp:3,life:22,g:.05}); }
    else if(e==='spring'){ SFX.spring(); G.squash=1.3; }
    else if(e==='plankfall'){ SFX.plank(); G.shake=6; floater('Planken raste!',p.x,p.y-50,'#ffc94a'); }
    else if(e==='gudbounce'){ SFX.spring(); parts(p.x,p.y,14,{c:'#ffe14a',sp:5,up:4}); floater('🌟',p.x,p.y-50,'#ffc94a'); }
    else if(e==='goal'){ if(!G.done){ G.done=1; SFX.goal(); music(false); hideBubble(); if(REPLAY) window.__replay={result:'goal',f:G.f}; } }
    else if(e.hurt) { hurt(e.hurt); if(G.dead) return; }
    else if(e.doc!=null){ SFX.gold(); if(gudOn()){ for(let j=0;j<W.docs.length;j++){ if(!(G.st.docs&(1<<j)) && G.st.docs===(1<<j)-1){ G.st.docs|=1<<j; parts(W.docs[j].x,W.docs[j].y,18,{c:'#ffe14a',sp:6,shape:'conf',life:40}); floater('✍️ +1',W.docs[j].x,W.docs[j].y-24,'#ffc94a'); break; } } } const n=popc(G.st.docs); const B=G.L.boss; const ln=BOSSLINE[B?B.who:'cm']||[]; bubble(B?B.who:'cm',ln[Math.min(ln.length-1,n-1)]||'Signert!',2400); floater('✍️ Signert!',W.docs[e.doc].x,W.docs[e.doc].y-30,'#ffc94a'); parts(W.docs[e.doc].x,W.docs[e.doc].y,22,{c:'#fff4c2',sp:6,shape:'conf',life:50}); G.bossHit=30; updHud(); bumpHud('#hGold'); if(PHYS.docsDone(W,G.st)){ G.shake=12; SFX.node(); floater('Døra er åpen! 🚪',W.boss?W.boss.x-160:p.x,(W.boss?W.boss.y:p.y)-120,'#3fd68b'); } }
    else if(e.warp){ G.warpN++; SFX[e.warp==='skip'?'spring':'bump'](); const L2=PLANLINE[e.warp]; const ln=L2[G.warpN%L2.length]; bubble(ln[0],ln[1],2600); snapCam(); floater(e.warp==='skip'?'⏩ Snarvei!':'⏪ Planendring!',p.x,p.y-60,e.warp==='skip'?'#3fd68b':'#ff9b9b'); parts(p.x,p.y-20,20,{c:e.warp==='skip'?'#3fd68b':'#ff9b9b',sp:5}); }
    else if(e.cp!=null && e.cp!==G.cp && (G.cp<0||e.cp>G.cp)){ G.cp=e.cp; SFX.cp(); floater(CPLINE[(e.cp+G.li)%CPLINE.length],W.cps[e.cp].x,W.cps[e.cp].y-90,'#3fd68b'); if(save.trade==='iso'){ G.plankN=3; updHud(); } }
    else if(e.smash||e.bump){ const xy=e.smash||e.bump; const k=xy[1]*W.w+xy[0]; if(!G.crates.has(k)){ G.crates.add(k); SFX.bump(); if(e.smash) SFX.star(); G.bonus+=3; const cx=xy[0]*TS+16, cy=xy[1]*TS; floater(e.smash?'💥 +3 🏷️':'+3 🏷️',cx,cy-20,'#ffc94a'); parts(cx,cy,e.smash?22:12,{c:e.smash?'#ffe14a':'#3fd68b',sp:e.smash?8:5,up:3,shape:e.smash?'conf':undefined,life:e.smash?50:40}); if(e.smash) G.shake=6; if(save.trade==='iso'){ G.plankN+=3; floater('+3 🪵',cx,cy-46,'#d9a15a'); } updHud(); bumpHud('#hTags'); } }
  }
  // planks expiry
  G.planks=G.planks.filter(pl=>{ if(G.f-pl.t>600){ G.st.dyn.delete(pl.k); return false; } return true; });
  // collect
  W.tags.forEach((t,k)=>{ if(!G.tagsGot.has(k)&&Math.abs(t.x-p.x)<20&&t.y>p.y-46&&t.y<p.y+8){ G.tagsGot.add(k); SFX.tag(); parts(t.x,t.y,6,{c:'#3fd68b',sp:3,life:24}); updHud(); bumpHud('#hTags'); } });
  W.gold.forEach((t,k)=>{ if(!G.goldGot.has(k)&&Math.abs(t.x-p.x)<24&&t.y>p.y-50&&t.y<p.y+12){ G.goldGot.add(k); SFX.gold(); floater('Gullhjelm! ⛑️',t.x,t.y-30,'#ffc94a'); parts(t.x,t.y,26,{c:'#ffc94a',sp:6,shape:'conf',life:50}); updHud(); bumpHud('#hGold'); } });
  W.tacos.forEach((t,k)=>{ if(!G.tacoGot.has(k)&&Math.abs(t.x-p.x)<24&&t.y>p.y-50&&t.y<p.y+12){ G.tacoGot.add(k); SFX.gold(); G.bonus+=10; G.shield++; bubble(TACO[0],TACO[1],2600); floater('🌮 +10',t.x,t.y-30,'#ffc94a'); parts(t.x,t.y,20,{c:'#ffb020',sp:6,shape:'conf',life:50}); updHud(); } });
  if(G.bossHit>0) G.bossHit--;
  if(G.mode==='run'&&!REPLAY){ const left=Math.max(0,G.L.time-Math.floor(G.f/60)); $('#hName').textContent='⏱ '+left+' s'; if(left<=0&&!G.done){ runFail(); return; } }
  // signs
  let near=null; W.signs.forEach(s=>{ if(Math.abs(s.x-p.x)<70&&Math.abs(s.y-p.y)<80) near=s; });
  if(near && !REPLAY){ const k='s'+near.i; if(bubbleKey!==k){ const sg=G.L.signs[near.i]; if(sg){ bubbleKey=k; G.readSigns.add(near.i); bubble(sg[0]==='formann'?TR().formann:sg[0],sg[1]); } } }
  else if(bubbleKey&&bubbleKey[0]==='s') hideBubble();
  // node hint & action glow
  const nn=PHYS.nearNode(W,G.st,p); let glow=nn>=0;
  if(save.trade==='mek'&&PHYS.nearVent(W,G.st,p)>=0) glow=true;
  if(save.trade==='el'&&(W.lamps.some((l,i)=>!G.lampsLit.has(i)&&Math.abs(l.x-p.x)<50&&Math.abs(l.y-p.y)<50)||PHYS.nearSpark(W,G.st,G.p)>=0)) glow=true;
  $('#tAct').classList.toggle('glow',glow);
  if(nn>=0&&!G.seenNodeHint&&!REPLAY){ G.seenNodeHint=true; bubbleKey='node'; bubble(TR().formann,`Trykk ${TR().icon} HANDLING ${isTouch()?'':'(X)'} ved utstyret!`,3500); }
  // wind ui
  if(W.wind){ const ph=PHYS.windPhase(W,G.f); const show=ph<W.wind.on||ph>W.wind.P-70; if(show) $('#wind').textContent=W.wind.lift?'🌬️ Løft! Hold deg lavt.':'🌬️ Vindkast!'; $('#wind').classList.toggle('hidden',!show); }
  if(G.p&&G.p.groundSnow){ $('#wind').textContent='🌨 Dyp snø! Hopp deg fram.'; $('#wind').classList.remove('hidden'); }
  if(W.whiteout&&!(G.p&&G.p.groundSnow)){ $('#wind').textContent='🌫 Hvitvær! Følg lysene.'; $('#wind').classList.remove('hidden'); }
  if(W.aurora){ const on=PHYS.auroraOn(W,G.f); const ph=G.f%W.aurora.P; const soon=!on&&(W.aurora.P-ph)<60; if(on||soon){ $('#wind').textContent=on?'🌌 Nordlys!':'🌌 Nordlys kommer…'; $('#wind').classList.remove('hidden'); } else if(!W.wind&&!(G.p&&G.p.groundSnow)&&!W.whiteout) $('#wind').classList.add('hidden'); }
  // anim
  G.squash+=(1-G.squash)*0.2; if(G.blink>0) G.blink--; else if(Math.random()<0.006) G.blink=8;
  G.t2=(G.t2||0)+Math.abs(p.vx);
  // steam particles
  W.vents.forEach((v,vi)=>{ if(G.st.steamOff.has(vi)) return; const ph=PHYS.steamPhase(v,G.f); if(ph<110){ if(G.f%2===0) G.parts.push({x:v.x+16+(Math.random()-.5)*10,y:v.y,vx:(Math.random()-.5)*.8,vy:-3-Math.random()*1.5,life:30,max:30,c:'rgba(235,245,255,.8)',r:7+Math.random()*5,g:-0.02,shape:'puff'}); } else if(ph>200&&G.f%6===0) G.parts.push({x:v.x+16,y:v.y,vx:(Math.random()-.5),vy:-1.5,life:20,max:20,c:'rgba(235,245,255,.6)',r:4,g:0,shape:'puff'}); });
  G.parts=G.parts.filter(q=>{ q.x+=q.vx; q.y+=q.vy; q.vy+=q.g; q.life--; return q.life>0; });
  if(G.shake>0) G.shake--;
}
/* ---------- rendering ---------- */
const dk=document.createElement('canvas'), dkx=dk.getContext('2d');
function coverDraw(im,prog,extra){ if(!im.complete||!im.naturalWidth) return false; const W=cv.width,H=cv.height; const s=Math.max(W*extra/im.naturalWidth,H/im.naturalHeight); const dw=im.naturalWidth*s, dh=im.naturalHeight*s; ctx.drawImage(im,-(dw-W)*prog,-(dh-H)*0.5,dw,dh); return true; }
function drawMid(){
  if(G.L.boss||G.style==='hall') return;
  const k=DPR*sc, base=(G.W.h*TS-G.cam.y)*k, style=G.style; const col=style==='hall'?'rgba(10,16,24,.78)':'rgba(8,20,36,.72)';
  ctx.fillStyle=col; ctx.strokeStyle=col;
  for(const m of G.mid){ const x=(m.x-G.cam.x*0.5)*k; if(x<-m.w*k*2||x>cv.width+20) continue; const w=m.w*k, h=m.h*k*0.9;
    if(style==='hall'){ if(m.k%2) continue; ctx.globalAlpha=.55; ctx.fillRect(x,base-h*2.2,w*0.18,h*2.2); ctx.fillRect(x-w*0.3,base-h*1.6,w*0.9,6*k); ctx.globalAlpha=1; continue; }
    if(m.k===0){ ctx.fillRect(x,base-h,w,h); ctx.fillRect(x-6*k,base-h-6*k,w+12*k,6*k); for(let y=base-h+18*k;y<base;y+=26*k) ctx.fillRect(x-10*k,y,w+20*k,4*k); }
    else if(m.k===1){ ctx.beginPath(); ctx.moveTo(x,base); ctx.lineTo(x,base-h*0.7); ctx.quadraticCurveTo(x+w/2,base-h*0.95,x+w,base-h*0.7); ctx.lineTo(x+w,base); ctx.fill(); }
    else if(m.k===2){ ctx.fillRect(x+w*0.4,base-h*1.6,w*0.18,h*1.6); const fl=1+0.25*Math.sin(G.t*0.3+m.x); const fg=ctx.createRadialGradient(x+w*0.49,base-h*1.6-8*k,0,x+w*0.49,base-h*1.6-8*k,16*k*fl); fg.addColorStop(0,'rgba(255,220,120,.95)'); fg.addColorStop(.5,'rgba(255,120,30,.6)'); fg.addColorStop(1,'rgba(255,80,0,0)'); ctx.fillStyle=fg; ctx.beginPath(); ctx.arc(x+w*0.49,base-h*1.6-8*k,16*k*fl,0,7); ctx.fill(); ctx.fillStyle=col; }
    else { ctx.lineWidth=3*k; ctx.beginPath(); ctx.moveTo(x,base); ctx.lineTo(x+w*0.2,base-h*1.4); ctx.lineTo(x+w*1.4,base-h*1.3); ctx.moveTo(x+w*0.4,base); ctx.lineTo(x+w*0.2,base-h*1.4); ctx.stroke(); }
  }
}
function tileSpr(T,W,c,r,ch){
  const above=PHYS.tileAt(W,c,r-1);
  if(ch==='#') return (G.style==='hall'&&r<2)?T.ceil:('#IXSTn'.includes(above)?T.fill:T.top);
  if(ch==='n') return T.snow; if(ch==='I') return T.ice; if(ch==='X') return G.crates.has(r*W.w+c)?T.crateUsed:T.crate; if(ch==='S') return T.vent; if(ch==='T') return T.spring; if(ch==='=') return T.plank; if(ch==='L') return T.loose||T.plank; if(ch==='-') return T.tray; return null;
}
function drawTag(x,y,t){ ctx.save(); ctx.translate(x,y+Math.sin(t*0.08+x)*2.5); ctx.rotate(Math.sin(t*0.05+x)*0.18); ctx.fillStyle='rgba(63,214,139,.25)'; ctx.beginPath(); ctx.arc(0,0,13,0,7); ctx.fill(); shape(ctx,()=>{ ctx.moveTo(-6,-9); ctx.lineTo(6,-9); ctx.lineTo(7,9); ctx.lineTo(-7,9); ctx.closePath(); },'#2fbf6a',1.4); ctx.fillStyle='#0d1722'; ctx.beginPath(); ctx.arc(0,-5,1.8,0,7); ctx.fill(); ctx.fillStyle='#e9fff2'; ctx.fillRect(-4,0,8,1.6); ctx.fillRect(-4,3.5,6,1.6); ctx.restore(); }
function drawHelmet(x,y,t,col='#ffc94a'){ ctx.save(); ctx.translate(x,y+Math.sin(t*0.07)*3); const s=Math.cos(t*0.06); ctx.fillStyle='rgba(255,201,74,.3)'; ctx.beginPath(); ctx.arc(0,0,18,0,7); ctx.fill(); ctx.scale(Math.max(0.25,Math.abs(s)),1); shape(ctx,()=>{ ctx.moveTo(-11,4); ctx.quadraticCurveTo(-10,-10,0,-11); ctx.quadraticCurveTo(10,-10,11,4); ctx.closePath(); },col); shape(ctx,()=>rr(ctx,-13,3,26,4,2),col,1.3); ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fillRect(-5,-7,4,7); ctx.restore(); }
function drawCP(c,i){ const on=G.cp>=i; ctx.save(); ctx.translate(c.x,c.y); ctx.fillStyle='#5a6672'; ctx.fillRect(-2,-64,4,64); shape(ctx,()=>rr(ctx,-18,-66,36,30,4),'#f5f1e6'); ctx.fillStyle='#0d1722'; ctx.font='900 11px Nunito'; ctx.textAlign='center'; ctx.fillText('AT',0,-48); ctx.fillStyle='#9aa'; ctx.fillRect(-12,-44,24,2); ctx.fillRect(-12,-40,18,2); ctx.fillStyle=on?'#3fd68b':'#ff5a4a'; ctx.beginPath(); ctx.arc(0,-72,5,0,7); ctx.fill(); if(on){ ctx.fillStyle='rgba(63,214,139,.3)'; ctx.beginPath(); ctx.arc(0,-72,10+Math.sin(G.t*0.1)*2,0,7); ctx.fill(); } ctx.restore(); }
function drawFlag(f){ ctx.save(); ctx.translate(f.x,f.y); ctx.fillStyle='#c9d1d9'; ctx.fillRect(-2,-128,4,128); ctx.fillStyle='#ffc94a'; ctx.beginPath(); ctx.arc(0,-130,5,0,7); ctx.fill(); ctx.beginPath(); ctx.moveTo(2,-124); for(let i=0;i<=10;i++){ const x=2+i*5; ctx.lineTo(x,-124+Math.sin(G.t*0.12-i*0.6)*3*(i/10)); } for(let i=10;i>=0;i--){ const x=2+i*5; ctx.lineTo(x,-92+Math.sin(G.t*0.12-i*0.6)*3*(i/10)); } ctx.closePath(); ctx.fillStyle='#2fbf6a'; ctx.fill(); ctx.strokeStyle=OUT; ctx.lineWidth=1.5; ctx.stroke(); ctx.fillStyle='#fff'; ctx.font='900 12px Nunito'; ctx.textAlign='center'; ctx.fillText('MC ✓',27,-104); shape(ctx,()=>rr(ctx,-14,-6,28,6,2),'#5a6672'); ctx.restore(); }
function drawNode(n,i){ const on=!!(G.st.nodes&(1<<i)); const tr=save.trade||'el'; const a=G.nodeAnim[i]; ctx.save(); ctx.translate(n.x,n.y);
  if(tr==='el'){ shape(ctx,()=>rr(ctx,-14,-36,28,36,3),'#c9d1d9'); ctx.fillStyle='#ffc94a'; ctx.beginPath(); ctx.moveTo(-8,-30); ctx.lineTo(8,-30); ctx.lineTo(0,-18); ctx.closePath(); ctx.fill(); ctx.fillStyle='#0d1722'; ctx.font='900 10px Nunito'; ctx.textAlign='center'; ctx.fillText('⚡',0,-21); ctx.fillStyle=on?'#3fd68b':'#ff5a4a'; ctx.beginPath(); ctx.arc(-7,-8,3,0,7); ctx.fill(); if(on&&G.t%20<10){ ctx.strokeStyle='#ffe066'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(10,-30); ctx.lineTo(16,-36); ctx.lineTo(13,-38); ctx.lineTo(20,-46); ctx.stroke(); } }
  else if(tr==='mek'){ shape(ctx,()=>rr(ctx,-20,-14,40,12,4),'#8a96a3'); shape(ctx,()=>rr(ctx,-4,-30,8,18,2),'#6b7783'); ctx.save(); ctx.translate(0,-32); ctx.rotate(on?(a!=null?Math.min(1,(G.f-a)/40)*Math.PI*3:0):Math.sin(G.t*0.05)*0.08); ctx.strokeStyle='#d23b2b'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(0,0,11,0,7); ctx.stroke(); ctx.lineWidth=2.5; for(let k=0;k<3;k++){ ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(k*2.1)*11,Math.sin(k*2.1)*11); ctx.stroke(); } ctx.restore(); ctx.fillStyle=on?'#3fd68b':'#ffc94a'; ctx.fillRect(10,-24,8,10); }
  else { for(let k=0;k<4;k++) shape(ctx,()=>rr(ctx,-18,-6-k*7,36,6,2),k%2?'#d9a15a':'#c9d1d9',1.2); ctx.fillStyle=on?'#3fd68b':'#ffc94a'; ctx.fillRect(12,-36,9,12); ctx.strokeStyle=OUT; ctx.lineWidth=1; ctx.strokeRect(12,-36,9,12); }
  if(!on){ const near=PHYS.nearNode(G.W,G.st,G.p)===i; const by=-62+Math.sin(G.t*0.12)*4; ctx.globalAlpha=near?1:0.75; shape(ctx,()=>ctx.arc(0,by,near?16:13,0,7),near?'#ffc94a':'rgba(255,255,255,.85)',2); ctx.font=`${near?17:14}px sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(TRADES[tr].icon,0,by+1); ctx.textBaseline='alphabetic'; ctx.globalAlpha=1; }
  ctx.restore(); }
function drawSign(s){ const sg=G.L.signs[s.i]; if(!sg) return; const who=PEOPLE[sg[0]==='formann'?TR().formann:sg[0]]; ctx.save(); ctx.translate(s.x,s.y); ctx.fillStyle='#6b4a2b'; ctx.fillRect(-2,-40,4,40); const im=img(who.img); shape(ctx,()=>ctx.arc(0,-52,15,0,7),'#fff',2); if(im.complete&&im.naturalWidth){ ctx.save(); ctx.beginPath(); ctx.arc(0,-52,13,0,7); ctx.clip(); ctx.drawImage(im,-13,-65,26,26); ctx.restore(); } if(!G.readSigns.has(s.i)){ shape(ctx,()=>ctx.arc(12,-66,7,0,7),'#ffc94a',1.5); ctx.fillStyle=OUT; ctx.font='900 10px Nunito'; ctx.textAlign='center'; ctx.fillText('!',12,-62); } ctx.restore(); }
function drawLamp(l,i){ const lit=!G.W.dark||G.lampsLit.has(i); ctx.save(); ctx.translate(l.x,l.y); ctx.fillStyle='#4a5662'; ctx.fillRect(-2,-90,4,90); ctx.fillRect(-2,-90,14,4); ctx.fillStyle=lit?'#fff4c2':'#8a8f80'; ctx.beginPath(); ctx.arc(11,-84,5,0,7); ctx.fill(); if(lit){ const g=ctx.createRadialGradient(11,-84,0,11,-84,60); g.addColorStop(0,'rgba(255,230,150,.45)'); g.addColorStop(1,'rgba(255,230,150,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(11,-84,60,0,7); ctx.fill(); } ctx.restore(); }
function drawGas(g){ const t=G.t; ctx.save(); for(let k=0;k<3;k++){ const x=g.x+16+Math.sin(t*0.04+k*2+g.x)*8, y=g.y+16+Math.cos(t*0.05+k)*6; const r=14+Math.sin(t*0.07+k)*3; const gr=ctx.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,'rgba(210,255,80,.55)'); gr.addColorStop(1,'rgba(210,255,80,0)'); ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill(); } ctx.restore(); }
function drawGasSigns(W){ const seen=new Set(); W.gas.forEach(g=>{ if(seen.has(g.r+':'+(g.c-1))){ seen.add(g.r+':'+g.c); return; } seen.add(g.r+':'+g.c); ctx.save(); ctx.translate(g.x+16,g.y-6); shape(ctx,()=>{ ctx.moveTo(0,-12); ctx.lineTo(11,7); ctx.lineTo(-11,7); ctx.closePath(); },'#ffd400',1.5); ctx.fillStyle=OUT; ctx.font='900 11px Nunito'; ctx.textAlign='center'; ctx.fillText('!',0,5); ctx.restore(); }); }
function drawSteam(v,vi){ if(G.st.steamOff.has(vi)){ ctx.fillStyle='#3fd68b'; ctx.beginPath(); ctx.arc(v.x+16,v.y-6,4,0,7); ctx.fill(); return; } const ph=PHYS.steamPhase(v,G.f); if(ph<110){ const g=ctx.createLinearGradient(0,v.y,0,v.y-3*TS); g.addColorStop(0,'rgba(240,248,255,.85)'); g.addColorStop(1,'rgba(240,248,255,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(v.x+8,v.y); ctx.lineTo(v.x-2,v.y-3*TS); ctx.lineTo(v.x+TS+2,v.y-3*TS); ctx.lineTo(v.x+TS-8,v.y); ctx.fill(); } else if(ph>190){ ctx.fillStyle=`rgba(255,90,74,${0.4+0.4*Math.sin(G.t*0.5)})`; ctx.beginPath(); ctx.arc(v.x+16,v.y-6,4,0,7); ctx.fill(); } }
function drawDrop(d){ const ph=(G.f+d.off)%180; const y=PHYS.dropY(d,G.f); ctx.save(); if(ph<40||y!==null){ const k=y===null?ph/40:Math.min(1,(y-d.y0)/(d.floor-d.y0)); ctx.fillStyle=`rgba(255,50,40,${0.25+0.45*k})`; ctx.beginPath(); ctx.ellipse(d.x,d.floor-2,8+10*k,3+2*k,0,0,7); ctx.fill(); }
  ctx.fillStyle='#5a6672'; ctx.fillRect(d.x-14,d.y0-TS,28,8); if(y!==null){ ctx.translate(d.x,y-7); ctx.rotate(G.t*0.3); shape(ctx,()=>{ for(let k=0;k<6;k++){ const a=k*Math.PI/3; ctx.lineTo(Math.cos(a)*8,Math.sin(a)*8);} ctx.closePath(); },'#b8c4cf',1.4); ctx.fillStyle=OUT; ctx.beginPath(); ctx.arc(0,0,3,0,7); ctx.fill(); } else if(ph<40){ ctx.translate(d.x+Math.sin(G.t*0.9)*1.5,d.y0-TS+14); shape(ctx,()=>{ for(let k=0;k<6;k++){ const a=k*Math.PI/3; ctx.lineTo(Math.cos(a)*8,Math.sin(a)*8);} ctx.closePath(); },'#b8c4cf',1.4); } ctx.restore(); }
function drawGull(g){ const q=PHYS.gullPos(g,G.f); ctx.save(); ctx.translate(q.x,q.y); ctx.scale(q.d>=0?1:-1,1); const fl=Math.sin(G.t*0.4)*8; shape(ctx,()=>ctx.ellipse(0,0,12,6,0,0,7),'#f4f6f8',1.4); shape(ctx,()=>{ ctx.moveTo(-4,-2); ctx.quadraticCurveTo(-8,-10-fl,-16,-6-fl); ctx.lineTo(4,-2); },'#cfd8e0',1.3); ctx.fillStyle='#ffb020'; ctx.beginPath(); ctx.moveTo(11,-2); ctx.lineTo(17,0); ctx.lineTo(11,2); ctx.fill(); ctx.fillStyle=OUT; ctx.beginPath(); ctx.arc(7,-2,1.3,0,7); ctx.fill(); ctx.restore(); }
function drawDrum(d){ const x=PHYS.drumX(d,G.f); ctx.save(); ctx.translate(x,d.y-14); ctx.rotate(x/14); shape(ctx,()=>ctx.arc(0,0,14,0,7),'#a86a32',1.8); ctx.strokeStyle='#e8762c'; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(0,0,9,0,7); ctx.stroke(); ctx.strokeStyle=OUT; ctx.lineWidth=2; for(let k=0;k<4;k++){ ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(k*1.57)*13,Math.sin(k*1.57)*13); ctx.stroke(); } ctx.restore(); }
function drawMover(m){ const q=PHYS.mpos(m,G.f); if(m.dy){ ctx.fillStyle='rgba(150,165,180,.45)'; ctx.fillRect(m.x0+4,m.y0+m.dy-20,4,-m.dy+40); ctx.fillRect(m.x0+m.w-8,m.y0+m.dy-20,4,-m.dy+40); } else { ctx.strokeStyle='rgba(150,165,180,.5)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(m.x0+m.w/2,m.y0-60); ctx.lineTo(m.x0+m.dx+m.w/2,m.y0-60); ctx.stroke(); ctx.strokeStyle='rgba(150,165,180,.7)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(q.x+m.w/2,m.y0-60); ctx.lineTo(q.x+m.w/2,q.y); ctx.stroke(); }
  ctx.save(); ctx.translate(q.x,q.y); shape(ctx,()=>rr(ctx,0,0,m.w,12,3),'#ffc94a',1.6); ctx.fillStyle='rgba(13,23,34,.6)'; for(let x=6;x<m.w-4;x+=10) ctx.fillRect(x,3,5,6); ctx.restore(); }
function drawSea(W){ const y0=(W.h-1.4)*TS; const x0=G.cam.x-20, x1=G.cam.x+CW/sc+40; const g=ctx.createLinearGradient(0,y0,0,y0+200); g.addColorStop(0,'#174a6e'); g.addColorStop(1,'#04121f'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(x0,y0+400); for(let x=x0;x<=x1;x+=16) ctx.lineTo(x,y0+Math.sin(x*0.03+G.t*0.05)*4); ctx.lineTo(x1,y0+400); ctx.fill(); ctx.strokeStyle='rgba(180,225,255,.4)'; ctx.lineWidth=2; ctx.beginPath(); for(let x=x0;x<=x1;x+=16) ctx.lineTo(x,y0+Math.sin(x*0.03+G.t*0.05)*4); ctx.stroke(); }
function drawPlayer(){ const p=G.p; const trade=save.trade||'el'; const helm=HELMETS[save.helmet||0].c;
  if(!gudOn()&&G.inv>0&&(G.t>>2)%2) return;
  ctx.save(); if(G.dead){ const k=1-G.dead/55; ctx.globalAlpha=1-k; ctx.translate(p.x,p.y-20-k*30); ctx.rotate(k*3*p.face); ctx.translate(-p.x,-p.y+20); }
  ctx.fillStyle='rgba(0,0,0,.28)'; if(p.ground){ ctx.beginPath(); ctx.ellipse(p.x,p.y,13,3.5,0,0,7); ctx.fill(); }
  const gud=gudOn();
  drawWorker(ctx,p.x,p.y,trade,{run:Math.min(1,Math.abs(p.vx)/PH.run),t:G.t2||0,air:!p.ground,vy:p.vy,face:p.face,squash:p.crouch?0.62:G.squash,blink:G.blink>0,gud},gud?gudPal(G.t2||0):helm);
  if(gud){ ctx.strokeStyle=`hsla(${(G.t*8)%360},95%,70%,${.45+.25*Math.sin(G.t*0.25)})`; ctx.lineWidth=2.4; ctx.beginPath(); ctx.ellipse(p.x,p.y-24,22,30,0,0,7); ctx.stroke(); }
  else if(G.shield>0){ ctx.strokeStyle=`rgba(255,201,74,${.35+.2*Math.sin(G.t*0.1)})`; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(p.x,p.y-24,20,28,0,0,7); ctx.stroke(); }
  ctx.restore(); }
function drawParts(){ for(const q of G.parts){ const a=q.life/q.max; ctx.globalAlpha=Math.max(0,a); ctx.fillStyle=q.c; if(q.shape==='conf'){ ctx.save(); ctx.translate(q.x,q.y); ctx.rotate(q.life*0.3); ctx.fillRect(-3,-1.5,6,3); ctx.restore(); } else if(q.shape==='puff'){ ctx.beginPath(); ctx.arc(q.x,q.y,q.r*(1.6-a*0.6),0,7); ctx.fill(); } else { ctx.beginPath(); ctx.arc(q.x,q.y,q.r*a,0,7); ctx.fill(); } } ctx.globalAlpha=1; }
function light(x,y,r,a=1){ const s=w2s(x,y); const k=DPR; const g=dkx.createRadialGradient(s.x*k,s.y*k,0,s.x*k,s.y*k,r*sc*k); g.addColorStop(0,`rgba(0,0,0,${a})`); g.addColorStop(.6,`rgba(0,0,0,${a*0.7})`); g.addColorStop(1,'rgba(0,0,0,0)'); dkx.fillStyle=g; dkx.beginPath(); dkx.arc(s.x*k,s.y*k,r*sc*k,0,7); dkx.fill(); }
function drawDark(W){ if(dk.width!==cv.width||dk.height!==cv.height){ dk.width=cv.width; dk.height=cv.height; } dkx.globalCompositeOperation='source-over'; dkx.clearRect(0,0,dk.width,dk.height); const au=PHYS.auroraOn(W,G.f); dkx.fillStyle=au?'rgba(8,36,28,.38)':'rgba(3,8,22,.84)'; dkx.fillRect(0,0,dk.width,dk.height); if(au){ const ag=dkx.createLinearGradient(0,0,0,dk.height*0.45); ag.addColorStop(0,'rgba(40,200,120,.16)'); ag.addColorStop(1,'rgba(40,200,120,0)'); dkx.fillStyle=ag; dkx.fillRect(0,0,dk.width,dk.height*0.45); } dkx.globalCompositeOperation='destination-out';
  const p=G.p; const R=(G.perk==='lys'?230:165)+(save.trade==='el'?25:0); light(p.x+p.face*40,p.y-30,R); light(p.x,p.y-20,90);
  W.lamps.forEach((l,i)=>light(l.x+11,l.y-70,G.lampsLit.has(i)?170:70,G.lampsLit.has(i)?1:.6)); W.cps.forEach(c=>light(c.x,c.y-50,70,.8)); W.nodes.forEach(n=>light(n.x,n.y-30,80,.8)); if(W.flag) light(W.flag.x,W.flag.y-80,130); W.tags.forEach((t,k)=>{ if(!G.tagsGot.has(k)) light(t.x,t.y,26,.6); }); W.gold.forEach((t,k)=>{ if(!G.goldGot.has(k)) light(t.x,t.y,40,.8); }); W.signs.forEach(s=>light(s.x,s.y-50,40,.6)); W.vents.forEach(v=>light(v.x+16,v.y-30,50,.5)); W.sparks.forEach(s=>{ if(PHYS.sparkOn(s,G.f,G.st)||PHYS.sparkWarn(s,G.f,G.st)) light(s.x+16,s.y+16,50,.7); }); W.hooks.forEach(h=>{ const q=PHYS.hookPos(h,G.f); light(q.x,q.y,40,.5); });
  ctx.drawImage(dk,0,0); }


function drawWhiteout(W){ if(dk.width!==cv.width||dk.height!==cv.height){ dk.width=cv.width; dk.height=cv.height; } dkx.globalCompositeOperation='source-over'; dkx.clearRect(0,0,dk.width,dk.height); dkx.fillStyle='rgba(210,224,236,.78)'; dkx.fillRect(0,0,dk.width,dk.height); const ag=dkx.createLinearGradient(0,0,0,dk.height); ag.addColorStop(0,'rgba(255,255,255,.35)'); ag.addColorStop(1,'rgba(180,198,214,.15)'); dkx.fillStyle=ag; dkx.fillRect(0,0,dk.width,dk.height); dkx.globalCompositeOperation='destination-out';
  const p=G.p; const R=(G.perk==='lys'?200:130)+(save.trade==='el'?20:0); light(p.x+p.face*30,p.y-30,R,.9); light(p.x,p.y-20,80,.8);
  W.lamps.forEach((l,i)=>light(l.x+11,l.y-70,G.lampsLit.has(i)?160:80,G.lampsLit.has(i)?1:.5)); W.cps.forEach(c=>light(c.x,c.y-50,70,.7)); if(W.flag) light(W.flag.x,W.flag.y-80,120);
  ctx.drawImage(dk,0,0); }
function drawSpark(s){ const on=PHYS.sparkOn(s,G.f,G.st), warn=PHYS.sparkWarn(s,G.f,G.st); const x=s.x,y=s.y;
  ctx.fillStyle='rgba(20,24,30,.85)'; ctx.fillRect(x,y+8,TS,TS-8);
  ctx.fillStyle='#1a1a1a'; for(let i=0;i<3;i++) ctx.fillRect(x+4+i*9,y+14,5,TS-18);
  if(on||warn){ ctx.save(); ctx.strokeStyle=on?'#ffe066':'#ff9b3d'; ctx.globalAlpha=on?0.95:0.7+0.25*Math.sin(G.t*0.6); ctx.lineWidth=on?2.4:1.6; ctx.beginPath();
    const j=s.off+G.f; ctx.moveTo(x+4,y+10); ctx.lineTo(x+10+(j%7),y+18); ctx.lineTo(x+16,y+12); ctx.lineTo(x+22+(j%5),y+22); ctx.lineTo(x+TS-4,y+14); ctx.stroke();
    if(on){ ctx.fillStyle='rgba(255,230,80,.35)'; ctx.fillRect(x,y,TS,TS); } ctx.restore(); }
  else { ctx.fillStyle='rgba(80,200,120,.15)'; ctx.fillRect(x,y+8,TS,4); }
}
function drawHook(h){ const q=PHYS.hookPos(h,G.f);
  ctx.strokeStyle='#c9d4de'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(h.x,h.y0-4); ctx.lineTo(q.x,q.y-10); ctx.stroke();
  // shadow on ground-ish
  ctx.fillStyle='rgba(200,40,40,.28)'; ctx.beginPath(); ctx.ellipse(q.x,q.y+18,16,5,0,0,7); ctx.fill();
  ctx.save(); ctx.translate(q.x,q.y); ctx.rotate(q.a*0.25);
  shape(ctx,()=>rr(ctx,-12,-12,24,22,3),'#5a6570',1.6); ctx.fillStyle='#ffc94a'; ctx.fillRect(-12,-2,24,3); ctx.fillStyle='#c9d4de'; ctx.fillRect(-3,-16,6,8);
  ctx.restore();
}
function drawZone(c,r){ const x=c*TS, y=r*TS; ctx.fillStyle='rgba(255,60,50,.13)'; ctx.fillRect(x,y-TS,TS,TS*2); ctx.save(); ctx.beginPath(); ctx.rect(x,y+TS-9,TS,7); ctx.clip(); for(let k=-2;k<6;k++){ ctx.fillStyle=k%2?'#fff':'#e8322a'; ctx.beginPath(); ctx.moveTo(x+k*8,y+TS-2); ctx.lineTo(x+k*8+8,y+TS-2); ctx.lineTo(x+k*8+16,y+TS-9); ctx.lineTo(x+k*8+8,y+TS-9); ctx.fill(); } ctx.restore();
  const L=PHYS.tileAt(G.W,c-1,r)!=='z', R=PHYS.tileAt(G.W,c+1,r)!=='z';
  if(L||R){ const px=L?x+3:x+TS-3; ctx.fillStyle='#ffc94a'; ctx.fillRect(px-2,y+4,4,TS-4); ctx.fillStyle='#e8322a'; ctx.fillRect(px-2,y+4,4,5); if(L){ shape(ctx,()=>rr(ctx,x-6,y-22,40,16,3),'#e8322a',1.2); ctx.fillStyle='#fff'; ctx.font='900 8px Nunito'; ctx.textAlign='center'; ctx.fillText('SPERRET',x+14,y-11); } } }
function drawBossWall(c,r){ const open=PHYS.docsDone(G.W,G.st); const x=c*TS,y=r*TS; if(open){ ctx.globalAlpha=.18; } ctx.fillStyle='rgba(150,190,220,.55)'; ctx.fillRect(x+6,y,TS-12,TS); ctx.strokeStyle='#5a6672'; ctx.lineWidth=3; ctx.strokeRect(x+6,y,TS-12,TS); ctx.globalAlpha=1;
  if(!open&&r===7){ shape(ctx,()=>ctx.arc(x+16,y+16,12,0,7),'#ffc94a',2); ctx.font='14px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('🔒',x+16,y+17); ctx.textBaseline='alphabetic'; } }
function drawTaco(t){ ctx.save(); ctx.translate(t.x,t.y+Math.sin(G.t*0.08)*3); const g=ctx.createRadialGradient(0,0,0,0,0,22); g.addColorStop(0,'rgba(255,180,40,.5)'); g.addColorStop(1,'rgba(255,180,40,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,22,0,7); ctx.fill(); ctx.font='22px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('🌮',0,1); ctx.restore(); }
function drawDoc(d,i,act){ ctx.save(); if(!act) ctx.globalAlpha=.22; ctx.translate(d.x,d.y+Math.sin(G.t*0.09+i)*3); if(act){ ctx.save(); ctx.fillStyle='#ffc94a'; ctx.font='900 12px Nunito'; ctx.textAlign='center'; ctx.fillText('▼',0,-20+Math.sin(G.t*0.2)*3); ctx.restore(); } ctx.rotate(Math.sin(G.t*0.05+i)*0.12); const g=ctx.createRadialGradient(0,0,0,0,0,24); g.addColorStop(0,'rgba(255,240,170,.6)'); g.addColorStop(1,'rgba(255,240,170,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,24,0,7); ctx.fill(); shape(ctx,()=>rr(ctx,-10,-12,20,24,2),'#fffdf5',1.5); ctx.fillStyle='#9aa7b4'; for(let k=0;k<4;k++) ctx.fillRect(-6,-7+k*4,12,1.5); ctx.strokeStyle='#2f6fd6'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(-6,8); ctx.quadraticCurveTo(-2,3,1,8); ctx.quadraticCurveTo(4,12,7,6); ctx.stroke(); ctx.restore(); }
function drawItem(it){ ctx.save(); ctx.translate(it.x,it.y); ctx.rotate(Math.sin((G.f+it.k*17)*0.2)*0.3); shape(ctx,()=>rr(ctx,-10,-9,20,18,2),it.hi?'#ff9bd2':'#ffe36b',1.5); ctx.fillStyle=OUT; ctx.font='900 5.2px Nunito,Arial'; ctx.textAlign='center'; ctx.fillText('ACTION',0,-1.5); ctx.fillText('ITEM!',0,5); ctx.restore(); ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(it.x+12,it.y-3); ctx.lineTo(it.x+30,it.y-3); ctx.moveTo(it.x+12,it.y+3); ctx.lineTo(it.x+24,it.y+3); ctx.stroke(); }
function npcAnim(face,moving){ return {run:moving?0.8:0,t:G.t*3.2,air:false,vy:0,face,squash:1,blink:(G.t%170)<6}; }
function drawPatrol(pt){ const q=PHYS.patrolPos(pt,G.f), q2=PHYS.patrolPos(pt,G.f-1); const moving=Math.abs(q.x-q2.x)>0.05; const W=G.W;
  const p=G.p; const tc=Math.floor(p.x/TS), tr=Math.floor((p.y-4)/TS); const danger=PHYS.tileAt(W,tc,tr)==='z' && (p.x-q.x)*q.face>0 && Math.abs(p.x-q.x)<7*TS && Math.abs(p.y-pt.y)<2.5*TS;
  ctx.save(); const ex=q.x+q.face*6, ey=pt.y-38; const g=ctx.createLinearGradient(ex,0,ex+q.face*7*TS,0); g.addColorStop(0,danger?'rgba(255,70,60,.45)':'rgba(255,240,140,.38)'); g.addColorStop(1,'rgba(255,240,140,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(ex,ey); ctx.lineTo(ex+q.face*7*TS,ey-46); ctx.lineTo(ex+q.face*7*TS,pt.y+2); ctx.lineTo(ex,pt.y-20); ctx.closePath(); ctx.fill(); ctx.restore();
  drawWorker(ctx,q.x,pt.y,'hvo',Object.assign(npcAnim(q.face,moving),{htxt:pt.who==='hvo'?'HVO':'HMS',htc:'#1a7a3a',vest:'#7be35a',body:pt.who==='hvo'?'#2d4a2d':'#3a3f4a'}),'#ffffff');
  ctx.save(); ctx.translate(q.x,pt.y-66+Math.sin(G.t*0.1)*2); shape(ctx,()=>rr(ctx,-17,-9,34,15,7),danger?'#e8322a':'#1a7a3a',1.2); ctx.fillStyle='#fff'; ctx.font='900 9px Nunito'; ctx.textAlign='center'; ctx.fillText(danger?'STOPP!':'👀 '+(pt.who==='hvo'?'HVO':'HMS'),0,1.5); ctx.restore(); }
function drawPlanner(pl){ const m=PHYS.plannerMode(pl,G.f); const ph=((G.f+pl.off)%pl.P)/(pl.P/2)%1; const skip=m==='skip';
  drawWorker(ctx,pl.x,pl.y,'plan',Object.assign(npcAnim(-1,false),{htxt:'PLAN',htc:'#7a3fb5',vest:'#c792ff'}),'#ffffff');
  ctx.save(); ctx.translate(pl.x,pl.y-72); ctx.fillStyle='#5a6672'; ctx.fillRect(-1.5,0,3,14); shape(ctx,()=>rr(ctx,-32,-16,64,20,5),skip?'#2fbf6a':'#e8322a',1.6); ctx.fillStyle='#fff'; ctx.font='900 10px Nunito'; ctx.textAlign='center'; ctx.fillText(skip?'⏩ SNARVEI':'⏪ PLANENDR.',0,-2); ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(-28,1,56,2.5); ctx.fillStyle='#fff'; ctx.fillRect(-28,1,56*(1-ph),2.5); ctx.restore(); }
function drawJT(t){ ctx.save(); ctx.translate(t.x,t.y-18); ctx.setLineDash([4,4]); ctx.strokeStyle='rgba(63,214,139,.75)'; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(0,14,16,5,0,0,7); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha=.6+.3*Math.sin(G.t*0.1); ctx.font='14px sans-serif'; ctx.textAlign='center'; ctx.fillText('⏩',0,0); ctx.restore(); }
function drawBoss(W){ const B=W.boss, Lb=G.L.boss; const throwing=((G.f%B.P)<12); const hit=G.bossHit>0;
  ctx.save(); ctx.translate(B.x,B.y); if(hit) ctx.translate(Math.sin(G.t*1.3)*3,0); ctx.scale(2,2);
  drawWorker(ctx,0,0,'boss',Object.assign(npcAnim(-1,false),{air:throwing,vy:-1,htxt:({cm:'CM',direktor:'PD',sitemgr:'SM',installasjonsleder:'IL',hmsleder:'HMS',planlegger:'PL',brannvakt:'BR',mc:'MC',kvalitet:'KV'})[Lb.who]||'SJ',htc:'#b3261e',vest:'#ffd23f',body:'#2b3550',tie:true}),'#ffffff'); ctx.restore();
  const n=popc(G.st.docs), N=W.docs.length; ctx.save(); ctx.translate(B.x,B.y-112); shape(ctx,()=>rr(ctx,-62,-14,124,22,8),'rgba(9,22,38,.92)',1.5); ctx.fillStyle='#ffc94a'; ctx.font='900 9px Nunito'; ctx.textAlign='center'; ctx.fillText(PEOPLE[Lb.who].r.toUpperCase(),0,-2); for(let i=0;i<N;i++){ ctx.fillStyle=i<n?'#3fd68b':'rgba(255,255,255,.25)'; ctx.fillRect(-52+i*(104/N),2,104/N-3,4); } ctx.restore();
  if(PHYS.docsDone(W,G.st)){ ctx.font='26px sans-serif'; ctx.textAlign='center'; ctx.fillText('✅',B.x,B.y-130+Math.sin(G.t*0.1)*3); } }
function drawBossCard(W){ const B=W.boss, Lb=G.L.boss; const sx=w2s(B.x,B.y).x; if(sx<CW-30) return; const k=DPR, P=PEOPLE[Lb.who]; const w=210*k, h=64*k, x=cv.width-w-10*k, y=(CH>CW?120:62)*k;
  ctx.save(); const hit=G.bossHit>0; if(hit) ctx.translate(Math.sin(G.t*1.3)*3*k,0); ctx.fillStyle='rgba(9,22,38,.9)'; rr(ctx,x,y,w,h,14*k); ctx.fill(); ctx.strokeStyle=hit?'#3fd68b':'#ffc94a'; ctx.lineWidth=2*k; ctx.stroke();
  const im=img(P.img); if(im.complete&&im.naturalWidth){ ctx.save(); rr(ctx,x+6*k,y+6*k,52*k,52*k,10*k); ctx.clip(); ctx.drawImage(im,x+6*k,y+6*k,52*k,52*k); ctx.restore(); }
  ctx.fillStyle='#ffc94a'; ctx.font=`900 ${10*k}px Nunito`; ctx.textAlign='left'; ctx.fillText(P.r.toUpperCase(),x+66*k,y+20*k); ctx.fillStyle='#fff'; ctx.font=`800 ${12*k}px Nunito`; ctx.fillText(((G.f%B.P)<14?'«Nytt action item!»':P.n)+' ▶',x+66*k,y+37*k);
  const n=popc(G.st.docs), N=W.docs.length; for(let i=0;i<N;i++){ ctx.fillStyle=i<n?'#3fd68b':'rgba(255,255,255,.22)'; ctx.fillRect(x+66*k+i*(132*k/N),y+46*k,132*k/N-3*k,6*k); }
  ctx.restore(); }
function drawBus(f){ ctx.save(); ctx.translate(f.x+40,f.y); shape(ctx,()=>rr(ctx,-60,-56,130,48,10),'#d33a2c',2); ctx.fillStyle='#bfe3ff'; for(let k=0;k<5;k++) ctx.fillRect(-52+k*24,-48,19,16); ctx.fillStyle='#fff'; ctx.fillRect(-60,-24,130,4); ctx.fillStyle='#ffe066'; ctx.font='900 10px Nunito'; ctx.textAlign='center'; ctx.fillText('MELKØYA ⇄ BYEN',5,-14); for(const wx of [-32,40]){ shape(ctx,()=>ctx.arc(wx,-8,10,0,7),'#1b1b1b',2); ctx.fillStyle='#9aa'; ctx.beginPath(); ctx.arc(wx,-8,4,0,7); ctx.fill(); } ctx.restore(); }
let snowLast=0;
function drawSnow(W){ const style=G.style; const wind=W.wind&&PHYS.windOn(W,G.f); ctx.fillStyle=style==='hall'?'rgba(255,230,180,.35)':'rgba(255,255,255,.85)'; for(const s of G.snow){ if(style==='hall'){ s.x+=0.0004*s.s; s.y-=0.0003*s.s; } else { s.x+=(wind?-0.012:-0.0015)*s.s; s.y+=0.0025*s.s; } s.x=(s.x+1)%1; s.y=(s.y+1)%1; ctx.beginPath(); ctx.arc(s.x*cv.width,s.y*cv.height,s.r*DPR,0,7); ctx.fill(); if(wind&&style!=='hall'){ ctx.fillRect(s.x*cv.width,s.y*cv.height,14*DPR*s.s,1*DPR); } } }
function draw(){
  const W=G.W, T=TILESETS[G.style]; viewSize(); const k=DPR*sc;
  ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#07111f'; ctx.fillRect(0,0,cv.width,cv.height);
  const lw=W.w*TS, vw=CW/sc; coverDraw(img(G.L.bg),Math.max(0,Math.min(1,G.cam.x/Math.max(1,lw-vw))),1.25);
  const tg=ctx.createLinearGradient(0,0,0,cv.height); tg.addColorStop(0,'rgba(0,0,0,0)'); tg.addColorStop(1,G.L.tint+'aa'); ctx.fillStyle=tg; ctx.fillRect(0,0,cv.width,cv.height);
  drawMid();
  const sx=G.shake?(Math.random()-.5)*G.shake*DPR:0, sy=G.shake?(Math.random()-.5)*G.shake*DPR:0;
  ctx.setTransform(k,0,0,k,-G.cam.x*k+sx,-G.cam.y*k+sy);
  if(W.sea) drawSea(W); else { const g=ctx.createLinearGradient(0,(W.h-1)*TS,0,(W.h+3)*TS); g.addColorStop(0,'rgba(4,10,20,0)'); g.addColorStop(1,'rgba(4,10,20,.95)'); ctx.fillStyle=g; ctx.fillRect(G.cam.x-10,(W.h-1)*TS,vw+20,8*TS); }
  W.lamps.forEach(drawLamp);
  const c0=Math.max(0,Math.floor(G.cam.x/TS)-1), c1=Math.min(W.w-1,Math.ceil((G.cam.x+vw)/TS)+1);
  for(let r=0;r<W.h;r++) for(let c=c0;c<=c1;c++){ const ch=W.t[r][c]; if(ch==='.') continue;
    if(ch==='b'){ const ni=W.bnode.get(r*W.w+c); if(G.st.nodes&(1<<ni)){ const a=G.nodeAnim[ni]; const kk=a==null?1:Math.max(0,Math.min(1,(G.f-a-Math.abs(c-W.nodes[ni].c)*3)/10)); if(kk<1) ctx.drawImage(T.ghost,c*TS,r*TS,TS,TS); if(kk>0){ ctx.globalAlpha=kk; ctx.drawImage(T.bridge,c*TS,r*TS-(1-kk)*20,TS+.5,TS); ctx.globalAlpha=1; } } else { ctx.globalAlpha=0.6+0.3*Math.sin(G.t*0.1); ctx.drawImage(T.ghost,c*TS,r*TS,TS,TS); ctx.globalAlpha=1; } continue; }
    if(ch==='z'){ drawZone(c,r); continue; }
    if(ch==='W'){ drawBossWall(c,r); continue; }
    if(ch==='L'){ const down=PHYS.looseDown(G.st,c,r,G.f); if(down) continue; const stand=G.st.looseStand[r*10000+c]||0; ctx.save(); if(stand>24){ ctx.translate(c*TS+16,r*TS+16); ctx.rotate((stand-24)*0.012); ctx.drawImage(tileSpr(T,W,c,r,ch),-16,-16,TS+.5,TS+.5); } else ctx.drawImage(tileSpr(T,W,c,r,ch),c*TS,r*TS,TS+.5,TS+.5); ctx.restore(); continue; }
    const s=tileSpr(T,W,c,r,ch); if(s) ctx.drawImage(s,c*TS,r*TS,TS+.5,TS+.5); }
  for(const pl of G.planks){ const age=G.f-pl.t; if(age>480&&(age>>3)%2) ctx.globalAlpha=.4; ctx.drawImage(T.plank,pl.c*TS,pl.r*TS,TS+.5,TS); ctx.globalAlpha=1; }
  W.movers.forEach(drawMover); W.cps.forEach(drawCP); if(W.flag) (G.mode==='run'?drawBus:drawFlag)(W.flag); W.signs.forEach(drawSign); W.nodes.forEach(drawNode);
  W.vents.forEach(drawSteam); W.gas.forEach(drawGas); drawGasSigns(W); W.drums.forEach(drawDrum); W.drops.forEach(drawDrop); W.sparks.forEach(drawSpark); W.hooks.forEach(drawHook);
  W.tags.forEach((t,i)=>{ if(!G.tagsGot.has(i)) drawTag(t.x,t.y,G.t); }); W.gold.forEach((t,i)=>{ if(!G.goldGot.has(i)) drawHelmet(t.x,t.y,G.t+i*20); });
  W.jt.forEach(drawJT); W.planners.forEach(drawPlanner); W.patrols.forEach(drawPatrol); W.tacos.forEach((t,i)=>{ if(!G.tacoGot.has(i)) drawTaco(t); }); W.docs.forEach((d,i)=>{ if(!(G.st.docs&(1<<i))) drawDoc(d,i,G.st.docs===(1<<i)-1); }); if(W.boss) drawBoss(W);
  drawPlayer(); W.gulls.forEach(drawGull); if(W.boss) PHYS.bossItems(W,G.f).forEach(drawItem); drawParts();
  ctx.setTransform(1,0,0,1,0,0);
  if(W.whiteout) drawWhiteout(W); else if(W.dark) drawDark(W);
  drawSnow(W);
  if(W.boss) drawBossCard(W);
  const vr=Math.max(cv.width,cv.height); const vg=ctx.createRadialGradient(cv.width/2,cv.height/2,vr*0.4,cv.width/2,cv.height/2,vr*0.8); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.45)'); ctx.fillStyle=vg; ctx.fillRect(0,0,cv.width,cv.height);
}
/* ---------- loop ---------- */
let last=0, accT=0;
function camUpdate(){ const t=camTarget(); G.cam.x+=(t.x-G.cam.x)*0.12; G.cam.y+=(t.y-G.cam.y)*0.1; }
function frame(ts){ requestAnimationFrame(frame); if(!G){ last=ts; if(TITLE) drawTitle(ts); return; } const dt=Math.min(100,ts-(last||ts)); last=ts;
  if(!G.paused){ if(FAST){ for(let n=0;n<24&&!G.paused&&G;n++){ tick(); if(!G) return; camUpdate(); } } else { accT+=dt; let n=0; while(accT>=1000/60&&n<6){ tick(); if(!G) return; camUpdate(); accT-=1000/60; n++; } if(n>=6) accT=0; } }
  if(G) draw(); }
requestAnimationFrame(frame);
/* ---------- screens ---------- */
const NAV=window.OyaNav||{set(){},mount(){},ask(a,y){y();},state(){return{};}};
NAV.mount(document.body);
const LEAVE_PLAT='Vil du gå ut av banen? Fremdriften i denne banen går tapt (stjerner og hjelmer du alt har, beholder du).', LEAVE_RUN='Vil du gå ut av løpet? Bussen går uten deg, og taggene i denne runden går tapt.';
function navLevel(){ if(!G||REPLAY) return NAV.set({}); const run=G.mode==='run'; NAV.set({compact:true, back:()=>{ run?runIntro():worldMap(); }, home:title, confirm:run?LEAVE_RUN:LEAVE_PLAT, onAsk:()=>{ if(G) G.paused=true; }, onCancel:()=>{ if(G&&!G.done&&!document.querySelector('#ui .modal')) G.paused=false; } }); }
function ui(html){ const u=$('#ui'); u.innerHTML=html; return u; }
function on(sel,fn){ const e=$(sel); if(e) e.onclick=(ev)=>{ SFX.tap(); fn(ev); }; }
function stopGame(){ G=null; ['#hud','#touch','#wind'].forEach(s=>$(s).classList.add('hidden')); hideBubble(); music(false); $('#floaters').innerHTML=''; }
function helmOk(h){ return h.need==='stars'?totalStars()>=h.n2:save.tags>=h.need; }
let TITLE=false;
function title(){
  stopGame(); TITLE=true; NAV.set({});
  ui(`<div class="scr"><div class="shade" style="background:linear-gradient(180deg,rgba(5,12,24,.05),rgba(5,12,24,.25) 40%,rgba(5,12,24,.85))"></div><div class="center modes-wrap">
  <div class="logo">Øya<small>Livet på Melkøya</small></div>
  <div class="modes">
   <button class="mode" id="mPlat"><span class="me">🏃</span><b>Plattform</b><small>Full rotasjon: 14 dager, så 21 fri</small></button>
   <button class="mode" id="mStory"><span class="me">📖</span><b>Historie</b><small>Velg fag og ta valgene</small></button>
   <button class="mode" id="mArc"><span class="me">🎯</span><b>Arcade</b><small>Minispill fra fagene</small></button>
   <button class="mode" id="mRun"><span class="me">🚌</span><b>Rekk bussen!</b><small>Ny bane + køen + Setebeltet!</small></button>
  </div>
  <div class="tbar"><span>🏷️ ${save.tags} tagger</span><span>⭐ ${totalStars()}/${LEVELS.length*3}</span>${save.trade?`<button class="sbtn" id="bTrade">${TRADES[save.trade].icon} ${TRADES[save.trade].name} · bytt</button>`:''}<button class="sbtn" id="bPl">👤 ${save.hsName?esc(save.hsName)+' · ':''}Bytt spiller</button><button class="sbtn" id="bHs">🏆 Highscore</button><button class="sbtn" id="bSnd">${save.sound?'🔊':'🔇'}</button></div>
  <div class="note">Versjon ${CFG.version} · HENDTAS · fiktive personer og firma · uoffisielt, ikke et Aibel-produkt<br><a href="#" id="bPriv">Personvern</a>${window.OyaAds&&OyaAds.native()?' · <a href="#" id="bPrivOpt">Personvernvalg</a>':''}</div></div></div>`);
  on('#bPl',()=>players(title)); on('#bHs',highscore); on('#bPriv',e=>{ e.preventDefault(); window.OyaAds&&OyaAds.openPrivacy(); }); on('#bPrivOpt',async e=>{ e.preventDefault(); const ok=await OyaAds.privacyOptions(); if(!ok) floaterUI($('#bPrivOpt'),'Ingen valg å endre her'); });
  const need=(fn)=>()=>{ ac(); save.trade?fn():tradeSelect(fn); };
  on('#mPlat',need(worldMap)); on('#mRun',need(runIntro)); on('#mStory',()=>{ location.href='historie/index.html'; }); on('#mArc',()=>{ location.href='historie/index.html?arcade'; });
  on('#bTrade',()=>tradeSelect(title)); on('#bSnd',()=>{ save.sound=!save.sound; persist(); title(); });
}
const TW=[{tr:'el',ph:0},{tr:'mek',ph:40},{tr:'iso',ph:80}];
function drawTitle(t){
  ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#07111f'; ctx.fillRect(0,0,cv.width,cv.height);
  coverDraw(img('title_wide'),0.5+0.08*Math.sin(t*0.0002),1.12);
  const k=DPR*Math.max(1.4,Math.min(3.2,Math.min(CW,CH*1.6)/300)); const gy=cv.height*(CH>CW?0.62:0.93);
  const span=cv.width+300*DPR;
  TW.forEach((w,i)=>{ const T=t/16+w.ph*7; const x=((T*2.2*DPR+i*span/3)%span)-150*DPR; const ph=(T%70)/70; const air=ph<0.45; const jy=air?Math.sin(ph/0.45*Math.PI)*70:0;
    ctx.save(); ctx.translate(x,gy-jy*DPR); ctx.scale(k,k); ctx.fillStyle='rgba(0,0,0,.3)'; if(!air){ ctx.beginPath(); ctx.ellipse(0,0,13,3.5,0,0,7); ctx.fill(); }
    drawWorker(ctx,0,0,w.tr,{run:1,t:T*3,air,vy:ph<0.22?-1:1,face:1,squash:1,blink:false},HELMETS[save.helmet||0].c); ctx.restore(); });
}
function tradeSelect(next){
  TITLE=false; NAV.set({back:next===worldMap?worldMap:title, home:title});
  ui(`<div class="scr" style="background-image:url(${IMG('title_wide')})"><div class="shade" style="background:rgba(5,12,24,.72)"></div><div class="center"><h2 class="t">Velg fag</h2><div class="cards">${Object.entries(TRADES).map(([k,t])=>`<button class="card" data-k="${k}"><canvas class="wk" data-k="${k}" width="220" height="150"></canvas><h3>${t.name}</h3><div class="r">${t.fag}</div><p>${t.pitch}</p><div class="ab">${t.icon} ${t.abil}</div></button>`).join('')}</div></div></div>`);
  document.querySelectorAll('canvas.wk').forEach(c=>{ const g=c.getContext('2d'); let t=0; const k=c.dataset.k; const draw=()=>{ if(!c.isConnected) return; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,c.width,c.height); g.translate(110,140); g.scale(2.6,2.6); drawWorker(g,0,0,k,{run:.7,t:t+=2,air:false,vy:0,face:1,squash:1,blink:(t%200)<8},HELMETS[save.helmet||0].c); requestAnimationFrame(draw); }; draw(); });
  document.querySelectorAll('.card').forEach(b=>b.onclick=()=>{ SFX.tap(); save.trade=b.dataset.k; persist(); (typeof next==='function'?next:worldMap)(); });
}
function dayOf(l){ return l.day||1; }
function dayIdx(d){ return LEVELS.map((l,i)=>i).filter(i=>dayOf(LEVELS[i])===d); }
function maxDay(){ return Math.max(...LEVELS.map(dayOf)); }
function dayOpen(d){
  d=+d; if(!(d>=1)) return false; if(d<=1) return true;
  if(save.unlockAll||Q.has('alle')) return true;
  if((save.unlockDay2||Q.has('dag2'))&&d<=2) return true;
  const q=+(Q.get('dag')||0); if(q&&d<=q) return true;
  if(save.unlockDay&&d<=save.unlockDay) return true;
  return dayIdx(d-1).every(i=>save.lv[LEVELS[i].id]&&save.lv[LEVELS[i].id].done);
}
function day2open(){ return dayOpen(2); }
const MAPBG={1:'map_bg',2:'lvl8_bg',3:'lvl9_bg',4:'lvl5_bg',5:'lvl2_bg',6:'lvl1_bg',7:'lvl4_bg',8:'lvl3_bg',9:'lvl9_bg',10:'lvl5_bg',11:'lvl6_bg',12:'lvl2_bg',13:'lvl10_bg',14:'lvl12_bg'};
let mapTab=1;
function worldMap(tab){
  stopGame(); TITLE=false; NAV.set({back:title, home:title});
  if(Q.has('alle')&&!save.unlockAll){ save.unlockAll=true; persist(); }
  if(Q.has('dag2')&&!save.unlockDay2){ save.unlockDay2=true; persist(); }
  const qdag=+(Q.get('dag')||0);
  if(qdag>=1&&(!save.unlockDay||save.unlockDay<qdag)){ save.unlockDay=qdag; persist(); }
  const MD=maxDay();
  const done=i=>!!(save.lv[LEVELS[i].id]&&save.lv[LEVELS[i].id].done);
  if(tab==null){
    if(mapTab>=1&&mapTab<=MD&&dayOpen(mapTab)) tab=mapTab;
    else { tab=1; for(let d=1;d<=MD;d++){ if(dayOpen(d)&&dayIdx(d).some(i=>!done(i))){ tab=d; break; } if(dayOpen(d)) tab=d; } }
  }
  tab=+tab; if(!dayOpen(tab)){ let t=1; for(let d=1;d<=MD;d++) if(dayOpen(d)) t=d; tab=t; }
  mapTab=tab;
  const idxs=dayIdx(tab);
  const list=idxs.map(i=>LEVELS[i]);
  const land=CW>CH;
  const topPad=land?108:168; const botPad=land?96:186;
  const mw=CW, mh=Math.max(200,CH-topPad-botPad), left=0, top=topPad;
  const tr=TRADES[save.trade];
  const open=dayOpen(tab);
  const bg=MAPBG[tab]||'map_bg';
  let next=-1; for(const i of idxs){ if(!done(i)&&(i===idxs[0]||done(idxs[idxs.indexOf(i)-1])||(i===idxs[0]&&open))){ next=i; break; } }
  const nodes=idxs.map((i,k)=>{ const l=LEVELS[i], lv=save.lv[l.id]||{};
    const lock=!open||(k>0&&!done(idxs[k-1]));
    const nPlat=idxs.slice(0,k).filter(j=>!LEVELS[j].boss).length;
    return `<button class="node ${lock?'lock':''} ${i===next?'next':''} ${l.boss?'boss':''}" data-i="${i}" style="left:${l.map[0]*100}%;top:${l.map[1]*100}%"><div class="dot">${lock?'🔒':l.boss?'👔':nPlat+1}</div><div class="lbl">${l.name}</div><div class="st">${'⭐'.repeat(lv.stars||0)}${'☆'.repeat(3-(lv.stars||0))}</div></button>`; }).join('');
  const tabs=`<div class="daystrip" id="daystrip">${Array.from({length:MD},(_,i)=>{ const d=i+1, op=dayOpen(d); return `<button type="button" class="dtab ${tab===d?'on':''} ${op?'':'dim'}" data-d="${d}">${op?'Dag '+d:'Dag '+d+' 🔒'}</button>`; }).join('')}</div>`;
  ui(`<div class="scr" style="background:#0b1b2c"><div class="map" style="background-image:url(${IMG(bg)});filter:blur(14px) brightness(.5);transform:scale(1.1)"></div>
  <div style="position:absolute;left:${left}px;top:${top}px;width:${mw}px;height:${mh}px;background:url(${IMG(bg)}) center/100% 100%;border-radius:${mw<CW?16:0}px"><svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><polyline points="${list.map(l=>l.map[0]*100+','+l.map[1]*100).join(' ')}" fill="none" stroke="#ffc94a" vector-effect="non-scaling-stroke" style="stroke-width:4px;stroke-dasharray:8 8;opacity:.85"/></svg>${nodes}<button type="button" id="egStar" class="egstar ${save.gud?'on':''}" style="left:16%;top:11%" aria-label="★"><span>★</span></button></div>
  <div class="maptop"><span class="d">Rotasjon · 14 + 21 fri</span><span>⭐ ${totalStars()}/${LEVELS.length*3} · 🏷️ ${save.tags}</span></div>
  ${tabs}
  <div class="mapbar"><div class="me"><img src="${IMG(tr.img)}" alt="">${tr.name}<small style="color:var(--muted)">&nbsp;${tr.fag}</small></div>
  <div class="helm">${HELMETS.map((h,i)=>`<button data-h="${i}" class="${i===save.helmet?'sel':''} ${helmOk(h)?'':'lock'}" style="background:${h.c}" title="${h.n}${helmOk(h)?'':' – '+helmNeed(h)}">${helmOk(h)?'':'🔒'}</button>`).join('')}</div>
  <span class="sp"></span>${save.unlockAll?'':`<button class="sbtn" id="bUnlock">Lås opp alle dager (test)</button>`}<button class="sbtn" id="bSnd">${save.sound?'🔊':'🔇'}</button><button class="sbtn" id="bMus">${save.music?'🎵':'🎵̸'}</button><button class="sbtn" id="bCtl">❔</button><button class="sbtn" id="bTr">Bytt fag</button></div></div>`);
  const onTab=document.querySelector('.dtab.on'); if(onTab) onTab.scrollIntoView({inline:'center',block:'nearest',behavior:'instant'});
  document.querySelectorAll('.node[data-i]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.i; if(b.classList.contains('lock')){ SFX.bump(); floaterUI(b, open?'Fullfør banen før, eller bruk testknappen':'Fullfør dagen før, eller bruk testknappen'); return; } SFX.tap(); preLevel(i); });
  document.querySelectorAll('.helm button').forEach(b=>b.onclick=()=>{ const h=HELMETS[+b.dataset.h]; if(!helmOk(h)){ SFX.bump(); floaterUI(b,helmNeed(h)); return; } save.helmet=+b.dataset.h; persist(); SFX.tap(); worldMap(tab); });
  document.querySelectorAll('.dtab[data-d]').forEach(b=>b.onclick=()=>{ const d=+b.dataset.d; if(!dayOpen(d)){ SFX.bump(); return; } worldMap(d); });
  on('#bUnlock',()=>{ save.unlockAll=true; persist(); SFX.star(); worldMap(tab); });
  on('#egStar',()=>{ if(gudOn()){ setGud(false); worldMap(tab); return; } gudReveal(tab); });
  on('#bHome',title); on('#bTr',()=>tradeSelect(()=>worldMap(tab))); on('#bSnd',()=>{ save.sound=!save.sound; persist(); worldMap(tab); }); on('#bMus',()=>{ save.music=!save.music; persist(); if(musicGain) musicGain.gain.value=save.music?.22:0; worldMap(tab); }); on('#bCtl',()=>controlsHelp(()=>worldMap(tab)));
}
function gudReveal(tab){
  setGud(true);
  const box=document.createElement('div'); box.className='modal'; box.id='gudReveal';
  box.innerHTML=`<div class="panel gudpanel"><div class="gudburst">★</div><h3>🌟 GUD-modus!</h3><div class="sub">Operatørdrakten er på – gul, blinkende, og alt er lov. Du tåler alt, hopper som en kjempe og knuser det som står i veien.</div><div class="row"><button class="btn" id="gudGo">Kjør! ▶</button></div></div>`;
  $('#ui').appendChild(box);
  const close=()=>{ box.remove(); worldMap(tab); };
  on('#gudGo',close); box.addEventListener('click',e=>{ if(e.target===box) close(); });
}
function helmNeed(h){ return h.need==='stars'?`${h.n}: ${h.n2} stjerner`:`${h.n}: ${h.need} tagger`; }
function floaterUI(el,txt){ const r=el.getBoundingClientRect(); const d=document.createElement('div'); d.className='ft'; d.textContent='🔒 '+txt; d.style.left=(r.left+r.width/2)+'px'; d.style.top=(r.top-10)+'px'; d.style.color='#ffc94a'; d.style.fontSize='14px'; $('#floaters').appendChild(d); setTimeout(()=>d.remove(),1250); }
/* ---- Rekk bussen! ---- */
function runIntro(){
  stopGame(); TITLE=false; NAV.set({back:title, home:title}); const best=save.run||{};
  ui(`<div class="modal"><div class="panel"><h3>🚌 Rekk bussen!</h3><div class="sub">Skiftet er ferdig. Bussen til byen går om 75 sekunder.</div>${say([['sitemgr','Bussen venter ikke! Ny bane hver gang – samle tagger på veien.'],['planlegger','Og jeg står kanskje i veien med en planendring. 😇']])}
  <div class="sub">Rekord: ${best.tags!=null?`🏷️ ${best.tags} · ⏱ ${best.left}s igjen`:'ingen ennå'}</div>
  <div class="row"><button class="btn sec" id="rBack">◀ Meny</button><button class="btn" id="rGo">Løp! ▶</button></div>
  <div class="row"><button class="btn sec" id="rBord">🚌 NY: Først om bord! – den lange køen</button></div>
  <div class="row"><button class="btn sec" id="rBelt">🔒 Setebeltet! – bussen hjem</button></div></div></div>`);
  on('#rBack',title); on('#rGo',startRun); on('#rBord',()=>{ location.href='historie/index.html?bord'; }); on('#rBelt',()=>{ location.href='historie/index.html?belt'; });
}
function startRun(){ const seed=(Date.now()%100000)+1; const night=Math.random()<0.5; const L={id:'run',name:'Rekk bussen!',sub:'',bg:night?'lvl3_bg':'lvl1_bg',mid:night?'quay':'rack',tint:night?'#0d1a2c':'#16324f',sea:night,map_rows:genRun(seed),signs:[],time:75,seed}; startLevel(-1,L); }
function runFail(){ G.done=-1; G.paused=true; music(false); SFX.hurt(); ['#touch','#wind'].forEach(s=>$(s).classList.add('hidden'));
  const box=document.createElement('div'); box.className='modal'; box.innerHTML=`<div class="panel"><h3>Bussen gikk! 🚌💨</h3>${say([['vakt','Neste buss går om 45 minutter. Kaffe i vaktbua?']])}<div class="row"><button class="btn sec" id="fM">◀ Meny</button><button class="btn" id="fA">↻ Prøv igjen</button></div></div>`; $('#ui').appendChild(box); NAV.set({back:runIntro, home:title}); on('#fM',title); on('#fA',startRun); }
function finishRun(){ const W=G.W; G.paused=true; ['#touch','#wind'].forEach(s=>$(s).classList.add('hidden')); hideBubble();
  const left=Math.max(0,G.L.time-Math.floor(G.f/60)); const tg=G.tagsGot.size+G.bonus; const stars=left>=25?3:left>=12?2:1; save.tags+=tg; const b=save.run||{}; if(b.tags==null||tg>b.tags) save.run={tags:tg,left}; persist();
  const box=document.createElement('div'); box.className='modal'; box.innerHTML=`<div class="panel"><h3>Du rakk bussen! 🚌</h3><div class="stars">${[1,2,3].map(i=>`<span class="${i<=stars?'on':''}" style="animation-delay:${0.2+i*0.3}s">⭐</span>`).join('')}</div><div class="res"><div>⏱ ${left}s<small>igjen</small></div><div>🏷️ ${tg}<small>tagger</small></div><div>${G.deaths}<small>smell</small></div></div>${say([['vakt',left>=25?'Første mann på bussen! Du får vindusplass. 😎':'Puh! Rett før dørene lukket seg.']])}<div class="row"><button class="btn sec" id="fM">◀ Meny</button><button class="btn" id="fA">↻ Ny bane</button></div><div class="row"><button class="btn" id="fQ">🚌 NY: Først om bord! – inn i køen</button></div><div class="row"><button class="btn sec" id="fB">🔒 Ta bussen hjem: Setebeltet!</button></div>${adBtn(tg)}</div>`;
  $('#ui').appendChild(box); NAV.set({back:runIntro, home:title}); for(let i=1;i<=stars;i++) setTimeout(SFX.star,250+i*300); wireAd(tg); on('#fM',title); on('#fA',startRun); on('#fQ',()=>{ location.href='historie/index.html?bord'; }); on('#fB',()=>{ location.href='historie/index.html?belt'; }); }
function say(lines){ return lines.map(([w,t],i)=>{ const p=PEOPLE[w==='formann'?TR().formann:w]; return `<div class="say" style="animation-delay:${i*0.25}s"><img src="${IMG(p.img)}" alt=""><div><b>${p.n} · ${p.r}</b><span>${t}</span></div></div>`; }).join(''); }
function preLevel(i){
  if(i==null||i<0||i>=LEVELS.length) return worldMap();
  const L=LEVELS[i]; NAV.set({back:()=>worldMap(dayOf(L)), home:title});
  const render=()=>{ ui(`<div class="modal"><div class="panel"><h3>${L.name}</h3><div class="sub">${L.sub}</div>${say((STORY[L.id]&&STORY[L.id].pre)||[])}
  <div class="sub" style="margin-top:12px">SJA: velg ekstrautstyr</div><div class="perks">${Object.entries(PERKS).map(([k,p])=>`<button class="perk ${save.perk===k?'sel':''}" data-k="${k}"><span class="e">${p.e}</span><b>${p.n}</b>${p.d}</button>`).join('')}</div>
  <div class="row"><button class="btn sec" id="bBack">Kart</button><button class="btn" id="bGo">Start ▶</button></div></div></div>`);
  document.querySelectorAll('.perk').forEach(b=>b.onclick=()=>{ SFX.tap(); save.perk=b.dataset.k; persist(); render(); });
  on('#bBack',()=>worldMap(dayOf(L))); on('#bGo',()=>startLevel(i)); };
  render();
}
function controlsHelp(done){
  const t=TR(); const prevNav=NAV.state(); const close=()=>{ box.remove(); NAV.set(prevNav); done&&done(); }; NAV.set({compact:prevNav.compact, back:close, backFree:true, home:prevNav.home||title, confirm:prevNav.confirm});
  const box=document.createElement('div'); box.className='modal'; box.innerHTML=`<div class="panel"><h3>Slik spiller du</h3><div class="ctrl">${isTouch()?`◀ ▶ nede til venstre = gå<br>🟠 <b>HOPP</b> = hopp (hold for høyere)<br>${t.icon} = HANDLING (${t.abil.toLowerCase()})`:`<kbd>←</kbd> <kbd>→</kbd> / <kbd>A</kbd> <kbd>D</kbd> = gå<br><kbd>Mellomrom</kbd> / <kbd>↑</kbd> = hopp (hold for høyere)<br><kbd>X</kbd> / <kbd>E</kbd> = ${t.icon} HANDLING (${t.abil.toLowerCase()})<br><kbd>Esc</kbd> = pause`}<br><br>🏷️ Samle grønne tagger · ⛑️ 3 gullhjelmer per bane<br>📋 AT-tavler = sjekkpunkt · 🏁 MC-flagget = mål</div><div class="row"><button class="btn" id="bOk">Skjønner! ▶</button></div></div>`;
  $('#ui').appendChild(box); box.querySelector('#bOk').onclick=()=>{ SFX.tap(); close(); };
}
function togglePause(){ if(!G||G.done||REPLAY) return; if(G.paused){ const m=$('#pause'); if(m){ m.remove(); G.paused=false; navLevel(); } return; }
  G.paused=true; const box=document.createElement('div'); box.className='modal'; box.id='pause'; box.innerHTML=`<div class="panel"><h3>Pause</h3><div class="sub">${G.L.name}</div><div class="row"><button class="btn" id="pRes">Fortsett ▶</button></div><div class="row"><button class="btn sec" id="pRe">↻ Start på nytt</button><button class="btn sec" id="pMap">${G.mode==='run'?'◀ Rekk bussen':'🗺 Kart'}</button><button class="btn sec" id="pHome">⌂ Hovedmeny</button></div><div class="row"><button class="btn sec" id="pSnd">${save.sound?'🔊 Lyd på':'🔇 Lyd av'}</button><button class="btn sec" id="pMus">${save.music?'🎵 Musikk på':'Musikk av'}</button><button class="btn sec" id="pCtl">❔ Kontroller</button></div>${save.seenGud||gudOn()?`<div class="row"><button class="btn sec" id="pGud">${gudOn()?'🌟 Slå av GUD-modus':'🌟 GUD-modus'}</button></div>`:''}</div>`;
  $('#ui').appendChild(box);
  const resume=()=>{ box.remove(); G.paused=false; navLevel(); };
  NAV.set({compact:true, back:resume, backFree:true, home:title, confirm:G.mode==='run'?LEAVE_RUN:LEAVE_PLAT});
  on('#pRes',resume); on('#pHome',()=>NAV.ask(G.mode==='run'?LEAVE_RUN:LEAVE_PLAT,title)); on('#pRe',()=>{ const i=G.li, run=G.mode==='run'; box.remove(); run?startRun():startLevel(i); }); on('#pMap',()=>{ G&&G.mode==='run'?runIntro():worldMap(); });
  on('#pSnd',()=>{ save.sound=!save.sound; persist(); $('#pSnd').textContent=save.sound?'🔊 Lyd på':'🔇 Lyd av'; }); on('#pMus',()=>{ save.music=!save.music; persist(); if(musicGain) musicGain.gain.value=save.music?.22:0; if(save.music) music(true); $('#pMus').textContent=save.music?'🎵 Musikk på':'Musikk av'; });
  on('#pCtl',()=>{ box.remove(); navLevel(); controlsHelp(()=>{ G.paused=false; navLevel(); }); });
  on('#pGud',()=>{ setGud(!gudOn()); box.remove(); music(true); G.paused=false; navLevel(); updHud(); });
}
$('#hPause').onclick=()=>{ SFX.tap(); togglePause(); };
addEventListener('blur',()=>{ if(G&&!G.paused&&!G.done&&!REPLAY) togglePause(); });
function adBtn(base,where){ if(!(window.OyaAds&&OyaAds.available())||base<=0) return ''; return `<div class="row"><button class="btn gold" id="rAd">🎬 Doble taggene (+${base}) – se reklame</button></div>`; }
function wireAd(base,refresh){ on('#rAd',async()=>{ const b=$('#rAd'); if(!b||b.disabled) return; b.disabled=true; b.textContent='Laster reklame …'; const ok=await OyaAds.rewarded();
  if(ok){ save.tags+=base; persist(); b.textContent=`✔ +${base} tagger!`; SFX.star(); refresh&&refresh(); } else { b.textContent='Ingen reklame akkurat nå'; } }); }

function showEnding(){
  stopGame(); TITLE=false; NAV.set({back:()=>worldMap(maxDay()), home:title});
  ui(`<div class="scr endscr" style="background:#0b1b2c"><div class="map" style="background-image:url(${IMG('lvl12_bg')});filter:blur(8px) brightness(.55);transform:scale(1.08)"></div>
  <div class="endcard"><img class="endart" src="${IMG('lvl12_bg')}" alt="">
  <h2>21 dager fri!</h2>
  <div class="sub">Rotasjonen er over – 14 dager bak deg, og tre uker hjemme foran deg.</div>
  <div class="credits"><div class="ch">Øya – Livet på Melkøya</div><div>HENDTAS</div>
  <div class="sub">Fiktive personer og firma. Uoffisielt spill, ikke et offisielt anleggsprodukt.</div>
  <div class="clist">Takk til alle som holdt ut rotasjonen – fra brannvakt til planlegger, fra kantine til kai.</div>
  <div class="sub">Versjon ${CFG.version}</div></div>
  <div class="row"><button class="btn sec" id="eMap">🗺 Kart</button><button class="btn sec" id="eMenu">⌂ Meny</button><button class="btn" id="eAgain">Spill igjen ▶</button></div></div></div>`);
  on('#eMap',()=>worldMap(maxDay())); on('#eMenu',title); on('#eAgain',()=>preLevel(0));
}

function finishLevel(){
  if(G.mode==='run') return finishRun();
  const W=G.W, L=G.L; G.paused=true; ['#touch','#wind'].forEach(s=>$(s).classList.add('hidden')); hideBubble();
  const tagN=G.tagsGot.size, tagT=W.tags.length, gold=G.goldGot.size;
  const s=[true,gold===W.gold.length,tagN>=Math.ceil(tagT*0.8)]; const stars=s.filter(Boolean).length;
  const before=HELMETS.map(helmOk);
  const lv=save.lv[L.id]||{}; save.lv[L.id]={done:true,stars:Math.max(lv.stars||0,stars),best:Math.max(lv.best||0,tagN),cleanStars:lv.cleanStars||0,cleanBest:lv.cleanBest||0,cleanDone:!!lv.cleanDone}; save.tags+=tagN+G.bonus; if(!(typeof gudOn==='function'&&gudOn())){ if(window.OyaHS) OyaHS.recordClean(L.id,stars,tagN); } persist(); if(window.OyaHS&&save.hsName) OyaHS.enqueue();
  const unlocked=HELMETS.filter((h,i)=>!before[i]&&helmOk(h));
  const secs=Math.round(G.f/60);
  const lastAll=G.li===LEVELS.length-1;
  const lastDay=!LEVELS.slice(G.li+1).some(x=>dayOf(x)===dayOf(L));
  const teasers={1:'Dag 1 fullført! I morgen venter mer krise – og Prosjektdirektøren.',2:'Dag 2 unnagjort. Uka er i gang – og snøen ligger dypere.',3:'Første uke i snøen er i gang. I morgen kommer HMS-runden…',4:'HMS-runden er unnagjort. Kantina vinker med vafler.',5:'Mett og klar. Planen har visst endret seg igjen.',6:'Gantten er oppdatert. Onsdag lukter litt av lekkasje…',7:'Ventilen er stengt. I morgen er det brannøvelse i kuling.',8:'Øvelsen er over. Fokksnøen bygger seg opp.',9:'Du fant veien gjennom drevet. Midtrotasjonen banker på.',10:'Punchlista er lukket. Nå er det A-punch mot overlevering.',11:'Lista krymper. Kvalitet vil ha papirene i orden.',12:'Papirene er i orden. Det er på tide å pakke sammen.',13:'Sekkene er pakket. I morgen: crew change og flyet hjem.'};
  const dayMsg=lastAll?`<div class="sub" style="color:var(--green)">Rotasjonen er ferdig. 21 dager fri venter! 🏠</div>`:(lastDay&&teasers[dayOf(L)]?`<div class="sub" style="color:var(--green)">${teasers[dayOf(L)]}</div>`:'');
  const box=document.createElement('div'); box.className='modal'; box.innerHTML=`<div class="panel"><h3>MC-flagget nådd! 🏁</h3><div class="sub">${L.name}</div>
  <div class="stars">${s.map((o,i)=>`<span class="${o?'on':''}" style="animation-delay:${0.2+i*0.3}s">⭐</span>`).join('')}</div>
  <div class="res"><div>🏷️ ${tagN}/${tagT}<small>${s[2]?'✔ 80 %+':'mål: 80 %'}</small></div>${W.docs.length?`<div>📄 ${W.docs.length}/${W.docs.length}<small>signert</small></div>`:`<div>⛑️ ${gold}/${W.gold.length}<small>gullhjelmer</small></div>`}<div>⏱ ${Math.floor(secs/60)}:${String(secs%60).padStart(2,'0')}<small>${G.deaths} smell</small></div></div>
  ${G.bonus?`<div class="sub">+${G.bonus} bonustagger fra ${TR().fag.toLowerCase()}-jobb</div>`:''}
  ${say((STORY[L.id]&&STORY[L.id].post)||[])}
  ${unlocked.map(h=>`<div class="sub" style="color:var(--gold)">Ny hjelm låst opp: ${h.n}! 🎉</div>`).join('')}
  ${dayMsg}
  <div class="row"><button class="btn sec" id="rAgain">↻ Igjen</button><button class="btn sec" id="rMap">🗺 Kart</button>${lastAll?`<button class="btn" id="rHome">21 dager fri! ▶</button>`:`<button class="btn" id="rNext">Neste ▶</button>`}</div>${adBtn(tagN+G.bonus)}</div>`;
  $('#ui').appendChild(box); NAV.set({back:()=>worldMap(dayOf(L)), home:title});
  s.forEach((o,i)=>{ if(o) setTimeout(SFX.star,250+i*300); });
  wireAd(tagN+G.bonus); on('#rAgain',()=>startLevel(G.li)); on('#rMap',()=>worldMap(dayOf(L))); on('#rNext',()=>preLevel(G.li+1)); on('#rHome',showEnding);
}
function highscore(){
  stopGame(); TITLE=false; NAV.set({back:title, home:title});
  if(window.OyaHS) OyaHS.migrate();
  const render=async (note)=>{
    const name=save.hsName||'';
    ui(`<div class="modal"><div class="panel hs-panel"><h3>🏆 Highscore</h3>
    <div class="sub">Felles toppliste for testlenken, nettsiden og appen. Hvert resultat vises med kallenavnet. Bare rene runder teller – GUD-modus sendes ikke inn.</div>
    <div class="row" style="justify-content:flex-start;margin:6px 0"><button class="btn sec" id="hsSwitch">Bytt spiller</button><button class="btn sec" id="hsNew">Ny spiller</button></div>
    <label class="hslabel">Kallenavn <input id="hsName" maxlength="${(window.OyaHS&&OyaHS.NAME_MAX)||16}" value="${String(name).replace(/"/g,'&quot;')}" placeholder="Ditt navn"></label>
    <div class="row"><button class="btn" id="hsSave">Lagre og send ▶</button><button class="btn sec" id="hsDel">Slett min score</button></div>
    <div class="hsstatus" id="hsStatus">${note||'Henter lista…'}</div>
    <div class="hsme" id="hsMe"></div>
    <div class="hstable" id="hsTable"></div>
    </div></div>`);
    on('#hsSave',async ()=>{
      const chk=OyaHS.cleanName($('#hsName').value);
      if(chk.err){ SFX.bump(); $('#hsStatus').textContent=OyaHS.errText(chk.err); return; }
      save.hsName=chk.name; persist(); SFX.tap();
      $('#hsStatus').textContent='Sender…';
      const r=await OyaHS.enqueue();
      if(!r||!r.ok){ $('#hsStatus').textContent=OyaHS.errText(r&&r.err); if(r&&r.err==='net'||r&&r.err==='offline') $('#hsStatus').textContent='Ingen nett. Poengene ligger i kø og sendes senere.'; return; }
      await fillBoard('Lagret! Du er nr. '+r.rank+' med '+r.score+' poeng.');
    });
    on('#hsSwitch',()=>players(highscore)); on('#hsNew',()=>players(highscore));
    on('#hsDel',async ()=>{
      if(!confirm('Slette kallenavn og poeng fra den felles lista? Fremgangen i spillet blir værende på enheten.')) return;
      const r=await OyaHS.del();
      save.hsName=null; persist();
      await fillBoard(r&&r.ok?'Score slettet fra lista.':'Vi fikk ikke slettet akkurat nå.');
    });
    on('#hsName',()=>{});
    await fillBoard(note);
  };
  const fillBoard=async (note)=>{
    const st=$('#hsStatus'), me=$('#hsMe'), tb=$('#hsTable');
    if(!st) return;
    st.textContent=note||'Henter lista…';
    const d=await OyaHS.board();
    if(!d||!d.ok){ st.textContent=OyaHS.errText(d&&d.err||'net'); return; }
    if(save.hsQueue) st.textContent=(note?note+' ':'')+'Poeng ligger i kø og sendes når nettet er tilbake.';
    else st.textContent=note||(d.total?`${d.total} spillere på lista.`:'Ingen på lista ennå. Vær den første!');
    if(d.me){
      const days=d.me.dayBest||{};
      const chips=Object.keys(days).sort((a,b)=>+a-+b).map(k=>`<span>Dag ${k}: ${days[k]}</span>`).join('');
      me.innerHTML=`<div class="hsmebox"><b>Du er nr. ${d.me.rank}</b> · ${d.me.score} poeng · ⭐ ${d.me.stars} · ${d.me.days} dager${chips?`<div class="hsdays">${chips}</div>`:''}</div>`;
    } else me.innerHTML=`<div class="hsmebox">Skriv kallenavnet ditt for å sende poeng. Navnet vises på alle resultater. Poeng teller fra beste rene runde på hver bane.</div>`;
    const rows=(d.top||[]).map(p=>`<div class="hsrow ${p.me?'me':''}"><span class="r">${p.rank}</span><span class="n">${esc(p.name)}</span><span class="s">${p.score}</span><span class="st">⭐ ${p.stars}</span></div>`).join('');
    tb.innerHTML=`<div class="hsrow head"><span class="r">#</span><span class="n">Navn</span><span class="s">Poeng</span><span class="st">Stjerner</span></div>${rows||'<div class="sub">Lista er tom.</div>'}`;
  };
  const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  render();
}

/* ---------- boot ---------- */
if(window.OyaHS){ OyaHS.migrate(); OyaHS.flush(); }
if(Q.has('alle')){ save.unlockAll=true; persist(); }
if(Q.has('dag2')){ save.unlockDay2=true; persist(); }
if(Q.has('dag')){ const n=+Q.get('dag')||0; if(n>=1){ save.unlockDay=Math.max(save.unlockDay||0,n); persist(); } }
if(Q.has('gud')){ save.gud=true; save.seenGud=true; persist(); }
const PLAY=Q.get('play');
if(REPLAY){ save.trade=Q.get('trade')||save.trade||'el'; save.seenCtrl=true; const i=LEVELS.findIndex(l=>l.id===REPLAY); window.__replay={result:'running'}; startLevel(Math.max(0,i)); }
else if(PLAY){ save.trade=Q.get('trade')||save.trade||'el'; save.seenCtrl=true; if(!save.trade) save.trade='el'; const i=LEVELS.findIndex(l=>l.id===PLAY); startLevel(Math.max(0,i)); }
else if(Q.has('dag')){ if(!save.trade) save.trade='el'; worldMap(+Q.get('dag')||1); }
else if(Q.has('alle')){ if(!save.trade) save.trade='el'; worldMap(); }
else if(Q.has('dag2')){ if(!save.trade) save.trade='el'; worldMap(2); }
else title();
addEventListener('resize',()=>{ if(!G&&$('.map')) worldMap(); });
addEventListener('pageshow',e=>{ if(e.persisted&&!G) location.reload(); });
window.__oya={get G(){return G;},LEVELS,day2open,dayOpen,worldMap,preLevel,startLevel,keys,inp,gudOn,setGud,showEnding,highscore,players,switchTo,createPlayer,removePlayer,get save(){return save;},get profiles(){return profiles;}};
})();
