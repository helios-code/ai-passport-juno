"use client";

import { DEMO } from "@/lib/contract";
import { Button, PrimitiveTag } from "./ui";

export function PremiseBar({
  onReset,
  resetting,
  mock,
}: {
  onReset: () => void;
  resetting: boolean;
  mock: boolean;
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-hairline bg-ink/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-6 py-4 md:px-8">
        <div className="flex items-center gap-4">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold tracking-tightest text-fg">ego</span>
            <span className="h-1.5 w-1.5 rounded-full bg-passport" />
            <span className="text-xl font-bold tracking-tightest text-muted">ist</span>
          </div>
          <span className="hidden h-5 w-px bg-hairline sm:block" />
          <p className="hidden text-sm text-muted sm:block">
            <span className="text-fg">{DEMO.app.appName} {DEMO.app.appIcon}</span>, an AI stylist,
            needs to know you to pick Friday&apos;s outfit.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 lg:flex">
            <PrimitiveTag kind="context" />
            <PrimitiveTag kind="permissions" />
            <PrimitiveTag kind="proof" />
          </div>
          {mock && (
            <span
              title="Backend not detected — running the contract-faithful mock"
              className="rounded-full border border-hairline px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-faint"
            >
              demo · mock
            </span>
          )}
          <Button variant="ghost" onClick={onReset} busy={resetting}>
            Reset demo
          </Button>
        </div>
      </div>
    </header>
  );
}
