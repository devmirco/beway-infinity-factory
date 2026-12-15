# P-010 — Branco e preparazione volontaria: capitolo tecnico vivo

**Stato:** VERIFICATO_BROWSER_P5_STAGING: **32/32 test PASS** nella suite [P5 Academy/Branco](https://github.com/devmirco/beway-infinity-factory/actions/runs/49528524318). Ambiente: [P5 Branco](https://beway366-pwa-p5-v026-staging.crabbyeco.workers.dev/366/#branco). Owner: ChatGPT frontend; Gemini backend community.

## Implementazione e trattamento dei dati
Il modulo [p5-branco.mjs](../../../apps/beway366/staging/p5-branco.mjs) crea uno spazio di bozza privata sulla route `#branco`: selezione del modo di partecipare (ascoltare, parlare, compagnia), testo massimo 600 caratteri, contatore accessibile, cancellazione e copia esplicita negli appunti. La bozza resta solo in memoria della pagina, sparisce navigando fuori dalla sezione, non viene inviata al server né registrata in localStorage. Nessuna pubblicazione automatica dal Diario.

La pubblicazione è disabilitata. Non vengono creati falsi post, messaggi, iscritti, chat, incontri o moderatori. Nessuna richiesta HTTP di community viene simulata. I principi di ascolto, rispetto, consenso e riservatezza non equivalgono a un sistema di moderazione attivo.

## Test ed evidenze
[Suite Chromium P5 Academy/Branco](https://github.com/devmirco/beway-infinity-factory/actions/runs/49528524318): presenza campi e scelte, contatore 600, clipboard solo dopo clic, reset, navigazione senza persistenza, nessuna richiesta POST Community, contrasto/focus mobile e nessun dato tra utenti. **Risultato:** 32/32 PASS per il perimetro descritto. La bozza resta solo in memoria, non c'è alcun servizio di pubblicazione verificato. Due identità sintetiche rimosse da D1 staging al termine del collaudo.

## Limiti
Il backend Gemini v0.9.0 non include endpoint Community verificati: mancano account/cerchi, moderazione, segnalazioni, consensi, ruoli e privacy per la pubblicazione. Prima di attivare i comandi è obbligatorio collaudare isolamento A/B, audit, abuso e revoche. Nessun contenuto personale reale va utilizzato durante il collaudo.
