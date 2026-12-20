import test from "node:test";
import assert from "node:assert/strict";
import { addDays } from "../src/availability.ts";
import { weekdays } from "../scripts/swedish-timetable.mjs";
import { collectOasenMemberSchedule, parseOasenWeekItems } from "../scripts/oasen-kungsholmen-member-schedule.mjs";

const from = "2026-12-28";
const to = "2027-01-03";
const edition = { from, to };
const index = "https://www.oasenbadmotion.com/bokaschema";
const pdf = "https://www.oasenbadmotion.com/uploads/h6006yQZ/BASSNGSCHEMAJULv.53.pdf";
const stamp = "2026-12-12T05:56:22.234Z";
const item = (text,x,y,width=0) => ({text,x,y,width});
function fixture() {
  const items = [item("www.oasenbadmotion.com",550,480),item("Vänligen tvätta dig med tvål och duscha dig utan badkläder innan bad.",80,98)];
  const day = i=>addDays(from,i);
  for(const [i,name] of weekdays.entries()) {
    const x = 120 + 100*i;
    const date = day(i);
    items.push(item(name.toUpperCase(),x,464), item(Number(date.slice(8))+"/"+Number(date.slice(5,7)),x,450));
    if(i===4) {
      for(const [n,letter] of Array.from("STÄNGT").entries()) items.push(item(letter,x,420-30*n));
    } else if (i===5) {
      items.push(item("09.00-17.30",x,424),item("Motionssim",x,412),
        item("12.10-12.55",x,370),item("Vattengympa",x,358),item("*",x+22,358),
        item("13.00-17.30",x,310),item("Motionssim",x,298));
    } else if (i===2) {
      items.push(item("10.",x-18,424),item("50-20.30",x,424),item("Motionssim",x,412));
    } else items.push(item("09.00-17.30",x,424),item("Motionssim",x,412));
  }
  return items;
}

test("Oasen’s member-only PDF geometry rejects year-boundary and month/date mistakes", () => {
  const items=fixture(), result=parseOasenWeekItems(items,edition);
  assert.equal(result.windows.length,5);
  assert.deepEqual(result.closed,["2027-01-01"]);
  assert.ok(result.windows.every(row=>row.publicLanes===null && row.activities[0]==="Motionssim med medlemskap"));
  assert.deepEqual(result.windows.find(row=>row.date==="2026-12-30"),{
    date:"2026-12-30",start:650,end:1230,publicLanes:null,activities:["Motionssim med medlemskap"],
  });
  assert.ok(!result.windows.some(row=>row.date==="2027-01-02"));
  assert.throws(()=>parseOasenWeekItems(items,{...edition,from:"2026-12-21"}),/dated timetable/);
  assert.throws(()=>parseOasenWeekItems(items.filter(row=>row.text!=="Ä"),edition),/Incomplete/);
  assert.throws(()=>parseOasenWeekItems(items.map(i=>i.text==="Vattengympa"?{...i,text:"Okänd aktivitet"}:i),edition),/activity/);
});

test("Oasen rejects unverified edition links, expires prior schedules, and honors readable withdrawal", async () => {
  const { windows } = parseOasenWeekItems(fixture(),edition);
  const old = { title:"Motionssim för medlemmar (PDF)",url:pdf,from,to,checkedAt:stamp,windows };
  const last = { schedules:[old] };
  const safe = async (_url, read) => { try { return await read(); } catch { return undefined; } };
  const offline = async () => { throw Error("offline"); };
  const shell = '<link rel="canonical" href="'+index+'"><title>Oasen Bad &amp; Motion</title>';
  const page = links => shell+'<div role="main"><h1>Här bokar du din gruppträning på land &amp; i vatten, se även simtider i bassängschemat hos Oasen Bad &amp; Motion</h1>' +
    "<div><div><p>Se vårt bassängschema</p></div>"+links+"<p>Våra bokningsregler för Gruppträning</p></div></div>";
  const emptyIndex=page("");
  assert.deepEqual(await collectOasenMemberSchedule(shell,last,"2026-12-12",stamp,offline,safe),[old]);
  assert.deepEqual(await collectOasenMemberSchedule("",last,"2026-12-12",stamp,offline,safe),[old]);
  assert.deepEqual(await collectOasenMemberSchedule(emptyIndex,last,"2026-12-12",stamp,offline,safe),[]);
  assert.deepEqual(await collectOasenMemberSchedule(emptyIndex,last,"2027-01-04",stamp,offline,safe),[]);
  const wrongOrigin=page('<a href="https://other.invalid/file.pdf">Jul/nyårsschema v 53</a>');
  const renamed=page('<a href="'+pdf+'">Ändrad länktext</a>');
  assert.deepEqual(await collectOasenMemberSchedule(renamed,last,"2026-12-12",stamp,offline,safe),[old]);
  const plain=page('<a href="'+pdf+'">Jul/nyårsschema v 53</a>');
  assert.deepEqual(await collectOasenMemberSchedule(plain,last,"2026-12-12",stamp,offline,safe,false),[old]);
  assert.deepEqual(await collectOasenMemberSchedule(wrongOrigin,undefined,"2026-12-12",stamp,offline,safe),[]);
  assert.deepEqual(await collectOasenMemberSchedule(wrongOrigin,last,"2026-12-12",stamp,offline,safe),[old]);
});

