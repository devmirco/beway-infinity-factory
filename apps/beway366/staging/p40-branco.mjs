import {vault} from './p47-vault.mjs';
import {createVoluntaryDraft} from './p13-voluntary-share.mjs';

const key='branco.agenda.v1';
const pad=n=>String(n).padStart(2,'0');
function localTime(ms){
  const d=new Date(ms);
  return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')+'T'+pad(d.getHours())+':'+pad(d.getMinutes());
}
const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
const escaped=s=>s.replace(/[\\;,]/g,c=>'\\'+c).replace(/\r\n?|\n/g,'\\n');
function fold(line){
  let bytes=0, out='';
  for(const ch of line){
    const size=new TextEncoder().encode(ch).length;
    if(bytes+size>75){out+='\r\n '; bytes=1;}
    out+=ch; bytes+=size;
  }
  return out;
}
function calendar(items){
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BEWAY//Branco//IT',
    ...items.flatMap(item=>['BEGIN:VEVENT','UID:'+item.id+'@beway.life','DTSTAMP:'+stamp(Date.now()),
    'DTSTART:'+stamp(item.start),'DTEND:'+stamp(item.end),'SUMMARY:'+escaped(item.title),
    'LOCATION:'+escaped(item.place),'CLASS:PRIVATE','END:VEVENT']),'END:VCALENDAR',''].map(fold).join('\r\n');
}
function download(name,data,type){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}));
  a.download=name; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}

