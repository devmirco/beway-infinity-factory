# P-016 — Navigazione rapida accessibile, ricerca locale e scorciatoie

**Versione:** P7 v0.28.0 staging. **Owner:** ChatGPT frontend/UI/PWA. **Stato:** IMPLEMENTATO_NON_VERIFICATO fino alla [suite P7 browser](https://github.com/devmirco/beway-infinity-factory/actions/runs/49546744374) e [QA accessibilità](https://github.com/devmirco/beway-infinity-factory/actions/runs/49546744374). Non produzione.

## Implementazione reale

Il file [p7-command.mjs](../../../apps/beway366/staging/p7-command.mjs) aggiunge un unico piccolo controllo **ESPLORA** nella `header-actions`, senza ampliare la barra di navigazione inferiore né sovrapporsi all'albero 3D. Apre una finestra semantica nativa `<dialog aria-modal="true">` accessibile con `Ctrl+K` e `⌘+K`, ricerca locale di 14 voci statiche realmente collegate all'app e salto per numero di giorno **1–366** con controllo nativo min/max. `Escape` chiude e il focus ritorna all'elemento che aveva aperto la finestra. Su mobile il pulsante resta compatto.

La ricerca riguarda soltanto i nomi delle sezioni e le descrizioni predefinite, NON Diario, contenuti personali o dati account. Nessun evento di ricerca viene inviato ad API o scritto in LocalStorage. La selezione di una voce modifica soltanto l'hash URL; in particolare `#giorno/N` **non** sblocca una tappa.

## Test e privacy

La [suite funzionale Chromium](https://github.com/devmirco/beway-infinity-factory/actions/runs/49546744374) verifica pulsante mobile, dialog nativo, navigazione con Ctrl/⌘ K, filtro e cancellazione della ricerca, `Escape`, giorno 366 e range negativo, assenza dati in storage. La [suite accessibilità/offline Chromium](https://github.com/devmirco/beway-infinity-factory/actions/runs/49546744374) verifica schermo 375px, focus, reduced-motion e presenza della navigazione pubblica offline. Gli input di test non devono essere interpretati come contenuto dell'utente. Protezioni 3D SHA-256 non alterate.

## Limiti

Restano aperti i test su schermi fisici, tecnologie assistive reali, iOS/Android e WCAG 2.2 integrale. L'assistente AI, la ricerca nei manoscritti originali e la community sono servizi distinti non attivati da questa ricerca di navigazione.
