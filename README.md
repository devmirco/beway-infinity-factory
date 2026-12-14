# BEWAY 366 INFINITY — integration control

**Repository status:** Public bootstrap only. The canonical BEWAY 366 source, book/media assets, diary data, and backend configuration are deliberately **not published here**. The repository remains **public** by decision of the project owner. Only source and assets explicitly approved for public distribution may be committed; private code, personal data and restricted media must stay out.

## Mission
Close the existing mobile-first PWA at `beway.life/366` without visual redesign. Scope: authenticated session, Bifrost 366 steps, truthful FATTO / NON_FATTO and N+1 unlock, life wheel 0–10, Maslow 0–10, private diary, consent-revocable educational GOD/Bussola/Twin, media fail-closed, and one subscription product (`BEWAY366_INFINITY`: EUR 36/month or EUR 366/year).

## Immutable approved 3D visuals
Current deployed visual authority: [Cloudflare BEWAY366 v0.21.0](https://beway366-pwa-mobius200.crabbyeco.workers.dev/366/).

Seven exact **SHA-256** checksums in `protection/PROTECTED_LIVE_3D.json` protect the approved Bifrost/Mobius and 3D tree assets and source. Any mismatch **FAILS**. Replacing the visuals with a generic image, older v0.18 source, or regenerated model is prohibited.

## Active automation (no model APIs)
- **Cloudflare ONE PLAY:** a Cron Trigger every 15 minutes runs 11 health and integrity checks and records D1 evidence. The latest verified 10/11 score means 10 PASS and **one real backend staging blocker**, not an app release PASS.
- **`ci-quality.yml`:** GitHub push/PR checks syntax, immutable 3D lock structure and negative tests of the release gates.
- **`regression-watch.yml`:** GitHub at minute 37 each hour and on relevant commits verifies seven published 3D SHA-256 hashes, live PWA and 366-day public calendar/Journey metadata. Opens one deduplicated Issue for regressions.
- **`published-snapshot.yml`:** GitHub at minute 07 each hour and on relevant commits stores verification reports only, not proprietary media.
- **`factory-watch.yml`:** GitHub at minute 53 each hour and on relevant commits cross-checks the Cloudflare Cron's freshness and flags unexpected failures. The known backend staging blocker remains visibly documented.
- **`staging-release.yml`:** a fail-closed staging gate. Public publication requires a reviewed source-rights manifest and actually verified backend, privacy, media and mobile tests; no production deployment.

**Do not confuse automatic tests with autonomous code creation.** GitHub Actions and Cloudflare Cron can detect regressions and execute predefined procedures; they cannot awaken this ChatGPT session to write new product code.
**Limits:** GitHub Actions and Cloudflare Cron do not independently awaken this ChatGPT conversation or generate new product code. Actual development and backend integration require valid source, contracts, implementation work, tests and explicit evidence.

**Baseline contract:** v1.0.0. Newer drafts remain unapproved until integrated verification.

BEWAY · dal 2003 · Il passo che salti.
