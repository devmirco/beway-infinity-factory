# BEWAY 366 — Guida tecnica incrementale

Questa è la sorgente pubblicabile della futura guida tecnica completa. Tutti i capitoli nuovi richiedono prova riproducibile, versione, stato, limiti e corrispondente capitolo utente.

## Capitoli stabilizzati
- [P-001: Percorso 366 e asset 3D](P-001-PERCORSO-366.md)
- [P-003: API multiutente v0.9.0 e proxy PWA staging](P-003-BACKEND-V090-STAGING.md) — verificato HTTP, UI non ancora integrata

- [P-004: Area personale staging v0.22.0](P-004-P1-UI-STAGING.md) — **22/22 PASS** browser mobile + desktop, senza promozione in produzione

- [P-005: OGGI, PERCORSO, GIORNO e DIARIO online in staging v0.23.0](P-005-P2-NATIVE-STAGING.md) — **25/25 PASS** Chromium staging; non promuovere a produzione

- [P-006: Catalogo 70 volumi e Calendario 366](P-006-CATALOG-CALENDAR-STAGING.md) — **31/31 PASS** Chromium staging; non catalogo media pubblicabile

## Capitoli futuri subordinati ai test
- Autenticazione, sessioni e isolamento utenti: **VERIFICATO_API_STAGING**, **UI NON VERIFICATA**
- Journey, evidenze, FATTO/NON_FATTO, N+1, persistenza: **BLOCCATO**
- Diario, Ruota della Vita, Maslow: **BLOCCATO**
- PayPal Subscriptions e consenso AI: **BLOCCATO**
- Catalogo media pubblicabile, admin e Branco: da verificare

Materiali privati e segreti rimangono fuori dal repository pubblico. Il backend è proprietà Gemini, che ne consegna contratti e test mediante handoff.
