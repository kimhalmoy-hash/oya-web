(() => {
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; };
const wait = ms => new Promise(r=>setTimeout(r,ms));
const IMG = n => (window.OYA_IMG && OYA_IMG[n]) || `../img/${n}.webp`;
function addTags(n){ try{ const k='oya2'; const s=JSON.parse(localStorage.getItem(k)||'null')||{trade:null,perk:'brodder',helmet:0,lv:{},tags:0,sound:true,music:true,seenCtrl:false}; s.tags=(s.tags||0)+n; s.story=s.story||{}; localStorage.setItem(k,JSON.stringify(s)); }catch(e){} }
const SAVE='oya-save-v1';
const STATS=[['s','🦺','Sikkerhet','#3fd68b'],['f','📈','Fremdrift','#5cc8ff'],['k','✅','Kvalitet','#c792ff'],['l','🤝','Lagånd','#ffc94a']];

let P=null; // player state
let store = JSON.parse(localStorage.getItem(SAVE)||'{}');
store.met = store.met||[]; store.badges=store.badges||[]; store.best=store.best||{}; store.sound = store.sound!==false;
const persist=()=>localStorage.setItem(SAVE,JSON.stringify(store));

/* ---------- audio ---------- */
let ac=null;
function tone(f=440,d=.12,type='sine',v=.08,when=0){ if(!store.sound) return; try{ ac=ac||new (window.AudioContext||window.webkitAudioContext)(); const t=ac.currentTime+when; const o=ac.createOscillator(), g=ac.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t+d+.02);}catch(e){} }
const sfx={ tap:()=>tone(660,.05,'triangle',.05), good:()=>{tone(660,.1,'triangle');tone(990,.16,'triangle',.08,.08)}, bad:()=>{tone(200,.18,'sawtooth',.05)}, star:()=>{[523,659,784,1046].forEach((f,i)=>tone(f,.2,'triangle',.08,i*.09))}, meet:()=>{tone(523,.1,'sine',.06);tone(784,.14,'sine',.06,.08)} };

/* ---------- confetti ---------- */
const cv=$('#fxc'), cx=cv.getContext('2d'); let parts=[];
function resize(){ const r=cv.getBoundingClientRect(); cv.width=r.width*devicePixelRatio; cv.height=r.height*devicePixelRatio; }
addEventListener('resize',resize); resize();
function confetti(n=60,y=.35){ const W=cv.width,H=cv.height; const cols=['#ffc94a','#ff8a3d','#3fd68b','#5cc8ff','#fff','#c792ff']; for(let i=0;i<n;i++) parts.push({x:W/2+(Math.random()-.5)*W*.3,y:H*y,vx:(Math.random()-.5)*14*devicePixelRatio,vy:(-Math.random()*12-4)*devicePixelRatio,r:Math.random()*6+3,c:cols[i%cols.length],a:Math.random()*6,life:1}); if(parts.length===n) loop(); }
function loop(){ cx.clearRect(0,0,cv.width,cv.height); parts.forEach(p=>{p.vy+=.45*devicePixelRatio;p.x+=p.vx;p.y+=p.vy;p.a+=.2;p.life-=.012; cx.save();cx.globalAlpha=Math.max(p.life,0);cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=p.c;cx.fillRect(-p.r,-p.r/2,p.r*2*devicePixelRatio/1.5,p.r*devicePixelRatio/1.5);cx.restore();}); parts=parts.filter(p=>p.life>0&&p.y<cv.height+40); if(parts.length) requestAnimationFrame(loop); else cx.clearRect(0,0,cv.width,cv.height); }

/* ---------- background ---------- */
let bgFlip=false;
function setBg(name){ const a=$('#bgA'),b=$('#bgB'); const [on,off]=bgFlip?[a,b]:[b,a]; bgFlip=!bgFlip; on.style.backgroundImage=`url(${IMG(name)})`; on.classList.add('on'); off.classList.remove('on'); $('#backdrop').style.backgroundImage=`url(${IMG(name)})`; }

/* ---------- HUD ---------- */
function drawStats(){ const s=$('#stats'); s.innerHTML=''; STATS.forEach(([k,e,l,c])=>{ const v=P.st[k]; const d=el('div','stat'); d.id='st_'+k; d.innerHTML=`<div class="row"><span>${e}</span><span>${v}</span></div><div class="lbl">${l}</div><div class="bar"><i style="width:${v}%;background:${c}"></i></div>`; s.appendChild(d); }); }
function fx(o){ if(!P) return; const stage=$('#stage').getBoundingClientRect(); let i=0; for(const [k,e,l,c] of STATS){ if(!o[k]) continue; P.st[k]=Math.max(0,Math.min(100,P.st[k]+o[k])); drawStats(); const node=$('#st_'+k); node.classList.remove('pulse'); void node.offsetWidth; node.classList.add('pulse'); const r=node.getBoundingClientRect(); const f=el('div','float',`${o[k]>0?'+':''}${o[k]} ${e}`); f.style.left=(r.left-stage.left+6)+'px'; f.style.top=(r.bottom-stage.top+4+i*4)+'px'; f.style.color=o[k]>0?c:'#ff7b7b'; $('#stage').appendChild(f); setTimeout(()=>f.remove(),1500); i++; } saveProgress(); }
function toast(html){ const t=el('div','toast',html); $('#toasts').appendChild(t); setTimeout(()=>t.remove(),3300); }

/* ---------- text helpers ---------- */
function typeText(node,text){ return new Promise(res=>{ node.textContent=''; let i=0, done=false; const speed=16; const tick=()=>{ if(done) return; i+=2; node.textContent=text.slice(0,i); if(i>=text.length){done=true;res();} else setTimeout(tick,speed); }; tick(); node._skip=()=>{ if(!done){done=true;node.textContent=text;res();} }; }); }
function waitNext(){ return new Promise(res=>{ const b=$('#btnNext'); b.classList.remove('hidden'); const go=(e)=>{ if(e) e.stopPropagation(); sfx.tap(); b.classList.add('hidden'); $('#dlg').onclick=null; b.onclick=null; res(); }; b.onclick=go; $('#dlg').onclick=(e)=>{ if(e.target.closest('.choice,.hint')) return; go(); }; }); }

