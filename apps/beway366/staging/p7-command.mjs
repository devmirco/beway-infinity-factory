/* BEWAY 366 INFINITY P7 — keyboard/mobile navigation, no personal data.
 * CTRL/CMD+K opens a compact native dialog; Escape closes.
 * Searches a fixed approved list of app routes, never user notes or private API.
 */
(()=>{
'use strict';
const ITEMS=[
 ['oggi','OGGI','La giornata e il prossimo passo','casa giornata'],
 ['percorso','PERCORSO','Bifröst 3D e albero','3d albero mobius bifrost'],
 ['diario','DIARIO','Il tuo spazio privato','scrittura'],
 ['branco','BRANCO','Preparazione volontaria, community online non attiva','ascolto'],
 ['profilo','PROFILO','Stato dell’account e accessi','account'],
 ['sentiero','MAPPA 366','Stato delle tappe letto dal server','giorni mappa avanzamento'],
 ['academy','ACADEMY','Sette rami e settanta volumi','formazione'],
 ['calendario','CALENDARIO','Calendario 366 giorni','date'],
 ['biblioteca','BIBLIOTECA','Indice dei contenuti disponibili','libri media'],
 ['pratiche','PRATICHE 1%','Sei strumenti personali','passo abitudini'],
 ['laboratorio','LABORATORIO','Ruota della vita e Maslow','valutazioni'],
 ['respiro','RESPIRO GUIDATO','Un minuto di ritmo 4/6','calma pausa'],
 ['abbonamento','ABBONAMENTO','Prezzi e condizioni, checkout non attivo','pagamenti'],
 ['onboarding','GUIDA INIZIALE','Quattro passi per orientarti','iniziare tutorial']
];
const mk=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=String(text);return x};
let opener=null,dialog=null,input=null,results=null,status=null,jump=null;
function search(){
 if(!dialog?.open)return;
 const q=(input.value||'').trim().toLocaleLowerCase('it-IT').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 results.replaceChildren();
 const filtered=ITEMS.filter(x=>x.slice(1).join(' ').toLocaleLowerCase('it-IT').normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(q));
 for(const [route,title,desc] of filtered){
  const a=mk('a','p7-command-item');a.href='#'+route;a.dataset.p7CommandRoute=route;
  a.append(mk('strong','',title),mk('span','',desc));
  results.append(a);
 }
 if(!filtered.length)results.append(mk('p','p7-command-empty','Nessuna sezione corrispondente. Non vengono cercati contenuti personali.'));
 status.textContent=filtered.length+' sezioni trovate';
}
function close(){if(dialog?.open)dialog.close();}
function open(){
 if(!dialog||dialog.open)return;
 opener=document.activeElement instanceof HTMLElement?document.activeElement:null;
 dialog.showModal();
 input.value='';search();input.focus();
}
function create(){
 if(document.getElementById('p7-command-button'))return;
 const header=document.querySelector('.header-actions');if(!header)return;
 const button=mk('button','p7-command-trigger');button.type='button';button.id='p7-command-button';
 button.setAttribute('aria-label','Apri la navigazione rapida');button.setAttribute('aria-keyshortcuts','Control+K Meta+K');
 button.setAttribute('aria-haspopup','dialog');
 button.append(mk('span','p7-command-icon','⌕'),mk('span','p7-command-trigger-text','ESPLORA'));
 const settings=document.getElementById('quick-settings');
 if(settings&&settings.parentElement===header)header.insertBefore(button,settings);else header.append(button);
 dialog=mk('dialog','p7-command-dialog');dialog.id='p7-command-dialog';dialog.setAttribute('aria-labelledby','p7-command-title');dialog.setAttribute('aria-modal','true');
 const shell=mk('div','p7-command-shell'),head=mk('div','p7-command-head'),text=mk('div');
 text.append(mk('span','p7-command-kicker','BEWAY · NAVIGAZIONE RAPIDA'));
 const title=mk('h2','', 'Dove vuoi andare?');title.id='p7-command-title';text.append(title);
 head.append(text);
 const exit=mk('button','p7-command-close','Chiudi ×');exit.type='button';exit.setAttribute('aria-label','Chiudi la navigazione rapida');exit.dataset.p7CommandClose='true';head.append(exit);shell.append(head);
 const label=mk('label','p7-command-label','Cerca una sezione');label.htmlFor='p7-command-input';shell.append(label);
 input=mk('input','p7-command-input');input.id='p7-command-input';input.type='search';input.autocomplete='off';input.spellcheck=false;input.placeholder='Percorso, Diario, Respiro…';input.setAttribute('aria-controls','p7-command-results');shell.append(input);
 status=mk('p','p7-command-status','');status.id='p7-command-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');shell.append(status);
 results=mk('nav','p7-command-results');results.id='p7-command-results';results.setAttribute('aria-label','Sezioni BEWAY');shell.append(results);
 const foot=mk('form','p7-command-jump');foot.setAttribute('aria-label','Apri una tappa numerata');
 const dayLabel=mk('label','', 'Vai al giorno');dayLabel.htmlFor='p7-command-day';
 jump=mk('input','');jump.id='p7-command-day';jump.type='number';jump.name='day';jump.inputMode='numeric';jump.min='1';jump.max='366';jump.step='1';jump.placeholder='001—366';jump.required=true;
 const go=mk('button','p7-button p7-primary','Apri tappa');go.type='submit';foot.append(dayLabel,jump,go);shell.append(foot);
 shell.append(mk('p','p7-command-foot','Nessuna ricerca viene inviata o memorizzata. Aprire una tappa non la sblocca. Esc per chiudere. Ctrl/⌘ + K per aprire.'));
 dialog.append(shell);document.body.append(dialog);
 button.addEventListener('click',open);
 input.addEventListener('input',search);
 input.addEventListener('keydown',e=>{
  if(e.key!=='Enter')return;
  const first=results.querySelector('a');
  if(!first)return;
  e.preventDefault();const destination=first.getAttribute('href');close();if(destination)location.hash=destination;
 });
 dialog.addEventListener('click',e=>{
  if(e.target.closest('[data-p7-command-close]')){close();return}
  if(e.target.closest('a[data-p7-command-route]'))close();
 });
 foot.addEventListener('submit',e=>{
  e.preventDefault();const n=Number(jump.value);if(!Number.isInteger(n)||n<1||n>366)return;
  close();location.hash='#giorno/'+n;
 });
 dialog.addEventListener('close',()=>{
  if(input)input.value='';
  if(jump)jump.value='';
  if(opener?.isConnected)opener.focus({preventScroll:true});else button.focus({preventScroll:true});
  opener=null;
 });
}
function start(){
 create();
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&dialog?.open){
   event.preventDefault();event.stopPropagation();close();return;
  }
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'&&!event.altKey){
   event.preventDefault();if(dialog?.open)input?.focus();else open();
  }
 },true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();