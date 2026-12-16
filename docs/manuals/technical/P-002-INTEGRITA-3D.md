# P-002 — Integrità byte dei sette asset 3D protetti

**Versione:** riferimento pubblico v0.21.0 del 14/12/2026, Worker beway366-pwa-mobius200. **Stato:** VERIFICATO_INTEGRITA_ASSET, non collaudo grafico su hardware né certificazione Journey. Owner: ChatGPT integrazione/QA.

## Prova e riproduzione
Il [manifest SHA-256](../../../protection/PROTECTED_LIVE_3D.json) vincola sette percorsi pubblici: GLB, immagine albero e cinque moduli JavaScript. Scaricare ciascun URL (published_url + chiave published_sha256), calcolare SHA-256 sui byte ricevuti e confrontare con il valore atteso. Eseguire il workflow Published integrity report; [run 49748780766 del 16/12/2026](https://github.com/devmirco/beway-infinity-factory/actions/runs/49748780766): **7/7 PASS**. Anche [watchdog Factory run 149](https://github.com/devmirco/beway-infinity-factory/actions/runs/49746496779) rileva sette SHA corretti; 12/13 controlli PASS, backend Factory bloccato. [Browser pubblico 22/22](https://github.com/devmirco/beway-infinity-factory/actions/runs/49721028120) è una prova separata.

## Limiti, change control e ripristino
Il [watch del 16/12](https://github.com/devmirco/beway-infinity-factory/actions/runs/49745731807) fallisce sui 15 disallineamenti calendario/Journey già noti, non sugli hash. Non modifica quindi il PASS di P-002. In caso di hash diverso, bloccare la promozione, riaprire entrambe le schede e ripristinare il deployment approvato mediante change control autorizzato; rieseguire tutti e sette i confronti. Nessun asset proprietario viene copiato nel repo. WebGL, FPS, interazione fisica e media non sono attestati da questo test. Vedi [P-001](P-001-PERCORSO-366.md).
