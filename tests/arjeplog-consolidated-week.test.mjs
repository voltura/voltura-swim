import test from "node:test";
import assert from "node:assert/strict";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { arjeplogContactUrl } from "../scripts/arjeplog-swim-editions.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };

const venue = venues.find(v=>v.id==="arjeplogs-simhall");
const date="2026-12-20", before=date+"T11:00:00Z", after=date+"T13:00:00Z";
const accordion = (id,title,body) => '<section class="accordion-item"><button id="'+id+'" aria-controls="'+id+'-panel">'+title+
  '</button><div class="accordion-item__hidden" id="'+id+'-panel" aria-labelledby="'+id+'" role="region" aria-hidden="true">'+
  '<div class="accordion-item__content">'+body+'</div></div></section>';
const paragraphs = (...rows) => rows.map(row=>"<p>"+[].concat(row).join("<br>")+"</p>").join("");
const holiday = paragraphs("Över jul och nyår",
  ["23 december","28–30 december","4–5 januari","7–9 januari","11–12 januari"],
  ["Motionssim: 09.00–11.00","Barnbad (över 10 år): 11.00–12.00","Allmänt bad: 12.00–14.00"],
  "Sporthallen är öppen 09.00–15.00.","Gymmet är öppet 06.00–21.00 under jullovet.");
const ordinary = paragraphs(
  ["Ordinarie öppettider","Måndag–fredag: 06.00–21.00","Lördag: 09.00–14.00"],
  ["Kassans öppettider:","Måndag–fredag: 15.45–20.00","Lördag: 09.00–15.00"],
  ["Motionssim","Måndag: 06.30–08.10 och 16.30–18.30","Tisdag: 18.30–19.30",
    "Onsdag: 06.30–08.10 och 16.30–19.30","Torsdag: 18.30–19.30",
    "Fredag: 06.30–08.10 och 18.30–19.30","Lördag: 09.30–11.00"],
  "Kommunanställda har en särskild tid på torsdagar: 15.30–16.30.",
  ["Barnbad","Tisdag, torsdag och fredag: 16.30–18.30","Lördag: 12.00–14.00"],
  ["Barn under 10 år, tillsammans med vårdnadshavare:","Lördag: 11.00–12.00"]);
const document = (url,title,body) => '<link rel="canonical" href="'+url+'"><main><h1>'+title+'</h1>'+body+'</main>';
const main = (body=holiday+ordinary) => document(venue.url,"Sim- och sporthall",accordion("swim","Sport- och simhall",body));
const library = paragraphs(["Över jul och nyår","Vecka 52, 21–25 december","Vecka 53, 28 december–1 januari","Vecka 1, 4–8 januari"]);
const contact = (body=holiday, weeks=library) => document(arjeplogContactUrl,"Kontakta och påverka",
  accordion("library","Biblioteket",weeks)+accordion("contact-swim","Sport- och simhall",body));
const news = '<a class="post-item" href="/nyheter/kultur/"><span class="post-item__item-title">Kultur</span></a>';
const read = (opening, calendar, today=date, prior) =>
  parseRegistered(venue,opening,opening,today,before,news,prior,calendar).sections[0];
const on = (section, d, label) => section.exceptions.find(row=>row.from===d&&row.label===label);

test("Arjeplog’s new accordion proves the Christmas edition without using gym, library or desk hours for public swim", () => {
  const section=read(main(),contact());
  assert.equal(section.sources.hours.checkedAt,before);
  assert.equal(section.sources.status.checkedAt,before);
  assert.equal(section.hours.length,2);
  assert.deepEqual(section.hours[0].week[0],[{start:390,end:490},{start:990,end:1110}]);
  assert.deepEqual(section.hours[0].week[3],[{start:1110,end:1170}]);
  assert.deepEqual(section.hours[1].week[5],[{start:660,end:720,restricted:true,note:"Barn under 10 år med målsman"},{start:720,end:840}]);
  assert.equal(section.exceptions.filter(row=>row.label==="Motionssim"&&row.intervals?.length).length,11);
  for (const day of ["2026-12-23","2026-12-30","2027-01-08","2027-01-12"]) {
    assert.deepEqual(on(section,day,"Motionssim").intervals,[{start:540,end:660}]);
    assert.deepEqual(on(section,day,"Barnbad").intervals,[{start:660,end:720,restricted:true,note:"Barnbad (över 10 år)"},{start:720,end:840}]);
  }
  for (const day of ["2026-12-24","2026-12-31","2027-01-06","2027-01-10"]) {
    assert.equal(on(section,day,"Motionssim").unconfirmed,true);
    assert.ok(!("intervals" in on(section,day,"Motionssim")));
  }
  assert.equal(read(main(ordinary),undefined,"2027-01-13").exceptions.length,0);
});

