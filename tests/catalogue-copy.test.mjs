import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { sourceTexts } from "../scripts/source-text.mjs";
import { languages } from "../src/i18n.ts";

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
  const localized = JSON.parse(await readFile(new URL("../data/catalogue-localized.json", import.meta.url)));
  const digits = s => (s.match(/[0-9]+/gu) ?? []).sort();
  const normalized = new Map();
  for (const [source, translations] of Object.entries(localized)) {
    assert.ok(source.trim() && Object.keys(translations).length);
    for (const [language, translated] of Object.entries(translations)) {
      if (language === "*") {
        assert.equal(translated, source);
        assert.equal(Object.keys(translations).length, 1);
      } else {
        assert.ok(Object.hasOwn(languages, language) && !["sv", "en"].includes(language), language);
        assert.deepEqual(digits(translated), digits(source), source + " " + language);
      }
      assert.equal(translated.trim(), translated);
      assert.ok(translated.length);
      assert.doesNotMatch(translated, /⁇|�|ZXQPLACE|\.\s*kgm\b|\w(?:Name|Comment|star name|City (?:name|in))\b/u);
      const key = language + " " + source.normalize("NFC").trim().replace(/\s+/gu, " ").toLocaleLowerCase("sv");
      if (normalized.has(key)) assert.equal(translated, normalized.get(key), key);
      normalized.set(key, translated);
    }
  }
});
