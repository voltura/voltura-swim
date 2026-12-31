import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const get=id=>venues.find(v=>v.id===id);
const html='<meta name="rek:moddate" content="2026-12-11T15:08:07.000Z"><main><div class="sv-layout"><h2>Öppettider i simhallarna</h2>'+
 "<table><tr><th>Myrvikens simhall</th><th>Svenstaviks simhall</th></tr><tr><td>"+
 "<p>Fredag 11/12 kl. 15-20</p><p>Tisdagar: kl. 16-20</p><p>(kl. 18-20 endast motionssim för vuxna)</p></td>"+
 "<td><p>Måndagar: kl. 17-20</p><p>(kl. 19-20 endast motionssim för vuxna)</p></td></tr></table></div>"+
 "<table><tr><th><p>Avvikande öppettider</p></th></tr><tr><td><p>Jullovet<br>Svenstaviks simhall: Stängt 21/12 - 10/1</p>"+
 "<p>Myrvikens simhall:</p><p>28/12: kl. 11-13 bad för alla<br>kl. 13-15 motionssim för vuxna</p>"+
 "<p>4/1: kl. 11-13 bad för alla<br>kl. 13-15 motionssim för vuxna</p></td></tr></table></main>";
const parse=(id,body=html)=>parseRegistered(get(id),body,body,"2026-12-13","2026-12-13T09:00:00Z").sections[0];
const windows=(s,date)=>hoursFor(s,s.hours[0],date).map(({start,end})=>[start,end]);
test("Berg keeps dated Friday and Christmas exceptions within the exact venue and year",()=>{
 const m=parse("myrvikens-simhall"),s=parse("svenstaviks-simhall");
 assert.deepEqual(windows(m,"2026-12-11"),[[900,1200]]);
 assert.deepEqual(windows(m,"2026-12-18"),[]);
 assert.deepEqual(windows(m,"2026-12-28"),[[660,780],[780,900]]);
 assert.deepEqual(windows(m,"2027-01-04"),[[660,780],[780,900]]);
 assert.deepEqual(windows(m,"2026-12-15"),[[960,1080],[1080,1200]]);
 assert.deepEqual(windows(s,"2026-12-21"),[]);
 assert.deepEqual(windows(s,"2027-01-11"),[[1020,1140],[1140,1200]]);
 for (const [section,date] of [[m,"2026-12-28"],[m,"2027-01-04"],[m,"2026-12-15"],[s,"2027-01-11"]]) {
  const [ordinary,adult]=hoursFor(section,section.hours[0],date);
  assert.notEqual(ordinary.restricted,true);
  assert.equal(adult.restricted,true);
  assert.equal(adult.note,"Motionssim för vuxna");
 }
 assert(!m.exceptions.some(r=>r.from==="2027-12-28"));
 assert.throws(()=>parse("svenstaviks-simhall",html.replace("21/12 - 10/1","21/12 - 20/1x")),/Unclear Svenstavik/);
});

test("Berg publishes water time, not evening changing-room closing time",()=>{
 const guidance="<p><strong>Information gällande hålltider för kvällsbadet i simhallarna</strong><br>15 minuter innan stängning kliver man upp ur vattnet. Omklädningsrummen lämnas senast stängning.</p>";
 const body=html.replace("</main>",guidance+"</main>");
 const m=parse("myrvikens-simhall",body),s=parse("svenstaviks-simhall",body);
 assert.deepEqual(windows(m,"2026-12-11"),[[900,1185]]);
 assert.deepEqual(windows(m,"2026-12-15"),[[960,1080],[1080,1185]]);
 assert.deepEqual(windows(s,"2027-01-11"),[[1020,1140],[1140,1185]]);
 assert.deepEqual(windows(m,"2026-12-28"),[[660,780],[780,900]]);
 assert.deepEqual(windows(m,"2027-01-04"),[[660,780],[780,900]]);
 assert.equal(hoursFor(m,m.hours[0],"2026-12-15")[1].restricted,true);
 assert.match(m.hours[0].notes.join(" "),/15 minuter/);
 assert.throws(()=>parse("svenstaviks-simhall",body.replace("15 minuter","en stund")),/Unclear Berg evening swimming cutoff/);
 assert.throws(()=>parseRegistered(get("svenstaviks-simhall"),html,html,"2026-12-13","2026-12-13T10:00:00Z",undefined,s),
  /Missing previously verified Berg evening swimming cutoff/);
});
