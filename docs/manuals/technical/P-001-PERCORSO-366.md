# P-001 — Percorso 366, fallback e protezione degli asset 3D

**Stato:** VERIFICATO_BROWSER_UI + VERIFICATO_INTEGRITA_ASSET (sottosistemi distinti). **NON** ancora VERIFICATO_BACKEND_E2E o WebGL su dispositivo fisico.

**Riferimento pubblico esaminato:** https://beway366-pwa-mobius200.crabbyeco.workers.dev/366/#percorso

## Funzionalità documentata
Nella PWA approvata la navigazione pubblica del percorso offre 366 controlli accessibili, la scena con elemento canvas e la presentazione BEWAY366 con palette rainbow. L'intestazione compatta espone “IL PERCORSO IMMERSIVO COMPLETO”; il fallback consente di esplorare le tappe senza interazione 3D. La mappa visiva non attribuisce entitlement, XP o completamenti.

## Evidenze realmente eseguite
- GitHub Actions Chromium mobile (390 × 844) e desktop (1366 × 768): **22/22 PASS**, run [49494761850](https://github.com/devmirco/beway-infinity-factory/actions/runs/49494761850). Controllati titolo, gradiente, testi, 366 pulsanti, canvas, navigazione e assenza di errori pagina.
- Cloudflare Factory D1, run **54** del 15/12/2026: 11/12 PASS con sette impronte SHA-256 corrispondenti. Backend Journey resta BLOCKED.
- Riferimenti byte pubblicati: [PROTECTED_LIVE_3D.json](../../../protection/PROTECTED_LIVE_3D.json) (sette asset con hash). Nessuna rigenerazione dei modelli approvata.

## Limiti e gate successivi
Il Chromium QA non prova la rendering pipeline WebGL reale su hardware fisico, FPS, zoom/pinch oppure la selezione con lettore di schermo. Il canvas presente non garantisce che l'utente abbia visualizzato la scena 3D. Occorrono collaudo touch/keyboard/gestures/reduced-motion e server-backed Journey. L'associazione giorno-volume mostra quindici incongruenze tra baseline e bozza; Gemini deve riconciliare prima di attestare la correttezza editoriale. Nessun diritto di accesso può derivare da colore o numero della tappa.

## Change control
Se modifiche future toccano l'UI pubblica, rieseguire E2E, aggiornare i due capitoli e registrare test e versione; modifiche ai sette hash 3D protetti devono fallire il gate salvo autorizzazione esplicita e nuova approvazione.
