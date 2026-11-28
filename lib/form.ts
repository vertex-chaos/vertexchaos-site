// Pure helpers for the contact form (unit-tested).

import { allPackages } from "./services";

export const LIMITS = { name: 100, email: 254, message: 5000 } as const;

/** Package id from a URL query string, only if it is a real package. */
export function serviceFromSearch(search: string): string | null {
  const id = new URLSearchParams(search).get("service");
  if (!id) return null;
  return allPackages.some((p) => p.id === id) ? id : null;
}

/** Human-readable error from a Formspree JSON error body. */
export function formspreeError(body: unknown): string {
  const fallback = "Something went wrong sending your message. Please try again, or message me on Upwork.";
  if (!body || typeof body !== "object" || !("errors" in body)) return fallback;
  const errors = (body as { errors?: unknown }).errors;
  if (!Array.isArray(errors)) return fallback;
  const msgs = errors
    .map((e) => (e && typeof e === "object" && "message" in e ? String((e as { message: unknown }).message) : ""))
    .filter((m) => m.trim().length > 0);
  return msgs.length > 0 ? msgs.join(" ") : fallback;
}
