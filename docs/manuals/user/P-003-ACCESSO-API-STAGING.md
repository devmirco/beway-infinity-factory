# P-003 — Il tuo accesso personale e la protezione dei dati (in collaudo)

**Stato:** funzione verificata tramite API e test, **non ancora certificata nell'interfaccia utente della PWA**. Questa pagina registra ciò che è stato verificato e ciò che sarà illustrato appena l'UI definitiva sarà pronta.

## Cosa è stato verificato

- Ogni utente di test possiede un proprio account e una sessione personale.
- Il diario privato di un account non viene restituito a un secondo account.
- Una pagina del diario salvata viene recuperata dopo logout e nuovo accesso.
- Il servizio rifiuta modifiche con cookie di sessione se manca il token di protezione CSRF.
- L'accesso a giorni non sbloccati non viene concesso; un media senza hash/diritti verificati non fa scattare il giorno successivo.
- I modelli 3D pubblicati non sono stati modificati durante questa integrazione.

## Cosa non è ancora disponibile come funzione utente definitiva

Il modulo di registrazione e l'intero percorso giornaliero nell'interfaccia non sono stati ancora collaudati con questo nuovo backend. Non utilizzare dati personali reali o abbonamenti veri sullo staging, non considerare sbloccata la tappa 002 e non fare affidamento su contenuti multimediali ancora `pending_hash`.

Quando il flusso mobile sarà davvero operativo, qui compariranno i passaggi illustrati con schermate autentiche di: creazione account, login, diario privato, recupero sessione, segno serale FATTO/NON_FATTO, media verificati, sblocco N+1 e gestione del profilo.

La successiva [interfaccia P-004 di collaudo](P-004-ACCOUNT-DIARIO-STAGING.md) offre ora accesso, percorso e diario in una PWA staging verificata in Chromium. Il pilastro P-003 rimane la prova distinta del backend HTTP, non certifica un rilascio pubblico.

## Test di riferimento

Le verifiche HTTP e cookie sono documentate nelle [prove tecniche P-003](../technical/P-003-BACKEND-V090-STAGING.md) e nel [test backend con due utenti, 16/16 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49499482047), non in screenshot della UI non ancora disponibile. Questa voce non equivale alla certificazione di tutta la MVP.
