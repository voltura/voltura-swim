import test from "node:test";
import assert from "node:assert/strict";
import {collectHannabadetHoliday, hannabadetHolidayEvidence, hannabadetHolidayExceptions} from "../scripts/hannabadet-holiday.mjs";

test("Hannabadet dated holiday poster keeps adult-only and lesson windows out of public opening",()=>{
  const days=hannabadetHolidayExceptions();
  assert.equal(days.length,17);
  const at=d=>days.find(v=>v.from===d)?.intervals;
  assert.deepEqual(at("2026-12-25"),[]);
  assert.deepEqual(at("2026-12-29"),[{start:360,end:510},{start:720,end:1080},{start:1080,end:1110,restricted:true,note:"Endast vuxna"}]);
  assert.deepEqual(at("2026-12-30"),[{start:720,end:960},{start:1080,end:1170}]);
  assert.equal(at("2027-01-07"),undefined);
  assert.throws(()=>hannabadetHolidayEvidence("<main><h1>Strömsnäsbadet</h1></main>"),/exact Hannabadet/);
});

test("Hannabadet can refresh without prior links or poster data", async () => {
  const section = { hours: [{ label: "Bassäng", kind: "swim" }], exceptions: [], visit: { notes: ["Ordinarie upplysning."] } };
  const expected = structuredClone(section);
  const failure = async () => undefined;
  await collectHannabadetHoliday(section, { visit: { notes: ["Äldre upplysning."] } }, undefined, "2026-12-13", failure, failure);
  assert.deepEqual(section, expected);
});

const img = "https://www.markaryd.se/images/200.473ad08f1a22b6cf1446485d/1796718449105/Badtider%20jul26.jpeg";
const src = "https://www.markaryd.se/sidor/uppleva-och-gora/bad/hannabadet.html";
const linked = '<link rel="canonical" href="'+src+'"><main><h1>Hannabadet</h1><img src="'+img+'">'+
  '<p>Tisdagar och torsdagar endast vuxna efter 18.00</p><p>Vattengympa tisdagar 18.30-19.30 i båda bassängerna</p>'+
  '<p>Simskola onsdagar 16-18 i båda bassängerna</p></main>';
const trySource = async (_url, work) => { try { return await work(); } catch { return undefined; } };
const fetchChangedPoster = async () => new Uint8Array([0]);
const fixture = stamp => ({
  hours:[{label:"Bassäng",kind:"swim",source:{url:src,checkedAt:stamp}}],
  exceptions:[],sources:{hours:{url:src,checkedAt:stamp}},
});
test("Hannabadet does not advertise ordinary public hours over an unreadable linked holiday edition", async () => {
  const section=fixture("2026-12-13T10:00:00Z");
  await collectHannabadetHoliday(section,undefined,linked,"2026-12-13",fetchChangedPoster,trySource);
  assert.deepEqual(section.exceptions,[{from:"2026-12-21",to:"2027-01-06",kind:"swim",label:"Bassäng",unconfirmed:true}]);
});
test("Hannabadet retains the programme and section stamps on poster failures", async () => {
  const previous=fixture("2026-12-12T10:00:00Z"), section=fixture("2026-12-13T10:00:00Z");
  previous.exceptions=hannabadetHolidayExceptions();
  section.exceptions=[{from:"2026-12-21",to:"2027-01-06",kind:"swim",label:"Bassäng",unconfirmed:true}];
  previous.visit={notes:[],links:[{title:"Jul- och nyårstider",url:img}]};
  await collectHannabadetHoliday(section,previous,linked,"2026-12-13",fetchChangedPoster,trySource);
  assert.deepEqual(section.exceptions,previous.exceptions);
  assert.equal(section.hours[0].source.checkedAt,previous.hours[0].source.checkedAt);
  assert.equal(section.sources.hours.checkedAt,previous.sources.hours.checkedAt);
});
