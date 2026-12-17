import books from './data/VOLUMES_70_CATALOG_v3.mjs';
import media from './data/MEDIA_CATALOG_DRIVE_635_v1.mjs';
import {validateMediaDescriptor,renderVerifiedMedia} from './p10-verified-player.mjs';
import {vault} from './p47-vault.mjs';

const sections=['RADICI','TRONCO','SENTI','AGISCI','COMUNICA','VEDI','AMA','COSTRUISCI','SII'];
const colors=['#D4AF37','#FFD700','#FF1744','#FF9100','#FFEA00','#00E676','#2979FF','#651FFF','#D500F9'];
const kinds={audio:'Audio',video:'Video',slide:'Slide',infographic:'Infografiche',mindmap:'Mappe mentali',manual:'Manuale',journal:'Diario'};
const clean=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const groups=books.volumes.map(v=>({id:v.code,section:sections[v.branch_id+1],title:v.title,subtitle:v.subtitle,assets:media.assets.filter(m=>m.volume_id===v.volume_id)}));
for(const section of sections)groups.push({id:section,section,title:section,subtitle:'Materiali della sezione',assets:media.assets.filter(m=>m.section_name===section&&m.volume_id===null)});
function approved(asset){
 try{validateMediaDescriptor(asset);return true}catch{return false}
}
function node(tag,text,parent){
 const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
}
function action(text,parent,fn){
 const b=node('button',text,parent);b.type='button';b.onclick=fn;return b;
}
const key='library24';
export function mount(root){
 const source=vault.get(key,{});
 let state=source&&typeof source==='object'?structuredClone(source):{};
 let page=0,active=false;
 const panel=node('section','',root);panel.className='bw24';
 panel.innerHTML=`
 <style>
 .bw24{font:1rem/1.5 system-ui;color:#faf6eb;overflow-wrap:anywhere;max-width:100%}
 .bw24 *{box-sizing:border-box;min-width:0;max-width:100%}
 .bw24 [hidden]{display:none!important}
 .bw24 :is(button,input,select,textarea){font:inherit;color:inherit;min-height:44px;background:#191720;border:1px solid #aa9566;border-radius:12px;padding:.65rem}
 .bw24 :is(input,textarea,select){width:100%;display:block}
 .bw24 label{display:block;color:#ffdf91;margin-top:.7rem}
 .bw24 .row24{display:flex;flex-wrap:wrap;gap:.5rem;align-items:end;margin:.6rem 0}
 .bw24 .row24>*{flex:1 1 11rem}
 .bw24 .result24{display:block;width:100%;text-align:left;border-left:5px solid var(--tone)!important;margin:.55rem 0}
 .bw24 small{display:block;color:#e3c991}
 .bw24 h3{margin:.5rem 0;color:#ffdc81;scroll-margin-top:6rem}
 .bw24 article{background:#121219;border:1px solid #635437;border-radius:14px;padding:.85rem;margin:.75rem 0}
 .bw24 button{cursor:pointer;white-space:normal}
 .bw24 button:disabled{opacity:.55;cursor:default}
 .bw24 :focus-visible{outline:3px solid #67e9df;outline-offset:2px;scroll-margin-top:6rem}
 .bw24 button[aria-pressed=true]{color:#ffe49e!important;border-color:#ffc653!important}
 </style>
 <div class="search24">
 <label>Cerca nella biblioteca<input type="search" autocomplete="off" spellcheck="false" placeholder="Volume, titolo, materiale o nota"></label>
 <div class="row24"><label>Sezione<select name="branch"></select></label><label>Formato<select name="format"></select></label></div>
 <div class="row24"><label>Raccolta<select name="set"><option value="">Tutto</option><option value="volumes">Volumi</option><option value="extras">Materiali di sezione</option><option value="saved">Preferiti</option><option value="notes">Con note</option><option value="marked">Con segnalibri</option></select></label>
 <label>Ordine<select name="sort"><option value="">Catalogo</option><option value="alpha">Titolo A–Z</option><option value="reverse">Titolo Z–A</option></select></label></div>
 <button type="button">Azzera filtri</button>
 <p role="status" tabindex="-1"></p>
 <div class="results24"></div><div class="row24"><button type="button">Precedente</button><button type="button">Successiva</button></div>
 </div>
 <div class="detail24" hidden></div>`;
 const find=sel=>panel.querySelector(sel);
 const input=find('input'),[branch,format,set,sort]=panel.querySelectorAll('select');
 const [reset,prev,next]=panel.querySelectorAll('button'),list=find('.results24'),status=find('[role=status]'),search=find('.search24'),detail=find('.detail24');
 branch.add(new Option('Tutte',''));for(const s of sections)branch.add(new Option(s,s));
 format.add(new Option('Tutti',''));for(const [id,title] of Object.entries(kinds))format.add(new Option(title,id));
 const data=g=>state[g.id]||{};
 const marked=(g,a)=>data(g).marks?.includes(a.id)===true;
 function filtered(g){
  const needle=clean(input.value);
  const base=clean([g.id,g.title,g.subtitle,g.section,data(g).note].join(' '));
  return g.assets.filter(a=>(!format.value||format.value===a.type)
    &&(set.value!=='marked'||marked(g,a))
    &&(!needle||needle.split(' ').every(t=>base.includes(t)||clean(a.title).includes(t)||(/^\d+$/.test(t)&&g.id==='V'+t.padStart(2,'0')))));
 }
 function render(){
  const rows=groups.filter(g=>(!branch.value||g.section===branch.value)&&
   (set.value!=='saved'||data(g).saved)&&(set.value!=='notes'||data(g).note)&&
   (set.value!=='volumes'||g.id!==g.section)&&(set.value!=='extras'||g.id===g.section)&&filtered(g).length);
  if(sort.value)rows.sort((a,b)=>a.title.localeCompare(b.title,'it')*(sort.value==='alpha'?1:-1));
  const pages=Math.ceil(rows.length/8);page=Math.max(0,Math.min(pages-1,page));
  const volumes=rows.filter(g=>g.id!==g.section).length;
  const materials=rows.reduce((n,g)=>n+filtered(g).length,0);
  status.textContent=rows.length?volumes+(volumes===1?' volume · ':' volumi · ')+(rows.length-volumes)+(rows.length-volumes===1?' sezione · ':' sezioni · ')+materials+(materials===1?' materiale · pagina ':' materiali · pagina ')+(page+1)+' di '+pages:'Nessun risultato. Prova a cambiare i filtri.';
  prev.disabled=page===0;next.disabled=page+1>=pages;
  list.replaceChildren();
  for(const g of rows.slice(page*8,page*8+8)){
   const btn=action('',list,()=>show(g));btn.className='result24';btn.dataset.id=g.id;
   btn.style.setProperty('--tone',colors[sections.indexOf(g.section)]);
   node('small',(g.id===g.section?'Sezione':g.id+' · '+g.section)+(data(g).saved?' · Preferito':'')+(data(g).note?' · Nota':'')+(data(g).marks?.length?' · Segnalibro':''),btn);
   node('strong',g.title,btn);
  }
 }
 function show(g){
  search.hidden=true;detail.hidden=false;detail.replaceChildren();
  action('Torna ai risultati',detail,()=>{
   detail.replaceChildren();detail.hidden=true;search.hidden=false;render();
   (list.querySelector('[data-id="'+g.id+'"]')||status).focus();
  });
  const title=node('h3',g.id===g.section?g.title:g.id+' · '+g.section+' · '+g.title,detail);title.tabIndex=-1;
  node('p',g.subtitle,detail);
  const fav=action('',detail,()=>save({saved:!data(g).saved},'Preferiti aggiornati.'));
  const label=node('label','Nota privata',detail),note=node('textarea','',label);
  note.rows=3;note.maxLength=2000;note.autocomplete='off';note.spellcheck=false;note.value=data(g).note||'';
  const controls=node('div','',detail);controls.className='row24';
  const saveBtn=action('Salva nota',controls,()=>save({note:note.value.trim()},'Nota salvata sul dispositivo.'));
  const remove=action('Elimina nota',controls,()=>{
   if(confirm('Eliminare la nota salvata e il testo in modifica?'))save({note:''},'Nota eliminata.');
  });
  node('small','Salva prima di chiudere. I dati restano nel tuo archivio locale.',detail);
  const message=node('p','',detail);message.setAttribute('role','status');
  const buttons=[];
  function refresh(){
   fav.textContent=data(g).saved?'Rimuovi dai preferiti':'Aggiungi ai preferiti';
   fav.setAttribute('aria-pressed',String(!!data(g).saved));
   remove.disabled=!data(g).note;saveBtn.disabled=!note.value.trim()||note.value.trim()===data(g).note;
   for(const [b,a] of buttons){
    b.textContent=marked(g,a)?'Togli segnalibro':'Metti segnalibro';
    b.setAttribute('aria-pressed',String(marked(g,a)));b.setAttribute('aria-label',b.textContent+' · '+a.title);
   }
  }
  async function save(change,notice){
   if(active)return;
   active=true;const record={...data(g),...change},draft={...state,[g.id]:record};
   if(!record.saved&&!record.note&&!record.marks?.length)delete draft[g.id];
   const focus=document.activeElement;
   detail.inert=true;message.textContent='Salvataggio…';
   try{
    await vault.set(key,draft);
    if(!panel.isConnected)return;
    state=draft;
    if('note' in change)note.value=change.note;
    message.textContent=notice;
   }catch{message.textContent='Salvataggio non riuscito. Riprova.'}
   finally{active=false;detail.inert=false;if(panel.isConnected){refresh();if(detail.contains(focus)&&!focus.disabled)focus.focus()}}
  }
  note.oninput=refresh;
  const assets=filtered(g);
  node('h3','Materiali · '+assets.length+' di '+g.assets.length,detail);
  const mediaList=node('div','',detail);
  function draw(rows){
   buttons.length=0;mediaList.replaceChildren();
   for(const a of rows){
    const card=node('article','',mediaList);
    node('small',kinds[a.type]+' · '+(a.size_bytes/1048576).toLocaleString('it-IT',{maximumFractionDigits:2})+' MB',card);
    node('strong',a.title,card);
    if(approved(a)){
     const slot=node('div','',card);
     action('Apri materiale',slot,()=>{renderVerifiedMedia(slot,a)});
    }else node('p','Catalogato · in attesa di pubblicazione verificata.',card);
    const mark=action('',card,()=>{
     const ids=new Set(data(g).marks||[]);
     if(ids.has(a.id))ids.delete(a.id);else ids.add(a.id);
     save({marks:[...ids]},'Segnalibri aggiornati.');
    });
    buttons.push([mark,a]);
   }
   refresh();
  }
  if(assets.length<g.assets.length){
   const all=action('Mostra tutti i materiali della scheda',detail,()=>{draw(g.assets);all.remove();detail.querySelectorAll('h3')[1].textContent='Materiali · '+g.assets.length;title.focus()});
   mediaList.before(all);
  }
  draw(assets);title.focus();
 }
 search.oninput=()=>{page=0;render()};
 reset.onclick=()=>{input.value=branch.value=format.value=set.value=sort.value='';page=0;render();input.focus()};
 prev.onclick=()=>{page--;render();status.focus()};
 next.onclick=()=>{page++;render();status.focus()};
 render();
 return ()=>{state={};panel.remove()};
}
