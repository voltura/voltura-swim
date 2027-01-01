import test from "node:test";
import assert from "node:assert/strict";
import { paaluCafeDirectoryFingerprint, paaluCafeDirectoryUrl, tgCafeDirectoryFingerprint, tgCafeDirectoryUrl } from "../scripts/fi-operator-cafe-directory.mjs";
import { applyFinnishVisitorPage, finnishVisitorPages } from "../scripts/fi-visitor-pages.mjs";
import { finnishVisitorReviews } from "../scripts/fi-reviewed-visitor-facts.mjs";
const paalu = { name: "Exact café", city: "City", address: "Street 1" };
const paaluDoc = (rows) => '<title>Paalu Partners – Toimipaikat</title><template id="tpl-Page">{{p.name}} {{p.addr}} {{p.hours}}</template><script>const places = [\n' + rows + '\n];\n</script>';
const row = "{ biz: 'kahvilat', name:'Exact café', city:'City', addr:'Street 1', hours:'Mon 10-18' },";
test("operator directory parses only exact static public location rows without executing code", () => {
  const unrelated = "{ biz:'grillit', name:'Other venue', city:'City', addr:'Street 2', hours:'Mon 12-18' },";
  const digest = paaluCafeDirectoryFingerprint(paaluDoc(row + "\n" + unrelated), paaluCafeDirectoryUrl, paalu);
  assert.equal(digest, paaluCafeDirectoryFingerprint(paaluDoc(row + "\n" + unrelated.replace("12-18","13-18")), paaluCafeDirectoryUrl, paalu));
  assert.notEqual(digest, paaluCafeDirectoryFingerprint(paaluDoc(row.replace("10-18","11-18")), paaluCafeDirectoryUrl, paalu));
  assert.throws(() => paaluCafeDirectoryFingerprint(paaluDoc(row + "\n" + row), paaluCafeDirectoryUrl, paalu));
  assert.throws(() => paaluCafeDirectoryFingerprint(paaluDoc(row.replace("Street 1","Street 10")), paaluCafeDirectoryUrl, paalu));
  assert.throws(() => paaluCafeDirectoryFingerprint(paaluDoc(row.replace("Mon 10-18","suljettu toistaiseksi")), paaluCafeDirectoryUrl, paalu));
  assert.throws(() => paaluCafeDirectoryFingerprint(paaluDoc(row.replace("'Mon 10-18'", "notALiteral()")), paaluCafeDirectoryUrl, paalu));
  assert.throws(() => paaluCafeDirectoryFingerprint(paaluDoc(row).replace("{{p.addr}}","x"), paaluCafeDirectoryUrl, paalu));
  assert.throws(() => paaluCafeDirectoryFingerprint(paaluDoc(row), "https://example.invalid/", paalu));
});
const tgDoc = (a,b) => '<title>TG Café</title><a href="#lammi">Lammi</a><a href="#neidonkeidas">Neidonkeidas</a>' +
  '<section class="cafe-view" data-page-view="lammi" hidden><article class="location" id="lammi"><h3>Lammi</h3>' + a + '</article></section>' +
  '<section class="cafe-view" data-page-view="neidonkeidas" hidden><article class="location" id="neidonkeidas"><h3>Neidonkeidas</h3>' + b + '</article></section>';
test("TG operator panels share one public directory but keep each venue's provenance separate", () => {
  const a = "<p>Lammi exact cafe and address</p>", b = "<p>Neidonkeidas exact cafe and address</p>";
  const x = tgCafeDirectoryFingerprint(tgDoc(a,b), tgCafeDirectoryUrl, "lammi");
  assert.match(x.text,/Lammi exact cafe/u);
  assert(!x.text.includes("Neidonkeidas"));
  assert.equal(x.digest,tgCafeDirectoryFingerprint(tgDoc(a,b+"<p>New unrelated hours</p>"),tgCafeDirectoryUrl,"lammi").digest);
  assert.notEqual(x.digest,tgCafeDirectoryFingerprint(tgDoc(a+"<p>Changed hours</p>",b),tgCafeDirectoryUrl,"lammi").digest);
  assert.throws(()=>tgCafeDirectoryFingerprint(tgDoc(a,b).replace('href="#lammi"','href="#other"'),tgCafeDirectoryUrl,"lammi"));
  assert.throws(()=>tgCafeDirectoryFingerprint(tgDoc(a,b).replace('id="lammi"','id="lammi" hidden'),tgCafeDirectoryUrl,"lammi"));
  assert.throws(()=>tgCafeDirectoryFingerprint(tgDoc(a,b).replace('data-page-view="lammi"','data-page-view="other"'),tgCafeDirectoryUrl,"lammi"));
  assert.throws(()=>tgCafeDirectoryFingerprint(tgDoc(a,b).replace('id="neidonkeidas"','id="lammi"'),tgCafeDirectoryUrl,"lammi"));
  const v = finnishVisitorReviews.find(r=>r.section==="fi-lammin-uimahalli");
  const actual = v.entries.find(e=>e.tgCafePanel);
  const section = { id:v.section,name:v.name,address:v.address,environment:v.environment,website:v.website,amenities:{},hours:[],exceptions:[],pools:[],admission:[],sources:{} };
  const page = finnishVisitorPages("fi",{id:v.section,municipalityCode:v.code,sections:[section]},"2027-01-01T01:00:00Z",true).find(e=>e.entry===actual);
  assert.equal(page.url,tgCafeDirectoryUrl);
  const synthetic={...page,entry:{...actual,digest:x.digest}};
  assert.throws(()=>applyFinnishVisitorPage(synthetic,section,tgDoc(a+"<p>Changed</p>",b),"2027-01-01T01:00:00Z"));
  applyFinnishVisitorPage(synthetic,section,tgDoc(a,b),"2027-01-01T01:00:00Z");
  assert.equal(section.amenities.cafe.available,true);
  assert.equal(section.amenities.cafe.source.url,tgCafeDirectoryUrl);
});
