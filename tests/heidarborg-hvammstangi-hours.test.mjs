import assert from "node:assert/strict";
import test from "node:test";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { parseHeidarborgHours, parseHvammstangiHours } from "../scripts/heidarborg-hvammstangi-hours.mjs";

const now = new Date("2026-12-11T12:00:00Z");
const source = { url: "https://example.test/municipal-pool", checkedAt: now.toISOString() };
const page = lines => lines.map(line => `<p>${line}</p>`).join("\n");

test("Heiðarborg keeps the public facility programme separate from unverified arrival", () => {
  const html = page([
    "Íþróttamiðstöðin Heiðarborg er opin yfir vetrartímann fyrir almenning. Sundlaug, líkamsræktarsalur og íþróttasalur.",
    "Mánudagar og miðvikudagar: 16:00 - 21:00. Þriðjudagar og fimmtudagar: 14:00 - 21:00. Laugardagar: 10:00 - 15:00.",
  ]);
  const section = { ...parseHeidarborgHours(html, source), holidays: [] };
  const [water] = section.hours;
  assert.deepEqual(hoursFor(section, water, "2026-12-12"), [{ start: 600, end: 900 }]);
  assert.equal(hoursFor(section, water, "2026-12-13"), null);
  assert.equal(hoursFor(section, water, "2026-12-24"), null);
  assert.deepEqual(plannedSwimWindows(section, water, now, { date: "2026-12-12", minute: 660 }), []);
  assert.throws(() => parseHeidarborgHours(html.replace("fyrir almenning", "fyrir félög"), source), /Missing captured/u);
});

test("Hvammstangi retains the water programme after the final ticket sale and marks Christmas unknown", () => {
  const html = page([
    "1. júní - 31. ágúst Mánudaga - föstudaga: 07:00-21:00 Laugardaga-sunnudaga: 10:00-18:00",
    "1. september - 31. maí Mánudaga - fimmtudaga: 07:00-21:30 Föstudaga: 07:00-19:00 Laugardag og sunnudag: 10:00-16:00",
    "Hætt er að selja ofan í sundlaug 30 mínútum fyrir auglýstan lokunartíma og skulu gestir hafa yfirgefið húsið eigi síðar en 15 mínútum eftir auglýstan lokunartíma.",
  ]);
  const section = { ...parseHvammstangiHours(html, source), holidays: [] };
  const [water, gate] = section.hours;
  const date = "2026-12-11";
  assert.deepEqual(hoursFor(section, water, date), [{ start: 420, end: 1140 }]);
  assert.deepEqual(hoursFor(section, gate, date), [{ start: 420, end: 1110 }]);
  assert.deepEqual(plannedSwimWindows(section, water, now, { date, minute: 1110 }), []);
  assert.equal(hoursFor(section, water, "2026-12-25"), null);
  assert.throws(() => parseHvammstangiHours(html.replace("30 mínútum", "20 mínútum"), source), /Missing captured/u);
});
