import { readFileSync, writeFileSync } from "node:fs";
const p = "data/glossary.json";
const g = JSON.parse(readFileSync(p, "utf8"));
const t = (id) => g.terms.find((x) => x.id === id);
const addUnique = (arr, items) => { for (const i of items) if (!arr.includes(i)) arr.push(i); };

// FAQ-007: polling unit
addUnique(t("polling_unit").expand, ["establishment of polling units", "voting at appropriate polling unit", "allotted"]);
t("polling_unit").local_draft = { ig: ["ebe m ga-atụ vootu"] };

// FAQ-008: photo of ballot
addUnique(t("photo").expand, ["secrecy of the ballot", "secret ballot", "show ballot paper", "ballot paper"]);

// FAQ-003: collecting a PVC
g.terms.push({
  id: "collect_pvc",
  en: "Collecting your voter card",
  explain_en: "How a registered voter gets the permanent voter card issued.",
  local: {},
  local_draft: { ha: ["karɓi katina", "karɓi katin"], yo: ["gba káàdì", "gba kaadi"], ig: ["nweta kaadị", "nweta kaadi"] },
  match_en: ["collect my pvc", "collect my permanent voter card", "get my pvc", "get my voter card", "collect my voter card"],
  expand: ["collect", "collection", "issue of voters card", "power to print or issue voters card", "voters card"],
});

// FAQ-020: voting away from home
g.terms.push({
  id: "away_from_home",
  en: "Voting away from where you registered",
  explain_en: "Whether a voter can vote in a state other than the one where they registered.",
  local: {},
  local_draft: { ha: ["waje da jahata", "waje da jihata"], yo: ["ẹ̀yìn ìpínlẹ̀ mi", "eyin ipinle mi"], ig: ["n'abụghị steeti m", "nọ n'abụghị steeti"] },
  match_en: ["outside my state", "away from home", "another state", "different state", "not in my state"],
  expand: ["transfer of registered voters", "voting at appropriate polling unit", "personal attendance", "resident"],
});

// FAQ-016: where to find official information
g.terms.push({
  id: "where_official_info",
  en: "Where to find official election information",
  explain_en: "Where INEC publishes information for voters.",
  local: {},
  local_draft: { ha: ["samun ingantattun bayanai"], yo: ["rí àwọn ìpinnu àti ìroyn", "ri awon ipinnu ati iroyn"], ig: ["achọta ezi ozi", "achota ezi ozi"] },
  match_en: ["official election information", "official information", "where can i find official"],
  expand: ["functions of the commission", "voter and civic education", "notice of election", "publish a notice"],
});
writeFileSync(p, JSON.stringify(g, null, 2) + "\n");
