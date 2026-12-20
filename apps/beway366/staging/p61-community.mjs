// Adapt the existing Branco panel. Do not mount another editor, unlock a vault
// automatically, or move a draft to another surface without an explicit request.
function init(){
  const app=document.getElementById('app');
  if(!app)return;
  const route=()=>app.dataset.route==='branco'&&location.hash.split('/')[0]==='#branco';
  function enhance(){
    if(!route())return;
    const base=app.querySelector('#beway-p5-branco');
    const panel=base?.querySelector('.p5-shell');
    const field=panel?.querySelector('#p5-branco-draft');
    if(!field)return;
    const actions=app.querySelector('#bw17-entry[data-route="branco"]');
    const agenda=actions?.querySelector('button[data-tool="incontri"]');
    const circles=actions?.querySelector('button[data-tool="cerchi"]');
    if(!agenda||!circles)return; // Keep original guidance if the private shell did not load.
    if(!actions.dataset.bw61){
      actions.dataset.bw61='ready';
      actions.setAttribute('aria-label','Strumenti privati del Branco');
      // These controls already open the vault while retaining this page's draft.
      // A route change to #oggi would discard it.
      actions.querySelector('[data-tool="bozza"]')?.remove();
      const intro=document.createElement('div');
      intro.style.display='block';
      intro.innerHTML=`<h1 style="font-size:clamp(1.35rem,5vw,1.95rem);line-height:1.2;color:#ffdf89;margin:0">Il mio Branco</h1>
        <p style="margin:.5rem 0 1rem">Organizza gli incontri sul tuo dispositivo. L’agenda e i cerchi si aprono con la frase del tuo archivio cifrato.</p>`;
      actions.prepend(intro);
      const note=document.createElement('p');
      note.style.cssText='font-size:.92rem;margin:.75rem 0 0;color:#e5ddf3';
      note.textContent='Nell’agenda puoi preparare messaggi e segnalazioni. Nei cerchi puoi assegnare ruoli e scaricare l’ordine del giorno. La community online è inattiva. Nessun invito parte da qui.';
      actions.append(note);
    }
    if(panel.dataset.bw61)return;
    panel.dataset.bw61='ready';
    panel.querySelector('.p5-offline')?.remove();
    panel.querySelector('.p5-warning')?.remove();
    panel.querySelector('.p5-stage')?.remove();
    panel.querySelector('.p5-head p').textContent='La bozza qui sotto resta separata dal Diario. Si cancella quando lasci il Branco.';
    panel.querySelector('.p5-guidelines p:last-child').textContent='Per una segnalazione prepara un testo nell’agenda e scegli tu a chi inoltrarlo. La moderazione online non è attiva.';
    panel.querySelector('.p5-guidelines + .p5-hint')?.remove();
    panel.querySelector('.p5-hint').textContent='La copia negli appunti include la tua scelta di partecipazione. Per esportare solo il testo, apri l’agenda e scegli «Importa bozza dal Branco».';
    const nav=panel.querySelector('.p5-links');
    if(nav)panel.append(nav);
    field.spellcheck=false;
    const bridge=document.createElement('button');
    bridge.type='button';
    bridge.className='p5-secondary';
    bridge.textContent='Apri agenda per esportare';
    bridge.dataset.bw61Export='true';
    const toggle=()=>{bridge.disabled=!field.value.trim();};
    field.addEventListener('input',toggle);
    toggle();
    bridge.onclick=()=>app.querySelector('#bw17-entry[data-route="branco"] [data-tool="incontri"]')?.click();
    panel.querySelector('.p5-actions').append(bridge);
  }
  // P5 rebuilds its own subtree when clearing a draft. P55 can mount later.
  new MutationObserver(enhance).observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['data-route']});
  window.addEventListener('hashchange',enhance);
  enhance();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
else init();
