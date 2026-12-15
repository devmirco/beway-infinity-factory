# P-006 — Biblioteca dei 70 volumi e Calendario 366 (P3)

**Stato:** VERIFICATO_BROWSER_P3_STAGING — 31/31 controlli Chromium PASS su due utenti sintetici; non produzione. **Build:** [PWA v0.24.0 staging](https://beway366-pwa-p3-v024-staging.crabbyeco.workers.dev/366/#biblioteca).

## Implementazione reale e perimetro

ChatGPT ha creato due nuovi asset originali:
- `apps/beway366/staging/p3-catalog.mjs`, SHA-256 `db614512b4fe945427b3a19062b465d2e560329650a449ae23337e213877a844`.
- `apps/beway366/staging/p3-catalog.css`, SHA-256 `2a96839920248493c6e9df1fb7f7dc529f045b354db7b4700b9ba84878f332ed`.

I 54 payload già distribuiti nella PWA P2 sono stati copiati su un nuovo Worker Cloudflare `beway366-pwa-p3-v024-staging`. Soltanto `index.html` e `sw.js` sono stati aggiornati per importare i due nuovi asset (payload a54 e a55). Backend Gemini v0.9.0, Cloudflare D1 EU, sito live e tutti i 7 asset 3D con SHA protetti sono rimasti intatti.

## Flusso di dati e sicurezza

L'area P3 usa esclusivamente `GET /366/api/v1/me` e `GET /366/api/v1/journey` tramite proxy API same-origin e cookie HttpOnly. Nessun token, credenziale, HTML editoriale o stato di sblocco viene salvato in localStorage. Gli ospiti ricevono la richiesta di login, mentre le risposte malformate falliscono in modalità bloccata.

Il modulo verifica 366 numeri distinti 001–366, 70 identificativi distinti di volume, 7 rami e titolo del giorno 366 **IL MARE**, prima di mostrare contenuti. Escapa ogni campo testo proveniente dal server. Ricompone il catalogo 70 da `volume_id` e `volume_title` associati ai giorni; consente ricerca testuale, filtro ramo e visualizzazione progressiva 14 per volta. In `#calendario` calcola date UTC su calendario dal **1 gennaio 2027 al 1 gennaio 2028 inclusi** (13 opzioni mensili) con giorni cliccabili accessibili. Rami cromatici secondo palette ufficiale: 001 SENTI rosso, 152 VEDI verde.

**Nessun file media viene simulato.** I 560 slot (70 volumi per 4 infografiche, un audio, un video, una slide e una mindmap) sono attesi dalla specifica, NON dichiarati trovati/verificati/pubblicabili. La UI conta solo giorni con `media_integrity_status=verified` e `stream_url` presenti nella risposta, senza avviare un player, scaricare file, né concedere accesso dal client. Il catalogo è un indice di metadati da verificare contro le fonti originali: **15 disallineamenti giorno-volume** rimangono in riconciliazione Gemini.

## Test e dipendenze

- [GitHub Actions P3 Chromium 31/31 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49522434443), script `scripts/p3-catalog-browser-e2e.mjs`: 366 giorni, 70 volumi, 7 rami, 13 mesi, extra giorno 366, calendario colori, filtri, guest/auth, risposta malformata e 7 hash 3D.
- [Manifest e checksum P3](../../../apps/beway366/staging/INTEGRATION_V024_MANIFEST.md).
- [P5 sessione e diario online](P-005-P2-NATIVE-STAGING.md) e [indice manuali](../INDEX.md).

## Limiti e blocchi della release

**Blocco per la release:** riconciliazione dei 15 scarti, acquisizione reale di originali e verifiche hash/diritti, API catalogo media, Range 206, prova server di fruizione e N+1, 81 moduli e checkout PayPal sandbox firmato. Queste funzionalità non risultano completate per il solo fatto che l'indice sia navigabile.
