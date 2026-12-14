# BEWAY 366 — P1 release gates

The user requires closure of the existing mobile-first PWA rather than any further visual redesign.

## Frozen 3D source of truth
Cloudflare Worker `beway366-pwa-mobius200` v0.21.0. All seven published byte SHA-256 values live in `protection/PROTECTED_LIVE_3D.json`. Their change must fail closed.

## Essential release checks
1. Authenticated session and server persistence; reopen without data loss.
2. Bifröst 366 nodes and N+1 unlock; Day 366 IL MARE; no dropdown on the 3D trail.
3. Truthful FATTO/NON_FATTO and required audio/video thresholds where applicable.
4. Life wheel 8 × 0..10, Maslow 5 × 0..10; never overwrite self-ratings with XP.
5. Diary isolation verified with two distinct identities.
6. GOD/Bussola/Digital Twin: explicit revocable consent; educational, non-clinical messaging.
7. Media bytes, hash and publication rights verified; unavailable media not presented as playable.
8. BEWAY366_INFINITY only, EUR 36 monthly / EUR 366 yearly; PayPal sandbox only.
9. Backend API v1.0.0 baseline; draft schemas never treated as approved.
10. Mobile PWA and accessibility tested; separate Cloudflare staging; backup and rollback.

## Current blockers
- Repository public. Import no proprietary source/asset until it is private.
- No current v0.21.0 canonical source tree imported in this repository.
- No confirmed real backend staging for integrated two-user P1.
- Cloudflare GitHub deployment credentials unavailable in this repository.
- GitHub Actions cannot generate product code without a code-producing agent/runtime.

Cloudflare ONE PLAY already performs a 15-minute server-side Cron monitor and stores its own evidence in D1. These GitHub Actions do not modify that Worker or production.
