/* Øya – rewarded ad + Google UMP consent (Android/Capacitor only). Web: no ads. */
(function(){
const C=window.OYA_CFG||{};
const cap=()=>window.Capacitor;
const native=()=>!!(C.native&&cap()&&cap().isNativePlatform&&cap().isNativePlatform());
const plug=()=>native()&&cap().Plugins&&cap().Plugins.AdMob;
const DAY_MAX=6, KEY='oya_ads';
function today(){ return new Date().toISOString().slice(0,10); }
function used(){ try{ const o=JSON.parse(localStorage.getItem(KEY)||'{}'); return o.d===today()?o.n:0; }catch(e){ return 0; } }
function bump(){ localStorage.setItem(KEY,JSON.stringify({d:today(),n:used()+1})); }
let ready=null;
function init(){
  if(ready) return ready;
  ready=(async()=>{ const A=plug(); if(!A) throw new Error('no admob');
    await A.initialize({initializeForTesting:!C.registered,tagForChildDirectedTreatment:false,tagForUnderAgeOfConsent:false,maxAdContentRating:'PG'});
    const info=await A.requestConsentInfo({tagForUnderAgeOfConsent:false});
    if(info.isConsentFormAvailable&&String(info.status)==='REQUIRED') await A.showConsentForm();
  })().catch(e=>{ ready=null; throw e; });
  return ready;
}
function rewarded(){
  const A=plug(); if(!A) return Promise.resolve(false);
  return new Promise(res=>{ let got=false, done=false; const hs=[];
    const fin=v=>{ if(done) return; done=true; Promise.all(hs.map(h=>h&&h.remove&&h.remove())).finally(()=>{ if(v) bump(); res(v); }); };
    (async()=>{ await init();
      hs.push(await A.addListener('onRewardedVideoAdReward',()=>{ got=true; }));
      hs.push(await A.addListener('onRewardedVideoAdDismissed',()=>fin(got)));
      hs.push(await A.addListener('onRewardedVideoAdFailedToShow',()=>fin(false)));
      hs.push(await A.addListener('onRewardedVideoAdFailedToLoad',()=>fin(false)));
      await A.prepareRewardVideoAd({adId:C.rewardedUnitId,isTesting:!C.registered});
      await A.showRewardVideoAd();
    })().catch(()=>fin(false));
    setTimeout(()=>{ if(!got) fin(false); },90000);
  });
}
async function privacyOptions(){ const A=plug(); if(!A) return false;
  try{ await init(); const i=await A.requestConsentInfo({tagForUnderAgeOfConsent:false}); if(String(i.privacyOptionsRequirementStatus)!=='REQUIRED') return false; await A.showPrivacyOptionsForm(); return true; }catch(e){ return false; } }
function openPrivacy(){ const u=C.privacyUrl; if(!u) return; if(native()&&cap().Plugins.Browser){ cap().Plugins.Browser.open({url:u}); return; } window.open(u,'_blank','noopener'); }
window.OyaAds={ available:()=>!!plug()&&used()<DAY_MAX, left:()=>DAY_MAX-used(), rewarded, privacyOptions, openPrivacy, native, init,
  privacyUrl:C.privacyUrl, version:C.version||'1.0.0' };
if(plug()) setTimeout(()=>init().catch(()=>{}),1500);
})();
