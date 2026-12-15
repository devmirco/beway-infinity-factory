/* BEWAY 366 INFINITY P7 — source-grounded personal path map.
 * Read-only GET /me + GET /journey on the Gemini v0.9.0 API.
 * No inferred purchases, media receipts, day completions, XP or data storage.
 * The 15 known day-volume conflicts remain explicitly unverified.
 */
(()=>{
'use strict';
const API='/366/api/v1',HOST='beway-p7-sentiero';
const ROUTES=new Set(['sentiero','mappa-progressi','tappe']);
const BRANCHES=[null,
 {name:'SENTI',color:'#FF1744',day:'Lunedì'},
 {name:'AGISCI',color:'#FF9100',day:'Martedì'},
 {name:'COMUNICA',color:'#FFEA00',day:'Mercoledì'},
 {name:'VEDI',color:'#00E676',day:'Giovedì'},
 {name:'AMA',color:'#2979FF',day:'Venerdì'},
 {name:'COSTRUISCI',color:'#651FFF',day:'Sabato'},
 {name:'SII',color:'#D500F9',day:'Domenica'}];
const STATE_TEXT={locked:'Bloccata',available:'Disponibile',in_progress:'In corso',completed:'Completata'};
const mk=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=String(text);return x};
let epoch=0;
const panel=()=>document.getElementById(HOST);
async function get(path){
 const r=await fetch(API+path,{method:'GET',headers:{Accept:'application/json'},credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(18000)});
 let obj;try{obj=await r.json()}catch{throw new Error('Risposta del servizio non leggibile.')}
 if(!r.ok||obj?.ok!==true){const e=new Error(obj?.error?.message||'Servizio temporaneamente non disponibile.');e.status=r.status;throw e}
 return obj;
}
function validate(raw){
 if(!raw||!Array.isArray(raw.days)||raw.days.length!==366)throw Error('Il calendario restituito dal server non contiene 366 tappe.');
 const seen=new Set(),volumes=new Map(),days=[];
 for(const x of raw.days){
  const n=Number(x?.day_number),b=Number(x?.branch_id),v=Number(x?.volume_id);
  if(!Number.isInteger(n)||n<1||n>366||seen.has(n)||!Number.isInteger(b)||b<1||b>7||!Number.isInteger(v)||v<1||v>70)throw Error('La numerazione delle tappe non è verificabile.');
  const title=String(x.title??''),volume=String(x.volume_title??'');
  if(!title||title.length>280||!volume||volume.length>280)throw Error('Il catalogo dei titoli non è completo.');
  if(x.server_confirmed!==true&&x.server_confirmed!==false)throw Error('Stato conferma server non valido.');
  if(!Object.hasOwn(STATE_TEXT,x.status))throw Error('Stato della tappa sconosciuto.');
  if(n===366&&(title!=='IL MARE'||x.is_extra_day!==true))throw Error('Il giorno aggiuntivo 366 non è verificabile.');
  if(n!==366&&x.is_extra_day===true)throw Error('Giorno extra fuori posizione.');
  seen.add(n);
  if(!volumes.has(v))volumes.set(v,{branch:b,title:volume});
  const old=volumes.get(v);if(old.branch!==b||old.title!==volume)throw Error('Metadati dei volumi incoerenti.');
  days.push({n,b,v,title,volume,status:x.status,confirmed:x.server_confirmed===true,media:String(x.media_integrity_status||'pending_hash')});
 }
 if(seen.size!==366||volumes.size!==70)throw Error('La struttura dei settanta volumi non è confermata.');
 for(let b=1;b<=7;b++)if([...volumes.values()].filter(v=>v.branch===b).length!==10)throw Error('Struttura 7×10 non confermata.');
 days.sort((x,y)=>x.n-y.n);
 const st=raw.state||{};
 const clamp=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max?n:null;
 return {days,meta:{
  completed:clamp(st.completed_days_count,0,366),
  unlocked:clamp(st.unlocked_max_day,1,366),
  xp:clamp(st.official_xp,0,1000000000)
 }};
}
function link(path,text,cls='p7-button'){const a=mk('a',cls,text);a.href=path;return a}
function note(cls,title,text){const x=mk('section',cls);x.append(mk('strong','',title),mk('p','',text));return x}
function guest(host){host.dataset.mode='guest';host.replaceChildren();
 const root=mk('section','p7-shell');root.append(mk('span','p7-overline','IL TUO SENTIERO · STAGING'),mk('h2','', '366 tappe, un passo per volta.'));
 root.append(mk('p','', 'La mappa personale usa esclusivamente i giorni e gli stati restituiti dal tuo account online. In questa visita non è disponibile una sessione confermata.'));
 root.append(link('#accesso','Accedi al collaudo','p7-button p7-primary'),link('#percorso','Esplora il Bifröst'));
 host.append(root);
}
function fail(host,message){host.dataset.mode='error';host.replaceChildren();
 const root=mk('section','p7-shell');root.setAttribute('role','alert');
 root.append(mk('span','p7-overline','PERCORSO NON VERIFICATO'),mk('h2','', 'La mappa non può essere confermata.'),mk('p','',message));
 const button=mk('button','p7-button p7-primary','Riprova');button.type='button';button.dataset.p7Action='retry';root.append(button);host.append(root);
}
function metrics(view){
 const box=mk('div','p7-metrics');
 for(const [label,val] of [['Tappe confermate dal server',view.meta.completed===null?'—':view.meta.completed+' / 366'],
 ['Ultima tappa sbloccata',view.meta.unlocked===null?'—':String(view.meta.unlocked).padStart(3,'0')],
 ['XP ufficiali',view.meta.xp===null?'—':String(view.meta.xp)]]){
 const x=mk('div','p7-metric');x.append(mk('span','',label),mk('strong','',val));box.append(x);
 }
 return box;
}
function card(d){
 const x=mk('article','p7-day');x.dataset.p7Day=String(d.n);x.dataset.p7Status=d.status;x.style.setProperty('--p7-accent',BRANCHES[d.b].color);
 const top=mk('div','p7-day-top');
 top.append(mk('span','p7-day-no','GIORNO '+String(d.n).padStart(3,'0')),mk('span','p7-day-state',d.confirmed&&d.status==='completed'?'Confermata dal server':STATE_TEXT[d.status]+(d.status==='completed'?' · conferma non attestata':'')));
 x.append(top,mk('h4','',d.title),mk('p','',BRANCHES[d.b].name+' · Volume '+String(d.v).padStart(2,'0')+' · '+d.volume));
 if(d.n===366)x.append(mk('span','p7-extra','IL GIORNO IN PIÙ · 01/01/2028'));
 if(d.media!=='verified')x.append(mk('span','p7-day-warning','Media non verificato per la pubblicazione'));
 x.append(link('#giorno/'+d.n,'Apri la tappa senza sbloccarla','p7-day-link'));
 return x;
}
function render(host){
 const v=host.p7Data;if(!v||!host.isConnected)return;
 host.dataset.mode='authenticated';
 host.replaceChildren();
 const shell=mk('section','p7-shell'),head=mk('div','p7-head'),inner=mk('div');
 inner.append(mk('span','p7-overline','BEWAY 366 · SENTIERO PERSONALE'),mk('h2','', 'La mappa delle tue 366 tappe.'));
 inner.append(mk('p','', 'Stati e titoli letti dal server. I dati personali non vengono memorizzati da questa schermata.'));
 head.append(inner,mk('span','p7-stage','STAGING'));shell.append(head);
 const nav=mk('nav','p7-shortcuts');nav.setAttribute('aria-label','Percorso e strumenti');
 [['#oggi','OGGI'],['#percorso','Bifröst 3D'],['#calendario','Calendario'],['#academy','Academy'],['#diario','Diario']].forEach(([to,label])=>nav.append(link(to,label)));shell.append(nav);
 shell.append(note('p7-warning','Attenzione: mappatura in verifica.','Sono ancora aperti 15 scarti giorno-volume da verificare sugli originali. Una tappa visibile non certifica media, diritti, XP o superamento dei prerequisiti.'));
 shell.append(metrics(v));
 const track=mk('div','p7-overall-track');track.setAttribute('role','progressbar');track.setAttribute('aria-label','Giorni completati confermati dal server');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','366');
 if(v.meta.completed!==null)track.setAttribute('aria-valuenow',String(v.meta.completed));
 const fill=mk('span','p7-overall-fill');fill.style.width=v.meta.completed===null?'0%':(v.meta.completed/366*100).toFixed(2)+'%';track.append(fill);shell.append(track);
 const ctrl=mk('section','p7-controls');
 ctrl.append(mk('h3','', 'Scegli un ramo e consulta le tappe'));
 const branches=mk('div','p7-branches');branches.setAttribute('role','group');branches.setAttribute('aria-label','Ramo da visualizzare');
 for(let b=0;b<=7;b++){
  const label=b===0?'TUTTI':BRANCHES[b].name,button=mk('button','p7-branch'+(v.branch===b?' is-active':''),label);
  button.type='button';button.dataset.p7Branch=String(b);button.setAttribute('aria-pressed',String(v.branch===b));if(b)button.style.setProperty('--p7-accent',BRANCHES[b].color);branches.append(button);
 }
 ctrl.append(branches);
 const row=mk('div','p7-tools');
 const selectBox=mk('label','p7-select-label','Visualizza');
 const select=mk('select','p7-select');select.dataset.p7StatusFilter='true';
 for(const [key,label] of [['all','Tutte le tappe'],['open','Disponibili o in corso'],['confirmed','Confermate dal server'],['extra','Il giorno in più']]){
 const op=mk('option','',label);op.value=key;op.selected=v.filter===key;select.append(op);}
 selectBox.append(select);row.append(selectBox);
 const form=mk('form','p7-jump');form.dataset.p7Jump='true';const label=mk('label','', 'Vai al giorno');label.htmlFor='p7-day-number';
 const inp=mk('input','');inp.id='p7-day-number';inp.name='day';inp.type='number';inp.min='1';inp.max='366';inp.step='1';inp.placeholder='001—366';inp.inputMode='numeric';inp.required=true;
 const go=mk('button','p7-button p7-primary','Apri');go.type='submit';form.append(label,inp,go);row.append(form);ctrl.append(row);shell.append(ctrl);
 const results=v.days.filter(d=>(!v.branch||d.b===v.branch)&&(
 v.filter==='all'||v.filter==='open'&&['available','in_progress'].includes(d.status)||v.filter==='confirmed'&&d.confirmed&&d.status==='completed'||v.filter==='extra'&&d.n===366));
 const perPage=24,maxPage=Math.max(1,Math.ceil(results.length/perPage));v.page=Math.max(0,Math.min(v.page,maxPage-1));
 const header=mk('div','p7-result-head');
 header.append(mk('span','',results.length+' tappe corrispondenti'),mk('span','', 'Pagina '+(v.page+1)+' di '+maxPage));
 shell.append(header);
 const items=mk('div','p7-grid');items.id='p7-map-items';items.setAttribute('aria-label','Tappe dal server');
 for(const d of results.slice(v.page*perPage,(v.page+1)*perPage))items.append(card(d));shell.append(items);
 if(!results.length)shell.append(mk('p','p7-empty','Nessuna tappa corrisponde al filtro. Non vengono creati progressi fittizi.'));
 const pager=mk('div','p7-pager');
 const prev=mk('button','p7-button','Pagina precedente');prev.type='button';prev.dataset.p7Action='prev';prev.disabled=v.page===0;
 const next=mk('button','p7-button','Pagina seguente');next.type='button';next.dataset.p7Action='next';next.disabled=v.page>=maxPage-1;
 pager.append(prev,next);shell.append(pager);
 shell.append(mk('p','p7-foot','BEWAY · dal 2003 · Il passo che salti. La mappa è una lettura personale server-derived; non modifica i dati e non concede sblocchi.'));
 host.append(shell);
}
async function load(host){
 const id=++epoch;
 host.dataset.mode='loading';host.replaceChildren(mk('div','p7-shell','Lettura della sessione e del percorso online…'));
 try{
  const me=await get('/me');if(id!==epoch||!host.isConnected)return;
  if(typeof me.user?.id!=='string'||!me.user.id)throw Error('Identità del server non verificabile.');
  const journey=await get('/journey');if(id!==epoch||!host.isConnected)return;
  host.p7Data={...validate(journey),branch:0,filter:'all',page:0};render(host);
 }catch(e){if(id!==epoch||!host.isConnected)return;if(e.status===401)guest(host);else fail(host,e.message);}
}
function insert(){
 const app=document.getElementById('app'),route=app?.dataset.route;if(!app)return;
 if(ROUTES.has(route)){
  if(app.querySelector('#'+HOST))return;
  const host=mk('section','p7-root');host.id=HOST;host.setAttribute('aria-label','Mappa personale delle 366 tappe');
  app.replaceChildren(host);
  host.addEventListener('click',event=>{
   const target=event.target.closest('button');if(!target||!host.p7Data&&target.dataset.p7Action!=='retry')return;
   if(target.dataset.p7Action==='retry'){void load(host);return}
   const data=host.p7Data;
   if(target.hasAttribute('data-p7-branch')){const b=Number(target.dataset.p7Branch);if(!Number.isInteger(b)||b<0||b>7)return;data.branch=b;data.page=0;render(host);return}
   if(target.dataset.p7Action==='next'){data.page++;render(host);return}
   if(target.dataset.p7Action==='prev'){data.page=Math.max(0,data.page-1);render(host);}
  });
  host.addEventListener('change',event=>{
   if(event.target?.dataset?.p7StatusFilter==='true'&&host.p7Data){
    const value=event.target.value;if(!['all','open','confirmed','extra'].includes(value))return;host.p7Data.filter=value;host.p7Data.page=0;render(host);
   }
  });
  host.addEventListener('submit',event=>{
   if(event.target?.dataset?.p7Jump!=='true')return;
   event.preventDefault();const n=Number(new FormData(event.target).get('day'));
   if(Number.isInteger(n)&&n>=1&&n<=366)location.hash='giorno/'+n;
  });
  void load(host);
 }else if(['oggi','progressi'].includes(route)&&!app.querySelector('#p7-sentiero-entry')){
  const entry=mk('section','p7-entry');entry.id='p7-sentiero-entry';
  entry.append(mk('span','p7-overline','IL SENTIERO 366'));
  entry.append(mk('p','', 'Esplora la mappa dei sette rami e verifica gli stati del percorso letti dal tuo account online.'));
  entry.append(link('#sentiero','Apri la mappa 366','p7-button p7-primary'));app.append(entry);
 }
}
function start(){
 const app=document.getElementById('app');if(!app)return;let queued=false;
 const observer=new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;insert()})});
 observer.observe(app,{childList:true});
 window.addEventListener('hashchange',()=>setTimeout(insert,70));
 insert();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();