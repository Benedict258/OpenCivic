import fs from "node:fs";
// Held out first: two questions per topic and language that belong to it, and two near misses. Nobody tunes against these.
const H = {
  "voting-hours": {
    en: [["How early can I cast my vote on election day?", "When is the latest I can still be accredited?"], ["How early before the election must I register?", "What time are results usually announced?"]],
    ha: [["Da sassafe daga yaushe zan iya jefa kuri'a?", "Lokacin karshe na tantance masu zabe yaushe ne?"], ["Tun yaushe kafin zabe ya kamata in yi rajista?", "Yaushe ake sanar da sakamakon zabe?"]],
    yo: [["Bawo ni mo se le tete dibo to ni ojo idibo, lati aago wo?", "Igba wo ni ayewo awon oludibo maa duro?"], ["Igba wo saaju idibo ni mo gbodo forukosile?", "Nigba wo ni won maa n kede esi idibo?"]],
    ig: [["N'isi ututu, kedu mgbe m ga-ebido itu vootu?", "Kedu oge ikpeazu a ga-anabata ndi ntuli aka maka nnyocha?"], ["Ogologo oge ole tupu ntuli aka ka m ga-edebanye aha?", "Olee mgbe a na-ekwuputa nsonaazu?"]],
  },
  "find-polling-unit": {
    en: ["Is there a way to look up the station assigned to me?|I registered long ago and forgot the place I am meant to vote at.", "Can a polling unit be inside a house?|How far from a polling unit must campaigning stop?"],
    ha: ["Akwai hanyar duba rumfar da aka ware mini?|Na manta wurin da ya kamata in yi zabe.", "Za a iya kafa rumfar zabe a cikin gida?|Nisan nawa daga rumfar zabe ake hana kamfen?"],
    yo: ["Se ona wa lati wo ibudo ti won yan fun mi?|Mo ti gbagbe ibi ti mo ye ki n ti dibo.", "Se ibudo idibo le wa ninu ile eniyan?|Bawo ni ipolongo se gbodo jinna to si ibudo idibo?"],
    ig: ["Enwere uzo m ga-esi lelee ebe e kenyere m?|Echefuru m ebe m kwesiri itu vootu.", "Enwere ike idowe ebe ntuli aka n'ime ulo?|Ebe ole site n'ebe ntuli aka ka a ga-akwusi mkpoosa?"],
  },
  "transfer-registration": {
    en: ["My new job is in another state. What must I do so I can vote there?|I want my name on the register where I live now, not where I first signed up.", "Can I move my car near the polling unit on election day?|Does INEC transfer officers between states before elections?"],
    ha: ["Sabon aikina yana wata jiha, me zan yi don in yi zabe a can?|Ina so sunana ya kasance a rajistar inda nake zaune yanzu.", "Zan iya kai motata kusa da rumfar zabe?|Shin INEC tana sauya wa jami'anta wurin aiki kafin zabe?"],
    yo: ["Ise tuntun mi wa ni ipinle miran, kini ki n se ki n le dibo nibe?|Mo fe ki oruko mi wa ninu iwe iforukosile ibi ti mo n gbe bayii.", "Se mo le gbe oko mi sunmo ibudo idibo?|Se INEC maa n gbe awon osise re lo si ipinle miran?"],
    ig: ["Oru ohuru m di na steeti ozo, gini ka m ga-eme ka m tuo vootu ebe ahu?|Achoro m ka aha m di na ndebanye ebe m bi ugbu a.", "Enwere m ike ibuga ugbo ala m nso ebe ntuli aka?|INEC o na-ebufe ndi oru ya na steeti ozo?"],
  },
  "downloadable-voter-card": {
    en: ["Will a picture of my card on my phone get me accredited?|I only have the paper version I got from the internet. Is that enough to vote?", "How do I check that my card details are correct?|Who is allowed to see my voter card?"],
    ha: ["Hoton katina a waya zai isa a tantance ni?|Takardar da na buga daga intanet kawai nake da ita, ta isa?", "Ta yaya zan duba ko bayanan katina daidai ne?|Wa ke da damar ganin katin zabena?"],
    yo: ["Se aworan kaadi mi lori foonu to fun ayewo?|Iwe ti mo te lati ori ayelujara nikan ni mo ni, se o to lati dibo?", "Bawo ni mo se le wo boya alaye kaadi mi pe?|Ta ni o le ri kaadi idibo mi?"],
    ig: ["Foto kaadi m n'ekwenti o ga-ezu maka nnyocha?|Naani akwukwo m biputara na intaneti ka m nwere, o ga-ezu itu vootu?", "Kedu ka m ga-esi lelee ma ihe di na kaadi m ziri ezi?|Onye nwere ike ihu kaadi vootu m?"],
  },
  "lost-damaged-card": {
    en: ["Rain ruined my voter card and the writing cannot be read.|I cannot find my PVC anywhere at home.", "What happens if I lose my temporary slip at a rally?|Can INEC cancel an election if materials are destroyed?"],
    ha: ["Ruwan sama ya bata katin zabena, ba a iya karanta shi.|Na nemi PVC dina a gida ban gan shi ba.", "Me zai faru idan jami'i ya rasa takardar sakamako?|INEC za ta iya soke zabe idan kayan aiki sun lalace?"],
    yo: ["Ojo ti ba kaadi idibo mi je, a ko le ka a.|Mo wa PVC mi ni ile mi o ri.", "Kini yoo sele ti osise ba so iwe esi nu?|Se INEC le fagile idibo ti awon ohun elo ba baje?"],
    ig: ["Mmiri ozuzo emebiela kaadi vootu m, a pughi igu ya.|Achoro m PVC m n'ulo ahughi m ya.", "Gini ga-eme ma onye oru tufuo akwukwo nsonaazu?|INEC o nwere ike ikagbu ntuli aka ma ihe ndi e ji aru oru mebie?"],
  },
  "queue-at-close-of-poll": {
    en: ["It is nearly closing time and thirty people are still ahead of me. What now?|Do officials keep attending to those already waiting once the hour passes?", "Can I leave the queue and come back later?|Who keeps order among voters waiting in line?"],
    ha: ["Lokacin rufewa ya kusa kuma mutane da yawa suna gabana, yaya za a yi?|Shin jami'ai suna ci gaba da kula da masu jira bayan lokaci ya wuce?", "Zan iya barin layi in dawo daga baya?|Wa ke kula da tsari a layin masu zabe?"],
    yo: ["Akoko titi ti sunmole, opo eniyan si wa niwaju mi, kini yoo sele?|Se awon osise yoo tesiwaju lati da awon ti n duro lohun leyin akoko?", "Se mo le kuro lori ila ki n pada wa?|Ta ni o n se akoso ila awon oludibo?"],
    ig: ["Oge mmechi na-eru, otutu mmadu ka no n'ihu m, gini ga-eme?|Ndi oru ha ga-anogide na-elekota ndi na-eche mgbe oge gafere?", "Enwere m ike ipu n'ahiri laghachi?|Onye na-ahazi ahiri ndi ntuli aka?"],
  },
};
const split = (v) => (v.length === 1 || typeof v[0] === "string" ? v[0].split("|") : v);
const cases = [];
for (const [topic, langs] of Object.entries(H)) {
  for (const [language, pair] of Object.entries(langs)) {
    const [pos, neg] = pair.map((v) => (Array.isArray(v) ? v : v.split("|")));
    for (const question of pos) cases.push({ topic, language, question, expect: topic });
    for (const question of neg) cases.push({ topic, language, question, expect: null });
  }
}
fs.writeFileSync("eval/routing-holdout2.json", JSON.stringify({ _note: "Second held-out set, written before the topic examples. Nobody tunes triggers, examples or the threshold against it. Hausa, Yoruba and Igbo wording is unreviewed, needs native speaker.", cases }, null, 1) + "\n");