async function line(who,text){
  const d=$('#dlg'), box=$('#box'), pt=$('#portrait'); d.classList.remove('hidden'); $('#choices').innerHTML=''; $('#btnHint').classList.add('hidden');
  if(who){ const p= who==='me'?{n:P.name,r:P.fag,img:P.img}:PEOPLE[who]; pt.className=''; void pt.offsetWidth; pt.style.backgroundImage=`url(${IMG(p.img)})`; box.classList.remove('nar'); $('#whoName').textContent=p.n; $('#whoRole').textContent=p.r; $('#who').classList.remove('hidden'); }
  else { pt.className='none'; box.classList.add('nar'); $('#who').classList.add('hidden'); }
  const txt=$('#txt'); const typing=typeText(txt,text);
  const skip=()=>txt._skip&&txt._skip(); d.onclick=skip; await typing; d.onclick=null;
  await waitNext();
}

/* ---------- G API ---------- */
const G = {
  async scene(bg,place,time){ $('#dlg').classList.add('hidden'); setBg(bg); const pl=$('#place'); pl.classList.add('hidden'); void pl.offsetWidth; $('#placeName').textContent=place; $('#placeTime').textContent=time||''; pl.classList.remove('hidden'); await wait(900); },
  nar:(t)=>line(null,t),
  say:(who,t)=>line(who,t),
  fx,
  async meet(id){ if(store.met.includes(id)) return; store.met.push(id); persist(); sfx.meet(); const p=PEOPLE[id]; toast(`<img src="${IMG(p.img)}"><div><small>Ny i «Folk på øya»</small>${p.r}</div>`); $('#albumDot').classList.remove('hidden'); },
  async badge(id){ if(!P.badges.includes(id)) P.badges.push(id); if(!store.badges.includes(id)){store.badges.push(id);persist();} const b=BADGES[id]; sfx.star(); confetti(50,.3); toast(`<span class="e">${b.e}</span><div><small>Merke låst opp</small>${b.n}</div>`); saveProgress(); },
  pick(opts,hint){
    return new Promise(res=>{
      const box=$('#choices'); box.innerHTML=''; const hb=$('#btnHint'); $('#btnNext').classList.add('hidden'); $('#dlg').onclick=null;
      if(hint){ hb.classList.remove('hidden'); hb.onclick=(e)=>{ e.stopPropagation(); sfx.tap(); const best=[...box.children].find((b,i)=>!opts[i].bad && !b.disabled); best&&best.classList.add('glow'); $('#txt').textContent='💡 '+hint; }; } else hb.classList.add('hidden');
      const used=new Set();
      const render=()=>{ box.innerHTML=''; opts.forEach((o,i)=>{ const b=el('button','choice',o.t); b.style.animationDelay=(i*70)+'ms'; if(used.has(i)) b.disabled=true; b.onclick=async(e)=>{ e.stopPropagation(); if(b.disabled) return; sfx.tap(); box.innerHTML=''; hb.classList.add('hidden'); if(o.fx) fx(o.fx);
        if(o.bad){ sfx.bad(); $('#box').classList.add('shake'); setTimeout(()=>$('#box').classList.remove('shake'),400); await line(o.bad[0],'✋ '+o.bad[1]); used.add(i); await line(null,'Prøv igjen – hva gjør du?'); render(); if(hint){hb.classList.remove('hidden');} return; }
        sfx.good(); if(o.go) await o.go(); res(o); }; box.appendChild(b); }); };
      render();
    });
  },
  mini:{}
};
window.G=G;

/* ---------- navigation (1.0.3) ---------- */
const NAV=window.OyaNav||{set(){},mount(){},ask(a,y){y();},state(){return{};}};
NAV.mount($('#stage'));
const toMain=()=>{ location.href='../index.html'; };
const LEAVE_STORY='Vil du gå ut av historien? Fremdriften er lagret – du fortsetter fra starten av denne scenen.';
const LEAVE_MINI='Vil du avslutte minispillet? Du får ingen tagger for denne runden.';
let MODE='title';
function navBase(){
  if(MODE==='story') return NAV.set({compact:true, back:()=>{ location.href='index.html'; }, home:toMain, confirm:LEAVE_STORY});
  if(MODE==='arcmini') return NAV.set({compact:true, back:()=>{ location.href='index.html?arcade'; }, home:toMain, confirm:LEAVE_MINI});
  if(MODE==='pick') return NAV.set({back:()=>title(), home:toMain});
  if(MODE==='summary') return NAV.set({back:()=>{ location.href='index.html'; }, home:toMain});
  if(MODE==='arcres') return NAV.set({back:()=>{ closeOverlay(); arcade(); }, home:toMain});
  return NAV.set({back:toMain, home:toMain}); // title, arcade list
}
function infoNav(close){ const b=NAV.state(); NAV.set({compact:b.compact, back:close, backFree:true, home:b.home||toMain, confirm:b.confirm}); }

/* ---------- minigames ---------- */
function overlay(html){ const o=$('#overlay'); o.innerHTML=''; o.classList.remove('hidden'); const p=el('div','panel',html); o.appendChild(p); return p; }
function closeOverlay(){ $('#overlay').classList.add('hidden'); $('#overlay').innerHTML=''; }
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};

