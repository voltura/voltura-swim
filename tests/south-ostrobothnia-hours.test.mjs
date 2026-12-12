import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { southOstrobothniaPools } from "../scripts/south-ostrobothnia-pool-hours.mjs";

const [se,po] = southOstrobothniaPools;
const at = new Date("2026-12-11T03:30:00Z");
const stamp = x => ({url:x.url,checkedAt:at.toISOString()});
const venue = `<main><article id="content"><h1>Uimahalli-Urheilutalo</h1>
<h2>Uimahallin ja kuntosalin aukioloajat</h2><ul><li>Maanantai, keskiviikko, perjantai<br>8–21, sisään 20.15 asti</li><li>Tiistai, torstai<br>6.30–20.15, sisään 19.30 asti</li><li>Lauantai, sunnuntai<br>10–18, sisään 17.15 asti</li></ul>
<h3>Muutoksia aukioloaikoihin</h3><ul><li>Liikuntapaikkojen kiinniolopäivät 2026 (pdf)</li><li>Liikuntapaikkojen kiinniolopäivät 2027 (pdf)</li></ul>
<p><strong>2026</strong><br>Pe 11.12. klo 18-20 Kynttiläuinti ja Kauneimmat Joululaulut. Huom. Hyppytorni ja vesiliukumäki eivät ole käytössä tapahtuman aikana.<br>La 12.12. Uppopallomaajoukkue hyppyaltaassa klo 11.30-12.30 ja 16-17.30<br>Su 13.12. Uppopallomaajoukkue hyppyaltaassa klo 10-11 ja 16-17.30<br>Ke 23.12. Uimahalli-Urheilutalo suljetaan klo 18.00, sisään klo 17.15 asti.<br>To 24.- la 26.12. Uimahalli-Urheilutalo suljettu, joulu<br>To 31.12. Uimahalli-Urheilutalo suljetaan klo 18.00, sisään klo 17.15 asti.<br><strong>2027</strong><br>Pe 1.1. Uimahalli-Urheilutalo suljettu, uudenvuodenpäivä<br>Ti 5.1. Uimahalli-Urheilutalo suljetaan klo 18.00, sisään klo 17.15 asti.<br>Ke 6.1. Uimahalli-Urheilutalo suljettu, loppiainen</p>
<p>Yksittäiset allas-/ tilavaraukset näkyvät Timmi järjestelmässä. Vauvauinti lauantaisin 10-12.45 monitoimiallasosastolla.</p></article></main>`;
const rules = '<main><article id="content"><h1>Ohjeita uimahalliin</h1><p>Hallin käyttöaika uintilipulla on 2 tuntia.<br>Sisään uimahalliin pääsee 45 min ennen sulkemista ja uintiaika päättyy 15 min ennen sulkemista.</p></article></main>';
const pdfBase = "https://ilmajoki.fi/wp-content/uploads/2026/02/";
const winter = pdfBase + "Ilmajoki-hallin-ja-Poreen-aukioloajat-2026-2027.pdf";
const holiday = pdfBase + "liite_ilmajokihallin_ja_poreen_poikkeavat_aukiolot_2026.pdf";
const poreRules = po.url + "jarjestyssaannot/";
const pp = `<h1>Virkistysuimala Pore</h1><div class="col-content">
<a href="${winter}">Aukioloajat 2026–2027</a><a href="${holiday}">Poikkeavat aukioloajat</a><a href="${poreRules}">Uimahallin järjestyssäännöt</a><p>Lipunmyynti suljetaan tuntia ja allasosasto puoli tuntia aikaisemmin.</p></div>`;
const pe = {rules:'<div class="col-content"><h2>Virkistysuimala Poreen järjestyssäännöt</h2><ul><li>Allastiloista on poistuttava viimeistään 30 min ja pesutiloista viimeistään 10 min ennen uimahallin sulkemista.</li></ul></div>',digs:[
  "89acd16fd8257abd22c6206392c6d12829bb5b49cffa7c186d26f0ab92c99ed3",
  "dfd79973d73221763148bd4f7af25b78e50f5953d4fcf7bff55ef7fed2a5880f",
]};
const span = (s,d,i=0)=>hoursFor(s,s.hours[i],d)?.map(({start,end})=>[start,end]);
test("Seinäjoki uses water-out and last entry, not building close or event area restrictions",()=>{
  const s=se.parse(venue,stamp(se),se.id,rules);
  assert.deepEqual(span(s,"2026-12-12"),[[600,1065]]);
  assert.deepEqual(span(s,"2026-12-13"),[[600,1065]]);
  assert.deepEqual(span(s,"2026-12-15"),[[390,1200]]);
  assert.deepEqual(span(s,"2026-12-15",1),[[390,1170]]);
  for(const [d,a] of [["2026-12-23",480],["2026-12-31",390],["2027-01-05",390]]) {
    assert.deepEqual(span(s,d),[[a,1065]]);
    assert.deepEqual(span(s,d,1),[[a,1035]]);
    assert.equal(plannedSwimWindows(s,s.hours[0],at,{date:d,minute:1035,duration:20}).length,0);
  }
  assert.deepEqual(span(s,"2026-12-26"),[]);
  assert.deepEqual(span(s,"2027-01-07"),[[390,1200]]);
  assert.equal(s.hours[0].validTo,"2027-01-31");
  assert.equal(s.hours[0].facilityOnly,true);
});
test("Pore entry is hall-60 (lipunmyynti rule), swim hall-30",()=>{
  const s=po.parse(pp,stamp(po),po.id,pe);
  for(const [d,a,b] of [["2026-12-13",720,1050],["2026-12-16",420,1230],["2026-12-23",420,930]]) {
    assert.deepEqual(span(s,d),[[a,b]]);
    assert.deepEqual(span(s,d,1),[[a,b-30]]);
  }
  for(const d of ["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01","2027-01-06"])assert.deepEqual(span(s,d),[]);
  assert.equal(s.hours[0].facilityOnly,true);
  assert.equal(s.hours[0].poolLength,undefined);
});
test("Both reject conflicting visible dated notices, changed venue-specific rules and PDF edition",()=>{
  const notice="<h2>24.12.</h2><p>Uimahalli on avoinna.</p>";
  assert.throws(()=>se.parse(venue.replace("</article>",notice+"</article>"),stamp(se),se.id,rules),/competing/);
  assert.throws(()=>po.parse(pp.replace("</div>",notice+"</div>"),stamp(po),po.id,pe),/competing/);
  assert.throws(()=>po.parse(pp,stamp(po),po.id,{...pe,digs:[pe.digs[0],"new-pdf"]}),/PDF/);
  assert.throws(()=>po.parse(pp.replace(winter,"https://ilmajoki.fi/old.pdf"),stamp(po),po.id,pe),/linked/);
  assert.throws(()=>se.parse(venue,stamp(se),se.id,rules.replace("15 min","25 min")),/rule/);
  assert.throws(()=>po.parse(pp,stamp(po),po.id,{...pe,rules:pe.rules.replace("30 min","45 min")}),/rule/);
});
test("Collector keeps Seinäjoki last good and timestamp when upstream posts a conflicting facility notice",async()=>{
  const raw=JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
  const seed={...raw,facilities:raw.facilities.filter(f=>f.id===se.id)};
  const run=(snapshot,now,h)=>refreshNordicCatalogue(snapshot,{now,report(){},fetchImpl:async url=>{
    assert.ok([se.url,se.extraUrl].includes(url));return new Response(url===se.url?h:rules);
  }});
  const base=await run(seed,at,venue);
  assert.equal(base.facilities[0].sections[0].sources.hours.checkedAt,at.toISOString());
  const after=await run(base,new Date("2026-12-12T03:30:00Z"),venue.replace("</article>","<p>24.12. uimahalli avautuu klo 12.</p></article>"));
  assert.deepEqual(after.facilities[0].sections[0],base.facilities[0].sections[0]);
});
test("Current Finnish venue notice shapes reject whole-hall closure without turning other operations into pool closures",()=>{
  const competing = [
    "<p>Uimahalli on suljettu toistaiseksi teknisen vian vuoksi.</p>",
    "<h2>Perjantai 11. joulukuuta</h2><p>Ei yleisuintia.</p>",
    "<h2>Pe 11.12.</h2><p>Ei yleisuintia.</p>",
    '<div role="alert">Pe 11.12. uimahalli on suljettu.</div>',
  ];
  const other = [
    "<p>Kuntosali suljettu toistaiseksi teknisen vian vuoksi.</p>",
    '<div role="alert">Hyppytorni suljettu 11.12. klo 16 alkaen.</div>',
    "<h2>Perjantai 11. joulukuuta</h2><p>Puhelinpalvelu on suljettu.</p>",
    "<p hidden>Uimahalli on suljettu toistaiseksi teknisen vian vuoksi.</p>",
  ];
  const seWith = n => venue.replace("</article>",n+"</article>");
  const poreWith = n => pp.replace("</div>",n+"</div>");
  for(const n of competing) {
    assert.throws(()=>se.parse(seWith(n),stamp(se),se.id,rules),/competing/);
    assert.throws(()=>po.parse(poreWith(n),stamp(po),po.id,pe),/competing/);
  }
  for(const n of other) {
    assert.doesNotThrow(()=>se.parse(seWith(n),stamp(se),se.id,rules));
    assert.doesNotThrow(()=>po.parse(poreWith(n),stamp(po),po.id,pe));
  }
});

test("Visitor-rule pages with an intact cutoff cannot override a newly posted whole-hall closure",()=>{
  const alarm='<div role="alert">Uimahalli on suljettu toistaiseksi teknisen vian vuoksi.</div>';
  assert.throws(()=>se.parse(venue,stamp(se),se.id,rules.replace("</article>",alarm+"</article>")),/competing visitor-rule/);
  assert.throws(()=>po.parse(pp,stamp(po),po.id,{...pe,rules:pe.rules.replace("</div>",alarm+"</div>")}),/competing visitor-rule/);
});
