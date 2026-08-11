"use client";

import { type ReactNode } from "react";
import { Badge, Box, Center, Group, Text } from "@mantine/core";

// Small shared primitives, composed from Mantine (no Tailwind, no icon deps).
// The three primitives the passport is built on, plus editorial labels.

export type Primitive = "context" | "permissions" | "proof";

const PRIMITIVE: Record<Primitive, { color: string; label: string }> = {
  context: { color: "grant", label: "context" },
  permissions: { color: "grant", label: "permissions" },
  proof: { color: "amber", label: "proof" },
};

export function PrimitiveTag({ kind }: { kind: Primitive }) {
  const p = PRIMITIVE[kind];
  return (
    <Badge
      color={p.color}
      variant="light"
      radius="sm"
      ff="monospace"
      style={{ textTransform: "uppercase", letterSpacing: "0.14em" }}
    >
      {p.label}
    </Badge>
  );
}

export function SectionLabel({
  children,
  tone = "dimmed",
}: {
  children: ReactNode;
  tone?: "dimmed" | "danger" | "grant";
}) {
  const c = tone === "danger" ? "danger.6" : tone === "grant" ? "grant.5" : "dark.2";
  return (
    <Text
      component="div"
      ff="monospace"
      fw={700}
      fz={11}
      c={c}
      style={{ textTransform: "uppercase", letterSpacing: "0.22em" }}
    >
      {children}
    </Text>
  );
}

// Emoji-free identity mark for the agent (replaces any icon dependency).
export function Monogram({ size = 36 }: { size?: number }) {
  return (
    <Center
      w={size}
      h={size}
      style={{
        flexShrink: 0,
        border: "1px solid var(--mantine-color-grant-7)",
        borderRadius: "var(--mantine-radius-sm)",
        background: "rgba(34,197,94,0.10)",
      }}
    >
      <Text ff="monospace" fw={700} c="grant.4" fz={size < 32 ? 11 : 13} style={{ letterSpacing: "0.12em" }}>
        JN
      </Text>
    </Center>
  );
}

// A teaching caption used at each step of the flow.
export function Caption({ children }: { children: ReactNode }) {
  return (
    <Text size="xs" c="dimmed">
      {children}
    </Text>
  );
}

// Inline SVG check + VERIFIED wordmark — green, no emoji, no icon library.
export function VerifiedMark() {
  return (
    <Group gap={6} wrap="nowrap" align="center">
      <Box
        component="svg"
        viewBox="0 0 16 16"
        w={14}
        h={14}
        aria-hidden
        style={{ display: "block" }}
      >
        <path
          d="M2 8.5 L6 12.5 L14 3.5"
          fill="none"
          stroke="var(--mantine-color-grant-5)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Box>
      <Text ff="monospace" fw={700} fz={11} c="grant.5" style={{ letterSpacing: "0.2em" }}>
        VERIFIED
      </Text>
    </Group>
  );
}
