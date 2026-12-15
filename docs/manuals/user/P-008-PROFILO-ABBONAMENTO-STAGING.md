# P-008 — Il mio Profilo e il piano unico BEWAY 366

**Staging di prova, versione 0.25.0.** Non utilizzare dati bancari, password personali o pagamenti reali.

## Il mio profilo

Apri [Profilo](https://beway366-pwa-p4-v025-staging.crabbyeco.workers.dev/366/#profilo). Senza sessione vedrai il collegamento di accesso; con un account di test vedrai nome, email e stato dell'accesso restituiti dal server. Se compare **nessun abbonamento attivo**, significa che il servizio non conferma un diritto di abbonamento: non è un errore del tuo dispositivo.

Il pulsante **Esporta i miei dati di prova** scarica un JSON quando il server conferma che i dati corrispondono al tuo account. Proteggi il file scaricato: può includere note private. Questa prima esportazione non rappresenta ancora un export GDPR completo.

## Prezzi, periodicita e rinnovo

Apri [Abbonamento](https://beway366-pwa-p4-v025-staging.crabbyeco.workers.dev/366/#abbonamento). La stessa offerta BEWAY366_INFINITY ha due periodicità:

- **Mensile: 36,00 € al mese**, rinnovo automatico fino alla disdetta.
- **Annuale: 366,00 € all'anno**, rinnovo automatico fino alla disdetta. Risparmio di **66,00 € (15,28%)** rispetto a dodici rate mensili.

Entrambe danno gli stessi contenuti e le stesse funzioni, una volta confermato sul server l'unico diritto BEWAY366_FULL_ACCESS.

## Limiti importanti

**Il pagamento è disabilitato.** Non c'è un tasto PayPal attivo nella release di collaudo: nessun redirect o pulsante può attivare l'accesso in modo autonomo. Gestione delle disdette, notifiche di rinnovo e scheda completa delle transazioni saranno presenti solo dopo l'integrazione PayPal sandbox verificata. La [suite browser P4 35/35 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49525288872) conferma il comportamento attuale, non un acquisto reale.
