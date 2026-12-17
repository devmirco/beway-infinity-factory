import {createVoluntaryDraft} from './p13-voluntary-share.mjs';
import {assistantUnavailableReason} from './p14-consent-guard.mjs';

function panel(root, title, markup) {
  const box = document.createElement('section');
  box.className = 'bw-private';
  box.setAttribute('aria-label', title);
  // Only static markup here. All user input is rendered via textContent.
  box.innerHTML = `<style>
    .bw-private{color:#faf7ff;background:#151320;padding:1rem;border-radius:1rem;border:1px solid #554965;line-height:1.55;overflow-wrap:anywhere;min-width:0}
    .bw-private [hidden]{display:none!important}
    .bw-private textarea,.bw-private button{box-sizing:border-box;font:inherit;color:inherit;background:#0d0b14;border:1px solid #9383ab;border-radius:.75rem;padding:.65rem;max-width:100%}
    .bw-private textarea{display:block;width:100%;margin-top:.5rem;resize:vertical;font-size:1rem}
    .bw-private label{display:flex;align-items:center;gap:.6rem;min-height:48px}
    .bw-private input{width:1.3rem;height:1.3rem;accent-color:#ffd700;flex:none}
    .bw-private button{min-height:46px;margin:.25rem .25rem .25rem 0;cursor:pointer}
    .bw-private button:first-of-type:not(:disabled){background:#ffdf72;color:#14101a;font-weight:650}
    .bw-private button:disabled{color:#b0a7bd;cursor:default}
    .bw-private :focus-visible{outline:3px solid #00e676;outline-offset:3px}
    .bw-private [data-text]{white-space:pre-wrap;overflow-wrap:anywhere}
    .bw-private [role=status]{color:#ffdf72}
  </style><h2>${title}</h2>${markup}<p role="status" aria-atomic="true"></p>`;
  root.replaceChildren(box);
  return box;
}

function lifecycle(box, reset) {
  window.addEventListener('pagehide', reset);
  return () => {
    window.removeEventListener('pagehide', reset);
    reset();
    box.remove();
  };
}

export function mountBranco(root) {
  const box = panel(root, 'Una voce per il Branco', `
    <p>La bozza è privata. Non legge il Diario e non viene pubblicata. Quando esci da questa vista, la bozza si cancella.</p>
    <div data-editor>
      <label>Il tuo messaggio<textarea rows="5" autocomplete="off" spellcheck="false" maxlength="4000" dir="auto"></textarea></label>
      <small>0 / 4000</small>
      <label><input type="checkbox" autocomplete="off">Voglio vedere la mia bozza in anteprima.</label>
      <button type="button" disabled>Anteprima privata</button>
    </div>
    <div data-preview hidden>
      <h3 tabindex="-1">Anteprima · solo per te</h3>
      <p data-text dir="auto"></p>
      <button type="button">Modifica</button>
    </div>
    <button type="button" disabled>Cancella bozza</button>`);
  const find = selector => box.querySelector(selector);
  find('textarea').parentElement.style.display = 'block';
  const input = find('textarea'), optIn = find('input'), text = find('[data-text]');
  const [preview, edit, clear] = box.querySelectorAll('button');
  const status = find('[role=status]');
  function update() {
    find('small').textContent = input.value.length + ' / 4000';
    preview.disabled = !optIn.checked || !input.value.trim() || input.value.length > 4000;
    clear.disabled = !input.value && !optIn.checked;
    status.textContent = '';
  }
  function reset() {
    input.value = '';
    text.textContent = '';
    optIn.checked = false;
    find('[data-preview]').hidden = true;
    find('[data-editor]').hidden = false;
    update();
  }
  input.oninput = update;
  optIn.onchange = update;
  preview.onclick = () => {
    try {
      text.textContent = createVoluntaryDraft(input.value, {explicitConsent: optIn.checked}).text;
    } catch {
      status.textContent = 'Scrivi da 1 a 4000 caratteri e conferma l’anteprima.';
      return;
    }
    find('[data-editor]').hidden = true;
    find('[data-preview]').hidden = false;
    find('h3').focus();
  };
  edit.onclick = () => {
    const original = input.value;
    reset();
    input.value = original;
    update();
    input.focus();
  };
  clear.onclick = () => {
    reset();
    input.focus();
    status.textContent = 'Bozza cancellata.';
  };
  reset();
  return lifecycle(box, reset);
}

export function mountConsent(root) {
  const box = panel(root, 'Consenso agli strumenti AI', `
    <p>Simulazione privata. La scelta vale solo in questa vista. Non modifica il consenso del tuo account e non invia dati agli assistenti.</p>
    <p>GOD · Bussola · Digital Twin</p>
    <label><input type="checkbox" autocomplete="off">Voglio provare la scelta del consenso AI.</label>
    <button type="button" disabled>Simula consenso</button>
    <button type="button" disabled>Simula revoca</button>
    <button type="button">Azzera prova</button>
    <p data-reason></p>`);
  const optIn = box.querySelector('input');
  const [grant, revoke, clear] = box.querySelectorAll('button');
  const status = box.querySelector('[role=status]');
  function render(state) {
    optIn.checked = false;
    optIn.disabled = state === 'granted';
    grant.disabled = true;
    revoke.disabled = !optIn.disabled;
    status.textContent = {
      granted: 'Consenso simulato. Gli assistenti restano disattivati.',
      revoked: 'Revoca simulata. Nessun dato trasmesso.',
      empty: 'Nessuna scelta simulata.'
    }[state];
    box.querySelector('[data-reason]').textContent = assistantUnavailableReason(null, {
      server_verified: false, granted: state === 'granted', revoked: state === 'revoked'
    });
  }
  const reset = () => render('empty');
  optIn.onchange = () => { grant.disabled = !optIn.checked; };
  grant.onclick = () => {
    if (!optIn.checked) return;
    render('granted');
    revoke.focus();
  };
  revoke.onclick = () => { render('revoked'); optIn.focus(); };
  clear.onclick = () => { reset(); optIn.focus(); };
  reset();
  return lifecycle(box, reset);
}
