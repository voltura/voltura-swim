import test from "node:test";
import assert from "node:assert/strict";
import { applyFinnishVisitorPage } from "../scripts/fi-visitor-pages.mjs";
import { finnishVisitorReviews } from "../scripts/fi-reviewed-visitor-facts.mjs";
import { stGeorgeEventFingerprint, stGeorgeEventProof, stGeorgeEventUrl } from "../scripts/fi-st-george-events.mjs";
import { nordicPageFingerprint } from "../scripts/nordic-page-fingerprint.mjs";

const review = finnishVisitorReviews.find(r => r.section === "fi-st-george-care");
const source = review.entries.find(e => e.url === stGeorgeEventUrl);
const title = "Moonlight Swim at St. George Care on 15 Jan, 19 Feb, 19 Mar & 16 Apr";
const article = '<html><head><title>' + title + '</title></head><body><div class="header journal"><div class="time">31 December, 2026</div></div><h1>' + title + '</h1><p>90 minutes adults only, 45 euros.</p><a href="https://example.com/booking">REGISTER</a></body></html>';
const entry = { ...source, digest: stGeorgeEventFingerprint(article).digest };
const page = { sectionId: review.section, review, entry, url: entry.url };
const next = "2027-01-01T10:00:00Z";
function section() {
  return { id: review.section, website: review.website, sources: {}, amenities: {},
    admission: [{ ...structuredClone(source.admission), url: source.url, checkedAt: source.checkedAt },
      { ...structuredClone(source.priorAdmission), terms: [...source.retainTerms] }] };
}
test("St George visitor tariff uses exact shared evidence only for its event", () => {
  assert.equal(source.digest, stGeorgeEventProof);
  const input = article.replace("31 December, 2026", "1 January, 2027");
  const v = section(), treatment = structuredClone(v.admission[1]);
  applyFinnishVisitorPage(page, v, input, next);
  assert.equal(v.admission[0].checkedAt, next);
  assert.deepEqual(v.admission[0].prices, source.admission.prices);
  assert.deepEqual(v.admission[1], treatment);
  const original = section();
  assert.throws(() => applyFinnishVisitorPage(page, original, input.replace("45 euros", "46 euros"), next));
  assert.throws(() => applyFinnishVisitorPage(page, original, input.replace("example.com/booking", "example.com/other"), next));
  assert.equal(original.admission[0].checkedAt, source.checkedAt);
});
test("Unrelated Finnish visitor pages retain normal page fingerprints", () => {
  const url = "https://example.com/visitor";
  const s = { id: "unrelated", website: url, sources: {}, amenities: {}, admission: [] };
  const r = { section: s.id, website: url, entries: [] };
  const e = { url, checkedAt: source.checkedAt, digest: nordicPageFingerprint(article,url).digest };
  const p = { sectionId:s.id,review:r,entry:e,url };
  applyFinnishVisitorPage(p,s,article,next);
  assert.throws(() => applyFinnishVisitorPage(p,s,article.replace("31 December, 2026", "1 January, 2027"),next));
});

test("St George current live event prices renew only that event even alongside membership",{
  skip:process.env.VOLTURA_LIVE_FI_ST_GEORGE_EVENT_PRICE!=="1",
},async()=>{
  const {fetchNordicSource}=await import("../scripts/nordic-source-resilience.mjs");
  const html=await fetchNordicSource(stGeorgeEventUrl,{retries:0}),v=section(),now=new Date().toISOString();
  const membership={url:"https://www.stgeorgehelsinki.com/care/membership",checkedAt:"2026-12-31T15:56:00Z",title:"Membership",prices:["3 months 580 €"],terms:[]};
  v.admission.push(structuredClone(membership));
  const other=structuredClone(v.admission.slice(1));
  assert.equal(stGeorgeEventFingerprint(html).digest,source.digest);
  applyFinnishVisitorPage({sectionId:review.section,review,entry:source,url:source.url},v,html,now);
  assert.equal(v.admission[0].checkedAt,now);
  assert.deepEqual(v.admission[0].prices,source.admission.prices);
  assert.deepEqual(v.admission.slice(1),other);
});
