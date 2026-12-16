import {dateForDay} from './p9-journey-calendar-check.mjs';

const branches = [
  ['SENTI', '#FF1744'], ['AGISCI', '#FF9100'], ['COMUNICA', '#FFEA00'],
  ['VEDI', '#00E676'], ['AMA', '#2979FF'], ['COSTRUISCI', '#651FFF'], ['SII', '#D500F9']
];
const first = Date.parse(dateForDay(1));
const formatter = new Intl.DateTimeFormat('it-IT', {dateStyle:'full', timeZone:'UTC'});

export function dayDetails(number) {
  const iso = dateForDay(number);
  const [branch, color] = branches[(new Date(iso).getUTCDay()+6)%7];
  return {number, iso, date:formatter.format(new Date(iso)), branch, color};
}

export function mount(root) {
  const panel = document.createElement('section');
  panel.className = 'bw9';
  panel.setAttribute('aria-label','Calendario del percorso');
  panel.innerHTML = `
    <style>
      .bw9 {box-sizing:border-box;min-width:0;max-width:34rem;margin:auto;padding:clamp(12px,4vw,24px);background:#100f18;color:#faf8ff;border:1px solid #49414b;border-radius:20px;line-height:1.45;overflow-wrap:anywhere}
      .bw9 * {box-sizing:border-box;min-width:0}
      .bw9 .bw9-count {color:#ebcc76;font-weight:650;font-size:.85rem;letter-spacing:.1em}
      .bw9 time {display:block;font-size:1.3rem;font-weight:600;margin:.45rem 0}
      .bw9 .bw9-branch {border-left:6px solid var(--bw9-color);padding-left:.6rem;letter-spacing:.06em;font-weight:700}
      .bw9 .bw9-track {display:flex;gap:3px;margin:1.1rem 0}
      .bw9 .bw9-track span {flex:1;background:var(--bw9-color);height:5px;border-radius:3px;opacity:.38}
      .bw9 .bw9-track .bw9-selected {opacity:1;box-shadow:0 0 12px var(--bw9-color)}
      .bw9 .bw9-row {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,7rem),1fr));gap:8px}
      .bw9 form {margin-top:1.25rem;display:grid;gap:.65rem}
      .bw9 label {display:block;color:#ede8f0;font-size:.95rem}
      .bw9 input, .bw9 button {display:block;min-height:46px;height:auto;width:100%;margin:0;padding:10px 6px;border-radius:12px;border:1px solid #7f7488;background:#211e2c;color:white;font:inherit;color-scheme:dark;white-space:normal}
      .bw9 input {margin-top:4px;font-size:16px}
      .bw9 button {cursor:pointer;font-weight:600}
      .bw9 button:disabled {opacity:.45;cursor:default}
      .bw9 button[type=submit] {background:#f2d683;color:#17111f;border-color:#f2d683}
      .bw9 :focus-visible {outline:3px solid #ffea00;outline-offset:2px}
      .bw9 small {display:block;color:#c5bdce;margin-top:1rem}
    </style>
    <div role="status" aria-atomic="true">
      <div class="bw9-count"></div>
      <time></time>
      <div class="bw9-branch"></div>
    </div>
    <div class="bw9-track" aria-hidden="true"></div>
    <div class="bw9-row">
      <button type="button" data-step="-1">Precedente</button>
      <button type="button" data-step="1">Successivo</button>
    </div>
    <form>
      <label>Giorno da 1 a 366
        <input type="number" inputmode="numeric" min="1" max="366" step="1" required>
      </label>
      <label>Data del percorso
        <input type="date" min="2027-01-01" max="2028-01-01" required>
      </label>
      <button type="submit">Vai al giorno</button>
    </form>
    <small>Puoi consultare tutte le date. La selezione non cambia i tuoi progressi.</small>`;
  const find = s => panel.querySelector(s);
  const number = find('input[type=number]');
  const date = find('input[type=date]');
  const steps = panel.querySelectorAll('[data-step]');
  const segments = branches.map(([,color])=>{
    const span = document.createElement('span');
    span.style.setProperty('--bw9-color',color);
    find('.bw9-track').append(span);
    return span;
  });
  let current;
  function show(n) {
    const d = dayDetails(n);
    current = n;
    number.value = String(n);
    date.value = d.iso;
    find('.bw9-count').textContent = n===366 ? '366 / 366 · IL MARE' : 'GIORNO '+n+' / 366';
    find('time').dateTime = d.iso;
    find('time').textContent = d.date;
    find('.bw9-branch').textContent = d.branch;
    panel.style.setProperty('--bw9-color',d.color);
    segments.forEach((s,i)=>s.classList.toggle('bw9-selected',branches[i][0]===d.branch));
    steps[0].disabled = n===1;
    steps[1].disabled = n===366;
  }
  number.oninput = () => {
    if (number.validity.valid) date.value = dateForDay(number.valueAsNumber);
  };
  date.oninput = () => {
    if (date.validity.valid) number.value = String(1+(date.valueAsNumber-first)/86400000);
  };
  find('form').onsubmit = e => {
    e.preventDefault();
    show(number.valueAsNumber);
  };
  for (const step of steps) step.onclick = () => {
    show(current + Number(step.dataset.step));
    if (step.disabled) find('button[data-step]:enabled').focus();
  };
  show(1);
  root.replaceChildren(panel);
  return () => panel.remove();
}
