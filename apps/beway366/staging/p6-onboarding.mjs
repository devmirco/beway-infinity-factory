/* BEWAY 366 P6 FAST-LANE / frontend owner ChatGPT.
 * Onboarding is a public orientation, not a fictional signup, payment, or consent flow.
 * GET /me is read-only and no personal preferences are stored anywhere.
 */
(() => {
 'use strict';
 const ROOT='beway-p6-onboarding';
 const ROUTES=new Set(['onboarding','inizia']);
 const STEPS=[
  {kicker:'01 / IL TUO INIZIO',title:'Un passo alla volta.',body:'BEWAY 366 attraversa sette rami e 366 tappe, dal 1 gennaio 2027 al 1 gennaio 2028. Ogni giorno si apre secondo lo stato confermato dal server, non per il semplice tocco sullo schermo.',links:[['#percorso','Esplora il Bifröst 3D'],['#calendario','Calendario 366']]},
  {kicker:'02 / TUTELA DEL TUO SPAZIO',title:'Privato significa scelto da te.',body:'Il Diario online richiede una sessione personale. Alcuni strumenti precedenti salvano invece solo sul dispositivo: la dicitura di salvataggio indica sempre quale modalità usano. Nulla viene inviato al Branco automaticamente.',links:[['#diario','Il mio Diario'],['#laboratorio','Laboratorio personale']]},
  {kicker:'03 / IL PROSSIMO GESTO',title:'Non serve fare tutto.',body:'Puoi osservare come ti senti, scegliere una microazione, dare attenzione a una relazione oppure usare un minuto di respiro guidato. Queste pratiche non assegnano XP e non sostituiscono le verifiche di percorso.',links:[['#pratiche','Esplora le Pratiche 1%'],['#respiro','Respiro guidato']]},
  {kicker:'04 / INSIEME, LIBERAMENTE',title:'Il Branco è una scelta.',body:'La community non è ancora attiva sul server: puoi preparare una bozza privata, ma non pubblicare. L abbonamento prevede accesso unico mensile o annuale e il checkout resta disabilitato finché non sarà verificato.',links:[['#branco','Uno spazio di ascolto'],['#abbonamento','Piani e condizioni']]}
 ];
 let index=0,loadId=0;
 const mk=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 function link(url,label,primary=false){const n=mk('a','p6-button'+(primary?' p6-primary':''),label);n.href=url;return n}
 function render(host){
  if(!host?.isConnected)return;
  host.replaceChildren();
  host.dataset.step=String(index+1);
  const wrap=mk('section','p6-shell');
  const top=mk('div','p6-head');
  const left=mk('div');
  left.append(mk('span','p6-overline','BEWAY 366 · ORIENTAMENTO'));
  left.append(mk('h2','', 'Il tuo percorso, al tuo ritmo.'));
  left.append(mk('p','', 'Quattro indicazioni chiare. Nessuna preferenza raccolta, nessun progresso inventato.'));
  top.append(left,mk('span','p6-stage','STAGING'));
  wrap.append(top);
  const status=mk('p','p6-account-status');
  status.id='p6-session-status';status.setAttribute('role','status');
  status.textContent=host.dataset.accountLabel||'Verifica della sessione in corso…';
  wrap.append(status);
  const bar=mk('div','p6-step-track');
  bar.setAttribute('role','progressbar');bar.setAttribute('aria-label','Guida iniziale');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','4');bar.setAttribute('aria-valuenow',String(index+1));
  const inside=mk('span','p6-step-fill');inside.style.width=((index+1)/4*100)+'%';bar.append(inside);wrap.append(bar);
  const step=STEPS[index];
  const content=mk('section','p6-step');content.append(mk('span','p6-overline',step.kicker),mk('h3','',step.title),mk('p','',step.body));
  const links=mk('nav','p6-links');links.setAttribute('aria-label','Vai alle funzioni BEWAY');
  step.links.forEach((v,i)=>links.append(link(v[0],v[1],i===0)));
  content.append(links);wrap.append(content);
  const controls=mk('div','p6-controls');
  const prev=mk('button','p6-button','Indietro');prev.type='button';prev.dataset.p6Onboard='prev';prev.disabled=index===0;
  const next=mk('button','p6-button p6-primary',index===STEPS.length-1?'Ricominica la guida':'Prosegui');next.type='button';next.dataset.p6Onboard='next';
  controls.append(prev,mk('span','p6-counter',(index+1)+' di 4'),next);wrap.append(controls);
  const note=mk('p','p6-disclaimer','La guida non modifica il tuo account, non avvia pagamenti e non autorizza accessi. Solo i servizi server confermano i diritti e i progressi.');
  wrap.append(note);host.append(wrap);
 }
 async function session(host){
  const token=++loadId;
  try{
   const r=await fetch('/366/api/v1/me',{method:'GET',headers:{Accept:'application/json'},cache:'no-store',credentials:'same-origin',redirect:'error',signal:AbortSignal.timeout(12000)});
   if(!host.isConnected||token!==loadId)return;
   if(r.status===401){host.dataset.accountMode='guest';host.dataset.accountLabel='Visita senza account: puoi esplorare, ma nessun avanzamento è confermato.';render(host);return}
   const data=await r.json();
   if(!r.ok||data?.ok!==true||typeof data.user?.id!=='string'||!data.user.id){throw Error('Stato del servizio non verificabile.')}
   host.dataset.accountMode='authenticated';
   host.dataset.accountLabel='Sessione verificata dal server. I tuoi dati restano nel tuo account.';
   render(host);
  }catch{
   if(!host.isConnected||token!==loadId)return;
   host.dataset.accountMode='unverified';
   host.dataset.accountLabel='Sessione non verificabile. Nessun dato personale o diritto viene presunto.';
   render(host);
  }
 }
 function install(){
  const app=document.getElementById('app'),route=app?.dataset.route;
  if(!app)return;
  if(ROUTES.has(route)){
   if(app.querySelector('#'+ROOT))return;
   index=0;const section=mk('section','p6-root');section.id=ROOT;section.setAttribute('aria-label','Guida iniziale BEWAY 366');
   app.replaceChildren(section);section.addEventListener('click',e=>{
    const button=e.target.closest('[data-p6-onboard]');if(!button)return;
    index=button.dataset.p6Onboard==='prev'?Math.max(0,index-1):(index+1)%STEPS.length;
    render(section);
   });
   render(section);void session(section);
  }else if(['oggi','profilo'].includes(route)){
   if(app.querySelector('#p6-onboarding-entry'))return;
   const box=mk('section','p6-entry');box.id='p6-onboarding-entry';
   box.append(mk('div','p6-entry-heading','NUOVO SU BEWAY?'));
   box.append(mk('p','', 'Scopri il percorso in quattro schermate, senza creare dati o modificare le tue preferenze.'));
   box.append(link('#onboarding','Apri la guida iniziale',true));
   app.append(box);
  }
 }
 function start(){
  const app=document.getElementById('app');if(!app)return;let queued=false;
  const watcher=new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;install()})});
  watcher.observe(app,{childList:true});
  window.addEventListener('hashchange',()=>setTimeout(install,75));
  install();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();