import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import {parseRegistered} from "../scripts/registered.mjs";
import {hoursFor, publicHoursFor} from "../src/availability.ts";
const v=venues.find(venue=>venue.id==="gusums-simhall");
const table = [
  ["Tisdag","15.30–19.00","Flickor/Mamma med barn bad"],
  ["Tisdag","19.00–20.30","Damer-simning"],
  ["Onsdag","09.00–12.00","Pensionärbad. Dam och Herr"],
  ["Torsdag","15.30–19.00","Pojkar/Pappor med barn bad"],
  ["Torsdag","19.00–20.30","Herrar -simning"],
  ["Fredag","16.00–19.00","Familjebad"],
  ["Fredag","19.00–20.30","Damer och Herrar -simning"],
  ["Lördag","10.00–14.30","Familjebad"],
].map(cells=>"<tr>"+cells.map(cell=>"<td>"+cell+"</td>").join("")+"</tr>").join("");
const opening="<main><h1>Simhall</h1><p>September: Tisdag–fredag. Oktober till april: Tisdag–lördag. Maj: Tisdag–fredag.</p><table>" +
  "<tr><th>Dag</th><th>Tid</th><th>Besöksgrupp</th></tr>"+table+"</table></main>";
const holiday='<link rel="canonical" href="'+v.exceptionsUrl+'"><main><h1>Jul- och nyårsöppettider i Gusums simhall</h1>'+
  '<time datetime="2026-12-16 13:34">16 december 2026</time>'+
  '<p>Under jul- och nyårshelgerna håller Gusums simhall stängt för allmänbad, stängt 24 december till och med den 7 januari. Men det finns möjlighet att boka hyrbad under mellandagarna.</p>'+
  '<p>Följande datum finns tillgängliga för bokning av hyrbad:</p><ul><li>Måndag 28 december</li><li>Tisdag 29 december</li><li>Onsdag 30 december</li><li>Måndag 4 januari</li></ul>'+
  '<p>Boka hyrbad genom att kontakta simhallens reception på telefon 0123-194 44</p>'+
  '<p>Från och med fredag den 8 januari gäller ordinarie öppettider igen.</p></main>';
const parse = (today, article=holiday, prior=undefined) => parseRegistered(v, opening, undefined, today, today+"T12:00:00Z",article,prior).sections[0];

test("Gusum's current holiday closure prevents walk-in swimming; private rental stays a notice",()=>{
  const pool=parse("2026-12-31"), swim=pool.hours[1];
  for (const date of ["2026-12-31","2027-01-01","2027-01-02","2027-01-04","2027-01-07"]) {
    assert.deepEqual(hoursFor(pool,swim,date),[],date);
    assert.deepEqual(publicHoursFor(pool,swim,date),[],date);
  }
  assert.equal(pool.statusRequired,true);
  assert.equal(pool.sources.status.url,v.exceptionsUrl);
  assert.match(pool.notices.find(n=>n.from==="2027-01-04").text,/Endast förbokade hyrbad/);
  assert(!pool.hours.some(h=>/hyrbad/i.test(h.label)));
  assert.equal(pool.hours[1].week[1][0].restricted,true);
  assert.equal(pool.hours[1].week[2][0].restricted,true);
  assert.equal(pool.hours[1].week[3][0].restricted,true);
  assert.equal(pool.hours[1].week[4][1].restricted,undefined);
  assert.equal(parse("2027-01-08").statusRequired,false);
  assert.deepEqual(hoursFor(pool,swim,"2027-01-08"),[{start:960,end:1140,note:"Familjebad"},{start:1140,end:1230,note:"Damer och Herrar -simning"}]);
  assert.throws(()=>parse("2026-12-31",holiday.replace("den 7 januari","den 6 januari")),/Unrecognized Gusum/);
  const old=parse("2026-12-31",holiday);
  const failed=parseRegistered(v,opening,undefined,"2027-01-02","2027-01-02T12:00:00Z",undefined,old).sections[0];
  assert.deepEqual(hoursFor(failed,failed.hours[1],"2027-01-04"),[]);
});
