import { spawn } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const freePort = () =>
  new Promise<number>((resolve) => {
    const s = createServer().listen(0, () => {
      const { port } = s.address() as { port: number };
      s.close(() => resolve(port));
    });
  });

describe("start-up as on a host with temporary storage", () => {
  it("listens on PORT and starts with a data directory that does not exist yet", async () => {
    const port = await freePort();
    const dataDir = join(mkdtempSync(join(tmpdir(), "oc-start-")), "var");
    // No .env file is read: only the variables given here, as on a hosting dashboard.
    const child = spawn(process.execPath, ["src/server/index.ts"], {
      env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, PORT: String(port), HOST: "127.0.0.1", DATA_DIR: dataDir, MODEL_MODE: "mock" },
      stdio: "ignore",
    });
    try {
      const base = `http://127.0.0.1:${port}`;
      let health: Response | undefined;
      for (let i = 0; i < 200 && !health; i++) {
        health = await fetch(`${base}/api/health`).catch(() => undefined);
        if (!health) await new Promise((r) => setTimeout(r, 100));
      }
      expect(health?.status).toBe(200);
      const report = await fetch(`${base}/api/feedback`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-oc-session": "startup-test-session-1" },
        body: JSON.stringify({ answerId: "00000000-0000-4000-8000-000000000000", language: "en", status: "answered", passageIds: [], libraryVersion: "test", provider: "mock", problem: "unclear", consent: false }),
      });
      expect(report.ok).toBe(true);
      expect(existsSync(join(dataDir, "feedback.jsonl"))).toBe(true);
    } finally {
      child.kill();
    }
  }, 30_000);
});