test("Arjeplog rejects detached accordions, missing weekly rows, malformed editions and conflicting pool clocks", () => {
  const section = read(main(),contact());
  assert.throws(()=>read(main().replace("swim-panel","unrelated-pane"),contact()),/Missing unique Arjeplog swim paragraph/u);
  assert.throws(()=>read(main(holiday+ordinary.replace("Fredag: 06.30–08.10 och 18.30–19.30<br>","")),contact()),/Incomplete Arjeplog ordinary swim week/u);
  assert.throws(()=>read(main(ordinary),contact()),/Unverified Arjeplog Christmas date edition/u);
  assert.throws(()=>read(main(),contact(holiday,library.replace("Vecka 53","Vecka 1"))),/Unconfirmed Arjeplog Christmas edition/u);
  assert.throws(()=>read(main(),contact(holiday.replace("09.00–11.00","09.30–11.00"))),/Conflicting Arjeplog Christmas swim programmes/u);
  assert.throws(()=>read("<main>Unknown source</main>",contact(),date,section),/Missing previously verified Arjeplog consolidated timetable/u);
});

test("Arjeplog retains exact prior data on fetch and parser failures while another venue refreshes", async () => {
  const sibling=venues.find(v=>v.id==="segevangsbadet");
  const siblingPage = '<main><div class="sa-paragraph__body"><p>Öppettider</p><p>30 maj 2026 – 31 augusti 2026</p>'+
    '<ul><li>Måndag–söndag 10.00–20.00</li></ul></div></main>';
  const allow=new Set([venue.name,sibling.name,venue.url,venue.exceptionsUrl,arjeplogContactUrl,sibling.url]);
  const sync=(opening,calendar,stamp,previous)=>importRegistered(async url=>{
    if(url===venue.url && opening) return opening;
    if(url===arjeplogContactUrl && calendar) return calendar;
    if(url===venue.exceptionsUrl) return news;
    if(url===sibling.url) return siblingPage;
    throw new Error("Unreachable");
  },async(label,read)=> {
    if (allow.has(label)) try { return await read(); } catch { return undefined; }
  }, previous,stamp,date);
  const old=await sync(main(),contact(),before);
  const find=(r,v)=>r.find(f=>f.id===v.id);
  const prior=find(old,venue);
  assert.equal(prior.sections[0].sources.hours.checkedAt,before);
  for (const [hours,clock] of [[undefined,contact()],[main(),undefined],[main(ordinary),contact()]]) {
    const next=await sync(hours,clock,after,{facilities:old});
    assert.deepEqual(find(next,venue),prior);
    assert.equal(find(next,sibling).sections[0].sources.hours.checkedAt,after);
  }
});

test("Arjeplog gym opening is a separate programme, not an inference from swim or desk hours", () => {
  const withGym=ordinary+paragraphs(["Gym","Måndag–fredag: 16.00–21.00","Lördag: 09.00–16.00"]);
  const s=read(main(holiday+withGym),contact());
  const gym=s.hours.find(group=>group.kind==="gym");
  assert.deepEqual(gym.week[0],[{start:960,end:1260}]);
  assert.deepEqual(gym.week[5],[{start:540,end:960}]);
  assert.deepEqual(on(s,"2027-01-04","Gym").intervals,[{start:360,end:1260}]);
  assert.equal(on(s,"2026-12-31","Gym").unconfirmed,true);
  assert.deepEqual(on(s,"2027-01-04","Motionssim").intervals,[{start:540,end:660}]);
  const uncertain=read(main(holiday+withGym),contact(holiday.replace("Gymmet är öppet 06.00–21.00 under jullovet.","")));
  assert.equal(on(uncertain,"2027-01-04","Gym").unconfirmed,true);
});
