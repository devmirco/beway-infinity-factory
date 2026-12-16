/* BEWAY P8: additive route accessibility enhancement. Does not touch 3D or private data. */
(()=>{
'use strict';
const targets=new Set(['oggi','percorso','diario','branco','profilo','sentiero','academy','biblioteca','calendario','pratiche','laboratorio','respiro','abbonamento','onboarding']);
let previous='';
function install(){
 const app=document.getElementById('app');
 if(!app)return;
 if(!document.getElementById('beway-skip-link')){
  const a=document.createElement('a');a.id='beway-skip-link';a.href='#beway-main-region';a.textContent='Vai al contenuto principale';
  a.style.cssText='position:fixed;left:8px;top:-100px;z-index:99999;background:#171421;color:#ffea00;padding:12px;border:2px solid #ffea00;border-radius:8px';
  a.addEventListener('focus',()=>a.style.top='8px');a.addEventListener('blur',()=>a.style.top='-100px');
  document.body.prepend(a);
 }
 app.id=app.id||'app';
 app.setAttribute('role','main');
 app.setAttribute('aria-label','Contenuto BEWAY 366');
 const region=document.getElementById('beway-main-region')||document.createElement('span');
 region.id='beway-main-region';region.tabIndex=-1;region.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
 if(!region.isConnected)app.prepend(region);
 if(!document.getElementById('beway-route-status')){
  const status=document.createElement('div');status.id='beway-route-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true');
  status.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
  document.body.append(status);
 }
}
function announce(){
 install();
 const route=(location.hash.slice(1).split('/')[0]||'oggi').toLowerCase();
 if(route===previous||!targets.has(route))return;previous=route;
 const label=route==='sentiero'?'Mappa delle 366 tappe':route.charAt(0).toUpperCase()+route.slice(1);
 const live=document.getElementById('beway-route-status');
 if(live)live.textContent='Sezione '+label;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{install();announce()},{once:true});else{install();announce()}
window.addEventListener('hashchange',announce);
})();