import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { oelstykkePool, parseOelstykkeHours } from "../scripts/oelstykke-pool-hours.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";
import { rudersdalPools } from "../scripts/rudersdal-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const html = await readFile(new URL("./fixtures/oelstykke/schedule.html", import.meta.url), "utf8");
const { url } = oelstykkePool;
const at = new Date("2026-12-11T06:09:00Z");
const source = { url, checkedAt: at.toISOString() };
const append = markup => html.replace("</main>", markup + "</main>");
const wrappedClosure = '<section><div><h3>28. december</h3></div><div><p>Lukket hele dagen.</p></div></section>';
const bareHours = '<aside><h3>28. december</h3><p>12–16.</p></aside>';
const adjacentAlert = '<div role="alert"><div><h3>28. december</h3></div><div><p>Svømmehallen holder lukket.</p></div></div>';
const beforeMain = markup => html.replace("<main>", markup + "<main>");
const range = (start, end) => [{ start, end }];
const on = (date, section, kind) => hoursFor(section, section.hours.find(group => group.kind === kind), date);

test("Ølstykke separates water and true arrival cutoffs, excluding both adult-only evenings", () => {
  const section = { ...parseOelstykkeHours(html, source), holidays: [] };
  const [swim, entry] = section.hours;
  assert.equal(swim.facilityOnly, true);
  assert.deepEqual(swim.week, [range(390,585), range(900,1065), range(390,705), range(900,1065),
    [...range(390,585), ...range(900,1065)], range(420,705), range(600,945)]);
  assert.deepEqual(entry.week, [range(390,555), range(900,1035), range(390,675), range(900,1035),
    [...range(390,555), ...range(900,1035)], range(420,675), range(600,915)]);
  assert.match(swim.notes[0], /voksentider tirsdag og torsdag/u);
  for (const kind of ["swim", "entry"]) {
    assert.equal(on("2026-12-26", section, kind), null);
    for (const date of ["2026-12-24","2026-12-25","2026-12-31","2027-01-01"]) {
      assert.deepEqual(on(date, section, kind), []);
    }
  }
  assert.equal(on("2027-01-18", section, "swim"), null);
  assert.deepEqual(plannedSwimWindows(section, swim, at, { date: "2026-12-29", minute: 900, duration: 30 }), [
    { start: 900, end: 1065, swimFrom: 900, lastEntry: 1035 },
  ]);
  for (const [date, minute] of [["2026-12-29", 1036], ["2026-12-29", 1200], ["2026-12-26", 480]]) {
    assert.deepEqual(plannedSwimWindows(section, swim, at, { date, minute, duration: 10 }), []);
  }
});

test("Ølstykke refuses altered/duplicate sources and competing visible notices", () => {
  for (const changed of [
    html.replace("Indgang senest 45", "Indgang senest 30"),
    html.replace("(+16 år)", "(+18 år)"),
    html.replace("Juledag Nytårsaften", "2. Juledag Nytårsaften"),
    html.replace("</head>", `<link rel="canonical" href="${url}"></head>`),
    append("<section><h2>26. december</h2><p>Svømmehallen holder åb<strong>ent</strong> 12–16.</p></section>"),
    append("<h2>24. december</h2><div><p>Åben 12-16.</p></div>"),
    append("<h2>24. december</h2><div><p>12:00–16:00</p></div>"),
    append("<aside>Svømmehallen er midlertidigt lukket</aside>"),
    append(wrappedClosure),
    append(wrappedClosure.replace("<section>", "<div>").replace("</section>", "</div>")),
    append(bareHours),
    beforeMain(adjacentAlert),
  ]) assert.throws(() => parseOelstykkeHours(changed, source), /re-review/u);
  const hidden = append("<section hidden><h2>26. december</h2><p>Svømmehallen er åben 12–16.</p></section>");
  for (const unrelated of [hidden,
    append('<section><h2>Motionsrum</h2>' + wrappedClosure.replace("<section>", "<div>").replace("</section>", "</div>") + '</section>'),
    beforeMain('<aside role="alert"><h2>Bibliotek</h2><p>28. december: Lukket hele dagen.</p></aside>'),
    beforeMain(adjacentAlert.replace('role="alert"', 'role="alert" hidden')),
    append('<aside><h3>28. december</h3><p>Arrangement for børn: Tegneværksted.</p></aside>'),
  ]) assert.deepEqual(parseOelstykkeHours(unrelated, source), parseOelstykkeHours(html, source));
  assert.throws(() => parseOelstykkeHours(html, { url, checkedAt: "2027-01-17T23:00:00Z" }), /review window/u);
});

test("Ølstykke rejected update retains the complete prior section while a genuine DK sibling refreshes", async () => {
  const [, sibling] = rudersdalPools;
  const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const siblingHtml = await readFile(new URL(`./fixtures/rudersdal/${sibling.id}.html`, import.meta.url), "utf8");
  const section = (cat, id) => cat.facilities.find(venue => venue.id === id).sections[0];
  const snapshot = { ...seed, cardThumbnails: undefined,
    facilities: seed.facilities.filter(venue => [oelstykkePool.id, sibling.id].includes(venue.id)) };
  const refresh = (data, now, body) => refreshNordicCatalogue(data, { now, report() {},
    fetchImpl: async requested => {
      assert.ok([url, sibling.url].includes(requested));
      return new Response(requested === url ? body : siblingHtml,
        { headers: { "content-type": "text/html" } });
    },
  });
  // This local slice leaves registry wiring to the integrator.
  const appended = !danishPools.some(row => row.id === oelstykkePool.id);
  if (appended) danishPools.push(oelstykkePool);
  try {
    const good = await refresh(snapshot, at, html);
    const later = new Date("2026-12-11T06:45:00Z");
    assert.equal(section(good, oelstykkePool.id).sources.hours.checkedAt, at.toISOString());
    for (const body of ["", append(wrappedClosure), append(bareHours), beforeMain(adjacentAlert)]) {
      const bad = await refresh(good, later, body);
      assert.deepEqual(section(bad, oelstykkePool.id), section(good, oelstykkePool.id));
      assert.equal(section(bad, sibling.id).sources.hours.checkedAt, later.toISOString());
    }
  } finally {
    if (appended) danishPools.pop();
  }
});
