import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { laugardalslaugId, reykjavikAlertsUrl } from "../scripts/reykjavik-amenity-notice.mjs";
import { visitDisruption } from "../src/availability.ts";

const targets = [laugardalslaugId, "is-sundholl-reykjavikur", "is-arbaejarlaug"];
const selected = snapshot => ({ ...snapshot, cardThumbnails: undefined, facilities: snapshot.facilities.filter(v => targets.includes(v.id)) });
const seed = selected(JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8")));
const get = (snapshot, id = laugardalslaugId) => snapshot.facilities.find(v => v.id === id).sections[0];
const exact = {
  uuid: "9a254a40-1d33-4c13-9bc5-d650dddf396b",
  showOnPages: ["/laugardalslaug", "/en/laugardalslaug-pool"],
  negateShowOnPages: false,
  renderedAlert: "<p>Fimm heitir pottar, eimbað og tveir af fjórum sérklefum eru lokaðir um ófyrirséðan tíma. Við biðjumst velvirðingar á óþægindum.</p>",
};
const unrelated = { ...exact, uuid: "ignored", showOnPages: ["/dalslaug"] };
const good = [unrelated, exact];
const now = new Date("2026-12-11T23:15:00Z");
const collect = (snapshot, alerts, date = now) => refreshNordicCatalogue(snapshot, { now: date, reviewedSeed: seed, report() {},
  download: async () => { throw new Error("hours offline"); },
  fetchImpl: async url => {
    assert.equal(String(url), reykjavikAlertsUrl);
    return alerts instanceof Response ? alerts : Response.json({ sitewideAlerts: alerts });
  },
});

test("Reykjavík partial closure is an expiring visitor notice, not facility closure, a category block or changed hours", async () => {
  const prior = structuredClone(seed);
  for (const id of targets) {
    get(prior, id).visit.notes = ["Existing visit detail"];
    delete get(prior, id).sources.visit;
  }
  get(prior).notices.push({ text: "Other independent notice", url: "https://reykjavik.is/laugardalslaug", from: "2026-12-01" });
  const result = await collect(prior, good);
  for (const id of targets) {
    const changed = get(result, id);
    const old = get(prior, id);
    for (const key of ["hours", "exceptions", "pools", "amenities", "reservationOnly", "closure", "booking", "photos"]) {
      assert.deepEqual(changed[key], old[key], key);
    }
    assert.ok(changed.visit.notes.includes("Existing visit detail"));
    assert.deepEqual(changed.sources.hours, old.sources.hours);
  }
  assert.match(get(result, targets[1]).visit.notes.join(" "), /Lyfta er við útilaugina/u);
  assert.match(get(result, targets[2]).visit.notes.join(" "), /Áslaug: 10 m og 33 °C/u);
  assert.equal(get(result).notices.length, 2);
  const [unaffected, notice] = get(result).notices;
  assert.equal(notice.unavailableAmenities, undefined);
  assert.match(notice.text, /fimm heitir pottar sunnan stúkunnar.*eimbaðið.*tveir af fjórum sérklefum.*nýjustu stöðu/u);
  assert.equal(visitDisruption(get(result), notice, "2026-12-11"), true);
  assert.equal(visitDisruption(get(result), notice, "2026-12-12"), false);
  for (const feed of [[unrelated], [{ ...exact, showOnPages: ["/other"] }], [{ ...exact, negateShowOnPages: true }]]) {
    assert.deepEqual(get(await collect(result, feed)).notices, [unaffected]);
  }
});

test("Failed, ambiguous or hidden Reykjavík feed leaves an active last-good notice without extending it", async () => {
  const previous = await collect(seed, good);
  const later = new Date("2026-12-12T00:01:00Z");
  for (const alerts of [
    new Response(null, { status: 503 }),
    new Response("wrong", { headers: { "content-type": "application/json" } }),
    [exact, exact],
    [{ ...exact, renderedAlert: "<p hidden>" + exact.renderedAlert.slice(3) }],
    [{ ...exact, renderedAlert: "<p>The steam room has reopened.</p>" }],
  ]) {
    assert.deepEqual(get(await collect(previous, alerts, later)).notices, get(previous).notices);
  }
  const updated = get(await collect(previous, good, later));
  const notice = updated.notices.at(-1);
  assert.equal(notice.to, "2026-12-12");
  assert.equal(visitDisruption(updated, notice, "2026-12-12"), true);
  assert.equal(visitDisruption(updated, notice, "2026-12-13"), false);
});

test("Updated exact Reykjavik alert carries the open stone tub and wading pool without broad closure",async()=>{
  const previous=await collect(seed,good);
  const current={...exact,renderedAlert:"<p>Fimm heitir pottar, eimbað og tveir af fjórum sérklefum eru lokaðir um ófyrirséðan tíma. Heitir pottar sem eru opnir eru steinapotturinn og vaðlaug. Við biðjumst velvirðingar á óþægindum.</p>"};
  const later=new Date("2026-12-31T13:10:00Z"),updated=await collect(previous,[current],later),s=get(updated);
  assert.equal(s.notices.length,1);const n=s.notices[0];
  assert.equal(n.ongoing,true);assert.equal(n.to,undefined);assert.ok(n.text.includes("Steinapotturinn og vaðlaugin eru opin"));
  assert.equal(n.unavailableAmenities,undefined);assert.equal(s.closure,undefined);
  const sameDay=get(await collect(previous,good,later));
  assert.deepEqual(s.amenities,sameDay.amenities);assert.deepEqual(s.hours,sameDay.hours);
  assert.equal(visitDisruption(s,n,"2027-01-01"),true);
  const again=await collect(updated,[current],later);assert.deepEqual(get(again).notices,s.notices);
  const withOther=structuredClone(updated),independent={text:"Independent other notice",url:"https://example.org/other",from:"2026-12-01"};
  get(withOther).notices.push(independent);
  assert.deepEqual(get(await collect(withOther,[unrelated],later)).notices,[independent]);
  assert.deepEqual(get(await collect(updated,new Response(null,{status:503}),later)).notices,s.notices);
});

test("Current city alert and direct project status corroborate the partial outage",{skip:process.env.IS_LAUGARDALSLAUG_NOTICE_LIVE!=="1"},async()=>{
 const {fetchLaugardalslaugAmenityNotice}=await import("../scripts/reykjavik-amenity-notice.mjs");
 const {fetchNordicSource}=await import("../scripts/nordic-source-resilience.mjs");
 const {reviewedArticleFingerprint}=await import("../scripts/nordic-review-article-source.mjs");
 const n=await fetchLaugardalslaugAmenityNotice(new Date().toISOString());assert.equal(n.ongoing,true);assert.ok(n.text.includes("Steinapotturinn og vaðlaugin eru opin"));
 const url="https://www.reykjavik.is/framkvaemdir/laugardalslaug-framkvaemdir-vid-stuku",a=reviewedArticleFingerprint(await fetchNordicSource(url),url);
 assert.ok(a.text.includes("Fimm heitum pottum undir stúkumannvirkinu lokað og gufubaði og sérklefum undir stúkunni einnig."));
});
