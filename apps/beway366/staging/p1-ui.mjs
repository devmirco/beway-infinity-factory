/* BEWAY 366 INFINITY - isolated P1 account and evidence UI for staging v0.9.0.
 * All server writes are authenticated and use same-origin HttpOnly cookies + CSRF.
 * Never derive entitlements, progress, or media rights from local state.
 * No secrets, bearer tokens, private notes or passwords in browser storage.
 */
const API = '/366/api/v1';
const NAMES = ['SENTI', 'AGISCI', 'COMUNICA', 'VEDI', 'AMA', 'COSTRUISCI', 'SII'];
const WHEEL = [['salute','Salute'],['relazioni','Relazioni'],['lavoro','Lavoro'],['denaro','Denaro'],['crescita','Crescita personale'],['ambiente','Ambiente'],['svago','Tempo libero'],['senso','Senso e direzione']];
const MASLOW = [['fisiologici','Bisogni fisiologici'],['sicurezza','Sicurezza'],['appartenenza','Appartenenza'],['stima','Stima'],['autorealizzazione','Autorealizzazione']];
const rootId = 'beway-p1-staging-root';
const stage = {me:null,csrf:null,journey:null,day:null,selectedDay:1,tab:'journey',journal:[],wheel:null,maslow:null,assistant:null,consent:null,notice:null,busy:false,loaded:false,epoch:0};
let controller=new AbortController();
const sessions=typeof BroadcastChannel==='function'?new BroadcastChannel('beway-staging-auth-v1'):null;
function forget(){
 controller.abort();controller=new AbortController();
 Object.assign(stage,{me:null,csrf:null,journey:null,day:null,selectedDay:1,tab:'journey',journal:[],wheel:null,maslow:null,assistant:null,consent:null,notice:null,busy:false,loaded:false,epoch:stage.epoch+1});
 ui()?.replaceChildren();
}
function expired(){return Object.assign(new Error('Sessione cambiata. Accedi nuovamente.'),{status:401})}
async function recheck(){
 const fresh=await call('/me');
 if(!fresh.user?.id||fresh.user.id!==stage.me?.user?.id||(fresh.csrf_token||null)!==stage.csrf)throw expired();
}
function showFailure(e){
 if([401,403].includes(e.status)&&anyAuth()){
  forget();stage.loaded=true;flash('Sessione non verificabile. Accedi di nuovo.',true);render();return;
 }
 flash(e.message,true);
}
const html = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n3 = n => String(Number(n)||1).padStart(3,'0');
const safeNum = v => Number.isInteger(Number(v))&&Number(v)>=1&&Number(v)<=366?Number(v):1;
const syntheticEmail = email => /^[a-z0-9._+\-]+@example\.test$/i.test(email);
const anyAuth = () => Boolean(stage.me?.user?.id);
const ui = () => document.getElementById(rootId);
function flag(label,good){return `<span class="p1-flag ${good?'p1-ok':'p1-stop'}">${good?'\u2713':'\u25cb'} ${html(label)}</span>`;}
function flash(message,error=false){stage.notice={message:String(message||'Operazione non riuscita.'),error};const live=ui()?.querySelector('#p1-announcement');if(live){live.textContent=stage.notice.message;live.className='p1-message '+(error?'p1-message-error':'');}}
async function call(path,{method='GET',body}={}){
 const signal=controller.signal;
 const write=!['GET','HEAD'].includes(method);
 if(write&&!['/auth/login','/auth/register'].includes(path)){
  if(!stage.csrf||!anyAuth())throw expired();
  await recheck();
 }
 const headers={'Accept':'application/json'};
 if(body!==undefined)headers['Content-Type']='application/json';
 if(!['GET','HEAD'].includes(method)&&stage.csrf)headers['X-CSRF-Token']=stage.csrf;
 const response=await fetch(API+path,{method,headers,credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(18000)]),body:body===undefined?undefined:JSON.stringify(body)});
 let result;
 try{result=await response.json();}catch{throw new Error('Il server non ha restituito una risposta JSON valida.');}
 signal.throwIfAborted();
 if(!response.ok||result?.ok!==true){
  const e=new Error(result?.error?.message||`Errore servizio HTTP ${response.status}`);
  e.status=response.status;e.code=result?.error?.code;throw e;
 }
 return result;
}
function savedLabel(k){return k==='locked'?'Bloccato':k==='available'?'Disponibile':k==='in_progress'?'In corso':k==='completed'?'Completato dal server':'Da verificare';}
function layoutAnon(){return `<div class="p1-two-col"><form data-p1-form="login" class="p1-card p1-form"><h2>Accedi al tuo account di prova</h2><label>Email di test<input name="email" type="email" autocomplete="username" placeholder="prova@example.test" required></label><label>Password<input name="password" type="password" autocomplete="current-password" minlength="8" required></label><button class="p1-btn p1-primary" type="submit" ${stage.busy?'disabled':''}>Accedi e vai a Oggi</button><button type="submit" class="p1-btn p1-secondary" value="sentiero" ${stage.busy?'disabled':''}>Accedi e apri il percorso</button></form><form data-p1-form="register" class="p1-card p1-form"><h2>Crea un account di test</h2><label>Email sintetica<input name="email" type="email" autocomplete="off" placeholder="test@example.test" pattern="[A-Za-z0-9._+\\-]+@example\\.test" required></label><label>Nome di fantasia<input name="display_name" type="text" autocomplete="off" maxlength="60" placeholder="Esploratore" required></label><label>Password di test<input name="password" type="password" autocomplete="new-password" minlength="10" required></label><label class="p1-confirm"><input name="synthetic" type="checkbox" required><span>Confermo di usare esclusivamente dati di prova e chiedo la registrazione nel database staging.</span></label><button class="p1-btn p1-primary" type="submit" ${stage.busy?'disabled':''}>Registrati per il collaudo</button><p class="p1-small">La registrazione definitiva richiedera l'informativa privacy approvata. Non usare dati veri o password personali.</p></form></div>`;}
function nav(){const tabs=[['journey','Percorso'],['journal','Diario'],['wheel','Ruota'],['maslow','Maslow'],['assistant','Bussola']];return `<div class="p1-tabs" role="tablist" aria-label="Strumenti online">${tabs.map(([k,label])=>`<button role="tab" type="button" class="p1-tab" aria-selected="${stage.tab===k}" data-p1-tab="${k}">${label}</button>`).join('')}</div>`;}
function progressView(){const j=stage.journey;if(!j)return '<p>Caricamento del percorso dal server...</p>';const days=Array.isArray(j.days)?j.days:[];const userState=j.state||{};const selected=days.find(x=>x.day_number===stage.selectedDay);const detail=stage.day&&stage.day.day_number===stage.selectedDay?stage.day:null;return `<section class="p1-card p1-stack"><p class="p1-eyebrow">PERCORSO PERSONALE DAL SERVER</p><h2>366 giorni. Un percorso.</h2><p class="p1-small">Sblocco massimo confermato dal server: <strong>${html(userState.unlocked_max_day??'—')}</strong> / 366. Completamenti verificati: <strong>${html(userState.completed_days_count??'—')}</strong>. XP ufficiali: <strong>${html(userState.official_xp??'—')}</strong>.</p><label for="p1-day">Seleziona una tappa</label><select id="p1-day" data-p1-day="1" class="p1-select">${days.map(d=>`<option value="${safeNum(d.day_number)}" ${d.day_number===stage.selectedDay?'selected':''}>${n3(d.day_number)} \u00b7 ${html(NAMES[d.branch_id-1]||'')} \u00b7 ${html(savedLabel(d.status))}</option>`).join('')}</select><div class="p1-dayinfo"><h3>Giorno ${n3(stage.selectedDay)} \u00b7 ${html(detail?.title||selected?.title||'')}</h3>${flag('Stato: '+savedLabel(detail?.status||selected?.status),detail?.status==='completed')}${flag('Media: '+(detail?.media_integrity_status||selected?.media_integrity_status||'pending_hash'),false)}<p class="p1-small">${detail?.stream_url===null||selected?.stream_url===null?'Nessun media disponibile finche hash e diritti non sono verificati.':'La riproduzione verra abilitata solo dal servizio.'}</p>${detail&&detail.status!=='locked'?`<form data-p1-form="evidence" class="p1-form"><p class="p1-small">Puoi registrare la tua azione senza attribuire una visualizzazione del media.</p><label class="p1-confirm"><input type="checkbox" name="challenge_completed" ${detail.challenge_satisfied?'checked':''}><span>Ho svolto la sfida</span></label><label class="p1-confirm"><input type="checkbox" name="action_completed" ${detail.action_satisfied?'checked':''}><span>Ho svolto l'azione</span></label><label>Segno serale<select name="evening_sign" class="p1-select"><option value="PENDING">Da scegliere</option><option value="FATTO" ${detail.evening_sign==='FATTO'?'selected':''}>FATTO</option><option value="NON_FATTO" ${detail.evening_sign==='NON_FATTO'?'selected':''}>NON FATTO</option></select></label><button class="p1-btn p1-primary" type="submit" ${stage.busy?'disabled':''}>Registra il segno sul server</button></form>`:'<p class="p1-small">La tappa e bloccata dal servizio.</p>'}<p class="p1-notice">${detail?.media_satisfied===true?'Media riconosciuto dal server.':'Completamento e giorno N+1 non disponibili: attesa della verifica media e della prova server.'}</p></div></section>`;}
function diaryView(){const entry=stage.journal.find(x=>x.day_number===stage.selectedDay);return `<section class="p1-card p1-stack"><p class="p1-eyebrow">DIARIO PRIVATO SUL SERVER</p><h2>La tua pagina di oggi</h2><p class="p1-small">Le note salvate qui vengono conservate sul server nello spazio del tuo account. Il diario locale della PWA non viene trasferito automaticamente.</p><form data-p1-form="journal" class="p1-form"><label>Giorno<input type="number" name="day_number" min="1" max="366" value="${stage.selectedDay}" required></label><label>Quello che vuoi conservare<textarea name="content_text" rows="7" maxlength="5000" required placeholder="Il mio passo, con parole mie...">${html(entry?.content_text||'')}</textarea></label><button type="submit" class="p1-btn p1-primary" ${stage.busy?'disabled':''}>Salva nel mio diario privato</button></form><h3>Le mie pagine recenti</h3>${stage.journal.length?`<div class="p1-entry-list">${stage.journal.slice(0,12).map(e=>`<button data-p1-entry="${safeNum(e.day_number)}" type="button" class="p1-entry">Giorno ${n3(e.day_number)} \u00b7 ${html(String(e.content_text||'').slice(0,90))}</button>`).join('')}</div>`:'<p class="p1-small">Nessuna pagina salvata sul server.</p>'}</section>`;}
function assessments(kind){const wheel=kind==='wheel',labels=wheel?WHEEL:MASLOW,saved=wheel?stage.wheel:stage.maslow,record=wheel?saved?.scores:saved?.levels;const title=wheel?'Ruota della vita':'Piramide di Maslow';return `<section class="p1-card p1-stack"><p class="p1-eyebrow">AUTOVALUTAZIONE PERSONALISSIMA</p><h2>${title}</h2><p class="p1-small">Da 0 a 10. Sono valutazioni soggettive, non punteggi XP. ${record?'Ultima valutazione recuperata dal server.':'Nessuna valutazione ancora salvata.'}</p><form data-p1-form="${kind}" class="p1-form">${labels.map(([k,name])=>`<label class="p1-range"><span>${html(name)} <output data-p1-out="${k}">${html(record?.[k]??5)}</output>/10</span><input type="range" name="${k}" min="0" max="10" step="1" value="${html(record?.[k]??5)}"></label>`).join('')}<button class="p1-btn p1-primary" type="submit" ${stage.busy?'disabled':''}>Conserva la valutazione sul server</button></form></section>`;}
function assistantView(){return `<section class="p1-card p1-stack"><p class="p1-eyebrow">CONSENSO ESPLICITO</p><h2>GOD \u00b7 Bussola \u00b7 Digital Twin</h2><p class="p1-small">Il backend v0.9.0 restituisce una guida educativa deterministica, NON un modello AI con fonti. Il diario non viene letto automaticamente.</p><div class="p1-actions"><button class="p1-btn p1-secondary" data-p1-action="consent-on" ${stage.busy?'disabled':''}>Consenti Digital Twin di prova</button><button class="p1-btn p1-secondary" data-p1-action="consent-off" ${stage.busy?'disabled':''}>Revoca il consenso</button></div><p class="p1-small">${stage.consent===true?'Consenso confermato in questa sessione.':stage.consent===false?'Consenso revocato in questa sessione.':'Stato precedente non recuperabile dalla versione attuale: non viene presunto alcun consenso.'}</p><form data-p1-form="assistant" class="p1-form"><label>Modalita<select class="p1-select" name="mode"><option value="bussola">Bussola</option><option value="god">GOD</option><option value="digital_twin">Digital Twin (con consenso)</option></select></label><label>Una domanda educativa<input name="query" maxlength="600" placeholder="Quale passo posso fare oggi?" required></label><button class="p1-btn p1-primary" ${stage.busy?'disabled':''} type="submit">Chiedi al servizio</button></form>${stage.assistant?`<div class="p1-answer"><p>${html(stage.assistant.guidance)}</p><p class="p1-small">${html(stage.assistant.non_clinical_notice||'Risposta educativa, non clinica.')}${stage.assistant.deterministic_fallback?' \u00b7 Guida deterministica':''}</p></div>`:''}</section>`;}
function render(){const root=ui();if(!root)return;root.innerHTML=`<div class="p1-shell"><div class="p1-header"><div><p class="p1-eyebrow">BEWAY 366 INFINITY</p><h1 class="p1-rainbow">BEWAY366</h1><p class="p1-subtitle">Il tuo percorso personale \u00b7 area di collaudo</p></div><a class="p1-back" href="#profilo">Torna al profilo</a></div><p class="p1-notice p1-warning"><strong>STAGING v0.9.0:</strong> usa esclusivamente account e informazioni fittizie. Il servizio non e ancora destinato a persone o pagamenti reali.</p><div id="p1-announcement" aria-live="polite" class="p1-message ${stage.notice?.error?'p1-message-error':''}">${html(stage.notice?.message||'')}</div>${stage.busy?'<p role="status" class="p1-small">Operazione in corso...</p>':''}${anyAuth()?`<div class="p1-account"><span>Sessione verificata dal server: <strong>${html(stage.me.user?.display_name||stage.me.user?.email||'')}</strong></span><span>${stage.me.entitlement?.has_full_access===true&&stage.me.entitlement.server_verified===true&&stage.me.entitlement.status==='active'&&stage.me.entitlement.product_id==='BEWAY366_INFINITY'&&stage.me.entitlement.entitlement==='BEWAY366_FULL_ACCESS'?'Accesso completo confermato dal server':'Nessun abbonamento attivo verificato'}</span><button type="button" class="p1-btn p1-logout" data-p1-action="logout">Esci</button></div><div class="p1-actions"><a class="p1-btn p1-primary" href="#oggi">Vai a Oggi</a><a class="p1-btn p1-secondary" href="#sentiero">Apri il percorso online</a></div>${nav()}<div role="tabpanel" aria-label="${html(stage.tab)}">${stage.tab==='journey'?progressView():stage.tab==='journal'?diaryView():stage.tab==='wheel'?assessments('wheel'):stage.tab==='maslow'?assessments('maslow'):assistantView()}</div>`:stage.loaded?layoutAnon():'<section class="p1-card"><p>Verifica della sessione in corso...</p></section>'}<p class="p1-footer">BEWAY \u00b7 dal 2003 \u00b7 Il passo che salti.</p></div>`;}
async function refresh(){
 forget();
 const epoch=stage.epoch;stage.busy=true;render();
 try{
  const me=await call('/me');
  if(epoch!==stage.epoch)return;
  if(!me.user?.id)throw expired();
  stage.me=me;stage.csrf=typeof me.csrf_token==='string'?me.csrf_token:null;
  const journey=await call('/journey');
  await recheck();
  if(epoch!==stage.epoch)return;
  stage.journey=journey;
  const days=Array.isArray(journey.days)?journey.days:[];
  const unlocked=journey.state?.unlocked_max_day;
  const selected=days.find(x=>x.day_number===unlocked&&x.status!=='locked')||days.find(x=>['available','in_progress'].includes(x.status));
  if(selected){stage.selectedDay=safeNum(selected.day_number);await loadDay(false)}
 }catch(e){
  if(epoch!==stage.epoch)return;
  forget();stage.loaded=true;if(e.status!==401)flash('Servizio non verificabile. Riprova.',true);render();
 }finally{if(epoch===stage.epoch){stage.loaded=true;stage.busy=false;render()}}
}
async function loadDay(show=true){
 if(!anyAuth())return;
 const epoch=stage.epoch,d=stage.selectedDay;
 try{
  const result=await call('/journey/days/'+d);
  await recheck();
  if(epoch===stage.epoch&&d===stage.selectedDay)stage.day=result;
 }catch(e){
  if(epoch!==stage.epoch||d!==stage.selectedDay)return;
  stage.day=null;if(show||[401,403].includes(e.status))showFailure(e);
 }
 if(show&&epoch===stage.epoch)render();
}
async function withBusy(fn){
 if(stage.busy)return;
 const epoch=stage.epoch;
 stage.busy=true;render();
 try{await fn()}
 catch(e){if(epoch===stage.epoch)showFailure(e)}
 finally{if(epoch===stage.epoch){stage.busy=false;render()}}
}
async function selectTab(tab){
 if(!anyAuth()||stage.busy)return;
 await withBusy(async()=>{
  const path={journal:'/journal',wheel:'/life-wheel',maslow:'/maslow'}[tab];
  const data=path?await call(path):null;
  await recheck();
  stage.journal=[];stage.wheel=null;stage.maslow=null;stage.assistant=null;stage.consent=null;
  if(tab==='journal'){
   if(!Array.isArray(data.entries))throw Error('Diario non verificabile.');
   stage.journal=data.entries;
  }else if(tab==='wheel'||tab==='maslow')stage[tab]=data;
  stage.tab=tab;stage.notice=null;
 });
 ui()?.querySelector('[aria-selected="true"]')?.focus();
}
async function formSubmit(ev){const form=ev.target.closest('form[data-p1-form]');if(!form)return;ev.preventDefault();const kind=form.dataset.p1Form,data=new FormData(form),destination=ev.submitter?.value==='sentiero'?'#sentiero':'#oggi';
 await withBusy(async()=>{
  if(kind==='login'||kind==='register'){
   const email=String(data.get('email')||'').trim().toLowerCase(),password=String(data.get('password')||'');
   if(!syntheticEmail(email))throw new Error('Usa solo indirizzi sintetici @example.test nel collaudo.');
   if(kind==='register'&&!data.has('synthetic'))throw new Error('Conferma prima l\'uso esclusivo di dati fittizi.');
   const body=kind==='login'?{email,password}:{email,password,display_name:String(data.get('display_name')||'').trim(),privacy_accepted:true};
   const res=await call('/auth/'+kind,{method:'POST',body});
   // Ignore and never store the token field. Cookie HttpOnly is the only auth transport.
   form.reset();
   const fresh=await call('/me');
   if(!fresh.user?.id||(res.user?.id&&fresh.user.id!==res.user.id)||(fresh.user.email&&fresh.user.email.toLowerCase()!==email))throw expired();
   sessions?.postMessage('changed');forget();location.replace(destination);return;
  }
  if(!anyAuth())throw new Error('Prima accedi al tuo account di prova.');
  if(kind==='journal'){
   const day=safeNum(data.get('day_number')),text=String(data.get('content_text')||'').trim();
   if(!text||text.length>5000)throw new Error('Scrivi una nota fino a 5.000 caratteri.');
   await call('/journal',{method:'POST',body:{day_number:day,content_text:text}});
   const pages=(await call('/journal')).entries;
   await recheck();
   if(!Array.isArray(pages)||!pages.some(x=>x.day_number===day&&x.content_text===text))throw Error('Salvataggio non confermato.');
   stage.selectedDay=day;stage.journal=pages;flash('Pagina privata salvata e riletta dal server.');return;
  }
  if(kind==='wheel'||kind==='maslow'){
   const labels=kind==='wheel'?WHEEL:MASLOW,values={};
   for(const [key] of labels){const n=Number(data.get(key));if(!Number.isInteger(n)||n<0||n>10)throw new Error('Ogni valore deve essere compreso fra 0 e 10.');values[key]=n;}
   const endpoint=kind==='wheel'?'/life-wheel':'/maslow',body=kind==='wheel'?{scores:values}:{levels:values};
   await call(endpoint,{method:'POST',body});
   const fresh=await call(endpoint);await recheck();
   if(kind==='wheel')stage.wheel=fresh;else stage.maslow=fresh;
   flash('Valutazione personale salvata e riletta dal server.');return;
  }
  if(kind==='evidence'){
   if(!stage.day||stage.day.status==='locked')throw new Error('Giorno non disponibile.');
   const sign=String(data.get('evening_sign')||'PENDING');
   if(!['FATTO','NON_FATTO','PENDING'].includes(sign))throw new Error('Segno serale non valido.');
   await call('/journey/days/'+stage.selectedDay+'/evidence',{method:'POST',body:{challenge_completed:data.has('challenge_completed'),action_completed:data.has('action_completed'),evening_sign:sign}});
   const journey=await call('/journey');await recheck();stage.journey=journey;await loadDay(false);if(!anyAuth())return;
   flash('Evidenza registrata dal server. Il media e il prossimo giorno restano bloccati fino alla verifica.');return;
  }
  if(kind==='assistant'){
   const mode=String(data.get('mode')||''),query=String(data.get('query')||'').trim();
   if(!['god','bussola','digital_twin'].includes(mode)||!query)throw new Error('Scegli una modalita e scrivi la domanda.');
   if(mode==='digital_twin'&&stage.consent!==true)throw new Error('Consenso Digital Twin non confermato in questa sessione.');
   const answer=await call('/assistant/chat',{method:'POST',body:{mode,query}});await recheck();stage.assistant=answer;
   flash('Risposta educativa del servizio.');return;
  }
 });
}
async function handleClick(ev){const b=ev.target.closest('[data-p1-tab],[data-p1-action],[data-p1-entry]');if(!b)return;
 if(stage.busy)return;
 if(b.dataset.p1Tab){await selectTab(b.dataset.p1Tab);return;}
 if(b.dataset.p1Entry){stage.selectedDay=safeNum(b.dataset.p1Entry);stage.tab='journal';render();return;}
 if(b.dataset.p1Action==='logout')await withBusy(async()=>{await call('/auth/logout',{method:'POST',body:{}});sessions?.postMessage('changed');forget();stage.loaded=true;flash('Sessione terminata sul server.');render();});
 if(['consent-on','consent-off'].includes(b.dataset.p1Action))await withBusy(async()=>{const enabled=b.dataset.p1Action==='consent-on';const res=await call('/assistant/consent',{method:'POST',body:{twin_enabled:enabled,allow_diary_context:false}});if(res.twin_enabled!==enabled||res.allow_diary_context!==false)throw new Error('Consenso non verificabile.');await recheck();stage.consent=enabled;stage.assistant=null;flash(enabled?'Consenso Digital Twin registrato sul server.':'Consenso Digital Twin revocato sul server.');});
}
function handleChange(ev){const input=ev.target;
 if(input?.matches('[data-p1-day]')){stage.selectedDay=safeNum(input.value);stage.day=null;render();void loadDay();}
 if(input?.matches('input[type="range"]')){const output=ui()?.querySelector(`[data-p1-out="${CSS.escape(input.name)}"]`);if(output)output.textContent=String(input.value);}
}
function mount(){const app=document.querySelector('#app');if(!app)return;const route=app.dataset.route;
 if(route==='accesso'){
  if(app.querySelector('#'+rootId))return;
  const section=document.createElement('section');section.id=rootId;section.className='p1-root';section.setAttribute('aria-label','BEWAY366 area personale di collaudo');
  app.replaceChildren(section);
  section.addEventListener('submit',formSubmit);
  section.addEventListener('click',handleClick);
  section.addEventListener('change',handleChange);
  section.addEventListener('input',handleChange);
  document.title='Account online di prova \u00b7 BEWAY 366';
  if(!document.hidden)void refresh();return;
 }
 if(['profilo','diario'].includes(route)&&!app.querySelector('.p1-open-area')){
  const section=document.createElement('aside');section.className='p1-open-area';
  section.innerHTML='<span class="p1-flag p1-stop">STAGING</span><span>Area personale online con sessione protetta e diario privato.</span><a class="p1-btn p1-primary" href="#accesso">Apri account online</a>';
  app.prepend(section);
 }
}
function start(){const app=document.getElementById('app');if(!app)return;let scheduled=false;
 const observer=new MutationObserver(()=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;mount();});});
 observer.observe(app,{childList:true});
 const restore=()=>{if(ui()&&!document.hidden&&app.dataset.route==='accesso')void refresh()};
 document.addEventListener('visibilitychange',()=>document.hidden?forget():restore());
 window.addEventListener('pagehide',forget);
 window.addEventListener('pageshow',e=>{if(e.persisted)restore()});
 sessions?.addEventListener('message',e=>{if(e.data==='changed')restore()});
 window.addEventListener('hashchange',()=>{if(location.hash.split('/')[0]!=='#accesso')forget();setTimeout(mount,30)});mount();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
