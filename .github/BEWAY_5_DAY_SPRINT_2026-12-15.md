# BEWAY 366 INFINITY — Sprint di chiusura 15–20 dicembre 2026

**Stato:** ATTIVA, autorizzata dalla direzione il 15 dicembre 2026.
**Responsabilità:** ChatGPT frontend/PWA/integrazione/staging; Gemini backend/dati/OpenAPI/PayPal.
**Repository:** pubblico; qui esclusivamente test e informazioni distribuibili.

## Esecuzione automatica verificata
- ChatGPT: automazione "BEWAY 366 — Sprint 5 giorni" attiva ogni ora, fino al 20 dicembre 2026.
- Cloudflare ONE PLAY: Cron `*/15 * * * *`, D1 run_id 52 osservato il 15/12 alle 07:45Z con **10/11 PASS, 1 BLOCKED**.
- GitHub Actions: CI ad ogni push; monitor 3D e PWA ogni ora; Factory watchdog indipendente.

## Vincoli invarianti
- Non modificare la produzione `https://beway.life/366`.
- NON rigenerare/sostituire Möbius Bifröst, tesseract o albero 3D di `beway366-pwa-mobius200`.
- I sette SHA-256 nel manifest `protection/PROTECTED_LIVE_3D.json` devono rimanere identici.
- Non mettere segreti, media non autorizzati, dati personali o sorgenti non pubblicabili in questa repository.
- Non approvare automaticamente OpenAPI 1.2.0-draft; baseline v1.0.0.
- Media `pending_hash` non riproducibili; backend e billing solo sandbox finché non collaudati.

## Percorso critico al momento dell'attivazione
1. Gemini deve consegnare un backend distribuibile con route *realmente implementate* di autenticazione, Journey, FATTO/NON_FATTO, diario, Ruota, Maslow e consenso AI. Il pacchetto v0.8.0 attualmente distribuito è incompleto.
2. ChatGPT deve allestire staging isolato, collegare frontend e servizi e verificare E2E su due utenti, senza invocare dati simulati come persistenza.
3. Continuare i test PWA/3D mobile e preparare una singola release candidata integrata con rollback.
4. Verificare modulo per modulo gli 81 requisiti: `DA_FARE`, `IN_CORSO`, `IMPLEMENTATO_NON_VERIFICATO`, `VERIFICATO`, `BLOCCATO`.

## Riferimenti e gate
- [Tracker P0 e criteri giorno per giorno](https://github.com/devmirco/beway-infinity-factory/issues/3)
- [Handoff V460 a Gemini](https://docs.google.com/document/d/1a3jzPv6i9MEuh1DF9FQmZ46vh_IOT3HHhW5zMezRNr0/edit)
- [GitHub Actions](https://github.com/devmirco/beway-infinity-factory/actions)
- [Cloudflare Factory](https://beway-infinity-factory-oneplay.crabbyeco.workers.dev/)

Questo commit serve ad avviare immediatamente le Actions su push, non dichiara completato nessun modulo applicativo.
