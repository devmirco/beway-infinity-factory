# P-015 — Mappa personale delle 366 tappe

**Versione:** P7 v0.28.0 staging. **Owner:** ChatGPT frontend/integration. **Stato:** IMPLEMENTATO_NON_VERIFICATO fino al risultato della [suite P7 browser](https://github.com/devmirco/beway-infinity-factory/actions/runs/49546744374) e della [suite A/B Gemini](https://github.com/devmirco/beway-infinity-factory/actions/runs/49546833829). Non è una release di produzione.

## Architettura e responsabilità

Il file [p7-sentiero.mjs](../../../apps/beway366/staging/p7-sentiero.mjs) implementa le route `#sentiero`, `#mappa-progressi` e `#tappe` (link anche da OGGI e PROGRESSI) senza modificare il Bifröst/Tree. Usa soltanto `GET /366/api/v1/me` e `GET /366/api/v1/journey` sul Worker Gemini v0.9.0, cookie HttpOnly same-origin, `cache: no-store`, `redirect: error` e timeout 18s. Non introduce nuove API, migrazioni o diritti.

La validazione client rifiuta qualsiasi payload che non abbia esattamente **366 giorni distinti 001–366**, **70 volumi distinti**, **sette rami × dieci volumi coerenti**, titoli di lunghezza limitata, stati riconosciuti (`locked`, `available`, `in_progress`, `completed`) e `server_confirmed` booleano. Il giorno 366 deve essere `IL MARE` e `is_extra_day:true`. Errori e risposte malformate lasciano lo schermo in modalità non verificata, senza mostrare dati di un account precedente.

**Metriche:** `completed_days_count`, `unlocked_max_day` e `official_xp` provengono esclusivamente da `journey.state`, validati come interi coerenti. La conferma per una singola tappa viene visualizzata soltanto se `status:completed` e `server_confirmed:true`. I pulsanti `#giorno/N` non assegnano XP, receipt, sblocchi o progresso; filtro rami, stato e paginazione 24 schede sono solo in memoria.

**Provenienza e limiti:** i 15 scarti giorno-volume restano aperti, perciò la mappa è espressamente *mappatura server staging non riconciliata con gli originali*. Le indicazioni media `pending_hash` non sono contenuti pubblicabili. L'integrità dei media, la fruizione server e il passaggio 001→002 richiedono le prove Gemini, non la visualizzazione del giorno.

## Collaudo e sicurezza

[QA Chromium reale](https://github.com/devmirco/beway-infinity-factory/actions/runs/49546744374): ospite reale 401, fixture dichiarata per schema/XSS/negative test, filtri, 366 e 7 SHA-256 dei 3D originali. [QA A/B con due identità sintetiche](https://github.com/devmirco/beway-infinity-factory/actions/runs/49546833829): sorgente di stato e date reali dal backend, privacy dei due account e test negativo della mappa alterata. Gli account QA devono essere rimossi dal solo database staging dopo il run.

## Limiti

Non certifica gli originali editoriali, i 15 scarti di calendario, il completamento N+1, la pubblicazione degli asset media, l'autorizzazione di pagamento, la UI offline autenticata o la sicurezza backend completa. Nessun dato personale deve essere memorizzato in LocalStorage o CacheStorage da questo modulo.
