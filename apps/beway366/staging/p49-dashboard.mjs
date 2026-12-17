import {vault} from './p47-vault.mjs'

const dateLabel = iso=>iso.split('-').reverse().join('/')
const clock = new Intl.DateTimeFormat('it-IT',{dateStyle:'medium',timeStyle:'short'})
const rome = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'})
const localDay = new Intl.DateTimeFormat('sv-SE')
const number = v=>Number.isSafeInteger(v)&&v>=0?v:0
const array = v=>Array.isArray(v)?v:[]
const dateOK = v=>typeof v==='string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
function add(parent,tag,text){
  const node=document.createElement(tag)
  node.textContent=text
  parent.append(node)
  return node
}
function meter(parent,name,done,total){
  add(parent,'p',name+' · '+done+' su '+total)
  if(!total)return
  const p=add(parent,'progress','')
  p.max=total
  p.value=Math.min(total,done)
  p.setAttribute('aria-label',name)
}
export function mount(root,go){
  const panel=add(root,'section','')
  panel.className='bw49'
  panel.innerHTML=`<style>
  .bw49{max-width:42rem;margin:auto;font:1rem/1.5 system-ui;color:#faf6eb;overflow-wrap:anywhere}
  .bw49 *{box-sizing:border-box;min-width:0}
  .bw49 .overview{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:.8rem;margin-block:1rem}
  .bw49 article{display:flex;flex-direction:column;background:linear-gradient(145deg,#211f2a,#111016);border:1px solid #867047;border-radius:18px;padding:1rem}
  .bw49 h3,.bw49 h4{color:#ffe19b;margin:0;font-size:1.15rem}
  .bw49 p{margin-block:.45rem}
  .bw49 progress{width:100%;accent-color:#00e676;margin-bottom:.6rem}
  .bw49 small{color:#c3ecd8}
  .bw49 button{border:1px solid #baa36b;background:#14141f;color:#fff4d8;border-radius:12px;padding:.55rem .8rem;min-height:44px;font:inherit;white-space:normal;cursor:pointer}
  .bw49 button:focus-visible{outline:3px solid #42ffc4;outline-offset:3px}
  .bw49 article button{margin-top:auto}
  </style>`
  const top=add(panel,'div','')
  add(top,'h3','Il mio riepilogo')
  add(top,'p','Dati personali di questo archivio sul dispositivo. I testi delle note restano nelle singole sezioni.')
  const action=(parent,label,fn)=>{
    const b=add(parent,'button',label)
    b.type='button'
    b.onclick=fn
  }
  action(top,'Aggiorna riepilogo',draw)
  const status=add(panel,'p','')
  status.setAttribute('role','status')
  const grid=add(panel,'div','')
  grid.className='overview'
  function block(name){
    const card=add(grid,'article','')
    add(card,'h4',name)
    return card
  }
  function draw(){
    grid.replaceChildren()
    const now=new Date(),today=localDay.format(now),studyDay=rome.format(now)
    const personal=i=>array(vault.get('personal.v1.'+i,[]))
    const [habits,moods,contacts,breathing,notes,wheel,needs]=[0,1,2,3,4,5,6].map(personal)
    const academy=vault.get('academy36',{})||{}
    const library=Object.values(vault.get('library24',{})||{}).filter(Boolean)
    const upcoming=array(vault.get('branco.agenda.v1',[])).filter(x=>Number.isFinite(x?.start)&&Number.isFinite(x.end)&&x.end>+now&&x.end>x.start&&Number.isFinite(+new Date(x.start))&&Number.isFinite(+new Date(x.end))).sort((a,b)=>a.start-b.start)
    status.textContent='Aggiornato il '+clock.format(now)+' · ora locale'
    const signs=Object.values(vault.get('checkins366-v1',{})||{}).filter(x=>typeof x==='boolean')
    if(signs.length){
      const recap=block('Il mio giorno')
      meter(recap,'Giorni annotati',signs.length,366)
      add(recap,'p','Fatto · '+signs.filter(Boolean).length+'   /   Non fatto · '+signs.filter(x=>!x).length)
      add(recap,'small','Solo dati locali. I progressi ufficiali sono separati.')
    }
    const daily=block('Le mie abitudini')
    if(habits.length){
      const completed=d=>habits.filter(h=>array(h?.days).includes(d)).length
      meter(daily,'Completate oggi',completed(today),habits.length)
      let total=0
      for(let k=0;k<7;k++){
        const d=new Date(now)
        d.setDate(d.getDate()-k)
        total+=completed(localDay.format(d))
      }
      add(daily,'p','Spunte negli ultimi 7 giorni · '+total)
    }else add(daily,'p','Nessuna abitudine registrata.')
    const seconds=breathing.filter(b=>b?.date===today).reduce((s,b)=>s+number(b.seconds),0)
    add(daily,'p','Respiro oggi · '+Math.floor(seconds/60)+' min '+seconds%60+' s')
    action(daily,'Apri strumenti personali',()=>go('spazio'))
    const study=block('Ripasso')
    add(study,'small',dateLabel(studyDay)+' · ora di Roma')
    const cards=array(academy.cards)
    const due=cards.filter(c=>dateOK(c?.due)&&c.due<=studyDay)
    if(number(academy.goal))meter(study,'Ripassi oggi',academy.day===studyDay?number(academy.done):0,academy.goal)
    add(study,'p','Schede da ripassare · '+due.length+' su '+cards.length)
    const tests=array(academy.tests).filter(t=>dateOK(t?.day)&&number(t.total)&&number(t.correct)===t.correct&&t.correct<=t.total)
    if(tests.length){
      const success=tests.reduce((n,t)=>n+t.correct,0)
      const questions=tests.reduce((n,t)=>n+t.total,0)
      meter(study,'Risposte corrette nelle prove salvate',success,questions)
      add(study,'p','Ultima prova · '+dateLabel(tests[0].day))
    }
    action(study,'Apri studio',()=>go('studio'))
    const agenda=block('Incontri e contatti')
    const next=upcoming[0]
    add(agenda,'p',!next?'Nessun incontro in programma.':next.start<=+now?'In corso fino al '+clock.format(next.end):'Prossimo incontro · '+clock.format(next.start))
    const pending=contacts.filter(c=>c&&!c.done&&dateOK(c.due)).map(c=>c.due).sort()
    add(agenda,'p','Contatti da riprendere entro oggi · '+pending.filter(d=>d<=today).length)
    if(pending.length)add(agenda,'p','Prima scadenza · '+dateLabel(pending[0]))
    action(agenda,'Apri agenda',()=>go('incontri'))
    action(agenda,'Vai agli strumenti per le relazioni',()=>go('spazio'))
    const books=block('Biblioteca')
    add(books,'p','Preferiti · '+library.filter(v=>v.saved===true).length)
    add(books,'p','Note · '+library.filter(v=>typeof v.note==='string'&&v.note.trim()).length)
    add(books,'p','Segnalibri · '+library.reduce((n,v)=>n+array(v.marks).length,0))
    action(books,'Apri biblioteca',()=>go('volumi'))
    const lab=block('Riflessioni e autovalutazioni')
    for(const [name,rows] of [['Emozioni',moods],['Riflessioni',notes],['Ruota della vita',wheel],['Maslow',needs]]){
      const latest=rows.map(r=>r?.date).filter(dateOK).sort().at(-1)
      add(lab,'p',name+' · '+rows.length+(latest?' · ultima voce '+dateLabel(latest):''))
    }
    action(lab,'Apri giornata',()=>go('giornata'))
  }
  draw()
  return ()=>{panel.replaceChildren();panel.remove()}
}
