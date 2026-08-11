"use client";

import { Box, Card, Group, Stack, Text, Title } from "@mantine/core";
import { DEMO, type MemoryField } from "@/lib/contract";
import { labelFor, namespaceOf } from "@/lib/format";
import { Caption, SectionLabel } from "./ui";

// LEFT half: life WITHOUT AI Passport. Rendered at rest from the passport's
// memory — no click needed. One tap on "connect" hands ALL of it, silently, to
// eight recruiters, with no scope and no receipt. Sensitive fields glow red.
export function WithoutPanel({ memory }: { memory: MemoryField[] }) {
  const sensitive = memory.filter((m) => m.sensitivity === "sensitive");
  const recruiters = DEMO.slurpSharedWith;

  return (
    <Box
      component="section"
      aria-label="Without AI Passport"
      p={{ base: "lg", md: "xl" }}
      style={{
        height: "100%",
        borderTop: "2px solid var(--mantine-color-danger-6)",
        background: "rgba(220,38,38,0.05)",
      }}
    >
      <Stack gap="lg">
        <Stack gap={8}>
          <SectionLabel tone="danger">Without AI Passport</SectionLabel>
          <Title order={2} fz={{ base: 26, md: 32 }} c="dark.0" style={{ letterSpacing: "-0.03em" }}>
            One tap hands over{" "}
            <Text span inherit c="danger.5">
              your whole profile
            </Text>
            .
          </Title>
          <Caption>
            "Connect your profile to get matched faster." No scope. No log. No undo.
          </Caption>
        </Stack>

        {/* everything the slurp grabs — the passport's full memory */}
        <Card withBorder radius="md" padding={0} bg="transparent" style={{ borderColor: "var(--mantine-color-danger-8)" }}>
          <Group justify="space-between" px="md" py="sm" style={{ borderBottom: "1px solid var(--mantine-color-dark-5)" }}>
            <Text ff="monospace" fz={11} c="danger.5" tt="uppercase" style={{ letterSpacing: "0.14em" }}>
              Grabbed {memory.length} fields
            </Text>
            <Text ff="monospace" fz={11} c="danger.5">
              {sensitive.length} sensitive
            </Text>
          </Group>
          <Box className="scroll-slim" style={{ maxHeight: 260, overflowY: "auto" }}>
            {memory.map((f) => {
              const s = f.sensitivity === "sensitive";
              return (
                <Group
                  key={f.path}
                  justify="space-between"
                  wrap="nowrap"
                  px="md"
                  py={8}
                  style={{ borderBottom: "1px solid var(--mantine-color-dark-6)" }}
                >
                  <Group gap={8} wrap="nowrap" style={{ minWidth: 0 }}>
                    <Box w={7} h={7} style={{ flexShrink: 0, borderRadius: 999, background: s ? "var(--mantine-color-danger-6)" : "var(--mantine-color-dark-4)" }} />
                    <Text ff="monospace" fz={10} c="dark.3" tt="uppercase" style={{ letterSpacing: "0.08em" }}>
                      {namespaceOf(f.path)}
                    </Text>
                    <Text fz="sm" c="dark.1" truncate>
                      {labelFor(f.path)}
                    </Text>
                  </Group>
                  <Group gap={8} wrap="nowrap" style={{ flexShrink: 0 }}>
                    <Text ff="monospace" fz={12} c={s ? "danger.5" : "dark.2"} truncate maw={160}>
                      {f.value}
                    </Text>
                    {s && (
                      <Text ff="monospace" fz={9} fw={700} c="danger.5" tt="uppercase" style={{ letterSpacing: "0.08em" }}>
                        sensitive
                      </Text>
                    )}
                  </Group>
                </Group>
              );
            })}
          </Box>
        </Card>

        {/* silent fan-out — the villain */}
        <Card withBorder radius="md" padding="md" style={{ borderColor: "var(--mantine-color-danger-6)", background: "rgba(220,38,38,0.08)" }}>
          <Stack gap={8}>
            <Group gap={8}>
              <Text ff="monospace" fz={10} fw={700} c="danger.5" tt="uppercase" style={{ letterSpacing: "0.2em" }}>
                Warning
              </Text>
              <Text fz="sm" fw={700} c="dark.0">
                Silently sent to {recruiters.length} recruiters
              </Text>
            </Group>
            <Group gap={6}>
              {recruiters.map((r) => (
                <Text
                  key={r}
                  ff="monospace"
                  fz={12}
                  c="danger.5"
                  px={8}
                  py={3}
                  style={{ border: "1px solid var(--mantine-color-danger-7)", borderRadius: "var(--mantine-radius-sm)" }}
                >
                  {r}
                </Text>
              ))}
            </Group>
            <Text ff="monospace" fz={11} c="danger.4" tt="uppercase" style={{ letterSpacing: "0.16em" }}>
              No receipt · no undo · your boss can learn you are looking
            </Text>
          </Stack>
        </Card>

        <Caption>
          The other "fix" is a cold start: it re-quizzes you with a 12-question intake. Most
          candidates drop off.
        </Caption>
      </Stack>
    </Box>
  );
}
