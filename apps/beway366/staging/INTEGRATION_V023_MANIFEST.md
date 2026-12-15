# BEWAY 366 — P2 native route integration v0.23.0

**Version:** 2026-12-15. **Owner:** ChatGPT frontend/integration. **Environment:** Cloudflare staging only. **Release status:** VERIFICATO_BROWSER_P2_STAGING; 25/25 Chromium checks PASS, not production or positive N+1.

New Worker: `beway366-pwa-p2-v023-staging`. Routes:
- [OGGI](https://beway366-pwa-p2-v023-staging.crabbyeco.workers.dev/366/#oggi)
- [PERCORSO](https://beway366-pwa-p2-v023-staging.crabbyeco.workers.dev/366/#percorso)
- [GIORNO 001](https://beway366-pwa-p2-v023-staging.crabbyeco.workers.dev/366/#giorno/1)
- [DIARIO](https://beway366-pwa-p2-v023-staging.crabbyeco.workers.dev/366/#diario/1)

**Changes:** The 52 published parts from P1 v0.22.0 were copied to a new Worker. Only `index.html` and `sw.js` were updated to register `p2-native.mjs` and `p2-native.css`; the latter two are entirely new ChatGPT-owned assets. All 7 protected Bifröst/Tree assets were copied untouched. The Worker service binding `API` still connects to Gemini backend v0.9.0. No frontend or backend production modification, PayPal sandbox only.

**Behavior:** On OGGI, DASHBOARD and PROGRESSI read session and `GET /journey`; on PERCORSO a compact read-only server strip accompanies the original 3D without altering it; on GIORNO a server-backed action form sends FATTO/NON_FATTO evidence but does not award XP or unlock N+1; on DIARIO an inline online personal journal is provided, explicitly separate from the preexisting browser-local diary. All writes use same-origin HttpOnly session cookie + in-memory CSRF. Guest users see a sign-in card; media `pending_hash` remains blocked and no fake entitlement.

**SHA-256:** see `apps/beway366/staging/SHA256SUMS_P2_V023.txt`; source bytes verified against GitHub and local originals.

**Remaining blockers:** official media rights/hash, trustworthy playback receipt and positive 001→002 unlock, final approved OpenAPI, PayPal signed sandbox end-to-end, user privacy/DSAR policies, mobile physical WebGL QA, release gate and complete Hostinger bundle.

**QA:** [GitHub Actions P2 native browser integration run](https://github.com/devmirco/beway-infinity-factory/actions/runs/49519993841) 25/25 PASS. The initial QA runner failed on SPA hash-only navigation being treated as an HTTP response; this was corrected in the test only and re-executed successfully in [run 49520566452](https://github.com/devmirco/beway-infinity-factory/actions/runs/49520566452). Three synthetic test accounts cleaned from staging D1, residual 0.
