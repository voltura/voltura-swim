import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {roxSpaWebsite,roxDaypassUrl,verifyRoxDaypassLinks,roxDaypassEvidence,readRoxDaypass}
  from "../scripts/danish-rox-daypass-source.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";

const at="2027-01-01T06:18:00Z";
const source=rule=>({url:rule.url,checkedAt:rule.checkedAt});
const pick=(map,id,time)=>map.get(id).find(rule=>rule.checkedAt.startsWith("2027-01-01T"+time));
function destination(rule) {
  const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
  const section={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website??rule.url,
    sources:{},amenities:{},visit:{notes:[],links:[]},pools:[]};
  return [{id:rule.facilityId??rule.sectionId,name,operator,municipalityCode,sections:[section]},section];
}
const route=(f,r,date=at)=>nordicReviewedArticles("dk",f,date,true).find(p=>p.url===r.url&&p.sectionId===r.sectionId);
const html=(title,body,canonical)=>'<html><head><title>'+title+'</title>'+
  (canonical?'<link rel="canonical" href="'+canonical+'">':"")+'</head><body><main>'+body+'</main></body></html>';
const operator=html("Pool Club & Wellness - Rox Resort© | Køge, Copenhagen",
  '<a href="https://booking.roxresort.com/extras?category=57ed1c92-38c8-4d98-880e-c5c2b1827c29">Book day pass</a>',roxSpaWebsite);
const category=html("Book Dayspa – Rox Resort",
  '<a href="'+roxDaypassUrl+'"><h2>DAYPASS</h2>Pool Club & Spa 9:00-13:00</a>');
const family=html("Family – Rox Resort",
  '<p>We allow people who live in the hotel and are older than 16 years to enter our hotel and with a day-pass, the admission is for adults from the age of 20+.</p>',
  "https://roxresort.com/family/");
