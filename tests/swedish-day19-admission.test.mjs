import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { refreshAdmission } from "../scripts/admission.mjs";
const rules = JSON.parse(readFileSync(new URL("../data/admission-sources.json", import.meta.url), "utf8"));
const collect = async (id, pages) => {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], rules, new Map(), async url => pages[url] ?? "",
    async (_label, action) => { try { return await action(); } catch { return undefined; } }, "2026-12-31T11:17:31Z", "2026-12-31");
  return section.admission ?? [];
};

test("Grand Hôtel separate day offers preserve breakfast and massage product terms", async () => {
  const id = "grand-hotel-nordic-spa", url = rules[id][0].url;
  const html = `<main><h2>SPAENTRÉ: NORDISKA BADET DE LUXE</h2><p>Tid: Du bestämmer takten, men avsätt minst 2 timmar<br>Pris: 2 250 kr eller 750 kr som tillägg till behandling</p><p>Entré ingår om man har en bokad behandling, det finns då möjlighet att lägga till den Nordiska badritualen för 750 kr.</p><h2>GRAND START</h2><p>(frukost + spa) Börja dagen i Cadierbaren med en Grand Frukost och njut av Nordiska badet.</p><p>Pris: 2 450 kr, endast mån-tors.</p><h2>HEAD START</h2><p>(frukost + spa) Börja dagen i Cadierbaren för en Grand Frukost, följt av massage på 45 min och ett dopp. Eller gör allt i omvänd ordning.</p><p>Pris: 2 650 kr, mån-sön.</p></main>`;
  const rows = await collect(id, { [url]: html });
  assert.deepEqual(rows.map(row => row.prices), [["Pris: 2 250 kr eller 750 kr som tillägg till behandling"],["Pris: 2 450 kr, endast mån-tors."],["Pris: 2 650 kr, mån-sön."]]);
  assert(rows[0].terms.some(line => line.includes("avsätt minst 2 timmar")));
  assert.equal((await collect(id, { [url]: html.replace("HEAD START", "Hotellpaket") })).length, 2);
});

test("Riviera pool day admission retains the winter season, exclusions and time", async () => {
  const id = "hotel-riviera-strand-poolhus", url = rules[id][0].url;
  const html = `<body class="page-id-10969"><main><ul><li>Tillgång till Poolhuset, japanska pooler och bastu kl. 13.00–17.00</li><li>Lunchbuffé i restaurangen kl 12.00</li></ul><p>Erbjuds söndag–torsdag under oktober–april.<br>Erbjuds inte under lov, jul och nyår, 18 december och 3 januari.</p><p>Pris (vuxen): från 495 kr<br>Pris för medföljande barn från 350 kr, inklusive lunch och badrock</p></main></body>`;
  const rows = await collect(id, { [url]: html });
  assert.equal(rows[0].prices.length, 2);
  assert(rows[0].terms.includes("Erbjuds inte under lov, jul och nyår, 18 december och 3 januari."));
  assert.deepEqual(await collect(id, { [url]: html.replace("page-id-10969", "page-id-99999") }), []);
});

test("Selma family package is not adult only, and the calendar is conditional", async () => {
  const id = "selma-spa-sunne", [breakfast,lunch] = rules[id].slice(-2).map(rule => rule.url);
  const html = (meal,slot,fee) => `<main><h1>Dagspa med ${meal} – familj</h1><p>Paketet är tillgängligt under utvalda perioder, läs mer om våra familjerperioder här.</p><h5>Tillgängliga tider visas i bokningskalendern först när ni har valt antal vuxna och barn.</h5><ul><li>Tillgång till vårt spa- och wellnessområde ${slot}.</li><li>Bokningsbart för sällskap med barn (2-12 år).</li></ul><h5>${fee}</h5></main>`;
  const b = html("frukost", "09:00-13:00", "549 SEK per vuxen och 349 SEK per barn");
  const l = html("lunch", "11:00-15:00", "599 SEK per vuxen och 399 SEK per barn");
  const rows = await collect(id, { [breakfast]: b, [lunch]: l });
  assert.deepEqual(rows.map(row => row.prices), [["549 SEK per vuxen och 349 SEK per barn"],["599 SEK per vuxen och 399 SEK per barn"]]);
  assert(rows[0].terms.some(row => row.includes("utvalda perioder")));
  assert.equal((await collect(id, { [breakfast]: b.replace("2-12 år", "6-12 år"), [lunch]: l })).length, 1);
});
