import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ego.ist — Agent Permission Passport",
  description:
    "An AI agent wants to act in the real world. Without a passport it overspends with no trace. With ego.ist, you grant a scoped permission — action + spend cap + expiry — and a signed receipt drops back in.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
