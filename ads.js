/* Øya Android/web: no ads, no consent SDK. */
(function(){ const C=window.OYA_CFG||{}; const cap=()=>window.Capacitor;
const native=()=>!!(cap()&&cap().isNativePlatform&&cap().isNativePlatform());
function openPrivacy(){ const u=C.privacyUrl; if(!u) return; if(native()&&cap().Plugins.Browser){ cap().Plugins.Browser.open({url:u}); return; } window.open(u,'_blank','noopener'); }
window.OyaAds={ available:()=>false, left:()=>0, rewarded:()=>Promise.resolve(false), privacyOptions:()=>Promise.resolve(false), openPrivacy, native, init:()=>Promise.resolve(), privacyUrl:C.privacyUrl, version:C.version };
})();
