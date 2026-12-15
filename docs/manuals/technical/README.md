# BEWAY 366 — Guida tecnica incrementale

Questa è la sorgente pubblicabile della futura guida tecnica completa. Tutti i capitoli nuovi richiedono prova riproducibile, versione, stato, limiti e corrispondente capitolo utente.

## Capitoli stabilizzati
- [P-001: Percorso 366 e asset 3D](P-001-PERCORSO-366.md)
- [P-003: API multiutente v0.9.0 e proxy PWA staging](P-003-BACKEND-V090-STAGING.md) — verificato HTTP, UI non ancora integrata

- [P-004: Area personale staging v0.22.0](P-004-P1-UI-STAGING.md) — **22/22 PASS** browser mobile + desktop, senza promozione in produzione

- [P-005: OGGI, PERCORSO, GIORNO e DIARIO online in staging v0.23.0](P-005-P2-NATIVE-STAGING.md) — **25/25 PASS** Chromium staging; non promuovere a produzione

- [P-006: Catalogo 70 volumi e Calendario 366](P-006-CATALOG-CALENDAR-STAGING.md) — **31/31 PASS** Chromium staging; non catalogo media pubblicabile

- [P-007: Laboratorio personale Ruota 8 e Maslow 5](P-007-LABORATORIO-8-5-STAGING.md) — **35/35 PASS** Chromium P4, whitelist 8/5 lato backend non ancora applicata

- [P-008: Profilo, catalogo commerciale e export parziale](P-008-PROFILO-BILLING-STAGING.md) — **35/35 PASS** Chromium P4, checkout e DSAR integrale ancora bloccati

- [P-009: Academy 7 rami e quiz 75% disabilitato](P-009-ACADEMY-STAGING.md) — **32/32 PASS** Chromium P5, verifica finale ancora priva di endpoint e banca domande

- [P-010: Branco bozza privata volontaria](P-010-BRANCO-PRIVATE-STAGING.md) — **32/32 PASS** Chromium P5, nessuna community server attiva

- [P-011: privacy PWA, offline e accessibilità](P-011-PWA-A11Y-STAGING.md) — **13/13 PASS** Chromium P5, test dispositivi fisici da completare

- [P-012: onboarding e controllo read-only della sessione](P-012-ONBOARDING-STAGING.md) — **42/42 PASS** Chromium P6, senza registrazione o consenso fittizio

- [P-013: Pratiche 1%, riuso dei sei strumenti esistenti](P-013-PRATICHE-1PERCENTO-STAGING.md) — **42/42 PASS** Chromium P6, con dati locali e server separati

- [P-014: PWA offline, query di versione e cache pubblica verificata](P-014-PWA-OFFLINE-QUERYFIX-STAGING.md) — **14/14 PASS** offline/accessibilità Chromium, dispositivi reali ancora da verificare

- [P-015: Sentiero personale 366 tappe, stato server e controlli negativi](P-015-SENTIERO-366-STAGING.md) — **P7 staging 63/63 PASS** (47 browser + 16 reali A/B), mappatura 15 scarti da riconciliare

- [P-016: navigazione rapida Ctrl/⌘ K](P-016-NAVIGAZIONE-RAPIDA-STAGING.md) — **P7 staging 47/47 PASS**, Escape corretto, dispositivi reali ancora da collaudare

## Capitoli futuri subordinati ai test
- Autenticazione, sessioni e isolamento utenti: **VERIFICATO_API_STAGING**, **UI NON VERIFICATA**
- Journey, evidenze, FATTO/NON_FATTO, N+1, persistenza: **BLOCCATO**
- Ruota e Maslow P4: **VERIFICATO_BROWSER_STAGING**, **whitelist 8/5 backend BLOCCATA**
- PayPal Subscriptions e consenso AI: **BLOCCATO**
- Catalogo media pubblicabile, admin e backend Community/Branco: da verificare

Materiali privati e segreti rimangono fuori dal repository pubblico. Il backend è proprietà Gemini, che ne consegna contratti e test mediante handoff.
