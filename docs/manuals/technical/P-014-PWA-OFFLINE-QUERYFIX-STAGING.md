# P-014 — Service Worker PWA: vero ricaricamento offline e cache pubblica verificata

**Stato:** VERIFICATO_BROWSER_P6_STAGING, [run Chromium P6 42/42 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49540182838): 28 controlli funzionali e 14 offline/accessibilità. **Versione:** BEWAY366-P6-FASTLANE-v0.27.1-staging, Cloudflare Worker `beway366-pwa-p6-v027-staging`. **Owner:** ChatGPT frontend/PWA. Non produzione.

## Difetto rilevato e soluzione applicata

Il test P5 precedente simulava una navigazione offline solo hash senza ricaricamento integrale. Il P6 ha prima scoperto un difetto nel test stesso (filtro della pagina rimasto in memoria) e poi un bug reale del Service Worker: `modules/app.js?v=029-final` non corrispondeva all'allowlist del suo URL pubblico privo di query string. Durante un **vero reload offline** il modulo principale poteva non caricarsi.

La patch completa è tracciata nel sorgente [p6-public-sw.js](../../../apps/beway366/staging/p6-public-sw.js), SHA-256 `45eda4c408262c407a26b1d858721d6348df1bb1376d43d4aa29eb482eab96fc`. Nome cache `beway366-mobile-v0271-p6-20261215`. Il Service Worker normalizza la cache delle **sole risorse pubbliche già esplicitamente autorizzate** a `origin + pathname`, senza parametri di versione, prima di fare match e salvataggio. Mantiene l'eccezione di navigazione e il fallback offline `index.html`.

## Cosa resta escluso

Le richieste `/api/`, `/media/`, `Authorization`, `Range`, le risorse non in allowlist e i metodi non GET sono esclusi. La normalizzazione non include API o dati personali, non conferisce accesso a contenuti protetti e non rilegge sessioni offline. Nessun asset Bifröst/Tree è stato rigenerato; SHA originali dei sette asset protetti invariati. L'app non certifica salvataggi server, abbonamenti o progressi mentre offline.

## Prove reali e accettazione

[CI P6 42/42 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49540182838): 14 controlli specifici di accessibilità/PWA, inclusi manifest, codice del Service Worker, cache pubblica con `modules/app.js` risolto a chiave senza query, vero **page.reload()** dopo interruzione rete, pagina Pratiche con sei schede, assenza di cache API/media, viewport 375px, focus, reduced-motion e nessuna eccezione JS. I 28 test funzionali comprendono i sette SHA256 dei 3D originali.

**Prima run fallita dichiarata:** [run 49539465207](https://github.com/devmirco/beway-infinity-factory/actions/runs/49539465207) — 28/28 funzionali PASS ma offline FAIL prima della correzione; il fix v0.27.1 non bypassa il test, lo supera con pagina ricaricata davvero.

## Limiti

Non costituisce collaudo di tutti gli 81 moduli offline, di un dispositivo iOS/Android fisico, di WebGL con memoria ridotta o di sincronizzazione differita dei dati privati. Servono ancora prove complete WCAG, backup/rollback e ripristino multi-dispositivo. Non modificare la produzione prima dell'autorizzazione e dei gate di release.
