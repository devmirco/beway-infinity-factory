# P-004 — Interfaccia account e percorso BEWAY366 v0.22.0 (staging)

**Stato:** VERIFICATO_BROWSER_P1_STAGING (mobile + desktop), non VERIFICATO_PRODUZIONE. App pubblica beway.life/366 e PWA 3D approvata restano inalterate.

## 1. Build reale

- [Apri il collaudo UI](https://beway366-pwa-p1-v022-staging.crabbyeco.workers.dev/366/#accesso).
- [Percorso immersivo originale nella copia](https://beway366-pwa-p1-v022-staging.crabbyeco.workers.dev/366/#percorso).
- Cloudflare Worker: `beway366-pwa-p1-v022-staging`, service binding `API` verso `beway366-api-staging-v090`, D1 UE `beway366-p1-staging-20261215` (gestito nel Worker backend).
- Baseline grafica: copia `beway366-pwa-api-v090-staging` a cui sono stati aggiunti esattamente due asset pubblici e due modifiche per il caricamento: `index.html` (link CSS e script) e `sw.js` (versione cache e precache JS/CSS). Totale 52 asset. I **sette asset 3D** rimangono byte identici, confrontati sul Worker finale.
- Sorgenti solo ChatGPT in [p1-ui.mjs](../../../apps/beway366/staging/p1-ui.mjs), [p1-ui.css](../../../apps/beway366/staging/p1-ui.css). Originali Gemini e grafica 3D non modificati.
- SHA-256 `p1-ui.mjs`: `b6e2761976f6f4616143b7d0de450427da899760c625057b8ff8ecf1a3d0112f`; CSS: `27c28b2eae453d92852640c52f040eeda70ed93c6e18a4f331e77d86bb89102e`.
- Staging pubblico solo per **account sintetici `@example.test`**. Nessuna credenziale, token Bearer, diario o account personale in GitHub o asset PWA.

## 2. Funzioni frontend e integrazione realmente implementate

Percorso di ingresso `/366/#accesso` montato nella SPA; dal menu PROFILO e DIARIO un collegamento contestuale porta all'area online. Il modulo non altera la pagina originale PERCORSO o i renderer 3D. Registra e autentica via cookie `HttpOnly; Secure; SameSite=Lax`, recupera sessione con `GET /me`, mantiene il token CSRF **solo in memoria** e non persiste bearer/token/password in localStorage. Ogni richiesta privata passa dal proxy same-origin `/366/api/v1/*` esente dalla cache del Service Worker.

La sezione offre 366 tappe lette realmente da `GET /journey`, dettaglio singolo giorno da `GET /journey/days/:day`, registrazione delle evidenze e del segno serale `FATTO`/`NON_FATTO` via `POST /journey/days/:day/evidence`, diario server privato con scrittura e rilettura, Ruota (otto valori 0–10), Maslow (cinque valori 0–10), consenso revocabile Digital Twin e guida deterministica. La sessione termina con `POST /auth/logout` e la rilettura diari dopo login dimostra persistenza. Le note locali preesistenti non vengono automaticamente copiate sul server.

**Fail closed:** quando `media_integrity_status=pending_hash`, l'UI non presenta un player attivo né concede sblocco o XP; non offre un comando positivo di completamento N+1. Il diritto BEWAY366_FULL_ACCESS è visualizzato soltanto se `GET /me` lo conferma; non dipende da colori, redirect, token locale o TAP.

## 3. Prove riproducibili

[GitHub Actions — P1 UI 22/22 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49502023171), [script E2E](../../../scripts/p1-ui-browser-e2e.mjs). Due contesti Chromium distinti, A mobile 390×844, B desktop 1366×768: accesso, registrazione, risposta autorizzativa, 366 tappe e giorno IL MARE, evidence NON_FATTO senza sblocco 002, diario privato A non leggibile da B, Ruota, Maslow, revoca Digital Twin, CSRF, logout/re-login, sessione via cookie e sette SHA-256 originali. 22 PASS, 0 FAIL. Account sintetici creati sono stati eliminati dallo staging D1 a collaudo concluso (0 residui). Report JSON su Actions.

Rimangono i precedenti [backend HTTP 16/16 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49499482047) e [proxy PWA 17/17 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49500203609). Sono test di scope diversi; nessuno certifica da solo gli 81 moduli.

## 4. Blocchi ancora aperti

- 366 media e diritti: hash/pubblication proof mancante, `stream_url:null`, N+1 positivo non collaudato. Backend Gemini v0.9.0 usa `media_progress` dal client se asset dichiarato verificato: Gemini deve implementare prova affidabile lato server prima del rilascio.
- PayPal Subscriptions: verifica ufficiale in sandbox nel codice ma transazione firmata reale non ancora collaudata; nessun live.
- Contratti v1.2.0-draft ancora PROPOSED, baseline approvata operativamente 1.0.0. Il flusso di collaudo non promuove automaticamente la bozza a specifica approvata.
- Area online P1 staging **separata** dalle superfici legacy della PWA: serve l'ulteriore consolidamento nelle schermate principali quando il contratto sarà completo e verificato. Nessuna migrazione automatica di note private locali.
- Backend assessment attualmente verifica range 0–10 ma non ancora tutti i nomi canonici; AI risposta deterministica, non inference con citazioni; quiz, Branco, admin, streaming protetto e portabilità Hostinger richiedono altri moduli e test.
- Prima della produzione: Privacy/consensi reali, account non sintetici, test accessibilità con lettore schermo, QA touch fisico, E2E media/abbonamenti, backup/rollback e release gate espliciti.

## 5. Manutenzione

Questo pilastro conserva il codice front-end e i test in GitHub pubblico, senza segreti o materiali canonici. Ogni modifica richiede aggiornamento checksum, test mobile/desktop e revisione del [corrispondente capitolo utente](../user/P-004-ACCOUNT-DIARIO-STAGING.md). Release in produzione non autorizzata.
