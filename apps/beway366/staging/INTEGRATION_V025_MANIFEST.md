# BEWAY 366 INFINITY — P4 v0.25.0 staged multitasking frontend

**Owner:** ChatGPT frontend/integration. **Build date:** 15 December 2026 Europe/Rome. **Release:** staging only, production remains unchanged. **API:** Gemini v0.9.0, baseline v1.0.0, 1.2.0-draft not approved.

Cloudflare Worker `beway366-pwa-p4-v025-staging`, service binding `API` → `beway366-api-staging-v090`, existing staging D1. [Ruota/Maslow](https://beway366-pwa-p4-v025-staging.crabbyeco.workers.dev/366/#laboratorio), [Account](https://beway366-pwa-p4-v025-staging.crabbyeco.workers.dev/366/#profilo), [Abbonamento](https://beway366-pwa-p4-v025-staging.crabbyeco.workers.dev/366/#abbonamento), [Bifröst](https://beway366-pwa-p4-v025-staging.crabbyeco.workers.dev/366/#percorso).

**Non-destructive deployment:** Worker P3 v0.24.0 copied with all 56 existing payloads intact except `index.html` and `sw.js`, which add 3 new ChatGPT-owned assets `p4-laboratory.mjs`, `p4-commercial.mjs`, `p4-panels.css`. Payload count 59, Seven protected Bifröst/Tree assets SHA-256 unchanged. Never touched source canonical Drive originals, Gemini Worker, PayPal provider, or `beway.life/366`.

**LAB:** Existing server `GET|POST /life-wheel` (8 exact keys: salute, relazioni, lavoro, denaro, crescita, ambiente, svago, senso) and `GET|POST /maslow` (5 exact levels: fisiologici, sicurezza, appartenenza, stima, autorealizzazione). Input 0–10, no invented XP or diagnoses. Client validates exact keyset and server echoes, confirms persistence with independent GET. This is NOT a server-side key whitelist, which remains a known Gemini P0 requirement.

**ACCOUNT:** The new `#profilo` panel reads `GET /me` with an HttpOnly cookie. It reports entitlement only if `server_verified=true` from the backend, otherwise unknown/none. `GET /account/export` is fetched only at the user's explicit click. The client checks that `account_scope` and `profile.id` equal the current account and downloads a local JSON file; it does not persist data in localStorage or send it to other services.

**PLANS:** Only `GET /catalog` is used as the unique product pricing source. The UI strictly checks BEWAY366_INFINITY, BEWAY366_FULL_ACCESS, exactly monthly 3600 minor units and yearly 36600 EUR, recurring monthly/yearly with interval_count 1, same entitlements, automatic renewal until cancellation. 66 EUR (15.28%) annual savings is calculated from verified backend prices. Any inconsistency fails closed without showing speculative prices. No PayPal checkout, live subscription, or entitlement is granted from this UI.

**Safety:** cookie HttpOnly SameSite Lax, CSRF header for assessment writes, no secrets/assessment data in localStorage, no account mutations except opt-in self assessments. Guest pages protected; no new API endpoints invented. No official subscription active or payment claimed.

**QA:** [Real Chromium P4 browser regression](https://github.com/devmirco/beway-infinity-factory/actions/runs/UNKNOWN) will cover two synthetic accounts A/B, wheel/Maslow persistence, download, recurring offers, invalid price fail-closed, invalid score fail-closed, CSRF, negative range, mobile/desktop, 7 protected SHA. Mark as PASS only after verified run. Synthetic test users must be deleted from staging D1 after test.

**Blockers:** Gemini server does not yet whitelist exactly 8/5 assessment keys; user export is partial (profile/journey/journal), not complete DSAR; PayPal sandbox checkout/status/cancel and official renewal webhooks not verified; media original rights/hash, N+1, full 81 modules, Hostinger restore/rollback remain blocked.
