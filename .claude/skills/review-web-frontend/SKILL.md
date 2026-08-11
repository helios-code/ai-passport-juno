---
name: review-web-frontend
description: Domain review gate for the ego.ist passport DEMO frontend — Next.js 15 App Router + React 19 + Tailwind 3, a single split-screen "WITH vs WITHOUT passport" pitch surface. Verifies the demo's narrative invariants (per-field refusal, denied-field-never-leaks, signed-receipt proof, slurp villain), the contract SSOT it builds to, and the live-robustness / React-state / a11y plumbing that keeps it from white-screening in front of an audience. Run on a diff touching src/ (components, app/, lib client code). High-signal, judgment-only — not what tsc/lint already catch.
paths: src/, src/components/, src/app/, src/lib/, tailwind.config.ts, next.config.mjs, postcss.config.mjs
---

# review-web-frontend — ego.ist passport demo frontend gate

This domain is **one thing**: a projector-facing, single-page **pitch demo**. Its product is the
*narrative* — a split screen where WITH ego.ist you approve fields one-by-one, deny the salary
(the money-shot), and hold a signed receipt; WITHOUT it the agent cold-starts (12-question intake)
or slurps everything (sensitive fields fan out silently, no receipt). React/Next/Tailwind are just
how that story renders. So the checklist leads with **narrative integrity**, then **the SSOT it
builds to**, then **the async/state plumbing that must never white-screen live**, and only trails
into a11y / Next idioms / styling.

Scope note: `paths` includes only the real frontend code under `src/`. `features/` and `demo/` are
markdown provenance/spec docs — a diff touching only those is NOT a frontend review target.

Ordered highest-weight first. Fix any ❌ before merge. State "N/A — <why>" for a section the diff
doesn't touch; don't skip one it does.

---

## 1 — Demo narrative invariants (the product; break one and the pitch is a lie)

These are semantic rules React/TS can't enforce for you. A refactor that keeps types green can still
put salary in the brief. Read the diff against each:

- **The denied field must never surface downstream.** The demo's whole claim is per-field control:
  the user refuses `profile.current_salary` and the receipt proves it was never read. Verify the
  scoped JSON, `junoBrief`, the receipt entries, and the "refused" list ALL derive from
  `grant.approvedFields` / `approvedFields` — never from `request.reads`. Because if any surface reads
  the *requested* set instead of the *approved* set, a denied-but-requested field leaks on screen and
  the money-shot becomes a bug. (Today `resolve()` filters by approved paths and `junoBrief` only
  reads `work.skills/history/target_role` — salary is structurally excluded. Keep it that way.)

- **The refusable field starts OFF.** `ApprovalGate` seeds `enabled` with
  `p !== DEMO.refusableField` so the deny is visible from the first frame with no presenter action.
  Any change that defaults it ON, or drives the initial toggle state from something other than
  `DEMO.refusableField`, silently kills the money-shot. Because the demo is run live and un-rehearsed —
  the visible-from-frame-one refusal is the point, not a toggle the presenter must remember.

- **"Beyond purpose" flag must track the actual refusable field, not a hardcode.** `isOverreach`
  keys off `DEMO.refusableField` (good). If you add a second overreach field or change the requested
  set, the warn styling and the deny must stay in sync with the same source of truth — a divergence
  shows a field the agent doesn't flag as overreach while the copy still says "1 field refused".
  Because two hardcodes drift; one SSOT doesn't.

- **The slurp panel must stay the villain.** `WithoutPanel` must render sensitive fields as sensitive
  (the `danger` tone + "sensitive" tag), show the silent downstream fan-out (`sharedWith`), and the
  "never notified · no receipt · no undo" line. Verify a change to the slurp response shape or seed
  data doesn't accidentally hide the sensitive count or the fan-out — that contrast IS the argument
  for the passport. A slurp that looks tidy proves nothing.

- **Receipt reads the approved reality, and revoke doesn't erase proof.** Receipt entries render
  read/write kind, path, value, signature, and `Verified` stamp; revoke flips status to strike-through
  but the receipt stays visible. Because the "proof primitive = control" story needs the receipt to
  survive revocation — a revoke that unmounts the receipt destroys the evidence the demo just promised
  was permanent.

## 2 — Contract SSOT & dotted-path correctness (silent-undefined class)

Frontend builds to `src/lib/contract.ts` (shared with the backend lane). The dangerous defects here
are the ones the compiler *can't* see, because field paths are plain strings:

