import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {applyKrokomEveningHoliday,parseKrokomEveningHoliday,krokomEveningHolidayUrl} from "../scripts/krokom-evening-holiday-closure.mjs";
const page='<head><link rel="canonical" href="'+krokomEveningHolidayUrl+'"></head><main><span class="lp-pubdate">Publicerad 8 december 2026</span>'+
 '<div class="sv-text-portlet"><div class="sv-text-portlet-content"><h1 id="h-Kvallsbadetstangtunderjullovet">Kvällsbadet stängt under jullovet</h1></div></div>'+
 '<div class="sv-text-portlet"><div class="sv-text-portlet-content"><p>Kvällsbaden i Krokom och Änge håller stängt under jullovet. Sista öppetdag inför storhelgerna är onsdagen 16 december.</p></div></div>'+
 '<div class="sv-text-portlet"><div class="sv-text-portlet-content"><p>Kvällsbadet öppnar igen måndag 11 januari.</p><h2 id="h-Dettagallerforbokning">Detta gäller för bokning</h2><p>När det gäller bokning av badhusen gäller: Badhusen är stängda för bokning från 21 december och öppnar igen för bokningar 4: e januari.</p></div></div></main>';
const stamp="2027-01-01T10:00:00Z";
const make=id=>({id,hours:["Allmänbad","Motionssim"].map(label=>({label,kind:"swim",week:Array(7).fill(null),source:{url:"https://krokom.se/",checkedAt:stamp},notes:[]})),exceptions:[],holidays:[],notices:[],sources:{hours:{url:"https://krokom.se/",checkedAt:stamp}}});
test("official Krokom/Änge holiday evening closure is exact with private hire separate",()=>{
 const n=parseKrokomEveningHoliday(page);assert.equal(n.from,"2026-12-17");assert.equal(n.to,"2027-01-10");assert.match(n.text,/11 januari 2027.*Privat bokning öppnar igen 4 januari/);
 for(const id of ["krokoms-badhus","ange-badhus"]){const s=make(id);applyKrokomEveningHoliday({id},s,n,"2027-01-01",stamp);
   assert.equal(s.exceptions.length,2);assert.equal(s.closure,undefined);
   for(const g of s.hours){assert.deepEqual(hoursFor(s,g,"2027-01-01","se"),[]);assert.deepEqual(hoursFor(s,g,"2027-01-10","se"),[]);assert.equal(hoursFor(s,g,"2027-01-11","se"),null);}
   assert.equal(s.sources.hours.url,"https://krokom.se/");assert.equal(s.sources.status.url,krokomEveningHolidayUrl);
   applyKrokomEveningHoliday({id},s,undefined,"2027-01-02","2027-01-02T10:00:00Z");assert.equal(s.sources.status.checkedAt,stamp);
   applyKrokomEveningHoliday({id},s,null,"2027-01-03",stamp);assert.equal(s.exceptions.length,0);assert.equal(s.notices.length,0);
 }
 for(const id of ["alsens-badhus","follinge-badhus"]){const s=make(id);applyKrokomEveningHoliday({id},s,n,"2027-01-01",stamp);assert.equal(s.exceptions.length,0);}
});
test("wrong official date, hidden opening or conflicting active public slot does not imply closure",()=>{
 for(const bad of [page.replace("8 december 2026","8 december 2025"),page.replace("måndag 11 januari","tisdag 12 januari"),
 page.replace("Krokom och Änge","Krokom och Föllinge"),page.replace("4: e januari","8 januari"),
 page.replace("<p>Kvällsbadet öppnar","<p hidden>Kvällsbadet öppnar")])assert.equal(parseKrokomEveningHoliday(bad),undefined);
 const s=make("krokoms-badhus");s.exceptions.push({from:"2027-01-06",to:"2027-01-06",label:"Allmänbad",kind:"swim",intervals:[{start:1050,end:1170}]});
 applyKrokomEveningHoliday({id:s.id},s,parseKrokomEveningHoliday(page),"2027-01-01",stamp);
 assert.equal(s.exceptions.length,1);assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-06","se"),[{start:1050,end:1170}]);
});
