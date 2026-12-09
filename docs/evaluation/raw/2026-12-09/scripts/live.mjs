const U = "https://opencivic-ng.fly.dev";
for (const [q, l] of [["Karfe nawa ake bude wuraren zaɓe da kulfe su?", "ha"], ["Akoko wo ni àwọn ibùdó ìdibò ń si ti wọn si ń tì?", "yo"], ["Kedu oge ndị ebe a na-atụ vootu na-emeghe ma na-emechi?", "ig"], ["What time do the polls close?", "en"]]) {
  const r = await (await fetch(U + "/api/ask", { method: "POST", headers: { "Content-Type": "application/json", "X-OC-Session": crypto.randomUUID() }, body: JSON.stringify({ question: q, language: l, detail: "simple" }) })).json();
  console.log(l, r.status, r.reason ?? "", "notices:", (r.notices ?? []).join(","), "|", (r.text ?? "").replace(/\n/g, " ").slice(0, 110));
}
