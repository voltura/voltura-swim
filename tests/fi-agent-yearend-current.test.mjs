import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read, readdirSync } from "node:fs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { reviewedYearEndSpaPools } from "../scripts/fi-reviewed-yearend-spa-hours.mjs";
import { p1YearEndRoute } from "../scripts/fi-p1-yearend-renewals.mjs";
import { p1JanuaryMunicipalRoute } from "../scripts/fi-p1-municipal-january.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";

const dir = new URL("./fixtures/fi-agent-current-2026-12-31/", import.meta.url);
const now = "2026-12-31T05:30:00.000Z";
for (const name of readdirSync(dir).filter(name => name.endsWith(".fixture.html"))) {
  const id = name.replace(".fixture.html","");
  const html = read(new URL(name,dir),"utf8");
  test(id + ": reviewed edition validates, fails closed and preserves independent evidence", () => {
    const f = JSON.parse(read(new URL(id + ".facility.json",dir),"utf8")), s = f.sections[0];
    const current=finnishPools.find(p=>p.id===id);
    // The historical HTML fixture is the reviewed ordinary programme, not
    // the newer public ticket inventory. The current route must require
    // its independently verified booking evidence rather than replay it.
    if(id==="fi-metsakylpyla-lahde-tahko")assert.throws(()=>current.parse(html,{url:current.url,checkedAt:now},id),/Wrong public spa booking evidence/);
    const historical=id==="fi-metsakylpyla-lahde-tahko"?reviewedYearEndSpaPools.find(p=>p.id===id):current;
    const route = p1JanuaryMunicipalRoute(p1YearEndRoute(historical,now),now);
    assert.ok(route,id);
    const source={url:route.url,checkedAt:now};
    assert.equal(route.matches(f,s),true);
    assert.equal(route.matches({...f,municipalityCode:"999"},s),false);
    const result=route.parse(html,source,id);
    assert.ok(result.hours.length);
    assert.equal(route.ownsPrevious(s,result,now),true);
    const other=structuredClone(s);
    other.holidays=[{from:"2027-01-01",to:"2027-01-01"}];
    assert.equal(route.ownsPrevious(other,result,now),false);
    assert.throws(()=>route.parse(html,{...source,url:"https://example.invalid"},id));
    assert.throws(()=>route.parse("<title>Changed</title><main>Changed</main>",source,id));
    s.hours=result.hours;
    s.exceptions=result.exceptions;
    s.sources.hours=source;
    if(route.visitor){
      const visitor=route.visitor(s,source);
      Object.assign(s,visitor.fields);
      Object.assign(s.sources,visitor.sources);
    }
    assert.equal(isCatalogue({version:1,generatedAt:now,directories:[],facilities:[f]}),true);
    assert.equal(route.ownsPrevious(s,result,now),true);
  });
}
const projected = name=>read(new URL(name+".projected.html",dir),"utf8");
for (const [id,extra] of [
  ["fi-kamp-spa",{"https://kampspa.com/spa-etiquette":projected("kamp-etiquette"),"https://kampspa.com/faq":projected("kamp-faq")}],
  ["fi-luoto-kuopio",{"https://www.luotokuopio.fi/fi/yhteystiedot-aukioloajat-ja-saapuminen":projected("luoto-hours")}],
]) {
  test(id+": supplemental exact source is required",()=>{
    const f=JSON.parse(read(new URL(id+".facility.json",dir),"utf8")),s=f.sections[0];
    const route=finnishPools.find(p=>p.id===id),source={url:route.url,checkedAt:now};
    assert.equal(route.matches(f,s),true);
    const result=route.parse(projected(id+"-hours"),source,id,extra);
    assert.equal(route.ownsPrevious(s,result,now),true);
    assert.throws(()=>route.parse(projected(id+"-hours"),source,id,{}));
    s.hours=result.hours;s.exceptions=result.exceptions;s.sources.hours=source;
    assert.equal(isCatalogue({version:1,generatedAt:now,directories:[],facilities:[f]}),true);
    assert.equal(route.ownsPrevious(s,result,now),true);
  });
}
test("Lohja refuses missing or altered holiday document",()=>{
  const id="fi-lohja-spa",f=JSON.parse(read(new URL(id+".facility.json",dir),"utf8"));
  const route=finnishPools.find(p=>p.id===id),source={url:route.url,checkedAt:now};
  assert.equal(route.matches(f,f.sections[0]),true);
  assert.throws(()=>route.parse(projected(id+"-hours"),source,id,{bytes:new Uint8Array([0])}),/holiday schedule changed/u);
});

test("Oulainen re-linked byte-identical Christmas poster refreshes only its four reviewed weeks", () => {
  const id="fi-uimahalli-lahde";
  const f=JSON.parse(read(new URL(id+".facility.json",dir),"utf8")),s=f.sections[0];
  const html=read(new URL(id+".fixture.html",dir),"utf8");
  const poster="/sites/oulainen.fi/files/Uimahalli%20L%C3%A4hde/JOULU%202026%20%281%29_0.jpg";
  const source={url:s.website,checkedAt:"2026-12-31T18:42:00.000Z"};
  const route=p1JanuaryMunicipalRoute(finnishPools.find(p=>p.id===id),source.checkedAt);
  const mounted=html.replace("</main>",'<img src="'+poster+'"></main>');
  const before=route.parse(html,{...source,checkedAt:"2026-12-31T18:40:00.000Z"},id);
  const verified=route.parse(mounted,source,id);
  assert.equal(verified.hours.length,before.hours.length);
  assert.deepEqual(verified.hours.slice(0,2),before.hours.slice(0,2));
  for (const [i,group] of verified.hours.slice(2,10).entries()) {
    assert.deepEqual(group,{...before.hours[i+2],source:{url:source.url,checkedAt:"2026-12-31T18:40:43.199Z"}});
  }
  assert.ok(verified.hours.slice(10).every(h=>h.source.checkedAt===source.checkedAt));
  assert.deepEqual(verified.exceptions,before.exceptions);
  assert.equal(route.ownsPrevious(s,verified,source.checkedAt),true);
  s.hours=verified.hours;s.exceptions=verified.exceptions;s.sources.hours=source;
  assert.equal(route.ownsPrevious(s,verified,source.checkedAt),true);
  assert.throws(()=>route.parse(html,source,id),/poster link changed/);
  assert.throws(()=>route.parse(mounted.replace("<img","<img hidden"),source,id),/poster link changed/);
  assert.throws(()=>route.parse(mounted.replace("_0.jpg","_1.jpg"),source,id),/poster link changed/);
});
