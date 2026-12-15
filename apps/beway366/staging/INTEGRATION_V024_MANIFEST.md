# BEWAY 366 — P3 staging v0.24.0

**Date:** 2026-12-15 Europe/Rome. **Owner:** ChatGPT frontend/integration. **Status:** STAGING, not production. **Contract:** API baseline v1.0.0, backend v0.9.0 with draft PROPOSED.

**Worker:** `beway366-pwa-p3-v024-staging`, service binding API -> `beway366-api-staging-v090`, existing staging D1 via backend. [Biblioteca](https://beway366-pwa-p3-v024-staging.crabbyeco.workers.dev/366/#biblioteca), [Calendario](https://beway366-pwa-p3-v024-staging.crabbyeco.workers.dev/366/#calendario).

**Change scope:** cloned all 54 payloads from P2 Worker `beway366-pwa-p2-v023-staging`. Changed ONLY `/366/index.html` (register P3 CSS/JS) and `/366/sw.js` (cache-busting + offline precache). Added `/366/p3-catalog.mjs` and `/366/p3-catalog.css` as payloads a54/a55. Total 56. Original Three.js, approved Bifrost/Tree, P1/P2 modules, and all 7 protected binary SHA-256 assets unchanged. No writes to canonical Drive materials, PWA public Worker or `beway.life/366`.

**P3 features:** authenticated, server-backed index from `GET /journey` with strict 366-days/70-volumes/7-branches validation, search by title, branch filter, progressive volume cards, day links, 13-month calendar 01/01/2027--01/01/2028 with extra IL MARE day 366. Branch colors are canonical; day 001 SENTI red #FF1744, day 152 VEDI green #00E676. No media streams, download links or entitlement grants are invented. The UI displays 560 expected media slots as an expected editorial inventory, not as verified files. Mapping of 15 day/volume mismatches remains PROPOSED and marked as such in the interface.

**Privacy:** P3 calls only `GET /me` and `GET /journey` with HttpOnly cookie, no-store, same-origin. Guest gets login card, malformed payload fails closed, no user data in localStorage. Existing P2 journal remains separate. No server write, no new DB tables, no PayPal live.

**Hashes and tests:** `SHA256SUMS_P3_V024.txt` records SHA256 for `p3-catalog.mjs`, `p3-catalog.css` and `p3-catalog-browser-e2e.mjs`. [GitHub Actions P3 Chromium](https://github.com/devmirco/beway-infinity-factory/actions/runs/49522434443), tests of 366, 70, 7, 13 months, mobile/desktop users, fail-closed, 7 SHA-256 protected assets. **31/31 PASS** on 15/12/2026. Two synthetic test accounts were removed from staging D1 after the test, with zero remaining. No production modification.

**Blocking:** 15 canonical mismatches; original editorial media rights, hash and acquisition inventory; positive server-proof N+1, 75% quiz, provider-signed PayPal sandbox, community moderation, admin, Hostinger and final release gates.