- **A mistyped dotted path is valid TypeScript and fails silently.** `resolve()`, `labelFor()`,
  `LABELS`, `junoBrief`'s `scoped["work.skills"]`, and `DEMO.app.reads` all key off string literals
  like `"work.history"`. A typo returns `undefined` → renders `"—"` or an empty clause, no error.
  When you add/rename a field, grep every literal user of that path (`git grep '"work\.'` etc.) and
  confirm `LABELS` has an entry — an unlabeled path falls through `labelFor` to the raw dotted string
  on screen. Because "it compiled" is not "it resolved" when the key space is stringly-typed.

- **Don't re-shape a contract type frontend-side.** The types in `contract.ts` are the seam with the
  backend. If a component needs a field the contract doesn't have, the fix is a contract change (SSOT),
  not a local `as` cast or an inline widened type. Because a client-only cast makes the real `/api`
  response and the mock silently disagree with what the component assumes, and the break only shows
  when the real backend is wired.

- **Mock and real must return the same shape.** `src/lib/api.ts` swaps `mock.*` for `/api/*` behind a
  sticky probe. Any new call or changed response must be mirrored in `src/lib/mock.ts` with an
  identical shape — the demo runs on the mock whenever the backend isn't up. Because a field that
  exists only in the real branch renders fine in dev-with-backend and `undefined` in every
  mock-fallback run (which is most live demos).

## 3 — Live robustness: never white-screen in front of an audience

This is a demo that gets run live; a thrown render or a stuck spinner is a worst-case failure. Real
gaps exist in the current code — hold the line here:

- **Check `res.ok` before `res.json()` on the real path.** `api.getState()` (real branch) does
  `fetch(...)` then `res.json()` with no status check, unlike the probe which checks `res.ok`. A 500
  from the backend yields a parse throw or a garbage object straight into `setState` → broken render.
  Every real-branch fetch that parses JSON must gate on `res.ok` (as `post()` already does) and fall
  back or surface an error. Because the mock probe passing once doesn't guarantee later calls succeed.

- **Every `refresh()` / mutation caller needs a failure path.** `page.tsx` sets state only on success;
  if `getState()` rejects, the page is pinned on "loading passport…" forever with no recovery. A
  fetch that can reject needs a catch that renders a visible error state (or a retry), not an
  unhandled rejection. Because "infinite spinner, no reason shown" is indistinguishable from a hang
  on stage — worse than an honest error card.

- **Guard against double-submit and stale writes.** Mutations gate on `pending.{approve,write,revoke}`
  and refetch full state after — good; preserve it. When you add an async action, gate its trigger on
  a pending flag and refetch (or reconcile) after, so a double-tap can't mint two grants or fire two
  writes. Because the actions are irreversible-ish demo state and a rapid presenter click is exactly
  the input this gets in the wild.

- **`useEffect` fetch-on-mount must not setState after a race.** The mount effect is fine today
  (single fetch, empty-ish deps). If you add effects that fetch on changing deps, add a cleanup /
  cancellation guard so a stale response can't overwrite fresh state (React 19 still lets a late
  `setState` land after a newer one). Because out-of-order responses render the wrong beat of the
  narrative — subtle, intermittent, and impossible to reproduce on demand.

## 4 — React state & rendering correctness

- **Derived state stays derived, not duplicated into `useState`.** `scoped`, `refused`,
  `approvedFields`, `writeAccepted` are all computed from props/state on render (some via `useMemo`).
  Don't copy server/prop data into local state that can then go stale. Because a `useState` seeded
  once from a prop won't update when the prop does — the classic "why is the panel showing last
  session's grant" bug.

- **`useMemo` deps must name every input.** `scoped = useMemo(resolve(...), [memory, approvedFields.join(",")])`
  stringifies the array deliberately (array identity churns each render). When you add a memo, list
  real inputs and prefer a stable primitive dep over an array/object reference. Because a missing dep
  serves a stale value and an unstable ref defeats the memo — both silent.

- **List keys must be stable identity, not just index, where order can change.** `GrabbedRow` keys on
  `f.path` (correct). Receipt entries currently key on index — acceptable ONLY because that list is
  append-only and never reordered/filtered in place. If you make any list reorderable, sortable, or
  filter-in-place, switch to a stable id. Because index keys on a mutating list reattach state to the
  wrong row (wrong animation, wrong value).

## 5 — Accessibility & motion (interactive controls + a projector audience)

The interactive core is already keyboard/SR-shaped (`role="switch"`+`aria-checked`, `role="tablist"`
/`tab`+`aria-selected`, `aria-label` on icon-only controls, `aria-hidden` on decorative marks). Guard
that, plus the two real gaps:

