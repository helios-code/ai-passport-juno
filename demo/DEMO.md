# ego.ist — Consent-Gated Agent Context
### Track: Agents · Livrable: vertical-slice demo (déployée)
### Vertical: **Aria**, an AI personal stylist that needs to know you to dress you.

---

## 3 SLIDES (framing)

### Slide 1 — PROBLEM
**Every AI app needs to know you. Today you have two bad options.**

- **Cold-start** → the app re-quizzes you from zero. 12 questions before it's useful. You bounce.
- **Slurp** → you connect an account and it grabs *everything* — sizes, budget, birthday, card, employer — no scope, no purpose, no record.

There's no way to hand an app **just what it needs, for just long enough, with a receipt.**

---

### Slide 2 — INSIGHT
**Your context deserves a passport — with visas, not a master key.**

You own a namespaced memory (`style.*`, `profile.*`, `commerce.*`, `goals`, …). An app carries a passport that maps to three primitives:

| Primitive | What it means here |
|---|---|
| **Context** | your owned, namespaced memory — the source of truth |
| **Permissions** | a per-field consent grant: *these fields · this purpose · this duration* |
| **Proof** | a signed receipt of every field read and every write, visible to you |

Consent is **per-field and time-boxed** — the cap is *scope + duration*, not dollars.

---

### Slide 3 — OUTCOME
**Aria gets 3 fields for one session — and gives one thing back.**

You approve `style.preferences`, `profile.sizes`, `commerce.budget` — for *this session only*. Aria receives a scoped JSON `{style:"classic", size:"M", budget:"under $300"}`, styles the outfit, then **proposes one memory write** — *"prefers navy over black"* — which **you** confirm. A signed receipt logs all 3 reads + the 1 write.

→ Apps get useful context without the slurp. You get **scope, expiry, and proof.**
`ego.ist` — the consent layer for the agent economy.

---

## 90-SECOND DEMO SCRIPT (split-screen, live URL)

> On screen: one page, split. Left = **WITHOUT passport** (red). Right = **WITH ego.ist** (indigo/green). Premise banner on top: *"Aria wants to style you for Friday's dinner."*

**[0:00–0:12] — The premise**
"This is Aria, an AI stylist. To dress me well it needs to know me. Watch how it gets that today — versus with a passport."

**[0:12–0:40] — LEFT: without a passport (both failures)**
*(toggle 1: Cold-start)* "Option one: it knows nothing. So it quizzes me — **12 questions** before it does anything. I'm gone."
*(toggle 2: Slurp)* "Option two: I connect my account and it just **grabs everything** — my sizes and budget, sure, but also my **birthday, card, employer.** No purpose. No scope. **No receipt.** That's the deal every 'Connect account' button really is."

**[0:40–1:18] — RIGHT: with ego.ist**
*(a request card is waiting)* "Now the passport. Aria asks for exactly **three fields** — style preferences, sizes, budget — **purpose:** style my dinner outfit, **duration:** this session only."
*(approve per-field; deny then re-allow budget to show granularity)* "I approve **per field.** I could hold back my budget — my choice."
*(scoped JSON appears)* "Aria gets a **scoped JSON** — only what I approved. It styles the outfit."
*(write proposal appears)* "Then it gives something back: it proposes to remember **'prefers navy over black.'** Nothing is written until **I** confirm." *(confirm)*
*(receipt animates in)* "And here's the proof — a **signed receipt:** three reads, one write, all mine to see."

**[1:18–1:30] — The close**
"Same app, same goal. Left: re-quiz or over-share. Right: **three fields, one session, one write, full receipt.** Context, permissions, proof — that's ego.ist."

---

## Live URL
_(filled at deploy)_ — https://<vercel-url>

## Reset for judges
Hit **Reset** (top-right) between runs — clears requests/grants/writes/receipts to seed.
