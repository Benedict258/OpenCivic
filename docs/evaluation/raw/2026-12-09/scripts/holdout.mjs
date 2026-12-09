import fs from "node:fs";
// topic: { language: [belongs, near miss] }. Written after tuning, run once, never tuned against.
const T = {
  "voting-hours": {
    en: ["At what hour does accreditation begin on election day?", "What are the opening hours of the INEC office?"],
    ha: ["Da karfe nawa ake gama kada kuri'a?", "Kwana nawa kafin zabe ake daina rajista?"],
    yo: ["Aago melo ni won maa ti ibudo idibo?", "Ojo melo saaju idibo ni iforukosile n pari?"],
    ig: ["Kedu mgbe a na-emechi ntuli aka?", "Ubochi ole tupu ntuli aka ka ndebanye aha na-akwusi?"],
  },
  "find-polling-unit": {
    en: ["I don't know where my polling station is, how can I tell?", "How many voters are allotted to one polling unit?"],
    ha: ["Ban san inda zan kada kuri'a ba, yaya zan sani?", "Masu zabe nawa ake ware wa rumfar zabe daya?"],
    yo: ["Mi o mo ibi ti mo ti maa dibo, bawo ni mo se le mo?", "Oludibo melo ni won maa n fi si ibudo idibo kan?"],
    ig: ["Amaghi m ebe m ga-atu vootu, kedu ka m ga-esi mara?", "Mmadu ole ka a na-enye otu ebe ntuli aka?"],
  },
  "transfer-registration": {
    en: ["I relocated from Kano to Lagos. How do I vote in Lagos now?", "Can I move around the polling unit after voting?"],
    ha: ["Na tashi daga Kano zuwa Legas, ta yaya zan yi zabe a Legas?", "Zan iya zagayawa a rumfar zabe bayan na kada kuri'a?"],
    yo: ["Mo kuro ni Kano lo si Eko, bawo ni mo se le dibo ni Eko?", "Se mo le rin kiri ni ibudo idibo leyin ti mo dibo?"],
    ig: ["Esi m na Kano kwaga Lagos, kedu ka m ga-esi tuo vootu na Lagos?", "Enwere m ike igagharia n'ebe ntuli aka mgbe m tuchara vootu?"],
  },
  "downloadable-voter-card": {
    en: ["Will they accept the soft copy of my voter card on my phone?", "My PVC got torn, what should I do?"],
    ha: ["Za a karbi hoton katin zabena da ke wayata?", "Katin PVC dina ya yage, me zan yi?"],
    yo: ["Se won a gba aworan kaadi idibo mi lori foonu?", "PVC mi ti ya, kini ki n se?"],
    ig: ["Ha ga-anabata foto kaadi vootu m di n'ekwenti?", "PVC m adowala, gini ka m ga-eme?"],
  },
  "queue-at-close-of-poll": {
    en: ["I arrived before 2.30 and have not voted yet. Will they send me away?", "Why are the queues at polling units so long?"],
    ha: ["Na isa kafin karfe 2:30 amma ban yi zabe ba, za a kore ni?", "Me ya sa layin zabe yake da tsawo?"],
    yo: ["Mo de saaju aago 2:30 sugbon mi o tii dibo, se won a le mi?", "Kilode ti ila idibo fi maa n gun?"],
    ig: ["Abiara m tupu elekere 2:30 ma atubeghi m vootu, ha ga-achupu m?", "Gini mere ahiri ntuli aka ji adi ogologo?"],
  },
};
const cases = Object.entries(T).flatMap(([topic, langs]) =>
  Object.entries(langs).flatMap(([language, [pos, neg]]) => [
    { topic, language, question: pos, expect: topic },
    { topic, language, question: neg, expect: null },
  ]),
);
fs.writeFileSync("eval/routing-holdout.json", JSON.stringify({ _note: "Held out: written after the triggers were tuned and not tuned against. Hausa, Yoruba and Igbo wording is unreviewed, needs native speaker.", cases }, null, 1) + "\n");
