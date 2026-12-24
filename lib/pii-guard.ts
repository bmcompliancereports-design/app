import { tone, TONE_SAY } from "./kindness";
import { LIMITS } from "./types";

export type Field = "name" | "message";
export type Draft = Record<Field, string>;
export type GuardResult = {
  clean: Draft;
  /** Must be fixed by the writer before sending. */
  errors: Partial<Record<Field, string>>;
  /** Allowed through, but pointed out to the moderator. */
  flags: string[];
};

const PRIVATE: { test: RegExp; say: string }[] = [
  { test: /[^\s@]+@[^\s@]+\.[a-z]{2,}/i, say: "May email address dito. Pakialis muna, kasi makikita ito ng lahat." },
  { test: /(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(?:com|net|org|ph|me|ly|gg|io|co|link|site|online)\b/i, say: "May link dito. Salita lang muna ang ating pamasko." },
  { test: /(?:^|\s)@[a-z0-9_.]{3,}/i, say: "May social media account dito. Pakialis muna." },
  { test: /\b(?:blk|block|lot|unit|bahay|house)\s*(?:no\.?|#|blg\.?)?\s*\d+/i, say: "May numero ng bahay dito. Pakialis muna, para ligtas kayo." },
  { test: /(?:^|\s)#?\d{1,5}\s+[\p{L}.\s]{2,30}\b(?:st|street|kalye|ave|avenue|road|rd|drive)\b/iu, say: "May buong address dito. Pakialis muna, para ligtas kayo." },
];
const PHONE = "May numero ng telepono o account dito. Pakialis muna, kasi makikita ito ng lahat.";

const MONEY = /\b(?:gcash|paymaya|maya\s+account|donat\w*|donasyon|ayuda|pautang|abuloy|limos|padalhan|bank\s+account)\b/i;
const POLITICS = /\b(?:iboto|ibotante|vote|kampanya|kandidato|halalan|eleksyon|re-?election)\b/i;
const NAMELESS = /^(?:anonymous|anon|anonimo|unknown|no\s*name|walang\s+pangalan|secret|sikreto|n\/?a|test|x+)\W*$/i;

/** Remove look-alike and invisible characters so rules see what a reader sees. */
export function normalise(input: string, multiline = false): string {
  const s = input.normalize("NFKC").replace(/[\p{Cc}\p{Cf}]/gu, (c) => (c === "\n" ? "\n" : c === "\t" ? " " : c === "\u200d" ? c : ""));
  return multiline
    ? s.replace(/[^\S\n]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n").trim()
    : s.replace(/\s+/g, " ").trim();
}

/** Seven or more digits, allowing the separators people put in phone and account numbers. */
function hasLongNumber(s: string): boolean {
  for (const run of s.match(/\+?\d(?:[\s().\-–/]{0,2}\d)+/g) ?? []) {
    const digits = run.replace(/\D/g, "");
    // "2026 2027", "2026-2027" and "12/25/2026" are dates, not phone numbers.
    if (/^(?:19|20)\d\d(?:19|20)\d\d$/.test(digits)) continue;
    if (/^\d{1,2}[/.-]\d{1,2}[/.-]\d{4}$/.test(run)) continue;
    if (digits.length >= 7) return true;
  }
  return false;
}

const count = (s: string) => [...s].length;

export function guard(raw: Draft): GuardResult {
  const clean: Draft = {
    name: normalise(raw.name), message: normalise(raw.message, true),
  };
  const errors: GuardResult["errors"] = {};
  for (const f of ["name", "message"] as const) {
    const v = clean[f];
    const max = f === "message" ? LIMITS.messageMax : LIMITS[f];
    if (count(v) > max) errors[f] = `Hanggang ${max} titik lang.`;
    else if (hasLongNumber(v)) errors[f] = PHONE;
    else {
      const hit = PRIVATE.find((r) => r.test.test(v));
      if (hit) errors[f] = hit.say;
    }
  }
  if (!errors.name && !/\p{L}/u.test(clean.name)) errors.name = "Kanino galing ang pagbati? Palayaw lang, ayos na.";
  else if (!errors.name && NAMELESS.test(clean.name)) errors.name = "Ilagay ang pangalan o palayaw mo, para alam nila kung sino ang bumabati.";
  if (!errors.message && count(clean.message) < LIMITS.messageMin) errors.message = "Isulat muna ang pagbati mo.";

  const said = tone(clean.message), called = tone(clean.name);
  if (!errors.message && (said === "refuse" || said === "care")) errors.message = TONE_SAY[said];
  if (!errors.name && (called === "refuse" || called === "care")) errors.name = TONE_SAY.name;

  const all = Object.values(clean).join("\n");
  const flags: string[] = [];
  if (said === "doubt" || called === "doubt") flags.push("baka negatibo");
  if (MONEY.test(all)) flags.push("pera o donasyon");
  if (POLITICS.test(all)) flags.push("pampulitika");
  const letters = clean.message.replace(/[^\p{L}]/gu, "");
  if (letters.length > 20 && letters === letters.toUpperCase()) flags.push("puro malaking titik");
  return { clean, errors, flags };
}
