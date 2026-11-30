/* Øya – felles navigasjon: ← Tilbake + ⌂ Meny øverst til venstre på alle skjermer, bekreftelse når fremdrift kan gå tapt,
   og Android-tilbakeknappen (Capacitor App) går ett steg tilbake – avslutter bare fra hovedmenyen. */
(function(){
const css=`#oyaNav{position:fixed;z-index:9000;top:calc(env(safe-area-inset-top) + 8px);left:calc(env(safe-area-inset-left) + 8px);display:flex;gap:6px;pointer-events:none}
#oyaNav.in{position:absolute}
#oyaNav button{pointer-events:auto;height:44px;min-width:44px;padding:0 12px;border-radius:14px;border:1px solid rgba(255,255,255,.22);background:rgba(10,24,40,.9);color:#fff;font:900 15px Nunito,system-ui,sans-serif;display:flex;align-items:center;gap:5px;box-shadow:0 4px 12px rgba(0,0,0,.45);cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#oyaNav button:active{transform:scale(.94)}
#oyaNav button b{font-size:19px;line-height:1}
#oyaNav .hidden{display:none}
#oyaNav.cmp button{padding:0;width:44px;justify-content:center}#oyaNav.cmp button span{display:none}
#oyaConfirm{position:fixed;inset:0;z-index:9500;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(3,10,20,.72);font-family:Nunito,system-ui,sans-serif}
#oyaConfirm .p{width:min(380px,100%);background:linear-gradient(180deg,#14324f,#0c2136);border:1px solid rgba(255,255,255,.16);border-radius:22px;padding:18px;text-align:center;color:#fff;box-shadow:0 20px 60px rgba(0,0,0,.6)}
#oyaConfirm h4{margin:0 0 6px;font-size:19px}#oyaConfirm p{margin:0 0 14px;color:#c8d6e3;font-size:14.5px;line-height:1.4}
#oyaConfirm .r{display:flex;gap:8px}#oyaConfirm button{flex:1;padding:13px 8px;border-radius:14px;border:0;font:900 15px Nunito,system-ui,sans-serif;cursor:pointer}
#oyaConfirm .n{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.2)}#oyaConfirm .y{background:#ff8a3d;color:#0b1f33}`;
let st={back:null,home:null,confirm:null}, el=null, cf=null;
function mount(host){
  if(el) return; const s=document.createElement('style'); s.textContent=css; document.head.appendChild(s);
  el=document.createElement('div'); el.id='oyaNav'; if(host&&host!==document.body) el.className='in';
  el.innerHTML='<button id="navBack" aria-label="Tilbake"><b>←</b><span>Tilbake</span></button><button id="navHome" aria-label="Til hovedmenyen"><b>⌂</b><span>Meny</span></button>';
  (host||document.body).appendChild(el);
  el.querySelector('#navBack').addEventListener('click',e=>{ e.stopPropagation(); back(); });
  el.querySelector('#navHome').addEventListener('click',e=>{ e.stopPropagation(); home(); });
  render();
}
function render(){ if(!el) return; el.querySelector('#navBack').classList.toggle('hidden',!st.back); el.querySelector('#navHome').classList.toggle('hidden',!st.home); el.style.display=(st.back||st.home)?'flex':'none'; el.classList.toggle('cmp',!!st.compact); }
/* set({back:fn, home:fn, confirm:'tekst' | null, onAsk:fn (pause), onCancel:fn (resume)}) */
function set(o){ st=Object.assign({back:null,home:null,confirm:null,backFree:false,compact:false,onAsk:null,onCancel:null},o||{}); render(); }
function ask(text,yes){
  closeAsk(); if(st.onAsk) st.onAsk();
  cf=document.createElement('div'); cf.id='oyaConfirm';
  cf.innerHTML=`<div class="p"><h4>Sikker?</h4><p>${text}</p><div class="r"><button class="n">Bli her</button><button class="y">Ja, gå</button></div></div>`;
  document.body.appendChild(cf);
  const onCancel=st.onCancel;
  cf.querySelector('.n').onclick=()=>{ closeAsk(); onCancel&&onCancel(); };
  cf.querySelector('.y').onclick=()=>{ closeAsk(); yes(); };
}
function closeAsk(){ if(cf){ cf.remove(); cf=null; return true; } return false; }
function go(fn,free){ if(!fn) return; (st.confirm&&!free)?ask(st.confirm,fn):fn(); }
function back(){ if(cf){ const c=st.onCancel; closeAsk(); c&&c(); return true; } if(st.back){ go(st.back,st.backFree); return true; } return false; }
function home(){ if(st.home) go(st.home); }
// Android hardware back
try{ const C=window.Capacitor; const A=C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins&&C.Plugins.App;
  if(A){ (A.removeAllListeners?A.removeAllListeners():Promise.resolve()).catch(()=>{}).then(()=>A.addListener('backButton',()=>{ if(!back()) A.exitApp(); })); } }catch(e){}
window.OyaNav={mount,set,ask,back,home,state:()=>st};
})();