export function mount(root){
  const box=document.createElement('section');
  box.className='bw40';
  box.innerHTML=`<style>
  .bw40{color:#f4efff;background:#110e19;border-radius:16px;padding:14px;overflow-wrap:anywhere;line-height:1.55;min-width:0}
  .bw40 [hidden]{display:none!important}
  .bw40 label,.bw40 article{display:block;margin:.7rem 0}
  .bw40 article,.bw40 pre{border-inline-start:3px solid #ffcf65;padding:.55rem .8rem;background:#231b30}
  .bw40 pre{white-space:pre-wrap;font:inherit;overflow-wrap:anywhere}
  .bw40 button,.bw40 input,.bw40 textarea,.bw40 select{background:#211b2e;border:1px solid #857399;border-radius:12px;box-sizing:border-box;font:inherit;font-size:16px;color:inherit;max-width:100%;min-width:0;min-height:44px;padding:.5rem}
  .bw40 :is(input:not([type=checkbox]),textarea,select){display:block;width:100%;margin-top:.25rem}
  .bw40 button{cursor:pointer;margin:.25rem .25rem .25rem 0}
  .bw40 button[aria-pressed=true],.bw40 button[type=submit]{background:#ffdf7b;color:#181122;font-weight:650}
  .bw40 button:disabled{opacity:.62;cursor:default}
  .bw40 input[type=checkbox]{min-height:0;width:20px;height:20px;vertical-align:middle;accent-color:#ffdf7b}
  .bw40 :focus-visible{outline:3px solid #00e676;outline-offset:3px}
  .bw40 [role=status]{color:#ffdf7b}
  </style>
  <h2>Branco · spazio personale</h2>
  <p>La community online è inattiva. Qui decidi tu cosa portare fuori dall’app.</p>
  <div role="group" aria-label="Strumenti del Branco"><button>Messaggio</button><button>Agenda</button><button>Segnalazione</button></div>
  <div data-content></div>
  <details><summary>Fonti, consenso e riservatezza</summary>
  <p>Gli incontri provengono dalla tua agenda cifrata su questo dispositivo. Il testo è tuo, anche quando scegli di importarlo dalla bozza del Branco. Nessuna lettura del Diario o consultazione AI.</p>
  <p>Le bozze si cancellano al cambio di strumento o alla chiusura. Puoi togliere la spunta prima di esportare. File, app esterne e appunti conservano copie fuori dal controllo di BEWAY.</p></details>`;
  root.replaceChildren(box);
  const target=box.querySelector('[data-content]');
  const tabs=[...box.querySelectorAll('[role=group] button')];
  let busy=false;
  function show(index){
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
    if(index===1) agenda(target); else compose(target,index===2);
  }
  tabs.forEach((b,i)=>b.onclick=()=>{if(b.getAttribute('aria-pressed')!=='true')show(i);});
  function agenda(host){
    host.innerHTML=`<h3>I miei incontri</h3>
    <p>Ora del dispositivo · <span></span>. Salvati solo nel tuo archivio cifrato.</p>
    <form autocomplete="off"><fieldset style="border:0;padding:0;min-width:0">
      <label>Incontro<input name="title" maxlength="120" required></label>
      <label>Inizio<input type="datetime-local" name="start" required></label>
      <label>Durata in minuti<input type="number" name="duration" value="60" min="1" max="1440" required></label>
      <label>Luogo facoltativo<input name="place" maxlength="180"></label>
      <button type="submit">Salva incontro</button><button type="reset">Annulla</button>
    </fieldset></form>
    <p role="status"></p><div data-list></div><p>I file calendario contengono titolo, date e luogo in chiaro.</p>
    <button data-all>Esporta prossimi incontri (.ics)</button>`;
    const q=s=>host.querySelector(s), form=q('form'), fields=form.elements, list=q('[data-list]'), all=q('[data-all]'), status=q('[role=status]');
    q('span').textContent=Intl.DateTimeFormat().resolvedOptions().timeZone;
    let editing=null;
    const items=()=>vault.get(key,[]).slice().sort((a,b)=>a.start-b.start);
    form.onreset=()=>{editing=null;form.querySelector('[type=submit]').textContent='Salva incontro';};
    async function save(next,message){
      if(busy)return;
      busy=true;
      [...tabs,q('fieldset'),...list.querySelectorAll('button'),all].forEach(b=>b.disabled=true);
      try{
        await vault.set(key,next);
        form.reset();status.textContent=message;
      }catch{status.textContent='Salvataggio non riuscito. Riprova.';}
      finally{
        busy=false;tabs.forEach(b=>b.disabled=false);form.querySelector('fieldset').disabled=false;
        if(host.contains(form))render();
      }
    }
    form.onsubmit=e=>{
      e.preventDefault();
      const raw=fields.start.value,start=new Date(raw).getTime(),end=start+fields.duration.valueAsNumber*60000;
      const title=fields.title.value.trim(), place=fields.place.value.trim();
      if(!title||!Number.isFinite(start)||localTime(start)!==raw||new Date(start).getFullYear()<1900||new Date(end).getFullYear()>9999){
        status.textContent='Controlla titolo e ora locale.';return;
      }
      const rest=items().filter(x=>x.id!==editing);
      const overlap=rest.some(x=>x.start<end&&x.end>start);
      save([...rest,{title,start,end,place,id:editing||crypto.randomUUID()}],
        overlap?'Salvato. L’orario si sovrappone a un altro incontro.':'Incontro salvato.');
    };
    function render(){
      list.replaceChildren();
      const now=Date.now(), rows=items();
      all.disabled=!rows.some(x=>x.end>now);
      for(const upcoming of [true,false]){
        const title=document.createElement('h4');
        const group=rows.filter(x=>(x.end>now)===upcoming);
        title.textContent=(upcoming?'In corso e prossimi':'Passati')+' · '+group.length;
        list.append(title);
        for(const row of upcoming?group:group.reverse()){
          const card=document.createElement('article');
          card.innerHTML='<strong></strong><p></p><button>Modifica</button><button>Elimina</button><button>Esporta .ics</button>';
          card.querySelector('strong').textContent=row.title;
          card.querySelector('p').textContent=new Date(row.start).toLocaleString('it-IT',{dateStyle:'medium',timeStyle:'short'})+' · '+(row.end-row.start)/60000+' min'+(row.place?' · '+row.place:'');
          const [edit,remove,exportOne]=card.querySelectorAll('button');
          edit.onclick=()=>{
            editing=row.id;
            fields.title.value=row.title;fields.start.value=localTime(row.start);
            fields.duration.value=(row.end-row.start)/60000;fields.place.value=row.place;
            form.querySelector('[type=submit]').textContent='Aggiorna incontro';
            fields.title.focus();status.textContent='Modifica in corso.';
          };
          remove.onclick=()=>{if(confirm('Eliminare questo incontro dall’agenda?'))save(items().filter(x=>x.id!==row.id),'Incontro eliminato.');};
          exportOne.onclick=()=>download('incontro.ics',calendar([row]),'text/calendar');
          list.append(card);
        }
      }
    }
    all.onclick=()=>{
      const next=items().filter(x=>x.end>Date.now());
      if(next.length)download('branco.ics',calendar(next),'text/calendar');else render();
    };
    render();
  }
  show(0);
  const dispose=()=>{window.removeEventListener('pagehide',dispose);box.replaceChildren();box.remove();};
  window.addEventListener('pagehide',dispose);
  return dispose;
}

