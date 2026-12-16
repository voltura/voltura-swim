import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const rule = "<p>Under dessa tider är kassan öppen. Efter att kassan har stängt får du vara kvar i bassängen i 30 minuter.</p>";
const row = (a,b) => "<tr><td>"+a+"</td><td>"+b+"</td></tr>";
const day = a=>row("<p><strong>"+a+"</strong></p>","<br>");
const sample=(id,rows)=>{
  const venue=venues.find(x=>x.id===id);
  const title=id==="vaggeryds-simhall"?"Vaggeryds":"Skillingaryds";
  return '<link rel="canonical" href="'+new URL(venue.url).pathname+'"><main><h1>Välkommen till '+title+' simhall</h1>'+
    '<table><caption>Ordinarie öppettider</caption>'+row("Dag","Tid")+days.map(d=>row(d,"10.00-11.00")).join("")+"</table>"+rule+
    '<h2 id="h-Oppettiderunderjulochnyar">Öppettider under jul och nyår</h2><table>'+row("Dag","Tid")+rows+"</table>"+rule+"</main>";
};
const episode="2026-12-16", stamp=episode+"T13:03:00Z";
const parse=(id,html,today=episode)=>parseRegistered(venues.find(v=>v.id===id),html,html,today,stamp).sections[0];
const on=(section,date,kind)=>section.exceptions.find(e=>e.from===date&&e.kind===kind);
const interval=(start,end)=>({start,end});
const vId="vaggeryds-simhall", sId="skillingaryds-simhall";
const vHtml=sample(vId,day("Söndag 20/12")+row("-Motionssim","13.00-18.00")+
  day("Tisdag 29/12")+row("-Allmänhetens bad (ingen lina)","10.00-12.00")+
  day("Fredag 8/1-2027")+row("-Motionssim<br>-Allmänhetens bad (ingen lina)<br>-Allmänhetens bad (motionssim 2 banor)",
    "<p>06.30-09.00</p><p>09.00-12.00<br>13.30-19.00</p>")+
  day("Söndag 10/1-2027")+row("-Allmänhetens bad","13.00-18.00"));
const sHtml=sample(sId,day("Tisdag 22/12")+row("-Allmänhetens bad","14.00-18.00")+
  day("Tisdag 29/12")+row("<p>-Allmänhetens bad</p><p>-Motionssim</p>","<p>14.00-18.00</p><p>18.00-19.00</p>")+
  day("Onsdag 30/12")+row("-Motionssim","06.00-08.30")+row("-Allmänhetens bad","09.00-12.00")+
  day("Onsdag 6/1-2027 STÄNGT")+day("Fredag 8/1-2027")+
  row("<p>-Familjebad</p><p><em>(barn under 18 år måste ha vuxet sällskap)</em></p>","15.00-19.00"));
test("Vaggeryd uses the dated desk windows and preserves separately scoped water, gaps and unknown days",()=>{
  const section=parse(vId,vHtml);
  assert.deepEqual(on(section,"2026-12-29","entry").intervals,[interval(600,720)]);
  assert.deepEqual(on(section,"2026-12-29","swim").intervals,[interval(600,750)]);
  assert.deepEqual(on(section,"2027-01-08","entry").intervals,[interval(390,720),interval(810,1140)]);
  assert.deepEqual(on(section,"2027-01-08","swim").intervals,[interval(390,750),interval(810,1170)]);
  assert.equal(on(section,"2026-12-24","swim").unconfirmed,true);
  assert.ok(section.notices.some(n=>n.from==="2026-12-29"&&n.text.includes("utan banlinor")));
  assert.equal(on(section,"2027-01-11","swim"),undefined);
});
test("Skillingaryd keeps an explicit closure, a short no-entry gap and the age rule on the exact family session",()=>{
  const section=parse(sId,sHtml);
  assert.deepEqual(on(section,"2026-12-29","entry").intervals,[interval(840,1140)]);
  assert.deepEqual(on(section,"2026-12-29","swim").intervals,[interval(840,1170)]);
  assert.deepEqual(on(section,"2026-12-30","entry").intervals,[interval(360,510),interval(540,720)]);
  assert.deepEqual(on(section,"2026-12-30","swim").intervals,[interval(360,540),interval(540,750)]);
  assert.deepEqual(on(section,"2027-01-06","swim").intervals,[]);
  assert.equal(on(section,"2027-01-09","swim"),undefined);
  assert.ok(section.notices.some(n=>n.from==="2027-01-08"&&n.text.includes("Barn under 18")));
});
test("A stale edition adds no dates, and wrong venue or malformed rows cannot advance proof",()=>{
  assert.equal(on(parse(vId,vHtml,"2027-12-16"),"2027-12-29","swim"),undefined);
  assert.throws(()=>parse(sId,sHtml.replace("Välkommen till Skillingaryds simhall","En annan simhall")),/Unrecognized Vaggeryd/u);
  assert.throws(()=>parse(vId,vHtml.replace("Tisdag 29/12","Onsdag 29/12")),/Invalid Vaggeryd winter date/u);
  assert.throws(()=>parse(sId,sHtml.replace("15.00-19.00","tider ännu inte publicerade")),/Unverified Vaggeryd winter session/u);
});
