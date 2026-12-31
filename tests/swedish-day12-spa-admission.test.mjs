import test from "node:test";
import assert from "node:assert/strict";
import { refreshAdmission } from "../scripts/admission.mjs";
import sources from "../data/admission-sources.json" with {type:"json"};

const collect = async (id, pages, rules = sources[id]) => {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], { [id]: rules }, new Map(),
    u => Promise.resolve(pages[u] ?? ""), async (_label, run) => { try { return await run(); } catch { return undefined; } },
    "2026-12-31T11:08:00Z", "2026-12-31");
  return section.admission ?? [];
};
const group = html => '<div class="wp-block-group">' + html + '</div>';

test("Arken uses named four-hour and all-day offers, not membership or misleading luxury teaser", async () => {
  const id = "arken-art-garden-spa";
  const [half, full, luxury] = sources[id].map(rule => rule.url);
  const pages = {
    [half]: "<main><h1>Njuta halvdag</h1><ul><li>Fyra timmar på Art Garden Spa</li></ul>" + group("<h3>Pris från 495:-/person</h3>") + "</main>",
    [full]: "<main><h1>Hela dagen</h1><ul><li>Tillgång till Art Garden Spa kl. 09.00–21.00</li><li>Valfri 25-minuters behandling</li></ul>" + group("<p>Priser:</p><ul><li>Måndag–torsdag: 1595:-</li><li>Fredag: 1795:-</li><li>Lördag–söndag: 2195:-</li></ul>") + "</main>",
    [luxury]: "<main><h1>Njuta lyx halvdag</h1><ul><li>Fyra timmar på Art Garden Spa</li><li>Valfri 25-minuters behandling</li></ul>" + group("<p>Tider och priser</p><p>Måndag–torsdag: Förmiddag 1095:- | Eftermiddag 1195:- | Kväll 1295:-</p><p>Fredag: Förmiddag 1195:- | Eftermiddag 1395:- | Kväll 1495:-</p><p>Lördag–söndag: Förmiddag 1395:- | Eftermiddag 1395:- | Kväll 1495:-</p>") + group("<h3>Pris: 1095:-/person</h3>") + "</main>",
  };
  const entries = await collect(id, pages);
  assert.deepEqual(entries.map(row => row.prices.length), [1,3,3]);
  assert.equal(entries[0].prices[0], "Pris från 495:-/person");
  assert(entries[2].prices.includes("Fredag: Förmiddag 1195:- | Eftermiddag 1395:- | Kväll 1495:-"));
  assert.equal((await collect(id, { ...pages, [half]: pages[half].replace("Fyra timmar på Art Garden Spa", "Medlemskap") })).length, 2);
});

test("Stenungsbaden retains distinct four-hour minimum and two-hour visitor/guest age rates", async () => {
  const id = "stenungsbaden-bluewater-spa", url = sources[id][0].url;
  const html = '<div class="faq-inner"><p>Spaentré på 4 timmar ger tillgång till hela spaet, gym och träningspass. Fr. 299 kr.</p></div>' +
    '<div class="faq-inner"><p>Ja, vi har kvällsspa på 2 timmar, 19.00–21.00 eller 21.00–23.00, med spa och gym. Priset för spaentré är 250 kr för vuxen och 150 kr för barn 0–12 år för boende gäster, och 299 kr för vuxen och 199 kr för barn 0–12 år för övriga gäster. Midnight Spa är en egen spatid 21.00–00.00.</p></div>' +
    '<div class="faq-inner"><p>Boende gäster kan lägga till spaentré för 100 kr.</p></div>';
  const entries = await collect(id, { [url]: html });
  assert.equal(entries[0].prices[0], "Fr. 299 kr.");
  assert.match(entries[1].prices[0], /299 kr för vuxen och 199 kr för barn 0–12 år för övriga gäster/);
  assert.equal((await collect(id, { [url]: html.replace("för övriga gäster", "för boende gäster") })).length, 1);
});

test("Villa Lovik's day spa breakfast teaser does not absorb other hotel packages", async () => {
  const id = "villa-lovik-spa", rules = sources[id].slice(-1), url = rules[0].url;
  const html = "<h1>Dagspa på Villa Lovik</h1><div class='wpb_wrapper'><h3>Dagspa med frukost från 295 kr/person</h3></div>" +
    "<div class='wpb_wrapper'><h3>från 648 kr/person</h3></div>";
  assert.deepEqual((await collect(id, { [url]: html }, rules)).map(e => e.prices), [["Dagspa med frukost från 295 kr/person"]]);
  assert.deepEqual(await collect(id, { [url]: html.replace("Dagspa på Villa Lovik", "Weekend") }, rules), []);
});