- **State must never be signaled by color alone.** WITH=indigo/green, WITHOUT=red is the whole visual
  argument, but each state also carries text/label ("refused — stays private", "beyond purpose",
  "sensitive", strike-through). Keep a non-color cue on every status you add. Because a color-blind
  viewer (or a bad projector) otherwise can't tell approved from refused — and that distinction is the
  literal message.

- **Honor `prefers-reduced-motion`.** `rise-in`, `receipt-in`, `pulse-soft` and the staggered
  `animationDelay` rows run unconditionally; there's no reduced-motion guard in `globals.css` /
  tailwind config. Add a `@media (prefers-reduced-motion: reduce)` that neutralizes them. Because
  motion-sensitive viewers get no escape hatch, and a room full of stagger-animated rows is exactly
  the vestibular trigger the media query exists for. (jsx-a11y lint does NOT catch this.)

- **Custom controls keep a visible focus state.** The rounded buttons/switch/tabs style hover and
  active but rely on the UA default focus ring; verify keyboard focus is actually visible on this dark
  ground (add `focus-visible:` if it isn't). Because a keyboard user tabbing the approval gate live
  must see where they are — invisible focus on a demo is a silent a11y regression.

## 6 — Next.js App Router idioms (boundary + client-only leakage)

- **Push `"use client"` toward the leaves.** Every component here — including `page.tsx` — is a client
  component, so the whole tree (and its data-fetch) ships to the browser and nothing renders
  server-side (first paint is "loading passport…"). For this fetch-driven demo that's a defensible
  choice, but when you ADD a component, default it to a server component and only mark the interactive
  leaf `"use client"`. Because the well-drawn boundary is the *minimum* client surface that satisfies
  interactivity — widening it by habit grows the bundle and forfeits SSR for no reason.

- **No secret or server-only value crosses into client code / `NEXT_PUBLIC_*`.** This demo is mock/
  in-memory with a deliberately fake `DEMO_SECRET` on the server side — fine. But any real key, token,
  or server-only import pulled into a `"use client"` module (or exposed via `NEXT_PUBLIC_`) ships to
  the browser. Because the client bundle is world-readable; "it's just a demo" stops being true the
  moment a real integration lands.

- **Deterministic render for a shared/projector context.** `shortTime()` uses local `getHours()/
  getMinutes()`, and seed data uses a fixed timestamp with stable JSON key order — all for projector
  legibility and reproducibility. Keep new rendered dates/numbers deterministic (or explicitly
  client-only), and never introduce a value that would differ server↔client if a component later moves
  to the server. Because a locale/timezone-dependent render is both a hydration-mismatch risk and a
  "the demo looked different on the conference laptop" bug.

## 7 — Tailwind / design-token consistency (lowest weight)

- **Use the semantic tokens, not raw hex/rgba, for the WITH/WITHOUT palette.** `tailwind.config.ts`
  defines `passport`/`grant`/`danger`/`warn` and their `-soft` variants precisely so the two-sided
  argument stays consistent. New color usage should reference a token; a few `bg-[rgba(251,191,36,…)]`
  arbitrary values already exist for warn tints — don't add more, promote a token if you need a new
  shade. Because ad-hoc hex drifts the WITH/WITHOUT color language that carries the entire visual
  message, and only a token keeps both panels honest.

---

## What this gate deliberately does NOT check (tooling owns it)

Don't spend a reviewer's judgment on what a machine already blocks:
- **Type errors, missing props, wrong shapes** → `tsc` / `next build`.
- **Unused vars, import order, formatting, basic jsx-a11y (missing `alt`, `aria-*` typos)** →
  `next lint` / ESLint. (Semantic a11y — color-only signaling, reduced-motion, focus visibility — is
  NOT caught mechanically; that's why §5 keeps it.)
- **Real secret values committed** → secret scanner. (§6's client-leak check is an *architecture*
  judgment — a real token in a `"use client"` file — not a raw-string scan.)

## Verdict (one line for the PR body)
- **✅ ship** — narrative invariants hold, builds to contract SSOT, no white-screen path, a11y/motion intact.
- **⚠️ ship-with-note** — minor/pre-existing issue noted (e.g. an existing index-key on a stable list).
- **❌ fix** — a real finding (denied-field leak, unchecked `res.ok`, stuck-loading path, broken slurp contrast); fix + re-check that section.

One pass. Fix real findings, ship. Nitpicks a linter would catch stay silent.
