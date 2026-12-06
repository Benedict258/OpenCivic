/**
 * Screens a question for personal data before anything else happens to it.
 * A match means the question is refused with a fixed message and is not sent to any model or stored.
 * Patterns are deliberately broad: a false positive costs the user a retype, a false negative leaks data.
 */
const PATTERNS: Array<{ kind: string; re: RegExp }> = [
  { kind: "email", re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/ },
  // Nigerian phone numbers: 0803..., +234 803..., 234803...
  { kind: "phone", re: /(?:\+?234[\s-]?|\b0)[789][01]\d[\s-]?\d{3}[\s-]?\d{4}\b/ },
  // NIN / BVN: 11 digits
  { kind: "id_number", re: /\b\d{11}\b/ },
  // Voter Identification Number: 19 alphanumeric characters containing digits
  { kind: "vin", re: /\b(?=[A-Za-z0-9]{19}\b)(?=[A-Za-z0-9]*\d)[A-Za-z0-9]{19}\b/ },
];

export function detectPersonalData(text: string): string[] {
  return PATTERNS.filter((p) => p.re.test(text)).map((p) => p.kind);
}

/**
 * Replaces anything the screen above would flag with a marker, for text that is stored rather than refused
 * (problem reports). Uses the same patterns, so what is refused in a question is never kept in a report.
 */
export function redactPersonalData(text: string): string {
  let out = text;
  for (const p of PATTERNS) out = out.replace(new RegExp(p.re.source, "g"), `[removed: ${p.kind}]`);
  return out;
}
