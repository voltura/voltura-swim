import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {hoursFor} from "../src/availability.ts";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
import {roiskeVisitorProgramme,applyRoiskeVisitorProgramme,roiskeTourismProductDocument,roiskeReviewedProofs} from "../scripts/fi-roiske-visitor-programme.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
const id="fi-roiske-arctic-sauna-retreat-rovaniemi",date="2027-01-01T10:00:00Z",url="https://roiskeelle.fi/pages/contact";
const product="https://www.visitrovaniemi.fi/activity-product/sauna-and-ice-swimming-comfort-level/";
const html=(title,url,body)=>`<html><head><title>${title}</title><link rel="canonical" href="${url}"></head><body><main>${body}</main></body></html>`;
const contact=html("Contact us | Roiske Rovaniemi – Roiske - Arctic Sauna Retreat / Summer Adventure Center",url,"<h1>Opening hours</h1><p>Open daily from 2:00 PM to 8:00 PM.</p>");
const offer=`<html><head><title>Sauna And Ice Swimming - Comfort Ticket - Visit Rovaniemi</title><link rel="canonical" href="${product}"></head>
<body class="single-activity-product postid-94431"><main id="content"><div class="product_card__wrapper"><div class="product_card__column -product-details">
<h1 class="product_card__header">Sauna and Ice Swimming – Comfort Ticket</h1><p>Provided by Roiske – Arctic Sauna Retreat Duration: 1 hour</p>
<h2>About</h2><h2>What's included</h2><p>Riverside saunas Ice swimming area</p><h2>Requirements</h2><h2>Meeting point</h2><h2>Availability</h2><h2>Attention</h2>
<p>Advance bookings are prioritized – walk-in guests are welcome, but entry is not guaranteed without a reservation.</p>
<div class="company_card__container"><h2>Provided by:</h2><p>Ounasjoen itäpuolentie 21, 96900 Rovaniemi</p></div></div></div>
<aside class="related-products">Unrelated suggestion</aside></main></body></html>`;
const docs=[Buffer.from("Synthetic week 53 calendar"),Buffer.from("Synthetic week 1 calendar")];
const proofs={contact:winterDocument(contact).digest,product:roiskeTourismProductDocument(offer).digest,weeks:docs.map(d=>createHash("sha256").update(d).digest("hex"))};
const fresh=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const wrap=f=>({market:"fi",facilities:[f]});
const route=(f,at=date)=>roiskeVisitorProgramme(f,new Date(at),proofs);
const source={url,checkedAt:date};
test("Roiske independent week calendars establish only facility hours with unknown last admission",()=>{
 const f=fresh(),s=f.sections[0],r=route(f);assert.ok(r.matches(f,s));
 const p=r.parse(contact,source,id,{offered:offer,documents:docs});
 assert.ok(r.ownsPrevious(s,p,new Date(date)));
 Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-01"),[{start:840,end:1200}]);
 assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-06"),[{start:840,end:1200}]);
 assert.equal(s.hours[0].facilityOnly,true);assert.equal(s.hours[1].facilityOnly,true);
 assert.equal(hoursFor(s,s.hours[2],"2027-01-01"),null);assert.equal(hoursFor(s,s.hours[2],"2027-01-06"),null);
 assert.ok(r.ownsPrevious(s,p,new Date(date)));
 assert.equal(roiskeVisitorProgramme(f,new Date("2027-01-11T08:00:00Z"),proofs),undefined);
 assert.ok(s.hours.every(h=>h.validTo<="2027-01-10"));
});
test("Roiske proof rejects changed public schedule, mixed activity and independent access information",()=>{
 const f=fresh(),s=f.sections[0],r=route(f),p=r.parse(contact,source,id,{offered:offer,documents:docs});
 assert.throws(()=>r.parse(contact.replace("2:00 PM","3:00 PM"),source,id,{offered:offer,documents:docs}));
 assert.throws(()=>r.parse(contact,source,id,{offered:offer.replace("walk-in guests are welcome","walk-in guests are prohibited"),documents:docs}));
 assert.doesNotThrow(()=>r.parse(contact,source,id,{offered:offer.replace("Unrelated suggestion","Different unrelated suggestion"),documents:docs}));
 assert.throws(()=>r.parse(contact,source,id,{offered:offer.replace("Unrelated suggestion","<p role='alert'>Sauna closed</p>"),documents:docs}));
 assert.throws(()=>r.parse(contact,source,id,{offered:offer,documents:[docs[1],docs[0]]}));
 s.hours[0].week[0][0].start=900;
 assert.equal(r.ownsPrevious(s,p,new Date(date)),false);
 assert.equal(applyRoiskeVisitorProgramme(wrap(f),date),false);
});
test("Roiske frozen source proof publishes the new facility programme once and keeps admission independent",()=>{
 const f=fresh(),s=f.sections[0],admission=structuredClone(s.admission),facts=structuredClone(s.sources.facts);
 assert.equal(applyRoiskeVisitorProgramme(wrap(f),date),true);
 assert.deepEqual(s.admission,admission);assert.deepEqual(s.sources.facts,facts);
 assert.equal(s.sources.hours.checkedAt,"2027-01-01T07:43:30.000Z");
 assert.equal(applyRoiskeVisitorProgramme(wrap(f),date),false);
 assert.equal(applyRoiskeVisitorProgramme(wrap(fresh()),"2027-01-02T10:00:00Z"),false);
 assert.equal(typeof nordicRoute("fi",f,new Date(date),false).finnish.readPages,"function");
});

test("Roiske January product edition changes only the reviewed product proof, not either dated calendar or contact",()=>{
 const before=roiskeReviewedProofs("2027-01-02T02:35:59Z"),after=roiskeReviewedProofs("2027-01-02T02:36:00Z");
 assert.deepEqual({...before,product:after.product},after);
 assert.notEqual(before.product,after.product);
 assert.equal(after.product,"56dc69c763d90ae47f6e4eeba7812697156f9e8980d5056b85e2f433d8db7c62");
 assert.equal(roiskeVisitorProgramme(fresh(),new Date("2027-01-11T00:00:00Z")),undefined);
});