const data=()=>({
  title:"DAYPASS – Rox Resort",headingCount:1,
  productText:"Pool Club & Spa 9:00-13:00 Pool Club & Spa 12:00-15:00 Pool Club & Spa 18:00-22:00 Loan of bathrobe, slippers and towels The age limit is 16.",
  rows:[["2027-01-05","Tuesday, January 5, 2027",5,395],["2027-01-07","Thursday, January 7, 2027",7,395],
    ["2027-01-08","Friday, January 8, 2027",8,595],["2027-01-12","Tuesday, January 12, 2027",12,395]]
    .map(([date,label,day,amount])=>({date,label,text:day+" "+amount+" "+label+" , "+amount+" DKK",visible:true,disabled:false})),
  slots:[["Pool Lounge Entrance - 9:00 to 13:00",395],["Pool Lounge Entrance - 18:00 to 22:00",495]]
    .map(([label,amount])=>({label,text:label+" From "+amount+" DKK",visible:true})),
});
test("Rox must be the operator's exact daypass, not a package or hidden, unrelated admission",()=>{
  assert.doesNotThrow(()=>verifyRoxDaypassLinks(operator,category,family));
  for (const changed of [operator.replace("Book day pass","Book stay"),operator.replace("<a ","<a hidden "),
    operator.replace(roxSpaWebsite,"https://wrong.example/")])
    assert.throws(()=>verifyRoxDaypassLinks(changed,category,family));
  for(const changed of [category.replace(roxDaypassUrl,"https://wrong.example/"),category.replace("DAYPASS","DAYPASS WITH LUNCH")])
    assert.throws(()=>verifyRoxDaypassLinks(operator,changed,family));
  for(const changed of [family.replace("20+","16+"),family.replace("<p>","<p hidden>"),family.replace("https://roxresort.com/family/","https://wrong.example/")])
    assert.throws(()=>verifyRoxDaypassLinks(operator,category,changed));
});
test("Rox visible date and exact session prices are all bound to the reviewed digest",()=>{
  const rule=pick(nordicTicketReviews,"dk-rox","06:06");
  const [f,s]=destination(rule),page=route(f,rule);
  assert.equal(page.readDocument,readRoxDaypass);
  const bytes=roxDaypassEvidence(roxDaypassUrl,data());
  assert.equal(createHash("sha256").update(bytes).digest("hex"),rule.digest);
  assert.doesNotThrow(()=>applyNordicReviewedArticle(page,s,bytes,at));
  assert.deepEqual(s.admission[0].prices,rule.offer.prices);
  assert.match(s.admission[0].terms.join(" "),/16 år.*20\+/);
  assert.match(s.admission[0].terms.join(" "),/ikke en reservation eller prisgaranti/);
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("changed"),at));
  assert.equal(route(f,rule,"2027-01-04T23:00:00Z"),undefined);
  assert.throws(()=>roxDaypassEvidence("https://wrong.example/",data()));
  for(const mutate of [v=>v.rows[0].visible=false,v=>v.rows[0].disabled=true,v=>v.rows[1].date="2027-01-05",
    v=>v.rows[2].text=v.rows[2].text.replaceAll("595","395"),v=>v.slots[0].text=v.slots[0].text.replace("395","495"),
    v=>v.slots[1].visible=false,v=>v.slots.pop(),v=>v.productText=v.productText.replace("16","20")]){
    const v=data();mutate(v);assert.throws(()=>roxDaypassEvidence(roxDaypassUrl,v));
  }
  s.address="Wrong facility";assert.equal(route(f,rule),undefined);
});
test("Annual swimming passes are not misrepresented as public single admission",()=>{
  const r=pick(nordicTicketReviews,"dk-hvide-sande-svoemmehal","05:42"),[f,s]=destination(r);
  assert.ok(route(f,r)?.rules.includes(r));
  assert.equal(recordNordicTicket(s,r,source(r)),true);
  assert.match(s.admission[0].scope,/ikke enkeltbillet/);
  assert.match(s.admission[0].terms.join(" "),/bopælsvilkår/);
  s.admission=[{title:"Independent",scope:"Different current offer",prices:["100 kr."],terms:[],url:"https://example.org/current",checkedAt:at}];
  assert.equal(recordNordicTicket(s,r,source(r),true),false);
});
test("Public and separate-date classes are precisely scoped and preserve stronger independent evidence",()=>{
  for(const [id,time,scope] of [
    ["dk-sauna-house-nordhavn","06:04",/Nordhavn.*ikke-medlemmer.*ikke vandgymnastik/],
    ["dk-borupgaard","06:07",/særskilt.*ikke en del af almindelig dagbillet/],
  ]){
    const r=pick(nordicVisitorReviews,id,time),[f,s]=destination(r);
    assert.ok(route(f,r)?.rules.includes(r));
    assert.equal(recordNordicVisitorFacts(s,r,source(r)),true);
    assert.equal(s.amenities.classes.available,true);
    assert.match(s.amenities.classes.guidance,scope);
    if(r.courseValidTo){
      assert.equal(s.amenities.classes.validTo,r.courseValidTo);
      assert.equal(route(f,r,r.until),undefined);
      const [,bad]=destination(r);
      recordNordicVisitorFacts(bad,{...r,digest:"changed"},source(r));
      assert.notEqual(bad.amenities.classes?.available,true);
    }
    const independent={available:false,source:{url:"https://example.org/current",checkedAt:at}};
    s.amenities.classes=independent;
    recordNordicVisitorFacts(s,r,source(r),true);
    assert.deepEqual(s.amenities.classes,independent);
    s.address="Wrong section";
    assert.equal(route(f,r),undefined);
  }
});

test("Member-only and overnight-only sessions never close a day spa class filter",()=>{const r=pick(nordicVisitorReviews,"dk-arndal-spa","06:03"),[f,s]=destination(r);const prior=structuredClone(s.amenities.classes);assert.ok(route(f,r)?.rules.includes(r));assert.equal(r.amenities?.classes,undefined);recordNordicVisitorFacts(s,r,source(r));assert.deepEqual(s.amenities.classes,prior);assert.ok(s.visit.links.some(x=>x.url===r.url));assert.ok(!nordicVisitorReviews.get("dk-vejlefjord").some(x=>x.checkedAt.startsWith("2027-01-01T06:02")));});
