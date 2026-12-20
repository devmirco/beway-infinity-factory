import {assertCalendar366} from './p9-journey-calendar-check.mjs';
const key='beway366.hints.device.v1';
export function mount(root){
 const box=document.createElement('section');box.className='bw75';root.append(box);
 box.innerHTML='<p>Consigli facoltativi per riprendere il percorso. Il dispositivo ricorda solo la tua scelta, anche per chi usa lo stesso browser. Il suggerimento usa lo stato delle tappe del tuo account, senza leggere il diario.</p><label><input type="checkbox"> Attiva su questo dispositivo</label><p role="status"></p><div></div><button hidden>Aggiorna</button>';
 const input=box.querySelector('input'),out=box.querySelector('[role=status]'),links=box.querySelector('div'),refresh=box.querySelector('button');
 let controller;
 const clear=()=>{controller?.abort();links.replaceChildren();out.textContent='';refresh.hidden=true};
 const read=()=>{try{return localStorage.getItem(key)==='yes'}catch{return false}};
 function link(text,hash){const a=document.createElement('a');a.textContent=text;a.href=hash;a.style.cssText='display:block;color:#ffdc81;padding:.8rem 0';links.append(a)}
 async function update(){
  clear();input.checked=read();
  if(!input.checked){out.textContent='Suggerimenti disattivati.';return}
  if(document.hidden)return;
  controller=new AbortController();const {signal}=controller;
  out.textContent='Controllo le tappe disponibili…';
  const timer=setTimeout(()=>controller?.signal===signal&&controller.abort(),12000);
  try{
   const r=await fetch('/366/api/v1/journey',{signal,credentials:'same-origin',cache:'no-store',redirect:'error'});
   if(signal!==controller?.signal||!read())return;
   if(r.status===401){out.textContent='Accedi per ottenere un suggerimento.';link('Accedi','#accesso');return}
   if(!r.ok)throw Error();
   const j=await r.json();if(signal.aborted||!read())return;
   if(!j.ok)throw Error();assertCalendar366(j.days);
   const max=j.state.unlocked_max_day;
   if(!Number.isInteger(max)||max<1||max>366)throw Error();
   const d=j.days.filter(x=>x.day_number<=max&&x.status!=='locked'&&x.server_confirmed===false).sort((a,b)=>a.day_number-b.day_number)[0];
   if(!d){out.textContent='Nessuna tappa aperta da riprendere.';link('Controlla i progressi','#sentiero');return}
   out.textContent='Giorno '+d.day_number+' · '+d.title+'. È la prima tappa disponibile ancora da completare.';
   link('Riprendi la tappa','#giorno/'+d.day_number);
   if(d.media_integrity_status!=='verified')link('Controlla la disponibilità dei media','#oggi/apri/media');
   link('Fonte · Il tuo percorso','#sentiero')
  }catch{if(signal===controller?.signal&&read()&&!document.hidden)out.textContent='Percorso non disponibile. Riprova online.'}
  finally{clearTimeout(timer);if(signal===controller?.signal&&read()&&!document.hidden)refresh.hidden=false}
 }
 input.onchange=()=>{try{if(input.checked)localStorage.setItem(key,'yes');else localStorage.removeItem(key);update()}catch{clear();input.checked=read();out.textContent='Impossibile salvare la preferenza.'}};
 refresh.onclick=update;
 const storage=e=>{if(!e.key||e.key===key)update()};
 window.addEventListener('storage',storage);document.addEventListener('visibilitychange',update);update();
 return ()=>{clear();window.removeEventListener('storage',storage);document.removeEventListener('visibilitychange',update);box.remove()}
}
