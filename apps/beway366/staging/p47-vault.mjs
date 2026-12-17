// Device-only, explicit unlock. Neither account authority nor a server session.
const enc=new TextEncoder(), prefix='beway366.private.v1.';
const random=n=>crypto.getRandomValues(new Uint8Array(n));
function base64(b){
 let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)
}
const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
let current=null, pending=Promise.resolve(),generation=0;
function notify(s){const o=document.querySelector('#bw-safe');if(o)o.textContent=s}
async function derive(password,salt){
 const base=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal(key,salt,data){
 const iv=random(12);
 const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(data)));
 return JSON.stringify({format:'beway-local-1',salt:base64(salt),iv:base64(iv),cipher:base64(new Uint8Array(encrypted))})
}
async function read(raw,password){
 const p=JSON.parse(raw);
 if(p.format!=='beway-local-1'||bytes(p.salt).length!==16||bytes(p.iv).length!==12)throw Error();
 const salt=bytes(p.salt),key=await derive(password,salt);
 const data=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(p.iv)},key,bytes(p.cipher))));
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error();
 return {salt,key,data}
}
function serial(name,fn){return navigator.locks?navigator.locks.request(name,fn):fn()}
export const vault={
 get(k,fallback){if(!current)throw Error('Archivio chiuso');return structuredClone(Object.hasOwn(current.data,k)?current.data[k]:fallback)},
 set(k,value){
  const c=current;if(!c)return Promise.reject(Error('Archivio chiuso'));
  const v=structuredClone(value);
  const op=pending.then(()=>serial(c.name,async()=>{
   const next={...c.data,[k]:v},raw=await seal(c.key,c.salt,next);
   if(localStorage.getItem(c.name)!==c.raw)throw Error('Archivio modificato in un’altra scheda');
   localStorage.setItem(c.name,raw);c.raw=raw;c.data=next;
   if(c===current)notify('Salvato su questo dispositivo · cifrato')
  }));
  pending=op.catch(()=>{if(c===current)notify('Salvataggio non riuscito. Controlla lo spazio o riapri la scheda.')});
  return op
 }
};
export function lock(){current=null;generation++}
export function unlock(root,start){
 const id=++generation;
 root.innerHTML=`<form class="bw-lock" autocomplete="off">
 <p>Questo spazio è privato e separato dal tuo account. Usa lo stesso nome e la stessa frase per riaprirlo su questo dispositivo.</p>
 <label>Nome archivio<input name="alias" maxlength="32" pattern="[a-zA-Z0-9_]{1,32}" value="personale" required></label>
 <label>Frase segreta · almeno 12 caratteri<input name="secret" type="password" minlength="12" maxlength="256" required autocomplete="off"></label>
 <label class="repeat">Ripeti la frase<input name="repeat" type="password" autocomplete="off"></label>
 <p>Conserva la frase e scarica una copia cifrata. Se perdi la frase non possiamo recuperare i dati.</p>
 <button type="submit">Apri</button>
 <details><summary>Ripristina una copia</summary><p>Scegli un nome archivio nuovo. I dati esistenti restano intatti.</p><input aria-label="Copia cifrata" type="file" accept=".json" name="copy"></details>
 <p role="alert"></p></form>`;
 const form=root.querySelector('form'),{alias,secret,repeat,copy}=form.elements,button=form.querySelector('button'),msg=form.querySelector('[role=alert]');
 function refresh(){
  try{
   const exists=localStorage.getItem(prefix+alias.value)!==null;
   repeat.parentElement.hidden=exists||!!copy.files.length;
   button.textContent=copy.files.length?'Ripristina':exists?'Sblocca':'Crea archivio';
   msg.textContent='';
  }catch{msg.textContent='Memoria locale non disponibile.'}
 }
 alias.oninput=copy.onchange=refresh;refresh();
 form.onsubmit=async e=>{
  e.preventDefault();if(button.disabled)return;
  const name=prefix+alias.value,pass=secret.value,file=copy.files[0],create=!repeat.parentElement.hidden;
  if(create&&repeat.value!==pass){msg.textContent='Le frasi non coincidono.';return}
  button.disabled=true;msg.textContent='Verifica in corso…';
  try{
   await pending;
   const c=await serial(name,async()=>{
    let raw=localStorage.getItem(name),entry;
    if(raw&&(file||create))throw Error('exists');
    if(file){if(file.size>5000000)throw Error();raw=await file.text()}
    if(raw)entry=await read(raw,pass);
    else{
     if(!create)throw Error();
     const salt=random(16),key=await derive(pass,salt);
     entry={salt,key,data:{}};raw=await seal(key,salt,{})
    }
    if(id!==generation||!root.isConnected)throw Error();
    if(file||create){if(localStorage.getItem(name)!==null)throw Error('exists');localStorage.setItem(name,raw)}
    return {...entry,raw,name}
   });
   if(id!==generation)return;
   current=c;form.reset();
   root.innerHTML='<div class="bw-safe-bar"><button type="button">Scarica copia cifrata</button><button type="button">Blocca</button><small id="bw-safe" role="status">Solo su questo dispositivo · si blocca alla chiusura</small></div><div></div>';
   const [save,close]=root.querySelectorAll('button');
   save.onclick=async()=>{await pending;if(current!==c)return;
    const url=URL.createObjectURL(new Blob([c.raw],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='BEWAY366-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),20000)};
   close.onclick=()=>root.closest('dialog').querySelector('header button').click();
   start(root.lastChild);save.focus()
  }catch(err){
   msg.textContent=err.message==='exists'?'Nome già utilizzato. Scegline uno nuovo.':'Verifica la frase, il file e lo spazio disponibile.';
   secret.value='';button.disabled=false;
  }
 }
}
