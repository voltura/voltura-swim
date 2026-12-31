import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {hoursFor} from "../src/availability.ts";
import {saunatPublicSpecs,saunatDates,parseSaunatPublicSlots,furuvikSpec,furuvikPublicPool,uunisaariSpec,uunisaariPublicPool} from "../scripts/fi-saunat-public-ticket-hours.mjs";
import {saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const stamp="2026-12-31T17:00:00.000Z";
const fmt=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
function feed(spec,source){
  return saunatDates(spec,source).map(date=>{const context_date=date.slice(8,10)+"."+date.slice(5,7)+"."+date.slice(0,4);
    const ticket_products=spec.products.map(p=>({id:p.id,place_id:spec.place,name:p.name,title:p.title,duration_hours:p.duration/60,is_available:"2026-01-01 08:00:00"}));
    const slots=date==="2027-01-02"?spec.products.flatMap((p,i)=>[{context_date,ticket_timeslot_id:100+i,place_id:spec.place,ticket_product_id:p.id,
      start_time:fmt(720+i*30),end_time:fmt(720+i*30+p.duration),type:"available",price_eur:Array.isArray(p.price)?p.price[0]:p.price,available:true},
    {context_date,ticket_timeslot_id:100+i,place_id:spec.place,ticket_product_id:p.id,start_time:fmt(900+i*30),end_time:fmt(900+i*30+p.duration),type:"available",price_eur:Array.isArray(p.price)?p.price[0]:p.price,available:false}]):[];
    return {date,data:{place_id:spec.place,date,available:slots.length>0,free_slots:slots.filter(s=>s.available).length,slots,ticket_products}};});
}
function base(spec){return {hours:[{kind:"swim",label:spec.baseLabel,week:Array.from({length:7},()=>[{start:720,end:1260}]),source:{url:spec.url,checkedAt:stamp}}],exceptions:[]};}
for(const spec of saunatPublicSpecs)test(spec.name+" positive dated adult ticket categories and booked visit duration stay distinct",()=>{
  const source={url:spec.url,checkedAt:stamp},rows=feed(spec,source),b=base(spec);
  const groups=parseSaunatPublicSlots(spec,rows,source,b),positive=groups.filter(g=>g.bookingSlots);
  assert.deepEqual(positive.map(g=>g.label),spec.products.map(p=>p.label));
  assert.ok(positive.every(g=>g.facilityOnly&&g.source.url===spec.booking&&g.validFrom==="2027-01-02"));
  assert.deepEqual(positive.map(g=>g.week[5].map(v=>v.end-v.start)),spec.products.map(p=>[p.duration]));
  assert.ok(groups.filter(g=>!g.bookingSlots).every(g=>g.week.every(v=>v===null)));
  assert.throws(()=>parseSaunatPublicSlots(spec,rows.slice(1),source,b));
  const privateOffer=structuredClone(rows);privateOffer[2].data.slots[0].ticket_product_id=999;
  assert.equal(parseSaunatPublicSlots(spec,privateOffer,source,b).filter(g=>g.bookingSlots).length,spec.products.length-1);
  const bad=structuredClone(rows);bad[2].data.slots[0].price_eur=0;
  assert.throws(()=>parseSaunatPublicSlots(spec,bad,source,b));
  const duplicate=structuredClone(rows);duplicate[2].data.slots.push(duplicate[2].data.slots[0]);assert.throws(()=>parseSaunatPublicSlots(spec,duplicate,source,b));
  const closed=structuredClone(b);closed.exceptions=[{from:"2027-01-02",to:"2027-01-02",kind:"swim",intervals:[]}];
  assert.throws(()=>parseSaunatPublicSlots(spec,rows,source,closed));
});
test("Furuvik current named public sauna products migrate only its exact outdated entry programme",()=>{
  const spec=furuvikSpec,source={url:spec.url,checkedAt:stamp},route=furuvikPublicPool(),batches=feed(spec,source);
  const proof={digest:spec.proof,place:spec.place,slug:spec.slug,name:spec.bookingName,address:spec.bookingAddress,capacity:spec.capacity};
  // Separate cold-water-only ticket is not a sauna booking; positive public
  // sauna categories remain independent, including the changing-time offer.
  batches[2].data.slots.push({context_date:"02.01.2027",ticket_timeslot_id:500,place_id:22,ticket_product_id:31,start_time:"09:00",end_time:"09:30",type:"available",price_eur:5,available:true});
  const result=route.parse("",source,spec.id,{proof,batches});
  assert.equal(result.hours.filter(g=>g.bookingSlots).length,4);
  assert.ok(result.hours.filter(g=>g.bookingSlots).every(g=>g.facilityOnly&&g.week[5].every(v=>v.note==="Varaus vaaditaan")));
  const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
  const f=seed.facilities.find(f=>f.id===spec.id),s=f.sections[0];
  assert.ok(route.matches(f,s));assert.ok(route.ownsPrevious(s,result,stamp));
  const updated={...s,hours:result.hours,exceptions:result.exceptions,sources:{...s.sources,hours:source,hoursSupplement:result.hoursSupplement}};
  assert.ok(route.ownsPrevious(updated,result,stamp));
  assert.equal(hoursFor(updated,updated.hours[0],"2027-01-02","fi"),null);
  assert.equal(hoursFor(updated,updated.hours[0],"2027-01-07","fi")[0].start,540);
  route.applyDetails(f,updated);
  assert.equal(updated.booking[0].url,spec.booking);
  const independent=structuredClone(updated);independent.hours[0].notes.push("Changed source");
  assert.equal(route.ownsPrevious(independent,result,stamp),false);
  assert.throws(()=>route.parse("",source,spec.id,{proof:{...proof,place:99},batches}));
});

test("Uunisaari named public facility times retain uncertain reservation and other ticket types",()=>{
 const spec=uunisaariSpec,source={url:spec.url,checkedAt:stamp};
 const main='<title>Uunisaari</title><article><a href="'+spec.booking+'">Varaa yleinen vuoro</a></article>';
 const route=uunisaariPublicPool({main:saunaDocument(main).digest,booking:spec.proof});
 const proof={digest:spec.proof,place:spec.place,slug:spec.slug,name:spec.bookingName,address:spec.bookingAddress,capacity:spec.capacity};
 const batches=feed(spec,source);
 batches[2].data.slots.forEach(slot=>slot.price_eur=23);
 batches[0].data.slots.push({context_date:"31.12.2026",ticket_timeslot_id:500,place_id:143,ticket_product_id:155,start_time:"15:00",end_time:"17:00",type:"available",price_eur:18,available:false});
 const result=route.parse(main,source,spec.id,{proof,batches});
 assert.deepEqual(result.hours[0].week.slice(0,3),[null,null,[{start:900,end:1260}]]);
 assert.ok(result.hours[1].week.every(d=>d===null));
 const positive=result.hours.find(g=>g.label===spec.products[0].label);
 assert.equal(positive.bookingSlots,undefined);
 assert.ok(positive.facilityOnly);
 assert.deepEqual(positive.week[5],[{start:720,end:840,restricted:true,note:"Vahvistettu vapaa julkinen lippu; tarkista varauspalvelu"}]);
 assert.match(positive.notes[0],/1 h 45 minuutin/);
 const zero=result.hours.find(g=>g.validFrom==="2027-01-01");
 assert.ok(zero.week.every(d=>d===null));
 const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
 const f=seed.facilities.find(f=>f.id===spec.id),s=f.sections[0];
 assert.ok(route.matches(f,s));assert.ok(route.ownsPrevious(s,result,stamp));
 const updated={...s,hours:result.hours,exceptions:result.exceptions,sources:{...s.sources,hours:source,hoursSupplement:result.hoursSupplement}};
 assert.equal(updated.reservationOnly,undefined);
 assert.ok(isCatalogue({version:1,directories:[],generatedAt:stamp,facilities:[{...f,sections:[updated]}]}));
 assert.ok(route.ownsPrevious(updated,result,stamp));
 assert.equal(hoursFor(updated,updated.hours[0],"2027-01-02","fi"),null);
 assert.deepEqual(hoursFor(updated,updated.hours[0],"2027-01-07","fi"),[{start:900,end:1260}]);
 assert.throws(()=>route.parse(main,source,spec.id,{proof:{...proof,place:99},batches}));
 assert.throws(()=>route.parse("<title>Other</title>",source,spec.id,{proof,batches}));
 const independent=structuredClone(updated);independent.hours[0].week[0]=[{start:900,end:1260}];
 assert.equal(route.ownsPrevious(independent,result,stamp),false);
 const note=structuredClone(updated);note.hours.find(h=>h.label===spec.products[0].label).notes.push("Independent notice");
 assert.equal(route.ownsPrevious(note,result,stamp),false);
});
