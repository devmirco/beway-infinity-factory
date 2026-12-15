# P-016 — Navigazione rapida accessibile, ricerca locale e scorciatoie

**Versione:** P7 v0.28.1 staging. **Owner:** ChatGPT frontend/UI/PWA. **Stato:** VERIFICATO_BROWSER_P7_STAGING con [30/30 test funzionali e 17/17 test PWA/accessibilità PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49548542675), più [16/16 reali A/B PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49548568121). Non produzione.

## Implementazione reale

**Difetto corretto:** nella prima P7 il tasto Escape non chiudeva la finestra in alcuni casi Chromium. La v0.28.1 gestisce Escape esplicitamente in capture e ripristina il focus; il Service Worker è stato aggiornato alla cache pubblica `v0281`. I due fallimenti precedenti [P7 run 49546744374](https://github.com/devmirco/beway-infinity-factory/actions/runs/49546744374) e [49547610479](https://github.com/devmirco/beway-infinity-factory/actions/runs/49547610479) restano conservati come prova del difetto rilevato e corretto. La [build finale](https://github.com/devmirco/beway-infinity-factory/actions/runs/49548542675) verifica anche Escape.

Il file [p7-command.mjs](../../../apps/beway366/staging/p7-command.mjs) aggiunge un unico piccolo controllo **ESPLORA** nella `header-actions`, senza ampliare la barra di navigazione inferiore né sovrapporsi all'albero 3D. Apre una finestra semantica nativa `<dialog aria-modal="true">` accessibile con `Ctrl+K` e `⌘+K`, ricerca locale di 14 voci statiche realmente collegate all'app e salto per numero di giorno **1–366** con controllo nativo min/max. `Escape` chiude e il focus ritorna all'elemento che aveva aperto la finestra. Su mobile il pulsante resta compatto.

La ricerca riguarda soltanto i nomi delle sezioni e le descrizioni predefinite, NON Diario, contenuti personali o dati account. Nessun evento di ricerca viene inviato ad API o scritto in LocalStorage. La selezione di una voce modifica soltanto l'hash URL; in particolare `#giorno/N` **non** sblocca una tappa.

## Test e privacy

La [suite funzionale Chromium 30/30 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49548542675) verifica pulsante mobile, dialog nativo, navigazione con Ctrl/⌘ K, filtro e cancellazione della ricerca, `Escape`, giorno 366 e range negativo, assenza dati in storage. La [suite accessibilità/offline Chromium 17/17 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49548542675) verifica schermo 375px, focus, reduced-motion e presenza della navigazione pubblica offline. Gli input di test non devono essere interpretati come contenuto dell'utente. Protezioni 3D SHA-256 non alterate.

## Limiti

Restano aperti i test su schermi fisici, tecnologie assistive reali, iOS/Android e WCAG 2.2 integrale. L'assistente AI, la ricerca nei manoscritti originali e la community sono servizi distinti non attivati da questa ricerca di navigazione.
