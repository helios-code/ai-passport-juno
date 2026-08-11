"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Anchor,
  Box,
  Button,
  Card,
  Group,
  List,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from "@mantine/core";

// ---------------------------------------------------------------- slides ---
// Copy is founder-authored, anti-slop, verbatim. One message per slide.

const SLIDES: { id: string; render: () => ReactNode }[] = [
  {
    id: "hook",
    render: () => (
      <Stack gap="lg" align="center" ta="center">
        <Title fz={{ base: 48, md: 72 }} c="dark.0" style={{ letterSpacing: "-0.04em" }}>
          AI Passport
        </Title>
        <Text fz={{ base: 22, md: 28 }} c="grant.5" fw={600}>
          OAuth for the self.
        </Text>
        <Text fz={{ base: 16, md: 18 }} c="dark.2" maw={640}>
          Consent-gated context for AI agents. Demo: Juno, an AI recruiter.
        </Text>
        <Text fz={{ base: 15, md: 17 }} c="dark.3" maw={620} style={{ lineHeight: 1.5 }}>
          Like the Allow / Deny popup on your phone — but for AI. One field at a time, with a
          receipt.
        </Text>
      </Stack>
    ),
  },
  {
    id: "problem",
    render: () => (
      <Stack gap="lg" maw={760}>
        <Title fz={{ base: 32, md: 48 }} c="dark.0" style={{ letterSpacing: "-0.03em" }}>
          Agents make a bad trade
        </Title>
        <Text fz={{ base: 18, md: 22 }} c="dark.1" style={{ lineHeight: 1.5 }}>
          Every new agent starts from zero, or it grabs everything. Neither asks per field. Neither
          leaves a trace.
        </Text>
      </Stack>
    ),
  },
  {
    id: "cost",
    render: () => (
      <Stack gap="lg" maw={760}>
        <Title fz={{ base: 30, md: 44 }} c="danger.5" style={{ letterSpacing: "-0.03em" }}>
          Juno applies for you — and leaks
        </Title>
        <Card withBorder radius="md" padding="lg" style={{ borderColor: "var(--mantine-color-danger-6)", background: "rgba(220,38,38,0.08)" }}>
          <List spacing="sm" c="dark.1" fz={{ base: 16, md: 20 }}>
            <List.Item>CV, current salary, current employer, DOB, references.</List.Item>
            <List.Item>Sent to 8 recruiters.</List.Item>
            <List.Item>No receipt.</List.Item>
            <List.Item>Your boss can learn you are looking.</List.Item>
          </List>
        </Card>
      </Stack>
    ),
  },
  {
    id: "insight",
    render: () => (
      <Stack gap="lg" maw={760}>
        <Title fz={{ base: 32, md: 48 }} c="dark.0" style={{ letterSpacing: "-0.03em" }}>
          We already solved consent
        </Title>
        <Text fz={{ base: 18, md: 22 }} c="dark.1" style={{ lineHeight: 1.5 }}>
          Logins got OAuth. Payments got AP2. Your personal context got nothing. That is the gap.
        </Text>
      </Stack>
    ),
  },
  {
    id: "solution",
    render: () => (
      <Stack gap="lg" maw={760}>
        <Title fz={{ base: 30, md: 44 }} c="dark.0" style={{ letterSpacing: "-0.03em" }}>
          The passport, in five steps
        </Title>
        <List type="ordered" spacing="md" c="dark.1" fz={{ base: 17, md: 21 }}>
          <List.Item>Juno requests 4 fields, with a purpose and a duration.</List.Item>
          <List.Item>You approve per field.</List.Item>
          <List.Item>
            You deny{" "}
            <Text span ff="monospace" c="danger.5" inherit>
              current_salary
            </Text>
            .
          </List.Item>
          <List.Item>Juno gets 3, not 4.</List.Item>
          <List.Item>Every read is a signed receipt.</List.Item>
        </List>
      </Stack>
    ),
  },
  {
    id: "money-shot",
    render: () => (
      <Stack gap="lg" maw={900} w="100%">
        <Title fz={{ base: 28, md: 40 }} c="dark.0" style={{ letterSpacing: "-0.03em" }} ta="center">
          The same profile, two outcomes
        </Title>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
          <Card withBorder radius="md" padding="lg" style={{ borderColor: "var(--mantine-color-danger-6)", background: "rgba(220,38,38,0.08)" }}>
            <Stack gap="xs">
              <Text ff="monospace" fz={12} c="danger.5" tt="uppercase" style={{ letterSpacing: "0.16em" }}>
                Without
              </Text>
              <Text fz={{ base: 17, md: 20 }} c="dark.1">
                Whole profile to 8 recruiters, no trace.
              </Text>
            </Stack>
          </Card>
          <Card withBorder radius="md" padding="lg" style={{ borderColor: "var(--mantine-color-grant-7)", background: "rgba(34,197,94,0.08)" }}>
            <Stack gap="xs">
              <Text ff="monospace" fz={12} c="grant.5" tt="uppercase" style={{ letterSpacing: "0.16em" }}>
                With
              </Text>
              <Text fz={{ base: 17, md: 20 }} c="dark.1">
                3 fields, salary denied, every read receipted and revocable.
              </Text>
            </Stack>
          </Card>
        </SimpleGrid>
      </Stack>
    ),
  },
  {
    id: "why-now",
    render: () => (
      <Stack gap="lg" maw={1000} w="100%">
        <Title fz={{ base: 28, md: 40 }} c="dark.0" style={{ letterSpacing: "-0.03em" }} ta="center">
          Why now
        </Title>
        <SimpleGrid cols={{ base: 1, md: 3 }} spacing="md">
          {[
            "Anthropic ships memory import, framed as telecom number portability.",
            "MCP auth spec (Jul 2026) standardized scoped, just-in-time consent for agents — for API scopes, not personal context.",
            "EDPB (2026): data-minimization at every step of an agent chain. Per-field receipts become compliance.",
          ].map((c, i) => (
            <Card key={i} withBorder radius="md" padding="lg" bg="transparent" style={{ borderColor: "var(--mantine-color-dark-5)" }}>
              <Text fz={{ base: 15, md: 17 }} c="dark.1" style={{ lineHeight: 1.5 }}>
                {c}
              </Text>
            </Card>
          ))}
        </SimpleGrid>
      </Stack>
    ),
  },
  {
    id: "close",
    render: () => (
      <Stack gap="lg" align="center" ta="center" maw={760}>
        <Title fz={{ base: 40, md: 64 }} c="dark.0" style={{ letterSpacing: "-0.04em" }}>
          The deny is the demo.
        </Title>
        <Text fz={{ base: 17, md: 21 }} c="dark.1">
          AI Passport — exactly the fields an agent needs. Scoped, time-boxed, receipted.
        </Text>
        <Text ff="monospace" fz={13} c="dark.3" tt="uppercase" style={{ letterSpacing: "0.14em" }}>
          Track: Agents (touches Work) · Lane: Build
        </Text>
        <Anchor href="https://aipassport.vercel.app" c="grant.5" ff="monospace" fz={15}>
          aipassport.vercel.app
        </Anchor>
      </Stack>
    ),
  },
];

