"use client";

import Link from "next/link";
import { Badge, Box, Button, Group, Text } from "@mantine/core";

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
    <Box
      component="header"
      px={{ base: "md", md: "xl" }}
      py="sm"
      style={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        borderBottom: "1px solid var(--mantine-color-dark-5)",
        background: "rgba(24,24,27,0.82)",
        backdropFilter: "blur(12px)",
      }}
    >
      <Group justify="space-between" wrap="nowrap" maw={1600} mx="auto">
        <Group gap="sm" wrap="nowrap">
          <Group gap={6} align="center">
            <Text fw={700} fz="lg" c="dark.0" style={{ letterSpacing: "-0.03em" }}>
              ego
            </Text>
            <Box w={6} h={6} style={{ borderRadius: 999, background: "var(--mantine-color-grant-6)" }} />
            <Text fw={700} fz="lg" c="dark.2" style={{ letterSpacing: "-0.03em" }}>
              ist
            </Text>
          </Group>
          <Text visibleFrom="sm" fz="sm" c="dark.2">
            Consent-gated context for AI agents.
          </Text>
        </Group>

        <Group gap="sm" wrap="nowrap">
          {mock && (
            <Badge variant="default" radius="sm" ff="monospace" tt="uppercase" title="Backend not detected — running the contract-faithful mock">
              demo · mock
            </Badge>
          )}
          <Button component={Link} href="/pitch" variant="default" size="xs">
            Pitch
          </Button>
          <Button variant="default" size="xs" loading={resetting} onClick={onReset}>
            Reset demo
          </Button>
        </Group>
      </Group>
    </Box>
  );
}
