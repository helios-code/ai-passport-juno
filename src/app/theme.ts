import { createTheme, type MantineColorsTuple } from "@mantine/core";

// Editorial two-tone + semantic status palette. Ten shades per Mantine spec.
// granted = green, denied = red (#DC2626), step-up / pending = amber.
const grant: MantineColorsTuple = [
  "#e8f9ef", "#d0f0dd", "#a1e2bb", "#6ed396", "#47c877",
  "#2fc266", "#22c55e", "#17a34a", "#12833c", "#0b6630",
];
const danger: MantineColorsTuple = [
  "#fdeaea", "#f8d0d0", "#f0a3a3", "#e97373", "#e24a4a",
  "#dd2f2f", "#dc2626", "#b91c1c", "#991b1b", "#7a1616",
];
const amber: MantineColorsTuple = [
  "#fef5e7", "#fde6c2", "#fbd28a", "#f9bd52", "#f7ab29",
  "#f59e0b", "#d98709", "#b06e08", "#8a5606", "#6e4405",
];
// Two-tone ink -> paper. dark[7] is the body ground (#18181B),
// dark[0] the primary text (#FAFAFA). Neutral zinc ramp between.
const dark: MantineColorsTuple = [
  "#fafafa", "#e4e4e7", "#a1a1aa", "#71717a", "#52525b",
  "#3f3f46", "#27272a", "#18181b", "#141416", "#0f0f11",
];

export const theme = createTheme({
  fontFamily: 'var(--font-display), "Fira Sans", system-ui, sans-serif',
  fontFamilyMonospace: 'var(--font-mono), "Fira Code", ui-monospace, monospace',
  headings: {
    fontFamily: 'var(--font-display), "Fira Sans", system-ui, sans-serif',
    fontWeight: "700",
  },
  primaryColor: "grant",
  primaryShade: { light: 6, dark: 6 },
  defaultRadius: "sm",
  white: "#fafafa",
  black: "#18181b",
  colors: { grant, danger, amber, dark },
});
