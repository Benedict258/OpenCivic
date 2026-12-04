import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LicenceCapGuard } from "../src/server/capguard.ts";

const fresh = () => join(mkdtempSync(join(tmpdir(), "oc-cap-")), "cap.json");
const DAY = 86_400_000;

function fill(guard: LicenceCapGuard, n: number, prefix = "u") {
  for (let i = 0; i < n; i++) expect(guard.admit(`${prefix}${i}`).skipNatlas).toBe(false);
}

describe("licence-cap guard", () => {
  it("admits and counts new users below the soft limit (900)", () => {
    const g = new LicenceCapGuard({ path: fresh(), limit: 1000, softRatio: 0.9 });
    fill(g, 899);
    expect(g.status()).toMatchObject({ active: 899, band: "normal" });
    expect(g.admit("user-900").skipNatlas).toBe(false);
    expect(g.status()).toMatchObject({ active: 900, band: "soft" });
  });

  it("at 900: new users skip N-ATLaS and are not counted; returning users keep it", () => {
    const g = new LicenceCapGuard({ path: fresh(), limit: 1000, softRatio: 0.9 });
    fill(g, 900);
    expect(g.admit("newcomer").skipNatlas).toBe(true);
    expect(g.status().active).toBe(900);
    expect(g.admit("u0").skipNatlas).toBe(false);
  });

  it("at 1,000: nobody uses N-ATLaS, including returning users", () => {
    const path = fresh();
    const users: Record<string, string> = {};
    const today = new Date().toISOString().slice(0, 10);
    for (let i = 0; i < 1000; i++) users[`u${i}`] = today;
    writeFileSync(path, JSON.stringify({ version: 1, users, gatewayCapUntil: null }));
    const g = new LicenceCapGuard({ path, limit: 1000, softRatio: 0.9 });
    expect(g.status()).toMatchObject({ active: 1000, band: "full" });
    expect(g.admit("u5").skipNatlas).toBe(true);
    expect(g.admit("newcomer").skipNatlas).toBe(true);
  });

  it("keeps the count across restarts", () => {
    const path = fresh();
    fill(new LicenceCapGuard({ path, limit: 1000, softRatio: 0.9 }), 25);
    const restarted = new LicenceCapGuard({ path, limit: 1000, softRatio: 0.9 });
    expect(restarted.status().active).toBe(25);
    expect(restarted.admit("u3").skipNatlas).toBe(false);
    expect(restarted.status().active).toBe(25);
  });

  it("forgets users not seen for 30 days", () => {
    const path = fresh();
    let now = new Date("2026-12-01T10:00:00Z");
    const g = new LicenceCapGuard({ path, limit: 1000, softRatio: 0.9, now: () => now });
    fill(g, 10);
    now = new Date(now.getTime() + 31 * DAY);
    expect(g.status().active).toBe(0);
  });

  it("stops using N-ATLaS for an hour after the gateway reports its cap", () => {
    let now = new Date("2026-12-01T10:00:00Z");
    const g = new LicenceCapGuard({ path: fresh(), limit: 1000, softRatio: 0.9, now: () => now });
    fill(g, 3);
    g.markGatewayCap();
    expect(g.admit("u1").skipNatlas).toBe(true);
    now = new Date(now.getTime() + 61 * 60_000);
    expect(g.admit("u1").skipNatlas).toBe(false);
  });

  it("treats a corrupt counter file as full rather than resetting to zero", () => {
    const path = fresh();
    writeFileSync(path, "{not json");
    const g = new LicenceCapGuard({ path, limit: 1000, softRatio: 0.9 });
    expect(g.admit("anyone").skipNatlas).toBe(true);
  });
});
