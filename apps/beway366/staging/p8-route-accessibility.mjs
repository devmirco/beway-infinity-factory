/* BEWAY P8: additive route accessibility enhancement. Does not touch 3D or private data. */
(()=>{
'use strict';
const targets=new Set(['oggi','percorso','diario','branco','profilo','sentiero','academy','biblioteca','calendario','pratiche','laboratorio','respiro','abbonamento','onboarding']);
let previous='';
function install(){
 const app=document.getElementById('app');
 if(!app)return;
 const skip=document.querySelector('a.skip-link');
 if(skip&&!skip.dataset.bwFixed){
  skip.dataset.bwFixed='true';
  skip.addEventListener('click',event=>{
   event.preventDefault();
   const main=document.getElementById('main-content')||app;
   main.tabIndex=-1;main.focus();main.scrollIntoView({block:'start'});
  });
 }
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