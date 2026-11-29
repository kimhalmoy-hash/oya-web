/* Øya – tilfeldig bane til «Rekk bussen!» (delt med verifiseringen) */
(function(root){
function genRun(seed,nChunks){
  let s=(seed>>>0)||1; const rnd=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
  const H=15, cols=[]; const g=[]; for(let r=0;r<H;r++) g.push([]);
  let c=0; const put=(cc,r,ch)=>{ g[r][cc]=ch; };
  const ground=(a,b,ch)=>{ for(let x=a;x<=b;x++){ for(let r=12;r<H;r++) put(x,r,'#'); if(ch) put(x,12,ch); } };
  const tags=(xs,r)=>xs.forEach(x=>put(x,r,'o'));
  const CH={
    flat(c0){ ground(c0,c0+7); tags([c0+2,c0+4,c0+6],11); return 8; },
    gap(c0){ const w=2+Math.floor(rnd()*2); ground(c0,c0+1); ground(c0+2+w,c0+7); tags([c0+2,c0+3,c0+4].slice(0,w+1),9); return 8; },
    vent(c0){ ground(c0,c0+8); put(c0+4,11,'S'); tags([c0+1,c0+7],11); return 9; },
    steps(c0){ ground(c0,c0+8); for(let r=10;r<12;r++){ put(c0+3,r,'#'); put(c0+4,r,'#'); } for(let r=8;r<12;r++){ put(c0+5,r,'#'); put(c0+6,r,'#'); } tags([c0+3,c0+5,c0+6],r0(9,7)); return 9; },
    drum(c0){ ground(c0,c0+10); put(c0+1,11,'#'); put(c0+10,11,'#'); put(c0+5,11,'K'); tags([c0+3,c0+7],9); return 11; },
    crates(c0){ ground(c0,c0+7); for(let x=c0+3;x<=c0+5;x++) put(x,8,'X'); tags([c0+3,c0+4,c0+5],10); return 8; },
    ice(c0){ ground(c0,c0+9); for(let x=c0+1;x<=c0+8;x++) put(x,12,'I'); tags([c0+2,c0+5,c0+8],11); return 10; },
    spring(c0){ ground(c0,c0+10); put(c0+2,11,'T'); for(let x=c0+4;x<=c0+8;x++) put(x,5,'='); tags([c0+4,c0+5,c0+6,c0+7,c0+8],4); return 11; },
    gull(c0){ ground(c0,c0+9); put(c0+5,8,'Q'); tags([c0+2,c0+8],11); return 10; },
    hvo(c0){ ground(c0,c0+11); put(c0,11,'#'); put(c0+11,11,'#'); for(let x=c0+3;x<=c0+8;x++){ put(x,11,'z'); put(x,8,'='); } put(c0+6,11,'H'); tags([c0+4,c0+6,c0+8],7); return 12; },
    planner(c0){ ground(c0,c0+15); put(c0+5,11,'J'); put(c0+14,11,'j'); tags([c0+9,c0+11],11); return 16; },
    drop(c0){ ground(c0,c0+8); put(c0+4,4,'D'); tags([c0+2,c0+6],11); return 9; },
    mover(c0){ ground(c0,c0+1); ground(c0+8,c0+9); put(c0+2,11,'M'); for(let x=c0+3;x<=c0+7;x++) put(x,11,'~'); tags([c0+4,c0+6],9); return 10; },
    taco(c0){ ground(c0,c0+7); put(c0+4,9,'U'); return 8; }
  };
  function r0(a,b){ return a; }
  const pool=['flat','gap','gap','vent','steps','drum','crates','ice','spring','gull','hvo','planner','drop','mover','mover'];
  ground(0,7); put(0,11,'#'); for(let r=0;r<12;r++) put(0,r,'#'); put(2,11,'P'); c=8;
  const n=nChunks||16; let last=''; let tacoAt=4+Math.floor(rnd()*8);
  for(let i=0;i<n;i++){ let k; do{ k=pool[Math.floor(rnd()*pool.length)]; }while(k===last || (k==='planner'&&i<3)); if(i===tacoAt) k='taco'; last=k; if(i===Math.floor(n/2)){ ground(c,c+2); put(c+1,11,'C'); c+=3; } c+=CH[k](c); }
  ground(c,c+15); put(c+3,11,'F'); for(let r=0;r<12;r++) put(c+15,r,'#'); c+=16;
  const rows=[]; for(let r=0;r<H;r++){ let row=''; for(let x=0;x<c;x++) row+=g[r][x]||'.'; rows.push(row); }
  return rows;
}
if(typeof module!=='undefined') module.exports={genRun}; else root.genRun=genRun;
})(this);
