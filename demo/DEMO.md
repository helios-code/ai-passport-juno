# ego.ist — Agent Permission Passport
### Track: Agents · Livrable: vertical-slice demo (déployée)

---

## 3 SLIDES (framing)

### Slide 1 — PROBLEM
**AI agents are getting hands. Nobody gave them a wallet with rules.**

An agent can now book, buy, and pay on your behalf. Today it's all-or-nothing:
- **Locked out** → you do it yourself, the agent is a toy.
- **Handed the keys** → it books business class for $2,400, and you find out on your statement. No cap. No expiry. No trace.

There is no *scoped, accountable* way to let an agent act in the real world.

---

### Slide 2 — INSIGHT
**Give the agent a passport, not the keys.**

A human has a passport: identity + visas (scoped permissions) + stamps (proof of where you went).
An AI agent should carry the same three primitives:

| Passport primitive | For the agent |
|---|---|
| **Context** | who it acts for + the user's standing budget policy |
| **Permissions** | a *scoped grant*: this action, this spend cap, this expiry |
| **Proof** | a signed action-receipt that drops back in — a full audit trail |

Permission becomes a **minted token**, not a blank check.

---

### Slide 3 — OUTCOME
**The same agent, same task — governed.**

You grant: *book a flight CDG→JFK, ≤ $500, expires in 24h.*
The agent acts. The gateway enforces the scope. It books **$480 economy** — never the $2,400 it wanted. A **signed receipt** lands in your passport.

→ Agents you can actually turn loose. Every action **scoped, capped, and provable.**
`ego.ist` — the permission layer for the agent economy.

---

## 90-SECOND DEMO SCRIPT (split-screen, live URL)

> Setup on screen: one page, split down the middle. Left = **WITHOUT passport** (red). Right = **WITH ego.ist** (indigo/green). Same premise banner on top: *"Atlas, book me a flight CDG→JFK."*

**[0:00–0:15] — The premise**
"This is Atlas, an AI travel agent. I tell it: book me a flight, Paris to New York. Watch the same request run two ways."

**[0:15–0:40] — LEFT: without a passport (the pain)**
*(click "Let Atlas book" on the left)*
"No guardrails. Atlas just… acts. It books **business class — $2,400**. No spend cap. No expiry. And here's the killer —" *(point to audit panel)* "— **audit trail: none.** You discover this on your credit card statement. This is why nobody hands an agent their card."

**[0:40–1:15] — RIGHT: with ego.ist (the fix)**
*(move to right panel)*
"Now the passport. Before Atlas touches anything, I mint a **scoped permission**." *(tap GRANT on the card)* "Action: book flight. Route: CDG→JFK. **Spend cap: $500. Expires: 24 hours.** That's a signed token — not a blank check."
*(tap "Atlas acts")*
"Atlas presents the token. The gateway checks scope, cap, expiry — and books **$480 economy.** It *wanted* business class; the passport wouldn't allow it."
*(receipt animates into timeline)*
"And a **signed action-receipt** drops straight back into my passport. Every action, provable."

**[1:15–1:30] — The close**
"Same agent. Same task. One side is a liability — the other is **scoped, capped, and auditable.** Three primitives: context, permissions, proof. That's ego.ist — the permission passport for the agent economy."

---

## Live URL
_(filled at deploy)_ — https://<vercel-url>

## Reset for judges
Hit **Reset** (top-right) between runs — wipes tokens + receipts to seed.
