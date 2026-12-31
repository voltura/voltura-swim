import test from "node:test";
import assert from "node:assert/strict";
import { parseSection } from "../scripts/stockholm.mjs";
import { hoursFor } from "../src/availability.ts";
const stamp = "2026-12-31T11:36:35Z";
const dayNames = ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const list = (title, body) => `<button class="accordion-item__header"><span class="accordion-item__title">${title}</span></button><div class="accordion-item__body">${body}</div>`;
const rows = (regular, saturday, sunday) => "<ul>"+dayNames.map((day,i)=>`<li>${day} ${i===5?saturday:i===6?sunday:regular}</li>`).join("")+"</ul>";
const page = (id,name,body,more="") => {
  const url=`https://motionera.stockholm/trana-gymma-simma/${id}/`;
  return {item:{id,name,url,environment:"indoor"},html:`<link rel="canonical" href="${url}"><main><h1>${name}</h1><div><h2>Öppettider</h2>${body}</div>${more}</main>`};
};
const holiday = `<h2>Ändringar för stora bassängen på jullovet</h2><p>Tisdagen 5 januari kl. 13-15 och onsdagen 6 januari 12-15 är det bara lek i stora bassängen för jullovslediga barn och ungdomar.</p><div class="last-updated"><time datetime="2026-12-22"></time></div><h2>Bassängerna stängda 11–31 januari</h2><p>Den 11–31 januari 2027 håller vi alla bassänger stängda för underhåll.</p>`;
const play = s=>s.hours.find(x=>x.label==="Lek i stora bassängen");
const lap = s=>s.hours.find(x=>x.poolKind==="lap");

test("Farsta ordinary Sunday and dated January play restrictions remove lap availability only in the proved window",()=>{
  const {item,html}=page("farsta-simhall","Farsta simhall",list("Simhall (ordinarie tider)","<h3>Stora bassängen</h3>"+rows("06.30–20.00","08.30–15.00","09.30–15.00 (lektid 12.00–15.00, inget motionssim då)")+"<h3>Undervisningsbassängen</h3>"+rows("06.30–20.00","11.35–15.00","09.30–15.00")),holiday);
  const s=parseSection(html,item,stamp);
  assert.deepEqual(lap(s).week[6],[{start:570,end:720}]);
  assert.deepEqual(play(s).week[6],[{start:720,end:900}]);
  assert.deepEqual(hoursFor(s,lap(s),"2027-01-05"),[{start:390,end:780},{start:900,end:1200}]);
  assert(hoursFor(s,play(s),"2027-01-05")[0].restricted);
  assert.deepEqual(hoursFor(s,play(s),"2027-01-17"),[]);
  const stale=parseSection(html.replace("2026-12-22","2025-12-22"),item,stamp);
  assert(!stale.exceptions.some(x=>x.from==="2027-01-05"));
});

test("Västertorps and Sandsborgs split proved whole-pool play without altering gym hours",()=>{
  let input=page("vastertorps-simhall","Västertorps simhall",list("Simhall (ordinarie tider)","<h3>Stora bassängen</h3>"+rows("06.30–20.00","10.00–16.30","10.00–15.30")+"<p>Lördagar 12.30–15.00 är hela stora bassängen reserverad för hopp och lek och inga simbanor är tillgängliga då.</p>"));
  let s=parseSection(input.html,input.item,stamp);
  assert.deepEqual(lap(s).week[5],[{start:600,end:750},{start:900,end:990}]);
  assert.deepEqual(play(s).week[5],[{start:750,end:900}]);
  input=page("sandsborgsbadet","Sandsborgsbadet",list("Simhall och gym (ordinarie tider)",rows("06.30–20.00","08.00–15.00 (lek i hela bassängen och inget motionssim 10.00–13.00)","Stängt")),"<h2>Fakta om anläggningen</h2><ul><li>25-metersbassäng. Djup 0,7–1,4 meter, temperatur cirka 30 grader.</li></ul>");
  s=parseSection(input.html,input.item,stamp);
  assert.deepEqual(lap(s).week[5],[{start:480,end:600},{start:780,end:900}]);
  assert.deepEqual(play(s).week[5],[{start:600,end:780}]);
  assert.deepEqual(s.hours.find(x=>x.kind==="gym").week[5].map(x=>[x.start,x.end]),[[480,900]]);
  const wrong=parseSection(input.html.replace("25-metersbassäng.","Lekbassäng."),input.item,stamp);
  assert.equal(play(wrong),undefined);
});

test("Högdalen published teaching-pool holiday hours follow capped main pool, uncertain lessons stay separate",()=>{
 const ordinary=list("Simhall (ordinarie tider)","<h3>Stora bassängen</h3>"+rows("06.30–20.30","09.00–17.30 (lek och hopptorn, endast två motionsbanor, 12.00–15.00)","10.00–17.30")+
 "<h3>Undervisningsbassängen</h3>"+rows("06.30–08.30","09.45–17.30","10.00–15.15"));
 const caps=list("Så här har vi öppet vid helgdagar","<p>Nyårsafton: öppet till 16.00 (som senast)</p><p>Nyårsdagen: stängt</p>");
 const alert="<h2>Jullovstider i undervisningsbassängen</h2><p>Fram till och med 10 januari gäller samma öppettider i undervisningsbassängen som i stora bassängen. Den 28–30 december och 4–6 januari klockan 17.10–18.50 kan simskola dock komma att använda undervisningsbassängen.</p><div class='last-updated'><time datetime='2026-12-21'></time></div>";
 const {item,html}=page("hogdalens-simhall","Högdalens simhall",ordinary+caps,alert);
 const s=parseSection(html,item,stamp),teach=s.hours.find(g=>g.poolKind==="teaching");
 assert.deepEqual(hoursFor(s,teach,"2026-12-31"),[{start:390,end:960}]);
 assert.deepEqual(hoursFor(s,teach,"2027-01-01"),[]);
 assert.deepEqual(hoursFor(s,teach,"2027-01-04"),[{start:390,end:1030},{start:1130,end:1230}]);
 assert.deepEqual(hoursFor(s,teach,"2027-01-02"),[{start:540,end:1050}]); // no lap pool play note
 assert.deepEqual(hoursFor(s,teach,"2027-01-11"),[{start:390,end:510}]);
 assert.equal(s.notices.filter(n=>n.text.includes("kan vara upptagen av simskola")).length,6);
 assert.equal(parseSection(html.replace("2026-12-21","2025-12-21"),item,stamp).exceptions.length,0);
 assert.equal(parseSection(html,item,"2027-01-11T12:00Z").exceptions.length,0);
});
