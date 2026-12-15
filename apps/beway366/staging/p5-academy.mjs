/* BEWAY 366 INFINITY P5: Academy reading-path client in staging.
 * Uses only actual GET /me and GET /journey. No invented questions, grades or XP.
 * Gemini owns future quiz schema, grading, lesson rights and database.
 */
const P5A_API = '/366/api/v1';
const P5A_ID = 'beway-p5-academy';
const P5A_ROUTES = new Set(['academy','quiz','ripasso']);
const P5A_BRANCHES = [null,
 {name:'SENTI',color:'#FF1744',day:'Lunedi'},
 {name:'AGISCI',color:'#FF9100',day:'Martedi'},
 {name:'COMUNICA',color:'#FFEA00',day:'Mercoledi'},
 {name:'VEDI',color:'#00E676',day:'Giovedi'},
 {name:'AMA',color:'#2979FF',day:'Venerdi'},
 {name:'COSTRUISCI',color:'#651FFF',day:'Sabato'},
 {name:'SII',color:'#D500F9',day:'Domenica'}
];
let p5AcademyEpoch = 0;
const p5AEscape = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p5ARoot = () => document.getElementById(P5A_ID);
async function p5AGet(endpoint) {
 const response=await fetch(P5A_API+endpoint,{
  method:'GET',headers:{Accept:'application/json'},credentials:'same-origin',
  cache:'no-store',redirect:'error',signal:AbortSignal.timeout(18000)
 });
 let data;try{data=await response.json();}catch{throw new Error('Dati del servizio non leggibili.');}
 if(!response.ok||data?.ok!==true){const error=new Error(data?.error?.message||'Servizio temporaneamente non disponibile.');error.status=response.status;throw error;}
 return data;
}
function p5ANormalize(input) {
 const rows=input?.days;
 if(!Array.isArray(rows)||rows.length!==366)throw new Error('Le 366 tappe non risultano complete sul servizio.');
 const days=new Set(),volumes=new Map(),branchIds=new Set();
 for(const row of rows){
  const n=Number(row?.day_number),v=Number(row?.volume_id),b=Number(row?.branch_id);
  if(!Number.isInteger(n)||n<1||n>366||days.has(n)||!Number.isInteger(v)||v<1||v>70||!Number.isInteger(b)||b<1||b>7)throw new Error('Percorso con numerazione non verificabile.');
  days.add(n);branchIds.add(b);
  const title=String(row.volume_title??''),dayTitle=String(row.title??'');
  if(!title||title.length>280||!dayTitle||dayTitle.length>280)throw new Error('Titoli incompleti: il catalogo non e pronto.');
  if(!volumes.has(v))volumes.set(v,{number:v,branch:b,title,days:[],titles:[]});
  const volume=volumes.get(v);
  if(volume.branch!==b||volume.title!==title)throw new Error('Metadati del volume incoerenti.');
  volume.days.push(n);volume.titles.push(dayTitle);
 }
 if(days.size!==366||volumes.size!==70||branchIds.size!==7||rows.find(x=>Number(x.day_number)===366)?.title!=='IL MARE')throw new Error('Verifica 366 giorni, 70 volumi e IL MARE fallita.');
 const grouped=Array.from({length:7},(_,i)=>[...volumes.values()].filter(v=>v.branch===i+1).sort((a,b)=>a.number-b.number));
 if(grouped.some(x=>x.length!==10))throw new Error('La struttura sette rami per dieci volumi non e confermata.');
 for(const group of grouped)for(const v of group)v.days.sort((a,b)=>a-b);
 const s=input?.state||{};
 const progress={
  completed:Number.isInteger(s.completed_days_count)&&s.completed_days_count>=0&&s.completed_days_count<=366?s.completed_days_count:null,
  unlocked:Number.isInteger(s.unlocked_max_day)&&s.unlocked_max_day>=1&&s.unlocked_max_day<=366?s.unlocked_max_day:null,
  xp:Number.isInteger(s.official_xp)&&s.official_xp>=0?s.official_xp:null
 };
 return {grouped,progress};
}
function p5ABranchButtons(selected){return `<div class="p5-branches" role="group" aria-label="Scegli un ramo">${P5A_BRANCHES.slice(1).map((b,i)=>`<button class="p5-branch-button" type="button" data-p5a-branch="${i+1}" aria-pressed="${selected===i+1}" style="--p5-color:${b.color}"><span class="p5-branch-orb" aria-hidden="true"></span>${b.name}</button>`).join('')}</div>`;}
function p5ABranchView(state){
 const branch=P5A_BRANCHES[state.branch],volumes=state.journey.grouped[state.branch-1];
 return `<section class="p5-panel" aria-labelledby="p5-a-branch-title"><div class="p5-section-head"><div><span class="p5-eyebrow" style="color:${branch.color}">${branch.day} · ramo ${state.branch} di 7</span><h3 id="p5-a-branch-title">${branch.name}</h3></div><span class="p5-counter">10 volumi</span></div><div class="p5-volume-list">${volumes.map(v=>{
  const first=v.days[0];return `<article class="p5-volume" data-p5a-volume="${v.number}" style="--p5-color:${branch.color}"><span class="p5-volume-no">VOLUME ${String(v.number).padStart(2,'0')}</span><h4>${p5AEscape(v.title)}</h4><p>${v.days.length} tappe nella mappatura server · ${String(first).padStart(3,'0')}-${String(v.days.at(-1)).padStart(3,'0')}</p><a href="#giorno/${first}" aria-label="Visualizza la prima tappa del volume ${v.number}, senza modificarne l'accesso">Visualizza la prima tappa</a></article>`;
 }).join('')}</div></section>`;
}
function p5ARender(host,state){
 host.dataset.mode='authenticated';host.dataset.route=state.route;host.p5AcademyState=state;
 const p=state.journey.progress;
 const summary=`<div class="p5-summary"><span>Giorni confermati dal server: <strong>${p.completed??'—'}</strong></span><span>Ultimo giorno sbloccato: <strong>${p.unlocked??'—'}</strong></span><span>XP ufficiali: <strong>${p.xp??'—'}</strong></span></div>`;
 host.innerHTML=`<div class="p5-shell"><div class="p5-head"><div><span class="p5-eyebrow">BEWAY 366 · ACADEMY</span><h2>Impara lungo i sette rami.</h2><p>Un indice didattico ricavato dalle tappe effettivamente restituite dal server; le fonti originali devono ancora essere riconciliate.</p></div><span class="p5-stage">STAGING</span></div><nav class="p5-links" aria-label="Academy e percorso"><a href="#biblioteca">Biblioteca</a><a href="#calendario">Calendario</a><a href="#branco">Branco</a><a href="#percorso">Bifröst 3D</a></nav><div class="p5-warning" role="note"><strong>Mappatura in verifica.</strong> I 15 scarti giorno-volume restano aperti. Il presente indice non certifica media, lezioni o crediti acquisiti.</div>${summary}<div class="p5-section-head"><div><h3>Scegli un ramo</h3><p>Ogni ramo presenta i dieci volumi della bozza server, senza modificare lo sblocco dei giorni.</p></div></div>${p5ABranchButtons(state.branch)}<div class="p5-results">${p5ABranchView(state)}</div><section class="p5-panel p5-quiz" id="p5-academy-quiz" role="region" aria-label="Verifica di ramo"><span class="p5-eyebrow">VERIFICA FINALE DI RAMO</span><h3>Quiz: soglia prevista 75%</h3><p>La specifica richiede almeno il <strong>75%</strong> di risposte corrette. Le domande originali, l'endpoint di valutazione e le relative prove non sono ancora disponibili: nessun quiz viene inventato e nessun superamento viene attribuito.</p><button class="p5-disabled" type="button" disabled aria-disabled="true">Quiz non ancora verificato</button><p class="p5-hint">La fruizione dei media e lo sblocco N+1 sono decisi soltanto dal server.</p></section><p class="p5-source">Fonti tecniche: GET /me e GET /journey su sessione personale. I numeri di avanzamento sono server-derived, non salvati dal client.</p></div>`;
}
function p5AGuest(host){host.dataset.mode='guest';host.p5AcademyState=null;host.innerHTML=`<div class="p5-shell p5-guest"><span class="p5-eyebrow">ACADEMY · SETTE RAMI</span><h2>La tua formazione BEWAY 366.</h2><p>Le sette aree ufficiali sono SENTI, AGISCI, COMUNICA, VEDI, AMA, COSTRUISCI e SII. I settanta volumi del percorso vengono letti dalla sessione sul server.</p><p>Il quiz finale per ramo prevede una soglia del 75%, ma non e ancora attivo nel collaudo.</p><a class="p5-action" href="#accesso">Accedi al collaudo</a><a class="p5-secondary" href="#percorso">Esplora il Bifröst</a></div>`;}
function p5AError(host,message){host.dataset.mode='error';host.p5AcademyState=null;host.innerHTML=`<div class="p5-shell" role="alert"><span class="p5-eyebrow">ACADEMY IN VERIFICA</span><h2>Contenuti non confermati.</h2><p>${p5AEscape(message)}</p><button type="button" class="p5-action" data-p5a-retry="true">Riprova</button></div>`;}
async function p5AMount(route){
 const host=p5ARoot();if(!host||!host.isConnected)return;const generation=++p5AcademyEpoch;
 host.dataset.mode='loading';host.innerHTML='<div class="p5-shell" role="status">Lettura del percorso formativo dal server...</div>';
 try{
  const me=await p5AGet('/me');if(generation!==p5AcademyEpoch||!host.isConnected)return;
  if(!me.user?.id)throw new Error('Account non verificabile.');
  const journey=await p5AGet('/journey');if(generation!==p5AcademyEpoch||!host.isConnected)return;
  const data=p5ANormalize(journey),branch=host.p5AcademyState?.branch||1;
  p5ARender(host,{journey:data,branch,route});
 }catch(error){if(generation!==p5AcademyEpoch||!host.isConnected)return;if(error.status===401)p5AGuest(host);else p5AError(host,error.message);}
}
function p5AClick(event){
 const branch=event.target.closest('[data-p5a-branch]'),host=p5ARoot();if(!host)return;
 if(branch&&host.p5AcademyState){const n=Number(branch.dataset.p5aBranch);if(!Number.isInteger(n)||n<1||n>7)return;host.p5AcademyState.branch=n;p5ARender(host,host.p5AcademyState);host.querySelector('#p5-a-branch-title')?.focus?.({preventScroll:true});return;}
 if(event.target.closest('[data-p5a-retry]'))void p5AMount(document.getElementById('app')?.dataset.route||'academy');
}
function p5AInstall(){
 const app=document.getElementById('app'),route=app?.dataset.route;
 if(!app||!P5A_ROUTES.has(route)||app.querySelector('#'+P5A_ID))return;
 const section=document.createElement('section');section.id=P5A_ID;section.className='p5-root';section.setAttribute('aria-label','Academy BEWAY: settanta volumi e quiz in verifica');
 app.replaceChildren(section);section.addEventListener('click',p5AClick);void p5AMount(route);
}
function p5AStart(){const app=document.getElementById('app');if(!app)return;let queued=false;const observer=new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;p5AInstall();});});observer.observe(app,{childList:true});window.addEventListener('hashchange',()=>setTimeout(p5AInstall,60));p5AInstall();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',p5AStart,{once:true});else p5AStart();
