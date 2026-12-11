import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { himlabadetLapCompetition, importRegistered } from "../scripts/registered.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { facilityThumbnails } from "../src/photos.ts";

const venue = venues.find(item => item.id === "himlabadet");
const event = venue.lapCompetition;
const lap = venue.groups.find(group => group.poolKind === "lap");
const article = `<main><div class="single-post__content"><h1>Simtävling inomhus 18-20 december</h1>
<div class="card container-text"><div class="card-block"><p>Simtävlingen Norrlandsmästerskapen arrangeras 18-20 december i motions- och träningsbassängen.</p>
<p>Motionssimmet är öppet fredag 18 december klockan 06.30-14.00. Lördag och söndag 19-20 december är det stängt för motionssim, men alla som har årskort och klippkort kan simma på de övriga baden.</p></div></div>
<div class="container-text">Senast ändrad: 8 december, 2026, 11:02</div></div></main>`;

test("Himlabadet competition affects only the named indoor lap pool", () => {
  const { exceptions, notice } = himlabadetLapCompetition(article, event, lap);
  assert.deepEqual(exceptions.map(item => [item.from, item.label, item.kind, item.intervals]), [
    ["2026-12-18", lap.label, "swim", [{ start: 390, end: 840 }]],
    ["2026-12-19", lap.label, "swim", []],
    ["2026-12-20", lap.label, "swim", []],
  ]);
  assert.equal(notice.url, event.url);
  assert.match(notice.text, /06.30–14.00/);
  const updated = himlabadetLapCompetition(article.replace("14.00", "13.30"), event, lap);
  assert.equal(updated.exceptions[0].intervals[0].end, 810);
  for (const bad of [article.replace("inomhus", "utomhus"), article.replace("2026", "2025"),
    article.replace("motions- och träningsbassängen", "utebadet"),
    article.replace('class="card','hidden class="card'), article.replace("19-20 december är det stängt", "19-20 december är det öppet"),
    article.replace("06.30-14.00", "14.00-06.30")]) {
    assert.throws(() => himlabadetLapCompetition(bad, event, lap), /Himlabadet|Invalid published hours/);
  }
  assert.throws(() => himlabadetLapCompetition(article, event, venue.groups[0]), /Himlabadet/);
});

test("Himlabadet supplements independently and retains last-good confirmed competition on source failure", async () => {
  const seed = JSON.parse(await readFile(new URL("../public/data/catalog.v1.json", import.meta.url), "utf8"));
  const baseline = seed.facilities.find(f => f.id === venue.id);
  const stamp = "2026-12-11T19:51:00Z";
  const run = (html, previous) => importRegistered(async address => {
    if (address === event.url) return html;
    throw new Error("Unreachable");
  }, (key, read) => key === event.url ? Promise.resolve().then(read).catch(() => undefined) : undefined,
  { facilities: [previous] }, stamp, "2026-12-11");
  const [unknown] = await run("", baseline);
  assert.equal(hoursFor(unknown.sections[0], unknown.sections[0].hours[1], event.from), null);
  assert.deepEqual(unknown.sections[0].sources, baseline.sections[0].sources);
  const [good] = await run(article, baseline);
  const [indoor, outdoor] = good.sections;
  const [adventure, lapGroup] = indoor.hours;
  const date = event.from;
  assert.deepEqual(hoursFor(indoor, adventure, date), hoursFor(baseline.sections[0], adventure, date));
  assert.deepEqual(outdoor, baseline.sections[1]);
  assert.deepEqual(indoor.sources, baseline.sections[0].sources);
  assert.equal(indoor.notices.filter(n => n.url === event.url).length, 1);
  assert.deepEqual(plannedSwimWindows(indoor, lapGroup, new Date(lapGroup.source.checkedAt), { date, minute: 870 }), []);
  const [outage] = await run("", good);
  assert.deepEqual(outage.sections, good.sections);
  const [cancelled] = await run(article.replace(/Simtävlingen Norrlandsmästerskapen arrangeras[^<]+/u,
    "Simtävlingen Norrlandsmästerskapen är inställd."), good);
  assert.ok(!cancelled.sections[0].notices.some(n => n.url === event.url));
  assert.deepEqual(cancelled.sections[0].exceptions, baseline.sections[0].exceptions);
});

test("Himlabadet review adds one outdoor photo and leaves both covers intact", async () => {
  const seed = JSON.parse(await readFile(new URL("../public/data/catalog.v1.json", import.meta.url), "utf8"));
  const facility = seed.facilities.find(f => f.id === venue.id);
  const [indoor, outdoor] = facility.sections;
  const before = structuredClone(outdoor.photos);
  const covers = facilityThumbnails([facility]);
  assert.ok(before.length > 0);
  applyReviewedPhotos([facility]);
  assert.equal(outdoor.photos.length, before.length + 1);
  assert.deepEqual(outdoor.photos.slice(0, -1), before);
  assert.deepEqual(facilityThumbnails([facility]).get(outdoor.id), covers.get(outdoor.id));
  assert.deepEqual(facilityThumbnails([facility]).get(indoor.id), covers.get(indoor.id));
  assert.equal(outdoor.photos.at(-1).license.name, "CC0 1.0");
  assert.equal(outdoor.photos.at(-1).cover, false);
});
