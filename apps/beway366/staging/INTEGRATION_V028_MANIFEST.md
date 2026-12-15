# BEWAY 366 INFINITY — P7 MULTISTREAM v0.28.0 staging integration

**Date:** 2026-12-15 Europe/Rome. **Owner:** ChatGPT frontend/integration. **Status:** STAGING ONLY; production `beway.life/366` untouched. **API:** Gemini v0.9.0, contract baseline v1.0.0, draft v1.2.0 PROPOSED.

**Cloudflare Worker:** `beway366-pwa-p7-v028-staging`, service binding `API` → `beway366-api-staging-v090`, existing staging D1. [366-day Sentiero](https://beway366-pwa-p7-v028-staging.crabbyeco.workers.dev/366/#sentiero), [Command palette in OGGI](https://beway366-pwa-p7-v028-staging.crabbyeco.workers.dev/366/#oggi), [Bifröst 3D](https://beway366-pwa-p7-v028-staging.crabbyeco.workers.dev/366/#percorso).

**Non-destructive integration:** P6 Worker v0.27.1 copied, 65 existing payloads preserved byte-identically EXCEPT `index.html` and public-only `sw.js` extended to precache three P7 assets. Added `a65 p7-sentiero.mjs`, `a66 p7-command.mjs`, `a67 p7-panels.css`. Total **68 payloads**. SW cache `beway366-mobile-v0280-p7-20261215`, strict allowlist, normalized query-versioned public static paths only, no API/media/authorization/range/non-GET caching. **Seven protected 3D assets unchanged.** No original source, Gemini backend, billing provider or production changes.

## Specialist stream A — 366-day sentiero

Source [p7-sentiero.mjs](p7-sentiero.mjs), hash in `SHA256SUMS_P7_V028.txt`. Route `#sentiero`, `#mappa-progressi`, `#tappe` with entry links on OGGI and PROGRESSI. GET `/366/api/v1/me` and GET `/366/api/v1/journey` (HttpOnly cookie, no-store, same-origin, 18s timeout). User's 366 days and 70 unique volumes / 7 branches ×10 are validated. Day 366 must be IL MARE and `is_extra_day:true`. Malformed /journey response fails closed. Guest 401 sees no private progress. Server-confirmed completed count, unlocked_max_day and official XP are displayed exclusively from returned state, with no inferred or fabricated completion. Row confirmation visible only when `server_confirmed === true`. Seven branch filters, day-status filter, 24-card pages, day-number deep link, no data POST or browser storage. 15 known day-volume conflicts clearly marked unresolved. No content/receipt/entitlement simulation.

## Specialist stream B — compact navigation

Source [p7-command.mjs](p7-command.mjs), 14 fixed real route targets and `#giorno/N` with validated range 1–366. Only a compact header control; native `<dialog>` with keyboard Ctrl/Cmd+K, Escape to close, focus returned to opener, enter-to-navigate, search in static titles only. No user/diary indexing, no telemetry, no localStorage; does not rewrite bottom navigation or 3D.

## Specialist stream C — browser QA and living manuals

- Read-only Chromium guest/fixture browser suite [p7-readonly-browser-e2e.mjs](../../scripts/p7-readonly-browser-e2e.mjs), fixture explicitly declared as mock; real Cloudflare site, 7 SHA-256 assets.
- Independent Chromium privacy/offline/accessibility [p7-pwa-a11y-browser-e2e.mjs](../../scripts/p7-pwa-a11y-browser-e2e.mjs), 375px, focus, reduced motion, public-only CacheStorage, actual offline reload and no cached API/media.
- Staging synthetic QA [p7-real-two-user-browser-e2e.mjs](../../scripts/p7-real-two-user-browser-e2e.mjs), **only one opt-in/one-shot workflow** creates two `@example.test` accounts on D1 staging; delete exact identities and child rows after the run. Does not grant paid access.
- Do not mark any QA PASS until actual Actions run and inspect artifacts.
- Paired P-015 (Sentiero) and P-016 (Command palette) technical/user manual pillars must be created with real QA evidence.

**Remaining release blockers:** verified media bytes/rights, 15 day-volume conflicts, positive media server receipt and 001→002, provider-signed PayPal sandbox, exact server whitelist 8/5, full DSAR, real community moderation, approved quiz 75%, Hostinger restore/rollback, screen readers and physical phones. No production deploy, no PayPal live, no 81/81 claim.
