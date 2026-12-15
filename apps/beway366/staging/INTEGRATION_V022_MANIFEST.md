# BEWAY 366 — P1 frontend staging v0.22.0

Data: 15/12/2026, Europe/Rome. Proprietario: ChatGPT frontend/integration. Stato: **STAGING, non produzione**.

Worker Cloudflare: `beway366-pwa-p1-v022-staging`. Endpoint [account](https://beway366-pwa-p1-v022-staging.crabbyeco.workers.dev/366/#accesso). Da `beway366-pwa-api-v090-staging` copiati i 50 payload originali byte-identici. Modificati solo `index.html` e `sw.js` nello staging, inseriti due nuovi file P1. Layout e sette asset 3D ufficiali immutati.

| File | SHA-256 originale |
|---|---|
| `apps/beway366/staging/p1-ui.mjs` | `b6e2761976f6f4616143b7d0de450427da899760c625057b8ff8ecf1a3d0112f` |
| `apps/beway366/staging/p1-ui.css` | `27c28b2eae453d92852640c52f040eeda70ed93c6e18a4f331e77d86bb89102e` |
| `scripts/p1-ui-browser-e2e.mjs` | `34dc77ca8deb1bccabdced57cc2b799f3dec20e2f3dac8c151e14f1de6afee46` |

QA: [GitHub Actions P1 UI 22/22 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49502023171). Fixture A e B usate in due contesti Chromium e rimosse dal D1 dopo la prova.

Gate bloccati: N+1 positivo con media originale verificato e prova fruizione sul server; contratto GEMINI PROPOSED; privacy/consensi reali; pagamenti sandbox firmati; integrazione completa UI legacy; contenuti/media e diritti; moduli mancanti. Nessuna modifica alla PWA originale, modello GLB, video, audio o sito beway.life/366.
