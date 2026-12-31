import test from "node:test";
import assert from "node:assert/strict";
import {falkinkoskiCurrentPool} from "../scripts/fi-falkinkoski-current-hours.mjs";
import {saunaDocument} from "../scripts/fi-sauna-hours.mjs";

const doc=text=>`<html><head><title>Winter programme</title></head><body><main>${text}</main></body></html>`;
const poster=stem=>{
  const name="/wp-content/uploads/2026/09/"+stem;
  return `<img src="${name}-300x300.jpg" srcset="${['-300x300','-681x681','-150x150','-768x768',''].map((suffix,i)=>name+suffix+".jpg "+[300,681,150,768,1080][i]+"w").join(", ")}">`;
};
const article=doc("Reviewed posters"+poster("IMG-20260904-WA0004")+poster("vuokraafalkki_1080x1080"));
const regular=doc("Reviewed municipal schedule");
const hashes=["a","b","c","d"];
const r=falkinkoskiCurrentPool({main:saunaDocument(article).digest,regular:saunaDocument(regular).digest},hashes);
const now=new Date("2026-12-31T12:00:00Z");
const source={url:r.url,checkedAt:now.toISOString()};
const evidence={regular,hashes};
test("Falkinkoski current public opening and private rental remain distinct",()=>{
  const result=r.parse(article,source,r.id,evidence);
  assert.deepEqual(result.hours[0].week,[[{start:1050,end:1200}],[],[{start:1050,end:1200}],[],[],[{start:900,end:1140}],[]]);
  assert.equal(result.hours[0].facilityOnly,undefined);
  assert.equal(result.hours[0].validTo,"2027-01-31");
  assert.deepEqual(result.hours[1].week,Array(7).fill(null));
  assert.deepEqual(result.exceptions,[{from:"2027-01-06",to:"2027-01-06",unconfirmed:true}]);
  assert.equal(result.hoursSupplement.url,r.extraUrl);
  const s={id:r.id,name:"Falkinkosken sauna",website:r.url,address:"Valpperintie 550, 21270 Nousiainen",
    environment:"mixed",reservationOnly:true,hours:[],exceptions:[],sources:{hours:{url:r.url,checkedAt:""}},
    booking:[{url:r.url,title:"Varaa saunavuoro"},{url:"https://example.org",title:"Other booking"}]};
  const f={id:r.id,operator:"Nousiaisten kunta",municipalityCode:"538",sections:[s]};
  assert.ok(r.matches(f,s));
  assert.ok(r.ownsPrevious(s,result,now));
  assert.ok(!r.matches(f,{...s,hours:[result.hours[0]]}));
  assert.equal(r.matches(f,{...s,address:"Another site"}),false);
  Object.assign(s,result,{sources:{...s.sources,hours:source,hoursSupplement:result.hoursSupplement}});
  r.applyDetails(f,s);
  assert.equal(s.reservationOnly,false);
  assert.equal(s.address,"Valpperintie 561, Nousiainen");
  assert.equal(s.booking[0].title,"Varaa yksityinen saunavuoro");
  assert.equal(s.booking[1].title,"Other booking");
  assert.ok(r.matches(f,s));
  assert.ok(r.ownsPrevious(s,result,now));
});
test("Poster bytes, all responsive links, and independent directory must agree",()=>{
  assert.throws(()=>r.parse(article.replace("1080w","1081w"),source,r.id,evidence));
  assert.throws(()=>r.parse(article.replace("<img","<img hidden"),source,r.id,evidence));
  assert.throws(()=>r.parse(article,source,r.id,{...evidence,hashes:["a","changed","c","d"]}));
  assert.throws(()=>r.parse(article,source,r.id,{...evidence,regular:doc("New closure")}));
});
