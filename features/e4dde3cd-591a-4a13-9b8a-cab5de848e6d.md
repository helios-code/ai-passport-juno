# e4dde3cd-591a-4a13-9b8a-cab5de848e6d

## Team : fullstack-lead (niwa)
## Branch : feat/passport-api (from main)
## Status : 🔵 SUBMITTED

## 1. Product Brief

### Acceptance Criteria
_(untyped ticket — no acceptance criteria)_

## 2. Root cause & decisions

# Passport API — consent-gated agent context (task e4dde3cd)

ROOT_CAUSE: The ego.ist demo needs a working backend for the "passport" concept — an app/agent must request specific user-context fields, the user consents PER-FIELD, only approved fields resolve into a scoped JSON, and every read/write lands in a signed, user-visible receipt. Without it the split-screen demo (Aria stylist, WITH passport vs WITHOUT/slurp) has no live behaviour to show. The passport is mocked (no public SDK), so this is an in-memory implementation built to the shared contract at `src/lib/contract.ts` (SSOT).

## Scope
Backend/API only (frontend is a separate lane). Delivered per contract v-final (e493d27):
- `src/lib/store.ts` — in-memory singleton (globalThis-pinned to survive dev hot-reload). Identity + 9 seed memory fields + seeded pending Aria request; getters/mutators + reset.
- `src/lib/passport.ts` — mock HMAC-SHA256 sign/verify for grants + receipts; id + duration→expiry helpers.
- 8 route handlers under `src/app/api/*`.

## Key decisions
- **Signature payloads exclude mutable status.** Grant `status` (active→expired/revoked) and receipt `entries` (grows on write) are excluded from / re-signed after mutation, so a legitimately consumed/updated artifact still verifies. Signing over a field that later mutates would make verify falsely fail.
- **Mock secret is intentional, not a leak.** `DEMO_SECRET` is a hardcoded mock signing key for the demo's tamper-evident *feel*; there is no real security boundary, no service key, no Supabase. The contract explicitly specifies a "fixed demo secret".
- **Determinism.** Seed data uses a fixed timestamp; runtime action timestamps are real (grant/receipt creation), which is expected. Flight/spend model from the abandoned v1 was fully discarded.
- **Per-field enforcement is server-side.** `approve` filters `approvedFields` to the subset the app actually requested and resolves ONLY those into scoped JSON + read receipts. Denied fields never appear in the scoped response (verified: `purchases.history` denial does not leak).
- **Consent-as-value.** `confirm-write` persists the value + `updatedAt` into the store, so a fresh request+approve in a NEW grant returns the updated value ("next session Aria already knows").
- **Slurp = the villain.** No consent, no scope, no receipt; returns all 9 fields incl. sensitive, `userNotified:false`, silent fan-out to `DEMO.slurpSharedWith`.

## Rejected alternatives
- **v1 spend-cap / flight-booking token model** (original dispatch) — abandoned by founder RECALAGE; contract rewritten to the consent-gated context model. Not carried forward.
- **Real crypto / DB** — out of scope; the passport is mocked and in-memory by design.

## Verification
`pnpm build` green. Full flow + negative cases verified via runtime round-trips: state/seed, per-field approve (3 of 4, denied field never leaks, 3 read entries), propose→confirm write (persists + write receipt entry), consent-as-value across a new grant, revoke (status flips, receipt intact), slurp villain shape, reset (re-seeds original value + pending request, clears grants/receipts), plus 404/409/400 error paths.

## 3. Files changed

```
.niwa-decision.md                                |  39 +++---
 features/e4dde3cd-591a-4a13-9b8a-cab5de848e6d.md |  64 +++++++++
 src/app/api/app/propose-write/route.ts           |  51 ++++++++
 src/app/api/app/request/route.ts                 |  53 ++++++++
 src/app/api/app/slurp/route.ts                   |  22 ++++
 src/app/api/demo/reset/route.ts                  |  12 ++
 src/app/api/passport/approve/route.ts            |  99 ++++++++++++++
 src/app/api/passport/confirm-write/route.ts      |  57 ++++++++
 src/app/api/passport/revoke/route.ts             |  28 ++++
 src/app/api/passport/state/route.ts              |  26 ++++
 src/lib/passport.ts                              |  77 +++++++++++
 src/lib/store.ts                                 | 158 +++++++++++++++++++++++
 12 files changed, 665 insertions(+), 21 deletions(-)
```

## 4. QA Log

### Round 1 — ✅ APPROVED by review-e4dde3cd-591a-4a13-9b8a-cab5de848e6d
major: grant expiry never enforced (status never flips to expired, no expiresAt check) so session/24h grants stay usable forever; minor: approvedFields not deduped

## 5. Timeline

- round 1 → **approve** (review-e4dde3cd-591a-4a13-9b8a-cab5de848e6d)

**Approve-with-findings (follow-up):** major: grant expiry never enforced (status never flips to expired, no expiresAt check) so session/24h grants stay usable forever; minor: approvedFields not deduped

- **warning** `src/app/api/app/propose-write/route.ts:25` — grant expiry never enforced — status never becomes 'expired' and no route compares expiresAt to now; a session/24h grant keeps minting proposals + receipt reads after expiry, breaking the time-boxed-key claim. Add an expiry guard (treat expiresAt < now as inactive).
- **notice** `src/app/api/passport/approve/route.ts:46` — approvedFields not deduped — duplicate paths in the body produce duplicate grant.approvedFields and duplicate receipt read entries. Dedup the filtered set.

---
_Auto-assembled by the niwa scribe from the Q&A gate. Task `e4dde3cd-591a-4a13-9b8a-cab5de848e6d`._
