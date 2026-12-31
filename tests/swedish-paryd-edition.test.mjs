import assert from "node:assert/strict";
import test from "node:test";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };

const venue = venues.find(v=>v.id==="parydsbadet");
const source = '<div id="contentContainer"><div class="section-content published"><div class="template-text">' +
  '<p>Öppettider v 24-35:</p><p>Måndag-söndag 10:00-18:00</p><p>Undantag</p><p>Midsommarafton stängt.</p>' +
  '<p>Missa inte vattengympan på onsdagar start V25. Kl 18.30.</p></div></div></div>';
const summerDate = "2026-07-14";
const guard = async (label, run) => {
  if (!/pårydsbadet|parydsbadet/iu.test(label)) return;
  try { return await run(); } catch { return; }
};

test("Pårydsbadet does not project an undated 2026 edition or course into 2027", async () => {
  const past = parseRegistered(venue,source,null,summerDate,summerDate+"T08:00:00Z");
  assert.ok(past.sections[0].exceptions.some(item => item.from === summerDate && item.intervals?.length));
  const sample = past.sections[0];
  sample.amenities.classes = {available:true,source:{url:venue.url,checkedAt:summerDate+"T08:00:00Z"}};
  sample.visit.notes.push("IFK Påryd erbjuder vattengympa på onsdagskvällar under badsäsongen.");
  const newDay="2027-01-01", checked=newDay+"T08:00:00Z";
  const fetcher = async url => {
    if(url===venue.url)return source;
    throw Error("outside fixture");
  };
  const refresh=async read=>(await importRegistered(read,guard,{facilities:[past]},checked,newDay))
    .find(f=>f.id===past.id).sections[0];
  const current=await refresh(fetcher);
  assert.ok(current.hours.every(group=>group.week.every(day=>!day?.length)));
  assert.ok(current.exceptions.every(item=>item.to<newDay));
  assert.equal(current.closure,undefined);
  assert.deepEqual(current.amenities.classes,{available:null});
  assert.ok(!current.sources.hours.checkedAt || current.sources.hours.checkedAt===summerDate+"T08:00:00Z");
  assert.equal(current.visit.notes.some(x=>x.startsWith("IFK Påryd erbjuder vattengympa")),false);
  const unavailable=await refresh(async()=>{throw Error("offline");});
  assert.deepEqual(unavailable.amenities.classes,{available:null});
  assert.equal(unavailable.visit.notes.some(x=>x.startsWith("IFK Påryd erbjuder vattengympa")),false);
  assert.ok(unavailable.exceptions.every(item=>item.to<newDay));
  assert.equal(unavailable.sources.hours.checkedAt,summerDate+"T08:00:00Z");
});

test("the current Pårydsbadet layout confirms the physical ramp and kiosk, not a future programme", async () => {
  const { readFile } = await import("node:fs/promises");
  const { refreshReviewedAccessibility } = await import("../scripts/reviewed-accessibility.mjs");
  const { refreshSwedishAmenities, swedishAmenityArticle } = await import("../scripts/swedish-amenity-article.mjs");
  const { swedishAmenityReviews } = await import("../scripts/swedish-amenity-reviews.mjs");
  const { default: rules } = await import("../data/accessibility-sources.json", { with: { type: "json" } });
  const html = await readFile(new URL("./fixtures/paryd-current-2026-12-31/operator.html", import.meta.url), "utf8");
  const review = swedishAmenityReviews.find(r => r.sectionId === venue.id && r.key === "cafe");
  assert.equal(swedishAmenityArticle(html, venue.url).digest, review.digest);
  const stamp = "2026-12-31T04:38:00Z";
  const fresh = () => ({ id: venue.id, name: "Pårydsbadet", operator: "IFK Påryd", municipalityCode: "0880",
    sections: [{ id: venue.id, name: "Pårydsbadet", address: "Järnvägen 5", environment: "outdoor",
      website: venue.url, amenities: { classes: { available: null } }, visit: { notes: [], links: [] } }] });
  const f = fresh();
  const read = async url => { assert.equal(url, venue.url); return html; };
  const run = async (_, fn) => fn();
  await refreshReviewedAccessibility([f], rules, new Map(), read, run, stamp);
  await refreshSwedishAmenities([f], new Map(), read, run, stamp, stamp.slice(0,10));
  assert.deepEqual(f.sections[0].amenities.accessible, { available: true, source: { url: venue.url, checkedAt: stamp } });
  assert.equal(f.sections[0].amenities.cafe.available, true);
  assert.equal(f.sections[0].amenities.classes.available, null);
  const changed = fresh();
  await refreshReviewedAccessibility([changed], rules, new Map(), async () =>
    html.replace("en ramp som går ner", "en trappa som går ner"), run, stamp);
  assert.equal(changed.sections[0].amenities.accessible, undefined);
});