G.mini.sja = (cfg)=> new Promise(res=>{
  $('#dlg').classList.add('hidden');
  const p=overlay(`<h3>🧠 ${cfg.title}</h3><p class="lead">${cfg.lead}</p><div class="grid2"></div><div class="fb"></div><div class="row2"><button class="btn sec hb">💡 Tips</button></div>`);
  const g=p.querySelector('.grid2'), fb=p.querySelector('.fb'); let found=0, wrong=0; const need=cfg.items.filter(i=>i.ok).length;
  const items=shuffle(cfg.items);
  items.forEach(it=>{ const b=el('button','hz',it.t); b.onclick=()=>{ if(b.classList.contains('ok')||b.classList.contains('no')) return; if(it.ok){ b.classList.add('ok'); sfx.good(); found++; fb.textContent=`✅ Riktig! ${found} av ${need}`; if(found===need){ fb.textContent='🎉 Alle farene funnet!'; confetti(40,.4); setTimeout(()=>{closeOverlay();res(Math.max(0,1-wrong*.25));},1100);} } else { b.classList.add('no','shake'); sfx.bad(); wrong++; fb.textContent='😄 '+it.w; } }; g.appendChild(b); });
  p.querySelector('.hb').onclick=()=>{ const c=[...g.children].find((b,i)=>items[i].ok && !b.classList.contains('ok')); c&&c.classList.add('glow'); };
});

G.mini.term = ()=> new Promise(res=>{
  $('#dlg').classList.add('hidden');
  const W=[['L1','brun','#7b4a26'],['L2','svart','#151515'],['L3','grå','#8a8f96'],['N','blå','#2f6fd6'],['PE','gul/grønn','repeating-linear-gradient(135deg,#e8d22a 0 6px,#2fa84f 6px 12px)']];
  const p=overlay(`<h3>🔌 Terminering</h3><p class="lead">Rett leder i rett klemme. Den lysende klemmen er neste – velg lederen som hører hjemme der.</p><div class="term"></div><div class="wires"></div><div class="fb"></div><div class="row2"><button class="btn sec hb">💡 Tips</button></div>`);
  const t=p.querySelector('.term'), w=p.querySelector('.wires'), fb=p.querySelector('.fb'); let cur=0, miss=0;
  W.forEach(([k,,c],i)=>{ const s=el('div','slot'+(i===0?' cur':''),`${k}<div class="w" style="background:${c}"></div>`); t.appendChild(s); });
  shuffle(W).forEach(([k,n,c])=>{ const b=el('button','wire',`<i style="background:${c}"></i>${n}`); b.onclick=()=>{ if(b.classList.contains('used')) return; if(k===W[cur][0]){ sfx.good(); b.classList.add('used'); const s=t.children[cur]; s.classList.remove('cur'); s.classList.add('done'); cur++; fb.textContent=['','Fint!','Sånn!','Ryddig!','Nesten ferdig…'][cur]||''; if(cur<W.length) t.children[cur].classList.add('cur'); else { fb.textContent='🎉 Alle ledere på plass!'; confetti(40,.4); setTimeout(()=>{closeOverlay();res(Math.max(0,1-miss*.2));},1000);} } else { sfx.bad(); miss++; b.classList.add('shake'); setTimeout(()=>b.classList.remove('shake'),400); fb.textContent=`Den ${n} lederen hører ikke hjemme i ${W[cur][0]}.`; } }; w.appendChild(b); });
  p.querySelector('.hb').onclick=()=>{ fb.textContent='💡 Huskeregel: L1 brun, L2 svart, L3 grå, N blå, PE (jord) gul/grønn.'; };
});

G.mini.gauge = (cfg)=> new Promise(res=>{
  $('#dlg').classList.add('hidden');
  const p=overlay(`<h3>🎯 ${cfg.title}</h3><p class="lead">${cfg.lead}</p><div class="prog"><i></i><i></i><i></i></div><div class="gauge"><div class="ticks"></div><div class="zone"></div><div class="needle"></div></div><button class="now">Nå!</button><div class="fb"></div>`);
  const zone=p.querySelector('.zone'), nd=p.querySelector('.needle'), fb=p.querySelector('.fb'), dots=p.querySelectorAll('.prog i'), btn=p.querySelector('.now');
  let round=0, hits=0, pos=0, dir=1, z0=0, zw=0, run=true, lock=false; let last=performance.now();
  const setZone=()=>{ zw=[26,20,16][round]; z0=10+Math.random()*(80-zw); zone.style.left=z0+'%'; zone.style.width=zw+'%'; };
  setZone();
  const step=(t)=>{ if(!run) return; const dt=Math.min(40,t-last); last=t; if(!lock){ pos+=dir*dt*.075*(cfg.speed||1)*(1+round*.18); if(pos>100){pos=100;dir=-1;} if(pos<0){pos=0;dir=1;} nd.style.left=pos+'%'; } requestAnimationFrame(step); };
  requestAnimationFrame(step);
  btn.onclick=()=>{ if(lock) return; lock=true; const ok=pos>=z0&&pos<=z0+zw; dots[round].classList.add(ok?'hit':'miss'); if(ok){hits++;sfx.good();fb.textContent=['Perfekt!','Midt i blinken!','Rå kontroll!'][round];} else {sfx.bad();fb.textContent=pos<z0?'Litt for tidlig – vent til nåla er i det grønne.':'Litt for sent – trykk når nåla er i det grønne.'; p.classList.add('shake'); setTimeout(()=>p.classList.remove('shake'),400);} round++;
    setTimeout(()=>{ if(round>=3){ run=false; fb.textContent= hits===3?'🎉 Tre av tre!':`${hits} av 3 – godkjent!`; if(hits===3) confetti(40,.4); setTimeout(()=>{closeOverlay();res(hits/3);},900);} else { setZone(); lock=false; } },650); };
});

