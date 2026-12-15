# Protocollo PILASTRI — DOCUMENTAZIONE VIVA

## 1. Regola di ingresso

Un fix/modulo diventa un **PILASTRO** solo quando è realmente testato sulla build specifica. Non basta aver scritto codice, ottenuto un HTTP 200 generico, letto un test dichiarato o visto un mockup.

Per ogni pilastro servono: `ID` stabile; descrizione funzionale; versione esatta; componente/route; ambiente; run test e criteri PASS; hash o commit; limitazioni; stato; e doppia scheda (utente + tecnica).

Stati: `DA_FARE`, `IN_CORSO`, `IMPLEMENTATO_NON_VERIFICATO`, `VERIFICATO`, `BLOCCATO`. I sottosistemi possono essere verificati separatamente, per esempio `VERIFICATO_BROWSER_UI` oppure `VERIFICATO_INTEGRITA_ASSET`; questi non significano `VERIFICATO_BACKEND_E2E`.

## 2. Sequenza nel medesimo incremento

1. **Build/patch:** stabilire cosa è stato implementato, dove e con quale revisione.
2. **Prova:** eseguire il test pertinente sulla versione realmente distribuita. Registrare run, esito e limiti.
3. **Freeze:** bloccare gli artefatti approvati con SHA/commit, mantenendo backup e rollback. Un pilastro non è immutabile davanti a bug di sicurezza: qualsiasi cambiamento richiede change control.
4. **Scrittura contestuale:** aggiornare `technical/` (architettura, dipendenze, API, test, rollback) e `user/` (scopo, istruzioni effettive, errori, accessibilità, privacy), con prova e stesso ID.
5. **Verifica documentale:** riprodurre le istruzioni utente su un dispositivo/test browser pertinente, controllare che le affermazioni tecniche coincidano con il codice e confermare la compatibilità con gli altri pilastri.
6. **Registro:** aggiornare `INDEX.md` e matrice moduli. Nuovi regressioni riaprono il pilastro e impongono revisione di entrambe le schede.

## 3. Ownership e fonti

ChatGPT: documentazione tecnica integrata, esperienza utente, test e impaginazione finale. Gemini: prove e specifiche di schema/API/billing/migrazioni mediante handoff immutabile; ChatGPT le integra senza alterare gli originali backend. Contratto API v1.0.0 baseline; le bozze non equivalgono a operazioni implementate.

## 4. Consegna finale

Non aspettare la fine per iniziare i manuali. Al gate MVP completo, assemblare e revisionare le pagine stabili in **GUIDA TECNICA COMPLETA** e **MANUALE UTENTE COMPLETO**, con PDF e sorgenti editabili, screenshot verificati, versioni e link, ed eventuale guida in-app. Il ticket #4 si chiude soltanto dopo QA e inclusione nella release.
