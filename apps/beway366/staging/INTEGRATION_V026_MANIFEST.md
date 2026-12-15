# BEWAY 366 INFINITY — P5 v0.26.0 staging integration manifest

**Date:** 2026-12-15 Europe/Rome. **Owner:** ChatGPT frontend/integration. **Status:** STAGING, not production. **Backend:** Gemini v0.9.0 unchanged; API baseline v1.0.0 (v1.2.0-draft not approved).

**Worker:** `beway366-pwa-p5-v026-staging`, service binding `API` → `beway366-api-staging-v090`, existing staging D1. [Academy](https://beway366-pwa-p5-v026-staging.crabbyeco.workers.dev/366/#academy), [Branco](https://beway366-pwa-p5-v026-staging.crabbyeco.workers.dev/366/#branco), [3D](https://beway366-pwa-p5-v026-staging.crabbyeco.workers.dev/366/#percorso).

**Non-destructive deployment:** Worker P4 v0.25.0 copied. All 59 original payloads copied byte-identically except `index.html` and `sw.js` updated to register three newly authored ChatGPT frontend payloads `a59 p5-academy.mjs`, `a60 p5-branco.mjs`, `a61 p5-panels.css`. Total 62 payloads. The seven SHA-256-protected Bifröst/Tree assets were not changed. No writes to canonical Drive materials, Gemini Worker, production `beway.life/366`, PayPal provider, or real user data.

### Specialist frontend workstreams

1. **Academy / Quiz UI:** index from `GET /me`, `GET /journey`, validates 366 distinct day numbers, 70 distinct volumes and 7 branches each containing 10 volumes; branch filter and server-derived progress, links to day routes. `#academy`, `#quiz`, `#ripasso` are accessible. 75% pass threshold shown, but quiz controls remain **disabled**. No invented questions/grades/XP, no claim of complete educational lessons. The known 15 day-volume mismatches are marked **not reconciled**.
2. **Branco / Community UI:** voluntary private message drafting and selection of listen/speak/companionship. Draft is held in page memory only, reset on route navigation, not shared or stored in localStorage. Clipboard write only on explicit click. No actual user groups, posts, events, likes, moderation, or server sends are simulated. Publish button remains **disabled**.
3. **PWA / Accessibility / Red Team:** independent Chromium QA checks guest privacy, offline shell, Service Worker allowlist, no private API/media cache, reduced motion, focus, mobile 375px layout, no fictitious activity. No backend modification and no 3D replacement.

### Source of truth, SHA-256 and tests

- [Source SHA-256 manifest](SHA256SUMS_P5_V026.txt): contains the 3 new assets and 2 independent E2E scripts.
- [Academy/Branco browser E2E run](https://github.com/devmirco/beway-infinity-factory/actions/runs/49528524318) — **32/32 PASS** in real Chromium mobile and desktop with synthetic A/B users; two accounts were deleted from staging D1, zero residuals.
- [PWA accessibility browser E2E run](https://github.com/devmirco/beway-infinity-factory/actions/runs/49528529735) — **13/13 PASS**, read-only offline/cache/privacy/accessibility tests.
- [Master progress / 405 sub-gates](../../docs/roadmap/BEWAY366_PROGRESS_V001.json): updated 87/405 = 21.5% documented partial evidence AFTER P5 QA (not completion). Do not count untested features.

### Release blockers

The backend Gemini v0.9.0 lacks real Academy/Quiz endpoints, question banks/75% server-side grading and Community moderation endpoints; media rights/hash, server receipt and positive 001→002 remain blocked; full GDPR export/delete, 8/5 backend key whitelist, PayPal sandbox provider verification, Hostinger restore/rollback and complete 81-module release gates are not yet verified.

**Scope:** staging only. Do not use these features to claim final MVP readiness.