G.mini.star = ()=> new Promise(res=>{
  $('#dlg').classList.add('hidden');
  const order=[0,4,2,6,1,5,3,7];
  const p=overlay(`<h3>🔩 Stjernemønster</h3><p class="lead">Trekk boltene i kryss, så pakningen sitter jevnt. Start øverst (1), så rett overfor, og videre på kryss. Følg tallene i hodet!</p><svg class="game" viewBox="0 0 300 300"></svg><div class="fb">Start med bolten øverst.</div><div class="row2"><button class="btn sec hb">💡 Tips</button></div>`);
  const svg=p.querySelector('svg'), fb=p.querySelector('.fb'); let k=0, miss=0;
  svg.innerHTML=`<defs><radialGradient id="fl" cx="50%" cy="45%"><stop offset="0" stop-color="#c9d6e2"/><stop offset="1" stop-color="#6d7f90"/></radialGradient></defs><circle cx="150" cy="150" r="132" fill="url(#fl)" stroke="#2b3a48" stroke-width="4"/><circle cx="150" cy="150" r="70" fill="#0a1828" stroke="#2b3a48" stroke-width="6"/><circle cx="150" cy="150" r="84" fill="none" stroke="#2f3d4a" stroke-width="10" opacity=".6"/>`;
  const bolts=[]; for(let i=0;i<8;i++){ const a=-Math.PI/2+i*Math.PI/4; const x=150+108*Math.cos(a), y=150+108*Math.sin(a); const g=document.createElementNS('http://www.w3.org/2000/svg','g'); g.setAttribute('class','bolt'); g.innerHTML=`<circle class="b" cx="${x}" cy="${y}" r="19"/><text x="${x}" y="${y}"></text>`; svg.appendChild(g); bolts.push(g);
    g.onclick=()=>{ if(g.classList.contains('done')) return; if(i===order[k]){ sfx.good(); g.classList.remove('glow'); g.classList.add('done'); g.querySelector('text').textContent=k+1; k++; fb.textContent=k<8?['','Nå rett overfor!','Så en kvart runde…','…og rett overfor igjen.','Nå mellom de første.','Rett overfor!','Bra rytme!','Siste!'][k]:'🎉 Jevnt og fint trukket!'; if(k===8){confetti(40,.4);setTimeout(()=>{closeOverlay();res(Math.max(0,1-miss*.15));},1000);} } else { sfx.bad(); miss++; g.classList.add('bad'); setTimeout(()=>g.classList.remove('bad'),400); fb.textContent='Ikke den – tenk kryss: rett overfor den forrige, eller en kvart runde videre.'; if(miss%2===0) bolts[order[k]].classList.add('glow'); } }; }
  bolts[0].classList.add('glow');
  p.querySelector('.hb').onclick=()=>{ bolts[order[k]].classList.add('glow'); };
});

G.mini.scaffold = ()=> new Promise(res=>{
  $('#dlg').classList.add('hidden');
  const H=[{x:58,y:110,n:'Stillastag',ok:1,t:'Grønn tag, dato i dag, signert. ✅'},{x:150,y:62,n:'Rekkverk',ok:1,t:'Rekkverk og knelist på plass. ✅'},{x:240,y:146,n:'Fotlist',ok:0,t:'Fotlisten mangler på ytterkanten! Verktøy kan falle ned. ❌'},{x:150,y:196,n:'Planker',ok:1,t:'Plankene ligger tett og er sikret. ✅'}];
  const p=overlay(`<h3>🪜 Stillassjekk</h3><p class="lead">Før du går opp: trykk på de gule ringene og sjekk alt.</p><svg class="game" viewBox="0 0 300 260"></svg><ul class="chk"></ul><div class="act"></div>`);
  const svg=p.querySelector('svg'), chk=p.querySelector('.chk'), act=p.querySelector('.act'); let seen=0;
  svg.innerHTML=`<rect x="0" y="0" width="300" height="260" fill="#0a1828"/><g stroke="#c9d1d9" stroke-width="6" stroke-linecap="round"><line x1="40" y1="250" x2="40" y2="40"/><line x1="260" y1="250" x2="260" y2="40"/><line x1="150" y1="250" x2="150" y2="40"/><line x1="40" y1="70" x2="260" y2="70"/><line x1="40" y1="110" x2="260" y2="110"/><line x1="40" y1="250" x2="260" y2="250"/><line x1="40" y1="250" x2="150" y2="160" opacity=".5"/><line x1="150" y1="250" x2="260" y2="160" opacity=".5"/></g><rect x="36" y="150" width="228" height="12" rx="3" fill="#b07a3c"/><rect x="36" y="162" width="114" height="10" fill="#e3b04b"/><rect x="62" y="100" width="22" height="30" rx="3" fill="#2fa84f" stroke="#fff" stroke-width="2"/><circle cx="73" cy="104" r="3" fill="#fff"/><rect x="120" y="125" width="60" height="22" rx="4" fill="#9aa8b5"/><text x="150" y="140" font-size="11" text-anchor="middle" fill="#0a1828" font-weight="900">ISO-RØR</text>`;
  H.forEach((h,i)=>{ const li=el('li',null,`⬜ ${h.n}`); chk.appendChild(li); const g=document.createElementNS('http://www.w3.org/2000/svg','g'); g.setAttribute('class','hot'); g.innerHTML=`<circle cx="${h.x}" cy="${h.y}" r="20"/>`; svg.appendChild(g);
    g.onclick=()=>{ if(g.classList.contains('seen')) return; g.classList.add('seen',h.ok?'okk':'err'); h.ok?sfx.good():sfx.bad(); li.textContent=(h.ok?'✅ ':'❌ ')+h.n+' – '+h.t.replace(/ [✅❌]$/,''); seen++; if(seen===H.length) decide(); }; });
  function decide(){ act.innerHTML=`<p class="lead" style="margin-top:10px"><b>Fotlisten mangler.</b> Hva gjør du?</p><div style="display:flex;flex-direction:column;gap:8px"><button class="choice a">Stopp, ring stillaslaget og vent til fotlisten er montert</button><button class="choice b">Gå opp likevel – du skal bare være der en time</button><button class="choice c">Monter en fotlist selv</button></div><div class="fb"></div>`;
    const fb=act.querySelector('.fb');
    act.querySelector('.a').onclick=()=>{ sfx.good(); confetti(40,.4); fb.textContent='✋ Riktig! Bare stillaslaget endrer stillaset.'; setTimeout(()=>{closeOverlay();res(true);},1100); };
    act.querySelector('.b').onclick=(e)=>{ sfx.bad(); e.target.disabled=true; fb.textContent='Arvid (HVO): Uten fotlist kan verktøy falle i hodet på noen under. Stopp og ring stillaslaget.'; fx({s:-6}); };
    act.querySelector('.c').onclick=(e)=>{ sfx.bad(); e.target.disabled=true; fb.textContent='Rune: Fin vilje! Men endringer på stillas gjør bare stillaslaget – så taggen fortsatt gjelder.'; }; }
});

