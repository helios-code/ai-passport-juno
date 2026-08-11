"use client";

import { useMemo, useState } from "react";
import {
  DEMO,
  type AccessReceipt,
  type AccessRequest,
  type ContextGrant,
  type Duration,
  type MemoryField,
  type PassportStateResponse,
  type WriteProposal,
} from "@/lib/contract";
import {
  durationLabel,
  isOverreach,
  labelFor,
  namespaceOf,
  prettyJson,
  shortTime,
} from "@/lib/format";
import { Button, Code, PrimitiveTag, SectionLabel, Switch } from "./ui";

function resolve(memory: MemoryField[], paths: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const p of paths) {
    const f = memory.find((m) => m.path === p);
    if (f) out[p] = f.value;
  }
  return out;
}

// Juno's brief to the hiring team — built ONLY from the fields the user shared.
// Salary never appears here: it is the beyond-purpose field the user refuses.
function junoBrief(scoped: Record<string, string>): string {
  const skills = scoped["work.skills"];
  const history = scoped["work.history"];
  const role = scoped["goals.target_role"];
  const clauses: string[] = [];
  if (skills) clauses.push(`strong on ${skills}`);
  if (history) clauses.push(history);
  const lead = clauses.length ? clauses.join(", ") : "built from exactly what you chose to share";
  const aim = role ? `, targeting ${role}` : "";
  return `Brief to the hiring team: ${lead}${aim}.`;
}

