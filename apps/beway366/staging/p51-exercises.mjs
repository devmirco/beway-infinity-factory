import {vault} from './p47-vault.mjs';
import catalog from './data/VOLUMES_70_CATALOG_v3.mjs';

const key='exercises51';
const branches=['Tutti i rami','SENTI','AGISCI','COMUNICA','VEDI','AMA','COSTRUISCI','SII'];
const groups=branches.map((_,b)=>catalog.volumes.filter(v=>!b||v.branch_id===b));
function shuffle(list){
 const result=[...list];
 for(let i=result.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [result[i],result[j]]=[result[j],result[i]];
 }
 return result;
}
export function mount(root){
 const host=document.createElement('section');
 host.className='bw51';
 host.innerHTML=`<style>
 .bw51{font:1rem/1.5 system-ui;color:#fffbef;overflow-wrap:anywhere;min-width:0}
 .bw51 *{box-sizing:border-box;min-width:0;max-width:100%}
 .bw51 h3{color:#ffdc81;font-size:1.2rem;margin:.5rem 0}
 .bw51 :is(button,select){font:inherit;width:100%;margin:.35rem 0;min-height:44px;background:#282333;border:1px solid #aa9776;border-radius:12px;padding:.65rem;color:inherit;white-space:normal;cursor:pointer}
 .bw51 :focus-visible{outline:3px solid #5affcb;outline-offset:2px}
 .bw51 button.main{background:#ffdf80;color:#18160c;font-weight:650}
 .bw51 details{margin:.65rem 0;padding:.6rem;border:1px solid #d4af3760;border-radius:14px}
 .bw51 summary{cursor:pointer;padding:.6rem 0}
 .bw51 [role=status]{color:#a7f9da}
 .bw51 [role=alert]{color:#ffb0ac}
 .bw51 progress{width:100%;accent-color:#00e676}
 </style><h3 tabindex="-1"></h3><div role="status"></div><div role="alert"></div><div class="content"></div>`;
 root.append(host);
 let saved=vault.get(key,{scores:{},log:[]}),alive=true,busy=false,b=0,mode=0;
 const stage=host.querySelector('.content'),heading=host.querySelector('h3'),status=host.querySelector('[role=status]'),error=host.querySelector('[role=alert]');
 function node(tag,text,parent=stage){
  const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;
 }
 function screen(label,msg=''){
  heading.textContent=label;stage.replaceChildren();error.textContent='';status.textContent=msg;heading.focus();
 }
 function button(label,fn,primary=false,parent=stage){
  const n=node('button',label,parent);n.type='button';n.onclick=()=>{if(alive&&!busy)fn()};
  if(primary)n.className='main';
  return n;
 }
 function progress(n,total,label){
  const bar=node('progress','');bar.max=total;bar.value=n;bar.setAttribute('aria-label',label);
 }
 function back(){button('Torna agli esercizi',home)}
 async function save(next,done){
  busy=true;stage.inert=true;error.textContent='';
  try{await vault.set(key,next)}
  catch{error.textContent='Salvataggio non riuscito. Riprova o riapri il tuo archivio.';return}
  finally{stage.inert=false;busy=false}
  if(alive){saved=next;done()}
 }
 function home(){
  screen('Titoli e sottotitoli');
  node('p','Esercizi personali generati dal catalogo dei 70 volumi. Ogni risposta aggiorna il ripasso sul dispositivo. Nessun voto ufficiale o XP.');
  const sel=node('select','',node('label','Ramo'));
  branches.forEach((name,i)=>sel.add(new Option(name+' · '+groups[i].length,String(i))));
  sel.value=String(b);
  const direction=node('select','',node('label','Abbinamento'));
  direction.add(new Option('Dal titolo al sottotitolo','0'));direction.add(new Option('Dal sottotitolo al titolo','1'));
  direction.value=String(mode);direction.onchange=()=>{mode=Number(direction.value)};
  const box=node('div','');
  function filter(){
   b=Number(sel.value);box.replaceChildren();
   const all=groups[b],miss=all.filter(v=>saved.scores[v.volume_id]?.ok===false);
   const covered=all.filter(v=>saved.scores[v.volume_id]?.ok).length;
   const pending=all.filter(v=>!saved.scores[v.volume_id]);
   node('p',covered+' su '+all.length+' corretti all’ultimo tentativo · '+miss.length+' da ripetere',box);
   const bar=node('progress','',box);bar.max=all.length;bar.value=covered;bar.setAttribute('aria-label','Volumi riconosciuti');
   button('Inizia · 5 abbinamenti',()=>run([...shuffle(pending),...shuffle(miss),...shuffle(all.filter(v=>saved.scores[v.volume_id]?.ok))].slice(0,5)),true,box);
   if(miss.length)button('Ripeti gli errori',()=>run(shuffle(miss)),false,box);
   const log=saved.log.filter(row=>all.some(v=>v.volume_id===row.id));
   if(log.length){
    const details=node('details','',box);node('summary','Tentativi recenti · '+log.length,details);
    for(const row of log){
     const v=all.find(x=>x.volume_id===row.id);
     node('p',row.date+' · '+v.code+' · '+v.title+' · '+(row.ok?'Corretto':'Da ripetere')+' · Tentativo '+row.count,details);
    }
    button('Azzera tutti i rami',()=>{
     screen('Cancellare tutti i tentativi e i progressi degli abbinamenti?');
     back();button('Conferma azzeramento',()=>save({scores:{},log:[]},home));
    },false,details);
   }
  }
  sel.onchange=filter;filter();
 }
 function run(batch){
  const wrong=[];
  const front=mode?'subtitle':'title',rear=mode?'title':'subtitle';
  function ask(i){
   if(i===batch.length){
    screen('Ripasso concluso',i-wrong.length+' su '+i+' corretti in questa sessione.');
    progress(i-wrong.length,i,'Risposte corrette');
    if(wrong.length)button('Ripeti solo questi errori',()=>run(shuffle(wrong)),true);
    back();return;
   }
   const v=batch[i];
   screen('Abbinamento '+(i+1)+' di '+batch.length);
   progress(i,batch.length,'Risposte registrate');
   node('small',branches[v.branch_id]+' · '+v.code);
   node('h4',v[front]);node('p',mode?'Scegli il titolo.':'Scegli il sottotitolo.');
   const others=shuffle(groups[v.branch_id].filter(c=>c!==v)).slice(0,2);
   for(const option of shuffle([v,...others])){
    button(option[rear],()=>{
     const ok=option===v,id=v.volume_id,count=(saved.scores[id]?.count||0)+1;
     const row={id,count,ok,date:new Date().toLocaleDateString('it-IT',{timeZone:'Europe/Rome'})};
     save({scores:{...saved.scores,[id]:{ok,count}},log:[row,...saved.log].slice(0,200)},()=>{
      if(!ok)wrong.push(v);
      screen(ok?'Abbinamento corretto':'Da ripetere','Tentativo '+count+' salvato.');
      progress(i+1,batch.length,'Risposte registrate');
      node('h4',v.title);node('p',v.subtitle);
      if(!ok)node('p','Avevi scelto «'+option[rear]+'».');
      button(i===batch.length-1?'Vedi risultato':'Prossimo abbinamento',()=>ask(i+1),true);
      back();
     });
    });
   }
   back();
  }
  ask(0);
 }
 home();return ()=>{alive=false;saved=null;host.remove()};
}
