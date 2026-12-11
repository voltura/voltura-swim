import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import { importRegistered } from "../scripts/registered.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const venue = registry.find(v => v.id === "karlsrobadet");
const { url, rules: [{ text }] } = venue.visitPages.find(page => page.url === venue.hoursUrl);
const ordinaryProof = "Tisdagar kl 19.30-21 har vi candle night i vår 25-metersbassäng och har åldersgräns på 19 år.";
const title = "Simhallen & Undervisningsbassängen";
const table = (name, day, value, note = "") => `<details class="c-accordion__item"><summary>${name}</summary><table>
  <tr><th>Dag</th><th>Öppettider</th></tr>${(day === "Tisdag" ? ["Måndag",day,"Onsdag","Torsdag","Fredag","Lördag","Söndag"] : [day]).map(d => `<tr><td>${d}</td><td>${value}</td></tr>`).join("")}</table><p>${note}</p></details>`;
const page = (ordinary, holiday = "") => `<main><time datetime="2026-12-10">10 dec</time>
  <div class="c-card__paint-container"><div class="c-card__header"><h2>Ordinarie öppettider Karlsrobadet</h2></div>
  ${table(title, "Tisdag", "8.00–21.00", ordinary)}${table("Reception", "Tisdag", "11.00–20.30")}
  ${table("Äventyrsbadet", "Tisdag", "16.00–19.30")}</div>
  <div class="c-card__paint-container"><div class="c-card__header"><h2>Jullovs Öppettider Karlsrobadet</h2></div>
  ${table(title, "Tisdag 22/12", "8.00–21.00", holiday)}${table("Reception", "Tisdag 22/12", "10.00–20.30")}
  ${table("Äventyrsbadet", "Tisdag 22/12", "10.00–19.30")}</div></main>`;
const today = "2026-12-11";
const now = new Date(today + "T10:00:00Z");
async function replay(html, prior, failSupplement = false) {
  let reads = 0;
  const facilities = await importRegistered(async address => {
    if (address === venue.url) return "<main><h1>Karlsrobadet</h1></main>";
    if (address === url && html) {
      if (++reads >= 3 && failSupplement) throw new Error("Source unavailable during visit notes read");
      return html;
    }
    throw new Error("No fixture for " + address);
  }, async (label, run) => {
    if (!URL.canParse(label) && label !== venue.name) return undefined;
    try { return await run(); } catch { return undefined; }
  }, prior && { facilities: [prior] }, now.toISOString(), today);
  return facilities.find(f => f.id === venue.id);
}

test("Karlsro candle night evidence applies to ordinary 25 m visits only and does not change planning", async () => {
  const unrelated = await replay(page("", ordinaryProof));
  const live = await replay(page(ordinaryProof));
  const changed = await replay(page(ordinaryProof.replace("19 år", "20 år")), live);
  const outage = await replay(page(ordinaryProof), live, true);
  const [yes] = live.sections;
  assert.equal(yes.visit.notes.filter(note => note === text).length, 1);
  assert.equal(yes.visit.links.filter(link => link.url === url).length, 1);
  assert.ok(!unrelated.sections[0].visit.notes.includes(text));
  assert.ok(!changed.sections[0].visit.notes.includes(text));
  assert.deepEqual(outage.sections[0].visit, yes.visit);
  const [without] = unrelated.sections;
  for (const key of ["hours", "exceptions", "pools", "schedules", "closure"]) assert.deepEqual(yes[key], without[key]);
  const swim = section => section.hours.find(group => group.label.startsWith("Simhallen"));
  for (const date of ["2026-12-15", "2026-12-22"]) {
    assert.deepEqual(hoursFor(yes, swim(yes), date), [{ start: 480, end: 1260 }]);
    const plan = section => plannedSwimWindows(section, swim(section), now, { date, minute: 1170, duration: 30 });
    assert.ok(plan(without).length > 0);
    assert.deepEqual(plan(yes), plan(without));
  }
});
