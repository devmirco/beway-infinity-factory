# P-005 — OGGI, GIORNO, PERCORSO e DIARIO nativi su API v0.9.0

**Stato:** VERIFICATO_BROWSER_P2_STAGING (25/25 PASS), non produzione. **Ambiente:** Cloudflare staging v0.23.0, non produzione.

## Architettura e responsabilita

La nuova PWA [v0.23.0](https://beway366-pwa-p2-v023-staging.crabbyeco.workers.dev/366/#oggi) copia la versione stabile P1 v0.22.0 come base. I 52 payload precedenti, tra cui tutti gli asset Three.js, Bifrost, albero e librerie editoriali, vengono preservati; solo `index.html` e `sw.js` vengono cambiati per registrare i due nuovi asset originali ChatGPT:

- [p2-native.mjs](../../../apps/beway366/staging/p2-native.mjs) SHA-256 `f5165ff82e1054802aa6463136d21f26d6aa02b784e1b5bde27f63e0fc5f8a61`.
- [p2-native.css](../../../apps/beway366/staging/p2-native.css) SHA-256 `0f344141686374ac84651df0bacf7781bb843974b6015beb538db916cd4ddad9`.

Il modulo aggiunge un host isolato dentro `#app` nelle rotte `#oggi`, `#percorso`, `#giorno/{n}`, `#diario/{n}`, `#dashboard`, `#progressi`. Il componente Bifrost non viene riprogrammato: il nuovo blocco `PERCORSO` e una striscia compatta separata.

**API same-origin:** `GET /366/api/v1/me`, `GET /journey`, `GET /journey/days/{n}`, `GET|POST /journal`, `POST /journey/days/{n}/evidence`. Tutti i metodi scriventi sono autorizzati con Cookie HttpOnly + token CSRF in memoria, non in localStorage. Il Service Worker non salva risposte private delle API. Le richieste sono `no-store`, con timeout e messaggi visibili.

**Regole di accesso:** visitatore anonimo vede solo collegamento all'accesso; dopo login la barra del progresso mostra esclusivamente conteggi confermati dal server. GIORNO permette sfida/azione/FATTO-NON_FATTO, ma non accredita XP o completo N+1; i media `pending_hash` non ottengono un player. Il diario locale della PWA resta distinta dalle pagine online: nessuna migrazione automatica.

## Evidenze e test

- [GitHub Actions P2 browser E2E 25/25 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49520566452): Chromium mobile e desktop, due account sintetici A/B, isolamento diario, logout, sessione, CSRF, sette SHA-256 3D, dati server e stato 001/002. Un primo test di hash navigation del runner era errato e ha fallito; correggendo il test senza alterare la PWA, la suite completa ha superato 25/25 verifiche. Tre account fixture dei due tentativi sono stati rimossi dal D1 staging (residui 0).
- Preflight browser-rendering Cloudflare della rotta `#oggi` guest: HTTP 200, modulo P2 montato e richiesta login visualizzata.
- Le impronte dei sorgenti sono state ricalcolate dopo il trasferimento GitHub e confrontate coi byte locali. [Manifest v0.23.0](../../../apps/beway366/staging/INTEGRATION_V023_MANIFEST.md).

## Limiti e gate mancanti

Non certifica il completamento 001→002 positivo, media originali con diritti, billing PayPal sandbox firmato, privacy di produzione, WebGL su smartphone fisico o i rimanenti 81 moduli. Il backend Gemini v0.9.0 deve essere ancora rinforzato con ricevute di fruizione non falsificabili. La presente guida descrive solo lo staging, non autorizza il passaggio a beway.life/366.
