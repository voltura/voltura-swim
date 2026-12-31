import assert from "node:assert/strict";
import { test } from "node:test";
import { arcticForestSpaTicket as item, verifyArcticForestQuote } from "../scripts/fi-arctic-forest-spa-ticket.mjs";
import { applyFinnishTicketPage, applyReviewedFinnishTickets, finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";

const at = "2026-12-31T15:15:00.000Z";
function quote(checkedAt = at, date = "2027-01-03") {
  const d = new Date(date);
  return { checkedAt, operator: "99aeb27beba82fe6f6765da90efeb30225c008fdb2da3e7f42cc143f77ae1b2d",
    booking: "c5493e690830a0e1a9297102e2ffe24e09c4321cd6df585a25d47626596ab660",
    activity: { id: 937890, actualId: 937890, title: "Arctic Spa Experience", vendor: { id: 97733, title: "Invisible Forest Lodge & Spa" },
      privateActivity: false, bookingType: "DATE_AND_TIME", minAge: 14, duration: 2, durationType: "HOURS", defaultRateId: 1808479,
      rates: [{id: 1808479}], pricingCategories: [{id:791240,title:"Adults",defaultCategory:true}], nextDefaultPrice:125,
      nextDefaultPriceMoney:{amount:125,currency:"EUR"} },
    calendar: { year: d.getUTCFullYear(), month: d.getUTCMonth()+1, rateInfos:[{available:true,rateId:1808479}],weeks:[{days:[{
      dateObj:d.valueOf(), activityAvailabilityStatus:"AVAILABLE",totalPriceByRate:[{rateId:1808479,price:"€125.00",priceDetails:{amount:125,currency:"EUR"},
        hasDiscount:false,additionalItemsPriceDetails:{amount:0,currency:"EUR"},priceByPricingCategory:[{pricingCategoryId:791240,categoryPrice:"€125.00",categoryTotalPrice:"€125.00"}]}],
      availabilities:[{closed:false,availabilityCount:3,activityAvailability:{activityId:937890,availabilityStatus:"AVAILABLE",minParticipants:1,minParticipantsToBookNow:1,ratesAvailable:[1808479]}}],
    }]}] } };
}
function venue() {
  const section={ id:item.section, name:item.name, website:item.website,address:item.address,environment:item.environment,reservationOnly:true,admission:[] };
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
}

test("Arctic Forest Spa requires the actual priced single participant option and availability",()=>{
  assert.equal(verifyArcticForestQuote(quote(),at),true);
  for(const edit of [
    p=>{p.operator="changed";},p=>{p.booking="changed";},p=>{p.activity.id++;},p=>{p.activity.vendor.id++;},p=>{p.activity.minAge=15;},
    p=>{p.activity.duration=3;},p=>{p.activity.privateActivity=true;},p=>{p.activity.nextDefaultPriceMoney.currency="USD";},
    p=>{p.activity.pricingCategories.push(p.activity.pricingCategories[0]);},p=>{p.calendar.rateInfos[0].available=false;},
    p=>{p.calendar.weeks[0].days[0].totalPriceByRate[0].priceDetails.amount=130;},p=>{p.calendar.weeks[0].days[0].totalPriceByRate[0].additionalItemsPriceDetails.amount=5;},
    p=>{p.calendar.weeks[0].days[0].availabilities[0].closed=true;},p=>{p.calendar.weeks[0].days[0].availabilities[0].availabilityCount=0;},
    p=>{p.calendar.weeks[0].days[0].availabilities[0].activityAvailability.ratesAvailable=[];},p=>{p.calendar.weeks[0].days.push(p.calendar.weeks[0].days[0]);},
  ]) {const p=quote();edit(p);assert.equal(verifyArcticForestQuote(p,at),false);}
  for(const date of ["2026-12-31","2027-01-01","2027-01-15"])assert.equal(verifyArcticForestQuote(quote(at,date),at),false);
  assert.equal(verifyArcticForestQuote(quote(at,"2027-01-14"),at),true);
  assert.equal(verifyArcticForestQuote(quote("2027-03-14T20:00:00Z","2027-03-16"),"2027-03-14T20:00:00Z"),false);
});

test("Arctic Forest Spa publishes only live proofs for the exact, empty or owned admission",()=>{
  const f=venue(), s=f.sections[0], [page]=finnishTicketPages("fi",f,at,true);
  assert.equal(page.item,item);assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);assert.deepEqual(s.admission,[]);
  assert.throws(()=>applyFinnishTicketPage(page,s,quote("2026-12-31T15:14:00Z"),at));assert.deepEqual(s.admission,[]);
  assert.equal(applyFinnishTicketPage(page,s,quote(),at),true);assert.deepEqual(s.admission[0].prices,["1 henkilö (14 vuotta täyttänyt) 125 €"]);
  assert.equal(applyFinnishTicketPage(page,s,quote(),at),false);
  s.admission[0].prices=["Independent edit"];
  const later="2026-12-31T16:00:00Z";assert.equal(applyFinnishTicketPage(page,s,quote(later),later),false);assert.deepEqual(s.admission[0].prices,["Independent edit"]);
  assert.equal(finnishTicketPages("fi",f,"2027-03-15T12:00:00Z",true).length,0);
  f.sections[0].reservationOnly=false;assert.equal(finnishTicketPages("fi",f,at,true).length,0);
});

