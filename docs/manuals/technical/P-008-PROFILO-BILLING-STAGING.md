# P-008 — Profilo, piano unico BEWAY e export di prova

**Stato:** VERIFICATO_BROWSER_P4_STAGING ([35/35 Chromium PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49525288872)). Pagamenti non attivi. Non produzione.

## Sorgenti e responsabilita

Frontend ChatGPT [p4-commercial.mjs](../../../apps/beway366/staging/p4-commercial.mjs) e CSS [p4-panels.css](../../../apps/beway366/staging/p4-panels.css), build Cloudflare `beway366-pwa-p4-v025-staging`, service binding Gemini backend v0.9.0. Nessuna migrazione D1, nessun PayPal live o mock entitlement.

Il client legge `GET /366/api/v1/catalog` quale **unica fonte prezzi**, senza fallback hardcoded se i dati sono inconsistenti. Controlla `product_id=BEWAY366_INFINITY`, `entitlement=BEWAY366_FULL_ACCESS`, `currency=EUR`, esattamente due `billing_options`:
- MONTHLY, 3600 minor units, MONTH/1, recurring.
- YEARLY, 36600 minor units, YEAR/1, recurring.

Visualizza 36,00 €/mese e 366,00 €/anno, rinnovo automatico fino a disdetta e stesso diritto; differenza 432−366=66 €/anno pari al 15,28% calcolato dai valori validati. Una risposta alterata o una terza tariffa produce **errore fail-closed**, senza prezzo alternativo.

`GET /me` via cookie HttpOnly fornisce `user` e `entitlement`; accesso completo è presentato **solo** se `server_verified=true`, `has_full_access=true`, prodotto e diritto coerenti e `status=active`. Una visita alla pagina o un redirect non concede accesso.

L'esportazione è richiesta esplicitamente tramite il pulsante in `#profilo`. `GET /account/export` deve restituire `account_scope===user.id` e `data.profile.id===user.id`; in caso contrario il client rifiuta. Il download JSON viene generato con Blob in memoria, non in localStorage. La funzione è **parziale**: il backend corrente esporta profilo, journey e diario, non tutte le categorie personali previste per DSAR.

## Collaudo

[Suite browser P4 35/35 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49525288872): ospite vede due prezzi pubblici e login, nessun checkout attivo; A autenticato visualizza stato server, esporta dati coerenti; B non legge A; rifiuto del catalogo alterato e recupero dopo retry, importi e periodicità esatti, pulsanti pagamenti disabilitati, nessun segreto client.

## Limiti e dipendenze

Nessuna sottoscrizione PayPal è stata creata o incassata. Checkout, firma webhook ufficiale sandbox, rinnovi, disdetta, riconciliazione, reversibilità e adapter Hostinger sono di proprietà Gemini e restano **BLOCCATI**. Anche cancellazione completa, privacy approvata e recupero password non sono simulati. I dati sono di prova, l'app live è invariata. Il manuale completo definitivo sarà consolidato dopo i gate di rilascio.
