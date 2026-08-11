import "@mantine/core/styles.css";
import "./globals.css";

import type { Metadata } from "next";
import { Fira_Sans, Fira_Code } from "next/font/google";
import {
  ColorSchemeScript,
  MantineProvider,
  mantineHtmlProps,
} from "@mantine/core";
import { theme } from "./theme";

// Self-hosted by next/font — no external CDN request. Fira Sans for prose,
// Fira Code for all data / receipts / paths / signatures.
const display = Fira_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const mono = Fira_Code({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ego.ist — Consent-Gated Agent Context",
  description:
    "An AI agent needs to know you to act well. Without a passport it re-quizzes you or slurps everything. With ego.ist you approve specific fields, for a stated purpose, for a set duration — and every read and write lands in a signed receipt you own.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      {...mantineHtmlProps}
      className={`${display.variable} ${mono.variable}`}
    >
      <head>
        <ColorSchemeScript forceColorScheme="dark" />
      </head>
      <body>
        <MantineProvider theme={theme} forceColorScheme="dark">
          {children}
        </MantineProvider>
      </body>
    </html>
  );
}
