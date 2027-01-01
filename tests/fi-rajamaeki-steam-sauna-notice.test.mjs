import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import { applyFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";
import { finnishVisitorPages, applyFinnishVisitorPage } from "../scripts/fi-visitor-pages.mjs";
import { nordicPageFingerprint } from "../scripts/nordic-page-fingerprint.mjs";

const at="2027-01-01T06:41:00Z";
const url="https://www.rajamaen-uh.fi/";
const get=()=>structuredClone(seed.facilities.find(f=>f.id==="fi-rajamaen-uimahalli"));

test("Rajamäen open-ended women's steam-sauna notice is separately scoped and never closes the facility",()=>{
  const f=get(),s=f.sections[0];
  applyFinnishVisitorFacts({market:"fi",facilities:[f]},"2027-01-01T06:39:00Z");
  const before=structuredClone(s);
  applyFinnishVisitorFacts({market:"fi",facilities:[f]},at);
  const n=s.notices.find(n=>n.url===url);
  assert.deepEqual(Object.keys(n).sort(),["from","ongoing","text","url"]);
  assert.equal(n.from,"2026-12-09");
  assert.equal(n.ongoing,true);
  assert.match(n.text,/naisten höyrysauna on teknisen vian vuoksi toistaiseksi pois käytöstä/);
  for(const key of ["amenities","closure","hours","admission","schedules","exceptions","pools","visit"])assert.deepEqual(s[key],before[key]);
  const page=finnishVisitorPages("fi",f,at,true).find(p=>p.url===url&&p.keys.includes("visitor"));
  assert.ok(page);
  const article=`<title>Rajamäki</title><link rel="canonical" href="${url}"><main>New notice</main>`;
  assert.throws(()=>applyFinnishVisitorPage(page,s,article,at));
  const same=structuredClone(n),verified={...page,entry:{...page.entry,digest:nordicPageFingerprint(article,url).digest}};
  applyFinnishVisitorPage(verified,s,article,"2027-01-08T06:41:00Z");
  assert.deepEqual(s.notices.filter(n=>n.url===url),[same]);
  const wrong=get();wrong.sections[0].address="Other street";
  applyFinnishVisitorFacts({market:"fi",facilities:[wrong]},at);
  assert.ok(!wrong.sections[0].notices.some(n=>n.url===url));
});
