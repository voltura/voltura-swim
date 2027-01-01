import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const get=id=>venues.find(v=>v.id===id);
const page='<main><table><tr><th>Badtider på Mörsils badhus</th></tr><tr><th>Måndag</th><td><p>17.00–18.30 – Barnbad (med föräldrar)<br>18.30–20.00 – Simkunniga barn<br>20.00–21.00 – Motionssim</p></td></tr></table></main>';
const read=(id,html=page)=>parseRegistered(get(id),html,undefined,"2026-12-13","2026-12-13T21:59:00Z").sections[0];
test("Mörsil’s child-only swim keeps its clock but does not become an unrestricted slot",()=>{
  const section=read("morsils-badhus"), [group]=section.hours;
  assert.deepEqual(hoursFor(section,group,"2026-12-14"),[
    {start:1020,end:1110,note:"Barnbad (med föräldrar)"},
    {start:1110,end:1200,note:"Simkunniga barn",restricted:true},
    {start:1200,end:1260,note:"Motionssim"},
  ]);
  const unrelated=read("hallens-badhus");
  assert.notEqual(hoursFor(unrelated,unrelated.hours[0],"2026-12-14")[1].restricted,true);
});

const closureText="Obs! För närvarande (den 21 december 2026 och framåt) saknar vi badvakt. Därför behöver badhuset hålla stängt tills vidare.";
const morsilUrl="https://www.are.se/kultur-och-fritid/idrott-motion-och-friluftsliv/bada-och-simma/morsils-badhus";
const datedRead=(id,html,today="2027-01-01",previous)=>parseRegistered(get(id),html,undefined,today,today+"T12:00:00Z",undefined,previous).sections[0];
function closurePage(message=closureText,canonical="/kultur-och-fritid/idrott-motion-och-friluftsliv/bada-och-simma/morsils-badhus",name="Mörsils badhus") {
  return `<head><link rel="canonical" href="${canonical}"></head>`+page.replace("<main>",`<main><h1>${name}</h1><p>${message}</p>`);
}
test("Mörsil exact current indefinite closure supersedes an old weekday table, without claiming private hire or reopening",()=>{
  const prior=read("morsils-badhus");
  const section=datedRead("morsils-badhus",closurePage(),"2027-01-01",prior);
  assert.deepEqual(section.closure,{from:"2026-12-21",text:"Allmänbadet är stängt tills vidare från 21 december 2026 på grund av att badvakt saknas. Ingen återöppningsdag är meddelad. Kontrollera eventuell privat bokning separat.",url:morsilUrl});
  assert.deepEqual(section.hours,[]);
  assert.equal(section.sources.hours.checkedAt,"2027-01-01T12:00:00Z");
  assert.deepEqual(hoursFor(section,prior.hours[0],"2027-01-04"),[]);
  assert.equal(section.reservationOnly,undefined);
  assert.equal(datedRead("morsils-badhus",closurePage(),"2026-12-20").closure,undefined);
});
test("Mörsil ignores wrong-venue or concealed closure signals, retains last verified closure upon stale omission, and accepts a newer complete public statement",()=>{
  const previous=datedRead("morsils-badhus",closurePage());
  for(const html of [closurePage("Badet kanske stängs."),closurePage(`<span hidden>${closureText}</span>`)]) {
    const section=datedRead("morsils-badhus",html,"2027-01-02",previous);
    assert.deepEqual(section.closure,previous.closure);
    assert.deepEqual(section.sources.hours,previous.sources.hours);
    assert(!section.hours.length);
  }
  for(const html of [closurePage(closureText,morsilUrl,"Hallens badhus"),closurePage(closureText,"/other")]) {
    assert.throws(()=>datedRead("morsils-badhus",html,"2027-01-02",previous),/Unrecognized Mörsils/u);
    assert.equal(datedRead("morsils-badhus",html).closure,undefined);
  }
  assert.equal(datedRead("morsils-badhus",closurePage(`<span hidden>${closureText}</span>`)).closure,undefined);
  assert.equal(datedRead("hallens-badhus",closurePage()).closure,undefined);
  const reopened=closurePage("Mörsils badhus är öppet för allmännheten varje måndag.").replace("</head>",'<meta name="rek:moddate" content="2027-01-02T10:00:00.000Z"></head>');
  const contradictory=reopened.replace("</p><table>","</p><p>Badhuset är stängt för renovering.</p><table>");
  assert.deepEqual(datedRead("morsils-badhus",contradictory,"2027-01-02",previous).closure,previous.closure);
  const section=datedRead("morsils-badhus",reopened,"2027-01-02",previous);
  assert.equal(section.closure,undefined);
  assert(section.hours.length);
});
