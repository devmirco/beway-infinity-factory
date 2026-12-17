import {vault} from './p47-vault.mjs';
import {dayDetails} from './p9-navigator.mjs';

const key='checkins366-v1';
const epoch=Date.UTC(2027,0,1);
const today=new Date();
const firstDay=Math.max(1,Math.min(366,1+(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())-epoch)/86400000));
const text=value=>value===true?'FATTO':value===false?'NON FATTO':'Da annotare';

export function mount(root){
 const panel=document.createElement('section');
 panel.className='bw48';
 root.replaceChildren(panel);
 let records=vault.get(key,{});
 if(!records||typeof records!=='object'||Array.isArray(records)||Object.entries(records).some(([k,v])=>!Number.isInteger(+k)||+k<1||+k>366||String(+k)!==k||typeof v!=='boolean')){
   panel.textContent='Storico non leggibile. I dati sono rimasti intatti.';
   return ()=>panel.remove();
 }
 let active=true,busy=false,n=firstDay;
 panel.innerHTML=`
 <style>
 .bw48{color:#fff7e2;line-height:1.55;overflow-wrap:anywhere}
 .bw48 *{box-sizing:border-box;min-width:0}
 .bw48 input,.bw48 select{display:block;color-scheme:dark;font:inherit;width:100%;padding:.55rem;border-radius:.7rem;border:1px solid #ac925a;background:#292333;color:#fff;min-height:44px}
 .bw48 .pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,7rem),1fr));gap:.5rem;margin:.5rem 0}
 .bw48 button[aria-pressed=true]{background:#ffdf89!important;color:#221b14!important}
 .bw48 button:disabled{opacity:.55}
 .bw48 a,.bw48 h3{color:#ffdc81}
 .bw48 a{display:inline-block;padding:.65rem 0}
 .bw48 ol{list-style:none;padding:0;display:grid;gap:.45rem}
 .bw48 li button{width:100%;text-align:left}
 .bw48 [aria-current=date]{border-left:5px solid #ffdc81!important}
 .bw48 :focus-visible{outline:2px solid #61ffcf;outline-offset:2px}
 .bw48 summary{cursor:pointer;padding:.7rem 0}
 .bw48 [role=alert]{color:#ffbfac}
 </style>
 <p>Diario personale cifrato su questo dispositivo. Le annotazioni non assegnano XP e non sbloccano tappe.</p>
 <label>Data del percorso<input type="date" min="2027-01-01" max="2028-01-01" required></label>
 <div class="pair"><button data-prev>Precedente</button><button data-next>Successivo</button></div>
 <h3 tabindex="-1" data-title></h3>
 <a data-link></a>
 <div role="status" aria-atomic="true"></div>
 <div class="pair" role="group" aria-label="Annota il tuo passo">
 <button data-yes>FATTO</button><button data-no>NON FATTO</button></div>
 <button data-del>Rimuovi annotazione</button>
 <div role="alert"></div>
 <h3>La tua settimana</h3>
 <p data-count></p><ol data-week></ol>
 <h3>Continuità</h3><p data-streak></p>
 <details><summary></summary><label>Filtra lo storico<select><option value="">Tutte le annotazioni</option><option value="true">FATTO</option><option value="false">NON FATTO</option></select></label>
 <p data-empty>Nessuna annotazione con questo filtro.</p><ol data-history></ol></details>`;
 const $=s=>panel.querySelector(s),date=$('input'),filter=$('select'),alert=$('[role=alert]');
 function entry(i){
   const item=document.createElement('li'),button=document.createElement('button');
   button.type='button';
   button.textContent=dayDetails(i).date+' · '+text(records[i]);
   if(i===n)button.setAttribute('aria-current','date');
   button.onclick=()=>{if(!busy){choose(i);$('[data-title]').focus()}};
   item.append(button);return item;
 }
 function history(){
   const list=$('[data-history]');
   list.replaceChildren();
   const days=Object.keys(records).map(Number).sort((a,b)=>b-a);
   $('summary').textContent='Storico · '+days.length+' annotazioni';
   for(const i of days)if(!filter.value||filter.value===String(records[i]))list.append(entry(i));
   $('[data-empty]').hidden=!!list.childElementCount;
 }
 function choose(i){
   if(busy||!Number.isInteger(i)||i<1||i>366)return;
   n=i;alert.textContent='';
   const d=dayDetails(n);
   date.value=d.iso;
   $('[data-title]').textContent=d.date+' · '+(n===366?'IL MARE':d.branch);
   $('[data-link]').href='#giorno/'+n;
   $('[data-link]').textContent='Apri la tappa '+n+' →';
   $('[data-prev]').disabled=n===1;
   $('[data-next]').disabled=n===366;
   $('[data-del]').disabled=records[n]===undefined;
   $('[data-yes]').setAttribute('aria-pressed',String(records[n]===true));
   $('[data-no]').setAttribute('aria-pressed',String(records[n]===false));
   $('[role=status]').textContent='Giorno '+n+' · '+text(records[n]);
   const start=n-(new Date(d.iso).getUTCDay()+6)%7;
   const week=$('[data-week]');week.replaceChildren();
   let done=0,miss=0;
   for(let j=Math.max(start,1);j<=Math.min(start+6,366);j++){
     week.append(entry(j));
     if(records[j])done++;else if(records[j]===false)miss++;
   }
   $('[data-count]').textContent=done+' fatti · '+miss+' non fatti · '+(week.childElementCount-done-miss)+' da annotare';
   let best=0,current=0,chain=0;
   for(let j=1;j<=366;j++){
     chain=records[j]?chain+1:0;
     best=Math.max(best,chain);
     if(j===n)current=chain;
   }
   $('[data-streak]').textContent='Giorni consecutivi fino alla data selezionata: '+current+'. Serie più lunga nel percorso: '+best+'.';
   history();
 }
 async function save(value){
   if(busy||records[n]===value||!date.reportValidity())return;
   const next={...records};
   if(value===undefined)delete next[n];else next[n]=value;
   busy=true;date.disabled=true;panel.setAttribute('aria-busy','true');
   try{
     await vault.set(key,next);
     if(active)records=next;
   }catch{
     alert.textContent='Modifica non salvata. Controlla lo spazio disponibile e riapri l’archivio.';
   }finally{
     busy=false;date.disabled=false;panel.removeAttribute('aria-busy');
     if(active&&records===next)choose(n);
   }
 }
 date.oninput=()=>{if(date.validity.valid)choose(1+(date.valueAsNumber-epoch)/86400000)};
 $('[data-prev]').onclick=()=>choose(n-1);
 $('[data-next]').onclick=()=>choose(n+1);
 $('[data-yes]').onclick=()=>save(true);
 $('[data-no]').onclick=()=>save(false);
 $('[data-del]').onclick=()=>save(undefined);
 filter.onchange=history;
 choose(n);
 return ()=>{active=false;records={};panel.remove()};
}
