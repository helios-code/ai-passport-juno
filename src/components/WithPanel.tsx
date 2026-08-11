"use client";

import { useMemo, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Card,
  Code,
  Group,
  SegmentedControl,
  SimpleGrid,
  Stack,
  Switch,
  Text,
  Title,
} from "@mantine/core";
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
import { Caption, Monogram, PrimitiveTag, SectionLabel, VerifiedMark } from "./ui";

function resolve(memory: MemoryField[], paths: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const p of paths) {
    const f = memory.find((m) => m.path === p);
    if (f) out[p] = f.value;
  }
  return out;
}

// Juno's brief to the hiring team — built ONLY from shared fields. Salary never
// appears here: it is the beyond-purpose field the user refuses.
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
  // Salary starts OFF so the deny — the money-shot — is on screen from the first
  // frame, before anyone touches anything.
  const [enabled, setEnabled] = useState<Record<string, boolean>>(
    Object.fromEntries(request.reads.map((p) => [p, p !== DEMO.refusableField])),
  );
  const [duration, setDuration] = useState<Duration>(request.duration);

  const approvedFields = request.reads.filter((p) => enabled[p]);
  const scoped = useMemo(() => resolve(memory, approvedFields), [memory, approvedFields.join(",")]);
  const refused = request.reads.filter((p) => !enabled[p]);

  return (
    <Stack gap="md">
      {/* identity + purpose */}
      <Card withBorder radius="md" padding="md" bg="transparent">
        <Group align="flex-start" wrap="nowrap" gap="md">
          <Monogram size={44} />
          <Stack gap={4} style={{ minWidth: 0 }}>
            <Group gap={8}>
              <Text fz="lg" fw={700} c="dark.0">
                {request.appName}
              </Text>
              <Badge variant="default" radius="sm" ff="monospace" tt="uppercase">
                wants access
              </Badge>
            </Group>
            <Text fz="sm" c="dark.2">
              {request.purpose}
            </Text>
          </Stack>
        </Group>
      </Card>

      {/* per-field toggles */}
      <Stack gap={8}>
        <Group justify="space-between">
          <SectionLabel>Approve field by field</SectionLabel>
          <Text ff="monospace" fz={11} c="dark.2">
            {approvedFields.length}/{request.reads.length} sharing
          </Text>
        </Group>
        {request.reads.map((path) => {
          const on = enabled[path];
          const over = isOverreach(path);
          const value = memory.find((m) => m.path === path)?.value ?? "—";
          return (
            <Card
              key={path}
              withBorder
              radius="md"
              padding="sm"
              style={{
                borderColor: on
                  ? over
                    ? "var(--mantine-color-amber-6)"
                    : "var(--mantine-color-grant-7)"
                  : "var(--mantine-color-danger-6)",
                background: on
                  ? over
                    ? "rgba(245,158,11,0.06)"
                    : "rgba(34,197,94,0.06)"
                  : "rgba(220,38,38,0.07)",
              }}
            >
              <Group justify="space-between" wrap="nowrap">
                <Stack gap={2} style={{ minWidth: 0 }}>
                  <Group gap={8} wrap="nowrap">
                    <Text ff="monospace" fz={10} c="dark.3" tt="uppercase" style={{ letterSpacing: "0.08em" }}>
                      {namespaceOf(path)}
                    </Text>
                    <Text fz="sm" fw={600} c={on ? "dark.0" : "danger.5"} td={on ? undefined : "line-through"}>
                      {labelFor(path)}
                    </Text>
                    {over && (
                      <Badge color="danger" variant="light" radius="sm" ff="monospace" tt="uppercase" fz={9}>
                        sensitive
                      </Badge>
                    )}
                  </Group>
                  <Text fz="xs" c={on ? "dark.2" : "danger.5"} td={on ? undefined : "line-through"} truncate>
                    {on ? value : "refused — stays in your passport"}
                  </Text>
                </Stack>
                <Switch
                  checked={on}
                  onChange={(e) => setEnabled((s) => ({ ...s, [path]: e.currentTarget.checked }))}
                  color={over ? "danger" : "grant"}
                  aria-label={`Share ${labelFor(path)}`}
                />
              </Group>
            </Card>
          );
        })}
      </Stack>

      {/* MONEY-SHOT — legible at rest (salary defaults off) */}
      <Card withBorder radius="md" padding="md" style={{ borderColor: "var(--mantine-color-danger-6)", background: "rgba(220,38,38,0.08)" }}>
        <Stack gap={8}>
          <Group gap={8}>
            {refused.map((p) => (
              <Text
                key={p}
                ff="monospace"
                fz={12}
                fw={700}
                c="danger.5"
                td="line-through"
                px={8}
                py={3}
                style={{ border: "1px solid var(--mantine-color-danger-6)", borderRadius: "var(--mantine-radius-sm)" }}
              >
                {labelFor(p)}
              </Text>
            ))}
            {refused.length === 0 && (
              <Text fz="sm" c="amber.5" fw={600}>
                Nothing refused — toggle a field off to see the money-shot.
              </Text>
            )}
          </Group>
          <Text fz="md" fw={700} c="dark.0">
            Juno will receive {approvedFields.length} of {request.reads.length}. Your salary never
            leaves your passport.
          </Text>
        </Stack>
      </Card>

      {/* duration + live scope preview */}
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
        <Stack gap={6}>
          <SectionLabel>Duration</SectionLabel>
          <SegmentedControl
            value={duration}
            onChange={(v) => setDuration(v as Duration)}
            color="grant"
            size="xs"
            data={[
              { label: "session", value: "session" },
              { label: "24h", value: "24h" },
              { label: "persistent", value: "persistent" },
            ]}
          />
        </Stack>
        <Stack gap={6}>
          <SectionLabel>Scope returned to {request.appName}</SectionLabel>
          <Code block fz={12}>
            {prettyJson(scoped)}
          </Code>
        </Stack>
      </SimpleGrid>
      <Caption>The JSON above is exactly what Juno receives — your salary is not in it.</Caption>

      <Button
        color="grant"
        fullWidth
        loading={busy}
        disabled={approvedFields.length === 0}
        onClick={() => onApprove(approvedFields, duration)}
      >
        Approve {approvedFields.length} field{approvedFields.length === 1 ? "" : "s"} · {durationLabel(duration)}
      </Button>
    </Stack>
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
  const [verified, setVerified] = useState(false);
  const reads = receipt.entries.filter((e) => e.kind === "read");
  const writes = receipt.entries.filter((e) => e.kind === "write");
  return (
    <Card withBorder radius="md" padding={0} style={{ borderColor: "var(--mantine-color-grant-7)", background: "rgba(34,197,94,0.06)", overflow: "hidden" }}>
      {/* ticket header */}
      <Group justify="space-between" px="md" py="sm" style={{ borderBottom: "1px dashed var(--mantine-color-grant-8)" }}>
        <Group gap="sm">
          <Monogram size={36} />
          <Stack gap={2}>
            <Group gap={8}>
              <Text fw={700} c="dark.0">
                {receipt.appName}
              </Text>
              <PrimitiveTag kind="proof" />
            </Group>
            <Text ff="monospace" fz={11} c="grant.5" tt="uppercase" style={{ letterSpacing: "0.1em" }}>
              signed access receipt
            </Text>
          </Stack>
        </Group>
        <Badge color={revoked ? "danger" : "grant"} variant="light" radius="sm" ff="monospace" tt="uppercase">
          {revoked ? "revoked" : durationLabel(receipt.duration)}
        </Badge>
      </Group>

      {/* human sentence */}
      <Box px="md" py="sm" style={{ borderBottom: "1px solid var(--mantine-color-dark-6)" }}>
        <Text fz="sm" c={revoked ? "dark.3" : "dark.0"} td={revoked ? "line-through" : undefined}>
          <Text span fw={700} inherit>
            {receipt.appName}
          </Text>{" "}
          read{" "}
          <Text span fw={700} c="grant.5" inherit>
            {reads.length} fields
          </Text>{" "}
          once on {shortTime(receipt.createdAt)} to{" "}
          <Text span fs="italic" inherit>
            {receipt.purpose.toLowerCase()}
          </Text>
          , {durationLabel(receipt.duration)}
          {writes.length > 0 && (
            <>
              , and wrote back{" "}
              <Text span fw={700} c="grant.5" inherit>
                1 note you approved
              </Text>
            </>
          )}
          .
        </Text>
      </Box>

      {/* line items */}
      <Stack gap={0}>
        {receipt.entries.map((e, i) => (
          <Group
            key={i}
            justify="space-between"
            wrap="nowrap"
            px="md"
            py={8}
            style={{ borderBottom: "1px solid var(--mantine-color-dark-6)" }}
          >
            <Group gap={8} wrap="nowrap" style={{ minWidth: 0 }}>
              <Badge color={e.kind === "write" ? "grant" : "grant"} variant="light" radius="sm" ff="monospace" tt="uppercase" fz={9}>
                {e.kind}
              </Badge>
              <Text fz="sm" c="dark.0" truncate>
                {labelFor(e.path)}
              </Text>
            </Group>
            <Group gap={12} wrap="nowrap" style={{ flexShrink: 0 }}>
              <Text ff="monospace" fz={12} c="dark.2" truncate maw={160}>
                {e.value}
              </Text>
              <Text ff="monospace" fz={11} c="dark.3">
                {shortTime(e.timestamp)}
              </Text>
            </Group>
          </Group>
        ))}
      </Stack>

      {/* signature + verify + revoke */}
      <Group justify="space-between" wrap="wrap" gap="sm" px="md" py="sm" style={{ borderTop: "1px dashed var(--mantine-color-grant-8)" }}>
        <Group gap="md" style={{ minWidth: 0 }}>
          <Stack gap={0} style={{ minWidth: 0 }}>
            <Text ff="monospace" fz={10} c="dark.3" tt="uppercase" style={{ letterSpacing: "0.1em" }}>
              signature
            </Text>
            <Text ff="monospace" fz={12} c="grant.5" truncate maw={220}>
              {receipt.signature}
            </Text>
          </Stack>
          {!revoked &&
            (verified ? (
              <VerifiedMark />
            ) : (
              <Button variant="subtle" color="grant" size="xs" onClick={() => setVerified(true)}>
                Verify signature
              </Button>
            ))}
        </Group>
        <Button variant="default" size="xs" loading={revoking} disabled={revoked} onClick={onRevoke}>
          {revoked ? "Revoked" : "Revoke access"}
        </Button>
      </Group>
    </Card>
  );
}

