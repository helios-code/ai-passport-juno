import { DEMO } from "./contract";

// Human labels for dotted memory paths (JUNO recruitment vertical).
const LABELS: Record<string, string> = {
  "work.skills": "Skills",
  "work.history": "Work history",
  "work.cv": "CV",
  "work.references": "References",
  "goals.target_role": "Target role",
  "goals.mobility": "Mobility",
  "profile.current_salary": "Current salary",
  "profile.employer": "Current employer",
  "profile.dob": "Date of birth",
};

export function labelFor(path: string): string {
  return LABELS[path] ?? path;
}

// The namespace prefix, shown as a small mono tag (e.g. "work", "profile").
export function namespaceOf(path: string): string {
  return path.split(".")[0] ?? path;
}

// The field the demo user denies to prove per-field control (contract SSOT).
// It sits "beyond purpose": Juno asks for it but doesn't need it to brief the
// hiring team — salary never belongs in the brief.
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
