import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { poolLabel } from "../src/pool-labels.ts";
import { languages } from "../src/i18n.ts";

const labelFor = (text, locale) => poolLabel(text, locale, "da");

test("KAI section, pool and timetable labels use the selected language without translating the brand", async () => {
  const catalogue = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const { sections } = catalogue.facilities.find(f => f.id === "dk-kai-vandkulturhuset-papiroeen");
  const labels = new Set(sections.flatMap(s => [s.name, ...s.pools.map(p => p.name), ...s.hours.map(h => h.label)]));
  assert.ok(labels.delete("KAI Wellness"));
  for (const locale of Object.keys(languages)) {
    assert.equal(labelFor("KAI Wellness", locale), undefined);
    for (const label of labels) {
      const translated = labelFor(label, locale) ?? (locale === "da" ? label : undefined);
      assert.ok(translated?.trim(), `${locale} missing ${label}`);
      if (locale === "da") assert.equal(translated, label);
    }
  }
  assert.equal(labelFor("Motion og læring", "sv"), "Motion och simundervisning");
  assert.deepEqual(sections.flatMap(s => s.pools.map(p => labelFor(p.name, "sv"))), [
    "Motionsbassäng", "Undervisningsbassäng", "Kaskadbassäng", "Dalbassäng",
    "Onsenbad", "Terapibassäng", "Eldbassäng", "Isbassäng",
  ]);
  assert.equal(labelFor("Motionsbassin kun for voksne", "sv"), undefined);
});