G.mini.muster = ()=> new Promise(res=>{
  $('#dlg').classList.add('hidden');
  const p=overlay(`<h3>🌬️ Mønstring</h3><p class="lead">Øvelsen sier gasslekkasje ved ⚠️. Vindpølsa viser at vinden blåser <b>fra nordøst</b>. Gass driver med vinden. Hvilket mønstringspunkt velger du?</p><svg class="game" viewBox="0 0 300 260"></svg><div class="fb"></div><div class="row2"><button class="btn sec hb">💡 Tips</button></div>`);
  const svg=p.querySelector('svg'), fb=p.querySelector('.fb'); let tries=0;
  svg.innerHTML=`<rect width="300" height="260" fill="#163b5c"/><path d="M40,150 C30,90 80,40 150,45 C220,48 275,90 268,150 C262,205 210,235 150,232 C85,230 48,205 40,150Z" fill="#dfe8ef" stroke="#8fa6b8" stroke-width="3"/><g fill="#9fb2c4"><circle cx="110" cy="120" r="20"/><circle cx="150" cy="118" r="20"/><rect x="160" y="150" width="60" height="30" rx="4"/><rect x="100" y="160" width="40" height="24" rx="4"/></g><text x="130" y="150" font-size="26">⚠️</text><defs><marker id="ah" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" refX="8" refY="8" orient="auto"><path d="M0,0 L16,8 L0,16Z" fill="#ff8a3d"/></marker></defs><ellipse cx="105" cy="190" rx="55" ry="26" fill="rgba(255,90,90,.22)" transform="rotate(-40 105 190)"/><line x1="292" y1="10" x2="250" y2="52" stroke="#ff8a3d" stroke-width="5" stroke-dasharray="10 6" marker-end="url(#ah)"/><text x="240" y="22" font-size="11" fill="#fff" font-weight="900" text-anchor="end">Vind fra NØ</text><g transform="translate(22,30)"><text x="0" y="-8" font-size="12" fill="#fff" font-weight="900" text-anchor="middle">N</text><path d="M0,-4 L5,10 L0,6 L-5,10Z" fill="#fff"/></g>`;
  const pts=[{x:215,y:78,n:'A',ok:1,w:'Riktig! Mot vinden – gassen driver bort fra deg.'},{x:72,y:205,n:'B',ok:0,w:'B ligger rett nedenfor i vinden – der driver gassen. Velg et punkt mot vinden.'},{x:85,y:110,n:'C',ok:0,w:'C ligger for nær lekkasjen. Velg et punkt mot vinden.'}];
  pts.forEach(pt=>{ const g=document.createElementNS('http://www.w3.org/2000/svg','g'); g.setAttribute('class','mp'); g.innerHTML=`<circle cx="${pt.x}" cy="${pt.y}" r="17" fill="#3fd68b" stroke="#fff" stroke-width="3"/><text x="${pt.x}" y="${pt.y+6}" font-size="17" font-weight="900" text-anchor="middle" fill="#0b1f33">${pt.n}</text>`; svg.appendChild(g);
    g.onclick=()=>{ tries++; fb.textContent=(pt.ok?'✅ ':'❌ ')+pt.w; if(pt.ok){ sfx.good(); confetti(50,.4); setTimeout(()=>{closeOverlay();res(tries===1);},1200);} else { sfx.bad(); g.style.opacity=.35; } }; });
  p.querySelector('.hb').onclick=()=>{ fb.textContent='💡 Gass følger vinden. Gå mot vinden eller på tvers – aldri med vinden.'; };
});

G.mini.bord = ()=> (window.OyaBord?OyaBord.run({trade:P&&P.trade}):Promise.resolve(1)).then(r=>{ navBase(); return r; });
G.mini.maake = ()=> (window.OyaMaake?OyaMaake.run({}):Promise.resolve(1)).then(r=>{ navBase(); return r; });
G.mini.hjelm = ()=> (window.OyaHjelm?OyaHjelm.run({trade:P&&P.trade}):Promise.resolve(1)).then(r=>{ navBase(); return r; });
G.mini.kran = ()=> (window.OyaKran?OyaKran.run({}):Promise.resolve(1)).then(r=>{ navBase(); return r; });
G.mini.trommel = ()=> (window.OyaTrommel?OyaTrommel.run({}):Promise.resolve(1)).then(r=>{ navBase(); return r; });
G.mini.radio = ()=> (window.OyaRadio?OyaRadio.run({trade:P&&P.trade}):Promise.resolve(1)).then(r=>{ navBase(); return r; });
G.mini.rein = ()=> (window.OyaRein?OyaRein.run({}):Promise.resolve(1)).then(r=>{ navBase(); return r; });
G.mini.milliard = ()=> (window.OyaMilliard?OyaMilliard.run({}):Promise.resolve(1)).then(r=>{ navBase(); return r; });
G.mini.flare = ()=> (window.OyaFlare?OyaFlare.run({}):Promise.resolve(1)).then(r=>{ navBase(); return r; });
G.mini.sluse = ()=> (window.OyaSluse?OyaSluse.run({}):Promise.resolve(1)).then(r=>{ navBase(); return r; });

