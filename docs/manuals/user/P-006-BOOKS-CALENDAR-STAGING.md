# P-006 — Cercare i 70 volumi e consultare il calendario

**Guida alla versione di prova BEWAY 366 v0.24.0**, non alla produzione definitiva. Usa solo account e dati fittizi nello staging.

## Biblioteca

Apri [la Biblioteca BEWAY 366](https://beway366-pwa-p3-v024-staging.crabbyeco.workers.dev/366/#biblioteca). Se non sei autenticato, seleziona **Accedi al collaudo** e segui le istruzioni della [guida P-004](P-004-ACCOUNT-DIARIO-STAGING.md).

La biblioteca online mostra un indice dei **70 volumi divisi in sette rami**, costruito dai titoli e dagli identificativi del percorso trasmessi dal servizio. Usa il filtro **Ramo** per scegliere SENTI, AGISCI, COMUNICA, VEDI, AMA, COSTRUISCI o SII. In **Cerca un volume** digita un titolo o un numero. La pagina carica 14 schede alla volta: usa **Mostra altri volumi** per continuare. Puoi aprire la prima tappa del volume con il collegamento dedicato.

**Nota importante:** l'indice non significa che tutti i documenti, gli audio e i video siano stati acquisiti e approvati. La schermata segnala che la mappatura dei giorni/volumi è ancora in verifica. Se manca un file, non viene creato o sostituito automaticamente.

## Calendario dei 366 giorni

Apri [Calendario 366](https://beway366-pwa-p3-v024-staging.crabbyeco.workers.dev/366/#calendario). Scegli un mese da **gennaio 2027 a gennaio 2028**, oppure filtra per ramo. Ogni data presente nel percorso è un collegamento alla propria tappa. I colori sono quelli dei sette rami ufficiali.

Il **1 gennaio 2027** corrisponde al giorno **001**, nel ramo rosso SENTI. Il giorno **152** corrisponde al **1 giugno 2027**, ramo verde VEDI. Il **1 gennaio 2028** è il **giorno 366**, chiamato **IL MARE**. Il calendario include quel giorno aggiuntivo, senza estendersi agli altri giorni di gennaio 2028.

La selezione di una data NON sblocca un giorno ancora bloccato. Lo stato ufficiale viene sempre deciso dal server.

## Riservatezza e limiti

Il catalogo legge il percorso con una sessione personale sicura. Nessuna nota del tuo diario viene condivisa con la Biblioteca o il calendario. I media in attesa di hash e diritti non si possono riprodurre da questa schermata. La regola di sblocco successivo dipende da media autentici e da una conferma server non ancora certificata.

Il capitolo descrive funzioni **verificate su staging** da [31/31 test Chromium PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49522434443); non certifica la pubblicazione degli asset editoriali o lo sblocco positivo N+1. I capitoli dei player arriveranno soltanto quando i file originali saranno effettivamente pubblicabili.
