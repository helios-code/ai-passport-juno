import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // ground + layered surfaces (deep, warm-neutral ink)
        ink: "#0a0a0f",
        surface: "#0e0e16",
        raised: "#15151f",
        hairline: "rgba(255,255,255,0.09)",
        // text
        fg: "#ededf2",
        muted: "#8b8b9a",
        faint: "#585866",
        // WITH ego.ist — calm, governed
        passport: "#6366f1",
        "passport-soft": "rgba(99,102,241,0.12)",
        grant: "#34d399",
        "grant-soft": "rgba(52,211,153,0.12)",
        // WITHOUT — danger / over-share
        danger: "#f43f5e",
        "danger-soft": "rgba(244,63,94,0.10)",
        warn: "#fbbf24",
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
        "stamp-in": {
          "0%": { opacity: "0", transform: "rotate(-6deg) scale(1.4)" },
          "70%": { opacity: "1", transform: "rotate(-6deg) scale(0.94)" },
          "100%": { opacity: "1", transform: "rotate(-6deg) scale(1)" },
        },
        "pulse-soft": {
          "0%,100%": { opacity: "1" },
          "50%": { opacity: "0.45" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "rise-in": "rise-in 0.5s cubic-bezier(0.22,1,0.36,1) both",
        "receipt-in": "receipt-in 0.6s cubic-bezier(0.22,1,0.36,1) both",
        "stamp-in": "stamp-in 0.45s cubic-bezier(0.34,1.56,0.64,1) both",
        "pulse-soft": "pulse-soft 1.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