function compose(host,report){
  host.innerHTML=`<h3>${report?'Prepara una segnalazione':'Il tuo messaggio'}</h3>
    ${report?`<p>Descrivi i fatti senza dati sensibili. Scegli tu il destinatario. Nessun moderatore riceve automaticamente la segnalazione.</p>
    <label>Motivo<select><option>Riservatezza</option><option>Comportamento offensivo</option><option>Spam</option><option>Altro</option></select></label>
    <label>Riferimento facoltativo<input autocomplete="off" maxlength="200"></label>`:'<button data-import>Importa bozza dal Branco</button>'}
    <label>${report?'Descrizione':'Testo'}<textarea rows="4" autocomplete="off" maxlength="4000" spellcheck="false"></textarea></label>
    <small></small>
    <h4>Anteprima privata</h4><pre dir="auto"></pre>
    <label><input type="checkbox" autocomplete="off"> Ho controllato il testo e scelgo di esportarlo fuori dall’app.</label>
    <div><button>Copia</button><button>Condividi…</button><button>Scarica testo</button></div>
    <button data-clear>Cancella</button><p role="status"></p>`;
  const q=s=>host.querySelector(s), input=q('textarea'), ok=q('input[type=checkbox]'), status=q('[role=status]');
  const [copy,share,file]=host.querySelectorAll(':scope > div > button');
  share.hidden=typeof navigator.share!=='function';
  copy.hidden=!navigator.clipboard?.writeText;
  function text(){
    const body=input.value.trim();
    if(!body||!report)return body;
    const ref=q('input').value.trim();
    return 'Segnalazione · '+q('select').value+(ref?'\nRiferimento: '+ref:'')+'\n\n'+body;
  }
  function update(){
    q('small').textContent=input.value.length+' / 4000';
    q('pre').textContent=text()||'Scrivi il testo per rileggerlo qui.';
    ok.disabled=!text();
    copy.disabled=share.disabled=file.disabled=!text()||!ok.checked;
  }
  host.querySelectorAll('input,textarea,select').forEach(el=>el.oninput=()=>{
    if(el!==ok)ok.checked=false;
    status.textContent='';update();
  });
  if(!report){
    const source=document.getElementById('p5-branco-draft');
    q('[data-import]').hidden=!source;
    q('[data-import]').onclick=()=>{
      if(input.value&&!confirm('Sostituire il testo corrente?'))return;
      input.value=source.value;input.oninput();input.focus();
      if(!input.value)status.textContent='La bozza del Branco è vuota.';
    };
  }
  q('[data-clear]').onclick=()=>{
    if(report){q('input').value='';q('select').selectedIndex=0;}
    input.value='';input.oninput();input.focus();status.textContent='Testo cancellato.';
  };
  for(const action of [copy,share,file])action.onclick=async()=>{
    if(!ok.checked||!text())return;
    try{
      const payload=createVoluntaryDraft(input.value,{explicitConsent:ok.checked});
      const body=report?text():payload.text;
      ok.checked=false;update();
      if(action===copy){await navigator.clipboard.writeText(body);status.textContent='Testo copiato negli appunti.';}
      else if(action===share){await navigator.share({text:body});status.textContent='Testo affidato al sistema. Consegna non verificata.';}
      else{download(report?'segnalazione.txt':'messaggio.txt',body,'text/plain');status.textContent='Download richiesto.';}
    }catch(error){status.textContent=error.name==='AbortError'?'Condivisione annullata.':'Esportazione non riuscita. Riprova.';}
  };
  update();
}
