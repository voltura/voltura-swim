import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read, readdirSync } from "node:fs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { reviewedYearEndSpaPools } from "../scripts/fi-reviewed-yearend-spa-hours.mjs";
import { p1YearEndRoute } from "../scripts/fi-p1-yearend-renewals.mjs";
import { createHash } from "node:crypto";
import { p1JanuaryMunicipalRoute, readOulainenHolidayPoster } from "../scripts/fi-p1-municipal-january.mjs";
import { sourceChecks } from "../scripts/source-response.mjs";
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
  // Actual immediate predecessor: spring rows were refreshed, Christmas
  // group stamps remained the old independently observed edition.
  const incumbent={url:source.url,checkedAt:"2026-12-31T18:40:00.000Z"};
  const prior={...structuredClone(s),hours:structuredClone(before.hours),exceptions:structuredClone(before.exceptions),
    sources:{...s.sources,hours:incumbent}};
  assert.equal(route.ownsPrevious(prior,verified,source.checkedAt),true);
  const changed=structuredClone(prior);changed.hours[4].week[0]=[{start:1,end:2}];
  assert.equal(route.ownsPrevious(changed,verified,source.checkedAt),false);
  const retimed=structuredClone(prior);retimed.hours[3].source.checkedAt="2026-12-30T10:00:00Z";
  assert.equal(route.ownsPrevious(retimed,verified,source.checkedAt),false);
  const altered=structuredClone(prior);altered.hours[10].source.checkedAt="2026-12-31T18:41:00Z";
  assert.equal(route.ownsPrevious(altered,verified,source.checkedAt),false);
  const exceptional=structuredClone(prior);exceptional.exceptions.push({from:"2027-01-03",to:"2027-01-03",kind:"swim",intervals:[]});
  assert.equal(route.ownsPrevious(exceptional,verified,source.checkedAt),false);
  s.hours=verified.hours;s.exceptions=verified.exceptions;s.sources.hours=source;
  assert.equal(route.ownsPrevious(s,verified,source.checkedAt),true);
  assert.throws(()=>route.parse(html,source,id),/poster link changed/);
  assert.throws(()=>route.parse(mounted.replace("<img","<img hidden"),source,id),/poster link changed/);
  assert.throws(()=>route.parse(mounted.replace("_0.jpg","_1.jpg"),source,id),/poster link changed/);
});

