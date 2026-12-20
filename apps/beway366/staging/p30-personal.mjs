import {vault} from './p47-vault.mjs'
import {assertScores} from './p11-assessment-check.mjs'

// Local profiles follow P4 laboratory labels. Never mix vault entries with server snapshots.
const pages = ['Abitudini','Emozioni','Relazioni','Respiro','Riflessioni','Ruota della vita','Piramide di Maslow']
const groups = [
  ['Salute','Relazioni','Lavoro','Denaro','Crescita personale','Ambiente','Tempo libero','Senso e direzione'],
  ['Bisogni fisiologici','Sicurezza','Appartenenza','Stima','Autorealizzazione']
]
const day = (offset=0) => {
  const d = new Date()
  d.setDate(d.getDate()+offset)
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
function el(tag, text, extras={}) {
  const e=document.createElement(tag)
  if(text!==null) e.textContent=text
  return Object.assign(e,extras)
}
const button=(text,onclick)=>el('button',text,{type:'button',onclick})
export function mount(root) {
  const area=el('div',null,{className:'bw30'})
  root.replaceChildren(area)
  area.innerHTML=`<style>
  .bw30{color:#fff8e9;line-height:1.55;overflow-wrap:anywhere;max-width:38rem;margin:auto}
  .bw30 *{min-width:0;box-sizing:border-box}
  .bw30 article,.bw30 section,.bw30 form{padding:1rem;margin-block:.8rem;border:1px solid #d4af374f;border-radius:18px;background:linear-gradient(145deg,#191920,#0b0c11)}
  .bw30 :is(select,input,textarea,button){border:1px solid #938971;color:#fff8e9;background:#17171f;font:inherit;font-size:1rem;max-width:100%;min-height:44px;border-radius:12px;padding:.5rem}
  .bw30 :is(select,input,textarea){display:block;width:100%;margin-bottom:.75rem;accent-color:#ffd873}
  .bw30 input[type=range]{padding:0}
  .bw30 button{cursor:pointer;margin:.35rem .25rem .25rem 0;white-space:normal}
  .bw30 form button[type=submit]{background:#ffdf80;color:#18160c;font-weight:650}
  .bw30 :focus-visible{outline:3px solid #56f1d0;outline-offset:3px}
  .bw30 [role=status]{color:#a5f8db}
  .bw30 h3{color:#ffdf80}
  .bw30 svg{display:block;width:100%;max-width:16rem;margin:auto}
  .bw30 article p{white-space:pre-wrap}
  </style><p>Le fotografie e gli appunti locali restano nello spazio cifrato. Ruota e Maslow hanno anche schede online separate. Nessuna condivisione automatica. Per le relazioni usa iniziali o soprannomi.</p>`
  const menu=el('select',null,{'ariaLabel':'Strumento personale'})
  pages.forEach((name,i)=>menu.add(new Option(name,i)))
  const status=el('p','',{role:'status'}), body=el('div')
  area.append(menu,status,body)
  let active=true, busy=false, stop=()=>{}
  function render(note=''){
    stop()
    stop=()=>{}
    body.replaceChildren()
    const i=+menu.value
    const key='personal.v1.'+i
    const data=vault.get(key,[])
    const list=el('div')
    status.textContent=note
    const save=async next=>{
      if(!active||busy||+menu.value!==i)return
      busy=true
      menu.disabled=true
      body.inert=true
      status.textContent='Salvataggio…'
      let saved=false
      try{await vault.set(key,next);saved=true}
      catch{status.textContent='Salvataggio non riuscito. Riprova.'}
      finally{busy=false;menu.disabled=false;body.inert=false}
      if(active&&saved)render('Salvato su questo dispositivo.')
      return saved
    }
    const form=el('form',null,{autocomplete:'off'})
    const field=(title,type='text',value='')=>{
      const label=el('label',title)
      const input=type==='textarea'?el('textarea',null,{rows:4,maxLength:2000}):el('input',null,{type,maxLength:120})
      input.value=value
      input.required=true
      label.append(input)
      form.append(label)
      return input
    }
    const range=(title,value=5)=>{
      const input=field(title,'range',value)
      Object.assign(input,{min:0,max:10,step:1})
      const update=()=>{input.parentNode.firstChild.data=title+' · '+input.value+'/10'}
      update()
      input.addEventListener('input',update)
      return input
    }
    const submit=(label,fn)=>{
      form.append(el('button',label,{type:'submit'}))
      form.onsubmit=e=>{
        e.preventDefault()
        for(const t of form.querySelectorAll('input,textarea')){
          if(!t.value.trim()){status.textContent='Completa il campo prima di salvare.';t.focus();return}
        }
        fn()
      }
    }
    body.append(el('h3',pages[i]),form,list)
    if(i===3){
      let ms=0, start=null, tick
      const phase=el('strong','Pronto',{role:'status'}),timer=el('p','0 s',{role:'timer'})
      const duration=()=>ms+(start===null?0:performance.now()-start)
      function draw(){
        const s=Math.floor(duration()/1000)
        const cue=s%10<4?'Inspira':'Espira'
        if(phase.textContent!==cue)phase.textContent=cue
        timer.textContent=s+' s · Cicli completi '+Math.floor(s/10)
      }
      function pause(){
        ms=duration()
        start=null
        clearInterval(tick)
        toggle.textContent=ms?'Riprendi':'Avvia'
        phase.textContent='Pausa'
      }
      const toggle=button('Avvia',()=>{
        if(start!==null)return pause()
        start=performance.now()
        draw()
        tick=setInterval(draw,150)
        toggle.textContent='Pausa'
      })
      const hidden=()=>{if(document.hidden&&start!==null)pause()}
      document.addEventListener('visibilitychange',hidden)
      stop=()=>{clearInterval(tick);document.removeEventListener('visibilitychange',hidden)}
      form.append(el('p','4 secondi per inspirare, 6 per espirare. Fermati quando vuoi. Cambiando scheda la sessione non salvata termina.'),phase,timer,toggle,button('Azzera',()=>{ms=0;start=null;draw();pause();phase.textContent='Pronto'}))
      submit('Concludi e salva',()=>{
        pause()
        const seconds=Math.floor(ms/1000)
        if(!seconds){status.textContent='Avvia il respiro per almeno un secondo.';return}
        save([{date:day(),seconds},...data])
      })
      list.append(el('p','Sessioni '+data.length+' · Totale '+data.reduce((s,d)=>s+d.seconds,0)+' s · Cicli completi '+data.reduce((s,d)=>s+Math.floor(d.seconds/10),0)))
    }else if(i>=5){
      const labels=groups[i-5]
      const prev=data[0]?.values
      const chart=el('div')
      form.append(el('p','Valori iniziali '+(prev?'dall’ultima scheda':'di esempio a 5 su 10')+'. Scegli come ti senti oggi.'),chart)
      const sliders=labels.map(name=>range(name,prev?.[name]??5))
      function draw(){
        const scores=sliders.map(t=>+t.value)
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
        svg.setAttribute('viewBox','0 0 220 220')
        svg.setAttribute('role','img')
        svg.setAttribute('aria-label',labels.map((n,j)=>n+' '+scores[j]+' su 10').join(', '))
        function shape(type,attrs){
          const item=document.createElementNS(svg.namespaceURI,type)
          for(const [k,v] of Object.entries(attrs))item.setAttribute(k,v)
          svg.append(item)
          return item
        }
        if(i===5){
          for(let r=10;r<=100;r+=10)shape('circle',{cx:110,cy:110,r,fill:'none',stroke:'#565269'})
          const points=scores.map((v,j)=>{
            const a=j*Math.PI/4
            shape('line',{x1:110,y1:110,x2:110+100*Math.sin(a),y2:110-100*Math.cos(a),stroke:'#807d87'})
            return [110+10*v*Math.sin(a),110-10*v*Math.cos(a)].join(',')
          })
          shape('polygon',{points:points.join(' '),fill:'#00e67655',stroke:'#ffdf80','stroke-width':2})
        }else scores.forEach((v,j)=>{
          const w=210-j*36,x=110-w/2,y=175-j*42
          shape('rect',{x,y,width:w,height:37,fill:'#45425c',rx:5})
          shape('rect',{x,y,width:w*v/10,height:37,fill:'#651fff',rx:5})
          shape('text',{x:110,y:y+24,'text-anchor':'middle',fill:'white'}).textContent=v+'/10'
        })
        chart.replaceChildren(svg)
      }
      sliders.forEach(t=>t.oninput=draw)
      draw()
      stop=onlineAssessment(i,labels,list)
      submit('Salva fotografia',()=>{
        const values=assertScores(Object.fromEntries(labels.map((n,j)=>[n,+sliders[j].value])),labels)
        save([{date:day(),values},...data])
      })
    }else{
      const title=field(['Abitudine','Come mi sento','Iniziali o soprannome','','Titolo'][i])
      const detail=field(['Quando la pratico','Cosa ho notato','Gesto che voglio fare','','La mia riflessione'][i],'textarea')
      const level=i===1?range('Intensità'):null
      const due=i===2?field('Quando ricontattare','date',day()):null
      let editing=-1
      submit('Salva',()=>{
        const entry={date:day(),days:[],...data[editing],title:title.value.trim(),detail:detail.value.trim()}
        if(level)entry.level=+level.value
        if(due)entry.due=due.value
        save(editing<0?[entry,...data]:data.map((d,k)=>k===editing?entry:d))
      })
      form.append(button('Annulla',()=>render()))
      list.edit=(d,k)=>{
        editing=k
        title.value=d.title
        detail.value=d.detail
        if(level){level.value=d.level;level.dispatchEvent(new Event('input'))}
        if(due)due.value=d.due
        title.focus()
        status.textContent='Modifica in corso.'
      }
      const search=el('input',null,{type:'search',placeholder:'Cerca fra le voci',ariaLabel:'Cerca fra le voci',autocomplete:'off'})
      search.oninput=()=>{for(const a of list.children)a.hidden=!a.dataset.search.includes(search.value.trim().toLocaleLowerCase('it'))}
      body.insertBefore(search,list)
    }
    data.forEach((d,k)=>{
      const item=el('article')
      const change=props=>save(data.map((row,j)=>j===k?{...row,...props}:row))
      item.append(el('small',d.date))
      if(d.title){
        item.dataset.search=(d.title+' '+d.detail).toLocaleLowerCase('it')
        item.append(el('h4',d.title),el('p',d.detail))
      }
      if(i===0){
        const week=Array.from({length:7},(_,n)=>day(-n))
        const today=d.days.includes(week[0])
        item.append(el('p','Ultimi sette giorni · '+week.filter(date=>d.days.includes(date)).length+'/7'),button(today?'Annulla oggi':'Fatto oggi',()=>{
          const now=day()
          change({days:d.days.includes(now)?d.days.filter(v=>v!==now):[...d.days,now]})
        }))
      }
      if(i===1)item.append(el('p','Intensità '+d.level+'/10'))
      if(i===2)item.append(el('p',(d.done?'Contatto avvenuto':d.due<day()?'Da riprendere':'Ricontatta')+' · '+d.due),button(d.done?'Riapri':'Contatto avvenuto',()=>change({done:!d.done})))
      if(i===3)item.append(el('p',d.seconds+' s · Cicli completi '+Math.floor(d.seconds/10)))
      if(i>=5){
        const prior=data[k+1]?.values
        for(const n of groups[i-5]){
          const diff=prior?d.values[n]-prior[n]:0
          item.append(el('div',n+' · '+d.values[n]+'/10'+(prior?' ('+(diff>0?'+':'')+diff+')':'')))
        }
      }
      if(list.edit)item.append(button('Modifica',()=>list.edit(d,k)))
      item.append(button('Elimina',()=>{
        if(confirm('Eliminare questa voce dal dispositivo?'))save(data.filter((_,j)=>j!==k))
      }))
      list.append(item)
    })
  }
  menu.onchange=()=>render()
  render()
  return ()=>{active=false;stop();area.replaceChildren();area.remove()}
}

// P58 uses the staging P4 contract. Only the separate online controls can
// produce a POST. Neither example values nor local snapshots prefill them.
function onlineAssessment(index,labels,list){
  const [path,field,keys]=index===5
    ?['/life-wheel','scores',['salute','relazioni','lavoro','denaro','crescita','ambiente','svago','senso']]
    :['/maslow','levels',['fisiologici','sicurezza','appartenenza','stima','autorealizzazione']]
  const controller=new AbortController()
  const box=el('section',null)
  list.before(box)
  const status=el('p','',{role:'status'})
  const edit=el('div',null)
  const load=button('Carica dal server',()=>sync(false))
  const clear=button('Chiudi scheda online',()=>{reset();status.textContent='Scheda chiusa.'})
  box.append(el('h4',pages[index]+' · account di prova'),
    el('p','Usa solo dati fittizi. I valori online sono separati dalle fotografie locali. Caricare di nuovo sostituisce le modifiche online non salvate.'),
    load,status,edit,clear)
  let owner=null, baseline=null, controls=[], busy=false
  function reset(){
    edit.replaceChildren()
    owner=null
    baseline=null
    controls=[]
    clear.hidden=true
  }
  reset()
  const changed=Symbol(),session=Symbol(),conflict=Symbol()
  async function request(route,payload,token){
    const headers={Accept:'application/json'}
    const init={method:'GET',headers,credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(18000)])}
    if(payload){
      init.method='POST'
      init.body=JSON.stringify({[field]:payload})
      headers['Content-Type']='application/json'
      headers['X-CSRF-Token']=token
    }
    const response=await fetch('/366/api/v1'+route,init)
    if([401,403].includes(response.status))throw session
    if(!response.ok)throw Error()
    const result=await response.json()
    if(result?.ok!==true)throw Error()
    return result
  }
  async function identify(){
    const me=await request('/me')
    const id=me.user?.id, csrf=me.csrf_token
    if(!id||!['string','number'].includes(typeof id)||typeof csrf!=='string'||!csrf.trim())throw session
    if(owner!==null&&owner!==id)throw changed
    owner=id
    return csrf
  }
  async function read(){
    const result=await request(path)
    return result[field]===null?null:assertScores(result[field],keys)
  }
  const equal=(a,b)=>a===b||Boolean(a&&b&&keys.every(k=>a[k]===b[k]))
  function show(values){
    baseline=values
    edit.replaceChildren()
    clear.hidden=false
    const save=button('Salva sul server',()=>sync(true))
    const update=()=>{
      save.disabled=controls.some(c=>c.value==='')||keys.every((k,j)=>baseline?.[k]===Number(controls[j].value))
    }
    controls=labels.map((title,j)=>{
      const label=el('label',title)
      const input=el('select',null,{required:true,autocomplete:'off'})
      input.add(new Option('Scegli da 0 a 10',''))
      for(let v=0;v<=10;v++)input.add(new Option(String(v),String(v)))
      input.value=values?String(values[keys[j]]):''
      input.onchange=update
      label.append(input)
      edit.append(label)
      return input
    })
    update()
    edit.append(save)
  }
  async function sync(write){
    if(busy||controller.signal.aborted)return
    let sent=false,proposed
    if(write){
      if(owner===null||controls.length!==keys.length||controls.some(c=>c.value===''))return
      proposed=assertScores(Object.fromEntries(keys.map((k,j)=>[k,Number(controls[j].value)])),keys)
      if(equal(proposed,baseline)||!confirm('Salvare questi valori fittizi sul server dell’account di prova?'))return
    }else reset()
    busy=true
    load.disabled=clear.disabled=edit.inert=true
    status.textContent='Verifica della sessione…'
    try{
      await identify()
      const current=await read()
      const token=await identify()
      if(!write){
        show(current)
        status.textContent=current?'Valori letti dal server.':'Nessuna valutazione online. Seleziona tutti i valori.'
      }else{
        if(!equal(current,baseline))throw conflict
        status.textContent='Salvataggio e rilettura…'
        sent=true
        const echo=await request(path,proposed,token)
        if(!equal(assertScores(echo[field],keys),proposed))throw Error()
        const fresh=await read()
        await identify()
        if(!equal(proposed,fresh))throw Error()
        show(fresh)
        status.textContent='Valori salvati e riletti sul server.'
      }
    }catch(error){
      if(controller.signal.aborted)return
      if(error===changed||error===session||sent)reset()
      status.textContent=sent?'Salvataggio non verificato. Ricarica dal server prima di riprovare.':
        error===changed?'Account cambiato. Ricarica la scheda.':
        error===session?'Sessione non verificata. Accedi con un account di prova.':
        error===conflict?'I valori online sono cambiati. Ricarica prima di modificare.':
        'Servizio non disponibile o dati non validi. Riprova.'
    }finally{
      busy=false
      load.disabled=clear.disabled=edit.inert=false
    }
  }
  return ()=>{controller.abort();reset();box.remove()}
}
