import { createHmac, randomBytes } from "node:crypto";

/**
 * Browser IDs. The browser makes one random ID and keeps it in local storage; no personal data is in it.
 * The server never stores or forwards that raw value: it HMACs it with a server secret first, and only the
 * hash is used as the SDK's `user` field (which the gateway hashes again before counting it).
 */
const BROWSER_ID = /^[A-Za-z0-9-]{16,64}$/;

export class SessionHasher {
  private readonly secret: Buffer;

  constructor(secret: string) {
    // Without a configured secret, use a per-process one: IDs then stop matching across restarts, which only
    // makes the cap count more conservative.
    this.secret = secret ? Buffer.from(secret) : randomBytes(32);
  }

  /** Returns the hashed ID, or null when the header is missing or malformed. */
  hash(browserId: string | undefined): string | null {
    if (!browserId || !BROWSER_ID.test(browserId)) return null;
    return `oc_${createHmac("sha256", this.secret).update(browserId).digest("hex").slice(0, 32)}`;
  }
}
