/* Øya – deterministic platformer physics (shared by game and verifier) */
(function(root){
const TS=32;
const PH={g:0.56,gRel:2.3,maxFall:12,jumpV:11.4,run:3.7,acc:0.5,dec:0.6,air:0.34,airDec:0.1,iceAcc:0.08,iceDec:0.025,gripAcc:0.3,gripDec:0.28,coyote:7,buffer:7,spring:16.5,pw:22,ph:40,phCrouch:24};
const SOLID='#IXSTn';
const TAU=Math.PI*2;

function parse(def){
  const rows=def.map, H=rows.length, Wd=Math.max(...rows.map(r=>r.length));
  const W={def,w:Wd,h:H,t:[],tags:[],gold:[],cps:[],nodes:[],vents:[],gas:[],drops:[],gulls:[],drums:[],movers:[],signs:[],lamps:[],patrols:[],planners:[],jt:[],tacos:[],docs:[],boss:null,bnode:new Map(),flag:null,start:null,wind:def.wind||null,dark:!!def.dark,sea:!!def.sea,aurora:def.aurora||null,whiteout:!!def.whiteout,sparks:[],hooks:[],loose:[]};
  for(let r=0;r<H;r++) W.t.push(rows[r].padEnd(Wd,'.').split(''));
  const at=(c,r)=>(r>=0&&r<H&&c>=0&&c<Wd)?W.t[r][c]:'#';
  let signI=0;
  for(let r=0;r<H;r++) for(let c=0;c<Wd;c++){
    const ch=W.t[r][c], cx=c*TS+16, by=(r+1)*TS;
    const clr=()=>W.t[r][c]='.';
    switch(ch){
      case 'o': W.tags.push({x:cx,y:r*TS+16}); clr(); break;
      case 'G': W.gold.push({x:cx,y:r*TS+16}); clr(); break;
      case 'C': W.cps.push({x:cx,y:by}); clr(); break;
      case 'F': W.flag={x:cx,y:by}; clr(); break;
      case 'P': W.start={x:cx,y:by}; clr(); break;
      case 'A': W.nodes.push({c,r,x:cx,y:by}); clr(); break;
      case 'N': W.signs.push({x:cx,y:by,i:signI++}); clr(); break;
      case 'l': W.lamps.push({x:cx,y:by}); clr(); break;
      case 'g': W.gas.push({c,r,x:c*TS,y:r*TS}); clr(); break;
      case 'S': W.vents.push({c,r,x:c*TS,y:r*TS,off:(c*53)%240}); break;
      case 'D': { let rr=r+1; while(rr<H && !SOLID.includes(at(c,rr)) && at(c,rr)!=='=' && at(c,rr)!=='-') rr++; W.drops.push({x:cx,y0:r*TS+TS,floor:rr*TS,off:(c*37)%180}); clr(); break; }
      case 'Q': W.gulls.push({x0:cx,y0:r*TS+16,R:4*TS,P:240,off:(c*29)%240}); clr(); break;
      case 'K': { let a=c,b=c; while(!SOLID.includes(at(a-1,r)) && SOLID.includes(at(a-1,r+1))) a--; while(!SOLID.includes(at(b+1,r)) && SOLID.includes(at(b+1,r+1))) b++; const P=(b-a)>6?720:360; W.drums.push({minX:a*TS+16,maxX:b*TS+16,y:by,P,off:(c*41)%P}); clr(); break; }
      case 'H': { let a=c,b=c; while(!SOLID.includes(at(a-1,r)) && (SOLID.includes(at(a-1,r+1))||at(a-1,r+1)==='=')) a--; while(!SOLID.includes(at(b+1,r)) && (SOLID.includes(at(b+1,r+1))||at(b+1,r+1)==='=')) b++; W.patrols.push({minX:a*TS+16,maxX:b*TS+16,y:by,P:480,off:(c*31)%480,who:W.patrols.length%2?'hms':'hvo'}); W.t[r][c]=(at(c-1,r)==='z'||at(c+1,r)==='z')?'z':'.'; break; }
      case 'J': W.planners.push({x:cx,y:by,P:240,off:(c*13)%240}); clr(); break;
      case 'j': W.jt.push({x:cx,y:by}); clr(); break;
      case 'U': W.tacos.push({x:cx,y:r*TS+16}); clr(); break;
      case 'Y': W.docs.push({c,r,x:cx,y:r*TS+16}); clr(); break;
      case 'B': W.boss={x:cx,y:by,P:(def.boss&&def.boss.P)||96,v:(def.boss&&def.boss.v)||3.2,range:(def.boss&&def.boss.range||24)*TS,pat:(def.boss&&def.boss.pat)||null}; clr(); break;
      case 'M': { let n=0; while(at(c+1+n,r)==='~'){ W.t[r][c+1+n]='.'; n++; } W.movers.push({x0:c*TS,y0:r*TS,dx:Math.max(0,n+1-3)*TS,dy:0,w:3*TS,P:(n>6?360:240),off:0}); clr(); break; }
      case 'V': { let n=0; while(at(c,r-1-n)==='|'){ W.t[r-1-n][c]='.'; n++; } W.movers.push({x0:c*TS,y0:r*TS,dx:0,dy:-n*TS,w:3*TS,P:240,off:0}); clr(); break; }
      case 'E': W.sparks.push({c,r,x:c*TS,y:r*TS,off:(c*53+r*19)%220,i:W.sparks.length}); clr(); break;
      case 'R': W.hooks.push({x:cx,y0:r*TS,len:3.5*TS,amp:2.6*TS,P:260,off:(c*37)%260}); clr(); break;
      case 'L': W.loose.push({c,r,x:c*TS,y:r*TS}); break;
    }
  }
  for(let r=0;r<H;r++) for(let c=0;c<Wd;c++) if(W.t[r][c]==='b'){ let best=0,bd=1e9; W.nodes.forEach((n,i)=>{const d=Math.abs(n.c-c)+Math.abs(n.r-r)*0.5; if(d<bd){bd=d;best=i;}}); W.bnode.set(r*Wd+c,best); }
  if(def.boss&&def.boss.order){ W.docs=def.boss.order.map(([c,r])=>W.docs.find(d=>d.c===c&&d.r===r)).filter(Boolean); }
  if(!W.start) W.start={x:48,y:12*TS};
  return W;
}
function newState(){ return {nodes:0,steamOff:new Set(),dyn:new Map(),docs:0,sparkOff:new Set(),looseStand:Object.create(null),looseDown:Object.create(null),smashed:new Set()}; }
function docsDone(W,st){ return W.docs.length>0 && st.docs===(1<<W.docs.length)-1; }
function patrolPos(pt,f){ const ph=((f+pt.off)%pt.P)/pt.P; let s,face; const sm=t=>t*t*(3-2*t);
  if(ph<0.38){ s=sm(ph/0.38); face=1; } else if(ph<0.5){ s=1; face=1; } else if(ph<0.88){ s=1-sm((ph-0.5)/0.38); face=-1; } else { s=0; face=-1; }
  return {x:pt.minX+(pt.maxX-pt.minX)*s,face}; }
function plannerMode(pl,f){ return ((f+pl.off)%pl.P)<pl.P/2?'skip':'back'; }
const BOSSPAT=[0,1,0,0,1,1,0,1];
function bossItems(W,f){ const B=W.boss; if(!B) return []; const pat=B.pat||(W.def&&W.def.boss&&W.def.boss.pat)||BOSSPAT; const out=[]; const life=Math.floor(B.range/B.v); const k1=Math.floor(f/B.P); for(let k=k1;k>=0&&(f-k*B.P)<life;k--){ const t=f-k*B.P; if(k<1) continue; const hi=pat[k%pat.length]; out.push({x:B.x-30-t*B.v,y:B.y-(hi?60:13),hi,k}); } return out; }
function tileAt(W,c,r){ return (c<0||c>=W.w)?'#':(r<0||r>=W.h)?'.':W.t[r][c]; }
function solid(W,st,c,r){ if(c<0||c>=W.w) return true; if(r<0||r>=W.h) return false; const ch=W.t[r][c]; if(ch==='X'&&st&&st.smashed&&st.smashed.has(r*W.w+c)) return false; if(SOLID.includes(ch)) return true; if(ch==='b') return !!(st.nodes & (1<<W.bnode.get(r*W.w+c))); if(ch==='W') return !docsDone(W,st); return false; }
function looseDown(st,c,r,f){ const k=r*10000+c; return (st.looseDown[k]||0)>f; }
function oneway(W,st,c,r,f){ if(c<0||c>=W.w||r<0||r>=W.h) return false; const ch=W.t[r][c]; if(ch==='L') return !looseDown(st,c,r,f==null?1e12:f); return ch==='='||ch==='-'||st.dyn.has(r*W.w+c); }
function ease(f,P,off){ return (1-Math.cos(TAU*(((f+off)%P+P)%P)/P))/2; }
function mpos(m,f){ const s=ease(f,m.P,m.off); return {x:m.x0+m.dx*s,y:m.y0+m.dy*s}; }
function steamPhase(v,f){ return (f+v.off)%240; }
function steamOn(v,f){ return steamPhase(v,f)<110; }
function sparkPhase(s,f){ return (f+s.off)%220; }
function sparkOn(s,f,st){ return !(st&&st.sparkOff&&st.sparkOff.has(s.i)) && sparkPhase(s,f)<80; }
function sparkWarn(s,f,st){ if(st&&st.sparkOff&&st.sparkOff.has(s.i)) return false; const ph=sparkPhase(s,f); return ph>=185||(ph<80&&ph<16); }
function hookPos(h,f){ const a=Math.sin(TAU*(((f+h.off)%h.P+h.P)%h.P)/h.P); return {x:h.x+h.amp*a,y:h.y0+h.len,a}; }
function auroraOn(W,f){ return !!W.aurora && (f%W.aurora.P)<W.aurora.on; }
function nearSpark(W,st,p){ for(let i=0;i<W.sparks.length;i++){ const s=W.sparks[i]; if(!st.sparkOff.has(i)&&Math.abs(p.x-(s.x+16))<56&&Math.abs(p.y-(s.y+TS))<52) return i; } return -1; }
function dropY(d,f){ const ph=(f+d.off)%180; if(ph<40) return null; const y=d.y0+(ph-40)*6; return y<d.floor?y:null; }
function gullPos(g,f){ const a=TAU*((f+g.off)%g.P)/g.P; return {x:g.x0+g.R*Math.sin(a),y:g.y0+10*Math.sin(a*2),d:Math.cos(a)}; }
function drumX(d,f){ return d.minX+(d.maxX-d.minX)*ease(f,d.P,d.off); }
function windPhase(W,f){ return W.wind? f%W.wind.P : -1; }
function windOn(W,f){ return !!W.wind && windPhase(W,f)<W.wind.on; }
function newPlayer(W,cp){ const s=cp||W.start; return {x:s.x,y:s.y,vx:0,vy:0,wx:0,ground:false,groundIce:false,mover:-1,co:0,jb:0,face:1,grip:false,air:0,crouch:false,groundSnow:false}; }

function trySmash(W,st,c,r,ev){ if(!st.smashed) st.smashed=new Set(); const ch=tileAt(W,c,r); if(ch==='X'&&!st.smashed.has(r*W.w+c)){ st.smashed.add(r*W.w+c); ev.push({smash:[c,r]}); return true; } return false; }
function step(p,inp,W,f,st){
  const ev=[];
  if(p.mover>=0){ const m=W.movers[p.mover]; const a=mpos(m,f-1), b=mpos(m,f); p.x+=b.x-a.x; p.y+=b.y-a.y; }
  const dir=(inp.r?1:0)-(inp.l?1:0);
  const gud=!!p.gud;
  const ice=p.ground&&p.groundIce&&!gud;
  const sn=p.ground&&p.groundSnow&&!gud;
  const acc=p.ground?(ice?(p.grip?PH.gripAcc:PH.iceAcc):sn?PH.acc*0.35:PH.acc*(gud?1.35:1)):PH.air*(gud?1.8:1);
  const dec=p.ground?(ice?(p.grip?PH.gripDec:PH.iceDec):sn?PH.dec*0.5:PH.dec):PH.airDec;
  const run=gud?PH.run*1.9:sn?PH.run*0.48:PH.run, jumpV=gud?PH.jumpV*1.62:PH.jumpV;
  if(dir){ p.vx+=dir*acc; if(p.vx>run) p.vx=run; if(p.vx<-run) p.vx=-run; p.face=dir; }
  else { if(Math.abs(p.vx)<=dec) p.vx=0; else p.vx-=Math.sign(p.vx)*dec; }
  if(inp.jp) p.jb=PH.buffer; else if(p.jb>0) p.jb--;
  if(p.ground) p.co=PH.coyote; else if(p.co>0) p.co--;
  if(p.jb>0&&p.co>0){ p.vy=-jumpV; p.jb=0; p.co=0; p.ground=false; p.mover=-1; ev.push('jump'); }
  p.vy+=(p.vy<0&&!inp.j)?PH.g*PH.gRel*(gud?0.82:1):PH.g*(gud?0.8:1); if(p.vy>PH.maxFall) p.vy=PH.maxFall;
  const wt=windOn(W,f)?W.wind.force*(gud?0.3:1):0; p.wx+=(wt-p.wx)*0.06;
  if(windOn(W,f)&&W.wind.lift&&!gud) p.vy-=W.wind.lift;
  // auto-crouch under a low ceiling (look ahead so we can enter, not bonk the lintel)
  { const look=p.x+(p.vx+p.wx)+Math.sign(p.face||1)*8;
    const xs=[p.x, look];
    const rt=Math.floor((p.y-PH.ph+1)/TS);
    let hit=false;
    for(const x of xs){ const c0=Math.floor((x-PH.pw/2+1)/TS), c1=Math.floor((x+PH.pw/2-1)/TS);
      for(let c=c0;c<=c1;c++) if(solid(W,st,c,rt)) hit=true; }
    p.crouch=hit; }
  const ph=p.crouch?PH.phCrouch:PH.ph;
  // X
  const dx=p.vx+p.wx; p.x+=dx;
  { const t=p.y-ph+1, b=p.y-1, r0=Math.floor(t/TS), r1=Math.floor(b/TS);
    if(dx>0){ const c=Math.floor((p.x+PH.pw/2)/TS); for(let r=r0;r<=r1;r++) if(solid(W,st,c,r)){ if(gud&&trySmash(W,st,c,r,ev)) continue; p.x=c*TS-PH.pw/2-0.01; p.vx=Math.min(p.vx,0); break; } }
    else if(dx<0){ const c=Math.floor((p.x-PH.pw/2)/TS); for(let r=r0;r<=r1;r++) if(solid(W,st,c,r)){ if(gud&&trySmash(W,st,c,r,ev)) continue; p.x=(c+1)*TS+PH.pw/2+0.01; p.vx=Math.max(p.vx,0); break; } } }
  // Y
  const prevB=p.y, wasGround=p.ground; p.y+=p.vy; p.ground=false; p.groundIce=false; p.mover=-1;
  const c0=Math.floor((p.x-PH.pw/2+1)/TS), c1=Math.floor((p.x+PH.pw/2-1)/TS);
  if(p.vy>=0){
    let land=null, lt=null;
    for(let r=Math.floor((prevB-0.5)/TS); r<=Math.floor(p.y/TS) && land===null; r++){
      if(r*TS < prevB-0.5) continue;
      for(let c=c0;c<=c1;c++){ if(solid(W,st,c,r)||oneway(W,st,c,r,f)){ land=r; lt=tileAt(W,c,r); if(lt==='T') break; } }
    }
    let mv=-1, my=null;
    W.movers.forEach((m,i)=>{ const a=mpos(m,f), q=mpos(m,f-1); if(p.x+PH.pw/2>a.x+2 && p.x-PH.pw/2<a.x+m.w-2 && prevB<=Math.max(a.y,q.y)+1 && p.y>=a.y){ if(my===null||a.y<my){my=a.y;mv=i;} } });
    if(land!==null && (my===null || land*TS<=my)){
      p.y=land*TS;
      if(lt==='T'){ p.vy=-PH.spring; ev.push('spring'); }
      else { if(p.vy>5) ev.push('land'); p.vy=0; p.ground=true; let ice2=false; for(let c=c0;c<=c1;c++) if(tileAt(W,c,land)==='I') ice2=true; p.groundIce=ice2; let snow2=false; for(let c=c0;c<=c1;c++) if(tileAt(W,c,land)==='n') snow2=true; p.groundSnow=snow2;
        if(!gud&&Math.abs(p.vx)<0.85){ for(let c=c0;c<=c1;c++) if(tileAt(W,c,land)==='L'&&!looseDown(st,c,land,f)){ const k=land*10000+c; st.looseStand[k]=(st.looseStand[k]||0)+1; if(st.looseStand[k]>48){ st.looseDown[k]=f+140; st.looseStand[k]=0; ev.push('plankfall'); p.ground=false; p.vy=0.6; } } }
        else { for(let c=c0;c<=c1;c++) if(tileAt(W,c,land)==='L') st.looseStand[land*10000+c]=0; }
      }
    } else if(my!==null){ p.y=my; if(p.vy>5) ev.push('land'); p.vy=0; p.ground=true; p.mover=mv; }
  } else {
    const r=Math.floor((p.y-ph)/TS);
    for(let c=c0;c<=c1;c++) if(solid(W,st,c,r)){ if(gud&&trySmash(W,st,c,r,ev)) continue; p.y=(r+1)*TS+PH.ph; p.vy=0; if(tileAt(W,c,r)==='X') ev.push({bump:[c,r]}); break; }
  }
  p.air=p.ground?0:p.air+1;
  // hazards
  const L=p.x-8,R=p.x+8,T=p.y-34,B=p.y-3;
  const ov=(l,t,r,b)=>R>l&&L<r&&B>t&&T<b;
  let hurt=null;
  if(p.y>W.h*TS+48){ if(gud){ p.vy=-jumpV*1.15; p.y=W.h*TS-4; ev.push('gudbounce'); } else hurt='fall'; }
  if(!gud){
  if(!hurt) for(let i=0;i<W.vents.length;i++){ const v=W.vents[i]; if(!st.steamOff.has(i)&&steamOn(v,f)&&ov(v.x+5,v.y-3*TS+6,v.x+TS-5,v.y)){hurt='steam';break;} }
  if(!hurt) for(const g of W.gas) if(ov(g.x+4,g.y+4,g.x+TS-4,g.y+TS-4)){hurt='gas';break;}
  if(!hurt) for(const d of W.drops){ const y=dropY(d,f); if(y!==null&&ov(d.x-7,y-14,d.x+7,y)){hurt='drop';break;} }
  if(!hurt) for(const g of W.gulls){ const q=gullPos(g,f); if(ov(q.x-12,q.y-7,q.x+12,q.y+7)){hurt='gull';break;} }
  if(!hurt) for(const d of W.drums){ const x=drumX(d,f); if(ov(x-13,d.y-28,x+13,d.y)){hurt='drum';break;} }
  if(!hurt) for(const s of W.sparks){ if(sparkOn(s,f,st)&&ov(s.x+3,s.y+4,s.x+TS-3,s.y+TS-2)){hurt='spark';break;} }
  if(!hurt) for(const h of W.hooks){ const q=hookPos(h,f); if(ov(q.x-14,q.y-16,q.x+14,q.y+14)){hurt='hook';break;} }
  if(!hurt) for(const it of bossItems(W,f)) if(ov(it.x-10,it.y-8,it.x+10,it.y+8)){hurt='action';break;}
  if(!hurt) for(const pt of W.patrols){ const q=patrolPos(pt,f); const tc=Math.floor(p.x/TS), tr=Math.floor((p.y-4)/TS); if(tileAt(W,tc,tr)==='z' && (p.x-q.x)*q.face>0 && Math.abs(p.x-q.x)<7*TS && Math.abs(p.y-pt.y)<2.5*TS){ hurt=pt.who; break; } }
  }
  if(hurt) ev.push({hurt});
  else {
    W.docs.forEach((d,i)=>{ if(!(st.docs&(1<<i)) && st.docs===(1<<i)-1 && Math.abs(d.x-p.x)<22 && d.y>p.y-50 && d.y<p.y+10){ st.docs|=1<<i; ev.push({doc:i}); } });
    for(let i=0;i<W.planners.length;i++){ const pl=W.planners[i]; if(Math.abs(p.x-pl.x)<16 && p.y>pl.y-34 && p.y<=pl.y+2){ const m=plannerMode(pl,f); const t=m==='skip'?(W.jt[i]||W.start):W.start; p.x=t.x; p.y=t.y; p.vx=0; p.vy=0; p.mover=-1; p.ground=false; ev.push({warp:m,i}); break; } }
  }
  W.cps.forEach((c,i)=>{ if(Math.abs(p.x-c.x)<22&&Math.abs(p.y-c.y)<40) ev.push({cp:i}); });
  if(W.flag&&p.x>W.flag.x-12&&Math.abs(p.y-W.flag.y)<3*TS) ev.push('goal');
  return ev;
}
function nearNode(W,st,p){ for(let i=0;i<W.nodes.length;i++){ const n=W.nodes[i]; if(!(st.nodes&(1<<i)) && Math.abs(p.x-n.x)<44 && Math.abs(p.y-n.y)<50) return i; } return -1; }
function nearVent(W,st,p){ for(let i=0;i<W.vents.length;i++){ const v=W.vents[i]; if(!st.steamOff.has(i)&&Math.abs(p.x-(v.x+16))<52&&Math.abs(p.y-(v.y+TS))<50) return i; } return -1; }
const api={patrolPos,plannerMode,bossItems,docsDone,TS,PH,parse,newState,step,solid,oneway,tileAt,mpos,steamOn,steamPhase,dropY,gullPos,drumX,windOn,windPhase,newPlayer,nearNode,nearVent,ease,sparkOn,sparkWarn,sparkPhase,hookPos,auroraOn,nearSpark,looseDown};
if(typeof module!=='undefined') module.exports=api; else root.PHYS=api;
})(this);
