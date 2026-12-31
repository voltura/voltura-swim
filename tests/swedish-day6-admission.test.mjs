import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { refreshAdmission } from "../scripts/admission.mjs";

const rules = JSON.parse(readFileSync(new URL("../data/admission-sources.json", import.meta.url), "utf8"));
const collect = async (id, pages) => {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], rules, new Map(), async url => pages[url] ?? "",
    async (_label, action) => { try { return await action(); } catch { return undefined; } }, "2026-12-31T10:16:00Z", "2026-12-31");
  return section.admission ?? [];
};
const canonical = url => '<link rel="canonical" href="' + url + '">';

test("Sundsvall keeps public spa fees and day spa lunch separate from hotel guest discounts", async () => {
  const id = "elements-spa-sundsvall", [publicUrl, lunchUrl] = rules[id].map(rule => rule.url);
  const html = canonical(publicUrl) + '<div class="wp-block-column"><h4>Spaentré –allmänheten</h4>' +
    '<p>Entré:<br>Söndag-Fredag: 245:-<br>Lördag: 345:-<br>Barn 100:-<br>Vid bokning av spaentré får man ca. 2-3 timmars slottider beroende på dag</p>' +
    '<h4>GRUPPBOKNINGAR</h4></div><div class="wp-block-column"><h4>Spaentré –Hotellgäst</h4><p>Måndag-Söndag: 145:-</p></div>';
  const lunch = canonical(lunchUrl) + '<div class="single-event-page"><h3>Dagspa &amp; Lunch</h3><p>Pris: 425 sek/person</p></div>';
  const entries = await collect(id, { [publicUrl]: html, [lunchUrl]: lunch });
  assert.deepEqual(entries.map(row => row.prices), [["Söndag-Fredag: 245:-", "Lördag: 345:-", "Barn 100:-"], ["Pris: 425 sek/person"]]);
  assert.match(entries[0].terms[0], /2-3 timmars/);
  const changed = await collect(id, { [publicUrl]: html.replace("allmänheten", "Hotellgäst"), [lunchUrl]: lunch.replace("Dagspa &amp; Lunch", "Brunch") });
  assert.deepEqual(changed, []);
});

test("Vimmerby day spa prices retain time conditions, children's age restriction and senior eligibility", async () => {
  const id = "vimmerby-stadshotell-spa", url = rules[id][0].url;
  const html = '<h1>DAGSPA I SMÅLAND</h1><div class="article-dynamic-template-column"><p>TRILL IN</p>' +
    '<p>Spa - välj mellan tiderna nedan<br>9.00-12.00 torsdag - söndag<br>12.45-15.45 torsdag - söndag</p>' +
    '<p>16.30-19.30 måndag - söndag</p><p>Måndag - onsdag: 475 kr / person<br>(köp till ritual för 79:- / person)<br>Torsdag, fredag &amp; söndag: 740 kr / person inkl. sparitual</p><p>Lördag: 845 kr / person inkl. sparitual</p></div>' +
    '<div class="article-dynamic-template-column"><h2>BARFOTABARN</h2><p>*I vårt spa går man som barn upp till 12 år. Barn är välkomna från 6 år</p><p>På måndagar kl. 16:30-19:30 och utvalda spapass sänker vi åldersgränsen.</p><p>Måndag och utvalda spapass:<br>495 kr / vuxen</p><p>300 kr / barn*</p></div>' +
    '<div class="article-dynamic-template-column"><p>GOLDEN DAYS</p><p>Golden Days är vårt exklusiva dagspaket för dig som gått i pension eller är över 65 år.</p><p>• Spa 9.00-12.00</p><p>• Frukostbuffé</p><p>Torsdag och söndag: 545 kr / person</p></div>' +
    '<div class="article-dynamic-template-column"><p>Behandling 79 kr</p></div>';
  const entries = await collect(id, { [url]: html });
  assert.deepEqual(entries.slice(0, 3).map(row => row.prices), [
    ["Måndag - onsdag: 475 kr / person", "Torsdag, fredag & söndag: 740 kr / person inkl. sparitual", "Lördag: 845 kr / person inkl. sparitual"],
    ["Måndag och utvalda spapass: 495 kr / vuxen", "300 kr / barn*"],
    ["Torsdag och söndag: 545 kr / person"],
  ]);
  assert.match(entries[1].terms[0], /från 6 år/);
  assert.match(entries[2].terms[0], /över 65 år/);
  assert.deepEqual((await collect(id, { [url]: html.replace("från 6 år", "från 5 år").replace("över 65 år", "över 60 år") })).filter(row => row.prices.length).map(row => row.title), [entries[0].title]);
});
