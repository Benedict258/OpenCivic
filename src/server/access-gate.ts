import { createHash, timingSafeEqual } from "node:crypto";
import type { IncomingHttpHeaders } from "node:http";

/**
 * Temporary access gate for test tunnels (Benedict, 2026-12-06). Off unless TUNNEL_ACCESS_TOKEN is set; never set
 * in a deployment or the submission build (the Dockerfile forces it empty).
 *
 * When on, a request that arrived through a proxy or tunnel (it carries forwarding headers, which ngrok always
 * adds) or from a non-loopback address must send the token in the X-OC-Access header. Requests made on this
 * machine directly (the evaluation, local checks) are not affected.
 */
export const ACCESS_HEADER = "x-oc-access";
export const MIN_TOKEN_LENGTH = 24;

const FORWARDING = ["x-forwarded-for", "x-forwarded-host", "x-forwarded-proto", "forwarded"];
const LOOPBACK = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

export function isExternal(headers: IncomingHttpHeaders, remoteAddress: string | undefined): boolean {
  return FORWARDING.some((h) => headers[h] !== undefined) || !LOOPBACK.has(remoteAddress ?? "");
}

const digest = (s: string) => createHash("sha256").update(s).digest();

/** Constant-time comparison (both sides hashed to the same length first). */
export function tokenMatches(given: unknown, expected: string): boolean {
  if (typeof given !== "string" || !given || !expected) return false;
  return timingSafeEqual(digest(given), digest(expected));
}
