/* BEWAY 366 INFINITY P3: staging-only server-backed volume index and 366-day calendar.
 * No media stream is guessed or offered. All private reads are session authenticated.
 * Existing app, Bifrost/Tree, local notes and Gemini backend remain unchanged.
 */
const P3_API = '/366/api/v1';
const P3_ID = 'beway-p3-server-catalog';
const P3_ROUTES = new Set(['calendario','biblioteca','archivio']);
const P3_START = Date.UTC(2027,0,1);
const P3_DAY_MS = 86400000;
const P3_BRANCHES = [null,
 {name:'SENTI',color:'#FF1744'}, {name:'AGISCI',color:'#FF9100'},
 {name:'COMUNICA',color:'#FFEA00'}, {name:'VEDI',color:'#00E676'},
 {name:'AMA',color:'#2979FF'}, {name:'COSTRUISCI',color:'#651FFF'},
 {name:'SII',color:'#D500F9'}];
const P3_MONTHS = Array.from({length:13},(_,i)=>new Date(Date.UTC(2027,i,1)));
let p3Epoch=0;
const p3Html=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p3DayNumber=v=>{const n=Number(v);return Number.isInteger(n)&&n>=1&&n<=366?n:null;};
const p3Date=n=>new Date(P3_START+(n-1)*P3_DAY_MS);
const p3DateLabel=n=>new Intl.DateTimeFormat('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(p3Date(n));
const p3MonthKey=d=>d.toISOString().slice(0,7);
const p3MonthLabel=d=>new Intl.DateTimeFormat('it-IT',{month:'long',year:'numeric',timeZone:'UTC'}).format(d);
const p3SearchKey=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const p3Root=()=>document.getElementById(P3_ID);
async function p3Call(path){
 const response=await fetch(P3_API+path,{method:'GET',headers:{Accept:'application/json'},credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(18000)});
 let result;try{result=await response.json();}catch{throw new Error('Risposta del servizio non valida.');}
 if(!response.ok||result?.ok!==true){const error=new Error(result?.error?.message||'Servizio non disponibile.');error.status=response.status;throw error;}
 return result;
}
function p3Normalize(journey){
 const raw=journey?.days;
 if(!Array.isArray(raw)||raw.length!==366)throw new Error('Il catalogo non contiene ancora le 366 tappe attese.');
 const ids=new Set(),volumes=new Map(),days=[];
 for(const row of raw){
  const n=p3DayNumber(row.day_number),branch=Number(row.branch_id),volume=Number(row.volume_id);
  if(n===null||ids.has(n)||!Number.isInteger(branch)||branch<1||branch>7||!Number.isInteger(volume)||volume<1||volume>70)throw new Error('La mappatura del percorso non supera il controllo di integrit\u00e0.');
  ids.add(n);
  const day={number:n,branch,volume,title:String(row.title||''),volumeTitle:String(row.volume_title||''),format:String(row.primary_format||''),status:String(row.status||'unknown'),integrity:String(row.media_integrity_status||'pending_hash'),streamReady:row.media_integrity_status==='verified'&&typeof row.stream_url==='string'&&row.stream_url.length>0,confirmed:row.server_confirmed===true};
  days.push(day);
  if(!volumes.has(volume))volumes.set(volume,{number:volume,branch,title:day.volumeTitle,days:[],publishableSteps:0});
  const v=volumes.get(volume);
  if(v.branch!==branch||v.title!==day.volumeTitle)throw new Error('Metadati di volume incoerenti nel servizio.');
  v.days.push(day);
  if(day.streamReady)v.publishableSteps++;
 }
 days.sort((a,b)=>a.number-b.number);
 if(ids.size!==366||days[0].number!==1||days[365].number!==366||volumes.size!==70||days[365].title!=='IL MARE')throw new Error('Il percorso non supera la verifica 366/70/IL MARE.');
 return {days,volumes:[...volumes.values()].sort((a,b)=>a.number-b.number),byNumber:new Map(days.map(d=>[d.number,d])),publishedSteps:days.filter(d=>d.streamReady).length};
}
const p3BranchHtml=id=>`<span class="p3-branch" style="--p3-color:${P3_BRANCHES[id].color}">${P3_BRANCHES[id].name}</span>`;
const p3SafeDayStatus=st=>({available:'Disponibile',in_progress:'In corso',completed:'Confermato',locked:'Bloccato'})[st]||'Da verificare';
const p3CloseGuest=host=>{
 host.dataset.mode='guest';host.innerHTML='<div class="p3-shell p3-guest"><span class="p3-eyebrow">BIBLIOTECA E CALENDARIO ONLINE</span><h2>Un percorso, 366 tappe.</h2><p>Per leggere la mappatura attualmente disponibile sul server serve una sessione personale di collaudo. Nessun contenuto privato viene mostrato agli ospiti.</p><a class="p3-link-cta" href="#accesso">Accedi al collaudo</a></div>';
};
const p3CloseError=(host,message)=>{host.dataset.mode='error';host.innerHTML=`<div class="p3-shell" role="alert"><span class="p3-eyebrow">CATALOGO IN VERIFICA</span><h2>Dati non confermati.</h2><p>${p3Html(message)}</p><button class="p3-link-cta" data-p3-action="retry" type="button">Riprova</button></div>`;};
function p3VolumesResults(data,opts){
 const query=p3SearchKey(opts.query);const found=data.volumes.filter(v=>(opts.branch===0||opts.branch===v.branch)&&(!query||p3SearchKey(''+v.number+' '+v.title+' '+P3_BRANCHES[v.branch].name+' '+v.days.map(d=>d.title).join(' ')).includes(query)));
 const shown=found.slice(0,opts.limit);
 const rows=shown.map(v=>{
  const first=v.days[0].number,last=v.days[v.days.length-1].number;
  return `<article class="p3-volume" data-p3-volume="${v.number}"><div class="p3-volume-title"><span class="p3-vol-num">VOL ${String(v.number).padStart(2,'0')}</span>${p3BranchHtml(v.branch)}</div><h3>${p3Html(v.title||'Titolo da verificare')}</h3><p>${v.days.length} tappe nella bozza server · ${String(first).padStart(3,'0')}-${String(last).padStart(3,'0')}</p><p class="p3-asset-state">${v.publishableSteps>0?`${v.publishableSteps} tappe con riferimento media verificato`:'Nessuna tappa con stream pubblicabile confermato'}</p><a href="#giorno/${first}" aria-label="Apri la tappa ${first} del volume ${v.number}">Apri la prima tappa</a></article>`;
 }).join('');
 return {count:found.length,visible:shown.length,html:`<div class="p3-volume-grid">${rows||'<p class="p3-empty">Nessun volume corrisponde a questi filtri.</p>'}</div>${found.length>shown.length?`<button class="p3-load-more" type="button" data-p3-action="more">Mostra altri ${Math.min(14,found.length-shown.length)} volumi</button>`:''}`};
}
function p3MonthResults(data,opts){
 const month=P3_MONTHS.find(d=>p3MonthKey(d)===opts.month)||P3_MONTHS[0];
 const year=month.getUTCFullYear(),m=month.getUTCMonth();
 const offset=(month.getUTCDay()+6)%7;
 const limit=year===2028&&m===0?1:new Date(Date.UTC(year,m+1,0)).getUTCDate();
 const monthDays=data.days.filter(d=>p3MonthKey(p3Date(d.number))===p3MonthKey(month));
 const byDay=new Map(monthDays.map(d=>[p3Date(d.number).getUTCDate(),d]));
 let matching=0;
 const blank=Array.from({length:offset},()=>'<span class="p3-blank" aria-hidden="true"></span>').join('');
 const cells=Array.from({length:limit},(_,j)=>{
  const date=j+1,day=byDay.get(date);
  if(!day)return `<span class="p3-empty-date" aria-hidden="true">${date}</span>`;
  const yes=(!opts.branch||opts.branch===day.branch)&&(!opts.query||p3SearchKey(day.title+' '+day.volumeTitle+' '+P3_BRANCHES[day.branch].name+' '+day.number).includes(p3SearchKey(opts.query)));
  if(!yes)return `<span class="p3-empty-date" aria-label="${date} senza risultati per il filtro">${date}</span>`;
  matching++;
  return `<a class="p3-date" style="--p3-color:${P3_BRANCHES[day.branch].color}" href="#giorno/${day.number}" data-p3-day="${day.number}" aria-label="${p3Html(p3DateLabel(day.number))}: giorno ${day.number}, ${p3Html(day.title)}, ${p3SafeDayStatus(day.status)}"><strong>${date}</strong><span>${String(day.number).padStart(3,'0')}</span><i aria-hidden="true"></i></a>`;
 }).join('');
 const days='<div class="p3-weekdays" aria-hidden="true">'+['LUN','MAR','MER','GIO','VEN','SAB','DOM'].map(s=>`<span>${s}</span>`).join('')+'</div>';
 const footer=year===2028&&m===0?'<p class="p3-end-date">Il percorso include esclusivamente il 1 gennaio 2028: giorno 366, IL MARE.</p>':'';
 return {count:matching,html:`<p class="p3-month-label">${p3Html(p3MonthLabel(month))} · ${matching} tappe nel filtro</p>${days}<div class="p3-calendar-grid">${blank}${cells}</div>${footer}`};
}
function p3BuildHost(host,route,data){
 const calendar=route==='calendario';
 const options={branch:0,query:'',month:'2027-01',limit:14};
 host.p3State={route,data,options};host.dataset.mode='authenticated';host.dataset.route=route;
 const filters=`<div class="p3-controls"><label>Ramo<select name="branch" data-p3-filter="branch"><option value="0">Tutti i 7 rami</option>${P3_BRANCHES.slice(1).map((b,i)=>`<option value="${i+1}">${b.name}</option>`).join('')}</select></label><label>${calendar?'Cerca una tappa':'Cerca un volume'}<input type="search" name="query" data-p3-filter="query" autocomplete="off" placeholder="Titolo, numero o ramo" maxlength="90" /></label>${calendar?`<label>Mese<select name="month" data-p3-filter="month">${P3_MONTHS.map(d=>`<option value="${p3MonthKey(d)}">${p3Html(p3MonthLabel(d))}</option>`).join('')}</select></label>`:''}</div>`;
 const renderMode=calendar?'Calendario online':'Biblioteca · 70 volumi';
 host.innerHTML=`<div class="p3-shell"><div class="p3-heading"><div><span class="p3-eyebrow">BEWAY 366 · DATI DAL SERVER</span><h2>${renderMode}</h2><p class="p3-subtitle">${calendar?'Dal 1 gennaio 2027 al 1 gennaio 2028, incluso il giorno aggiuntivo IL MARE.':'Sette rami e settanta volumi: indice ricostruito dalle 366 tappe attualmente esposte dal backend.'}</p></div><div class="p3-counter"><strong>${calendar?'366':'70'}</strong><span>${calendar?'giorni':'volumi'}</span></div></div><div class="p3-alert" role="note"><strong>Mappatura in verifica.</strong> I 15 scarti giorno-volume restano da riconciliare con gli originali. I file e i media sono distribuiti solo se hash, diritti e autorizzazioni lo consentono; questo indice non certifica la pubblicazione.</div><div class="p3-facts"><span>7 rami</span><span>70 volumi</span><span>366 tappe</span><span>560 slot media attesi (non acquisiti)</span></div><div class="p3-tabs"><a href="#biblioteca" ${!calendar?'aria-current="page"':''}>70 volumi</a><a href="#calendario" ${calendar?'aria-current="page"':''}>Calendario 366</a><a href="#percorso">Bifr\u00f6st 3D</a></div>${filters}<div class="p3-count" role="status" aria-live="polite"></div><div class="p3-results"></div><p class="p3-source">Origine: GET /journey con sessione server. ${data.publishedSteps} tappe con stream verificato esposto in questa risposta. Nessun player viene attivato da questa schermata.</p></div>`;
 p3RenderResults(host);
}
function p3RenderResults(host){
 const s=host.p3State;if(!s||!host.isConnected)return;
 const result=s.route==='calendario'?p3MonthResults(s.data,s.options):p3VolumesResults(s.data,s.options);
 const target=host.querySelector('.p3-results');if(target)target.innerHTML=result.html;
 const count=host.querySelector('.p3-count');if(count)count.textContent=s.route==='calendario'?`${result.count} tappe del mese rispondono ai filtri.`:`${result.count} volumi trovati; ${result.visible} visualizzati.`;
}
async function p3Mount(route){
 const host=p3Root();if(!host||!host.isConnected)return;const rev=++p3Epoch;
 host.dataset.mode='loading';host.innerHTML='<div class="p3-shell" role="status">Lettura della biblioteca e del calendario dal server...</div>';
 try {
  await p3Call('/me');if(rev!==p3Epoch||!host.isConnected)return;
  const journey=await p3Call('/journey');if(rev!==p3Epoch||!host.isConnected)return;
  p3BuildHost(host,route,p3Normalize(journey));
 }catch(error){if(rev!==p3Epoch||!host.isConnected)return;host.p3State=null;
  if(error.status===401)p3CloseGuest(host);else p3CloseError(host,error.message);
 }
}
function p3Change(event){const host=p3Root(),state=host?.p3State,el=event.target?.closest('[data-p3-filter]');if(!host||!state||!el)return;
 const name=el.dataset.p3Filter;
 if(name==='query')state.options.query=String(el.value).slice(0,90);
 if(name==='branch')state.options.branch=Math.max(0,Math.min(7,Number(el.value)||0));
 if(name==='month'&&P3_MONTHS.some(d=>p3MonthKey(d)===el.value))state.options.month=el.value;
 state.options.limit=14;p3RenderResults(host);
}
function p3Click(event){const button=event.target.closest('[data-p3-action]');if(!button)return;
 const host=p3Root();if(!host)return;
 if(button.dataset.p3Action==='retry')void p3Mount(document.getElementById('app')?.dataset.route||'biblioteca');
 if(button.dataset.p3Action==='more'&&host.p3State){host.p3State.options.limit+=14;p3RenderResults(host);}
}
function p3Install(){
 const app=document.getElementById('app');if(!app)return;const route=app.dataset.route;
 if(!P3_ROUTES.has(route)||app.querySelector('#'+P3_ID))return;
 const section=document.createElement('section');section.id=P3_ID;section.className='p3-root';section.setAttribute('aria-label','Biblioteca e calendario del percorso verificati dal server');app.prepend(section);
 section.addEventListener('input',p3Change);section.addEventListener('change',p3Change);section.addEventListener('click',p3Click);
 void p3Mount(route);
}
function p3Start(){const app=document.getElementById('app');if(!app)return;let queued=false;
 const observer=new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;p3Install();});});observer.observe(app,{childList:true});
 window.addEventListener('hashchange',()=>setTimeout(p3Install,60));p3Install();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',p3Start,{once:true});else p3Start();
