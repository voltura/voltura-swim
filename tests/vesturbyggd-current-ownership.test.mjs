import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { preserveVerifiedClosures } from "../scripts/nordic-reviewed-sections.mjs";
import { vesturbyggdVenuesForRefresh,vesturbyggdHolidayUrl } from "../scripts/vesturbyggd-pool-hours.mjs";
import fixtures from "./fixtures/vesturbyggd-current-2026-12-31/facilities.json" with {type:"json"};
const files=name=>read(new URL("./fixtures/vesturbyggd-current-2026-12-31/"+name+".html",import.meta.url),"utf8");
const idFor={bylta:"is-bylta",brattahlid:"is-sundlaug-patreksfjardar",talknafjordur:"is-sundlaug-talknafjardar"};
const stamp="2026-12-31T05:42:00.000Z",next="2026-12-31T05:46:00.000Z",after="2027-01-02T08:00:00.000Z";
const holiday=files("holiday");
function apply(s,p,source){
  const retained=p.hours.length?p.hours:s.hours;
  const exceptions=p.preserveExistingExceptions?s.exceptions:preserveVerifiedClosures(s.exceptions,p.exceptions,retained);
  Object.assign(s,{hours:p.hours,exceptions,sources:{...s.sources,hours:source,...(p.specialHours&&{specialHours:p.specialHours})}});
}
test("Vesturbyggð exact three venue identities and independently edited schedules",()=>{
  for(const entry of vesturbyggdVenuesForRefresh()){
    const f=structuredClone(fixtures.find(f=>f.id===idFor[entry.slug])),s=f.sections[0];
    const source={url:entry.url,checkedAt:stamp},html=files(entry.slug);
    const parsed=entry.parse(html,source,entry.slug,holiday);
    assert.ok(entry.destination(f,s));
    assert.equal(entry.destination({...f,municipalityCode:"9999"},s),false);
    assert.equal(entry.destination(f,{...s,address:"Other"}),false);
    assert.ok(entry.owns(s,source,parsed));
    const other=structuredClone(s);
    other.exceptions.push({from:"2027-01-04",to:"2027-01-04",kind:entry.slug==="bylta"?"entry":"swim",intervals:[]});
    assert.equal(entry.owns(other,source,parsed),false);
    const altered=structuredClone(s);
    altered.hours[0].week[0][0].end--;
    assert.equal(entry.owns(altered,source,parsed),false);
    apply(s,parsed,source);
    assert.equal(isCatalogue({version:1,generatedAt:stamp,directories:[],facilities:[f]}),true);
    assert.equal(s.sources.specialHours.url,vesturbyggdHolidayUrl);
    const newYear=s.exceptions.find(x=>x.from==="2027-01-01");
    assert.deepEqual(newYear.intervals,[]);
    const nyEve=s.exceptions.find(x=>x.from==="2026-12-31");
    assert.deepEqual(nyEve.intervals,entry.slug==="bylta"?[]:[{start:540,end:720}]);
    const second={...source,checkedAt:next},renewed=entry.parse(html,second,entry.slug,holiday);
    assert.ok(entry.owns(s,second,renewed));
    apply(s,renewed,second);
    assert.ok(entry.owns(s,second,renewed));
    const later={...source,checkedAt:after},normal=entry.parse(html,later,entry.slug);
    assert.ok(entry.owns(s,later,normal));
    const previous=structuredClone(s.exceptions);
    apply(s,normal,later);
    assert.deepEqual(s.exceptions,previous);
    assert.equal(isCatalogue({version:1,generatedAt:after,directories:[],facilities:[f]}),true);
    const edited=structuredClone(s);
    edited.exceptions.push({from:"2027-01-04",to:"2027-01-04",kind:entry.slug==="bylta"?"entry":"swim",intervals:[]});
    assert.equal(entry.owns(edited,later,normal),false);
  }
});
