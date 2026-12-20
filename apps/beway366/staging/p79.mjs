// Public cache only. Reference digests from protection/PROTECTED_LIVE_3D.json (v0.21.0).
const files=[
 ["Nastro Möbius", "/366/assets/BEWAY366-BIFROST-MOBIUS-INFINITY-v0.16.0.glb", "ac02b137111c96d44a56e75cc991c38dad0c56cbd5729d70c383353f9c87c0ee"],
 ["Immagine dell’albero", "/366/assets/tree.webp", "4f5fc218cd64dd7c569a087aa78e0da86aa15012bd08e09eeecc489365215422"],
 ["Bifröst 3D", "/366/modules/bifrost3d.js", "8eff6058654e1dcea755bd6fdd5dae2f966abdf390b1cd6f041992c659642d43"],
 ["Geometria Möbius", "/366/modules/mobius-geometry.js", "3a6d511f5ef37fdd37eda9088c7d01edbaa0af06131ef7d46c1ee43dc48f7654"],
 ["Möbius senza WebGL", "/366/modules/mobius-software.js", "982680b3deef6876cbabf4adc11c58253723584acd88d1ba1de1a0070e3dabc4"],
 ["Albero remoto", "/366/modules/remote-tree.js", "1657cf102c541485ca5cc4456ade2d878eb1adbc48172fdbcfb09feb21306e2f"],
 ["Albero 3D", "/366/modules/tree3d.js", "9a999ff29a47ad8195f76fe466c5e2c239a349f5f329e7b00f1292309c4b2b71"]
];
async function compare(cache,path,reference){
 const response=await cache.match(path);
 if(!response)return 'Assente';
 if(response.status!==200||response.redirected)return 'Non verificabile';
 const digest=await crypto.subtle.digest('SHA-256',await response.arrayBuffer());
 const hex=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
 return hex===reference?'Integra':'Differente'
}

export function mount(root){
 const panel=document.createElement('section');
 panel.className='bw79';panel.lang='it';
 panel.innerHTML=`
 <style>
 .bw79{font:1rem/1.5 system-ui;color:#fff8e4;overflow-wrap:anywhere}
 .bw79 h3,.bw79 dt{color:#ffdc81;font-weight:650}
 .bw79 dd{margin:0 0 .75rem}
 .bw79 button{font:inherit;min-height:44px;background:#1a1925;color:#fff8e4;border:1px solid #d4af37;border-radius:12px;padding:.6rem .85rem}
 .bw79 button:disabled{opacity:.65}
 .bw79 button:focus-visible{outline:3px solid #91fce1;outline-offset:3px}
 .bw79 ul{padding-left:1.25rem}
 .bw79 li{padding:.25rem 0}
 .bw79 [data-ok=true]{color:#91fce1}
 </style>
 <h3>Stato dell’app</h3>
 <dl aria-live="polite">
 <dt>Rete segnalata dal dispositivo</dt><dd></dd>
 <dt>Avvio offline</dt><dd></dd>
 <dt>Aggiornamento dell’app</dt><dd></dd>
 </dl>
 <button type="button" disabled>Cerca aggiornamenti</button>
 <p role="status"></p>
 <h3>Risorse 3D sul dispositivo</h3>
 <p>Confronta le sette copie offline con le impronte SHA-256 originali. Il controllo è locale e non legge dati personali.</p>
 <button type="button">Verifica risorse 3D</button>
 <p role="status" aria-atomic="true"></p><ul></ul>`;
 root.append(panel);
 const [network,offline,version]=panel.querySelectorAll('dd');
 const [update,scan]=panel.querySelectorAll('button');
 const [message,result]=panel.querySelectorAll('[role=status]');
 const list=panel.querySelector('ul');
 const listeners=new AbortController(),options={signal:listeners.signal};
 let sw,registration,checking=false,generation=0,installing;
 try{sw=navigator.serviceWorker}catch{}
 const refresh=()=>{
  network.textContent=navigator.onLine?'Connesso · la disponibilità dei servizi può variare':'Offline';
  offline.textContent=sw?.controller?'Service worker attivo':sw?'In attesa di attivazione':'Non supportato';
  version.textContent=registration?.waiting?'Pronto per il prossimo avvio':registration?.installing?'Installazione in corso':registration?.active?'Versione attiva':'Non disponibile';
  update.disabled=checking||!registration||!navigator.onLine;
  if(registration?.installing&&registration.installing!==installing){
   installing=registration.installing;installing.addEventListener('statechange',refresh,options)
  }
 };
 async function registrationState(){
  refresh();
  if(!sw)return;
  try{
   const next=await sw.getRegistration('/366/');
   if(listeners.signal.aborted)return;
   if(next&&next!==registration){
    registration?.removeEventListener('updatefound',refresh);
    registration=next;registration.addEventListener('updatefound',refresh,options)
   }
   refresh()
  }catch{if(!listeners.signal.aborted)message.textContent='Verifica degli aggiornamenti non disponibile.'}
 }
 function invalidate(){
  generation++;list.replaceChildren();result.textContent='Versione cambiata. Verifica di nuovo le risorse.';
  scan.disabled=false;message.textContent='';registrationState()
 }
 sw?.addEventListener('controllerchange',invalidate,options);
 for(const event of ['online','offline'])window.addEventListener(event,refresh,options);
 registrationState();
 update.addEventListener('click',async()=>{
  if(update.disabled)return;
  checking=true;refresh();message.textContent='Ricerca in corso…';
  try{
   await registration.update();
   if(!listeners.signal.aborted)message.textContent=registration.installing||registration.waiting?'Aggiornamento disponibile.':'Controllo completato.'
  }catch{if(!listeners.signal.aborted)message.textContent='Impossibile controllare. Riprova quando sei online.'}
  finally{checking=false;if(!listeners.signal.aborted)refresh()}
 },options);
 scan.addEventListener('click',async()=>{
  if(scan.disabled)return;
  const id=++generation;
  scan.disabled=true;list.replaceChildren();result.textContent='Controllo in corso…';
  try{
   if(!sw?.controller||!globalThis.crypto?.subtle||!window.caches)throw Error();
   const names=(await caches.keys()).filter(name=>name.startsWith('beway366-mobile-'));
   if(names.length!==1||!await caches.has(names[0]))throw Error();
   if(id!==generation)return;
   const cache=await caches.open(names[0]);
   let passed=0;
   for(const [label,path,hash] of files){
    if(id!==generation)return;
    const state=await compare(cache,path,hash).catch(()=>'Non verificabile');
    if(id!==generation)return;
    const row=document.createElement('li');row.textContent=label+' · '+state;
    row.dataset.ok=String(state==='Integra');list.append(row);
    if(state==='Integra')passed++
   }
   result.textContent=passed+' risorse integre su 7.'+(passed===7?'':' Riconnettiti e cerca aggiornamenti prima di usare la vista 3D.')
  }catch{
   if(id===generation)result.textContent='Copie offline non verificabili. Attendi l’attivazione del servizio e riprova.'
  }finally{if(id===generation)scan.disabled=false}
 },options);
 return ()=>{generation++;listeners.abort();panel.remove()}
}
