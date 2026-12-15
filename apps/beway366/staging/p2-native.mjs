/* BEWAY 366 INFINITY - P2 native-route server integration (Cloudflare staging only).
 * Integrates server-verified information into OGGI, PERCORSO, GIORNO, DIARIO,
 * DASHBOARD and PROGRESSI without modifying the approved 3D or local journal.
 * Cookie HttpOnly + in-memory CSRF; no private data in browser storage.
 */
const P2_API = '/366/api/v1';
const P2_ROUTES = new Set(['oggi','percorso','giorno','diario','dashboard','progressi']);
const P2_ID = 'beway-native-server-p2';
const P2_LIMIT = 5000;
let epoch = 0;
const h = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dayInt = value => {const n = Number(value);return Number.isInteger(n) && n >= 1 && n <= 366 ? n : 1;};
const n3 = value => String(dayInt(value)).padStart(3,'0');
const statusLabel = status => ({locked:'Bloccato',available:'Disponibile',in_progress:'In corso',completed:'Completato dal server'})[status] || 'Da verificare';
const root = () => document.getElementById(P2_ID);

async function p2Call(path,{method='GET',body,csrf}={}){
 const headers = {'Accept':'application/json'};
 if(body !== undefined) headers['Content-Type']='application/json';
 if(!['GET','HEAD'].includes(method) && csrf)headers['X-CSRF-Token']=csrf;
 const response=await fetch(P2_API + path, {method,headers,credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(18000),body:body===undefined?undefined:JSON.stringify(body)});
 let result;
 try {result=await response.json();} catch {throw new Error('Risposta non valida dal servizio.');}
 if(!response.ok || result?.ok !== true){const e=new Error(result?.error?.message || 'Servizio non disponibile.');e.status=response.status;e.code=result?.error?.code;throw e;}
 return result;
}
function renderAnonymous(host,route){
 host.innerHTML = `<div class="p2-card p2-compact"><div><span class="p2-label">PERCORSO ONLINE</span><strong>Il tuo progresso si legge dal server dopo l'accesso.</strong><p>Le note locali rimangono separate e private su questo dispositivo.</p></div><a class="p2-button" href="#accesso">Accedi al collaudo</a></div>`;
 host.dataset.mode='guest';host.dataset.route=route;
}
function renderError(host,message,route){
 host.innerHTML=`<div class="p2-card p2-compact" role="alert"><div><span class="p2-label">SERVIZIO IN VERIFICA</span><strong>Non posso confermare i dati online.</strong><p>${h(message)}</p></div><button class="p2-button" type="button" data-p2-action="retry">Riprova</button></div>`;
 host.dataset.mode='error';host.dataset.route=route;
}
function badge(text,ok){return `<span class="p2-badge ${ok?'p2-yes':'p2-pending'}">${h(text)}</span>`;}
function contextView({route,arg,me,journey,day,journal,csrf}){
 const state=journey?.state||{};
 const days=Array.isArray(journey?.days)?journey.days:[];
 const total=Number.isInteger(state.completed_days_count)?Math.min(366,Math.max(0,state.completed_days_count)):null;
 const unlocked=Number.isInteger(state.unlocked_max_day)?dayInt(state.unlocked_max_day):null;
 const xp=Number.isFinite(Number(state.official_xp)) && state.official_xp!==null ? Number(state.official_xp):null;
 const official=total!==null;
 const selected=route==='giorno'?dayInt(arg):unlocked||1;
 const active=days.find(x=>x.day_number===selected)||null;
 const percent=total===null?null:Math.round(total/366*1000)/10;
 const progress= `<div class="p2-metrics" aria-label="Progresso verificato dal server"><div><small>GIORNI CONFERMATI</small><strong data-p2-metric="completed">${official?h(total):'--'} <span>/ 366</span></strong></div><div><small>TAPPA DISPONIBILE</small><strong data-p2-metric="unlocked">${unlocked?n3(unlocked):'--'}</strong></div><div><small>XP UFFICIALI</small><strong data-p2-metric="xp">${xp===null?'--':h(xp)}</strong></div></div>${percent!==null?`<div class="p2-track" role="progressbar" aria-label="Giorni completati dal server" aria-valuemin="0" aria-valuemax="366" aria-valuenow="${total}"><div style="width:${percent}%"></div></div>`:''}`;
 const header=`<div class="p2-head"><span class="p2-label">DATI DEL SERVER Â· STAGING</span>${badge('Sessione verificata',true)}</div>`;
 const notice='<p class="p2-hint">La visualizzazione di una tappa non attribuisce accessi, XP o completamenti. I media senza hash e diritti verificati restano bloccati.</p>';
 const user=h(me.user?.display_name || me.user?.email || 'Account di test');
 if(route==='percorso')return `${header}<div class="p2-path-line"><strong>Il tuo percorso online</strong><span>${official?`${h(total)} / 366 confermati`:'Progresso non ancora verificabile'} Â· ${unlocked?'Tappa '+n3(unlocked):'Tappa da verificare'}</span><a class="p2-button p2-small-btn" href="#giorno/${selected}">Apri tappa ${n3(selected)}</a></div>${notice}`;
 if(route==='giorno'){
  const locked=day?.status==='locked'||active?.status==='locked';
  const integrity=day?.media_integrity_status||active?.media_integrity_status||'pending_hash';
  const stream=day?.stream_url ?? active?.stream_url ?? null;
  const playReady=integrity==='verified' && typeof stream==='string' && stream.length>0;
  return `${header}<h2>Stato della tappa ${n3(selected)} dal server</h2><p class="p2-hint">${h(day?.title||active?.title||'')} Â· ${statusLabel(day?.status||active?.status)}</p>${badge('Media: '+integrity,playReady)}${locked?`<p>Questa tappa e bloccata dal servizio. La selezione nel Bifrost non la sblocca.</p><a class="p2-button" href="#percorso">Torna al percorso</a>`:`<p>Puoi registrare la sfida, l'azione e il segno serale. Il completamento ufficiale richiede una prova media verificata dal server.</p><form class="p2-form" data-p2-form="evidence" data-p2-day="${selected}"><label><input type="checkbox" name="challenge_completed" ${day?.challenge_satisfied?'checked':''}> Ho svolto la sfida</label><label><input type="checkbox" name="action_completed" ${day?.action_satisfied?'checked':''}> Ho svolto l'azione</label><label>Segno serale<select name="evening_sign"><option value="PENDING">Da scegliere</option><option value="FATTO" ${day?.evening_sign==='FATTO'?'selected':''}>FATTO</option><option value="NON_FATTO" ${day?.evening_sign==='NON_FATTO'?'selected':''}>NON_FATTO</option></select></label><button class="p2-button" type="submit">Salva evidenza sul server</button></form><p class="p2-hint">N+1: ${integrity==='pending_hash'?'attesa della verifica media e della prova server':'non attribuito senza conferma del server'}.</p>`}<div class="p2-actions"><a href="#diario/${selected}">Diario privato del giorno</a><a href="#percorso">Tutte le tappe</a></div><p role="status" class="p2-message" aria-live="polite"></p>`;
 }
 if(route==='diario'){
  const dayNumber=dayInt(arg||unlocked||1),existing=journal.find(x=>x.day_number===dayNumber);
  return `${header}<div class="p2-diary-heading"><div><h2>Diario personale online</h2><p>Account: <strong>${user}</strong>. Solo tu puoi rileggere queste pagine.</p></div>${badge('Privato',true)}</div><p class="p2-hint">Le note salvate sul dispositivo, visibili nel diario locale sotto questa scheda, NON sono trasferite automaticamente al server.</p><form class="p2-form p2-journal" data-p2-form="journal"><label>Giorno del percorso<input type="number" name="day_number" min="1" max="366" value="${dayNumber}" required></label><label>Riflessione privata online<textarea name="content_text" rows="4" maxlength="${P2_LIMIT}" required placeholder="Il mio passo, con parole mie...">${h(existing?.content_text||'')}</textarea></label><div class="p2-actions"><button class="p2-button" type="submit">Salva sul server</button><button class="p2-button p2-outline" type="button" data-p2-action="refresh">Aggiorna le pagine</button></div></form><p class="p2-hint" data-p2-count="journal">Pagine online: ${journal.length}. Solo quelle confermate dal server.</p><p role="status" class="p2-message" aria-live="polite"></p>`;
 }
 return `${header}<div class="p2-summary"><div><h2>${route==='oggi'?'Il tuo passo, confermato dal server.':'Il tuo avanzamento verificato'}</h2><p>Account: <strong>${user}</strong>. Stato reale, separato dai gesti memorizzati soltanto su questo dispositivo.</p></div>${badge('Solo dati confermati',true)}</div>${progress}<div class="p2-actions"><a class="p2-button" href="#giorno/${selected}">Apri il giorno ${n3(selected)}</a><a href="#diario/${selected}">Diario privato online</a><a href="#percorso">Bifrost 3D</a></div>${notice}`;
}
async function mount(route,arg){
 const host=root();if(!host||!host.isConnected)return;
 const rev=++epoch;
 host.dataset.route=route;host.dataset.arg=arg||'';
 host.dataset.mode='loading';host.innerHTML='<div class="p2-card p2-loading" role="status">Verifica dei dati personali sul server...</div>';
 try {
  const me=await p2Call('/me');if(rev!==epoch||!host.isConnected)return;
  const tasks=[p2Call('/journey')];
  if(route==='diario')tasks.push(p2Call('/journal'));
  if(route==='giorno')tasks.push(p2Call('/journey/days/'+dayInt(arg)));
  const data=await Promise.all(tasks);if(rev!==epoch||!host.isConnected)return;
  const payload={route,arg,me,journey:data[0],journal:route==='diario'?(data[1].entries||[]):[],day:route==='giorno'?data[1]:null,csrf:me.csrf_token||null};
  host.p2Data=payload;
  host.dataset.mode='authenticated';
  host.innerHTML=`<div class="p2-card ${route==='percorso'?'p2-compact':'p2-full'}">${contextView(payload)}</div>`;
 }catch(error){if(rev!==epoch||!host.isConnected)return;host.p2Data=null;
  if(error.status===401)renderAnonymous(host,route);else renderError(host,error.message,route);
 }
}
async function submit(ev){
 const form=ev.target.closest('form[data-p2-form]');if(!form)return;ev.preventDefault();
 const host=root(),data=host?.p2Data;if(!host||!data||host.dataset.busy==='yes')return;
 const fields=new FormData(form),type=form.dataset.p2Form;
 const button=form.querySelector('button[type="submit"]');if(button)button.disabled=true;
 host.dataset.busy='yes';const message=host.querySelector('.p2-message');if(message)message.textContent='Salvataggio in corso...';
 try {
  if(type==='evidence'){
   const number=dayInt(form.dataset.p2Day);
   const sign=String(fields.get('evening_sign')||'PENDING');
   if(!['FATTO','NON_FATTO','PENDING'].includes(sign))throw new Error('Segno non valido');
   await p2Call('/journey/days/'+number+'/evidence',{method:'POST',csrf:data.csrf,body:{challenge_completed:fields.has('challenge_completed'),action_completed:fields.has('action_completed'),evening_sign:sign}});
   const [journey,day]=await Promise.all([p2Call('/journey'),p2Call('/journey/days/'+number)]);
   if(!host.isConnected)return;
   host.p2Data={...data,journey,day};host.innerHTML=`<div class="p2-card p2-full">${contextView(host.p2Data)}</div>`;
   host.querySelector('.p2-message').textContent='Evidenza confermata dal server. Nessuno sblocco inventato.';
  }else if(type==='journal'){
   const number=Number(fields.get('day_number')),content=String(fields.get('content_text')||'').trim();
   if(!Number.isInteger(number)||number<1||number>366)throw new Error('Giorno non valido');
   if(!content||content.length>P2_LIMIT)throw new Error('Inserisci da 1 a 5.000 caratteri.');
   await p2Call('/journal',{method:'POST',csrf:data.csrf,body:{day_number:number,content_text:content}});
   const diary=await p2Call('/journal');
   if(!host.isConnected)return;
   host.p2Data={...data,arg:String(number),journal:diary.entries||[]};host.innerHTML=`<div class="p2-card p2-full">${contextView(host.p2Data)}</div>`;
   host.querySelector('.p2-message').textContent='Pagina privata salvata e riletta dal server.';
  }
 }catch(error){if(message)message.textContent='Non salvato: '+error.message;}finally{if(button)button.disabled=false;host.dataset.busy='no';}
}
function click(ev){const button=ev.target.closest('[data-p2-action]');if(!button)return;
 if(button.dataset.p2Action==='retry'||button.dataset.p2Action==='refresh'){
  const app=document.getElementById('app');if(app)void mount(app.dataset.route,app.dataset.arg);
 }
}
function change(ev){const input=ev.target;if(input?.name==='day_number'&&input.closest('[data-p2-form="journal"]')){
 const host=root(),data=host?.p2Data;if(!data)return;
 const number=Number(input.value);if(!Number.isInteger(number)||number<1||number>366)return;
 const existing=data.journal.find(x=>x.day_number===number);
 const t=host.querySelector('[data-p2-form="journal"] textarea');if(t)t.value=existing?.content_text||'';
 }}
function install(){
 const app=document.querySelector('#app');if(!app)return;
 const route=app.dataset.route,arg=app.dataset.arg||'';
 if(!P2_ROUTES.has(route))return;
 if(app.querySelector('#'+P2_ID))return;
 const section=document.createElement('section');section.id=P2_ID;section.className='p2-native';section.setAttribute('aria-label','Stato personale verificato dal server');
 app.prepend(section);section.addEventListener('submit',submit);section.addEventListener('click',click);section.addEventListener('change',change);
 void mount(route,arg);
}
function start(){const app=document.querySelector('#app');if(!app)return;let queued=false;
 const observer=new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;install();});});
 observer.observe(app,{childList:true});window.addEventListener('hashchange',()=>setTimeout(install,50));install();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
