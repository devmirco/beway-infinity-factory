# P-012 — Onboarding BEWAY, guida iniziale a quattro passi

**Owner:** ChatGPT frontend/integration. **Build:** [P6 staging v0.27.0](https://beway366-pwa-p6-v027-staging.crabbyeco.workers.dev/366/#onboarding). **Stato:** VERIFICATO_BROWSER_P6_STAGING, **42/42 Chromium PASS** (28 funzionali + 14 offline/accessibilità), non produzione. Non produzione.

## Architettura e responsabilità

Il file [p6-onboarding.mjs](../../../apps/beway366/staging/p6-onboarding.mjs) costruisce la guida con elementi DOM, senza usare documenti HTML originali o riscrivere il 3D. Le route `#onboarding` e `#inizia` sono ripristinabili; su `#oggi` e `#profilo` compare un collegamento. Il modulo contiene quattro passi: percorso 366, privacy, pratiche, Branco e abbonamento.

La sola API usata è `GET /366/api/v1/me`, same-origin con cookie HttpOnly, Accept JSON, `cache:no-store`, `redirect:error`. `401` è trattato come ospite. Una risposta 200 con ID utente mancante, errore di rete o JSON invalido è etichettata **sessione non verificabile**, mai autenticata. Il risultato non viene scritto in storage; il componente non chiama POST, non registra utenti, non concede diritti o abbonamenti. I passaggi della guida non sono un protocollo di consenso privacy, un checkout o l'onboarding amministrativo completo.

## Sicurezza, media e accessibilità

Testo di guida statico, collegamenti a route realmente presenti, nessuna preferenza inviata al server. Navigazione tramite pulsanti di 44px o più, progressbar `aria-valuenow` 1–4, `role=status` per l'esito sessione, focus visibile, layout smartphone e riduzione delle animazioni. La navigazione per hash non cambia lo stato Journey, XP, media o 366 giorni. Gli asset 3D sono byte-identici.

**Prima prova realmente eseguita:** [GitHub Actions P6 run 49539227230](https://github.com/devmirco/beway-infinity-factory/actions/runs/49539227230) — browser funzionale 28/28 PASS; offline 13/14 con errore del test di navigazione solo hash. Corretto il test per un vero reload offline; la [suite finale 49540182838](https://github.com/devmirco/beway-infinity-factory/actions/runs/49540182838) è **42/42 PASS**, inclusi sette SHA del 3D immutati. La patch offline del Service Worker è documentata nel pilastro P-014.

## Test e accettazione

[Browser P6, 42/42 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49540182838): accesso ospite reale, quattro passi, regressione link, invalid response fail-closed, branch con utente simulato e *esplicitamente dichiarato fixture*, desktop/mobile, zero storage personale. Test autenticato basato su fixture **non** significa che il flusso di registrazione e consenso backend sia verificato.

## Limiti e blocchi

La registrazione/recupero password in produzione, la scelta delle preferenze server, la privacy DSAR e i piani PayPal sandbox richiedono lavori Gemini successivi. La guida non sostituisce termini, policy, account e billing finali. Per la release definitiva servono utenti reali autorizzati, test su dispositivi fisici e manuale finale basato su schermate collaudate.
