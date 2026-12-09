import { readFileSync, writeFileSync } from "node:fs";
const p = "data/glossary.json";
const g = JSON.parse(readFileSync(p, "utf8"));
const pu = g.terms.find((x) => x.id === "polling_unit");
pu.expand = pu.expand.filter((e) => !["establishment of polling units", "voting at appropriate polling unit", "allotted"].includes(e));
g.terms.push({
  id: "find_polling_unit",
  en: "Finding your polling unit",
  explain_en: "How a voter finds out which polling unit they are allotted to.",
  local: {},
  local_draft: { ha: ["gano wajen da zan yi zaɓe"], yo: ["mọ ibùdó ìdibò"], ig: ["chọta ebe m ga-atụ vootu"] },
  match_en: ["find my polling unit", "where is my polling unit", "locate my polling unit", "which polling unit"],
  expand: ["establishment of polling units", "voting at appropriate polling unit", "allotted"],
});
writeFileSync(p, JSON.stringify(g, null, 2) + "\n");
