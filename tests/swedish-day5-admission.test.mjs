import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { refreshAdmission } from "../scripts/admission.mjs";

const rules = JSON.parse(readFileSync(new URL("../data/admission-sources.json", import.meta.url), "utf8"));
const stamp = "2026-12-31T10:04:00Z";
const collect = async (id, html) => {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], rules, new Map(), async () => html,
    async (_label, action) => { try { return await action(); } catch { return undefined; } }, stamp, "2026-12-31");
  return section.admission ?? [];
};
const canonical = url => '<link rel="canonical" href="' + url + '">';

test("Spirit Spa reports the total private price for two people, not a solo admission or overnight fee", async () => {
  const id = "vallentuna-spirit-spa", url = rules[id][0].url;
  const html = canonical(url) + '<h1>Privat spa för två personer</h1><div class="post_wrapper"><p><strong>4 500kr för 2 personer /4 tim.</strong></p><p>Behandling 450 kr/person</p></div>';
  assert.deepEqual((await collect(id, html))[0].prices, ["4 500kr för 2 personer /4 tim."]);
  assert.deepEqual(await collect(id, html.replace("2 personer /4 tim.", "1 person /4 tim.")), []);
  assert.deepEqual(await collect(id, html.replace("Privat spa för två personer", "Boende för två personer")), []);
});

test("Riverside day packages preserve senior, weekday and weekend distinctions and meal inclusions", async () => {
  const id = "hestraviken-riverside-spa", url = rules[id][0].url;
  const html = canonical(url) + '<div class="text-content"><h5>Starta dagen med avkoppling</h5><h4>9:00–12:30</h4>' +
    '<h4>Vardag (Mån–Fre)</h4><p>Starta med vår lantfrukostbuffé före spa.</p><p>Pris från 610 kr</p>' +
    '<h4>Senior Deal (Mån–Onsd)</h4><p>Ett rabatterat erbjudande för seniorer 65+ år. Inkluderar kaffe och fralla.</p><p>Pris från 425 kr</p>' +
    '<h4>Lördag, Söndag &amp; Helgdag</h4><p>Njut av en räksmörgås i spacaféet eller på söndagar en brunch.</p><p>Pris från 710 kr</p></div>' +
    '<div class="text-content"><h5>En avkopplande eftermiddag i spa</h5><h4>13:30–16:30</h4>' +
    '<h4>Söndag ”Lazy Sunday” med brunch</h4><p>Starta med vår läckra brunch före spa.</p><p>Pris: 800 kr</p>' +
    '<h4>Eftermiddag med mat (Mån–Lör)</h4><p>Välj mellan en räksmörgås i spacaféet eller lunch.</p><p>Pris 660 kr</p></div>' +
    '<div class="text-content"><h5>Avkoppling &amp; middag i en magisk miljö</h5><h4>17:00–20:00</h4>' +
    '<h4>Kväll med middag (Mån–Lör)</h4><p>Börja kvällen i spa och avsluta med middag.</p><p>Pris från 880 kr</p>' +
    '<h4>Kväll med räksmörgås (Mån–Lör)</h4><p>Unna dig en avkopplande kväll i spa och njut av en räksmörgås.</p><p>Pris: Mån–Tors: 700 kr Fre–Lör: 900 kr</p></div>';
  const entries = await collect(id, html);
  assert.equal(entries.length, 3);
  assert.deepEqual(entries[0].prices, [
    "Vardag (Mån–Fre) – Pris från 610 kr", "Senior Deal (Mån–Onsd) – Pris från 425 kr", "Lördag, Söndag & Helgdag – Pris från 710 kr",
  ]);
  assert.match(entries[0].terms[1], /seniorer 65[+] år/);
  assert.deepEqual(entries[1].prices, ["Söndag ”Lazy Sunday” med brunch – Pris: 800 kr", "Eftermiddag med mat (Mån–Lör) – Pris 660 kr"]);
  assert.deepEqual(entries[2].prices, ["Kväll med middag (Mån–Lör) – Pris från 880 kr", "Kväll med räksmörgås (Mån–Lör) – Pris: Mån–Tors: 700 kr Fre–Lör: 900 kr"]);
  const changed = await collect(id, html.replace("65+ år", "55+ år"));
  assert.equal(changed.length, 2);
  assert.ok(!changed.some(entry => entry.prices.some(price => price.includes("425 kr"))));
});

test("Mossbylund keeps three category-specific starting prices separate from treatments and unrelated event offers", async () => {
  const id = "mossbylund-spa", url = rules[id][0].url;
  const card = (name, category, amount) => '<div class="et_pb_column et_pb_column_1_2"><h3>' + name + '</h3><p>från ' + amount +
    ':-/person</p><a href="https://boka.mossbylund.se/extras?category=' + category + '">Boka</a></div>';
  const html = canonical(url) + '<div class="et_pb_column">' +
    card("VARDAGSLYX PÅ RIKTIGT!", "Dagspa", 349) + card("Avsluta dagen med ett kvällsdopp", "Kv%C3%A4llsspa", 495) +
    card("maxa helgkänslan", "Helgspa", 595) + '<p>PRIS 245:-/person</p><p>Behandling 525:-</p></div>';
  assert.deepEqual((await collect(id, html)).flatMap(entry => entry.prices), ["från 349:-/person", "från 495:-/person", "från 595:-/person"]);
  assert.deepEqual((await collect(id, html.replace("category=Dagspa", "category=Behandlingar"))).flatMap(entry => entry.prices), ["från 495:-/person", "från 595:-/person"]);
  assert.deepEqual(await collect(id, html.replace("mossbylund.se/spa/", "mossbylund.se/hotell/")), []);
});
