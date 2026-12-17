import './p54-confirm.mjs';
import {mount as daily} from './p48-daily.mjs';
import {mount as dashboard} from './p49-dashboard.mjs';
import {mount as journal} from './p50-journal.mjs';
import {mount as exercises} from './p51-exercises.mjs';
import {mount as reader} from './p52-reader.mjs';
import {mount as groups} from './p53-circles.mjs';
import {unlock,lock} from './p47-vault.mjs';
import {mount as month} from './p21-month.mjs';
import {mount as library} from './p24-library.mjs';
import {mount as personalSpace} from './p30-personal.mjs';
import {mount as academy} from './p36-academy.mjs';
import {mount as community} from './p40-branco.mjs';
import {mount as account} from './p43-account.mjs';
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
 lock();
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
 const show=root=>{dispose=mount(root)};
 if(privateIds.includes(i))unlock(box,root=>inside(root,i));else show(box);
}
const app=document.getElementById('app');
const pref='beway366.home.shortcuts.v1';
const primary=[8,15,16,9,10,11,12,13,17,18,19,20];
const slugs=['date','passi','soglia','bozza','consenso-prova','prezzi','ruolo','media','tappe','volumi','spazio','studio','incontri','account','preferenze','giornata','riepilogo','diario-online','esercizi','lettura','cerchi'];
tools.push(['Cerca una tappa',month],['Libri e segnalibri',library],['Spazio personale',personalSpace],['Schede e ripassi',academy],['Agenda del Branco',community],['Account e assistente',account],['Personalizza Oggi',preferences]);
tools.push(['Il mio giorno',daily],['Riepilogo privato',dashboard],['Diario online',journal],['Esercizi sui volumi',exercises],['Leggi e ascolta',reader],['Cerchi e iniziative',groups]);
const privateIds=[16,15,10,9,19,11,18,12,20];
function inside(root,initial){
 const nav=document.createElement('select');nav.className='bw-switch';nav.setAttribute('aria-label','Cambia strumento privato');
 for(const id of privateIds)nav.add(new Option(tools[id][0],slugs[id]));
 root.before(nav);
 const go=slug=>{
  const id=slugs.indexOf(slug);
  if(!root.isConnected||!privateIds.includes(id))return;
  dispose?.();dispose=undefined;root.replaceChildren();
  nav.value=slug;dialog.querySelector('h2').textContent=tools[id][0];
  const child=document.createElement('div');root.append(child);
  dispose=tools[id][1](child,go);dialog.scrollTop=0;
 };
 nav.onchange=()=>go(nav.value);go(slugs[initial]);
}
function readPref(){
 try{const p=JSON.parse(localStorage.getItem(pref));if(Array.isArray(p)&&p.length<=3&&p.every(i=>primary.includes(i)))return [...new Set(p)]}catch{}
 return [8,15,16]
}
function preferences(root){
 root.innerHTML='<form class="bw-lock"><p>Scegli fino a tre scorciatoie per questo browser. Puoi anche nasconderle tutte.</p><div></div><p role="status"></p><button>Salva preferenze</button> <button type="button">Ripristina</button></form>';
 const form=root.querySelector('form'),out=form.querySelector('[role=status]');
 for(const id of primary){
  const label=document.createElement('label'),input=document.createElement('input');
  input.type='checkbox';input.value=id;input.checked=readPref().includes(id);label.append(input,' '+tools[id][0]);form.querySelector('div').append(label)
 }
 const commit=ids=>{
  try{localStorage.setItem(pref,JSON.stringify(ids));install(true);out.textContent='Preferenze salvate sul dispositivo.'}
  catch{out.textContent='Memoria non disponibile. Riprova.'}
 };
 form.onsubmit=e=>{e.preventDefault();const ids=[...form.querySelectorAll('input:checked')].map(x=>Number(x.value));if(ids.length>3){out.textContent='Scegli al massimo tre voci.';return}commit(ids)};
 form.querySelector('[type=button]').onclick=()=>{commit([8,15,16]);for(const x of form.querySelectorAll('input'))x.checked=readPref().includes(+x.value)}
}
const routes={oggi:primary,biblioteca:[9,19,7],giorno:[15,17],calendario:[8,0],sentiero:[8],pratiche:[10,1],diario:[17,10,15],academy:[11,18,2],branco:[12,20,3],profilo:[13,16,14,5,4,6],onboarding:[14],laboratorio:[10,11]};
function install(force=false){
 const route=location.hash.slice(1).split('/')[0]||'percorso';
 const old=app.querySelector('#bw17-entry');
 if(!force&&old?.dataset.route===route)return;
 old?.remove();
 if(!Object.hasOwn(routes,route))return;
 const section=document.createElement('section');section.id='bw17-entry';section.dataset.route=route;
 const home=route==='oggi';
 section.innerHTML='<div></div>';
 const shortcuts=home?readPref():routes[route];
 function add(parent,i){
  const b=document.createElement('button');b.type='button';b.dataset.tool=slugs[i];b.textContent=tools[i][0];b.onclick=()=>openTool(i);parent.append(b)
 }
 shortcuts.forEach(i=>add(section.firstChild,i));
 if(home){
  const more=document.createElement('details');more.innerHTML='<summary>Tutti gli strumenti</summary><div></div>';
  for(const id of [...primary,14,0,1,2,3,4,5,6,7])if(!shortcuts.includes(id))add(more.lastChild,id);
  section.append(more)
 }
 if(home||route==='diario'||route==='branco'||route==='giorno')app.prepend(section);else app.append(section)
}
function deep(){
 install();
 const [route,slot,target]=location.hash.slice(1).split('/');
 if(route==='oggi'&&slot==='apri'&&slugs.includes(target))openTool(slugs.indexOf(target))
}
if(app){
 new MutationObserver(()=>install()).observe(app,{childList:true});
 window.addEventListener('hashchange',deep);
 window.addEventListener('storage',e=>{if(e.key===pref)install(true)});
 deep()
}
