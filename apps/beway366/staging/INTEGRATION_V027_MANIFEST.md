# BEWAY 366 — FAST-LANE P6 staging v0.27.1

**Date:** 2026-12-15 Europe/Rome. **Owner:** ChatGPT frontend/integration. **Status:** STAGING ONLY; production unchanged. **API:** Gemini v0.9.0, contract baseline v1.0.0 (v1.2.0-draft not approved).

**Cloudflare Worker:** `beway366-pwa-p6-v027-staging`, service binding `API` → `beway366-api-staging-v090`, existing staging D1. [Onboarding](https://beway366-pwa-p6-v027-staging.crabbyeco.workers.dev/366/#onboarding), [Pratiche 1%](https://beway366-pwa-p6-v027-staging.crabbyeco.workers.dev/366/#pratiche), [Bifröst 3D](https://beway366-pwa-p6-v027-staging.crabbyeco.workers.dev/366/#percorso).

**Non-destructive integration:** P5 Worker v0.26.0 copied with 62 existing assets unchanged except `index.html` and `sw.js` modified to import three newly authored ChatGPT frontend assets `a62 p6-onboarding.mjs`, `a63 p6-practices.mjs`, `a64 p6-panels.css`. Total 65 assets. **Patch v0.27.1:** only existing `sw.js` payload a46 changed (new cache `v0271`), to match immutable public static URL pathnames despite versioned query strings (`modules/app.js?v=...`) when offline. This preserves the strict API, media, non-GET and Authorization exclusions; full SW source [p6-public-sw.js](p6-public-sw.js) SHA-256 `45eda4c408262c407a26b1d858721d6348df1bb1376d43d4aa29eb482eab96fc`. Total 65 assets. Seven SHA-256-protected Bifröst/Tree assets were never modified. The production domain `beway.life/366`, canonical content and backend Gemini were not edited.

## Delivered modules

1. **Onboarding:** four public steps with actual navigation to Journey, Calendar, Diario, six practices and Branco. Account status fetched as read-only `GET /366/api/v1/me`, HttpOnly cookie and cache no-store; 401 is guest, malformed response/network failure is explicitly unverified. No user preference, password, entitlement, signup, or server write is produced. Mobile entry link on OGGI and PROFILO. This is **orientation**, not complete production enrollment/privacy consent.
2. **Pratiche 1%:** six already existing features linked without duplicating them: local `#obiettivi`, `#abitudini`, `#relazioni`, `#respiro`, plus `#ruota` and `#maslow` online staging. Filters Agire/Ascoltare/Osservare run in DOM memory only. Explicit separation of local storage and online server records, no new progress/XP, clinical claims, or data transfer.
3. **Accessibility/privacy:** isolated CSS `:focus-visible`, 44px touch targets, responsive 390px/375px and reduced-motion support. Service Worker precaches public P6 scripts and CSS only; API and media private-cache exclusions inherited. Main 3D not rewritten.

**Source SHA lock:** `SHA256SUMS_P6_V027.txt` records all six GitHub files. **QA:** independent read-only mobile/desktop [P6 functional browser E2E](https://github.com/devmirco/beway-infinity-factory/actions/workflows/p6-fastlane-e2e.yml) and privacy/offline/accessibility browser E2E. First functional Chromium 28/28 PASS, but the first offline reload suite revealed a genuine URL-query cache bug. Patched the SW on staging, isolated regression rerun pending. Do not mark the entire suite PASS until the new workflow completes; guest checks do not prove a real paid account or backend subscription.

**Release blockers:** no Gemini successor to V510, original media rights/hash, 15 day-volume mismatches, positive server media N+1, server 8/5 whitelist, quiz grading, real moderated community, PayPal sandbox signed lifecycle, full DSAR, real devices, Hostinger restore/rollback, 81-module release gates.

**Manuals:** write paired living P012/P013 technical/user guides after QA and record only partial evidence. No automatic production promotion.
