import assert from "node:assert/strict";
import test from "node:test";
import denmark from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {hoursFor} from "../src/availability.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import {extraDaySpaRoute,extraSpaProgramme,vikingProductIdentity} from "../scripts/danish-day-spa-extra.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const now=new Date("2026-12-31T15:30:00Z");
for(const id of ["dk-manon","dk-viking"])test(id+" named bookable spa programmes, not guaranteed access",()=>{
 const catalogue=structuredClone(denmark),f=catalogue.facilities.find(f=>f.id===id),s=f.sections[0],route=extraDaySpaRoute(f,now),source={url:route.url,checkedAt:now.toISOString()};
 assert.equal(nordicRoute("dk",f,now,false).danish.id,id);
 assert.equal(route.matches(f,s),true);
 const p=extraSpaProgramme(id,source);
 assert.ok(p.hours.every(h=>h.facilityOnly&&h.week.flat().every(x=>x.restricted)));
 Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,...(p.hoursSupplement&&{hoursSupplement:p.hoursSupplement})}});
 assert.equal(route.matches(f,s),true);assert.ok(isCatalogue(catalogue));
 const h=(i,date)=>hoursFor(s,s.hours[i],date,"dk");
 assert.equal(h(0,"2026-12-31"),null);assert.equal(h(0,"2027-01-01"),null);
 assert.deepEqual(p.hours.map((_,i)=>h(i,"2027-01-04").map(({start,end})=>[start,end])),
   id==="dk-manon"?[[[480,1320]]]:[[[480,840]],[[600,900]],[[600,900]],[[930,1260]]]);
 if(id==="dk-viking")assert.deepEqual(h(3,"2027-01-09"),[]);
 else assert.match(h(0,"2027-01-04")[0].note,/fire timer/);
 s.hours[0].week[0][0].start++;
 assert.equal(route.matches(f,s),false);
});
test("Viking product identity ignores unrelated cart but detects changed programme",()=>{
 const article=text=>({text,canonical:"https://example.test/",title:"Example"});
 const identity=a=>vikingProductIdentity(article(a),"https://example.test/");
 const a="Spa 08.00 til 14.00 Vi har mange forskellige spaoplevelser";
 assert.equal(identity(a+" A"),identity(a+" B"));
 assert.notEqual(identity(a),identity(a.replace("08.00","09.00")));
 assert.throws(()=>identity(a+" "+a));assert.throws(()=>identity("different"));
});
test("Manon wheelchair constraints are independently attributed, preserving contrary verified evidence",()=>{
 const review=nordicVisitorReviews.get("dk-manon").find(r=>r.url==="https://guldsmedenhotels.com/da/manon-les-suites/");
 const f=structuredClone(denmark.facilities.find(f=>f.id==="dk-manon")),s=f.sections[0],source={url:review.url,checkedAt:review.checkedAt};
 assert.equal(recordNordicVisitorFacts(s,review,source,true),true);
 assert.equal(s.amenities.accessible,undefined);
 assert.ok(s.visit.links.some(l=>l.url===source.url&&/Kørestolsadgang/.test(l.title)));
 const other={available:true,source:{url:"https://example.test/",checkedAt:"2026-12-30T00:00:00Z"}};
 s.amenities.accessible=other;recordNordicVisitorFacts(s,review,source,true);
 assert.deepEqual(s.amenities.accessible,other);
});
