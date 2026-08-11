"use client";

import { useCallback, useEffect, useState } from "react";
import * as api from "@/lib/api";
import { DEMO, type Duration, type PassportStateResponse, type SlurpResponse } from "@/lib/contract";
import { PremiseBar } from "@/components/PremiseBar";
import { WithoutPanel } from "@/components/WithoutPanel";
import { WithPanel } from "@/components/WithPanel";

export default function Home() {
  const [state, setState] = useState<PassportStateResponse | null>(null);
  const [mock, setMock] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [pending, setPending] = useState({ approve: false, write: false, revoke: false });

  const refresh = useCallback(async () => {
    setState(await api.getState());
  }, []);

  useEffect(() => {
    (async () => {
      setMock(await api.usingMock());
      await refresh();
    })();
  }, [refresh]);

  const onApprove = useCallback(
    async (fields: string[], duration: Duration) => {
      if (!state) return;
      const request = state.requests.find((r) => r.appId === DEMO.app.appId) ?? state.requests[0];
      if (!request) return;
      setPending((p) => ({ ...p, approve: true }));
      try {
        const { grant } = await api.approve(request.requestId, fields, duration);
        // Aria acts on the scoped context, then proposes ONE memory write back.
        await api.proposeWrite(
          grant.grantId,
          DEMO.proposedWrite.path,
          DEMO.proposedWrite.value,
          DEMO.proposedWrite.rationale,
        );
        await refresh();
      } finally {
        setPending((p) => ({ ...p, approve: false }));
      }
    },
    [state, refresh],
  );

  const onConfirmWrite = useCallback(
    async (accept: boolean) => {
      if (!state?.proposals[0]) return;
      setPending((p) => ({ ...p, write: true }));
      try {
        await api.confirmWrite(state.proposals[0].proposalId, accept);
        await refresh();
      } finally {
        setPending((p) => ({ ...p, write: false }));
      }
    },
    [state, refresh],
  );

  const onRevoke = useCallback(
    async (grantId: string) => {
      setPending((p) => ({ ...p, revoke: true }));
      try {
        await api.revoke(grantId);
        await refresh();
      } finally {
        setPending((p) => ({ ...p, revoke: false }));
      }
    },
    [refresh],
  );

  const onSlurp = useCallback(async (): Promise<SlurpResponse> => api.slurp(), []);

  const onReset = useCallback(async () => {
    setResetting(true);
    try {
      await api.reset();
      await refresh();
    } finally {
      setResetting(false);
    }
  }, [refresh]);

  return (
    <main className="min-h-dvh">
      <PremiseBar onReset={onReset} resetting={resetting} mock={mock} />

      {!state ? (
        <div className="grid min-h-[60vh] place-items-center">
          <span className="animate-pulse-soft font-mono text-sm uppercase tracking-[0.3em] text-faint">
            loading passport…
          </span>
        </div>
      ) : (
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 md:grid-cols-2 md:divide-x md:divide-hairline">
          <WithoutPanel onSlurp={onSlurp} />
          <WithPanel
            state={state}
            onApprove={onApprove}
            onConfirmWrite={onConfirmWrite}
            onRevoke={onRevoke}
            pending={pending}
          />
        </div>
      )}
    </main>
  );
}
