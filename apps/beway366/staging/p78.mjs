import {vault} from './p47-vault.mjs';
import catalog from './data/VOLUMES_70_CATALOG_v3.mjs';
const key='branco.study.v1',vols=new Map(catalog.volumes.map(v=>[v.volume_id,v]));
const roles=['Lettura','Conduzione','Sintesi','Domande'];
const title=id=>vols.get(id).code+' · '+vols.get(id).title;
async function packet(steps){
 const data={format:'BEWAY366-study-1',catalog:catalog.catalog_version,steps:steps.map(({volume,role})=>({volume,role}))};
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(data)));
 return JSON.stringify({...data,sha256:Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')});
}
async function inspect(file){
 if(!file||file.size>8192)throw Error();
 const text=await file.text(),{steps}=JSON.parse(text);
 if(!Array.isArray(steps)||!steps.length||steps.length>70||steps.some(s=>!vols.has(s.volume)||!roles.includes(s.role))||new Set(steps.map(s=>s.volume)).size!==steps.length)throw Error();
 if(await packet(steps)!==text)throw Error();
 return steps;
}
export function mount(root,go){
 const host=document.createElement('section');host.className='bw78';root.append(host);
 host.innerHTML=`<style>
 .bw78{font:1rem/1.5 system-ui;color:#fff8ee;overflow-wrap:anywhere;max-width:38rem;margin:auto}
 .bw78 *{min-width:0;max-width:100%;box-sizing:border-box}
 .bw78 h3,.bw78 h4{color:#ffdc81}
 .bw78 :is(article,form){background:#16151e;padding:.8rem;margin:.75rem 0;border:1px solid #d4af3777;border-radius:1rem}
 .bw78 :is(button,input,select){font:inherit;background:#211e2c;color:inherit;border:1px solid #a69270;border-radius:.8rem;padding:.55rem;min-height:44px}
 .bw78 button{cursor:pointer;white-space:normal;margin:.25rem .25rem .25rem 0}
 .bw78 button[type=submit]{background:#ffdf80;color:#18160c;font-weight:650}
 .bw78 :is(input,select){display:block;width:100%;margin:.3rem 0 .7rem}
 .bw78 :focus-visible{outline:3px solid #54f3c3;outline-offset:2px}
 .bw78 [role=status]{color:#a7f9da}.bw78 [role=alert]{color:#ffa4ad}
 </style><h3 tabindex="-1">Gruppi di lettura</h3><p>Prepara un percorso nel tuo archivio cifrato. Puoi passare il piano ad altri tramite file. I ruoli indicano compiti di studio. Non ci sono iscrizioni, inviti o aggiornamenti automatici.</p><p role="status"></p><p role="alert"></p><div></div>`;
 const pane=host.lastElementChild,status=host.querySelector('[role=status]'),error=host.querySelector('[role=alert]');
 let active=true,busy=false;
 const node=(parent,tag,text='')=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el};
 const button=(parent,label,fn)=>{const b=node(parent,'button',label);b.type='button';b.onclick=()=>{if(!busy&&active)fn()};return b};
 const field=(parent,label,tag='input')=>node(node(parent,'label',label),tag);
 const get=()=>vault.get(key,[]);
 async function task(fn,msg){
  if(!active||busy)return;
  busy=true;pane.inert=true;status.textContent='';error.textContent='';
  const nav=root.closest('dialog')?.querySelector('.bw-switch');
  if(nav)nav.disabled=true;
  try{await fn()}catch{if(active)error.textContent=msg}
  finally{busy=false;pane.inert=false;if(nav)nav.disabled=false}
 }
 function save(plans,id,note){
  return task(async()=>{
   try{await vault.set(key,plans)}catch(e){if(active)draw(id);throw e}
   if(active){draw(id);status.textContent=note;host.querySelector('h3').focus()}
  },'Salvataggio non riuscito. Riapri l’archivio e riprova.');
 }
 function draw(id){
  pane.replaceChildren();error.textContent=status.textContent='';
  const plans=get(),plan=plans.find(p=>p.id===id)||plans[0];
  const create=node(pane,'form'),name=field(create,'Nome privato del gruppo');
  name.required=true;name.maxLength=80;name.autocomplete='off';
  node(create,'button','Crea percorso').type='submit';
  create.onsubmit=e=>{
   e.preventDefault();const title=name.value.trim();
   if(!title||plans.some(p=>p.name.toLowerCase()===title.toLowerCase())){error.textContent='Scegli un nome diverso e non vuoto.';return}
   const item={id:crypto.randomUUID(),name:title,steps:[]};
   save([item,...plans],item.id,'Percorso creato.');
  };
  if(plan){
   const pick=field(pane,'Percorso attivo','select');
   plans.forEach(p=>pick.add(new Option(p.name,p.id)));pick.value=plan.id;pick.onchange=()=>draw(pick.value);
   const form=node(pane,'form'),vol=field(form,'Volume','select'),role=field(form,'Il mio compito','select');
   for(const v of vols.keys())if(!plan.steps.some(s=>s.volume===v))vol.add(new Option(title(v),String(v)));
   roles.forEach(r=>role.add(new Option(r,r)));
   const add=node(form,'button','Aggiungi tappa');add.type='submit';add.disabled=!vol.length;
   form.onsubmit=e=>{
    e.preventDefault();const volume=Number(vol.value);
    if(!vols.has(volume)||plan.steps.some(s=>s.volume===volume)||!roles.includes(role.value))return;
    plan.steps.push({volume,role:role.value,done:false});save(plans,plan.id,'Tappa aggiunta.');
   };
   node(pane,'h4','Completate da me · '+plan.steps.filter(s=>s.done).length+' su '+plan.steps.length);
   plan.steps.forEach((s,i)=>{
    const card=node(pane,'article');node(card,'h4',(i+1)+' · '+title(s.volume));
    node(card,'p',s.role+' · '+(s.done?'Fatto':'Da fare'));
    button(card,s.done?'Riapri':'Segna completata',()=>{s.done=!s.done;save(plans,plan.id,'Stato aggiornato.')});
    if(i)button(card,'Sposta prima',()=>{plan.steps.splice(i,1);plan.steps.splice(i-1,0,s);save(plans,plan.id,'Ordine aggiornato.')});
    button(card,'Rimuovi',()=>{plan.steps.splice(i,1);save(plans,plan.id,'Tappa rimossa.')});
   });
   if(plan.steps.length){
    node(pane,'p','Il file in chiaro contiene solo i codici dei volumi nell’ordine scelto, i compiti e i dati tecnici di verifica. Nome e progressi restano privati.');
    button(pane,'Scarica piano anonimo',()=>task(async()=>{
     const file=await packet(plan.steps);if(!active)return;
     const a=document.createElement('a');a.download='BEWAY366-letture.json';
     a.href=URL.createObjectURL(new Blob([file],{type:'application/json'}));a.click();
     setTimeout(()=>URL.revokeObjectURL(a.href),30000);status.textContent='Esportazione avviata.';
    },'Esportazione non riuscita.'));
   }
   button(pane,'Elimina percorso',()=>{if(confirm('Eliminare questo percorso e i relativi progressi locali?'))save(plans.filter(p=>p!==plan),null,'Percorso eliminato.')});
  }
  const input=field(pane,'Importa un piano di lettura');input.type='file';input.accept='.json';
  const preview=node(pane,'div');
  input.onchange=()=>{
   preview.replaceChildren();if(!input.files.length)return;
   task(async()=>{
    const steps=await inspect(input.files[0]);if(!active)return;
    node(preview,'h4','Anteprima · integrità verificata');
    node(preview,'p','Il controllo SHA-256 rileva alterazioni accidentali. Verifica a parte la provenienza del file.');
    for(const s of steps)node(preview,'p',title(s.volume)+' · '+s.role);
    button(preview,'Salva come nuovo percorso',()=>{
     const item={id:crypto.randomUUID(),name:'Importazione '+crypto.randomUUID().slice(0,8),steps:steps.map(s=>({...s,done:false}))};
     save([item,...plans],item.id,'Piano importato.');
    });
   },'File incompatibile o alterato. Nessun percorso modificato.');
  };
  if(go)button(pane,'Apri i miei cerchi',()=>go('cerchi'));
 }
 draw();return ()=>{active=false;host.remove()};
}
