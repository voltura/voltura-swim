import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {saunaHours,saunaDocument,saunaTimetableKey} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {winterSaunaReviews} from "../scripts/fi-more-reviewed-sauna-hours.mjs";
import {spaAdditions} from "../scripts/fi-spa-additions.mjs";
const now=new Date("2026-12-31T14:00:00Z");
const doc=text=>"<title>Public programme</title><article>"+text+"</article>";
const main=doc("Regular public sessions"),extra=doc("Holiday and water programme");
function parse(id){
  const review=[...saunaReviews,...winterSaunaReviews].find(r=>r.id===id);
  const r=saunaHours({...review,proof:saunaDocument(main).digest,...(review.supplement&&{
    supplement:{...review.supplement,proof:saunaDocument(extra).digest}
  })});
  const source={url:r.url,checkedAt:now.toISOString()};
  if(review.supplement)assert.throws(()=>r.parse(main,source,id,doc("Changed")));
  return r.parse(main,source,id,extra);
}
test("Lakeuden public water keeps exact winter sauna and holiday closures, summer unchanged",()=>{
  const p=parse("fi-lakeuden-avantouimarit-seinajoki");
  assert.equal(p.hours[0].facilityOnly,undefined);
  assert.deepEqual(p.hours[0].week[0],[{start:900,end:1305}]);
  assert.match(p.hours[0].notes[0],/21.15/);
  assert.deepEqual(hoursFor(p,p.hours[0],"2026-12-31","fi"),[{start:900,end:1200}]);
  assert.deepEqual(hoursFor(p,p.hours[0],"2027-01-01","fi"),[]);
  assert.deepEqual(hoursFor(p,p.hours[0],"2027-01-06","fi"),[]);
  assert.equal(p.hours[0].source.url,"https://lakeudenavantouimarit.net/index.html");
  assert.deepEqual(p.hours[1].week[0],[{start:900,end:1260}]);
  assert.ok(p.hours[2].week.every(d=>d===null));
});
test("Villa Vihta water only during public sauna and Christmas break retained",()=>{
  const p=parse("fi-villa-vihta-ikaalinen");
  assert.equal(p.hours[0].facilityOnly,undefined);
  assert.deepEqual(hoursFor(p,p.hours[0],"2027-01-03","fi"),[]);
  assert.deepEqual(hoursFor(p,p.hours[0],"2027-01-05","fi"),[{start:1020,end:1185}]);
  assert.deepEqual(hoursFor(p,p.hours[1],"2027-01-05","fi"),[{start:1020,end:1170}]);
});
test("Simpukka migrates exact previously published sauna-only shape without weakening uncertainty",()=>{
  const route=spaAdditions.find(r=>r.id==="fi-simpukka-sauna-tuuri");
  const source={url:route.url,checkedAt:now.toISOString()};
  const old={hours:[
    {label:"Yleinen saunavuoro",kind:"swim",week:[[],[],[],[],[],[],[{start:1080,end:1260}]],validFrom:"2026-12-30",validTo:"2027-03-07",source,notes:["Saunavuoro kestää kaksi tuntia. Vastaanotto on auki klo 20 asti."],facilityOnly:true},
    {kind:"entry",label:"Viimeistä sisäänpääsyä ei ole vahvistettu",validFrom:"2026-12-30",validTo:"2027-03-07",week:Array(7).fill(null),notes:[],source}
  ],exceptions:["2026-12-31","2027-01-01","2027-01-06"].map(from=>({from,to:from,kind:"swim",unconfirmed:true})),sources:{hours:source}};
  assert.equal(saunaTimetableKey(old),"a93c90f861fab49f28a9c23c87dcbcd82feebabf28176ab6ab961c26bbaa5ac3");
  const replacement=structuredClone(old);
  delete replacement.hours[0].facilityOnly;
  replacement.hours[0].notes=["Saunavuoro ja avanto talvikaudella 7.3.2027 asti. Saunavuoro kestää kaksi tuntia. Vastaanotto on auki klo 20 asti."];
  assert.ok(route.ownsPrevious(old,replacement,now));
  assert.ok(route.ownsPrevious(replacement,replacement,now));
  old.hours[0].notes.push("Different");
  assert.equal(route.ownsPrevious(old,replacement,now),false);
});
