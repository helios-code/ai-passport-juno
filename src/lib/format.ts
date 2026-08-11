import { DEMO } from "./contract";

// Human labels for dotted memory paths.
const LABELS: Record<string, string> = {
  "style.preferences": "Style preferences",
  "profile.sizes": "Sizes",
  "commerce.budget": "Budget",
  "taste.palette": "Colour palette",
  "goals.occasion": "Occasion",
  "profile.dob": "Date of birth",
  "commerce.card_last4": "Payment card",
  "profile.employer": "Employer",
  "commerce.savings": "Savings",
  "purchases.history": "Past purchases",
};

export function labelFor(path: string): string {
  return LABELS[path] ?? path;
}

// The namespace prefix, shown as a small mono tag (e.g. "style", "commerce").
export function namespaceOf(path: string): string {
  return path.split(".")[0] ?? path;
}

// The field the demo user denies to prove per-field control (contract SSOT).
// It sits "beyond purpose": Aria asks for it but doesn't need it to style an outfit.
export function isOverreach(path: string): boolean {
  return path === DEMO.refusableField;
}

// Short human date, deterministic (no locale surprises in the demo).
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function shortTime(iso: string): string {
  const d = new Date(iso);
  const hh = d.getHours().toString().padStart(2, "0");
  const mm = d.getMinutes().toString().padStart(2, "0");
  return `${MONTHS[d.getMonth()]} ${d.getDate()} · ${hh}:${mm}`;
}

export function durationLabel(d: string): string {
  return d === "session" ? "session-only" : d === "24h" ? "24 hours" : "persistent";
}

// Pretty-print scoped JSON with stable key order for projector legibility.
export function prettyJson(obj: Record<string, unknown>): string {
  const keys = Object.keys(obj);
  if (keys.length === 0) return "{}";
  const body = keys.map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(obj[k])}`).join(",\n");
  return `{\n${body}\n}`;
}
