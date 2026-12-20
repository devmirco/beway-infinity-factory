import calendar from './data/CALENDAR_366_SEED.mjs';
import journey from './data/JOURNEY_366_PLAN_v3.mjs';
import books from './data/VOLUMES_70_CATALOG_v3.mjs';
import media from './data/MEDIA_CATALOG_DRIVE_635_v1.mjs';
import {vault} from './p47-vault.mjs';
const catalog=books.volumes;
const branches=['SENTI','AGISCI','COMUNICA','VEDI','AMA','COSTRUISCI','SII'];
const colors=['#FF1744','#FF9100','#FFEA00','#00E676','#2979FF','#651FFF','#D500F9'];
// Metadata only. Calendar v1 and Journey v1.2 draft disagree on 15 days.
const formats={video:'Video',audio:'Audio',infographic:'Infografica',worksheet:'Scheda operativa',morning_letter:'Lettera del mattino',two_minute_gesture:'Gesto di due minuti'};
const sourceHash='28fff344877b10d22ce9a505512d801da6fd0260cd12f25268b2a2b105b48a5f';
function contextualDays(v){
 if(books.canonical_source_sha256!==sourceHash)return [];
 return journey.days.filter(d=>{
  const n=d.day_number,c=calendar.items[n-1];
  return Number.isInteger(n)&&n>=v.day_start&&n<=v.day_end&&c?.day_number===n&&c.mapping_status==='verified'&&
   c.volume_id===v.volume_id&&d.volume_id===v.volume_id&&c.volume_code===v.code&&
   c.volume_title===v.title&&d.volume_title===v.title&&c.branch_id===v.branch_id&&d.branch_id===v.branch_id&&
   c.calendar_date===d.editorial_date&&c.is_extra_day===d.is_extra_day&&Object.hasOwn(formats,d.primary_format);
 });
}
const sizes=[100,115,130,150,175,200];
const key='reader52';
export function mount(root){
 const saved=vault.get(key,{});
 let current=catalog.find(v=>v.code===saved?.code)||catalog[0];
 let size=sizes.includes(saved?.size)?saved.size:100;
 let version=0,utterance=null,voice=null;
 const synth=window.speechSynthesis;
 const panel=document.createElement('section');
 panel.className='bw52';panel.lang='it';
 panel.innerHTML=`
 <style>
 .bw52{font:1rem/1.5 system-ui;color:#fff9ed;overflow-wrap:anywhere;max-width:100%}
 .bw52 *{box-sizing:border-box;min-width:0;max-width:100%}
 .bw52 :is(select,button){min-height:44px;background:#191720;color:#fff9ed;border:1px solid #aa9566;border-radius:12px;padding:.55rem;font:inherit;white-space:normal;cursor:pointer}
 .bw52 select{display:block;width:100%;margin:.5rem 0}
 .bw52 :disabled{opacity:.6;cursor:default}
 .bw52 :focus-visible{outline:3px solid #75ffd4;outline-offset:2px;scroll-margin-top:6rem}
 .bw52 .bar52{display:flex;flex-wrap:wrap;gap:.45rem;align-items:center;margin:.6rem 0}
 .bw52 .bar52>*{flex:1 1 auto}
 .bw52 article{color:#fff7e2;background:linear-gradient(140deg,#282138,#13101b);border-radius:1rem;border-top:4px solid var(--tone52);padding:1rem;font:var(--size52)/1.6 Georgia,serif}
 .bw52 article h3{margin:.5em 0;line-height:1.2;color:#ffe4a0;font-size:1.45em;font-family:inherit;scroll-margin-top:6rem}
 .bw52 article p{margin:0;color:inherit;font:inherit}
 .bw52 article small{font:600 .85em/1.4 system-ui;letter-spacing:.04em}
 .bw52 .bw60 a{display:block;color:#9bffdc;padding:.65rem 0;min-height:44px;text-decoration:underline;text-underline-offset:.2rem}
 .bw52 ul{padding-left:1.1em}
 .bw52 li{margin-bottom:.55em}
 .bw52 summary,.bw52 label{color:#ffdc81}
 .bw52 summary{font:.95em/1.5 system-ui;cursor:pointer;min-height:44px;padding:.6em 0}
 .bw52 [role=status]{font-size:.92em;color:#e3ddcf}
 </style>
 <p>Titoli, sottotitoli e indice dei materiali del catalogo. I testi integrali richiedono la pubblicazione autorizzata.</p>
 <label>Scegli il volume<select name="volume"></select></label>
 <div class="bar52"><button type="button" aria-label="Riduci testo">A−</button><button type="button" aria-label="Ripristina dimensione"></button><button type="button" aria-label="Ingrandisci testo">A+</button></div>
 <div class="bar52"><button type="button">Ascolta la scheda</button><button type="button">Ferma</button></div>
 <p role="status"></p>
 <article><small></small><h3 tabindex="-1"></h3><p></p><details><summary></summary><ul></ul></details></article>
 <div class="bar52"><button type="button">Precedente</button><button type="button">Successivo</button></div>
 <div class="bw60">
 <h4>Tappe collegate</h4>
 <p class="bw60-note"></p>
 <nav aria-label="Tappe del volume"></nav>
 <p>Fonte dei titoli e sottotitoli · Manuale d’uso BEWAY 366, Edizione Zero, di Mirco Pregnolato. Le date e i formati provengono dal calendario e dal piano editoriale.</p>
 <a href="https://beway.life/366" target="_blank" rel="noopener noreferrer">BEWAY 366 · sito indicato nel manuale ↗</a>
 </div>
 <label>Altri volumi dello stesso ramo<select name="related"></select></label>
 <p role="status"></p>`;
 root.append(panel);
 const [vol,related]=panel.querySelectorAll('select');
 const [smaller,reset,bigger,play,stop,prev,next]=panel.querySelectorAll('button');
 const [audioStatus,saveStatus]=panel.querySelectorAll('[role=status]');
 const find=s=>panel.querySelector(s);
 const heading=find('h3'),details=find('details'),items=find('ul');
 for(const v of catalog)vol.add(new Option(v.code+' · '+v.title,v.code));
 function persist(){
  const rev=++version;
  saveStatus.textContent='Salvataggio…';
  vault.set(key,{code:current.code,size}).then(()=>{
   if(version===rev)saveStatus.textContent='Scheda e dimensione salvate su questo dispositivo.';
  }).catch(()=>{
   if(version===rev)saveStatus.textContent='Salvataggio non riuscito. Riapri lo spazio privato e riprova.';
  });
 }
 function audio(){
  voice=synth&&window.SpeechSynthesisUtterance?synth.getVoices().find(v=>v.localService===true&&/^it(?:[-_]|$)/i.test(v.lang)):null;
  play.disabled=!voice||!!utterance;
  stop.disabled=!utterance;
  audioStatus.textContent=utterance?'Lettura in corso…':voice?'Voce italiana sul dispositivo. Apri l’indice per ascoltare anche i titoli dei materiali.':'Voce italiana locale non disponibile su questo dispositivo.';
 }
 function silence(){
  if(utterance){utterance.onend=utterance.onerror=null;utterance=null;synth.cancel()}
  audio();
 }
 play.onclick=()=>{
  audio();if(!voice||utterance)return;
  const text=[current.title,current.subtitle,...(details.open?[...items.children].map(n=>n.textContent):[])].join('. ');
  const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;utterance=u;
  u.onend=()=>{if(utterance===u){utterance=null;audio()}};
  u.onerror=()=>{if(utterance===u){utterance=null;audio();audioStatus.textContent='Voce locale non disponibile. Riprova dal dispositivo.'}};
  audio();try{synth.speak(u)}catch{u.onerror()}
 };
 stop.onclick=silence;
 function scale(n){
  size=n;panel.style.setProperty('--size52',size/100+'rem');
  reset.textContent=size+'%';smaller.disabled=size===sizes[0];bigger.disabled=size===sizes.at(-1);
 }
 function show(v,save=true){
  if(!v)return;
  silence();current=v;vol.value=v.code;
  const i=catalog.indexOf(v);
  prev.disabled=i===0;next.disabled=i===catalog.length-1;
  panel.style.setProperty('--tone52',colors[v.branch_id-1]);
  find('small').textContent=branches[v.branch_id-1]+' · '+v.code+' / '+catalog.length;
  heading.textContent=v.title;find('article p').textContent=v.subtitle;
  related.replaceChildren(new Option('Vai a un altro volume',''));
  for(const other of catalog.filter(x=>x.branch_id===v.branch_id&&x!==v))related.add(new Option(other.code+' · '+other.title,other.code));
  items.replaceChildren();details.open=false;
  for(const asset of media.assets.filter(a=>a.volume_id===v.volume_id)){
   const li=document.createElement('li');li.textContent=asset.title;items.append(li);
  }
  find('summary').textContent='Indice dei materiali · '+items.childElementCount;
  const nav=find('.bw60 nav'),days=contextualDays(v);
  nav.replaceChildren();
  find('.bw60-note').textContent=days.length?'Le date coincidono nei due indici. I formati sono previsti dal piano. L’apertura della tappa non sblocca i materiali.':'Non ci sono tappe concordanti per questo volume.';
  for(const d of days){
   const link=document.createElement('a');
   link.href='#giorno/'+d.day_number;
   link.textContent='Giorno '+d.day_number+(d.is_extra_day?' · IL MARE':'')+' · '+d.editorial_date.split('-').reverse().join('/')+' · '+formats[d.primary_format];
   nav.append(link);
  }
  if(save){persist();heading.focus()}
  else saveStatus.textContent=saved?.code===v.code?'Ultima scheda riaperta sul dispositivo.':'La posizione di lettura verrà salvata sul dispositivo.';
 }
 for(const select of [vol,related])select.onchange=()=>show(catalog.find(v=>v.code===select.value));
 prev.onclick=()=>show(catalog[catalog.indexOf(current)-1]);
 next.onclick=()=>show(catalog[catalog.indexOf(current)+1]);
 for(const [b,step] of [[smaller,-1],[reset,0],[bigger,1]])b.onclick=()=>{scale(step?sizes[sizes.indexOf(size)+step]:100);persist()};
 function hidden(){if(document.hidden)silence()}
 document.addEventListener('visibilitychange',hidden);
 synth?.addEventListener('voiceschanged',audio);
 scale(size);show(current,false);
 return ()=>{version++;synth?.removeEventListener('voiceschanged',audio);document.removeEventListener('visibilitychange',hidden);silence();panel.remove()};
}
