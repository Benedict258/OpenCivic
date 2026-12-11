import { describe, expect, it } from "vitest";
import { STRINGS, UI_REVIEWED } from "../web/src/i18n.ts";

const LANGS = ["en", "ha", "yo", "ig"] as const;

describe("web interface strings (D-059)", () => {
  it("every language has every key, non-empty", () => {
    const keys = Object.keys(STRINGS.en).sort();
    for (const l of LANGS) {
      expect(Object.keys(STRINGS[l]).sort()).toEqual(keys);
      for (const k of keys) expect((STRINGS[l] as Record<string, string>)[k].trim().length, `${l}.${k}`).toBeGreaterThan(0);
    }
  });

  it("placeholders survive translation", () => {
    for (const l of LANGS) {
      expect(STRINGS[l].tooMany).toContain("{seconds}");
      expect(STRINGS[l].reportThanks).toContain("{id}");
      expect(STRINGS[l].reportThanks).toContain("{days}");
      expect(STRINGS[l].fallback).toContain("{model}");
    }
  });

  it("the report confirmation promises no human review and warns reports can be lost", () => {
    expect(STRINGS.en.reportThanks).not.toMatch(/will be reviewed/i);
    expect(STRINGS.en.reportThanks).toMatch(/project lead/);
    expect(STRINGS.en.reportThanks).toMatch(/lost/);
  });

  it("non-English interface text stays marked unreviewed", () => {
    for (const l of ["ha", "yo", "ig"] as const) expect(UI_REVIEWED[l]).toBe(false);
  });
});
