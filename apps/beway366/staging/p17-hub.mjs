import {validateMediaDescriptor} from './p10-verified-player.mjs';
import {assertCalendar366} from './p9-journey-calendar-check.mjs';
import './p8-route-accessibility.mjs';
import {mount as calendar} from './p9-navigator.mjs';
import {mount as personal} from './p11-tools.mjs';
import {previewQuizScore} from './p12-quiz-preview.mjs';
import {mountBranco, mountConsent} from './privacy-tools.mjs';
import {renderSubscriptionOffer} from './p15-billing-presentation.mjs';
import {adminGateLabel} from './p16-admin-guard.mjs';

function quiz(root){
 root.innerHTML=`<p>Calcola quante risposte corrette ti servono per raggiungere il 75%. Questa prova non registra risultati o punti.</p>
 <form><label>Domande totali<input name="total" type="number" min="1" max="10000" required inputmode="numeric"></label>
 <label>Risposte corrette<input name="right" type="number" min="0" required inputmode="numeric"></label>
 <button>Calcola</button> <button type="reset">Azzera</button><p role="status"></p></form>`;
 const form=root.querySelector('form'),{total,right}=form.elements,out=form.querySelector('p');
 form.oninput=()=>{right.max=total.value;out.textContent=''};
 form.onreset=()=>{right.removeAttribute('max');out.textContent=''};
 form.onsubmit=e=>{
  e.preventDefault();
  const score=previewQuizScore(right.valueAsNumber,total.valueAsNumber);
  const gap=Math.ceil(score.total*.75)-score.correct;
  out.textContent=score.percentage.toLocaleString('it-IT',{maximumFractionDigits:3})+'% · '+
    (score.meets_threshold?'Soglia raggiunta nella prova.':gap===1?'Manca una risposta corretta.':'Mancano '+gap+' risposte corrette.');
 };
}
function online(endpoint,show){
 return root=>{
  const ctrl=new AbortController();
  async function load(){
   root.innerHTML='<p role="status">Verifica in corso…</p>';
   const timeout=setTimeout(()=>ctrl.abort(),10000);
   try{
    const response=await fetch('/366/api/v1/'+endpoint,{cache:'no-store',credentials:'same-origin',signal:ctrl.signal,redirect:'error'});
    if(!response.ok)throw Error();
    const data=await response.json();
    if(!ctrl.signal.aborted)show(root,data);
   }catch{
    if(root.isConnected){
     root.innerHTML='<p role="alert">Verifica non disponibile. Controlla la connessione e la sessione.</p><button>Riprova</button>';
     root.querySelector('button').onclick=()=>openTool(endpoint==='catalog'?5:endpoint==='me'?6:7);
    }
   }finally{clearTimeout(timeout)}
  }
  load();
  return ()=>ctrl.abort();
 };
}
const tools=[
 ['Calendario 366',calendar],['Respiro e piccoli passi',personal],['Soglia del quiz',quiz],
 ['Bozza per il Branco',mountBranco],['Prova del consenso AI',mountConsent],
 ['Confronta abbonamenti',online('catalog',renderSubscriptionOffer)],
 ['Verifica ruolo',online('me',(root,data)=>{root.textContent=adminGateLabel(data)})],
 ['Stato dei media',online('journey',(root,data)=>{
  if(data.ok!==true)throw Error();
  assertCalendar366(data.days);
  const verified=data.days.filter(day=>day.media_integrity_status==='verified');
  const ready=verified.filter(day=>{try{validateMediaDescriptor(day);return true}catch{return false}});
  root.textContent=verified.length+' tappe con integrità verificata su 366. '+ready.length+' con descrittore multimediale completo e diritti approvati. La disponibilità dipende dal tuo account.';
 })]
];
const dialog=document.createElement('dialog');
dialog.id='bw17';dialog.setAttribute('aria-labelledby','bw17-title');
dialog.innerHTML='<header><h2 id="bw17-title"></h2><button aria-label="Chiudi strumenti">Chiudi</button></header><div></div>';
document.body.append(dialog);
const body=dialog.querySelector('div');
let dispose;
function clear(){
 dispose?.();dispose=undefined;body.replaceChildren();
}
function close(){clear();dialog.close()}
dialog.querySelector('button').onclick=close;
dialog.oncancel=e=>{e.preventDefault();close()};
window.addEventListener('pagehide',close);
window.addEventListener('hashchange',close);
function openTool(i){
 clear();
 const [title,mount]=tools[i];
 dialog.querySelector('h2').textContent=title;
 const box=document.createElement('div');body.append(box);
 dialog.showModal();dialog.scrollTop=0;
 dispose=mount(box);
}
const app=document.getElementById('app');
function install(){
 const route=(location.hash.slice(1).split('/')[0]||'oggi').toLowerCase();
 const old=app.querySelector('#bw17-entry');
 if(old?.dataset.route===route)return;
 old?.remove();
 const ids={oggi:[0,1,2,3,4,5,6,7],biblioteca:[7],calendario:[0],sentiero:[0],pratiche:[1],diario:[1],academy:[2],branco:[3],profilo:[4,5,6]}[route];
 if(!Array.isArray(ids))return;
 const section=document.createElement('section');
 section.id='bw17-entry';section.dataset.route=route;
 section.innerHTML='<h2>Strumenti</h2><div></div>';
 for(const i of ids){
  const button=document.createElement('button');button.type='button';button.textContent=tools[i][0];
  button.onclick=()=>openTool(i);section.lastChild.append(button);
 }
 if(route==='oggi')app.prepend(section);else app.append(section);
}
if(app){
 new MutationObserver(install).observe(app,{childList:true});
 window.addEventListener('hashchange',install);
 install();
}
