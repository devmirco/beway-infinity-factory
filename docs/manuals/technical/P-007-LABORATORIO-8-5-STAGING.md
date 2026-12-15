# P-007 — Laboratorio online, Ruota 8 e Maslow 5

**Stato:** VERIFICATO_BROWSER_P4_STAGING (prima suite [35/35 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49525288872)). Non produzione. **Owner:** ChatGPT frontend/integration; Gemini mantiene la validazione backend.

## Implementazione e fonti

Build [BEWAY P4 v0.25.0](https://beway366-pwa-p4-v025-staging.crabbyeco.workers.dev/366/#laboratorio). Nuovo asset [p4-laboratory.mjs](../../../apps/beway366/staging/p4-laboratory.mjs), foglio [p4-panels.css](../../../apps/beway366/staging/p4-panels.css) e [manifest](../../../apps/beway366/staging/INTEGRATION_V025_MANIFEST.md), tutti SHA-256 nel lock di build. Il Worker usa il servizio Gemini v0.9.0 esistente, senza migrazioni e senza toccare la produzione.

Il modulo legge `GET /366/api/v1/me`, `GET /life-wheel` e `GET /maslow` con cookie HttpOnly, Accept JSON, `cache:no-store`. Le scritture avvengono tramite `POST /life-wheel` e `POST /maslow` con X-CSRF-Token in memoria (letto da `/me`). Il client rifiuta input fuori 0–10, impone le chiavi canoniche e dopo la risposta POST rilegge l'API GET per confermare i valori.

**Ruota 8 chiavi canoniche:** `salute`, `relazioni`, `lavoro`, `denaro`, `crescita`, `ambiente`, `svago`, `senso`. Grafico radar SVG da valori soggettivi; nessuna assegnazione XP o giudizio clinico.

**Maslow 5 livelli canonici:** `fisiologici`, `sicurezza`, `appartenenza`, `stima`, `autorealizzazione`. Piramide a barre con valori salvati distintamente. Entrambi disponibili sulla route `#laboratorio`, singolarmente via `#ruota` e `#maslow`. Su `#profilo` è presente collegamento esplicito agli strumenti.

## Verifiche e prove

[Chromium P4 35/35 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49525288872): due account fittizi su mobile/desktop, cookie HttpOnly, 8/5 controlli, radar aggiornato, POST+GET persistenti, ricaricamento, A/B isolamento, rifiuto CSRF senza header, rifiuto 11/10, payload GET maslow con chiave extra rifiutato dal client, 7 SHA-256 del 3D immutati. I test usano soltanto D1 staging; account sintetici eliminabili dopo la suite.

## Limiti e blocchi di sicurezza

**P0 backend Gemini aperto:** il codice server v0.9.0 verifica gli intervalli numerici ma **non** una whitelist esatta delle chiavi né la completezza dello schema 8/5; la validazione UI non sostituisce la protezione lato API. Necessari test negativi backend e versione approvata dello schema. Il salvataggio `POST` usa un record per utente, non una serie storica/versionata. Export completo/privacy DSAR e consenso restano limitati. Nessuna modifica dell'albero, nessun progresso guadagnato, nessun uso clinico, nessuna promozione live.
