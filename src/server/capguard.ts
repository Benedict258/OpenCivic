import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { CapGuard } from "./app.ts";

/**
 * Licence-cap guard (design: docs/design/cap-guard.md, approved 2026-12-04).
 *
 * N-ATLaS allows 1,000 active end users per rolling 30 days. This guard counts hashed user IDs locally, ahead of
 * the gateway, and keeps the count across restarts in a small JSON file (hashed ID -> last-seen date, nothing else).
 *
 *   active < soft limit (900):            everyone uses N-ATLaS; new users are counted
 *   soft limit <= active < limit (1000):  returning users use N-ATLaS; new users do not (fallback or retrieval-only)
 *                                          and are not counted
 *   active >= limit, or the gateway said
 *   "licence cap reached" recently:       nobody uses N-ATLaS
 */
export type CapBand = "normal" | "soft" | "full";

interface CapFile {
  version: 1;
  /** hashed user ID -> last-seen day (YYYY-MM-DD) */
  users: Record<string, string>;
  /** Until when the gateway's own cap signal applies (ISO time), or null. */
  gatewayCapUntil: string | null;
}

const WINDOW_DAYS = 30;
const GATEWAY_CAP_HOLD_MS = 60 * 60 * 1000;

export class LicenceCapGuard implements CapGuard {
  private readonly path: string;
  private readonly limit: number;
  private readonly soft: number;
  private readonly now: () => Date;
  private state: CapFile;
  private lastPrune = "";

  constructor(options: { path: string; limit: number; softRatio: number; now?: () => Date }) {
    this.path = options.path;
    this.limit = options.limit;
    this.soft = Math.floor(options.limit * options.softRatio);
    this.now = options.now ?? (() => new Date());
    this.state = this.load();
    this.prune();
  }

  admit(userId: string): { skipNatlas: boolean } {
    this.prune();
    const today = this.day();
    const known = userId in this.state.users;
    if (known && this.state.users[userId] !== today) {
      this.state.users[userId] = today;
      this.save();
    }
    const band = this.band();
    if (band === "full") return { skipNatlas: true };
    if (known) return { skipNatlas: false };
    if (band === "soft") return { skipNatlas: true };
    this.state.users[userId] = today;
    this.save();
    return { skipNatlas: false };
  }

  /** Called when the gateway reports the licence cap: stop using N-ATLaS for an hour, then try again. */
  markGatewayCap(): void {
    this.state.gatewayCapUntil = new Date(this.now().getTime() + GATEWAY_CAP_HOLD_MS).toISOString();
    this.save();
  }

  status(): { active: number; limit: number; softLimit: number; band: CapBand } {
    this.prune();
    return { active: this.active(), limit: this.limit, softLimit: this.soft, band: this.band() };
  }

  private band(): CapBand {
    const gatewayCap = this.state.gatewayCapUntil && Date.parse(this.state.gatewayCapUntil) > this.now().getTime();
    const active = this.active();
    if (gatewayCap || active >= this.limit) return "full";
    if (active >= this.soft) return "soft";
    return "normal";
  }

  private active(): number {
    return Object.keys(this.state.users).length;
  }

  private day(): string {
    return this.now().toISOString().slice(0, 10);
  }

  /** Drops users not seen in the last 30 days. Runs at most once per day. */
  private prune(): void {
    const today = this.day();
    if (this.lastPrune === today) return;
    this.lastPrune = today;
    const cutoff = new Date(this.now().getTime() - WINDOW_DAYS * 86_400_000).toISOString().slice(0, 10);
    let changed = false;
    for (const [id, seen] of Object.entries(this.state.users)) {
      if (seen < cutoff) {
        delete this.state.users[id];
        changed = true;
      }
    }
    if (changed) this.save();
  }

  private load(): CapFile {
    if (!existsSync(this.path)) return { version: 1, users: {}, gatewayCapUntil: null };
    try {
      const parsed = JSON.parse(readFileSync(this.path, "utf8")) as CapFile;
      return { version: 1, users: parsed.users ?? {}, gatewayCapUntil: parsed.gatewayCapUntil ?? null };
    } catch {
      // A corrupt file must not silently reset the count to zero (that would over-admit): treat as full.
      return { version: 1, users: {}, gatewayCapUntil: new Date(this.now().getTime() + GATEWAY_CAP_HOLD_MS).toISOString() };
    }
  }

  /** Atomic write: temp file, then rename. */
  private save(): void {
    mkdirSync(dirname(this.path), { recursive: true });
    const tmp = `${this.path}.tmp`;
    writeFileSync(tmp, JSON.stringify(this.state));
    renameSync(tmp, this.path);
  }
}
