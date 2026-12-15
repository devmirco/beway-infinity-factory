# P-001 — Esplorare le 366 tappe

**Sezione verificata:** interfaccia pubblica del percorso BEWAY366. Le operazioni private e la progressione giornaliera richiedono ancora un backend collaudato.

## Aprire il percorso
Apri [BEWAY366 — Percorso](https://beway366-pwa-mobius200.crabbyeco.workers.dev/366/#percorso). Nel menu scegli **PERCORSO**. La schermata mostra **BEWAY366** con colori rainbow e la dicitura **IL PERCORSO IMMERSIVO COMPLETO**.

## Esplorare senza il 3D
Cerca la sezione **“Esplora tutte le 366 tappe senza usare il 3D”**. La schermata mette a disposizione un controllo per ciascuna delle 366 tappe. La navigazione accessibile è progettata per tastiera, mouse o touch.

## Cosa significano i colori
I sette colori rappresentano i rami del percorso. **La visualizzazione di una tappa non dimostra l'accesso a un contenuto né certifica che un giorno sia stato completato.** Accesso, completamento e sblocco progressivo dovranno essere confermati dal servizio.

## Se la scena 3D non appare
È previsto un fallback software. Puoi utilizzare l'esplorazione accessibile delle tappe. Se una funzione privata non è disponibile o indica media in attesa di verifica, non considerarla completata né tentare di forzare l'accesso.

## Stato della guida
L'interfaccia e la presenza di 366 controlli sono state testate su browser Chromium in vista mobile e desktop: [test 22/22 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49494761850). Non sono ancora stati verificati end-to-end con due utenti login, media, salvataggio progressi o completamento.
