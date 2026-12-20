const branches=['SENTI','AGISCI','COMUNICA','VEDI','AMA','COSTRUISCI','SII'];
export function mount(root){
 const host=document.createElement('section');root.append(host);
 let controller,seq=0;
 const stop=()=>{seq++;controller?.abort();host.replaceChildren()};
 function load(){
  stop();
  const turn=seq;controller=new AbortController();
  host.innerHTML=`<style>.bw62{font-size:1.04rem;line-height:1.72;overflow-wrap:anywhere}
  .bw62 select,.bw62 input{width:100%;font:inherit;color:#fff;background:#1a1725;border:1px solid #d4af37;border-radius:12px;padding:.6rem;box-sizing:border-box;min-height:44px;margin:.45rem 0}
  .bw62 h3,.bw62 a{color:#ffdc81}.bw62 p{white-space:pre-wrap}.bw62 article{margin-top:1rem}.bw62 [hidden]{display:none}</style>
  <div class="bw62"><p>Manuale d’uso · Parte III · Accesso riservato agli abbonati.</p>
  <p role="status">Controllo l’accesso…</p><a hidden href="#accesso">Accedi</a>
  <button type="button">Aggiorna</button>
  <div hidden data-content><label>Ramo<select></select></label><label>Cerca nel workbook<input type="search" autocomplete="off"></label>
  <article></article></div></div>`;
  const q=s=>host.querySelector(s),out=q('[role=status]'),list=q('select'),search=q('input'),article=q('article');
  q('button').onclick=load;
  branches.forEach((v,i)=>list.add(new Option(v,i)));
  async function read(){
   const i=list.selectedIndex;
   article.replaceChildren();search.value='';list.disabled=true;
   out.textContent='Verifico il testo originale…';
   try{
    const r=await fetch('/366/media/workbooks/'+(i+1),{cache:'no-store',credentials:'same-origin',redirect:'error',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(16000)])});
    if(turn!==seq)return;
    if(!r.ok){
     q('[data-content]').hidden=true;
     out.textContent=r.status===401?'Accedi per consultare i workbook.':r.status===403?'Per leggere serve un abbonamento attivo.':'Verifica non disponibile. Riprova online.';
     q('a').hidden=r.status!==401;return;
    }
    const raw=await r.text();
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),n=>n.toString(16).padStart(2,'0')).join('');
    if(turn!==seq)return;
    if(digest!==r.headers.get('X-Content-SHA256')||!raw.startsWith('# Workbook Operativo BEWAY 366 · Ramo 0'+(i+1)+' · '+branches[i]))throw Error();
    const blocks=raw.split(/\r?\n\s*\r?\n/).filter(Boolean);
    const render=()=>{
     const term=search.value.trim().toLocaleLowerCase('it');
     article.replaceChildren();
     for(const block of blocks){
      if(term&&!block.toLocaleLowerCase('it').includes(term))continue;
      const title=/^#{1,6}\s/.test(block);
      const el=document.createElement(title?'h3':'p');
      el.textContent=block.replace(/^#{1,6}\s/,'').replace(/\*\*([^*]+)\*\*/g,'$1');
      article.append(el);
     }
     out.textContent=term?article.childElementCount+' sezioni trovate':'Testo verificato · '+branches[i];
    };
    q('[data-content]').hidden=false;search.oninput=render;render();
   }catch{if(seq===turn){q('[data-content]').hidden=true;out.textContent='Testo non verificato. Riprova online.'}}
   finally{list.disabled=false}
  }
  list.onchange=read;void read();
 }
 function visibility(){if(document.hidden)stop();else load()}
 document.addEventListener('visibilitychange',visibility);load();
 return ()=>{document.removeEventListener('visibilitychange',visibility);stop();host.remove()}
}
