import assert from "node:assert/strict";
import test from "node:test";
import { sourceTexts, reviewedLabels } from "../scripts/source-text.mjs";
import { languages } from "../src/i18n.ts";
import { reviewedBooking, reviewedCatalogueEnglish } from "../src/catalogue-phrases.ts";

function labels(fields) {
  const section = { hours: [], exceptions: [], schedules: [], notices: [], booking: [], pools: [], holidays: [], ...fields };
  return new Map(sourceTexts({ facilities: [{ sections: [section] }] }));
}

test("source collection reads the same legacy link labels as venue pages", () => {
  const result = labels({ booking: [{ label: "Boka" }], schedules: [{ label: "Schema" }],
    visit: { links: [{ label: "Besök" }, { label: "Föråldrad", title: "Ny" }] } });
  assert.deepEqual([...result.keys()].sort(), ["Besök", "Boka", "Ny", "Schema"]);
});

test("bare holiday names in older snapshots remain translatable", () => {
  assert.equal(labels({ holidays: ["Julafton"] }).get("Julafton"), false);
});

test("price lists are included even when the link is not repeated in visit notes", () => {
  const result = labels({ admission: [{ title: "Entré", scope: "Utebad", prices: ["Vuxna 70 kr"], terms: ["Kontantfritt"] }] });
  assert.deepEqual([...result.keys()].sort(), ["Entré", "Kontantfritt", "Utebad", "Vuxna 70 kr"]);
  assert.ok([...result.values()].every(Boolean));
});

test("an ordinary caption cannot opt an admission condition into machine translation", () => {
  const result = labels({ photos: [{ caption: "Endast vuxna" }],
    admission: [{ title: "Entré", prices: [], terms: ["Endast vuxna"] }] });
  assert.equal(result.get("Endast vuxna"), true);
});

test("reviewed translations preserve named classes, numeric facts and supported languages", async () => {
  const localized = await reviewedLabels();
  const digits = s => (s.match(/[0-9]+/gu) ?? []).sort();
  const swedishMonths = Array.from({ length: 12 }, (_, i) =>
    new Intl.DateTimeFormat("sv", { month: "long", timeZone: "UTC" }).format(Date.UTC(2026, i, 1)));
  function numericFacts(text, language) {
    if (language !== "ja" && language !== "zh-TW") return digits(text);
    // Compare each calendar fact together. A month name may become a
    // number, but cannot trade places with a day, a year or a pool length.
    const dated = text.replace(/\b(?:(\d{1,2}) )?(\p{L}+)(?: (\d{4}))?\b/gu, (phrase, day, month, year) => {
      const index = swedishMonths.indexOf(month);
      if (index === -1 || !(day || year)) return phrase;
      return (year ? year + "年" : "") + (index + 1) + "月" + (day ? day + "日" : "");
    });
    const dates = [];
    const other = dated.replace(/(?:(\d{4})\s*年\s*)?(\d{1,2})\s*月(?:\s*(\d{1,2})\s*日)?/gu, (phrase, year, month, day) => {
      if (!(day || year)) return phrase;
      dates.push([year || "", Number(month), day ? Number(day) : null]);
      return " ";
    });
    return { dates, other: digits(other) };
  }
  assert.deepEqual(numericFacts("29 december", "ja"), numericFacts("12月29日", "ja"));
  assert.notDeepEqual(numericFacts("29 december", "zh-TW"), numericFacts("11 月 29 日", "zh-TW"));
  assert.notDeepEqual(numericFacts("5 mars", "ja"), numericFacts("5月3日", "ja"));
  assert.deepEqual(numericFacts("25 m, november 2020", "ja"), numericFacts("25 m · 2020年11月", "ja"));
  assert.deepEqual(numericFacts("6 juni 2016", "zh-TW"), numericFacts("2016年6月6日", "zh-TW"));
  assert.notDeepEqual(numericFacts("juni 2016", "ja"), numericFacts("2016年7月", "ja"));
  assert.notDeepEqual(numericFacts("6 m, juni 2016", "ja"), numericFacts("2016年6月6日", "ja"));
  const normalized = new Map();
  for (const [source, translations] of Object.entries(localized)) {
    assert.ok(source.trim() && Object.keys(translations).length);
    for (const [language, translated] of Object.entries(translations)) {
      if (language === "*") {
        assert.equal(translated, source);
        assert.equal(Object.keys(translations).length, 1);
      } else {
        assert.ok(Object.hasOwn(languages, language) && !["sv", "en"].includes(language), language);
        assert.deepEqual(numericFacts(translated, language), numericFacts(source, language), source + " " + language);
      }
      assert.equal(translated.trim(), translated);
      assert.ok(translated.length);
      assert.doesNotMatch(translated, /⁇|�|zxq(?:place|\b)/iu);
      assert.doesNotMatch(translated, /\.\s*kgm\b|\w(?:Name|Comment|star name|City (?:name|in))\b/u);
      const key = language + " " + source.normalize("NFC").trim().replace(/\s+/gu, " ").toLocaleLowerCase("sv");
      if (normalized.has(key)) assert.equal(translated, normalized.get(key), key);
      normalized.set(key, translated);
    }
  }
});

