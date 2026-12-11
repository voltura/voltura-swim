import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/dk/catalog.v1.json" with { type: "json" };
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";

const gudskov = "dk-gudskov-svoemmehal-fyzfit";
const solbjerg = "dk-solbjerg-svoemmehal";
const calendarUrl = "https://xn--svm-1na.solbjerg-if.dk/generel/ferieplan/";
const club = "<footer>Solbjerg IF Svømning, Kærgårdsvej 4, 8355 Solbjerg</footer>";
const saturday = `<title>Svømning - Åben Svømmehal</title><h1>Åben svømmehal</h1>
  <p>hver lørdag fra kl. <span>10.</span><span>30 til 12.00.</span></p>
  <p>Billetter købes direkte hos livredderen via MobilePay</p>${club}`;
const holiday = `<title>Svømning - Ferieplan</title>
  Ferieplan - Efterår 2026 Efterårsferie 12.10.2026 - 18.10.2026 Juleafslutning 19.12.2026 - 03.01.2027 alle nævnte datoer inkl. ${club}`;
const table = [
  ["Mandag","10:00-15:00"],["Tirsdag","13:00-15:00"],["Onsdag","14:00-15:00"],
  ["Torsdag","6:00-9:00 og 14:30-15:30"],["Fredag","10:00-13:00"],
  ["Lørdag","8:00-11:00 - Motionister<br>11:00-13:00 - Leg børn iflg. voksne"],
  ["Søndag","Lukket til børnefødselsdage"],
].map(([day,hours])=>`<tr><td>${day}</td><td>${hours}</td></tr>`).join("");
const programme = `<title>FyzFit - Gå til svømning på Nordfyn</title>
  <link rel="canonical" href="https://fyzfit.dk/svoemning/">
  Svømmehallen kan benyttes til motionssvømning inden for åbningstiden herunder.
  betaler du entré via Mobilepay. der skal altid være en voksen over 18 år til stede
  <table>${table}</table><footer>Gudskov Svømmehal</footer>`;

async function replay(id, html, supplement=holiday, day="2026-12-11") {
  const prior = catalogue.facilities.find(f=>f.id===id);
  const reports = [];
  const updated = await refreshNordicCatalogue({...catalogue,facilities:[prior],cardThumbnails:undefined},{
    now:new Date(day+"T20:00:00Z"),report:msg=>reports.push(msg),
    fetchImpl:async url=>{
      if(url===calendarUrl) return new Response(supplement);
      assert.equal(url,prior.sections[0].website);
      return new Response(html);
    },
  });
  return {prior,actual:updated.facilities[0],reports};
}

test("Gudskov separates lap swimming, family sessions and private birthday bookings", async ()=>{
  const {actual,reports} = await replay(gudskov,programme);
  assert.deepEqual(reports,[]);
  const [swim,family] = actual.sections[0].hours;
  assert.deepEqual(swim.week[3],[{start:360,end:540},{start:870,end:930}]);
  assert.deepEqual(swim.week[5],[{start:480,end:660}]);
  assert.deepEqual(family.week[5],[{start:660,end:780}]);
  assert.deepEqual(swim.week[6],[]);
  assert.equal(swim.validTo,"2026-12-18");
});
test("Solbjerg uses the separate club calendar for Christmas", async ()=>{
  const {actual,reports} = await replay(solbjerg,saturday);
  assert.deepEqual(reports,[]);
  const s = actual.sections[0];
  assert.equal(s.sources.hoursSupplement.url,calendarUrl);
  assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-12"),[{start:630,end:720}]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-19"),[]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-02"),[]);
});
test("Danish club timetable drift, unavailable calendars and expired evidence retain the prior section", async ()=>{
  for(const args of [[solbjerg,saturday,""],[solbjerg,saturday,holiday.replace("19.12","12.12")],
    [solbjerg,saturday+" Lukket"],[gudskov,programme.replace("<table>","<table hidden>")],
    [gudskov,programme.replace("Motionister","Kun hold")],[gudskov,programme,holiday,"2026-12-19"]]){
    const {prior,actual,reports}=await replay(...args);
    assert.ok(reports.length);
    assert.deepEqual(actual,prior);
  }
});