test("Arctic Forest Spa exact current official booking quotation",{skip:process.env.VOLTURA_LIVE_FI_FOREST_PRICE!=="1"},async()=>{
  const now=new Date().toISOString(), f=venue(), [page]=finnishTicketPages("fi",f,now,true);
  const proof=await item.read({url:item.url,html:await fetchNordicSource(item.url,{retries:0}),checkedAt:now,
    ordinaryDownload:true,canStartSource:()=>true,readPage:u=>fetchNordicSource(u,{retries:0}),fetchImpl:fetch});
  assert.equal(verifyArcticForestQuote(proof,now),true);assert.equal(applyFinnishTicketPage(page,f.sections[0],proof,now),true);
});

test("Arctic Forest dated facility offers bind independent product starts and do not widen the generic opening window",async()=>{
  const {parseArcticForestSlots,arcticForestBookablePool}=await import("../scripts/fi-arctic-forest-spa-bookable-hours.mjs");
  const {saunaHours,saunaDocument}=await import("../scripts/fi-sauna-hours.mjs"),{saunaReviews}=await import("../scripts/fi-reviewed-sauna-hours.mjs");
  const source={url:item.url,checkedAt:at},p=quote(at,"2027-01-03");
  Object.assign(p.activity,{timeZone:"Europe/Helsinki",durationHours:2,durationMinutes:0,meetingType:"MEET_ON_LOCATION_OR_PICK_UP",
    startTimes:[{id:1,hour:11,minute:0,durationType:"H",duration:2,durationHours:2,durationMinutes:0,durationDays:0,durationWeeks:0},
      {id:2,hour:19,minute:0,durationType:"H",duration:2,durationHours:2,durationMinutes:0,durationDays:0,durationWeeks:0}]});
  Object.assign(p.calendar,{allowPast:false,isFlexible:false,cutoffMinutes:60});
  Object.assign(p.calendar.rateInfos[0],{minParticipants:1,errors:[]});
  const day=p.calendar.weeks[0].days[0],first=day.availabilities[0];
  Object.assign(first.activityAvailability,{startTime:"11:00",startTimeId:1,flexible:false,comboActivity:false,dayOptions:[],comboStartTimes:[]});
  const second=structuredClone(first);Object.assign(second.activityAvailability,{startTime:"19:00",startTimeId:2});day.availabilities.push(second);
  const a=structuredClone(day);a.dateObj=Date.parse("2027-01-01");a.availabilities[1].closed=true;
  const b={dateObj:Date.parse("2027-01-02"),activityAvailabilityStatus:"SOLD_OUT",availabilities:[]};
  p.calendar.weeks[0].days.push(a,b);
  const groups=parseArcticForestSlots(p,source);
  assert.deepEqual(groups.map(g=>[g.validFrom,g.bookingSlots]),[["2027-01-01",true],["2027-01-02",undefined],["2027-01-03",true]]);
  assert.ok(groups.every(g=>g.facilityOnly));
  assert.deepEqual(groups[2].week[6].map(v=>[v.start,v.end]),[[660,780],[1140,1260]]);
  assert.ok(groups[1].week.every(v=>v===null));
  for(const edit of [q=>q.activity.startTimes[0].duration=3,q=>q.activity.timeZone="UTC",q=>q.calendar.weeks[0].days[0].availabilities[0].activityAvailability.startTime="10:00",q=>q.calendar.weeks[0].days[0].availabilities[0].activityAvailability.comboActivity=true]){
    const bad=structuredClone(p);edit(bad);assert.throws(()=>parseArcticForestSlots(bad,source));}
  const html='<title>Arctic Forest Spa</title><body>Official public booking programme</body>',review=saunaReviews.find(r=>r.id===item.section);
  const legacy=saunaHours({...review,proof:saunaDocument(html).digest}),route=arcticForestBookablePool(legacy);
  const base=legacy.parse(html,source,item.section),result=route.parse(html,source,item.section,p);
  assert.deepEqual(result.hours[0],base.hours[0]); // regular 12–20 programme preserved
  assert.ok(result.exceptions.some(x=>x.from==="2027-01-01"&&x.kind==="entry"&&x.unconfirmed));
  assert.ok(result.exceptions.some(x=>x.from==="2027-01-03"&&x.label==="Arctic Spa 2 h (varaus)"&&x.unconfirmed));
  const owned={hours:base.hours,exceptions:base.exceptions,holidays:[],sources:{hours:source}};
  assert.ok(route.ownsPrevious(owned,result,at));
  const updated={hours:result.hours,exceptions:result.exceptions,holidays:[],sources:{hours:source,hoursSupplement:result.hoursSupplement}};
  assert.ok(route.ownsPrevious(updated,result,at));
  updated.hours[0].notes.push("Independent changed programme");assert.equal(route.ownsPrevious(updated,result,at),false);
});
