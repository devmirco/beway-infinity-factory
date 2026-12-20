import books from './data/VOLUMES_70_CATALOG_v3.mjs';
import media from './data/MEDIA_CATALOG_DRIVE_635_v1.mjs';
const types={audio:'Audio',video:'Video',infographic:'Infografiche',slide:'Slide',mindmap:'Mappe mentali'};
const stop=new Set('nella nelle senza come alla dello della degli delle ogni quando dalla alle sono dove cosa dall nello sulla tuoi tuoi puo anche prima dopo oltre fare agli questa questo negli nelle tra per con non piu che gli dei una del sul'.split(' '));
function terms(text){
 return new Set((text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().match(/[a-z0-9]{3,}/g)||[]).filter(t=>!stop.has(t)))
}
const docs=books.volumes.map(v=>{
 const files=media.assets.filter(f=>f.volume_id===v.volume_id&&f.branch_id===v.branch_id&&Object.hasOwn(types,f.type));
 const words=terms([v.title,v.subtitle,...files.map(f=>f.title.replace(/^(audio|video|slide|mindmap|infografica\d*) /i,''))].join(' '));
 return {v,files,words}
});
const frequencies=new Map();
for(const d of docs)for(const t of d.words)frequencies.set(t,(frequencies.get(t)||0)+1);
function weight(t){return Math.log((docs.length+1)/(frequencies.get(t)+1))}
function search(tokens,kind,seed){
 const candidates=docs.filter(d=>!kind||d.files.some(f=>f.type===kind));
 const rank=candidates.map(d=>{
  const common=[...d.words].filter(t=>tokens.has(t)).sort((a,b)=>weight(b)-weight(a));
  const score=common.reduce((sum,t)=>sum+weight(t)**2,0)/Math.sqrt(d.words.size);
  return {...d,score,common}
 }).filter(d=>d.v.code!==seed&&(!tokens.size||d.score>0));
 return rank.sort((a,b)=>b.score-a.score||a.v.volume_id-b.v.volume_id)
}
export function mount(root){
 const host=document.createElement('section');host.className='bw82';root.append(host);
 host.innerHTML=`<style>.bw82{line-height:1.55;overflow-wrap:anywhere}.bw82 :is(input,select,button){box-sizing:border-box;width:100%;font:inherit;padding:.6rem;min-height:44px;background:#1a1725;border:1px solid #b09952;border-radius:12px;color:#fff;margin:.35rem 0}.bw82 article{border-top:1px solid #746137;margin-top:1rem}.bw82 summary{color:#ffdc81;cursor:pointer;padding:.6rem 0}.bw82 [hidden]{display:none}</style>
 <p>Cerca nei titoli, nei sottotitoli e nei nomi dei materiali dei 70 volumi. I collegamenti dipendono dalle parole condivise, con più peso per quelle rare. La ricerca resta sul dispositivo.</p>
 <label>Parole chiave<input type="search" maxlength="120" autocomplete="off" placeholder="Es. motivazione"></label>
 <label>Formato<select><option value="">Tutti i formati</option></select></label>
 <button type="button" hidden>Torna alla ricerca</button><p role="status" tabindex="-1"></p>
 <div></div><button type="button">Mostra altri risultati</button>`;
 const [query,kind,back,status,list,more]=host.querySelectorAll('input,select,button,p[role=status],div');
 for(const [k,v] of Object.entries(types))kind.add(new Option(v,k));
 let seed=null,limit=6;
 function add(parent,tag,text){const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
 function render(focus=false){
  const tokens=seed?.words||terms(query.value);
  const hits=!seed&&query.value.trim()&&!tokens.size?[]:search(tokens,kind.value,seed?.v.code);
  back.hidden=!seed;
  status.textContent=(seed?'Volumi affini a '+seed.v.code+' · ':'')+(hits.length?hits.length+' risultati.':'Nessun risultato. Prova un altro termine o formato.');
  list.replaceChildren();more.hidden=hits.length<=limit;
  for(const d of hits.slice(0,limit)){
   const a=add(list,'article','');a.dataset.code=d.v.code;
   add(a,'h3',d.v.code+' · '+d.v.title);add(a,'p',d.v.subtitle);
   if(d.common.length)add(a,'small','Parole in comune · '+d.common.slice(0,4).join(', '));
   const files=d.files.filter(f=>!kind.value||f.type===kind.value);
   const detail=add(a,'details','');add(detail,'summary','Materiali in catalogo · '+files.length);
   for(const f of files){const item=add(detail,'p',types[f.type]+' · '+f.title);item.dataset.kind=f.type}
   add(detail,'small','Fonte · Inventario Drive e catalogo v3. Solo metadati. Per la consultazione occorre una copia verificata e autorizzata.');
   const link=add(a,'button','Cerca volumi affini');link.type='button';link.onclick=()=>{seed=d;limit=6;render(true)};
  }
  if(focus)status.focus()
 }
 back.onclick=()=>{seed=null;limit=6;render(true)};
 more.onclick=()=>{const old=limit;limit+=6;render();list.children[old]?.querySelector('summary').focus()};
 query.oninput=()=>{seed=null;limit=6;render()};kind.onchange=()=>{limit=6;render()};render();
 return ()=>{query.value='';host.remove()}
}
