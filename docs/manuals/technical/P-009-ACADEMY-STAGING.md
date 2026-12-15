# P-009 — Academy e quiz di ramo: capitolo tecnico vivo

**Stato:** VERIFICATO_BROWSER_P5_STAGING: **32/32 test PASS** nella suite [P5 Academy/Branco](https://github.com/devmirco/beway-infinity-factory/actions/runs/49528524318). Ambiente: [P5 v0.26.0 staging](https://beway366-pwa-p5-v026-staging.crabbyeco.workers.dev/366/#academy). Owner: ChatGPT frontend; Gemini backend Academy/quiz.

## Architettura reale
Il modulo [p5-academy.mjs](../../../apps/beway366/staging/p5-academy.mjs) è installato nelle route ripristinabili `#academy`, `#quiz` e `#ripasso`. Interroga esclusivamente `GET /366/api/v1/me` e `GET /366/api/v1/journey` tramite cookie HttpOnly e no-store; nessun punteggio o contenuto sensibile viene scritto in localStorage. Richiede sessione; un visitatore anonimo vede solo il collegamento al collaudo.

La validazione client richiede 366 giorni distinti 001–366, 70 volumi diversi, sette rami con dieci volumi per ramo e titolo "IL MARE" al giorno 366. Il contenuto include schede da `volume_title` e giorno primo/ultimo, rami con colori ufficiali e collegamenti alle tappe, senza alterare la geometria dei sette asset Bifröst/Tree protetti.

La soglia quiz prevista è **75%**, ma **i quiz restano disabilitati** finché Gemini non consegna un contratto di domande e risposte verificato, scoring server, idempotenza, autorizzazioni e prerequisiti. L'Academy **non** inventa esercizi, certificati o XP.

## Test ed evidenze
[Suite Chromium P5 Academy/Branco](https://github.com/devmirco/beway-infinity-factory/actions/runs/49528524318): ospite, autenticazione, 70 volumi/366 giorni/sette rami, filtri, XSS metadata, schema alterato fail-closed, 3D SHA, sessioni separate. **Risultato:** 32/32 PASS. Gli account sintetici A/B del collaudo sono stati rimossi dal database staging, zero residui. La copertura riguarda l'indice Academy, non la valutazione di veri quiz.

## Limiti
I 15 disallineamenti giorno-volume non sono ancora riconciliati con gli originali. I testi di studio, i media e le domande originali devono essere acquisiti e approvati con SHA e diritti. Non esiste un endpoint Quiz/Academy lato Gemini v0.9.0. Questo capitolo descrive solo un indice navigabile di staging; non certifica lezioni o quiz funzionanti.
