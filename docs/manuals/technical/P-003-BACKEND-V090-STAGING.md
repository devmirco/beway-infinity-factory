# P-003 — API backend multiutente v0.9.0 e proxy PWA staging

**Stato:** VERIFICATO_API_STAGING + VERIFICATO_PROXY_HTTP + VERIFICATO_INTEGRITA_3D. **NON** ancora VERIFICATO_UI_COMPLETA, MEDIA_PUBBLICABILE, N+1, PAYPAL_SANDBOX_SIGNED o release finale.

## Architettura effettivamente collaudata

- Il backend Gemini originale `worker_unified_v0_9_0.ts` è stato acquisito dal [ZIP v0.9.0](https://drive.google.com/file/d/1NaCGzYiudzcWWl08wnWiLz6yHTIq9omc/view) (SHA-256 `e9842df6b20535de0db1653a2f4597c3308447b2b769c14f4bcbc16d8c67b3f3`). Tutti i sette file inclusi hanno superato la verifica SHA-256.
- Il Worker TypeScript è stato convertito in ES2022 senza modifiche alla logica; JS compilato SHA-256 `d675d6cf523e15d4d60e33789b2f7c57159182b2d7544cea2bcfda302b2d6089`.
- Cloudflare staging backend: `beway366-api-staging-v090`, D1 UE `beway366-p1-staging-20261215` (ID `e2194b2a-10f3-4270-b136-8cd1b9538204`), schema originale 001–005 + migrazione 006 SHA-256 `b7e976d463bb796a6040109f4bd49ee840e409fe71e29f99fb95efc3937ebdf9`, 16 tabelle.
- PWA integrativa separata: [beway366-pwa-api-v090-staging](https://beway366-pwa-api-v090-staging.crabbyeco.workers.dev/366/#percorso), 50 blob degli asset identici a quelli della PWA ufficiale, nuovo proxy **same-origin** `/366/api/v1/*` mediante binding Cloudflare `API`.
- Sessione testata su Cookie `HttpOnly; Secure; SameSite=Lax`, protezione `X-CSRF-Token` per write cookie-backed. Il Service Worker PWA esclude le rotte `/api/` dalla cache, in coerenza con la privacy.
- PayPal in modalità **sandbox**, senza sottoscrizioni live attivate. Backend basato sui dati approvati e sui draft identificati come `PROPOSED`, non promossi arbitrariamente.

## Prove reali con URL e scope

- [GitHub Backend E2E 16/16 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49499482047): due account sintetici, isolamento diario, persistenza dopo re-login, autovalutazioni, consenso AI revocabile, pending_hash fail closed, webhook non firmato rifiutato.
- [GitHub PWA/API Proxy 17/17 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49500203609): Cookie HttpOnly, CSRF, Journey 366, sessione via proxy, dati privati dopo re-login, sette asset 3D identici per hash.
- [Factory Cron D1 run #57](https://beway-infinity-factory-oneplay.crabbyeco.workers.dev/): 12/13 PASS; unico BLOCK: media `pending_hash` e sblocco positivo N+1 non testabile.
- Account sintetici usati per queste due suite rimossi dal D1 dopo le prove.

## Blocchi che vietano la promozione a MVP COMPLETA

- La PWA originale non ha ancora il client UI autenticazione/Journey/diario integrato e collaudato con il backend v0.9.0. Il gateway stesso funziona; un'API disponibile non rende automaticamente completa l'interfaccia.
- Gli asset editoriali con `pending_hash` rimangono non riproducibili; lo sblocco positivo 001→002 richiede asset verificati e prova server-side affidabile. Nello stato attuale il backend accetta `media_progress` dal client quando un asset è verificato: va rinforzato contro spoofing.
- Ruota e Maslow nel backend convalidano il range 0–10, non ancora l'insieme preciso delle 8 aree e 5 livelli.
- L'assistente è un fallback deterministico, non un motore AI con citazioni; PayPal firma ufficiale presente nel codice ma non validata con transazioni sandbox firmate.
- Mancano endpoint quiz/Branco/NEURALOG, streaming e portabilità Hostinger collaudata. Gli originali Gemini restano di proprietà Gemini.

**Regola di cambiamento:** qualsiasi modifica di questi pilastri richiede nuovo test HTTP/browser, comparazione SHA e aggiornamento contestuale della guida tecnica e del manuale utente.
