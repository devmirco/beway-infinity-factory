# BEWAY 366 INFINITY — MANUALI VIVI

**Metodo approvato 15/12/2026:** costruire ogni pagina **mentre** una MVP o un fix reale diventa un pilastro verificato. Nessun recupero delle istruzioni a fine progetto. Le prove precedono ogni affermazione di funzionamento.

## Due libri, un'unica fonte verificata

- [Guida tecnica — indice](technical/README.md)
- [Manuale utente — indice](user/README.md)
- [Protocollo di promozione dei pilastri](PILLAR_PROTOCOL.md)
- [Issue operativa della guida viva](https://github.com/devmirco/beway-infinity-factory/issues/4)

## Pilastri registrati

| ID | Funzione/ambito | Evidenza | Stato verificato | Guida tecnica | Manuale utente |
|---|---|---|---|---|---|
| P-001 | Navigazione visiva pubblica delle 366 tappe, titolo BEWAY366, fallback accessibile | [Chromium E2E: 22/22](https://github.com/devmirco/beway-infinity-factory/actions/runs/49494761850) | VERIFICATO_BROWSER_UI, **non** backend | [Tecnica P-001](technical/P-001-PERCORSO-366.md) | [Utente P-001](user/P-001-PERCORSO-366.md) |
| P-002 | Byte e impronte degli asset 3D approvati | [SHA-256 pubblicati](../../protection/PROTECTED_LIVE_3D.json), Cloudflare Factory run 54: 7/7 | VERIFICATO_INTEGRITA_ASSET, **non** collaudo WebGL fisico | [Tecnica P-001](technical/P-001-PERCORSO-366.md) | [Utente P-001](user/P-001-PERCORSO-366.md) |

## Bloccati: non documentare come disponibili

**Backend** v0.8.0: solo `GET /api/v1/health` e webhook sandbox sperimentale; auth/session/Journey/diario/progressi mancanti nel Worker consegnato. I test di un prototipo locale non dimostrano l'integrazione HTTP. La Factory ha registrato **11/12 PASS, 1 BLOCKED** al run 54. Billing live non attivato. Non descrivere il flusso 001→002 come completo.

## Chiusura editoriale della release

Quando tutti i gate di rilascio effettivi saranno PASS, verificare ogni procedura sulla build finale e generare due documenti completi e distinti (PDF + sorgente modificabile). Aggiungere indice navigabile, schermate reali e autorizzate, figure, accessibilità, glossario, FAQ, configurazioni sicure, monitoraggio, changelog, versioni e SHA-256. Nessuno screenshot, utente o risultato inventato.

**Repository pubblico:** non inserire dati personali, segreti, media editoriali non autorizzati o dettagli interni non destinati alla distribuzione.
