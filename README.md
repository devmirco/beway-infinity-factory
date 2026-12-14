# BEWAY 366 INFINITY — integration control

**Repository status:** Public bootstrap only. The canonical BEWAY 366 source, book/media assets, diary data, and backend configuration are deliberately **not published here**. This repository must become **private** before importing proprietary application code.

## Mission
Close the existing mobile-first PWA at `beway.life/366` without visual redesign. Scope: authenticated session, Bifrost 366 steps, truthful FATTO / NON_FATTO and N+1 unlock, life wheel 0–10, Maslow 0–10, private diary, consent-revocable educational GOD/Bussola/Twin, media fail-closed, and one subscription product (`BEWAY366_INFINITY`: EUR 36/month or EUR 366/year).

## Immutable approved 3D visuals
Current deployed visual authority: [Cloudflare BEWAY366 v0.21.0](https://beway366-pwa-mobius200.crabbyeco.workers.dev/366/).

Seven exact **SHA-256** checksums in `protection/PROTECTED_LIVE_3D.json` protect the approved Bifrost/Mobius and 3D tree assets and source. Any mismatch **FAILS**. Replacing the visuals with a generic image, older v0.18 source, or regenerated model is prohibited.

## Automation (available without model APIs)
- `ci-quality.yml`: syntax and guard checks on pushes/PRs; no deploy.
- `regression-watch.yml`: scheduled verification of the deployed PWA and its immutable 3D hashes; open one deduplicated issue for actual regressions.
- `published-snapshot.yml`: periodically archive **hash reports only**, never copyrighted model/media files in this public repository.
- `staging-release.yml`: deployment gate only; **blocks all deployment** while this repo is public, until current v0.21 source is reconciled, tests pass, and private Cloudflare credentials are configured.

Cloudflare ONE PLAY already has a separate Cron every 15 minutes; the existing Cloudflare Worker, staging, and `beway.life/366` are never modified by GitHub workflows in this bootstrap.

**Limits:** GitHub Actions and Cloudflare Cron do not independently awaken this ChatGPT conversation or generate new product code. Actual development and backend integration require valid source, contracts, implementation work, tests and explicit evidence.

**Baseline contract:** v1.0.0. Newer drafts remain unapproved until integrated verification.

BEWAY · dal 2003 · Il passo che salti.