// ------------------------------------------------------------ next session ---

function NextSessionPreview({ memory }: { memory: MemoryField[] }) {
  const scoped = resolve(memory, [...DEMO.app.reads]);
  return (
    <Card withBorder radius="md" padding="md" style={{ borderColor: "var(--mantine-color-grant-7)", background: "rgba(34,197,94,0.06)" }}>
      <Stack gap="sm">
        <Group gap="sm">
          <Monogram size={28} />
          <SectionLabel tone="grant">Next session · consent compounds</SectionLabel>
        </Group>
        <Text fz="sm" c="dark.2">
          Re-open {DEMO.app.appName} tomorrow. It asks once, you approve, and the scope it receives{" "}
          <Text span fw={700} c="dark.0" inherit>
            already carries what you taught it
          </Text>{" "}
          — no re-intake, no slurp.
        </Text>
        <Code block fz={12}>
          {prettyJson(scoped)}
        </Code>
      </Stack>
    </Card>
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
    <Box
      component="section"
      aria-label="With AI Passport"
      p={{ base: "lg", md: "xl" }}
      style={{ height: "100%", borderTop: "2px solid var(--mantine-color-grant-6)" }}
    >
      <Stack gap="lg">
        <Stack gap={8}>
          <SectionLabel tone="grant">With AI Passport</SectionLabel>
          <Title order={2} fz={{ base: 26, md: 32 }} c="dark.0" style={{ letterSpacing: "-0.03em" }}>
            You grant{" "}
            <Text span inherit c="grant.5">
              exactly what fits
            </Text>{" "}
            — and hold the receipt.
          </Title>
          <Caption>Step 1 — Juno requests four fields, with a purpose and a duration. You approve field by field below.</Caption>
        </Stack>

        {/* BEAT 1: approval gate */}
        {request && request.status === "pending" && (
          <ApprovalGate request={request} memory={state.memory} onApprove={onApprove} busy={pending.approve} />
        )}

        {/* BEAT 2: granted -> scoped + brief + propose write */}
        {grant && (
          <Stack gap="md">
            <Caption>Step 2 — Juno received {grant.approvedFields.length} of {grant.approvedFields.length + refused.length}. Your salary never left.</Caption>
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
              <Stack gap={8}>
                <Group gap={8}>
                  <PrimitiveTag kind="permissions" />
                  <Text ff="monospace" fz={11} c="dark.2">
                    {grant.approvedFields.length} shared · {refused.length} refused
                  </Text>
                </Group>
                <Code block fz={12}>
                  {prettyJson(scoped)}
                </Code>
                {refused.length > 0 && (
                  <Text fz="xs" c="danger.5">
                    Refused: {refused.map(labelFor).join(", ")} — Juno never saw it.
                  </Text>
                )}
              </Stack>
              <Card withBorder radius="md" padding="md" bg="transparent">
                <Stack gap={8}>
                  <Group gap="sm">
                    <Monogram size={28} />
                    <Text fz="sm" fw={600} c="dark.0">
                      Juno&apos;s brief
                    </Text>
                  </Group>
                  <Text fz="sm" c="dark.2">
                    {junoBrief(scoped)}
                  </Text>
                </Stack>
              </Card>
            </SimpleGrid>

            {/* proposed write */}
            {proposal && (
              <Card
                withBorder
                radius="md"
                padding="md"
                style={{
                  borderColor: writeAccepted
                    ? "var(--mantine-color-grant-7)"
                    : proposal.status === "rejected"
                      ? "var(--mantine-color-dark-5)"
                      : "var(--mantine-color-grant-7)",
                  background: proposal.status === "rejected" ? "transparent" : "rgba(34,197,94,0.06)",
                }}
              >
                <Stack gap="sm">
                  <Group gap={8}>
                    <PrimitiveTag kind="context" />
                    <Text fz="sm" fw={600} c="dark.0">
                      Juno wants to remember something
                    </Text>
                  </Group>
                  <Text fz="sm" c="dark.2">
                    “
                    <Text span fw={700} c="dark.0" inherit>
                      {proposal.value}
                    </Text>
                    ” — {proposal.rationale}
                  </Text>
                  {proposal.status === "pending" ? (
                    <Group gap="sm">
                      <Button color="grant" loading={pending.write} onClick={() => onConfirmWrite(true)}>
                        Save to my passport
                      </Button>
                      <Button variant="default" disabled={pending.write} onClick={() => onConfirmWrite(false)}>
                        No thanks
                      </Button>
                    </Group>
                  ) : (
                    <Text ff="monospace" fz="xs" tt="uppercase" c={writeAccepted ? "grant.5" : "dark.3"} style={{ letterSpacing: "0.1em" }}>
                      {writeAccepted ? "saved — you own this memory" : "declined — nothing written"}
                    </Text>
                  )}
                </Stack>
              </Card>
            )}
          </Stack>
        )}

        {/* BEAT 3: receipt artifact */}
        {receipt && (
          <Stack gap={8}>
            <SectionLabel>Step 3 — the proof · every read &amp; write, signed</SectionLabel>
            <ReceiptArtifact
              receipt={receipt}
              grant={grant}
              onRevoke={() => grant && onRevoke(grant.grantId)}
              revoking={pending.revoke}
            />
            <Caption>Revoke flips the grant to “revoked” live — the key stops working immediately.</Caption>
          </Stack>
        )}

        {/* PAYOFF */}
        {writeAccepted && <NextSessionPreview memory={state.memory} />}
      </Stack>
    </Box>
  );
}
