# P-005 — Usare OGGI e il diario online nella nuova versione di prova

**Solo staging BEWAY366 v0.23.0.** Questo capitolo descrive il nuovo percorso con server; non usare indirizzi, password o note personali reali nel collaudo. La release definitiva e ancora in preparazione.

## Accesso e OGGI

Apri [BEWAY366 — OGGI](https://beway366-pwa-p2-v023-staging.crabbyeco.workers.dev/366/#oggi). Senza sessione vedrai il collegamento **Accedi al collaudo**. Aprilo e usa esclusivamente un account inventato `@example.test` come illustrato nella [guida P-004](P-004-ACCOUNT-DIARIO-STAGING.md). Dopo l'accesso, torna in **OGGI**.

La scheda **DATI DEL SERVER** mostra il numero di giorni confermati, la tappa disponibile e gli XP ufficiali. Questi valori sono ottenuti dal servizio e non sono i gesti locali del dispositivo. Per un nuovo account di test non si presume alcun progresso.

## PERCORSO e Bifröst

Apri [PERCORSO](https://beway366-pwa-p2-v023-staging.crabbyeco.workers.dev/366/#percorso). Il modello 3D approvato rimane disponibile. Una striscia compatta segnala il giorno raggiunto secondo il server; selezionare un POI non sblocca automaticamente contenuti o premi.

## Giorno 001 e segno serale

Apri [il giorno 001](https://beway366-pwa-p2-v023-staging.crabbyeco.workers.dev/366/#giorno/1). Nel riquadro di stato online puoi indicare se hai svolto la sfida, l'azione e scegliere il segno serale **FATTO** oppure **NON_FATTO**. Se salvi, l'app invia l'evidenza al server e rilegge lo stato.

**Importante:** il giorno successivo non si sblocca finche il media originale non e stato verificato e il server non ha una prova autentica della fruizione. Non provare ad aggirare un blocco.

## Diario privato online

Apri [DIARIO](https://beway366-pwa-p2-v023-staging.crabbyeco.workers.dev/366/#diario/1). Il nuovo riquadro **Diario personale online** indica l'account di prova, permette di scegliere il numero del giorno e salvare una pagina sul server. Dopo la conferma la rilettura avviene dal server. In basso resta anche il diario locale che avevi sul dispositivo: le due raccolte **non sono sincronizzate automaticamente**. Non scrivere dati sensibili o di persone reali durante il collaudo.

## Se la connessione non funziona

Se il modulo mostra **SERVIZIO IN VERIFICA**, scegli **Riprova**. Se sei stato disconnesso, effettua di nuovo l'accesso di prova. Il messaggio di errore non significa che l'operazione sia stata salvata. Le scritture necessitano della conferma del server.

## Stato della guida

Queste procedure dell'interfaccia staging sono state confermate da [25/25 test Chromium P2 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49520566452) su mobile e desktop con account fittizi. Non equivalgono a una release definitiva: media, sblocco positivo e pagamenti restano in verifica. Per tutti i limiti e i dettagli di implementazione consulta la [guida tecnica P-005](../technical/P-005-P2-NATIVE-STAGING.md).
