import calendar from './data/CALENDAR_366_SEED.mjs';
import journey from './data/JOURNEY_366_PLAN_v3.mjs';
import {dayDetails} from './p9-navigator.mjs';

const fold = text => text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const monthTitle = new Intl.DateTimeFormat('it-IT',{month:'long',year:'numeric',timeZone:'UTC'});
const months = new Map(), rhythm = new Map(), volumes = new Map();
const plan = new Map(journey.days.map(d=>[d.day_number,d]));
const entries = calendar.items.map(d=>{
  const n=d.day_number, day=dayDetails(n), j=plan.get(n);
  const matched = day.iso===d.calendar_date && j?.editorial_date===day.iso &&
    d.volume_id===j.volume_id && d.branch_id===j.branch_id && d.volume_title===j.volume_title;
  const month=day.iso.slice(0,7);
  months.set(month,monthTitle.format(new Date(day.iso)));
  const weekday=(new Date(day.iso).getUTCDay()+6)%7;
  rhythm.set(weekday,day.date.split(' ')[0]+' · '+day.branch);
  const volume=matched ? d.volume_code : '';
  const title=matched ? (n===366 ? 'IL MARE' : d.volume_title) : 'Volume da confermare';
  const branch=matched ? d.branch_code.slice(4) : '';
  if (matched) volumes.set(volume,volume+' · '+title);
  const search=fold([day.iso,day.iso.split('-').reverse().join('/'),day.date,day.branch,title,branch,volume].join(' '));
  return {...day,weekday,month,matched,title,branchName:branch,volume,search};
});

export function mount(root) {
  const box=document.createElement('section');
  box.className='bw21';
  box.setAttribute('aria-label','Ricerca nel calendario');
  box.innerHTML=`
    <style>
    .bw21,.bw21 *{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}
    .bw21 label{display:block;margin:.6rem 0;font-size:.95rem}
    .bw21 select,.bw21 input{display:block;font:1rem/1.35 system-ui;color:#fff;background:#211e2c;border:1px solid #98875f;border-radius:.75rem;min-height:46px;width:100%;padding:.55rem;text-overflow:ellipsis}
    .bw21 input::placeholder{color:#ccc5d1}
    .bw21 .bw21-month{display:grid;grid-template-columns:46px 1fr 46px;align-items:end;gap:6px}
    .bw21 .bw21-month label{margin:0}
    .bw21 button:disabled{opacity:.42;cursor:default}
    .bw21 .bw21-filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:.25rem}
    .bw21 small,.bw21 time{display:block;color:#dbd4e5;line-height:1.55}
    .bw21 [role=status]{color:#ffdc81;font-weight:600;margin:.8rem 0}
    .bw21 ul{list-style:none;padding:0;display:grid;gap:.6rem}
    .bw21 li{margin:0;padding:0}
    .bw21 a{display:block;color:#fff;text-decoration:none;background:#221e2e;border-radius:.8rem;padding:.8rem;border-left:5px solid var(--tone);scroll-margin-top:6rem}
    .bw21 a:hover,.bw21 a:focus-visible{background:#332c42}
    .bw21 strong{display:block;margin:.25rem 0}
    .bw21 :focus-visible{outline:2px solid #61ffcf;outline-offset:2px}
    </style>
    <div class="bw21-month">
      <button type="button" aria-label="Mese precedente">‹</button>
      <label>Mese<select name="month"><option value="">Tutto il percorso</option></select></label>
      <button type="button" aria-label="Mese successivo">›</button>
    </div>
    <label>Cerca nel periodo scelto<input type="search" autocomplete="off" placeholder="Numero, data o titolo" maxlength="100"></label>
    <div class="bw21-filters">
      <label>Ritmo settimanale<select name="weekday"><option value="">Tutti i giorni</option></select></label>
      <label>Volume<select name="volume"><option value="">Tutti i volumi</option><option value="?">Da confermare</option></select></label>
    </div>
    <small>Il colore indica il ritmo settimanale. Il ramo del volume può essere diverso. Aprire una tappa non la sblocca.</small>
    <p role="status" aria-atomic="true"></p>
    <button type="button" class="bw21-clear">Azzera filtri</button>
    <ul aria-label="Tappe trovate"></ul>
    <button type="button" class="bw21-more">Mostra altre tappe</button>`;
  const get=selector=>box.querySelector(selector);
  const [prev,next]=box.querySelectorAll('.bw21-month button');
  const [month,weekday,volume]=box.querySelectorAll('select');
  const query=get('input'), list=get('ul'), status=get('[role=status]'), more=get('.bw21-more');
  for(const [select,options] of [[month,months],[weekday,[...rhythm].sort(([a],[b])=>a-b)],[volume,volumes]]){
    for(const [value,title] of options)select.add(new Option(title,String(value)));
  }
  month.selectedIndex=1;
  let found, shown;
  function appendPage(focus=false){
    const first=shown;
    for(const d of found.slice(first,first+31)){
      const row=document.createElement('li'), a=document.createElement('a');
      a.href='#giorno/'+d.number;
      a.style.setProperty('--tone',d.color);
      const time=document.createElement('time'), title=document.createElement('strong'), detail=document.createElement('small');
      time.dateTime=d.iso;
      time.textContent=d.date+' · '+d.branch;
      title.textContent='Giorno '+d.number+' · '+d.title;
      detail.textContent=d.matched ? d.volume+' · Ramo '+d.branchName+' →' : 'Calendario e percorso da allineare →';
      a.append(time,title,detail);
      row.append(a);
      list.append(row);
      shown++;
    }
    more.hidden=shown===found.length;
    status.textContent=found.length ? 'Tappe visibili: '+shown+' su '+found.length : 'Nessuna tappa. Cambia periodo o azzera i filtri.';
    if(focus) list.children[first]?.firstChild.focus();
  }
  function render(){
    prev.disabled=month.selectedIndex<=1;
    next.disabled=month.selectedIndex===0||month.selectedIndex===month.length-1;
    const q=fold(query.value), words=q.split(/\s+/);
    found=entries.filter(d=>
      (!month.value||month.value===d.month)&&
      (!weekday.value||Number(weekday.value)===d.weekday)&&
      (!volume.value||(volume.value==='?'?!d.matched:volume.value===d.volume))&&
      (/^\d+$/.test(q)?Number(q)===d.number:words.every(w=>d.search.includes(w)))
    );
    shown=0;list.replaceChildren();appendPage();
  }
  for(const selector of [month,weekday,volume])selector.onchange=render;
  query.oninput=render;
  prev.onclick=()=>{month.selectedIndex--;render();if(prev.disabled)month.focus()};
  next.onclick=()=>{month.selectedIndex++;render();if(next.disabled)month.focus()};
  get('.bw21-clear').onclick=()=>{
    month.value=weekday.value=volume.value=query.value='';
    render();query.focus();
  };
  more.onclick=()=>appendPage(true);
  root.replaceChildren(box);
  render();
  return ()=>box.remove();
}
