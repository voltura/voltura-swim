import { test } from "node:test";
import assert from "node:assert/strict";
import { parseSection } from "../scripts/stockholm.mjs";
import { hoursFor } from "../src/availability.ts";
import { refreshBabysim } from "../scripts/babysim.mjs";
import rules from "../data/babysim.json" with { type: "json" };
const checked = "2026-12-12T00:01:00Z";
const gih = { id:"gih-badet", name:"GIH-badet", environment:"indoor", url:"https://motionera.stockholm/trana-gymma-simma/gih-badet/" };
const week = ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"]
  .map(day=>'<dt>'+day+'</dt><dd>10.00–16.00</dd>').join("");
const notice = "<h2>Bassängerna stängda 19 december</h2><p>Lördagen 19 december är våra bassänger stängda för allmänheten. "
  + "Gym, gruppträning, bastu, omklädningsrum och all annan verksamhet är igång som vanligt annars.</p>";
const html = text => "<main><h1>GIH-badet</h1><div><h2>Öppettider</h2><dl class='regular-opening-hours-list'>"
  + week + "</dl></div>" + text + "</main>";

test("GIH's matching notice closes swimming only on the named December date", () => {
  const section = parseSection(html(notice),gih,checked);
  assert.deepEqual(section.exceptions,[{from:"2026-12-19",to:"2026-12-19",kind:"swim",intervals:[]}]);
  const swim = section.hours.find(group=>group.kind==="swim");
  assert.deepEqual(hoursFor(section,swim,"2026-12-19"),[]);
  assert.deepEqual(hoursFor(section,swim,"2026-12-20"),[{start:600,end:960}]);
  const gym = {...swim,kind:"gym"};
  assert.deepEqual(hoursFor(section,gym,"2026-12-19"),[{start:600,end:960}]);
  for (const invalid of [notice.replace("19 december är","20 december är"),
    notice.replace("Lördagen","Söndagen"),notice.replace("bassänger stängda","gym stängt")]) {
    assert.deepEqual(parseSection(html(invalid),gih,checked).exceptions,[]);
  }
  assert.deepEqual(parseSection(html(notice),{...gih,id:"forsgrenska-badet"},checked).exceptions,[]);
});

test("Solna's babysim route refreshes only exact business-unit courses and preserves its prior check", async () => {
  const id="medley-solna-simhall", config=rules[id];
  const attempt=async (_label,fn)=>{try{return await fn();}catch{return undefined;}};
  const event=(id,end,cancelled=false)=>({name:"Babysim",businessUnit:{id},cancelled,duration:{start:"2027-01-08",end}});
  const confirmed=await refreshBabysim(id,config,undefined,async (url,format)=>{
    assert.equal(new URL(url).searchParams.get("businessUnitIds"),"1");
    assert.equal(format,"json");
    return [[{events:[event(1,"2027-05-14"),event(11109,"2027-06-01"),event(1,"2027-07-01",true)]}]];
  },attempt,checked,"2026-12-12");
  assert.deepEqual(confirmed,{url:config.url,checkedAt:checked,validTo:"2027-05-14"});
  const offline=async()=>{throw new Error("Offline");};
  assert.deepEqual(await refreshBabysim(id,config,confirmed,offline,attempt,"2026-12-12T02:00:00Z","2026-12-12"),confirmed);
  assert.equal(await refreshBabysim(id,config,confirmed,offline,attempt,"2027-05-15T02:00:00Z","2027-05-15"),null);
});