test("Oulainen poster read is bounded and rejects altered, redirected or oversized content",async()=>{
  const primary="https://www.oulainen.fi/uimahalli-lahde";
  const path="/reviewed.jpg",url=new URL(path,primary).href;
  const bytes=new Uint8Array([255,216,255,1,2,3,255,217]);
  const poster={path,sha256:createHash("sha256").update(bytes).digest("hex")};
  const response=(body=bytes,headers={"content-type":"image/jpeg"},address=url,status=200)=>{
    const r=new Response(body,{status,headers});Object.defineProperty(r,"url",{value:address});return r;
  };
  let requests=0;
  assert.deepEqual(await readOulainenHolidayPoster(async(address,options)=>{
    requests++;assert.equal(address,url);assert.equal(options.redirect,"manual");assert.equal(options.headers.Accept,"image/jpeg");
    return response();
  },primary,poster),Buffer.from(bytes));
  assert.equal(requests,1);
  for(const [r,error] of [
    [response(new Uint8Array([255,216,255,9])),/bytes changed/],
    [response(bytes,{"content-type":"text/html"}),/response changed/],
    [response(bytes,{"content-type":"image/jpeg"},url+"?other"),/response changed/],
    [response(bytes,{"content-type":"image/jpeg"},url,301),/response changed/],
    [response(bytes,{"content-type":"image/jpeg","content-length":"500001"}),/response changed/],
    [response(new Uint8Array(500001)),/exceeds reviewed size/],
  ])await assert.rejects(readOulainenHolidayPoster(async()=>r,primary,poster),error);
});
test("Oulainen only fetches the exact linked poster near expiry, preserves incumbent proof and honours budget",async()=>{
  const id="fi-uimahalli-lahde";
  const f=JSON.parse(read(new URL(id+".facility.json",dir),"utf8")),section=f.sections[0];
  const path="/sites/oulainen.fi/files/Uimahalli%20L%C3%A4hde/JOULU%202026%20%281%29_0.jpg";
  const html=read(new URL(id+".fixture.html",dir),"utf8").replace("</main>",'<img src="'+path+'"></main>');
  const source={url:section.website,checkedAt:"2026-12-31T21:05:00.000Z"};
  const route=p1JanuaryMunicipalRoute(finnishPools.find(p=>p.id===id),source.checkedAt);
  let downloads=0;
  const options={readSharedPage:async()=>html,fetchImpl:async(url)=>{
    downloads++;assert.equal(url,new URL(path,source.url).href);
    const r=new Response(new Uint8Array([255,216,255,9]),{headers:{"content-type":"image/jpeg"}});Object.defineProperty(r,"url",{value:url});return r;
  },canStartSource:()=>true,source,section};
  const early=await route.readPages(options);
  assert.equal(downloads,0);
  const known=route.parse(early[0],source,id,early[1]);
  assert.equal(known.hours[2].source.checkedAt,"2026-12-31T18:40:43.199Z");
  const due={...source,checkedAt:"2026-12-31T21:15:00.000Z"};
  await assert.rejects(route.readPages({...options,source:due,canStartSource:()=>false}),/source budget/);
  assert.equal(downloads,0);
  await assert.rejects(route.readPages({...options,source:due,readSharedPage:async()=>html.replace("_0.jpg","_1.jpg")}),/poster link changed/);
  assert.equal(downloads,0);
  await assert.rejects(route.readPages({...options,source:due}),/bytes changed/);
  assert.equal(downloads,1);
  const prior={...section,hours:structuredClone(known.hours),exceptions:known.exceptions,sources:{...section.sources,hours:source}};
  for(const group of prior.hours.slice(2,10))group.source.checkedAt="2026-12-31T20:55:00.000Z";
  assert.equal(route.ownsPrevious(prior,known,due.checkedAt),true);
  const persisted=await route.readPages({...options,source:due,section:prior});
  assert.equal(downloads,1);
  const result=route.parse(persisted[0],due,id,persisted[1]);
  assert.ok(result.hours.slice(2,10).every(h=>h.source.checkedAt==="2026-12-31T20:55:00.000Z"));
  assert.deepEqual(result.hours.slice(0,2),known.hours.slice(0,2));
  assert.deepEqual(result.exceptions,known.exceptions);
  assert.throws(()=>route.parse(html,due,id,{bytes:new Uint8Array([255,216,255,9])}),/bytes changed/);
});

test("Oulainen poster publishes one bounded source outcome per actual request",async()=>{
  const primary="https://www.oulainen.fi/uimahalli-lahde";
  const path="/reviewed.jpg?test=not-diagnostic",url=new URL(path,primary).href,key=new URL("/reviewed.jpg",primary).href;
  const bytes=new Uint8Array([255,216,255,1,2,3,255,217]);
  const poster={path,sha256:createHash("sha256").update(bytes).digest("hex")};
  const response=(body=bytes,status=200)=>{
    const r=new Response(body,{status,headers:{"content-type":"image/jpeg"}});
    Object.defineProperty(r,"url",{value:url});return r;
  };
  const events=[],listener=event=>events.push(event);
  sourceChecks.subscribe(listener);
  try{
    await readOulainenHolidayPoster(async()=>response(),primary,poster);
    await assert.rejects(readOulainenHolidayPoster(async()=>response(new Uint8Array([255,216,255,9])),primary,poster),/bytes changed/);
    await assert.rejects(readOulainenHolidayPoster(async()=>response(bytes,503),primary,poster),/response changed/);
    await assert.rejects(readOulainenHolidayPoster(async()=>{throw Error("transport",{cause:{code:"ETIMEDOUT"}});},primary,poster),/transport/);
    assert.deepEqual(events,[{key,status:200,ok:true},{key,status:200,ok:false},
      {key,status:503,ok:false},{key,status:"ETIMEDOUT",ok:false}]);
  }finally{sourceChecks.unsubscribe(listener);}
});
