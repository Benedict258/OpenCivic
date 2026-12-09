import fs from "node:fs";
const p = "src/core/pipeline.ts";
const raw = fs.readFileSync(p, "utf8");
const eol = raw.includes("\r\n") ? "\r\n" : "\n";
let s = raw.replaceAll("\r\n", "\n");
const start = s.indexOf("    // 5a. Known failure patterns");
const end = s.indexOf("    // 5b. Deterministic figure check");
s = s.slice(0, start) + `    // 5a. Known failure patterns in a drafted answer (D-044). Before the figure check, so wrong hours get the fixed text.
    // With the claim check on, this runs after it instead, on what is left.
    const claiming = this.claimCheck && (!this.claimLanguages || this.claimLanguages.includes(language));
    const knownWrong = (draft: typeof grounding): AnswerResult | null => {
      if (!this.answerChecks) return null;
      const cited = new Set(draft.cited);
      const finding = checkAnswer(
        draft.displayText.replace(/\[[\d, ]+\]/g, " "),
        passages.filter((q) => cited.has(q.passageId)).map((q) => q.text).join(" "),
        [question, restated].join(" "),
      );
      if (!finding) return null;
      const fixed = finding.topic ? this.contested?.byId(finding.topic) : null;
      const diagnostics = ["answer check " + finding.check + ": " + finding.detail.slice(0, 120)];
      if (fixed) {
        return { ...base, status: "not_confirmed", reason: "contested", text: fixed.topic.message[language], citations: this.cite(fixed.passages.map((p) => p.id)), provenance: NO_PROVENANCE, notices: [...notices, ...(fixed.topic.kind === "fixed" ? [] : ["contested"])], diagnostics };
      }
      const passagesOnly = this.retrievalOnly(base, results, providerNotices, false);
      return { ...passagesOnly, notices: [...passagesOnly.notices, "claims_unverified"], diagnostics };
    };
    const early = claiming ? null : knownWrong(grounding);
    if (early) return early;

` + s.slice(end);
const marker = "    // 7. Relevance check on the text";
s = s.replace(marker, "    const late = claiming ? knownWrong(checked) : null;\n    if (late) return late;\n\n" + marker);
fs.writeFileSync(p, s.replaceAll("\n", eol));
