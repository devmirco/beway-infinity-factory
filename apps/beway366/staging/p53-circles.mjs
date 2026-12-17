import {vault} from './p47-vault.mjs';

const key='branco.cerchi.v1';
const events=()=>vault.get('branco.agenda.v1',[]).sort((a,b)=>a.start-b.start);
const date=ms=>new Date(ms).toLocaleString('it-IT',{dateStyle:'medium',timeStyle:'short'});
const eventLabel=e=>date(e.start)+' · '+e.title;
function download(body){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));
  a.download='ordine-del-giorno.txt';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
export function mount(root){
  const box=document.createElement('section');
  box.className='bw53';
  box.innerHTML=`<style>
  .bw53{padding:1rem;background:#14121d;color:#faf3ff;line-height:1.55;border-radius:16px;overflow-wrap:anywhere}
  .bw53 [hidden]{display:none!important}
  .bw53 fieldset{border:0;min-width:0;padding:0;margin:0}
  .bw53 :is(input,textarea,select,button){font:inherit;font-size:16px;color:inherit;background:#211b2e;border:1px solid #9687aa;border-radius:12px;padding:.55rem;min-height:44px;max-width:100%;min-width:0;box-sizing:border-box}
  .bw53 :is(input,textarea,select){width:100%;display:block}
  .bw53 label{display:block;margin:.65rem 0}
  .bw53 button{margin:4px 4px 4px 0;cursor:pointer}
  .bw53 :is(button[type=submit],button[data-export]){background:#ffdf7b;color:#17111f;font-weight:650}
  .bw53 :focus-visible{outline:3px solid #00e676;outline-offset:3px}
  .bw53 :is(article,pre){border-left:3px solid #ffdf7b;background:#241d33;padding:.8rem;margin:.75rem 0}
  .bw53 pre{font:inherit;white-space:pre-wrap;overflow-wrap:anywhere}
  .bw53 [role=status]{color:#ffdf7b}
  </style><h2>I miei cerchi</h2>
  <p>Organizza un’iniziativa insieme agli altri. Questo piano resta nel tuo archivio cifrato locale. Non invia inviti e non sincronizza modifiche.</p>
  <fieldset>
  <label>Cerchio<select data-pick></select></label>
  <form autocomplete="off" data-group><fieldset>
    <label>Nome del cerchio<input required maxlength="90" name="title"></label>
    <label>Scopo dell’incontro<textarea name="goal" maxlength="500" rows="2"></textarea></label>
    <label>Incontro dall’agenda del Branco<select name="meeting"></select></label>
    <button type="submit">Salva cerchio</button><button type="button" data-remove>Elimina cerchio</button></fieldset>
  </form>
  <section data-plan>
    <h3>Iniziative</h3>
    <form autocomplete="off" data-action><fieldset>
      <label>Attività<input name="task" required maxlength="240"></label>
      <label>Ruolo di riferimento facoltativo<input name="owner" maxlength="80"></label>
      <label>Entro il giorno (facoltativo)<input name="due" type="date" min="1900-01-01" max="9999-12-31"></label>
      <button type="submit">Aggiungi attività</button><button type="reset">Annulla</button></fieldset>
    </form>
    <p data-tally></p><div data-list></div>
    <h3>Bozza dell’ordine del giorno</h3>
    <p>Anteprima dei dati salvati. Il file in chiaro include i ruoli e la data, esclude il luogo e le attività concluse.</p>
    <pre></pre><button data-export>Scarica bozza TXT</button>
  </section></fieldset><p role="status"></p>`;
  root.replaceChildren(box);
  const q=s=>box.querySelector(s), group=q('[data-group]'), action=q('[data-action]'), pick=q('[data-pick]');
  const fields=group.elements, task=action.elements, status=q('[role=status]'), list=q('[data-list]');
  let rows=vault.get(key,[]), selected=rows[0]?.id||'', editing=null, closed=false, dirty=false;
  const current=()=>rows.find(r=>r.id===selected);
  const safe=()=>!dirty||confirm('Abbandonare le modifiche non salvate?');
  const label=t=>[t.task,t.owner,t.due?.split('-').reverse().join('/')].filter(Boolean).join(' · ');
  function draw(){
    const row=current(), agenda=events();
    pick.replaceChildren(new Option('Nuovo cerchio',''),...rows.map(r=>new Option(r.title,r.id)));
    pick.value=selected;
    fields.title.value=row?.title||'';
    fields.goal.value=row?.goal||'';
    fields.meeting.replaceChildren(new Option('Nessun collegamento',''),...agenda.map(e=>new Option(eventLabel(e),e.id)));
    const event=agenda.find(e=>e.id===row?.meeting);
    if(row?.meeting&&!event)fields.meeting.add(new Option('Incontro rimosso dall’agenda',row.meeting));
    fields.meeting.value=row?.meeting||'';
    q('[data-plan]').hidden=q('[data-remove]').hidden=!row;
    action.querySelector('fieldset').disabled=false;list.replaceChildren();q('pre').textContent='';action.reset();dirty=false;
    if(!row)return;
    const open=row.tasks.filter(t=>!t.done);
    q('[data-tally]').textContent=(row.tasks.length-open.length)+' concluse su '+row.tasks.length;
    for(const entry of row.tasks){
      const card=document.createElement('article');
      card.innerHTML='<p></p><button></button><button>Modifica</button><button>Elimina</button>';
      card.querySelector('p').textContent=(entry.done?'Conclusa · ':'')+label(entry);
      const [toggle,edit,remove]=card.querySelectorAll('button');
      toggle.textContent=entry.done?'Riapri':'Concludi';
      toggle.onclick=()=>{if(safe())change(row.tasks.map(t=>t.id===entry.id?{...t,done:!t.done}:t));};
      edit.onclick=()=>{
        if(!safe())return;
        draw();editing=entry.id;
        for(const name of ['task','owner','due'])task[name].value=entry[name];
        action.querySelector('[type=submit]').textContent='Aggiorna attività';task.task.focus();
      };
      remove.onclick=()=>{if(safe()&&confirm('Eliminare questa attività?'))change(row.tasks.filter(t=>t.id!==entry.id));};
      list.append(card);
    }
    q('pre').textContent=['Ordine del giorno · '+row.title,event&&eventLabel(event),row.goal,
      ...open.map((t,i)=>(i+1)+'. '+label(t))].filter(Boolean).join('\n');
  }
  async function save(next,id){
    const controls=q('fieldset');
    if(controls.disabled)return;
    controls.disabled=true;
    try{
      await vault.set(key,next);if(closed)return;
      rows=next;selected=id;draw();status.textContent='Piano aggiornato sul dispositivo.';
    }catch{status.textContent='Salvataggio non riuscito. Riprova.';}
    finally{controls.disabled=false;}
  }
  const change=tasks=>save(rows.map(r=>r.id===selected?{...r,tasks}:r),selected);
  pick.onchange=()=>{
    if(!safe()){pick.value=selected;return;}
    selected=pick.value;draw();status.textContent='';
  };
  group.oninput=()=>{dirty=true;action.querySelector('fieldset').disabled=true;status.textContent='Salva il cerchio prima di aggiungere attività.';};
  action.oninput=()=>{dirty=true;group.querySelector('fieldset').disabled=true;};
  action.onreset=()=>{
    editing=null;action.querySelector('[type=submit]').textContent='Aggiungi attività';
    group.querySelector('fieldset').disabled=false;
    if(!action.querySelector('[type=submit]').disabled)dirty=false;
  };
  group.onsubmit=e=>{
    e.preventDefault();
    const title=fields.title.value.trim();
    if(!title||rows.some(r=>r.id!==selected&&r.title.toLowerCase()===title.toLowerCase())){
      status.textContent='Scegli un nome diverso e non vuoto.';return;
    }
    const row={title,goal:fields.goal.value.trim(),meeting:fields.meeting.value,id:selected||crypto.randomUUID(),tasks:current()?.tasks||[]};
    save(selected?rows.map(r=>r.id===selected?row:r):[...rows,row],row.id);
  };
  action.onsubmit=e=>{
    e.preventDefault();
    const text=task.task.value.trim();
    if(!text){status.textContent='Indica l’attività.';return;}
    const tasks=current().tasks;
    const entry={task:text,owner:task.owner.value.trim(),due:task.due.value,id:editing||crypto.randomUUID(),done:tasks.find(t=>t.id===editing)?.done||false};
    change(editing?tasks.map(t=>t.id===editing?entry:t):[...tasks,entry]);
  };
  q('[data-remove]').onclick=()=>{if(confirm('Eliminare il cerchio e tutte le attività? L’agenda resta invariata.'))save(rows.filter(r=>r.id!==selected),'');};
  q('[data-export]').onclick=()=>download(q('pre').textContent);
  draw();
  return ()=>{closed=true;rows=[];box.remove();};
}
