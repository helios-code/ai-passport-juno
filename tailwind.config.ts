import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // ground + layered surfaces (two-tone editorial ink: #18181B / #FAFAFA)
        ink: "#18181b",
        surface: "#202023",
        raised: "#27272a",
        hairline: "rgba(250,250,250,0.10)",
        // text
        fg: "#fafafa",
        muted: "#a1a1aa",
        faint: "#71717a",
        // WITH ego.ist — granted = green (the governed, consented side)
        passport: "#22c55e",
        "passport-soft": "rgba(34,197,94,0.12)",
        grant: "#22c55e",
        "grant-soft": "rgba(34,197,94,0.12)",
        // WITHOUT — denied / over-share = red; step-up / pending = amber
        danger: "#ef4444",
        "danger-soft": "rgba(239,68,68,0.12)",
        warn: "#f59e0b",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      letterSpacing: {
        tightest: "-0.04em",
      },
      keyframes: {
        "rise-in": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "receipt-in": {
          "0%": { opacity: "0", transform: "translateY(20px) scale(0.98)" },
          "60%": { opacity: "1" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "pulse-soft": {
          "0%,100%": { opacity: "1" },
          "50%": { opacity: "0.45" },
        },
      },
      animation: {
        "rise-in": "rise-in 0.5s cubic-bezier(0.22,1,0.36,1) both",
        "receipt-in": "receipt-in 0.6s cubic-bezier(0.22,1,0.36,1) both",
        "pulse-soft": "pulse-soft 1.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
