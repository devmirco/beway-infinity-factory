/* BEWAY 366 P4 - truthful account and recurring plan presentation, staging only.
 * Pricing comes only from Gemini GET /catalog; entitlement only from GET /me.
 * No PayPal checkout or live subscription mutation is implemented. */
const P4COMM_API='/366/api/v1';
const P4COMM_ID='beway-p4-commercial';
const P4COMM_ROUTES=new Set(['profilo','abbonamento']);
const commRoot=()=>document.getElementById(P4COMM_ID);
let p4CommEpoch=0;
const commEscape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=minor=>new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'}).format(minor/100);
async function commCall(path){
 const response=await fetch(P4COMM_API+path,{method:'GET',headers:{Accept:'application/json'},credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(18000)});
 let result;try{result=await response.json();}catch{throw new Error('Risposta non valida dal servizio.');}
 if(!response.ok||result?.ok!==true){const error=new Error(result?.error?.message||'Il servizio non e al momento disponibile.');error.status=response.status;throw error;}
 return result;
}
function commValidate(raw){
 const c=raw?.catalog;
 if(!c||c.product_id!=='BEWAY366_INFINITY'||c.entitlement!=='BEWAY366_FULL_ACCESS'||c.currency!=='EUR'||!Array.isArray(c.billing_options)||c.billing_options.length!==2)throw new Error('Contratto commerciale non coerente: prezzi non mostrati.');
 const opts=new Map();for(const o of c.billing_options){if(!o||opts.has(o.billing_option))throw new Error('Opzioni commerciali non coerenti.');opts.set(o.billing_option,o);}
 const monthly=opts.get('MONTHLY'),yearly=opts.get('YEARLY');
 const check=(o,amount,interval)=>o&&o.currency==='EUR'&&o.amount_minor_units===amount&&o.interval===interval&&o.interval_count===1&&o.recurring===true;
 if(!check(monthly,3600,'MONTH')||!check(yearly,36600,'YEAR'))throw new Error('I piani restituiti dal server non coincidono con il contratto BEWAY 366.');
 return {monthly,yearly,savings:monthly.amount_minor_units*12-yearly.amount_minor_units,percent:Math.round((1-yearly.amount_minor_units/(monthly.amount_minor_units*12))*10000)/100};
}
function commStatus(me){
 if(!me)return 'Nessuna sessione online';
 const e=me.entitlement;
 if(!e||e.server_verified!==true||e.entitlement!=='BEWAY366_FULL_ACCESS'||e.product_id!=='BEWAY366_INFINITY')return 'Diritto di accesso non verificabile';
 if(e.has_full_access===true&&e.status==='active')return 'BEWAY366_FULL_ACCESS attivo, confermato dal server';
 return `Nessun abbonamento attivo confermato (stato: ${commEscape(e.status||'non disponibile')}).`;
}
function commGuest(){return `<p class="p4-text">I prezzi sono leggibili anche senza accesso. Per verificare il tuo abbonamento occorre una sessione.</p><a class="p4-action" href="#accesso">Accedi al collaudo</a>`;}
function commPlans(plans){
 return `<section class="p4-section"><div class="p4-section-title"><div><span class="p4-kicker">UNICO PRODOTTO - UNICO ACCESSO</span><h2>BEWAY 366 INFINITY</h2><p>Due periodicita, gli stessi contenuti e le stesse funzioni. Prezzi e ricorrenze letti dal server.</p></div></div><div class="p4-plan-grid"><article class="p4-plan"><span class="p4-kicker">MENSILE</span><h3>${money(plans.monthly.amount_minor_units)} <small>/ mese</small></h3><p>Rinnovo automatico ogni mese fino alla disdetta.</p><p>BEWAY366_FULL_ACCESS</p></article><article class="p4-plan"><span class="p4-kicker">ANNUALE</span><h3>${money(plans.yearly.amount_minor_units)} <small>/ anno</small></h3><p>Rinnovo automatico ogni anno fino alla disdetta.</p><p>Risparmio ${money(plans.savings)} (${plans.percent.toFixed(2).replace('.',',')}%) rispetto a dodici mensilita.</p><p>BEWAY366_FULL_ACCESS</p></article></div><div class="p4-warning"><strong>Acquisto non attivo nel collaudo.</strong> I pulsanti PayPal non sono disponibili: mancano checkout e riconciliazione sandbox verificati. Un redirect, una pagina di successo o una preferenza del browser non danno accesso.</div><div class="p4-plan-actions"><button class="p4-action p4-disabled" type="button" disabled aria-disabled="true">Attivazione sandbox in verifica</button><a href="#profilo">Stato dell'account</a></div></section>`;
}
function commProfile(me){
 if(!me)return `<section class="p4-section"><h2>Il tuo profilo online</h2>${commGuest()}</section>`;
 const user=me.user||{};
 const created=user.created_at?new Date(user.created_at):null;
 const date=created&&!Number.isNaN(created.getTime())?new Intl.DateTimeFormat('it-IT',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Rome'}).format(created):'Da verificare';
 return `<section class="p4-section" data-p4-profile="authenticated"><div class="p4-section-title"><div><span class="p4-kicker">ACCOUNT DAL SERVER</span><h2>${commEscape(user.display_name||'Account personale')}</h2><p>${commEscape(user.email||'')} · account creato: ${commEscape(date)}</p></div><span class="p4-state">Sessione verificata</span></div><div class="p4-details"><div><span>Stato dell'accesso</span><strong data-p4-entitlement>${commStatus(me)}</strong></div><div><span>Ruolo server</span><strong>${commEscape(user.role_id||'non specificato')}</strong></div></div><div class="p4-plan-actions"><button class="p4-action" type="button" data-p4-commercial-action="export">Esporta i miei dati di prova</button><a href="#laboratorio">Ruota e Maslow online</a><a href="#abbonamento">Prezzi e rinnovo</a></div><p class="p4-hint">L'esportazione avviene solo su tua richiesta. Salva il file in un luogo privato: puo contenere le tue note.</p><p class="p4-hint">La cancellazione dell'account, il recupero password e la gestione PayPal richiedono endpoint server non ancora certificati. Nessun comando non disponibile e simulato.</p></section>`;
}
function commRender(host,state){
 host.p4CommData=state;host.dataset.mode=state.me?'authenticated':'guest';host.dataset.route=state.route;
 host.innerHTML=`<div class="p4-shell"><div class="p4-head"><div><span class="p4-kicker">BEWAY 366 · PROFILO E ABBONAMENTO</span><h2>Il tuo accesso, con trasparenza.</h2><p>Il backend e l'unica fonte dei prezzi e dei diritti d'accesso.</p></div><span class="p4-pill">STAGING</span></div><nav class="p4-links" aria-label="Account e strumenti online"><a href="#profilo">Profilo</a><a href="#abbonamento">Piani</a><a href="#laboratorio">Laboratorio</a><a href="#accesso">Accesso</a></nav>${state.route==='profilo'?commProfile(state.me):state.me?`<p class="p4-status-summary">${commStatus(state.me)}</p>`:commGuest()}${commPlans(state.plans)}<p class="p4-hint">STAGING: nessun pagamento reale, nessun accesso definitivo. I dati contrattuali e i contenuti da pubblicare devono superare il collaudo.</p><p class="p4-status" role="status" aria-live="polite"></p></div>`;
}
function commError(host,message){host.dataset.mode='error';host.p4CommData=null;host.innerHTML=`<div class="p4-shell" role="alert"><span class="p4-kicker">CONTRATTO NON CONFERMATO</span><h2>Prezzi o dati non verificabili.</h2><p>${commEscape(message)}</p><button class="p4-action" type="button" data-p4-commercial-action="retry">Riprova</button></div>`;}
async function commMount(route){
 const host=commRoot();if(!host||!host.isConnected)return;const generation=++p4CommEpoch;
 host.dataset.mode='loading';host.innerHTML='<div class="p4-shell" role="status">Verifica prezzi e profilo dal server...</div>';
 try{
  const catalog=await commCall('/catalog');const plans=commValidate(catalog);
  if(generation!==p4CommEpoch||!host.isConnected)return;
  let me=null;try{me=await commCall('/me');}catch(error){if(error.status!==401)throw error;}
  if(generation!==p4CommEpoch||!host.isConnected)return;
  if(me?.user&&!me.user.id)throw new Error('Profilo restituito senza identificativo verificabile.');
  commRender(host,{route,plans,me});
 }catch(error){if(generation!==p4CommEpoch||!host.isConnected)return;commError(host,error.message);}
}
async function commExport(host){
 const data=host.p4CommData;if(!data?.me?.user?.id)throw new Error('Accesso non verificato: nessun dato esportato.');
 const response=await commCall('/account/export');
 if(response.account_scope!==data.me.user.id||!response.data?.profile||response.data.profile.id!==data.me.user.id)throw new Error("L'esportazione non corrisponde al tuo account: operazione interrotta.");
 const body=JSON.stringify({exported_at:response.exported_at,account_scope:response.account_scope,data:response.data},null,2);
 const blob=new Blob([body],{type:'application/json'});const url=URL.createObjectURL(blob);
 try{const a=document.createElement('a');a.href=url;a.download='BEWAY366-account-export-STAGING.json';a.hidden=true;document.body.append(a);a.click();a.remove();}finally{setTimeout(()=>URL.revokeObjectURL(url),2000);}
}
async function commClick(event){
 const action=event.target.closest('[data-p4-commercial-action]');if(!action)return;
 const host=commRoot();if(!host)return;
 if(action.dataset.p4CommercialAction==='retry'){void commMount(document.getElementById('app')?.dataset.route||'profilo');return;}
 if(action.dataset.p4CommercialAction!=='export'||host.dataset.busy==='yes')return;
 host.dataset.busy='yes';action.disabled=true;
 const status=host.querySelector('.p4-status');if(status)status.textContent="Preparazione dell'esportazione privata...";
 try{await commExport(host);if(status)status.textContent='Dati di prova esportati su richiesta. Conserva il file privatamente.';}catch(error){if(status)status.textContent='Esportazione non disponibile: '+error.message;}finally{action.disabled=false;host.dataset.busy='no';}
}
function commInstall(){const app=document.getElementById('app');if(!app||!P4COMM_ROUTES.has(app.dataset.route)||app.querySelector('#'+P4COMM_ID))return;const section=document.createElement('section');section.id=P4COMM_ID;section.className='p4-root';section.setAttribute('aria-label','Profilo BEWAY e trasparenza dell abbonamento');app.prepend(section);section.addEventListener('click',commClick);void commMount(app.dataset.route);}
function commStart(){const app=document.getElementById('app');if(!app)return;let queued=false;const obs=new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;commInstall();});});obs.observe(app,{childList:true});window.addEventListener('hashchange',()=>setTimeout(commInstall,70));commInstall();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',commStart,{once:true});else commStart();
