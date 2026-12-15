# P-004 — Account online e diario: guida alla versione di prova

**Solo collaudo staging v0.22.0.** Questa guida descrive funzioni effettivamente provate in browser mobile e desktop, non una release pubblica definitiva. Usa solo dati inventati e indirizzi `@example.test`; non usare password personali né contenuti sensibili.

## Aprire l'area

Apri [BEWAY366 — Account online di prova](https://beway366-pwa-p1-v022-staging.crabbyeco.workers.dev/366/#accesso). Puoi raggiungerla anche dal menu **PROFILO** tramite **Apri account online**. Il percorso immersivo 3D rimane in **PERCORSO**.

## Creare un account di test

Nella sezione **Crea un account di test** inserisci un indirizzo inventato che termina in `@example.test`, un nome di fantasia e una password dedicata al solo collaudo. Conferma che stai usando dati fittizi e scegli **Registrati per il collaudo**. La schermata mostra la sessione rilevata dal server. Questo modulo non sostituisce la registrazione definitiva e la documentazione privacy ancora necessaria.

## Accedere e uscire

Usa **Accedi** con l'indirizzo e la password di prova. Dopo l'accesso, il server conferma il profilo e il diritto eventuale di abbonamento: un account appena creato non ottiene automaticamente l'accesso completo. Per terminare la sessione premi **Esci**. Un successivo accesso recupera dal server le pagine del diario salvate.

## Percorso delle 366 tappe

Apri **Percorso** nella sezione online. Il selettore contiene 366 giorni: il 366 si intitola **IL MARE**. Il giorno 001 e accessibile secondo lo stato del server; gli altri non vengono aperti solo perche selezionati. Per una tappa disponibile puoi registrare sfida, azione e segno serale **FATTO** o **NON FATTO**. Il server conserva l'evidenza.

**Attenzione:** senza media verificato non vengono concessi completamenti, punti ufficiali o sblocco del giorno successivo. E normale leggere **media in attesa di verifica** nella versione di prova.

## Il diario privato

Apri **Diario** nella sezione online, seleziona il giorno, scrivi una nota fittizia e premi **Salva nel mio diario privato**. Viene eseguita una scrittura server e successiva rilettura. Il diario locale precedente, visibile nella sezione generale DIARIO, **non viene trasferito automaticamente**. Non scrivere dati personali reali nel collaudo.

## La Ruota della vita e Maslow

Apri **Ruota**: regola gli otto slider da 0 a 10 e salva. Apri **Maslow**: regola i cinque slider da 0 a 10 e salva. Il salvataggio viene letto di nuovo dal server. Si tratta di autovalutazioni personali, non di punti XP, diagnosi o misurazioni cliniche.

## GOD, Bussola e Digital Twin

Apri **Bussola** per una risposta educativa di prova. Per utilizzare la modalita Digital Twin devi attivare volontariamente **Consenti Digital Twin di prova**. Puoi utilizzare **Revoca il consenso**. Il servizio v0.9.0 produce un messaggio deterministico e **non e ancora un sistema generativo con citazioni**; il diario non viene letto automaticamente.

## FAQ e limiti

Se una tappa e bloccata, verifica lo stato del server: non e un errore del nastro 3D. Non tentare di forzare il completamento: i media sono ancora in verifica. Se la connessione cade, la sezione online non dichiara salvati i dati non confermati. Per accedere alla PWA non e necessario disattivare il 3D: tutte le funzioni del percorso mantengono le rispettive alternative. I prezzi e gli abbonamenti veri **non sono attivi in questa build di collaudo**.

Questa pagina e stata ricavata da [22 test browser PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49502023171) su due utenti sintetici. Le schermate reali e i capitoli di gestione abbonamento si aggiungeranno solo a funzione definitiva collaudata.