// Example questions for the semantic stage: different wording from the held-out set.
const E = {
  "voting-hours": ["What time do polling units open and close?", "When does voting start and when does it end?", "Karfe nawa ake bude rumfunan zabe a rufe su?", "Akoko wo ni ibudo idibo n si ti o si n ti?", "Kedu oge ebe ntuli aka na-emeghe ma na-emechi?"],
  "find-polling-unit": ["How do I find my polling unit?", "Where do I go to vote?", "Ta yaya zan gano rumfar zabena?", "Bawo ni mo se le mo ibudo idibo mi?", "Kedu ka m ga-esi chota ebe m ga-atu vootu?"],
  "transfer-registration": ["How do I transfer my voter registration to a new place?", "I have moved house, can I vote at my new address?", "Ta yaya zan mayar da rajistata zuwa sabon wuri?", "Bawo ni mo se le gbe iforukosile mi lo si ibi tuntun?", "Kedu ka m ga-esi bufee ndebanye aha m n'ebe ohuru?"],
  "downloadable-voter-card": ["Can I vote with a downloaded copy of my voter card?", "Can I vote without my PVC?", "Zan iya yin zabe da kwafin katin zabe da na sauke?", "Se mo le fi eda kaadi idibo ti mo gba sile dibo?", "Enwere m ike iji kaadi vootu m budatara tuo vootu?"],
  "lost-damaged-card": ["What should I do if my PVC is lost or damaged?", "My voter card was stolen, how do I replace it?", "Me zan yi idan katin zabena ya bace ko ya lalace?", "Kini ki n se ti PVC mi ba sonu tabi baje?", "Gini ka m ga-eme ma PVC m efuo ma o bu mebie?"],
  "queue-at-close-of-poll": ["Can I still vote if I am in the queue when polls close?", "What happens to people waiting in line at closing time?", "Idan ina kan layi lokacin da aka rufe, zan iya yin zabe?", "Ti mo ba wa lori ila nigba ti idibo pari, se mo le dibo?", "Oburu na m no n'ahiri mgbe ntuli aka mechiri, enwere m ike itu vootu?"],
};
fs.writeFileSync("data/topic-examples.json", JSON.stringify(E, null, 2) + "\n");
console.log(cases.length, "held-out cases");
