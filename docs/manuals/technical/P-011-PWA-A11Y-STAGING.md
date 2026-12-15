# P-011 — PWA, offline, accessibilità e controlli Red Team

**Stato:** VERIFICATO_BROWSER_P5_STAGING: **13/13 test PASS** nella suite [P5 PWA/A11y](https://github.com/devmirco/beway-infinity-factory/actions/runs/49528529735). [P5 staging](https://beway366-pwa-p5-v026-staging.crabbyeco.workers.dev/366/#branco). Owner: ChatGPT frontend/integration/test.

## Politica cache e sicurezza
Il Service Worker `/366/sw.js` utilizza un allowlist di file pubblici e la cache versione `beway366-mobile-v0260-p5-20261215`. Blocca l'intercettazione di richieste con header `authorization`, `range`, rotte con `/api/`, `/media/` e metodi diversi da GET. Offline serve solo la shell HTML, i file statici pubblici e componenti senza dati privati.

I componenti P5 non persistono segreti, testi del Branco o dati delle API in localStorage. L'accesso server usa Cookie HttpOnly su una sessione online; senza rete non viene simulato progresso, community o completamento quiz.

L'interfaccia P5 include `prefers-reduced-motion`, target touch con altezza di almeno 44 px, focus `:focus-visible`, etichette textarea e radiogroup, campo status `aria-live`, layout responsive da 360/375/390 px. I sette asset 3D restano byte-identici.

## Test ed evidenze
[Chromium P5 PWA/A11y](https://github.com/devmirco/beway-infinity-factory/actions/runs/49528529735) verifica manifest installabilità, regole di cache per privacy, assenza API/media nella CacheStorage, guest 401, 375 px senza overflow, focus, reduced-motion, registrazione service-worker, navigazione offline, nessuna perdita di errori JS. Non sostituisce test manuale su device fisico e WCAG 2.2 completo.

## Limiti
Sicurezza di produzione, test screen reader reale, mobile Safari/iOS, batteria e memoria WebGL, ristoro dati in caso di aggiornamento SW, backup/rollback Hostinger e accessibilità end-to-end degli 81 moduli devono ancora essere collaudati. **Risultato:** 13/13 PASS in Chromium a 375 px, mobile e preferenza movimento ridotto. La prova non include certificazione WCAG completa né veri dispositivi iOS/Android fisici.
