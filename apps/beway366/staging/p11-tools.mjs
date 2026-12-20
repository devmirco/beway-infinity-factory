// Private, in-memory workspace. Call the disposer on route/session change.
export function mount(root) {
  const panel = document.createElement('section')
  panel.className = 'bw11'
  panel.setAttribute('aria-label', 'Strumenti personali')
  panel.innerHTML = `
    <style>
      .bw11{color:#fbf8ef;max-width:38rem;margin:auto;line-height:1.55;overflow-wrap:anywhere}
      .bw11 *{box-sizing:border-box;min-width:0}
      .bw11 article{padding:1rem;margin-block:1rem;border-radius:20px;background:linear-gradient(140deg,#1c1c24,#101018);border:1px solid #d4af374f}
      .bw11 h3{margin:0;color:#ffdf80;font-size:1.2rem}
      .bw11 .bw11-row{display:flex;flex-wrap:wrap;gap:.55rem;align-items:center;margin-top:.7rem}
      .bw11 :is(input,button){border-radius:12px;min-height:44px;background:#171720;color:inherit;font:inherit;border:1px solid #9b9383;padding:.55rem .8rem;max-width:100%}
      .bw11 button{cursor:pointer;white-space:normal}
      .bw11 button:first-child{background:#ffdf80;color:#18160c;font-weight:650}
      .bw11 :focus-visible{outline:3px solid #56f1d0;outline-offset:3px}
      .bw11 label{display:block;margin-top:.75rem}
      .bw11 input[type=text]{display:block;width:100%;margin-top:.25rem;font-size:1rem}
      .bw11 input[type=checkbox]{vertical-align:middle;width:22px;accent-color:#5bf4ba;margin-right:.65rem}
      .bw11 ul{padding:0;list-style:none}
      .bw11 li{border-top:1px solid #ffffff3d;margin-top:.9rem}
      .bw11 [role=status]{color:#a5f8db;margin:.7rem 0 0}
      .bw11 .bw11-orbit{display:grid;place-items:center;position:relative;isolation:isolate;width:min(100%,10rem);aspect-ratio:1;margin:auto;font-size:1.15rem;font-weight:650}
      .bw11 .bw11-orbit::before{content:'';position:absolute;inset:0;border-radius:50%;background:conic-gradient(#ff1744,#ff9100,#ffea00,#00e676,#2979ff,#651fff,#d500f9,#ff1744);box-shadow:0 0 22px #38dcce44;z-index:-1;transform:scale(var(--breath,.78))}
      .bw11 .bw11-orbit::after{content:'';position:absolute;inset:4px;border-radius:50%;background:#12131f;z-index:-1;transform:scale(var(--breath,.78))}
      @media(prefers-reduced-motion:reduce){.bw11 .bw11-orbit::before,.bw11 .bw11-orbit::after{transform:none}}
    </style>
    <article>
      <h3>Respiro guidato</h3>
      <p>Inspira per 4 secondi, espira per 6. Segui il tuo ritmo e fermati quando vuoi.</p>
      <div class="bw11-orbit"><span role="status" aria-atomic="true">Inizio</span></div>
      <div role="timer" style="text-align:center;margin-top:.8rem">0:00 · 0 cicli</div>
      <div class="bw11-row" style="justify-content:center"><button type="button">Avvia</button><button type="button">Azzera</button></div>
    </article>
    <article>
      <h3>Il mio passo dell’1%</h3>
      <p>Questi appunti restano privati e si cancellano quando esci da questa sezione o ricarichi la pagina.</p>
      <form autocomplete="off">
        <label>Quale piccolo gesto vuoi fare?<input type="text" maxlength="140" required placeholder="Il mio prossimo passo"></label>
        <label>Quando o dopo quale attività?<input type="text" maxlength="100" required placeholder="Scegli un momento"></label>
        <label><input type="checkbox">Voglio farne un’abitudine</label>
        <div class="bw11-row"><button type="submit">Aggiungi</button></div>
      </form>
      <p role="status" aria-atomic="true"></p>
      <ul aria-label="Passi personali"></ul>
    </article>`
  root.replaceChildren(panel)
  const [toggle, reset] = panel.querySelectorAll('button')
  const [phase, report] = panel.querySelectorAll('[role=status]')
  const timer = panel.querySelector('[role=timer]')
  const orbit = panel.querySelector('.bw11-orbit')
  let elapsed = 0, start = null, frame
  function draw() {
    const total = elapsed + (start === null ? 0 : performance.now() - start)
    const seconds = Math.floor(total / 1000)
    const t = total % 10000
    const cue = start === null ? (elapsed ? 'Pausa' : 'Inizio') : (t < 4000 ? 'Inspira' : 'Espira')
    if (phase.textContent !== cue) phase.textContent = cue
    const cycles = Math.floor(seconds / 10)
    const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2,'0')
    const label = time + ' · ' + cycles + (cycles === 1 ? ' ciclo' : ' cicli')
    if (timer.textContent !== label) timer.textContent = label
    orbit.style.setProperty('--breath', .78 + .22 * (t < 4000 ? t / 4000 : (10000 - t) / 6000))
    if (start !== null) frame = requestAnimationFrame(draw)
  }
  function stop(clear) {
    cancelAnimationFrame(frame)
    if (start !== null) elapsed += performance.now() - start
    start = null
    if (clear) elapsed = 0
    toggle.textContent = elapsed ? 'Riprendi' : 'Avvia'
    draw()
  }
  toggle.onclick = () => {
    if (start !== null) return stop(false)
    start = performance.now()
    toggle.textContent = 'Pausa'
    draw()
  }
  reset.onclick = () => stop(true)
  function hide() { if (document.hidden) stop(false) }
  document.addEventListener('visibilitychange', hide)

  const form = panel.querySelector('form')
  const [action, when, repeat] = form.querySelectorAll('input')
  const list = panel.querySelector('ul')
  const update = () => {
    const n = list.children.length
    const done = list.querySelectorAll(':checked').length
    report.textContent = n ? 'Passi fatti in questa sessione: ' + done + ' su ' + n : 'Nessun passo in elenco.'
  }
  form.onsubmit = event => {
    event.preventDefault()
    for (const field of [action, when]) {
      if (!field.value.trim()) {
        report.textContent = 'Scrivi sia il gesto sia il momento.'
        field.focus()
        return
      }
    }
    const item = document.createElement('li')
    const label = document.createElement('label')
    const check = document.createElement('input')
    check.type = 'checkbox'
    check.onchange = update
    const title = action.value.trim()
    label.append(check, (repeat.checked ? 'Abitudine · ' : 'Passo · ') + title + ' — ' + when.value.trim())
    const remove = document.createElement('button')
    remove.type = 'button'
    remove.textContent = 'Rimuovi'
    remove.setAttribute('aria-label', 'Rimuovi ' + title)
    remove.onclick = () => {
      const next = item.nextElementSibling || item.previousElementSibling
      item.remove()
      update()
      ;(next?.querySelector('input') || action).focus()
    }
    item.append(label, remove)
    list.append(item)
    form.reset()
    action.focus()
    update()
  }
  return () => {
    document.removeEventListener('visibilitychange', hide)
    stop(true)
    form.reset()
    list.replaceChildren()
    panel.remove()
  }
}