// ------------------------------------------------------------------ deck ---

export default function Pitch() {
  const [i, setI] = useState(0);
  const last = SLIDES.length - 1;

  const go = useCallback(
    (dir: number) => setI((n) => Math.min(last, Math.max(0, n + dir))),
    [last],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === "PageDown") go(1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") go(-1);
      else if (e.key === "Home") setI(0);
      else if (e.key === "End") setI(last);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, last]);

  return (
    <Box style={{ height: "100dvh", display: "flex", flexDirection: "column" }}>
      {/* slide */}
      <Box style={{ flex: 1, display: "grid", placeItems: "center", padding: "clamp(24px, 6vw, 96px)" }}>
        {SLIDES[i].render()}
      </Box>

      {/* controls */}
      <Group
        justify="space-between"
        px={{ base: "md", md: "xl" }}
        py="md"
        style={{ borderTop: "1px solid var(--mantine-color-dark-5)" }}
      >
        <Button component={Link} href="/" variant="subtle" color="gray" size="xs">
          ← Demo
        </Button>

        <Group gap={6} align="center">
          {SLIDES.map((s, n) => (
            <Box
              key={s.id}
              w={n === i ? 22 : 8}
              h={8}
              style={{
                borderRadius: 999,
                background: n === i ? "var(--mantine-color-grant-6)" : "var(--mantine-color-dark-4)",
                transition: "width 150ms ease",
              }}
            />
          ))}
        </Group>

        <Group gap="xs">
          <Text ff="monospace" fz={12} c="dark.3">
            {i + 1} / {SLIDES.length}
          </Text>
          <Button variant="default" size="xs" disabled={i === 0} onClick={() => go(-1)}>
            Prev
          </Button>
          <Button color="grant" size="xs" disabled={i === last} onClick={() => go(1)}>
            Next
          </Button>
        </Group>
      </Group>
    </Box>
  );
}
