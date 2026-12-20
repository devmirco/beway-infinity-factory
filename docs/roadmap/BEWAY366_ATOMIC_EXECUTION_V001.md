# BEWAY 366 INFINITY — ROADMAP ATOMICA V1

**Versione:** 15/12/2026, Europe/Rome. **Obiettivo direzione:** 20/12/2026. **Fonte primaria:** [Master canonico 81 moduli](https://docs.google.com/document/d/15YmEo1dKaqNk6O0781KlCDm_bRE3AejC/edit).

**Progresso verificato parziale:** **67.2% FATTO / 32.8% MANCANTE**, ossia 272/405 sottogate con evidenza. Questi non sono moduli completi: **0/81 moduli dichiarati production-ready; release BLOCCATA**. Il JSON è la fonte del conteggio: [BEWAY366_PROGRESS_V001.json](BEWAY366_PROGRESS_V001.json).

20/12/2026 · [P82](https://github.com/devmirco/beway-infinity-factory/actions/runs/50611659242) · 33 verifiche tecniche parziali e 10 voci di guida. Riepilogo personale, settimana, gruppi locali, guida predefinita e sintesi da journey, ricerca lessicale e diagnostica. Nessun punto per la riproduzione dei media, nessuna attestazione professionale. [Guida](https://github.com/devmirco/beway-infinity-factory/blob/2f8fdc65071fab52b76ed74efbe7eb76d09ae3d4/docs/manuals/P82.md)

20/12/2026 · [P75](https://github.com/devmirco/beway-infinity-factory/actions/runs/50610965919) · 41 verifiche tecniche parziali e 8 voci di guida. Missioni e XP senza accredito positivo. Note, ripassi e agenda locali. Microfono negato e tastiera. Abbonamenti inattivi. Suggerimenti disattivabili. [Guida](https://github.com/devmirco/beway-infinity-factory/blob/9f9836b821a25beea0b34a21e14b31eb5fd10be5/docs/manuals/P75.md)

20/12/2026 · [P68](https://github.com/devmirco/beway-infinity-factory/actions/runs/50609934228) · 37 controlli parziali su interfacce, dati e sicurezza. 19 sezioni documentate nella guida P66, senza certificazione grafica. Lettura e pratiche locali, account di prova isolati e rifiuto accesso workbook. Mancano abbonamento attivo, media e accredito XP positivo. [Guida](https://github.com/devmirco/beway-infinity-factory/blob/9fcbaae1c512278d439a949996be04177c9ad2bb/docs/manuals/P66.md)

20/12/2026 · [P62](https://github.com/devmirco/beway-infinity-factory/actions/runs/50069968970) · Calendario e rami da journey, interfaccia workbook provata in locale con sette originali, isolamento Ruota e Maslow tra due account. Il controllo abbonati resta aperto.

17/12/2026 · [P55 sullo stesso staging](https://beway366-pwa-p47-v030-staging.crabbyeco.workers.dev/366/#oggi) · 6 prove frontend parziali. Lettura delle schede, esercizi derivati, cerchi e iniziative locali. Conferma giorno e diario online con fixture.

17/12/2026 · [Staging P47](https://beway366-pwa-p47-v030-staging.crabbyeco.workers.dev/366/#oggi) · 9 ulteriori prove parziali di interfaccia. Archivio locale, segnalazioni preparate senza invio. Restano aperti backend, moderazione e restore Hostinger. Vedi scripts/p46-test.py e i test dei singoli moduli.

16/12/2026 · [Staging 0.29.0](https://beway366-pwa-p17-v029-staging.crabbyeco.workers.dev/366/#oggi) · OGGI → Strumenti. Prova UI parziale 25, 27, 34 in Chromium. Abitudini temporanee, timer e simulatore di soglia. Restano da verificare sincronizzazione e punteggio ufficiale.

Ogni modulo possiede **5 micro-gate**: UI, API/dati, E2E, sicurezza e documentazione. Le caselle spuntate in questo piano significano **soltanto una prova parziale nel settore**, mai accettazione integrale. I task e il test finale rimangono obbligatori. ChatGPT scrive frontend, integration, QA e manuali; Gemini scrive backend, database, OpenAPI, contenuti e billing. Niente interferenza. Repository GitHub pubblico: niente segreti, media senza diritti o dati personali.

## Gantt operativo: finestra 15–20 dicembre

| Data | ChatGPT · frontend/integration | Gemini · backend/dati | Condizione di uscita |
|---|---|---|---|
| **15 dic** | P1 UI v0.22, staging API, browser A/B, 3D lock, tracker, manuali | Mapping 15 scarti, API e security review, handoff successivo | P1 22/22 PASS già verificati; blocchi dichiarati |
| **16 dic** | OGGI/PERCORSO/DIARIO nativi e test mobile, reader/media | Receipt fruizione server, asset autorizzato, whitelist assessment | Giorno 001→002 realmente PASS oppure BLOCCATO esplicito |
| **17 dic** | Biblioteca/media/player, calendario, Academy e UX progressi | API media Range 206, quiz, XP/idempotenza, 70 volumi | File pubblicabili e quiz 75% provati, niente media simulati |
| **18 dic** | Branco, Assistant UI, account/billing/admin | Community moderata, AI con fonti, sandbox PayPal e diritti | Moderazione A/B, citazioni autentiche, firma PayPal testata |
| **19 dic** | Red Team UI, PWA/offline, accessibilità fisica, manuali incrementali | Sicurezza, privacy/export/delete, migrazioni Hostinger | Gate privati/multiutente/restauro e regressioni PASS |
| **20 dic** | Manifest, pacchetto Hostinger, rollback, CI e release solo se autorizzata | Fix P0, backend portabile, handoff prove finali | 81 requisiti valutati; non pubblicare con diritti o gate critici aperti |

**Percorso critico:** fonte originale → hash/rights → media pubblicabile → ricevuta fruizione server → N+1/XP → progressi/Academy. In parallelo: auth → dati privati → diario/Branco; PayPal sandbox firma → entitlements server → commerciale; contratto → client → E2E; build → QA → manuali tecnici/utente.

**Quando cambiare lo stato di un modulo:** soltanto dopo codice, test realmente riprodotto e prova di permessi/diritti. Un test generico 200/OK non chiude un modulo. Stati: DA_FARE, IN_CORSO, IMPLEMENTATO_NON_VERIFICATO, VERIFICATO, BLOCCATO. Il raggiungimento del 100% del punteggio richiede tutte le 405 evidenze e ulteriori gate trasversali PASS; non equivale automaticamente all'autorizzazione live.


## A — Accesso e percorso (01–09)

### 01. Splash e avvio · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per Splash e avvio; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a Splash e avvio; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Avvio PWA, cold start, splash leggibile, sessione e fallback senza WebGL. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per Splash e avvio.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 02. onboarding · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per onboarding; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a onboarding; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Tutorial 7 rami, skip, consenso e ripresa del primo accesso. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per onboarding.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 03. obiettivi e preferenze iniziali · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per obiettivi e preferenze iniziali; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a obiettivi e preferenze iniziali; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Preferenze obiettivo, ritmo, riduzione motion sincronizzate tra due device. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per obiettivi e preferenze iniziali.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 04. Oggi · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per Oggi; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a Oggi; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** OGGI mostra giorno e gesto 1% dal server con errore/offline. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per Oggi.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 05. percorso 366 · P0 · BLOCCATO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per percorso 366; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a percorso 366; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** POI Möbius e tappa 001→002 con receipt server, mapping 15 scarti verificato. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per percorso 366.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** N+1 positivo non collaudato, 15 mapping canonici e media pending_hash.

### 06. calendario · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per calendario; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a calendario; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Calendario 01/01/2027–01/01/2028 senza duplicati e mapping canonico. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per calendario.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 07. albero 3D · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per albero 3D; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a albero 3D; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Albero WebGL reale, selezione contenuti, FPS mobile, gesture, screen reader, SHA fissi. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per albero 3D.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 08. sette rami · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per sette rami; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a sette rami; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Sette rami e 10 volumi per ramo senza paywall dedicato. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per sette rami.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 09. giorno aggiuntivo · P0 · BLOCCATO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per giorno aggiuntivo; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a giorno aggiuntivo; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Giorno 366 IL MARE sbloccato davvero dal giorno 365 e media verificati. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per giorno aggiuntivo.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** Giorno 365→366 e contenuti IL MARE originali da collaudare.


## B — Biblioteca e media (10–18)

### 10. Biblioteca settanta volumi · P0 · BLOCCATO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per Biblioteca settanta volumi; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a Biblioteca settanta volumi; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** 70 volumi con gerarchia globale-RADICI-TRONCO e inventory diritti/hash. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per Biblioteca settanta volumi.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** Inventario e diritti dei 70 volumi mancanti.

### 11. lettore · P0 · BLOCCATO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per lettore; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a lettore; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Lettore PDF/ebook indice, zoom, ripresa posizione e accesso protetto. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per lettore.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** Documenti e lettori autorizzati senza condivisione privata.

### 12. audio · P0 · BLOCCATO

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per audio; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a audio; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Audio reale autorizzato, seek, Range e prova fruizione non falsificabile. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per audio.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** Audio pubblicabili e ricevute server di fruizione.

### 13. video · P0 · BLOCCATO

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per video; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a video; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Video originale autorizzato, sottotitoli, Range 206 e progress server. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per video.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** Video pubblicabili e media progress anti-spoof lato server.

### 14. infografiche · P0 · BLOCCATO

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per infografiche; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a infografiche; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Quattro infografiche per 70 volumi, 280 slot inventariati con hash. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per infografiche.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** 280 infografiche attese da inventariare e verificare.

### 15. slide · P0 · BLOCCATO

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per slide; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a slide; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Una presentazione per volume, 70 slot e stato pubblicabile esplicito. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per slide.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** 70 presentazioni attese, diritti e MIME da verificare.

### 16. mappe mentali · P0 · BLOCCATO

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per mappe mentali; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a mappe mentali; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Una mindmap per volume, 70 slot, zoom e fallback testuale. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per mappe mentali.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** 70 mindmap attese, diritti e alternativa accessibile.

### 17. ricerca catalogo · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per ricerca catalogo; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a ricerca catalogo; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Ricerca catalogo filtrata per titolo/ramo/volume e solo file pubblicabili. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per ricerca catalogo.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 18. preferiti, segnalibri e annotazioni · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per preferiti, segnalibri e annotazioni; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a preferiti, segnalibri e annotazioni; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Preferiti, segnalibri e note sincronizzati tra dispositivi senza leak A/B. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per preferiti, segnalibri e annotazioni.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.


## C — Laboratorio personale (19–27)

### 19. Diario · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per Diario; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a Diario; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Diario privato con isolamento, CSRF, logout/relogin e gestione conflitti. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per Diario.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 20. sette workbook · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per sette workbook; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a sette workbook; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Sette workbook originali verificati, consultazione ed esercizi salvati. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per sette workbook.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** Restano da verificare i permessi online e il salvataggio degli esercizi..

### 21. ruota della vita con otto aree e valori 0–10 · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per ruota della vita con otto aree e valori 0–10; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a ruota della vita con otto aree e valori 0–10; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Ruota otto chiavi canoniche 0–10, salvataggio, storico e rifiuto schema errato. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per ruota della vita con otto aree e valori 0–10.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 22. piramide di Maslow con cinque livelli e valori 0–10 · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per piramide di Maslow con cinque livelli e valori 0–10; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a piramide di Maslow con cinque livelli e valori 0–10; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Maslow cinque chiavi canoniche 0–10, storico e rifiuto chiavi extra. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per piramide di Maslow con cinque livelli e valori 0–10.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 23. emozioni · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per emozioni; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a emozioni; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Check-in emozionale opt-in senza condivisione automatica del privato. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per emozioni.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 24. relazioni · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per relazioni; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a relazioni; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Schede relazioni con privacy di terze persone e accesso A/B separato. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per relazioni.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 25. abitudini · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per abitudini; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a abitudini; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Abitudini con tracking non punitivo ed eventi idempotenti server. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per abitudini.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 26. obiettivi e microazioni 1% · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per obiettivi e microazioni 1%; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a obiettivi e microazioni 1%; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Obiettivi e microazioni 1% con CRUD e ripresa tra dispositivi. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per obiettivi e microazioni 1%.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 27. respiro guidato · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per respiro guidato; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a respiro guidato; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Respiro guidato accessibile, timing vero e prefers-reduced-motion. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per respiro guidato.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.


## D — Academy (28–36)

### 28. Apprendimento quotidiano · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per Apprendimento quotidiano; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a Apprendimento quotidiano; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Lezione quotidiana collegata al giorno e contenuti canonici realmente presenti. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per Apprendimento quotidiano.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 29. esercizi · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per esercizi; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a esercizi; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Esercizi con risposta salvata e feedback senza alterare fonti originali. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per esercizi.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 30. flashcard · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per flashcard; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a flashcard; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Flashcard fronte/retro per volume con storico tentativi corretto. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per flashcard.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 31. ripassi · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per ripassi; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a ripassi; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Ripassi pianificati con fuso Rome, nessun duplicato e opt-out. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per ripassi.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 32. quiz di volume · P1 · BLOCCATO

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per quiz di volume; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a quiz di volume; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Quiz di volume con banca verificata e scoring server senza spoofing. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per quiz di volume.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** Banca quiz per i 70 volumi e relative risposte verificata.

### 33. quiz di ramo · P1 · BLOCCATO

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per quiz di ramo; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a quiz di ramo; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Quiz di ramo con 7 banche e prerequisiti per i 10 volumi. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per quiz di ramo.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** Sette quiz di ramo e rispettive fonti.

### 34. soglia di superamento 75% · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per soglia di superamento 75%; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a soglia di superamento 75%; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Soglia 75%: 74 non passa, 75 passa, verifica lato server. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per soglia di superamento 75%.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 35. quiz finale · P1 · BLOCCATO

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per quiz finale; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a quiz finale; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Quiz finale con prerequisiti e risposte tratte dalle fonti. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per quiz finale.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** Quiz finale e progressi prerequisiti dal server.

### 36. riepilogo o attestazione di completamento senza qualifiche professionali inventate · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per riepilogo o attestazione di completamento senza qualifiche professionali inventate; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a riepilogo o attestazione di completamento senza qualifiche professionali inventate; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Riepilogo completamento reale, export senza falsa qualifica. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per riepilogo o attestazione di completamento senza qualifiche professionali inventate.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.


## E — Avanzamento (37–45)

### 37. Progressi · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per Progressi; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a Progressi; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Progressi correnti e N+1 atomico aggiornato su due device. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per Progressi.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 38. XP · P1 · BLOCCATO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per XP; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a XP; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Ledger XP idempotente legato a ricevuta server, retry senza doppioni. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per XP.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** XP positivo deve derivare da completamento reale con receipt.

### 39. badge · P1 · DA_FARE

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per badge; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a badge; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Badge da eventi autentici, regole tracciate e revoca coerente. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per badge.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 40. traguardi · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per traguardi; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a traguardi; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Milestone vere, ripresa dopo pausa e assenza di punizioni. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per traguardi.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 41. missioni quotidiane · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per missioni quotidiane; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a missioni quotidiane; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Missioni quotidiane del giorno da contenuti verificati e persistenza. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per missioni quotidiane.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 42. proposte settimanali · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per proposte settimanali; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a proposte settimanali; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Proposte settimanali lunedì-domenica coerenti, disattivabili. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per proposte settimanali.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 43. crescita dell'albero · P1 · BLOCCATO

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per crescita dell'albero; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a crescita dell'albero; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Albero cresce solo dopo progressi confermati server senza cambiare asset. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per crescita dell'albero.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** Feedback 3D vincolato a XP server e progressi veri.

### 44. riconoscimenti simbolici · P1 · DA_FARE

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per riconoscimenti simbolici; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a riconoscimenti simbolici; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Riconoscimenti simbolici accessibili, non competitivi e senza punti fittizi. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per riconoscimenti simbolici.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 45. riepilogo del percorso · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per riepilogo del percorso; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a riepilogo del percorso; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Riepilogo rami, volumi, giorni, XP coerente con ledger D1. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per riepilogo del percorso.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.


## F — Branco e comunità (46–54)

### 46. Comunità tra pari · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per Comunità tra pari; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a Comunità tra pari; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Feed Branco ad adesione volontaria con accessi privati e moderazione. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per Comunità tra pari.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 47. cerchi · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per cerchi; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a cerchi; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Cerchi con adesione, uscita e divieto lettura da utenti esterni. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per cerchi.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 48. discussioni moderate · P1 · DA_FARE

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per discussioni moderate; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a discussioni moderate; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Discussioni e commenti moderabili con audit e blocco utente. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per discussioni moderate.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 49. condivisione volontaria · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per condivisione volontaria; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a condivisione volontaria; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Condivisione volontaria con anteprima, revoca e diario mai esposto. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per condivisione volontaria.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 50. gruppi · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per gruppi; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a gruppi; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Gruppi e ruoli con membership server e inviti scaduti respinti. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per gruppi.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 51. calendario incontri · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per calendario incontri; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a calendario incontri; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Incontri veri con data/luogo/tz verificati, annullamento e adesione. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per calendario incontri.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 52. iniziative ecologico-sociali · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per iniziative ecologico-sociali; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a iniziative ecologico-sociali; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Iniziative ecologico-sociali pubblicate solo dopo approvazione. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per iniziative ecologico-sociali.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 53. collaborazione · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per collaborazione; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a collaborazione; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Collaborazione su task di gruppo con visibilità per ruoli. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per collaborazione.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 54. segnalazioni e moderazione · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per segnalazioni e moderazione; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a segnalazioni e moderazione; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Segnalazioni con coda moderazione, audit e ricorsi. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per segnalazioni e moderazione.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.


## G — Assistenza e conoscenza (55–63)

### 55. Assistente con fonti · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per Assistente con fonti; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a Assistente con fonti; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Assistant con citazioni reali da fonti autorizzate, senza inferenza inventata. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per Assistente con fonti.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 56. ricerca semantica · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per ricerca semantica; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a ricerca semantica; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Ricerca semantica sugli originali autorizzati senza WASTE né diario. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per ricerca semantica.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 57. suggerimenti contestuali · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per suggerimenti contestuali; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a suggerimenti contestuali; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Suggerimenti contestuali con motivazione e opt-out rispettato. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per suggerimenti contestuali.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 58. sintesi dichiarate · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per sintesi dichiarate; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a sintesi dichiarate; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Sintesi chiaramente derivate con fonti puntuali e disclaimer. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per sintesi dichiarate.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 59. collegamenti tra volumi · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per collegamenti tra volumi; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a collegamenti tra volumi; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Grafo collegamenti fra volumi con link autentici e permessi. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per collegamenti tra volumi.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 60. esercizi integrativi distinguibili dagli originali · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per esercizi integrativi distinguibili dagli originali; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a esercizi integrativi distinguibili dagli originali; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Esercizi nuovi etichettati come AI, separati dagli originali. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per esercizi integrativi distinguibili dagli originali.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 61. tutor di ripasso · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per tutor di ripasso; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a tutor di ripasso; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Tutor ripasso con dati solo propri e protezione injection. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per tutor di ripasso.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 62. navigazione vocale dove supportata · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per navigazione vocale dove supportata; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a navigazione vocale dove supportata; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Navigazione vocale opt-in e gestione microfono negato/revocato. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per navigazione vocale dove supportata.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 63. preferenze e disattivazione delle raccomandazioni · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per preferenze e disattivazione delle raccomandazioni; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a preferenze e disattivazione delle raccomandazioni; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Disattivazione raccomandazioni e Digital Twin persistente lato server. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per preferenze e disattivazione delle raccomandazioni.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.


## H — Account e abbonamenti (64–72)

### 64. Autenticazione · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per Autenticazione; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a Autenticazione; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Login/logout/cookie HttpOnly/CSRF, rate limit e reset password. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per Autenticazione.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 65. profilo · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per profilo; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a profilo; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Profilo modificabile, cross-device, export e cancellazione integrale. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per profilo.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 66. presentazione dell'offerta unica · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per presentazione dell'offerta unica; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a presentazione dell'offerta unica; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Un solo prodotto/diritto, prezzi e rinnovo coerenti UI/API/provider. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per presentazione dell'offerta unica.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 67. periodicità mensile 36 € ricorrenti · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per periodicità mensile 36 € ricorrenti; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a periodicità mensile 36 € ricorrenti; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** PayPal piano mensile €36 ricorrenti sandbox, entitlement dopo verifica. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per periodicità mensile 36 € ricorrenti.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 68. periodicità annuale 366 € ricorrenti · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per periodicità annuale 366 € ricorrenti; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a periodicità annuale 366 € ricorrenti; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** PayPal piano annuale €366 ricorrenti sandbox, stessi diritti. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per periodicità annuale 366 € ricorrenti.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 69. checkout · P0 · BLOCCATO

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per checkout; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a checkout; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Checkout sandbox: redirect non concede accesso senza webhook verificato. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per checkout.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** Flusso PayPal Subscriptions sandbox completo non collaudato.

### 70. transazioni e rinnovi · P0 · BLOCCATO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per transazioni e rinnovi; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a transazioni e rinnovi; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Rinnovi PayPal, webhook firmati, duplicati e out-of-order idempotenti. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per transazioni e rinnovi.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** Webhook PayPal firmato con evento reale e riconciliazione non collaudati.

### 71. gestione abbonamento e assistenza · P0 · BLOCCATO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per gestione abbonamento e assistenza; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a gestione abbonamento e assistenza; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Disdetta, scadenze confermate e accesso residuo secondo policy reale. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per gestione abbonamento e assistenza.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** Cancellazione e stato di accesso residuo PayPal non collaudati.

### 72. amministrazione commerciale · P0 · DA_FARE

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per amministrazione commerciale; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a amministrazione commerciale; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Commercial admin protetto con audit e senza modifiche live involontarie. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per amministrazione commerciale.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.


## I — Amministrazione e operazioni (73–81)

### 73. Superadmin · P1 · DA_FARE

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per Superadmin; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a Superadmin; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Superadmin RBAC e audit: utente normale non può accedere. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per Superadmin.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 74. CMS per metadati e contenuti autorizzati · P1 · BLOCCATO

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per CMS per metadati e contenuti autorizzati; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a CMS per metadati e contenuti autorizzati; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** CMS derivati con revisione/hash/rights, pubblicazione e rollback. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per CMS per metadati e contenuti autorizzati.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** CMS solo su asset derivati con diritti approvati.

### 75. importazione e sincronizzazione Drive · P1 · BLOCCATO

- [ ] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per importazione e sincronizzazione Drive; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a importazione e sincronizzazione Drive; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Import Drive manifesto idempotente senza toccare originali o WASTE. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per importazione e sincronizzazione Drive.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** Import Drive/NotebookLM e manifest originali da validare.

### 76. integrità e hash · P0 · BLOCCATO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per integrità e hash; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a integrità e hash; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Hash byte di tutti i livelli, rights e 7 protezioni SHA 3D. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per integrità e hash.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** Integrità editoriale 70 volumi e diritti non dimostrati, solo 3D hash test.

### 77. ruoli e permessi · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per ruoli e permessi; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a ruoli e permessi; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Ruoli user/mod/admin con object-level ACL e no privilege escalation. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per ruoli e permessi.
- [ ] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 78. analytics reali · P1 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per analytics reali; verificare il flusso con dati reali.
- [ ] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a analytics reali; nessun payload inventato.
- [ ] **Test di accettazione · ChatGPT:** Analytics solo numeri da dati reali, privacy e conferma SQL. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [ ] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per analytics reali.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 79. privacy e consensi · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per privacy e consensi; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a privacy e consensi; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Centro privacy, consenso revocabile, export/delete e retention. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per privacy e consensi.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

### 80. backup, esportazione e ripristino · P0 · BLOCCATO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per backup, esportazione e ripristino; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a backup, esportazione e ripristino; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Backup/restore verificato in ambiente isolato e pacchetto Hostinger completo. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per backup, esportazione e ripristino.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.
**Blocco verificato:** Hostinger runtime, migrazioni e restore indipendente non collaudati.

### 81. monitoraggio e sicurezza · P0 · IN_CORSO

- [x] **UI · ChatGPT:** implementare schermata mobile, focus, touch, loading/empty/error e deep link per monitoraggio e sicurezza; verificare il flusso con dati reali.
- [x] **API e dati · Gemini:** definire e implementare contratto versionato, dati per account e fonti/autorizzazioni pertinenti a monitoraggio e sicurezza; nessun payload inventato.
- [x] **Test di accettazione · ChatGPT:** Cron, CI, rate limiting, alert, log e prova recovery. Verificare su Cloudflare staging con utente A/B e controlli negativi quando pertinenti.
- [x] **Safety · Gemini per server, ChatGPT per client:** protezione degli oggetti, integrità e diritti dei media, privacy, cache privata, errori e retry rilevanti per monitoraggio e sicurezza.
- [x] **Manuali vivi · ChatGPT:** capitolo tecnico + pagina utente, link alla build effettiva, run E2E, versione, screenshot reali verificati, limiti espliciti.

## Gate trasversali finali (G0–G12)

- [ ] **G0:** Contratto API baseline v1.0.0 e draft distinti, payload reali con ownership Gemini.
- [ ] **G1:** 81 moduli: ogni componente, dato, autorizzazione, QA e manuale verificati singolarmente.
- [ ] **G2:** 366 giorni dal 01/01/2027 al 01/01/2028 e 15 scarti risolti con fonte.
- [ ] **G3:** Tutti i media richiesti inventariati, hash byte verificati, diritti e MIME pubblicabili.
- [ ] **G4:** Auth/sessione/cookie CSRF/ownership, rate limit, reset e isolamento cross-user.
- [ ] **G5:** N+1 positivo: media autorizzato, ricevuta server non falsificabile, concorrenza e XP idempotenti.
- [ ] **G6:** Diario e strumenti: isolamento, export, delete, backup e conflitti multi-device.
- [ ] **G7:** Quiz 75%, Branco moderato, ruoli e admin verificati con attori distinti.
- [ ] **G8:** AI GOD/Bussola/Twin con fonti accessibili, consenso revocabile e limitazioni chiare.
- [ ] **G9:** PayPal MONTHLY e YEARLY sandbox firmati, rinnovi, disdetta e diritto server.
- [ ] **G10:** PWA mobile 320px+, gesture 3D fisiche, screen reader, riduzione moto, offline sicuro.
- [ ] **G11:** Portabilità Hostinger vera: codice backend, database, media, migrazioni, restore e rollback.
- [ ] **G12:** Due manuali completi PDF+fonti modificabili costruiti dai pilastri e collaudati sulla build finale.

## Prove già eseguite

[Chromium P1 22/22](https://github.com/devmirco/beway-infinity-factory/actions/runs/49502023171) · [API v0.9.0 16/16](https://github.com/devmirco/beway-infinity-factory/actions/runs/49499482047) · [Proxy 17/17](https://github.com/devmirco/beway-infinity-factory/actions/runs/49500203609) · [CI e manuali PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49502727053). I risultati sono parziali, non un 100% di progetto.

[Staging PWA v0.22.0](https://beway366-pwa-p1-v022-staging.crabbyeco.workers.dev/366/#accesso) · [Factory Cloudflare](https://beway-infinity-factory-oneplay.crabbyeco.workers.dev/) · [Manuali vivi](../manuals/INDEX.md). Il Möbius e l'albero 3D restano immutati.
