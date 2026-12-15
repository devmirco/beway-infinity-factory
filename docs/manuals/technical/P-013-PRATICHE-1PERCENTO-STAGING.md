# P-013 — Hub Pratiche 1%: riuso degli strumenti esistenti

**Owner:** ChatGPT frontend/integration. **Build:** [Pratiche P6 staging](https://beway366-pwa-p6-v027-staging.crabbyeco.workers.dev/366/#pratiche). **Stato:** VERIFICATO_BROWSER_P6_STAGING, **42/42 Chromium PASS** (28 funzionali + 14 offline/accessibilità), non produzione. Non produzione.

## Architettura e origine delle funzioni

Il file [p6-practices.mjs](../../../apps/beway366/staging/p6-practices.mjs) è uno strato di navigazione, NON un secondo archivio per dati personali. Le route `#pratiche`, `#passo`, `#microazioni` espongono sei strumenti reali già presenti nel frontend P1–P5:
- `#obiettivi`, `#abitudini`, `#relazioni`: pagine locali esistenti; dati salvati dal vecchio repository sul dispositivo.
- `#respiro`: respiro guidato originale, ciclo 4/6 per 60 secondi, interrompibile, senza registrazioni o XP.
- `#ruota`, `#maslow`: grafici 8/5 con moduli online distinti P4; occorre sessione backend per conferma del POST/GET.

I pulsanti filtrano `Tutti`, `Agire`, `Ascoltare`, `Osservare` in memoria DOM; non si salvano né vengono trasferite preferenze. La pagina non acquisisce credenziali, non chiama API, non trasferisce note dal Diario e non attribuisce alcun completamento. Le route `#oggi` e `#laboratorio` espongono solo un collegamento di avvio.

**Prima prova realmente eseguita:** [GitHub Actions P6 run 49539227230](https://github.com/devmirco/beway-infinity-factory/actions/runs/49539227230) — browser funzionale 28/28 PASS; offline 13/14 con errore del test di navigazione solo hash. Corretto il test per un vero reload offline; la [suite finale 49540182838](https://github.com/devmirco/beway-infinity-factory/actions/runs/49540182838) è **42/42 PASS**, inclusi filtri Pratiche e sette SHA del 3D. Patch offline descritta in P-014.

## Test e sicurezza

[Suite P6 real Chromium 42/42 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49540182838): sei route esistenti, filtri 2/2/2, zero API POST, respiro originale, nessuna memorizzazione preferenze, tastiera e schermo 375–390px, CSS focus e `prefers-reduced-motion`; suite separata per Service Worker privacy/offline. Nessun content marketing può essere interpretato come certificazione terapeutica.

## Limiti e blocchi

Il completamento delle funzionalità locali non equivale a persistenza server multiutente o cross-device. Gemini deve ancora applicare whitelist rigorosa 8/5 alla Ruota/Maslow, fornire privacy DSAR e risolvere i gate media/PayPal. Il modulo Pratiche è solo un hub verificabile, non una raccolta di nuovi backend tools. Sono richiesti test su dispositivi reali prima del rilascio definitivo.
