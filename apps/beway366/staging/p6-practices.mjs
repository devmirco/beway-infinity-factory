/* BEWAY 366 P6 FAST-LANE / frontend owner ChatGPT.
 * This module reuses existing local personal tools; it does not duplicate or
 * transfer their data. No XP, media entitlement, user profile or AI is inferred.
 */
(() => {
 'use strict';
 const ROOT='beway-p6-practices';
 const ROUTES=new Set(['pratiche','passo','microazioni']);
 const ITEMS=[
  {id:'obiettivi',title:'Il mio prossimo gesto 1%',text:'Scegli una microazione concreta da annotare nel tuo spazio personale.',time:'Al tuo ritmo',color:'#FFEA00',groups:['tutti','agire'],privacy:'La scheda originale conserva i dati su questo dispositivo.'},
  {id:'abitudini',title:'Un abitudine da coltivare',text:'Annota una cosa che scegli di ripetere senza obblighi.',time:'Al tuo ritmo',color:'#FF9100',groups:['tutti','agire'],privacy:'La scheda originale conserva i dati su questo dispositivo.'},
  {id:'relazioni',title:'Un gesto di attenzione',text:'Dedica una riflessione a una relazione, senza contattare automaticamente nessuno.',time:'Al tuo ritmo',color:'#2979FF',groups:['tutti','ascoltare'],privacy:'Non vengono inviati messaggi a terze persone.'},
  {id:'respiro',title:'60 secondi di respiro',text:'Un ritmo visivo di 4 secondi di inspirazione e 6 di espirazione, da interrompere quando vuoi.',time:'1 minuto',color:'#D500F9',groups:['tutti','ascoltare'],privacy:'Non registra la tua respirazione né attribuisce punti XP.'},
  {id:'ruota',title:'La Ruota della vita',text:'Valuta liberamente otto aree da zero a dieci sul modulo online dedicato.',time:'8 aree',color:'#00E676',groups:['tutti','osservare'],privacy:'Il modulo online richiede una sessione per salvare sul server; la verifica backend delle chiavi è ancora aperta.'},
  {id:'maslow',title:'I miei bisogni',text:'Osserva cinque livelli soggettivi da zero a dieci nella Piramide di Maslow.',time:'5 livelli',color:'#651FFF',groups:['tutti','osservare'],privacy:'Il modulo online richiede una sessione per salvare sul server; non è una diagnosi.'}
 ];
 const FILTERS=[['tutti','Tutti'],['agire','Agire'],['ascoltare','Ascoltare'],['osservare','Osservare']];
 let selected='tutti';
 const mk=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 function render(host){
  if(!host?.isConnected)return;host.replaceChildren();
  const box=mk('section','p6-shell');
  const head=mk('div','p6-head'),headMain=mk('div');
  headMain.append(mk('span','p6-overline','PRATICHE 1% · PERSONALI'));
  headMain.append(mk('h2','', 'Il tuo prossimo passo.'));
  headMain.append(mk('p','', 'Sei strumenti già presenti nell app: scegli ciò che ti serve oggi. Le scelte di questo filtro restano solo nella pagina.'));
  head.append(headMain,mk('span','p6-stage','STAGING'));box.append(head);
  const links=mk('nav','p6-links');links.setAttribute('aria-label','Raggiungi gli strumenti e il percorso');
  for(const [url,label] of [['#laboratorio','Laboratorio'],['#diario','Diario privato'],['#onboarding','Guida iniziale'],['#percorso','Bifröst 3D']]){const a=mk('a','p6-button',label);a.href=url;links.append(a)}box.append(links);
  const warning=mk('p','p6-warning','Attenzione: Obiettivi, Abitudini e Relazioni sono strumenti locali. Ruota e Maslow hanno anche schede online separate. Questa pagina non sincronizza, non cancella e non condivide automaticamente i tuoi dati.');
  warning.setAttribute('role','note');box.append(warning);
  const tabs=mk('div','p6-filters');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Filtra le pratiche');
  for(const [id,label] of FILTERS){
   const b=mk('button','p6-filter'+(selected===id?' is-selected':''),label);b.type='button';b.dataset.p6Filter=id;b.setAttribute('aria-pressed',String(selected===id));tabs.append(b);
  }box.append(tabs);
  const list=mk('div','p6-practice-grid');list.id='p6-practice-grid';
  list.setAttribute('aria-label','Strumenti e pratiche BEWAY');
  const visible=ITEMS.filter(item=>item.groups.includes(selected));
  for(const item of visible){
   const card=mk('article','p6-practice-card');
   card.dataset.p6Practice=item.id;card.style.setProperty('--p6-accent',item.color);
   card.append(mk('span','p6-overline',item.time));
   card.append(mk('h3','',item.title));
   card.append(mk('p','',item.text));
   const note=mk('p','p6-practice-privacy',item.privacy);card.append(note);
   const a=mk('a','p6-button p6-primary','Apri lo strumento');
   a.href='#'+item.id;a.setAttribute('aria-label','Apri lo strumento '+item.title);
   card.append(a);list.append(card);
  }
  box.append(list);
  const status=mk('p','p6-disclaimer','Le attività personali sono facoltative: non costituiscono valutazioni terapeutiche, non modificano il percorso ufficiale e non conferiscono XP o sblocchi.');
  box.append(status);host.append(box);
  host.dataset.filter=selected;host.dataset.mode='read-only';
 }
 function install(){
  const app=document.getElementById('app'),route=app?.dataset.route;
  if(!app)return;
  if(ROUTES.has(route)){
   if(app.querySelector('#'+ROOT))return;
   selected='tutti';const host=mk('section','p6-root');host.id=ROOT;host.setAttribute('aria-label','Pratiche personali uno per cento');
   app.replaceChildren(host);
   host.addEventListener('click',event=>{
    const button=event.target.closest('[data-p6-filter]');if(!button)return;
    const value=button.dataset.p6Filter;if(!FILTERS.some(f=>f[0]===value))return;
    selected=value;render(host);
   });
   render(host);
  }else if(['oggi','laboratorio'].includes(route)){
   if(app.querySelector('#p6-practices-entry'))return;
   const box=mk('section','p6-entry');box.id='p6-practices-entry';
   box.append(mk('div','p6-entry-heading','IL TUO PASSO 1%'));
   box.append(mk('p','', 'Sei strumenti a portata di mano: obiettivi, abitudini, relazioni, respiro, Ruota e Maslow.'));
   const a=mk('a','p6-button p6-primary','Apri le Pratiche 1%');a.href='#pratiche';box.append(a);app.append(box);
  }
 }
 function start(){
  const app=document.getElementById('app');if(!app)return;let queued=false;
  const observer=new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;install()})});
  observer.observe(app,{childList:true});
  window.addEventListener('hashchange',()=>setTimeout(install,75));
  install();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();