"use client";

import { useState } from "react";
import { type MemoryField, type SlurpResponse } from "@/lib/contract";
import { labelFor, namespaceOf } from "@/lib/format";
import { Button, Dot, SectionLabel } from "./ui";

type Mode = "cold" | "slurp";

// The cold-start interrogation: with no shared context, the agent re-asks
// everything a recruiter would — twelve questions before it can act.
const QUIZ = [
  "Current title?",
  "Years of experience?",
  "Primary tech stack?",
  "Current employer?",
  "Current salary?",
  "Target role?",
  "Notice period?",
  "Open to relocation?",
  "Willing to travel?",
  "Reason for leaving?",
  "References available?",
  "Expected salary?",
];

function GrabbedRow({ field, index }: { field: MemoryField; index: number }) {
  const sensitive = field.sensitivity === "sensitive";
  return (
    <li
      className="animate-rise-in flex items-center justify-between gap-3 border-b border-white/5 px-4 py-2.5"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <Dot tone={sensitive ? "danger" : "muted"} />
        <span className="font-mono text-[11px] uppercase tracking-wider text-faint">
          {namespaceOf(field.path)}
        </span>
        <span className="truncate text-sm text-fg">{labelFor(field.path)}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className={`truncate font-mono text-[13px] ${sensitive ? "text-danger" : "text-muted"}`}>
          {field.value}
        </span>
        {sensitive && (
          <span className="rounded border border-danger/40 bg-danger-soft px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-danger">
            sensitive
          </span>
        )}
      </div>
    </li>
  );
}

export function WithoutPanel({
  onSlurp,
}: {
  onSlurp: () => Promise<SlurpResponse>;
}) {
  const [mode, setMode] = useState<Mode>("cold");
  const [slurp, setSlurp] = useState<SlurpResponse | null>(null);
  const [busy, setBusy] = useState(false);

  async function runSlurp() {
    setBusy(true);
    try {
      setSlurp(await onSlurp());
    } finally {
      setBusy(false);
    }
  }

  function switchMode(m: Mode) {
    setMode(m);
    if (m === "cold") setSlurp(null);
  }

  const sensitiveCount = slurp?.grabbed.filter((g) => g.sensitivity === "sensitive").length ?? 0;

  return (
    <section
      aria-label="Without a passport"
      className="relative flex h-full flex-col gap-6 border-t-2 border-danger/60 bg-danger-soft/30 p-6 md:p-8"
    >
      <header className="space-y-3">
        <SectionLabel tone="danger">Without a passport</SectionLabel>
        <h2 className="text-balance text-3xl font-bold tracking-tightest text-fg md:text-4xl">
          The agent knows nothing — so it{" "}
          <span className="text-danger">begs or grabs.</span>
        </h2>
        {/* segmented control: the two failure modes */}
        <div
          role="tablist"
          aria-label="Failure mode"
          className="inline-flex rounded-xl border border-hairline bg-black/30 p-1"
        >
          {(
            [
              ["cold", "Cold start"],
              ["slurp", "Slurp everything"],
            ] as [Mode, string][]
          ).map(([m, label]) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => switchMode(m)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                mode === m ? "bg-danger/20 text-danger" : "text-muted hover:text-fg"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {mode === "cold" ? (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
          <p className="text-[15px] leading-relaxed text-muted">
            No shared context. Every hiring tool re-interviews you from zero — a{" "}
            <span className="font-semibold text-fg">12-question intake</span> before it can
            do anything. Most candidates drop off.
          </p>
          <ol className="scroll-slim min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
            {QUIZ.map((q, i) => (
              <li
                key={i}
                className="flex items-center gap-3 rounded-lg border border-hairline bg-white/[0.02] px-4 py-3"
              >
                <span className="font-mono text-xs text-faint">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1 text-sm text-muted">{q}</span>
                <span className="h-6 w-24 rounded bg-white/[0.04]" aria-hidden />
              </li>
            ))}
          </ol>
          <div className="flex items-center justify-between rounded-xl border border-danger/30 bg-danger-soft px-4 py-3">
            <span className="font-mono text-xs uppercase tracking-wider text-danger">
              0 of 12 answered
            </span>
            <span className="text-sm font-semibold text-muted">Abandoned</span>
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
          <p className="text-[15px] leading-relaxed text-muted">
            The other “fix”: one tap, and the tool{" "}
            <span className="font-semibold text-danger">takes everything</span> — including
            what no recruiter has any business seeing.
          </p>

          {!slurp ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-5 rounded-2xl border border-dashed border-danger/40 bg-black/20 p-8 text-center">
              <p className="max-w-sm text-sm text-muted">
                “Connect your profile to get matched faster.” One button. No scope.
                No log.
              </p>
              <Button variant="danger" onClick={runSlurp} busy={busy}>
                Connect profile →
              </Button>
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-danger">
                  Grabbed {slurp.grabbed.length} fields
                </span>
                <span className="font-mono text-xs text-danger">{sensitiveCount} sensitive</span>
              </div>
              <ul className="scroll-slim min-h-0 flex-1 overflow-y-auto rounded-xl border border-danger/25 bg-black/30">
                {slurp.grabbed.map((f, i) => (
                  <GrabbedRow key={f.path} field={f} index={i} />
                ))}
              </ul>

              <div className="animate-rise-in space-y-2 rounded-xl border border-danger/40 bg-danger-soft p-4"
                style={{ animationDelay: `${slurp.grabbed.length * 70 + 100}ms` }}>
                <div className="flex items-center gap-2 text-danger">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]">
                    Warning
                  </span>
                  <span className="text-sm font-bold">
                    Silently shared with {slurp.sharedWith.length} recruiters
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {slurp.sharedWith.map((p) => (
                    <span
                      key={p}
                      className="rounded-md border border-danger/40 bg-black/30 px-2.5 py-1 font-mono text-xs text-danger"
                    >
                      {p}
                    </span>
                  ))}
                </div>
                <p className="pt-1 font-mono text-xs uppercase tracking-[0.18em] text-danger/90">
                  You were never notified · no receipt · no undo
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
