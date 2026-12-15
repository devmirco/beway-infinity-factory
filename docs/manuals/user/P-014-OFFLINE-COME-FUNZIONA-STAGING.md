# P-014 — Usare BEWAY 366 senza connessione

Il comportamento offline della **PWA P6 v0.27.1 staging** è stato verificato in Chromium tramite [42/42 controlli PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49540182838). [Apri le Pratiche 1%](https://beway366-pwa-p6-v027-staging.crabbyeco.workers.dev/366/#pratiche).

## Che cosa funziona

Dopo un primo caricamento online, il browser può conservare la parte pubblica dell'interfaccia. Puoi riaprire la pagina delle Pratiche, consultare i collegamenti, filtrare gli strumenti e vedere le indicazioni già caricate, anche dopo un vero ricaricamento della pagina senza rete.

## Che cosa richiede connessione

Il Diario server, gli abbonamenti, i progressi ufficiali e i media protetti richiedono il backend e una sessione confermata. **Una pagina visibile offline non dimostra che un dato sia stato salvato online.** I dati dei vecchi strumenti locali seguono la propria modalità di salvataggio e non diventano automaticamente sincronizzati tra smartphone diversi.

## Come verificare in staging

Apri l'app online e lascia che carichi i file pubblici. Interrompi la connessione, poi ricarica la pagina delle Pratiche. L'interfaccia pubblica rimane accessibile; nessun badge o giorno aggiuntivo viene attribuito. Quando la rete torna disponibile, usa i comandi che richiedono il server solo dopo la sua conferma.

## Limiti

Non tutte le funzionalità sono garantite offline e il test sui dispositivi fisici è ancora da completare. Non usare dati personali reali in staging. L'assenza di rete non concede accessi o abbonamenti e non deve mai essere usata come prova di fruizione dei media.
