import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { languages } from "../src/i18n.ts";
import { markets } from "../src/markets.ts";
import { poolLabel } from "../src/pool-labels.ts";

// Keep individual attractions and proper names recognisable on site.
const names = new Set([
  "Paradisbukta",
  "Bølgen",
  "Akvedukten",
  "Grotta",
  "Gangåsvatnet",
  "Riviera Pool",
  "Jacuzzi",
  "Onsen",
  "Caldarium",
  "Vestkantbadet",
  "Pirates Island Pool",
  "Aqua Arena",
  "Oasen",
  "Strandbredden",
  "JungleFish Pool",
  "Bláa Lónið",
  "Retreat Lagoon",
  "Grettislaug",
  "Jarlslaug",
  "Sky Lagoon",
  "Fosslaug",
  "Barðslaug",
  "Guðrúnarlaug",
  "Miniäventyret",
  "Drakpool",
  "Piratvika",
  "Croco Island",
  "Salongsbadet",
  "Pink Roof Pool",
  "Courtyard Pool",
  "Lilla Havet",
  "Knattelandet",
  "Trollbassängen",
  "Ägget",
  "Trollgölen",
  "Simmet",
  "Baltiska havet",
  "Nordsjön",
  "Bottenviken",
  "Plaskan",
  "Mareldspoolen",
  "Karamellstranden",
  "Resort Pool",
  "Pluppbassängen",
  "Mjörn",
  "Färgen",
  "Stjärnlagunen",
  "Delfinen",
  "Sälen",
  "Krabban",
  "Pigges lagun",
  "Tossepoolen",
  "Stranden",
  "Stora och Lilla Tjärn",
  "Kupolbassängen",
  "Safarifloden",
  "Örnagrottan",
  "Flötet",
  "Vågen",
  "Vassen",
  "Märlan",
  "Uttern",
  "Lilla Viken",
  "Aqua Nova",
  "Arena Skövde", "Sundstabadet", "Valhallabadet", "Vattnets Hus Kalmar",
  "KAI Wellness", "Øbro-Hallen", "Vestbad", "Vestbad Wellness", "Spa Horisont", "Retreat Spa", "Bøseter Bad & Trening", "Skuret Sauna",
]);

for (const [market, info] of Object.entries(markets)) {
  test(market + " pool labels and section headings are accounted for in every UI language", async () => {
    const folder = market === "se" ? "data" : "pilots/" + market;
    const catalogue = JSON.parse(await readFile(new URL("../public/" + folder + "/catalog.v1.json", import.meta.url), "utf8"));
    const labels = new Set();
    for (const facility of catalogue.facilities) {
      for (const section of facility.sections) {
        if (section.name !== facility.name) labels.add(section.name);
        for (const pool of section.pools) labels.add(pool.name);
      }
    }
    assert.ok(labels.size);
    for (const label of labels) {
      if (/^\d+ m$/u.test(label) || names.has(label)) continue;
      for (const locale of Object.keys(languages)) {
        if (locale === info.language) continue;
        const translated = poolLabel(label, locale, info.language);
        assert.ok(translated?.trim(), locale + " missing " + label);
        assert.doesNotMatch(translated, /undefined|\{\w+\}|(?:^|·)\s*$/u);
      }
    }
  });
}

test("pool labels keep measurements, identifiers, native wording and restrictions", () => {
  assert.equal(poolLabel("Strandbastur – allmän sommarbastu", "en", "sv"), "Seaside saunas – public summer sessions");
  assert.equal(poolLabel("Hamnbastur – privat bokning", "en", "sv"), "Harbour saunas – private booking");
  assert.equal(poolLabel("Strandbastur – allmän sommarbastu", "fi", "sv"), "Rantasaunat – yleiset kesävuorot");
  assert.equal(poolLabel("Hamnbastur – privat bokning", "fi", "sv"), "Satamasaunat – yksityisvaraus");
  assert.notEqual(poolLabel("Poreallas", "zh-TW", "fi"), poolLabel("Hieronta-allas", "zh-TW", "fi"));
  assert.equal(poolLabel("Pääallas", "sv", "fi"), "Huvudbassäng");
  assert.equal(poolLabel("Allas 17", "sv", "fi"), "Bassäng · 17");
  assert.equal(poolLabel("33,3 m basseng", "en", "nb"), "Pool · 33,3 m");
  assert.equal(poolLabel("Swimming pool", "fi", "fi"), "Uima-allas");
  assert.equal(poolLabel("Heitur pottur 38–40°C", "sv", "is"), "Badtunna · 38–40 °C");
  assert.equal(poolLabel("Träningsbassäng (skola och förening)", "en", "sv"), "Training pool · School and club use");
  assert.equal(poolLabel("25 m bassin kun for voksne", "sv", "da"), undefined);
  assert.equal(poolLabel("Børnebassin", "da", "da"), undefined);
  assert.equal(poolLabel("KAI Wellness", "sv", "da"), undefined);
});