test("Oasen recovers two exact Jan 2 member windows only with the whole-pool legend", () => {
  const page = fixture().concat(
    item("* Under dessa tider är HELA poolen bokad för vattenträning alt simskola",80,72),
    item("alt familjesim (motionssim utgår).",80,60),
  );
  const actual = parseOasenWeekItems(page,edition);
  assert.deepEqual(actual.windows.filter(row=>row.date==="2027-01-02").map(row=>[row.start,row.end,row.publicLanes,row.activities[0]]),
    [[540,730,null,"Motionssim med medlemskap"],[780,1050,null,"Motionssim med medlemskap"]]);
  assert.deepEqual(actual.closed,["2027-01-01"]);
  assert.ok(!parseOasenWeekItems(page.filter(row=>!row.text.includes("motionssim utgår")),edition).windows.some(row=>row.date==="2027-01-02"));
});

test("Oasen replacement week 51 PDF excludes the separate Friday pool closure", async () => {
  const from = "2026-12-14", to = "2026-12-20";
  const updated = "https://www.oasenbadmotion.com/uploads/ALzLp3sR/BASSNGSCHEMAJULv.51.pdf";
  const oldPdf = "https://www.oasenbadmotion.com/uploads/Da6RslsU/BASSNGSCHEMAJULv.51.pdf";
  const slots = [item("www.oasenbadmotion.com",550,480),item("Vänligen tvätta dig med tvål och duscha dig utan badkläder innan bad.",80,98)];
  for (const [i,name] of weekdays.entries()) {
    const x = 120 + 100*i;
    slots.push(item(name.toUpperCase(),x,464), item((14+i)+"/12",x,450));
    if(i===4) {
      slots.push(item("06.30-07.55",x,432), item("Motionssim",x,420),
        item("BASSÄNG",x,400), item("AVSTÄNGD",x-20,386), item("MELLAN",x+17,386), item("08.00-10.00",x,373),
        item("10.50-14.55",x,350), item("Motionssim",x,338));
    } else slots.push(item("09.00-17.30",x,424),item("Motionssim",x,412));
  }
  const exact = {from,to,url:updated};
  const verified = parseOasenWeekItems(slots,exact);
  assert.deepEqual(verified.windows.filter(row=>row.date==="2026-12-18").map(x=>[x.start,x.end]),[[390,475],[650,895]]);
  assert.ok(verified.windows.every(row=>row.activities[0]==="Motionssim med medlemskap" && row.publicLanes===null));
  assert.deepEqual(verified.closed,[]);
  assert.throws(()=>parseOasenWeekItems(slots.filter(x=>x.text!=="MELLAN"),exact),/temporary Oasen pool closure/u);
  assert.throws(()=>parseOasenWeekItems(slots,{...exact,url:oldPdf}),/Incomplete|orphaned/u);

  const prior = {title:"Motionssim för medlemmar (PDF)",url:oldPdf,from,to,checkedAt:stamp,windows:verified.windows};
  const shell = '<link rel="canonical" href="'+index+'"><title>Oasen Bad &amp; Motion</title>'
    + '<div role="main"><h1>Här bokar du din gruppträning på land &amp; i vatten, se även simtider i bassängschemat hos Oasen Bad &amp; Motion</h1>'
    + '<div><div><p>Se vårt bassängschema</p></div><a href="'+updated+'">Julschema v 51</a><p>Våra bokningsregler för Gruppträning</p></div></div>';
  const safe = async (_url, read)=>{try{return await read();}catch{}};
  assert.deepEqual(await collectOasenMemberSchedule(shell,{schedules:[prior]},"2026-12-20","new",
    async()=>{throw Error("offline");},safe),[prior]);
  assert.deepEqual(await collectOasenMemberSchedule(shell,{schedules:[prior]},"2026-12-21","new",
    async()=>{throw Error("offline");},safe),[]);
});
