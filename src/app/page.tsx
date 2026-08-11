"use client";

import { useCallback, useEffect, useState } from "react";
import { Box, Group, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import * as api from "@/lib/api";
import * as mock from "@/lib/mock";
import { DEMO, type Duration, type PassportStateResponse } from "@/lib/contract";
import { isOverreach, labelFor } from "@/lib/format";
import { PremiseBar } from "@/components/PremiseBar";
import { WithoutPanel } from "@/components/WithoutPanel";
import { WithPanel } from "@/components/WithPanel";
import { Caption, SectionLabel } from "@/components/ui";

export default function Home() {
  // Seed synchronously from the contract-faithful mock engine so the FIRST paint
  // already shows Juno's pending request — no "loading passport" dead-state. The
  // real backend (if up) hydrates over it via the effect below with identical data.
  const [state, setState] = useState<PassportStateResponse>(() => mock.getState());
  const [usingMock, setUsingMock] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [pending, setPending] = useState({ approve: false, write: false, revoke: false });

  const refresh = useCallback(async () => {
    setState(await api.getState());
  }, []);

  useEffect(() => {
    (async () => {
      setUsingMock(await api.usingMock());
      await refresh();
    })();
  }, [refresh]);

  const onApprove = useCallback(
    async (fields: string[], duration: Duration) => {
      const request = state.requests.find((r) => r.appId === DEMO.app.appId) ?? state.requests[0];
      if (!request) return;
      setPending((p) => ({ ...p, approve: true }));
      try {
        const { grant } = await api.approve(request.requestId, fields, duration);
        // Juno acts on the scoped context, then proposes ONE memory write back.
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
      if (!state.proposals[0]) return;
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
    <Box component="main" mih="100dvh">
      <PremiseBar onReset={onReset} resetting={resetting} mock={usingMock} />

      {/* Narration band — the whole story at rest, above the fold, no interaction. */}
      <Box px={{ base: "md", md: "xl" }} py="lg" style={{ borderBottom: "1px solid var(--mantine-color-dark-5)" }}>
        <Stack gap="sm" maw={1600} mx="auto">
          <SectionLabel>The demo</SectionLabel>
          <Title order={1} fz={{ base: 24, sm: 30, md: 34 }} c="dark.0" style={{ letterSpacing: "-0.03em", textWrap: "balance" }}>
            {DEMO.app.appName}, an AI recruiter, wants{" "}
            <Text span inherit c="grant.5">
              {DEMO.app.reads.length} things
            </Text>{" "}
            about you to brief a hiring team. You decide which —{" "}
            <Text span inherit c="grant.5">
              field by field
            </Text>
            .
          </Title>
          <Text fz={{ base: "sm", md: "md" }} c="dark.2" maw={760} style={{ textWrap: "balance" }}>
            Like the Allow / Deny popup on your phone — but for AI. One field at a time, with a
            receipt.
          </Text>
          <Group gap={8}>
            {DEMO.app.reads.map((path) => {
              const refuse = isOverreach(path);
              return (
                <Group
                  key={path}
                  gap={8}
                  wrap="nowrap"
                  px={10}
                  py={5}
                  style={{
                    border: `1px solid ${refuse ? "var(--mantine-color-danger-6)" : "var(--mantine-color-dark-5)"}`,
                    borderRadius: "var(--mantine-radius-sm)",
                    background: refuse ? "rgba(220,38,38,0.08)" : "transparent",
                  }}
                >
                  <Text ff="monospace" fz={10} c="dark.3" tt="uppercase" style={{ letterSpacing: "0.06em" }}>
                    {path}
                  </Text>
                  <Text fz="sm" fw={600} c={refuse ? "danger.5" : "dark.0"}>
                    {labelFor(path)}
                  </Text>
                  {refuse && (
                    <Text ff="monospace" fz={9} fw={700} c="danger.5" tt="uppercase" style={{ letterSpacing: "0.08em" }}>
                      refuse this
                    </Text>
                  )}
                </Group>
              );
            })}
          </Group>
          <Group gap="lg" mt={4}>
            {[
              "Juno asks for 4 fields",
              "You deny your salary",
              "It applies with 3 — you keep a receipt",
            ].map((step, i) => (
              <Group key={i} gap={8} wrap="nowrap">
                <Box
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    border: "1px solid var(--mantine-color-dark-4)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Text ff="monospace" fz={11} fw={700} c="grant.5">
                    {i + 1}
                  </Text>
                </Box>
                <Text fz="sm" c="dark.1">
                  {step}
                </Text>
              </Group>
            ))}
          </Group>
          <Caption>
            The money-shot: keep Current salary off. It never reaches Juno — and the signed receipt
            proves it. Compare the two sides below.
          </Caption>
        </Stack>
      </Box>

      {/* Split-screen visible at entry — no click, no tabs. */}
      <Box px={{ base: "md", md: "xl" }} pt="md" maw={1600} mx="auto">
        <Caption>Same request, both sides. Left: it takes everything. Right: you chose.</Caption>
      </Box>
      <SimpleGrid cols={{ base: 1, md: 2 }} spacing={0} maw={1600} mx="auto">
        <WithoutPanel memory={state.memory} />
        <WithPanel
          state={state}
          onApprove={onApprove}
          onConfirmWrite={onConfirmWrite}
          onRevoke={onRevoke}
          pending={pending}
        />
      </SimpleGrid>
    </Box>
  );
}