test("municipal pool booking translations preserve the operator’s current contact details", async () => {
  const name = "Bokning av simhallen: Kultur- och fritidsavdelningen, ";
  const contacts = ["0670- 111 22 sim@example.org", "0670-111 22, nytt+sim@example.org"];
  const links = contacts.map(value => ({ title: name + value }));
  const section = { hours: [], exceptions: [], schedules: [], notices: [], booking: [], pools: [], holidays: [], visit: { links } };
  const reviewed = await reviewedLabels({ facilities: [{ sections: [section] }] });
  for (const contact of contacts) {
    const source = name + contact;
    assert.equal(reviewedCatalogueEnglish(source), "Swimming pool bookings · Department of Culture and Leisure · " + contact);
    for (const locale of Object.keys(languages)) {
      if (locale === "en" || locale === "sv") continue;
      assert.ok(reviewed[source][locale].endsWith(" · " + contact));
      assert.equal(reviewed[source][locale], reviewedBooking(source, locale));
    }
  }
  assert.equal(reviewedBooking(name + contacts[0], "sv"), undefined);
  assert.equal(reviewedBooking("Bokning av simhallen: Hammerdals IF, 0644-111 22", "de"),
    "Hallenbad buchen · Hammerdals IF · 0644-111 22");
  assert.equal(reviewedBooking(name + "Ring först", "de"), undefined);
  assert.equal(reviewedBooking("Bokning av simhallen: Annan förening, 0644-111 22", "en"), undefined);
  assert.equal(reviewedBooking(name + contacts[0] + " endast för skolor", "de"), undefined);
});

test("course instructions use only reviewed text even when the same words label an image", () => {
  const guidance = "Boka vattengympa i förväg";
  const values = labels({ amenities: { classes: { guidance } }, photos: [{ caption: guidance }] });
  assert.equal(values.get(guidance), true);
});

test("photo translations preserve venue names, the kind of pool and its location", async () => {
  const reviewed = await reviewedLabels();
  assert.equal(reviewed["Utomhusbadet i Rätan"].pl, "Rätan · Kąpielisko na świeżym powietrzu");
  assert.equal(reviewed["Vattenhuset i Tyresö"]["pt-BR"], "Vattenhuset · Tyresö");
  assert.equal(reviewed["Takpoolen på Cloud Spa"].fi, "Cloud Spa · Kattoallas");
  assert.equal(reviewed["Utomhuspoolen på Hotell Havsbaden"]["zh-TW"], "Hotell Havsbaden · 戶外泳池");
  assert.equal(reviewed["Utomhuspoolen på terrassen vid Smögens Hafvsbad"].es, "Smögens Hafvsbad · Piscina al aire libre en la terraza");
});
