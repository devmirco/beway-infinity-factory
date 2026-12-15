/* BEWAY 366 INFINITY P5: genuine private writing aid, no simulated community.
 * No backend community contract exists in Gemini v0.9.0. No posts, users,
 * likes or events are invented. The optional draft stays in DOM memory only.
 */
const P5B_ID='beway-p5-branco';
const P5B_ROOT=()=>document.getElementById(P5B_ID);
let p5BrancoDraft='';
let p5BrancoChoice='ascoltare';
const p5BLabels={parlare:'Vorrei parlare',ascoltare:'Preferisco ascoltare',compagnia:'Vorrei compagnia'};
const p5BMax=600;
function p5BRender(host){
 host.dataset.mode='read-only';
 host.innerHTML=`<div class="p5-shell"><div class="p5-head"><div><span class="p5-eyebrow">BRANCO · ECOLOGIA SOCIALE</span><h2>Uno spazio di ascolto, senza obblighi.</h2><p>Il Branco nasce dalla partecipazione volontaria. La riservatezza del diario resta distinta da ogni futura condivisione.</p></div><span class="p5-stage">STAGING</span></div><div class="p5-warning" role="note"><strong>Community online non attiva.</strong> Non esistono in questa build post, profili, eventi o iscritti verificati da un backend Community. Nessun messaggio viene pubblicato.</div><nav class="p5-links" aria-label="Branco e percorso"><a href="#academy">Academy</a><a href="#diario">Diario privato</a><a href="#profilo">Profilo</a><a href="#percorso">Bifröst 3D</a></nav><div class="p5-branco-grid"><section class="p5-panel"><span class="p5-eyebrow">PRIMA DI UN CERCHIO</span><h3>Come vorrei esserci?</h3><fieldset class="p5-choices"><legend>Scegli liberamente: nessuna scelta viene condivisa.</legend>${Object.entries(p5BLabels).map(([key,label])=>`<label class="p5-choice"><input type="radio" name="p5-branco-choice" value="${key}" ${p5BrancoChoice===key?'checked':''}><span>${label}</span></label>`).join('')}</fieldset><label class="p5-write-label" for="p5-branco-draft">Una frase che potrei portare con me</label><textarea id="p5-branco-draft" class="p5-textarea" placeholder="Un pensiero che scelgo di esprimere, oppure solo di tenere per me…" maxlength="${p5BMax}" rows="5" autocomplete="off" spellcheck="true"></textarea><div class="p5-draft-count" role="status" aria-live="polite" id="p5-branco-count">0 / ${p5BMax} caratteri</div><div class="p5-actions"><button class="p5-action" type="button" data-p5b-action="copy" disabled>Copia la mia bozza</button><button class="p5-secondary" type="button" data-p5b-action="clear">Cancella la bozza</button></div><p class="p5-draft-status" role="status" aria-live="polite"></p><p class="p5-hint">La bozza rimane solo in questa pagina fino a quando la abbandoni. Non viene inviata al server né scritta in localStorage. La copia negli appunti richiede una tua azione esplicita.</p></section><section class="p5-panel"><span class="p5-eyebrow">IMPEGNI DEL BRANCO</span><h3>Libertà, rispetto e cura.</h3><div class="p5-guidelines"><p><strong>Ascolto:</strong> puoi scegliere di parlare oppure semplicemente esserci.</p><p><strong>Consenso:</strong> nessun contenuto personale viene trasferito automaticamente dal Diario.</p><p><strong>Rispetto:</strong> parole e tempi di ogni persona meritano attenzione; non pubblicare dati di terzi.</p><p><strong>Moderazione:</strong> incontri, segnalazioni e gestione delle violazioni richiedono un servizio server ancora in sviluppo.</p></div><p class="p5-hint">Questi principi sono indicazioni editoriali, non un registro di adesioni o una moderazione già attiva.</p></section></div><div class="p5-panel p5-offline"><h3>Cosa sarà possibile dopo il collaudo</h3><p>La specifica prevede cerchi, discussioni moderate, condivisione volontaria, segnalazioni e iniziative. Le rispettive API, le autorizzazioni e le policy privacy devono essere consegnate e verificate prima di abilitare queste azioni.</p><button class="p5-disabled" type="button" disabled aria-disabled="true">Pubblicazione non disponibile</button><p class="p5-source">Nessun contatore inventato, nessun invito a pubblicare dati sensibili. Firma: BEWAY · dal 2003 · Il passo che salti.</p></div></div>`;
 const field=host.querySelector('#p5-branco-draft');if(field)field.value=p5BrancoDraft;
 p5BUpdate(host);
}
function p5BUpdate(host){
 const count=host.querySelector('#p5-branco-count'),copy=host.querySelector('[data-p5b-action="copy"]');
 if(count)count.textContent=`${p5BrancoDraft.length} / ${p5BMax} caratteri`;
 if(copy)copy.disabled=p5BrancoDraft.trim().length===0;
}
function p5BInput(event){
 const host=P5B_ROOT();if(!host||!host.isConnected)return;
 if(event.target.id==='p5-branco-draft'){p5BrancoDraft=event.target.value.slice(0,p5BMax);p5BUpdate(host);}
 if(event.target.name==='p5-branco-choice'&&p5BLabels[event.target.value])p5BrancoChoice=event.target.value;
}
async function p5BClick(event){
 const button=event.target.closest('[data-p5b-action]'),host=P5B_ROOT();if(!host||!button)return;
 const status=host.querySelector('.p5-draft-status');
 if(button.dataset.p5bAction==='clear'){
  p5BrancoDraft='';p5BrancoChoice='ascoltare';p5BRender(host);
  if(status)status.textContent='';
  const now=host.querySelector('.p5-draft-status');if(now)now.textContent='Bozza cancellata dalla pagina.';
  host.querySelector('#p5-branco-draft')?.focus();return;
 }
 if(button.dataset.p5bAction!=='copy'||!p5BrancoDraft.trim())return;
 try{
  if(!navigator.clipboard?.writeText)throw new Error('Appunti non disponibili nel browser.');
  await navigator.clipboard.writeText(`${p5BLabels[p5BrancoChoice]}\n\n${p5BrancoDraft}`);
  if(status)status.textContent='Bozza copiata su tua richiesta. Nessuna pubblicazione effettuata.';
 }catch{if(status)status.textContent='Impossibile copiare automaticamente. Puoi selezionare e copiare il testo manualmente.';}
}
function p5BInstall(){
 const app=document.getElementById('app');
 if(!app||app.dataset.route!=='branco'||app.querySelector('#'+P5B_ID))return;
 // A route change discards the previous private draft. No silent persistence.
 p5BrancoDraft='';p5BrancoChoice='ascoltare';
 const section=document.createElement('section');section.id=P5B_ID;section.className='p5-root';section.setAttribute('aria-label','Branco BEWAY: preparazione privata, pubblicazione non attiva');
 app.replaceChildren(section);section.addEventListener('input',p5BInput);section.addEventListener('change',p5BInput);section.addEventListener('click',p5BClick);p5BRender(section);
}
function p5BStart(){const app=document.getElementById('app');if(!app)return;let queued=false;const observer=new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;p5BInstall();});});observer.observe(app,{childList:true});window.addEventListener('hashchange',()=>setTimeout(p5BInstall,60));p5BInstall();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',p5BStart,{once:true});else p5BStart();