// A quiet, emoji-free identity mark for the agent — replaces the old icon box.
function Monogram({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const box =
    size === "lg" ? "h-12 w-12 text-base" : size === "sm" ? "h-8 w-8 text-[11px]" : "h-9 w-9 text-xs";
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-xl border border-passport/30 bg-passport-soft font-mono font-bold uppercase tracking-[0.14em] text-passport ${box}`}
    >
      JN
    </span>
  );
}

// -------------------------------------------------------------------- gate ---

function ApprovalGate({
  request,
  memory,
  onApprove,
  busy,
}: {
  request: AccessRequest;
  memory: MemoryField[];
  onApprove: (fields: string[], duration: Duration) => void;
  busy: boolean;
}) {
  // The refusable field starts OFF so the deny is visible on screen from the
  // first frame (the money-shot) — no reliance on the presenter toggling it.
  const [enabled, setEnabled] = useState<Record<string, boolean>>(
    Object.fromEntries(request.reads.map((p) => [p, p !== DEMO.refusableField])),
  );
  const [duration, setDuration] = useState<Duration>(request.duration);

  const approvedFields = request.reads.filter((p) => enabled[p]);
  const scoped = useMemo(() => resolve(memory, approvedFields), [memory, approvedFields.join(",")]);
  const refusedCount = request.reads.length - approvedFields.length;

  return (
    <div className="animate-rise-in flex flex-col gap-5">
      {/* app identity + purpose */}
      <div className="card flex items-start gap-4 rounded-2xl p-5">
        <Monogram size="lg" />
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-fg">{request.appName}</h3>
            <span className="rounded-full border border-hairline px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-faint">
              wants access
            </span>
          </div>
          <p className="text-[15px] leading-snug text-muted">{request.purpose}</p>
        </div>
      </div>

      {/* per-field toggles — the hero interaction */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <SectionLabel>Approve field by field</SectionLabel>
          <span className="font-mono text-[11px] text-faint">
            {approvedFields.length}/{request.reads.length} sharing
          </span>
        </div>
        {request.reads.map((path) => {
          const on = enabled[path];
          const over = isOverreach(path);
          const value = memory.find((m) => m.path === path)?.value ?? "—";
          return (
            <div
              key={path}
              className={`flex items-center justify-between gap-4 rounded-xl border p-4 transition-all ${
                on
                  ? over
                    ? "border-warn/40 bg-[rgba(251,191,36,0.06)]"
                    : "border-passport/30 bg-passport-soft"
                  : "border-hairline bg-white/[0.02]"
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-faint">
                    {namespaceOf(path)}
                  </span>
                  <span
                    className={`text-[15px] font-semibold ${
                      on ? "text-fg" : "text-faint line-through"
                    }`}
                  >
                    {labelFor(path)}
                  </span>
                  {over && (
                    <span className="rounded border border-warn/50 bg-[rgba(251,191,36,0.12)] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-warn">
                      beyond purpose
                    </span>
                  )}
                </div>
                <p className={`truncate text-sm ${on ? "text-muted" : "text-faint line-through"}`}>
                  {on ? value : "refused — stays private"}
                </p>
              </div>
              <Switch
                checked={on}
                onChange={(v) => setEnabled((e) => ({ ...e, [path]: v }))}
                label={`Share ${labelFor(path)}`}
                tone={over ? "danger" : "passport"}
              />
            </div>
          );
        })}
        {refusedCount > 0 && (
          <p className="px-1 text-sm font-medium text-warn">
            {refusedCount} field{refusedCount > 1 ? "s" : ""} refused — never leaves your passport.
          </p>
        )}
      </div>

      {/* duration + live scope preview */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <SectionLabel>Duration</SectionLabel>
          <div className="inline-flex rounded-xl border border-hairline bg-black/30 p-1">
            {(["session", "24h", "persistent"] as Duration[]).map((d) => (
              <button
                key={d}
                onClick={() => setDuration(d)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  duration === d ? "bg-passport/20 text-passport" : "text-muted hover:text-fg"
                }`}
              >
                {durationLabel(d)}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <SectionLabel>Scope returned to {request.appName}</SectionLabel>
          <Code className="!p-3 text-[12px]">{prettyJson(scoped)}</Code>
        </div>
      </div>

      <Button
        variant="grant"
        full
        busy={busy}
        disabled={approvedFields.length === 0}
        onClick={() => onApprove(approvedFields, duration)}
      >
        Approve {approvedFields.length} field{approvedFields.length === 1 ? "" : "s"} · {durationLabel(duration)}
      </Button>
    </div>
  );
}

// --------------------------------------------------------------- receipt ---

function ReceiptArtifact({
  receipt,
  grant,
  onRevoke,
  revoking,
}: {
  receipt: AccessReceipt;
  grant: ContextGrant | undefined;
  onRevoke: () => void;
  revoking: boolean;
}) {
  const revoked = grant?.status === "revoked";
  const reads = receipt.entries.filter((e) => e.kind === "read");
  const writes = receipt.entries.filter((e) => e.kind === "write");
  return (
    <div className="animate-receipt-in overflow-hidden rounded-2xl border border-grant/40 bg-grant-soft/40">
      {/* ticket header */}
      <div className="flex items-center justify-between gap-3 border-b border-dashed border-grant/40 bg-black/20 px-5 py-4">
        <div className="flex items-center gap-3">
          <Monogram />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-fg">{receipt.appName}</span>
              <PrimitiveTag kind="proof" />
            </div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-grant">
              signed access receipt
            </span>
          </div>
        </div>
        <span
          className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
            revoked
              ? "border-danger/50 bg-danger-soft text-danger"
              : "border-grant/50 bg-grant-soft text-grant"
          }`}
        >
          {revoked ? "revoked" : durationLabel(receipt.duration)}
        </span>
      </div>

      {/* human sentence */}
      <div className="border-b border-hairline px-5 py-4">
        <p className={`text-[15px] leading-relaxed ${revoked ? "text-faint line-through" : "text-fg"}`}>
          <span className="font-semibold">{receipt.appName}</span> read{" "}
          <span className="font-semibold text-grant">{reads.length} fields</span> once on{" "}
          {shortTime(receipt.createdAt)} to <span className="italic">{receipt.purpose.toLowerCase()}</span>,{" "}
          {durationLabel(receipt.duration)}
          {writes.length > 0 && (
            <>
              , and wrote back <span className="font-semibold text-grant">1 note you approved</span>
            </>
          )}
          .
        </p>
      </div>

      {/* line items */}
      <ul className="divide-y divide-hairline">
        {receipt.entries.map((e, i) => (
          <li key={i} className="flex items-center justify-between gap-3 px-5 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
                  e.kind === "write"
                    ? "bg-passport-soft text-passport"
                    : "bg-grant-soft text-grant"
                }`}
              >
                {e.kind}
              </span>
              <span className="truncate text-sm text-fg">{labelFor(e.path)}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="truncate font-mono text-[12px] text-muted">{e.value}</span>
              <span className="font-mono text-[11px] text-faint">{shortTime(e.timestamp)}</span>
            </div>
          </li>
        ))}
      </ul>

      {/* signature + revoke */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-grant/40 bg-black/20 px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0">
            <span className="font-mono text-[10px] uppercase tracking-wider text-faint">signature</span>
            <p className="truncate font-mono text-[12px] text-grant">{receipt.signature}</p>
          </div>
          {!revoked && (
            <span className="shrink-0 -rotate-6 select-none rounded-md border-2 border-grant/70 px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-grant">
              Verified
            </span>
          )}
        </div>
        <Button variant="ghost" onClick={onRevoke} busy={revoking} disabled={revoked}>
          {revoked ? "Revoked" : "Revoke access"}
        </Button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------ next session ---

function NextSessionPreview({ memory }: { memory: MemoryField[] }) {
  const scoped = resolve(memory, [...DEMO.app.reads]);
  return (
    <div className="animate-rise-in space-y-3 rounded-2xl border border-passport/30 bg-passport-soft/50 p-5">
      <div className="flex items-center gap-2.5">
        <Monogram size="sm" />
        <SectionLabel tone="passport">Next session · consent compounds</SectionLabel>
      </div>
      <p className="text-[15px] leading-relaxed text-muted">
        Re-open {DEMO.app.appName} tomorrow. It asks once, you approve, and the scope it
        receives <span className="font-semibold text-fg">already carries what you taught it</span> —
        no re-intake, no slurp. Consent makes the agent smarter, not more annoying.
      </p>
      <Code className="!p-3 text-[12px]">{prettyJson(scoped)}</Code>
    </div>
  );
}

// ------------------------------------------------------------------ panel ---

export function WithPanel({
  state,
  onApprove,
  onConfirmWrite,
  onRevoke,
  pending,
}: {
  state: PassportStateResponse;
  onApprove: (fields: string[], duration: Duration) => void;
  onConfirmWrite: (accept: boolean) => void;
  onRevoke: (grantId: string) => void;
  pending: { approve: boolean; write: boolean; revoke: boolean };
}) {
  const request = state.requests.find((r) => r.appId === DEMO.app.appId) ?? state.requests[0];
  const grant = state.grants.find((g) => g.appId === DEMO.app.appId) ?? state.grants[0];
  const proposal: WriteProposal | undefined = state.proposals[0];
  const receipt: AccessReceipt | undefined = state.receipts.find((r) => r.grantId === grant?.grantId);
  const scoped = grant ? resolve(state.memory, grant.approvedFields) : {};
  const refused = request ? request.reads.filter((p) => !grant?.approvedFields.includes(p)) : [];
  const writeAccepted = proposal?.status === "accepted";

  return (
    <section
      aria-label="With ego.ist"
      className="relative flex h-full flex-col gap-6 border-t-2 border-passport/60 p-6 md:p-8"
    >
      <header className="space-y-3">
        <SectionLabel tone="passport">With ego.ist</SectionLabel>
        <h2 className="text-balance text-3xl font-bold tracking-tightest text-fg md:text-4xl">
          You grant <span className="text-passport">exactly what fits</span> — and hold the receipt.
        </h2>
      </header>

      {/* BEAT 1: approval gate */}
      {request && request.status === "pending" && (
        <ApprovalGate
          request={request}
          memory={state.memory}
          onApprove={onApprove}
          busy={pending.approve}
        />
      )}

      {/* BEAT 2: granted -> scoped + brief + propose write */}
      {grant && (
        <div className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <PrimitiveTag kind="permissions" />
                <span className="font-mono text-[11px] text-faint">
                  {grant.approvedFields.length} shared · {refused.length} refused
                </span>
              </div>
              <Code className="!p-3 text-[12px]">{prettyJson(scoped)}</Code>
              {refused.length > 0 && (
                <p className="text-xs text-warn">
                  Refused: {refused.map(labelFor).join(", ")} — Juno never saw it.
                </p>
              )}
            </div>
            <div className="card space-y-2 rounded-2xl p-4">
              <div className="flex items-center gap-2.5">
                <Monogram size="sm" />
                <span className="text-sm font-semibold text-fg">Juno&apos;s brief</span>
              </div>
              <p className="text-[15px] leading-relaxed text-muted">{junoBrief(scoped)}</p>
            </div>
          </div>

          {/* proposed write */}
          {proposal && (
            <div
              className={`space-y-3 rounded-2xl border p-5 transition-colors ${
                writeAccepted
                  ? "border-grant/40 bg-grant-soft/40"
                  : proposal.status === "rejected"
                    ? "border-hairline bg-white/[0.02]"
                    : "border-passport/40 bg-passport-soft"
              }`}
            >
              <div className="flex items-center gap-2">
                <PrimitiveTag kind="context" />
                <span className="text-sm font-semibold text-fg">Juno wants to remember something</span>
              </div>
              <p className="text-[15px] text-muted">
                “<span className="font-semibold text-fg">{proposal.value}</span>” —{" "}
                {proposal.rationale}
              </p>
              {proposal.status === "pending" ? (
                <div className="flex flex-wrap gap-3">
                  <Button variant="grant" busy={pending.write} onClick={() => onConfirmWrite(true)}>
                    Save to my passport
                  </Button>
                  <Button variant="ghost" disabled={pending.write} onClick={() => onConfirmWrite(false)}>
                    No thanks
                  </Button>
                </div>
              ) : (
                <p className={`font-mono text-xs uppercase tracking-wider ${writeAccepted ? "text-grant" : "text-faint"}`}>
                  {writeAccepted ? "saved — you own this memory" : "declined — nothing written"}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* BEAT 3: receipt artifact */}
      {receipt && (
        <div className="space-y-3">
          <SectionLabel>The proof — every read & write, signed</SectionLabel>
          <ReceiptArtifact
            receipt={receipt}
            grant={grant}
            onRevoke={() => grant && onRevoke(grant.grantId)}
            revoking={pending.revoke}
          />
        </div>
      )}

      {/* PAYOFF: consent = value */}
      {writeAccepted && <NextSessionPreview memory={state.memory} />}
    </section>
  );
}
