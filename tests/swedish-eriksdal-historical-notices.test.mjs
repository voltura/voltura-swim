import test from "node:test";
import assert from "node:assert/strict";
import {parseSection,indoorNotices,applyIndoorStatus,indoorStatus} from "../scripts/stockholm.mjs";
const item={id:"eriksdalsbadet",name:"Eriksdalsbadet",environment:"indoor",url:"https://motionera.stockholm/trana-gymma-simma/eriksdalsbadet/"};
const old=[
  "14–15 november: Movember Cup vattenpolo (50 meter)",
  "21–22 november: Nordiskt mästerskap, U18 vattenpolo (50 meter)",
  "28–29 november: USM-Regional simning (25 meter)",
  "5–6 december: USM grundserie vattenpolo (50 meter)",
  "12–13 december: Nordic Waterpolo League (50 meter)",
];
const stamp="2027-01-01T11:00:00Z";
const rows=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"].map(d=>"<dt>"+d+"</dt><dd>06.00–21.00</dd>").join("");
const page=(events,venue=item.name)=>"<main><h1>"+venue+"</h1><div><h2>Öppettider</h2><dl class='regular-opening-hours-list'>"+rows+"</dl><button class='accordion-item__header'><span class='accordion-item__title'>Aktuella tävlingar</span></button><div class='accordion-item__body'><ul>"+events.map(t=>"<li>"+t+"</li>").join("")+"</ul></div></div></main>";
const statusText="Omklädningsrum DAM stängt fr.o.m. måndag 23 november och ca 4 veckor framåt .";
test("unchanged exact Eriksdalsbadet 2026 competition block cannot roll into 2027",()=>{
  const current="6–7 februari 2027: Ny tävling (50 meter)";
  const section=parseSection(page([...old,current]),item,stamp);
  assert.deepEqual(section.notices.filter(n=>old.includes(n.text)).map(n=>[n.from,n.to]),[
    ["2026-11-14","2026-11-15"],["2026-11-21","2026-11-22"],["2026-11-28","2026-11-29"],["2026-12-05","2026-12-06"],["2026-12-12","2026-12-13"],
  ]);
  assert.equal(section.notices.find(n=>n.text===current).from,"2027-02-06");
  assert.equal(section.closure,undefined);
  assert.deepEqual(section.exceptions,[]);
  assert.equal(section.hours[0].week[0][0].start,360);
});
test("new explicitly dated event or unrelated venue is not overwritten by historical block guard",()=>{
  const updated=old.map((t,i)=>i===0?t.replace("november:","november 2027:"):t);
  const section=parseSection(page(updated),item,stamp);
  assert.equal(section.notices[0].from,"2027-11-14");
  const other=parseSection(page(old),{...item,id:"other"},stamp);
  assert.equal(other.notices[0].from,"2027-11-14");
});
test("exact live and last-good changing room notice maintains 2026 approximate duration without swim closure",()=>{
  const entries=indoorNotices(new Map([["eriksdalsbadet",[statusText]]]),item,2027);
  assert.deepEqual(entries,[{text:statusText,url:indoorStatus,from:"2026-11-23",to:"2026-12-20"}]);
  const s={id:item.id,sources:{},notices:[],exceptions:[]};
  const prior={sources:{status:{url:indoorStatus,checkedAt:stamp}},notices:[{...entries[0],from:"2027-11-23",to:"2027-12-20"}]};
  applyIndoorStatus(s,undefined,stamp,prior);
  assert.deepEqual(s.notices,entries);
  assert.equal(s.closure,undefined);
  assert.deepEqual(s.exceptions,[]);
  const fresh=statusText.replace("måndag 23 november","tisdag 23 november 2027");
  assert.equal(indoorNotices(new Map([["eriksdalsbadet",[fresh]]]),item,2027)[0].from,"2027-11-23");
});
