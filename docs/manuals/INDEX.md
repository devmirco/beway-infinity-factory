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
| P-002 | Byte e impronte degli asset 3D approvati | [SHA-256 verificati 7/7](https://github.com/devmirco/beway-infinity-factory/actions/runs/49748780766) | VERIFICATO_INTEGRITA_ASSET, **non** collaudo WebGL fisico | [Tecnica P-002](technical/P-002-INTEGRITA-3D.md) | [Utente P-002](user/P-002-INTEGRITA-3D-STAGING.md) |

| P-003 | Backend Cloudflare v0.9.0, sessione con cookie e proxy PWA staging | [E2E backend 16/16](https://github.com/devmirco/beway-infinity-factory/actions/runs/49499482047), [proxy 17/17](https://github.com/devmirco/beway-infinity-factory/actions/runs/49500203609) | VERIFICATO_API_STAGING + VERIFICATO_PROXY_HTTP, **non** UI/P1 N+1 | [Tecnica P-003](technical/P-003-BACKEND-V090-STAGING.md) | [Stato utente P-003](user/P-003-ACCESSO-API-STAGING.md) |

| P-004 | Area personale online v0.22.0: account sintetici, Journey, diario, Ruota, Maslow, consenso AI | [Chromium P1 UI 22/22](https://github.com/devmirco/beway-infinity-factory/actions/runs/49502023171) | VERIFICATO_BROWSER_P1_STAGING, **non** produzione/N+1 | [Tecnica P-004](technical/P-004-P1-UI-STAGING.md) | [Utente P-004](user/P-004-ACCOUNT-DIARIO-STAGING.md) |

| P-005 | UI P2 nativa: OGGI, PERCORSO, GIORNO, DIARIO e progressi online | [Chromium P2 E2E 25/25 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49520566452) | VERIFICATO_BROWSER_P2_STAGING; **non** produzione/N+1 | [Tecnica P-005](technical/P-005-P2-NATIVE-STAGING.md) | [Utente P-005](user/P-005-OGGI-DIARIO-STAGING.md) |

| P-006 | Biblioteca 70 volumi, filtri per ramo e calendario 366 da Journey server | [Chromium P3 31/31 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49522434443) | VERIFICATO_BROWSER_P3_STAGING, **mappatura/media/N+1 non pubblicabili** | [Tecnica P-006](technical/P-006-CATALOG-CALENDAR-STAGING.md) | [Utente P-006](user/P-006-BOOKS-CALENDAR-STAGING.md) |

| P-007 | Laboratorio Ruota otto aree e Maslow cinque livelli, self-assessment con API e grafici | [Chromium P4 35/35 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49525288872) | VERIFICATO_BROWSER_P4_STAGING; **whitelist backend 8/5 BLOCCATA** | [Tecnica P-007](technical/P-007-LABORATORIO-8-5-STAGING.md) | [Utente P-007](user/P-007-RUOTA-MASLOW-STAGING.md) |

| P-008 | Profilo, due prezzi ricorrenti da catalogo server, entitlement ed export privato esplicito | [Chromium P4 35/35 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49525288872) | VERIFICATO_BROWSER_P4_STAGING; **checkout PayPal e privacy DSAR BLOCCATI** | [Tecnica P-008](technical/P-008-PROFILO-BILLING-STAGING.md) | [Utente P-008](user/P-008-PROFILO-ABBONAMENTO-STAGING.md) |

| P-009 | Academy: 7 rami, 70 volumi server e quiz 75% dichiarato ma disabilitato | [Chromium P5 32/32 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49528524318) | VERIFICATO_BROWSER_P5_STAGING; **quiz originali/scoring backend assenti** | [Tecnica P-009](technical/P-009-ACADEMY-STAGING.md) | [Utente P-009](user/P-009-ACADEMY-STAGING.md) |

| P-010 | Branco: bozza volontaria privata, ascolto/parola/compagnia, nessuna pubblicazione | [Chromium P5 32/32 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49528524318) | VERIFICATO_BROWSER_P5_STAGING; **cerchi, moderazione e post backend non disponibili** | [Tecnica P-010](technical/P-010-BRANCO-PRIVATE-STAGING.md) | [Utente P-010](user/P-010-BRANCO-PRIVATE-STAGING.md) |

| P-011 | PWA mobile, offline pubblico, focus e privacy CacheStorage | [Chromium P5 13/13 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49528529735) | VERIFICATO_BROWSER_P5_STAGING; **device fisici/WCAG integrale da completare** | [Tecnica P-011](technical/P-011-PWA-A11Y-STAGING.md) | [Utente P-011](user/P-011-PWA-A11Y-STAGING.md) |

| P-012 | Onboarding pubblico in quattro passaggi con stato sessione GET /me, senza dati o consensi fittizi | [P6 42/42 Chromium PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49540182838) | VERIFICATO_BROWSER_P6_STAGING; **registrazione, consenso e preferenze server non completati** | [Tecnica P-012](technical/P-012-ONBOARDING-STAGING.md) | [Utente P-012](user/P-012-GUIDA-INIZIALE-STAGING.md) |

| P-013 | Hub Pratiche 1% con sei strumenti realmente presenti e filtri senza persistenza | [P6 42/42 Chromium PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49540182838) | VERIFICATO_BROWSER_P6_STAGING; **CRUD e sync fra device non completati** | [Tecnica P-013](technical/P-013-PRATICHE-1PERCENTO-STAGING.md) | [Utente P-013](user/P-013-PRATICHE-1PERCENTO-STAGING.md) |

| P-014 | Fix reale PWA offline: cache statica con URL versionati, reload effettivo e blocco API/media private | [P6 42/42 Chromium PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49540182838) | VERIFICATO_BROWSER_P6_STAGING; **iOS/Android fisici e WCAG integrale mancanti** | [Tecnica P-014](technical/P-014-PWA-OFFLINE-QUERYFIX-STAGING.md) | [Utente P-014](user/P-014-OFFLINE-COME-FUNZIONA-STAGING.md) |

| P-015 | Mappa personale di 366 tappe e 7 rami, dati di progresso solo da GET /journey | [P7 47/47 browser PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49548542675) | VERIFICATO_BROWSER_P7_STAGING; **16/16 A/B reali PASS, originali e media ancora da verificare** | [Tecnica P-015](technical/P-015-SENTIERO-366-STAGING.md) | [Utente P-015](user/P-015-MAPPA-366-STAGING.md) |

| P-016 | Navigazione rapida mobile/tastiera, 14 sezioni, ricerca non privata | [P7 47/47 browser PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49548542675) | VERIFICATO_BROWSER_P7_STAGING; **Escape corretto nella v0.28.1, test fisici ancora mancanti** | [Tecnica P-016](technical/P-016-NAVIGAZIONE-RAPIDA-STAGING.md) | [Utente P-016](user/P-016-NAVIGAZIONE-RAPIDA-STAGING.md) |

## Bloccati: non documentare come disponibili

**Backend v0.9.0:** registrazione, login, 366 Journey, diario, Ruota e Maslow implementati e verificati su API staging (**16/16 + 17/17 PASS**). Non ancora disponibile come UI completa; il media è `pending_hash`, quindi **N+1 positivo non collaudato**. Factory **12/13 PASS** run 57. Nessun PayPal live. Non descrivere il flusso 001→002 come completo.

## Chiusura editoriale della release

Quando tutti i gate di rilascio effettivi saranno PASS, verificare ogni procedura sulla build finale e generare due documenti completi e distinti (PDF + sorgente modificabile). Aggiungere indice navigabile, schermate reali e autorizzate, figure, accessibilità, glossario, FAQ, configurazioni sicure, monitoraggio, changelog, versioni e SHA-256. Nessuno screenshot, utente o risultato inventato.

**Repository pubblico:** non inserire dati personali, segreti, media editoriali non autorizzati o dettagli interni non destinati alla distribuzione.
