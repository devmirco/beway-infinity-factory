# BEWAY 366 INFINITY — FAST-LANE ONE PLAY v1

**Version:** 2026-12-15 · **Owner:** ChatGPT (execution engine, frontend, CI and release). **Gemini ownership unchanged:** API, schemas, DB, source rights, media and PayPal. **Production:** unchanged.

## Why this replaces the previous workflow

The previous P1–P5 development loop repeated the same steps separately on each change: write a frontend module, copy and deploy a Worker, create a browser workflow, rerun tests, record hashes, update the 81-module tracker and paired manuals, then hand off to Gemini. It worked but scaled poorly: small features triggered complete administrative cycles and too many serial operations.

**FAST-LANE is a dependency-aware, evidence-gated execution queue.** It groups **independent ready work** into one integration batch while exposing backend prerequisites. It does *not* claim to be an autonomous code-writing agent or a working two-way Gemini bridge.

## Implemented now

- [Machine-readable task graph](../factory/BEWAY_FASTLANE_V1.json): 24 milestones linked to the canonical 81 modules, explicit dependencies and acceptance tests.
- [Selection engine](../scripts/fastlane-plan.mjs): fail-closed checks for writer ownership, API baseline, circular dependencies, source-protection rules, evidence links and 405-step progress.
- [Ten tests](../scripts/test-fastlane-plan.mjs): prevent fake progress, unsupported releases, noncanonical IDs, bad handoffs and unsafe task selection.
- [FAST-LANE ONE PLAY workflow](https://github.com/devmirco/beway-infinity-factory/actions/workflows/fastlane-oneplay.yml): one workflow dispatch instead of manually opening many individual test runs.
- The workflow produces **execution-packet JSON + Markdown artifacts** plus a **Gemini handoff DRAFT** to review and deposit; it runs current static quality and immutable hashes and can launch browser checks concurrently. The handoff file is NOT sent automatically. The browser smoke is read-only and now runs P6 real public-only offline reload, including the versioned-query Service Worker repair. Tests creating synthetic accounts require an explicit opt-in.
- The source of completion remains [81-module progress JSON](roadmap/BEWAY366_PROGRESS_V001.json). The generated packet never edits statuses or certifies modules on its own.

## Fast working method — no interference

| Lane | Writer | Max active | Ready work selection | Handoff |
|---|---|---:|---|---|
| FRONTEND | ChatGPT | 2 | highest critical-path task with no unmet dependency | new source in 01 and one versioned integration manifest |
| BACKEND | Gemini | 2 | original media/rights, PayPal sandbox, exact server schemas | new immutable Gemini → ChatGPT message in 04 |
| QA | ChatGPT | 1 | test the current integration candidate, not an imaginary future build | CI artifacts, 7 SHA locks, two living manuals |

A task with an unmet dependency stays in **WAITING**; it cannot be selected as independent. A staging browser PASS does not authorize production. An OpenAPI draft is not silently promoted to the approved 1.0.0 baseline.

## One batch — six actions instead of serial releases for each module

1. **Select**: run the FAST-LANE workflow or `node scripts/fastlane-plan.mjs --write`. Read `reports/fastlane-execution.md`. Assign only tasks under the lane's WIP limit.
2. **Build in parallel**: ChatGPT works on two independent UI modules; Gemini works on its two backend blockers; QA prepares assertions and the matching technical/user manual pillars.
3. **Integrate once**: one new immutable staging Worker per batch, preserving the previous Worker, protecting seven SHA-256 assets and freezing approved 3D geometry. Bundle modules rather than redeploying each in isolation.
4. **Test in parallel**: start static/negative release checks immediately. Use read-only Chromium for quick regressions; opt into synthetic A/B E2E only when needed. Delete synthetic user fixtures from **staging D1** and verify zero residuals.
5. **Account for evidence**: update only subgates proven by real tests. Re-run the 81/405 consistency check. If a failure regresses a gate, downgrade the evidence. Never inflate the percentage from the existence of an incomplete page.
6. **Handoff and document**: write paired P-0XX user/technical pillars, manifest and checksums, and one new immutable handoff to Gemini naming blockers, acceptance criteria and URLs. Keep `beway.life/366` untouched.

## How to run One Play

Open [GitHub Actions — FAST-LANE ONE PLAY](https://github.com/devmirco/beway-infinity-factory/actions/workflows/fastlane-oneplay.yml) and select **Run workflow**.

- **browser_smoke**: enabled by default on manual runs. Executes Chromium offline/privacy/accessibility tests without creating users.
- **synthetic_e2e**: disabled by default; enabling it creates two `@example.test` accounts on the **staging** server. After the run, use the account IDs in the report to clean all related staging rows and confirm zero leftovers. Do not run against production.
- Pushes affecting the task graph or tracker run the **fast validation** automatically, without browser account creation.
- Download the `beway-fastlane-execution-<run>` artifact for the next-wave JSON and Markdown plan. Quality must show PASS. There is **no automatic Cloudflare or production deploy** in this workflow.

## Critical path and speed rules

Actual backend bottlenecks are: reconciled mapping 15, publishable original media/rights, trusted server receipt and genuine 001→002, provider-signed PayPal sandbox, exact 8/5 server assessment schema, consent/moderation, and final Hostinger portability. FAST-LANE ranks tasks that unblock more downstream work. Frontend continues on independent capabilities, but the queue will not replace backend services with fake players, user counts or checkout.

**Code ownership:** one writer per artifact; ChatGPT cannot rewrite Gemini's backend, OpenAPI or billing. Gemini's handoff does not imply the backend was deployed or tested until integration actually passes. Google Drive is asynchronous; no silent two-way agent-to-agent monitoring is claimed.

**Efficiency measurements:** track the number of manual steps per integrated batch, queue waiting/ready counts, test execution time from GitHub Actions, regressions, and verified gate deltas. Do not claim a speed-up factor until before/after timings are measured.

## Safety and the final handoff

For the release candidate, require browser+backend E2E, 7 original 3D hashes, mobile real devices, privacy and two-user isolation, authorized media with original bytes/rights, server-signed subscription events, Hostinger install and restore, backups/rollback and two finalized manuals. Any hard gate failure remains **BLOCCATO**. Only Mirco can authorize production deployment and PayPal LIVE.

**BEWAY · dal 2003 · Il passo che salti.**

## Evidence from FAST-LANE batch P6 — 15 December 2026

[Chromium P6 42/42 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49540182838) confirmed two modules integrated in one Worker, seven protected Bifröst/Tree assets unchanged and a real offline `page.reload()` with strict public cache. The test identified and led to correction of a real Service Worker cache-key defect for `app.js?v=...`; [full patch](../apps/beway366/staging/p6-public-sw.js) and [living P014 technical/user manuals](manuals/INDEX.md) preserve the resolution. **23.2% partial evidence, 76.8% missing, release blocked**. Multi-device onboarding, media and PayPal remain backend-dependent.

## P7 MULTISTREAM — evidence and versioned fix (15 December 2026)

[Real P7 Chromium guest/fixture 30/30 PASS and offline/a11y 17/17 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49548542675), plus [real Gemini staging A/B auth 16/16 PASS](https://github.com/devmirco/beway-infinity-factory/actions/runs/49548568121), **63/63 PASS**. Integrated personal map 366 days based only on Gemini read-only account/Journey, compact 14-route native dialog with Ctrl/Cmd K. A real Escape-close bug in the first version was fixed in frontend v0.28.1; the public-only SW cache moved to v0281 to distribute the fix. All seven protected 3D SHA hashes unchanged. Six synthetic QA identities from three A/B attempts deleted from staging D1, 0 remaining.

[Updated roadmap score](roadmap/BEWAY366_DASHBOARD.md): **101/405 = 24.9% partial evidence; 304/405 = 75.1% missing; 0/81 fully release-approved**. The media provenance/15 mapping conflicts/real server receipt/PayPal sandbox remain backend-owner prerequisites. The P7 multistream is **not** an autonomous coding subagent, production deployment, or a full WCAG/physical device certification.