/* ---------- arcade ---------- */
const QS=new URLSearchParams(location.search);
const ARCADE=QS.has('arcade')||QS.has('belt')||QS.has('bord')||QS.has('maake')||QS.has('hjelm')||QS.has('kran')||QS.has('trommel')||QS.has('radio')||QS.has('rein')||QS.has('sluse')||QS.has('milliard')||QS.has('flare');
let AUTO_BELT=QS.has('belt');
let AUTO_BORD=QS.has('bord');
let AUTO_MAAKE=QS.has('maake');
let AUTO_HJELM=QS.has('hjelm');
let AUTO_KRAN=QS.has('kran');
let AUTO_TROMMEL=QS.has('trommel');
let AUTO_RADIO=QS.has('radio');
let AUTO_REIN=QS.has('rein');
let AUTO_SLUSE=QS.has('sluse');
let AUTO_MILL=QS.has('milliard');
let AUTO_FLARE=QS.has('flare');
const ARC=[
  {id:'flare',e:'🎆',n:'Nyttårsfakkelen (NY)',d:'Nyttårsaften: klatre opp i flaren med installasjonslederen, hold deg fast i vindkastene og tenn fyrverkeriet på toppen.',run:()=>window.OyaFlare?OyaFlare.run({}):Promise.resolve(null)},
  {id:'milliard',e:'🚨',n:'Velkommen til Milliardklubben',d:'Åtte korte oppdrag på anlegget: stopp sveisingen, ikke skjær i habitatet og hold sjefen unna den røde knappen – ellers tripper alt.',run:()=>window.OyaMilliard?OyaMilliard.run({}):Promise.resolve(null)},
  {id:'hjelm',e:'⛑️',n:'Hjelm i vinden',d:'Vindkastene på kaia prøver å rive av deg hjelmen. Sveip mot hvert kast i takt.',run:()=>window.OyaHjelm?OyaHjelm.run({trade:P&&P.trade}):Promise.resolve(null)},
  {id:'kran',e:'🏗️',n:'Kran i kuling',d:'Sett en modul på plass mens vinden svinger lasta. Hold for å fire, vipp eller dra mot svaien.',run:()=>window.OyaKran?OyaKran.run({}):Promise.resolve(null)},
  {id:'trommel',e:'🛞',n:'Kabeltrommelen',d:'Trill den tunge trommelen ned rørgata uten å treffe sperringene.',run:()=>window.OyaTrommel?OyaTrommel.run({}):Promise.resolve(null)},
  {id:'radio',e:'📻',n:'Radiostøyen',d:'Formannen roper i et kor av radioer. Trykk på linja som faktisk er til deg.',run:()=>window.OyaRadio?OyaRadio.run({trade:P&&P.trade}):Promise.resolve(null)},
  {id:'rein',e:'🦌',n:'Reinsdyr på veien',d:'En rein stenger veien. Lokk den bort med Kvikk Lunsj og smett forbi.',run:()=>window.OyaRein?OyaRein.run({}):Promise.resolve(null)},
  {id:'sluse',e:'🪪',n:'Slusa',d:'Gjennom porten med kort, hansker og 17 lommer – før køen bak deg begynner å bjeffe.',run:()=>window.OyaSluse?OyaSluse.run({}):Promise.resolve(null)},
  {id:'maake',e:'🐦',n:'Pass på lompa!',d:'Dra, løp og sving matboksen – måkene stuper etter lompa på vei til kantina.',run:()=>window.OyaMaake?OyaMaake.run({}):Promise.resolve(null)},
  {id:'bord',e:'🚌',n:'Først om bord!',d:'Den evig lange bussekøen: snik og dytt deg fram – uten å bli tatt.',run:()=>window.OyaBord?OyaBord.run({trade:P&&P.trade}):Promise.resolve(null)},
  {id:'belt',e:'🔒',n:'Setebeltet!',d:'Bussen hjem: slapp av – men ikke bli tatt av HVO uten belte.',run:()=>window.OyaBelt?OyaBelt.run({}):Promise.resolve(null)},
  {id:'term',e:'⚡',n:'Terminering',d:'Elektro: riktig leder i riktig klemme.',run:()=>G.mini.term()},
  {id:'meg',e:'📟',n:'Isolasjonsmåling',d:'Elektro: stopp nåla i det grønne.',run:()=>G.mini.gauge({title:'Isolasjonsmåling', lead:'Trykk «Nå!» når nåla står i det grønne feltet. Tre målinger.', label:'MΩ', speed:1.0})},
  {id:'star',e:'🔧',n:'Stjernetrekking',d:'Mek: bolter i riktig rekkefølge.',run:()=>G.mini.star()},
  {id:'mom',e:'🔩',n:'Momenttrekking',d:'Mek: raskere nål – hold tunga rett.',run:()=>G.mini.gauge({title:'Momenttrekking', lead:'Trykk «Nå!» når nåla står i det grønne. Tre runder.', label:'Nm', speed:1.35})},
  {id:'scaf',e:'🪜',n:'Stillas-sjekk',d:'ISO: finn feilen før du går opp.',run:()=>G.mini.scaffold()},
  {id:'kled',e:'🧱',n:'Kledning',d:'ISO: legg platene med riktig overlapp.',run:()=>G.mini.gauge({title:'Kledning med overlapp', lead:'Trykk «Nå!» når platen står over merket. Tre plater.', label:'mm', speed:1.1})},
  {id:'sja',e:'🧠',n:'SJA-jakt',d:'Finn de ekte farene – ikke haiene.',run:()=>G.mini.sja(SJA_CFG[['el','mek','iso'][Math.floor(Math.random()*3)]])},
  {id:'must',e:'🚨',n:'Gassalarm',d:'Velg riktig mønstringsplass.',run:()=>G.mini.muster()}
];
function arcade(){
  MODE='arcade'; navBase(); hideGame(); setBg('bg_storm'); store.arc=store.arc||{}; const s=$('#screen'); s.classList.remove('hidden');
  if(!P) P={trade:'el',name:'Du',fag:'Arcade',img:'p_elektro',formann:'formann_el',st:{s:60,f:50,k:60,l:60},badges:[],scene:0};
  s.innerHTML=`<div class="pick"><h2>🎯 Arcade</h2><p class="sub">Minispill fra fagene. Hvert spill gir tagger til felles premiekasse.</p><div id="cards" class="arc"></div><div class="row2" style="justify-content:center"><button class="btn sec" id="aBack">◀ Hovedmeny</button></div></div>`;
  ARC.forEach((a,i)=>{ const best=store.arc[a.id]||0; const b=el('button','card',`<div class="ae">${a.e}</div><div><div class="r">${'⭐'.repeat(best)}${'☆'.repeat(3-best)}</div><h3>${a.n}</h3><p>${a.d}</p></div>`); b.style.animationDelay=(i*60)+'ms';
    b.onclick=async()=>{ sfx.tap(); s.classList.add('hidden'); MODE='arcmini'; navBase(); let r=await a.run(); MODE='arcres'; navBase(); if(r===null){ closeOverlay(); arcade(); return; } if(typeof r==='boolean') r=r?1:.5; if(typeof r!=='number') r=1; const st=r>=.95?3:r>=.65?2:1; const tags=3+st*3; store.arc[a.id]=Math.max(best,st); persist(); addTags(tags);
      const p=overlay(`<h3 style="text-align:center">${a.e} ${a.n}</h3><div class="stars">${[1,2,3].map(k=>`<span class="${k<=st?'on':''}" style="animation-delay:${k*.2}s">⭐</span>`).join('')}</div><p class="lead" style="text-align:center">+${tags} 🏷️ tagger</p><div class="row2"><button class="btn sec" id="rA">Igjen</button><button class="btn" id="rB">Flere spill</button></div>`);
      sfx.star(); confetti(50,.3);
      p.querySelector('#rA').onclick=()=>{ closeOverlay(); b.onclick(); }; p.querySelector('#rB').onclick=()=>{ closeOverlay(); arcade(); }; };
    $('#cards').appendChild(b); });
  $('#aBack').onclick=()=>{ location.href='../index.html'; };
  if(AUTO_MAAKE){ AUTO_MAAKE=false; const c=[...$('#cards').children][ARC.findIndex(a=>a.id==='maake')]; c&&c.onclick(); }
  if(AUTO_BORD){ AUTO_BORD=false; const c=[...$('#cards').children][ARC.findIndex(a=>a.id==='bord')]; c&&c.onclick(); }
  if(AUTO_BELT){ AUTO_BELT=false; const c=[...$('#cards').children][ARC.findIndex(a=>a.id==='belt')]; c&&c.onclick(); }
  if(AUTO_HJELM){ AUTO_HJELM=false; const c=[...$('#cards').children][ARC.findIndex(a=>a.id==='hjelm')]; c&&c.onclick(); }
  if(AUTO_KRAN){ AUTO_KRAN=false; const c=[...$('#cards').children][ARC.findIndex(a=>a.id==='kran')]; c&&c.onclick(); }
  if(AUTO_TROMMEL){ AUTO_TROMMEL=false; const c=[...$('#cards').children][ARC.findIndex(a=>a.id==='trommel')]; c&&c.onclick(); }
  if(AUTO_RADIO){ AUTO_RADIO=false; const c=[...$('#cards').children][ARC.findIndex(a=>a.id==='radio')]; c&&c.onclick(); }
  if(AUTO_REIN){ AUTO_REIN=false; const c=[...$('#cards').children][ARC.findIndex(a=>a.id==='rein')]; c&&c.onclick(); }
  if(AUTO_MILL){ AUTO_MILL=false; const c=[...$('#cards').children][ARC.findIndex(a=>a.id==='milliard')]; c&&c.onclick(); }
  if(AUTO_FLARE){ AUTO_FLARE=false; const c=[...$('#cards').children][ARC.findIndex(a=>a.id==='flare')]; c&&c.onclick(); }
  if(AUTO_SLUSE){ AUTO_SLUSE=false; const c=[...$('#cards').children][ARC.findIndex(a=>a.id==='sluse')]; c&&c.onclick(); }
}
/* ---------- screens ---------- */
function hideGame(){ $('#hud').classList.add('hidden'); $('#dlg').classList.add('hidden'); $('#place').classList.add('hidden'); }
function title(){
  if(ARCADE) return arcade();
  MODE='title'; navBase(); hideGame(); setBg('bg_title'); const s=$('#screen'); s.classList.remove('hidden');
  const has=store.progress && store.progress.scene<DAY1.length;
  s.innerHTML=`<div class="title"><div class="logo">Øya<span>En rotasjon på Melkøya</span></div><p class="tag">Polarnatt, punchlister og hjertevafler. Velg fag og bli med på det største byggeprosjektet på øya.</p>
  ${has?`<button class="big" id="bCont">Fortsett – ${TRADES[store.progress.trade].fag}</button><button class="big alt" id="bNew">Ny dag</button>`:`<button class="big" id="bNew">Start dagen</button>`}
  <button class="big alt" id="bAlb" style="margin-top:14px">👥 Folk på øya (${store.met.length}/${Object.keys(PEOPLE).length})</button>
  <button class="big alt" id="bMenu" style="margin-top:8px">◀ Hovedmeny</button>
  <p class="small">Versjon ${CFG.version} · Alle personer og firma er oppdiktet · Uoffisielt spill · Laget av HENDTAS</p></div>`;
  $('#bMenu').onclick=()=>{ location.href='../index.html'; };
  $('#bNew').onclick=()=>{ sfx.tap(); pickTrade(); };
  if(has) $('#bCont').onclick=()=>{ sfx.tap(); P=store.progress; start(P.scene); };
  $('#bAlb').onclick=()=>{ sfx.tap(); album(); };
}
function pickTrade(){
  MODE='pick'; navBase();
  const s=$('#screen'); s.innerHTML=`<div class="pick"><h2>Velg fag</h2><p class="sub">Hvem er du på øya?</p><div id="cards"></div><p class="small" style="text-align:center">Du kan spille alle tre – historien endrer seg etter faget.</p></div>`;
  Object.entries(TRADES).forEach(([k,t],i)=>{ const b=el('button','card',`<img src="${IMG(t.img)}" alt=""><div><div class="r">${t.fag}${store.best[k]?' · '+'⭐'.repeat(store.best[k]):''}</div><h3>${t.name}</h3><p>${t.pitch}</p></div>`); b.style.animationDelay=(i*90)+'ms'; b.onclick=()=>{ sfx.good(); P={trade:k,name:t.name,fag:t.fag,img:t.img,formann:t.formann,st:{s:60,f:50,k:60,l:60},badges:[],scene:0}; start(0); }; $('#cards').appendChild(b); });
}
function saveProgress(){ if(P){ store.progress=P; persist(); } }
const T = o => o[P.trade];
async function start(from){
  MODE='story'; navBase();
  $('#screen').innerHTML=''; $('#screen').classList.add('hidden'); $('#hud').classList.remove('hidden'); drawStats();
  for(let i=from;i<DAY1.length;i++){ P.scene=i; saveProgress(); await DAY1[i](G,P,T); }
  P.scene=DAY1.length; saveProgress(); summary();
}
function summary(){
  MODE='summary'; navBase(); hideGame(); setBg('bg_hjem');
  const avg=(P.st.s+P.st.f+P.st.k+P.st.l)/4; const stars= avg>=72?3: avg>=62?2:1;
  store.best[P.trade]=Math.max(store.best[P.trade]||0,stars); delete store.progress; persist();
  const earned=stars*15+P.badges.length*3; addTags(earned);
  const p=overlay(`<h3 style="text-align:center">Dag 1 ferdig! 🎉</h3><p class="lead" style="text-align:center">${P.name} · ${P.fag}</p><div class="stars">${[1,2,3].map(i=>`<span class="${i<=stars?'on':''}" style="animation-delay:${i*.25}s">⭐</span>`).join('')}</div>
   ${STATS.map(([k,e,l])=>`<div class="sumrow"><span>${e} ${l}</span><span>${P.st[k]}</span></div>`).join('')}
   <div class="badges">${P.badges.map(b=>`<span>${BADGES[b].e} ${BADGES[b].n}</span>`).join('')||'<span>Ingen merker ennå</span>'}</div>
   <p class="lead" style="text-align:center">+${earned} 🏷️ tagger til felles premiekasse (hjelmer i plattformspillet)</p><div class="locked">🔒 Dag 2 – Polarnatt og storm<br><small>Kommer i en senere oppdatering: værstans, arbeid i høyden og nordlys etter skift.</small></div>
   <div class="row2"><button class="btn sec" id="sAlb">👥 Folk</button><button class="btn" id="sNew">Spill et annet fag</button></div><div class="row2"><button class="btn sec" id="sMenu">◀ Hovedmeny</button></div>`);
  p.querySelector('#sMenu').onclick=()=>{ location.href='../index.html'; };
  setTimeout(()=>{sfx.star();confetti(90,.25);},300);
  p.querySelector('#sNew').onclick=()=>{ closeOverlay(); title(); pickTrade(); $('#screen').classList.remove('hidden'); };
  p.querySelector('#sAlb').onclick=()=>{ closeOverlay(); album(()=>summary2()); };
  function summary2(){ title(); }
}
function album(back){
  $('#albumDot').classList.add('hidden');
  const ids=Object.keys(PEOPLE);
  const p=overlay(`<h3>👥 Folk på øya</h3><p class="lead">Alle du møter havner her. Trykk på et kort for å lese om rollen. Alle er oppdiktet.</p><div class="album"></div><div class="row2"><button class="btn" id="aClose">Lukk</button></div>`);
  const a=p.querySelector('.album');
  ids.forEach(id=>{ const pp=PEOPLE[id]; const m=store.met.includes(id); const c=el('button','pc'+(m?'':' lock'),`<img src="${IMG(pp.img)}" alt=""><div>${m?pp.n.replace(/ «.*»/,''):'???'}</div><small>${pp.r}</small>`); c.onclick=()=>{ sfx.tap(); if(!m){ c.classList.add('shake'); setTimeout(()=>c.classList.remove('shake'),400); return;} const d=overlay(`<div class="detail"><img src="${IMG(pp.img)}"><div><h3>${pp.n}</h3><div style="color:var(--gold);font-weight:800">${pp.r}</div></div></div><p class="lead">${pp.d}</p><div class="row2"><button class="btn">Tilbake</button></div>`); infoNav(()=>album(back)); d.querySelector('.btn').onclick=()=>album(back); }; a.appendChild(c); });
  const closeAlb=()=>{ closeOverlay(); navBase(); if(back) back(); }; infoNav(closeAlb); p.querySelector('#aClose').onclick=closeAlb;
}
function menu(){
  const p=overlay(`<h3>Meny</h3><div class="menu" style="display:flex;flex-direction:column;gap:8px;margin-top:8px"><button class="btn sec" id="mRes">▶ Fortsett</button><button class="btn sec" id="mSnd">${store.sound?'🔊 Lyd på':'🔇 Lyd av'}</button><button class="btn sec" id="mAlb">👥 Folk på øya</button><button class="btn sec" id="mHome">🏠 Til start (lagres)</button></div><p class="small">Versjon ${CFG.version}. Alle personer er oppdiktet.</p>`);
  const closeM=()=>{ closeOverlay(); navBase(); }; infoNav(closeM); p.querySelector('#mRes').onclick=closeM;
  p.querySelector('#mSnd').onclick=()=>{ store.sound=!store.sound; persist(); menu(); };
  p.querySelector('#mAlb').onclick=()=>album(closeOverlay);
  p.querySelector('#mHome').onclick=()=>{ closeOverlay(); location.reload(); };
}
const busy=()=>!$('#overlay').classList.contains('hidden');
$('#btnMenu').onclick=()=>{ if(busy()) return; sfx.tap(); menu(); };
$('#btnAlbum').onclick=()=>{ if(busy()) return; sfx.tap(); album(closeOverlay); };
// preload
['bg_title','bg_gate','bg_brakke'].forEach(n=>{const i=new Image();i.src=IMG(n);});
title();
})();
