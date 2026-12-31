import assert from "node:assert/strict";
import test from "node:test";
import {kattegatSeasonProgramme,applyKattegatVerifiedPools,danishKattegatSeasonRoute} from "../scripts/danish-kattegat-season.mjs";
import {hoursFor} from "../src/availability.ts";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
const id="dk-kattegat-strand-camping-pool",url="https://kattegatstrandcamping.dk/om-campingpladsen/swimmingpool/",
 site="https://kattegatstrandcamping.dk/dagsbesoeg/",source={url,checkedAt:"2026-12-31T12:09:00Z"};
test("Kattegat 2027 dates are published only for verified summer weeks; no Easter or September guess",()=>{
 const p=kattegatSeasonProgramme(source),s={...p,holidays:[]},g=p.hours[0];
 assert.equal(p.closure.to,"2027-05-05");assert.equal(g.validFrom,"2027-06-28");assert.equal(g.validTo,"2027-08-29");
 assert.deepEqual(hoursFor(s,g,"2027-05-05","dk"),[]);
 assert.equal(hoursFor(s,g,"2027-05-06","dk"),null);
 assert.deepEqual(hoursFor(s,g,"2027-06-28","dk"),[{start:540,end:1260}]);
 assert.deepEqual(hoursFor(s,g,"2027-08-29","dk"),[{start:540,end:1260}]);
 assert.equal(hoursFor(s,g,"2027-08-30","dk"),null);
 assert.equal(danishKattegatSeasonRoute({id},new Date("2027-09-04T22:00:00Z")),undefined);
});
test("Kattegat pool-specific 2027 source corrects only exact earlier geometry and temperature",()=>{
 const oldSource={url:site,checkedAt:"2026-12-30T04:21:58.608Z"},s={id,sources:{poolMeasurements:oldSource},
   pools:[{name:"Udendørs swimmingpool",kind:"leisure",temperature:[26,26],temperatureSource:oldSource}]};
 const newer=structuredClone(s);newer.pools[0].temperature=[27,27];
 assert.equal(applyKattegatVerifiedPools(newer,source),false);
 assert.equal(applyKattegatVerifiedPools(s,source),true);assert.equal(s.pools.length,2);
 assert.equal(s.pools[0].depthMaximum,1.3);assert.deepEqual(s.pools[0].temperatureRangeApproximate,[26,28]);
 assert.equal(s.pools[0].temperature,undefined);assert.deepEqual(s.pools[1],{name:"Børnebassin",kind:"leisure"});
 assert.equal(applyKattegatVerifiedPools(s,{...source,checkedAt:"2026-12-31T12:10:00Z"}),true);
 const rule=nordicTicketReviews.get(id)[0];
 assert.equal(recordNordicTicket(s,rule,source,true),true);
 assert.match(s.admission[0].prices[0],/80 kr. pr. person/);assert.match(s.admission[0].terms[0],/Ingen livredder/);
});
test("Køge explicit 2026 ticket expires at local midnight; Videbæk price never reopens the facility",()=>{
 const r=nordicTicketReviews.get("dk-koege-svoemmeland")[0],s={id:r.sectionId};
 assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:source.checkedAt},true),true);
 assert.match(s.admission[0].prices[0],/81 kr/);
 assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:"2026-12-31T23:00:00Z"},true),false);
 const v=nordicTicketReviews.get("dk-kraftvaerket-videbaek-svoemmehal")[0],closure={from:"2026-12-31",to:"2027-01-29"};
 const c={id:v.sectionId,closure};assert.equal(recordNordicTicket(c,v,{url:v.url,checkedAt:source.checkedAt},true),true);
 assert.deepEqual(c.closure,closure);assert.match(c.admission[0].terms[0],/ikke en bekræftet genåbningsdato/);
});
