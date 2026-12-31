import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishYearEndEditions,finnishYearEndPool,finnishPreviousProgramme} from "../scripts/finnish-year-end-hours.mjs";
import {spaAdditions} from "../scripts/fi-spa-additions.mjs";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
import {availability,hoursFor} from "../src/availability.ts";
const stamp="2026-12-31T12:00:00Z",now=new Date(stamp);
const window=(start,end)=>({start,end});
const source=pool=>({url:pool.url,checkedAt:stamp});

test("Rokua permits expired Christmas rows to disappear but retains the full dated maintenance closure",()=>{
  const pool=spaAdditions.find(x=>x.id==="fi-rokuan-kylpyla");
  const regular="Kylpylä MA-TO 16.00–20.00 PE 16.00–21.00 LA 14.00–20.00 SU 10.00–18.00 Huomioithan, että uintiaika päättyy 30 minuuttia ennen sulkemisaikaa. Uintiaika on 2 tuntia/hlö/vierailu. Pidätämme oikeuden äkillisiin aikataulumuutoksiin. Huomioithan, että arkipyhinä on sunnuntaiaukioloajat, lukuun ottamatta erikseen ilmoitettuja poikkeusaukioloaikoja.";
  const suffix="Kylpylän poikkeusaukioloajat 31.12.2026–17.1.2027: 31.12. avoinna klo 16–21 1.–17.1.2027 suljettu huoltotauon vuoksi Kuntosali";
  const parse=(notice=suffix,at=stamp,normal=regular)=>pool.parse('<title>'+pool.title+'</title><link rel="canonical" href="'+pool.url+'"><main>'+normal+" "+notice+"</main>",
    {...source(pool),checkedAt:at},pool.id);
  const result=parse();
  assert.equal(result.hours[0].validFrom,"2026-12-31");
  assert.deepEqual(hoursFor(result,result.hours[0],"2026-12-31","fi"),[window(960,1230)]);
  assert.deepEqual(hoursFor(result,result.hours[0],"2027-01-01","fi"),[]);
  assert.deepEqual(hoursFor(result,result.hours[0],"2027-01-17","fi"),[]);
  assert.deepEqual(hoursFor(result,result.hours[0],"2027-01-18","fi"),[window(960,1170)]);
  assert.equal(hoursFor(result,result.hours[0],"2026-12-30","fi"),null);
  assert.throws(()=>parse(suffix,"2026-12-30T12:00:00Z"));
  assert.throws(()=>parse(suffix.replace("1.–17.1.2027","1.–16.1.2027")));
  assert.throws(()=>parse("<span hidden>"+suffix+"</span>"));
  assert.throws(()=>parse(suffix,stamp,regular.replace("sunnuntaiaukioloajat","lauantaiaukioloajat")));
});

test("Seinäjoki's spring closure and shorter evenings preserve distinct water and admission cutoffs",()=>{
  const spec=finnishYearEndEditions.find(x=>x.id==="fi-seinajoen-uimahalli");
  const main="<title>Public pool</title><main>Ordinary and spring schedule</main>",other="<title>Swimming rules</title><main>Entry and exit cutoffs</main>";
  const pool=finnishYearEndPool({...spec,proof:winterDocument(main).digest,extraProof:winterDocument(other).digest});
  const result=pool.parse(main,source(pool),pool.id,other);
  const rows=(date,kind="swim")=>hoursFor(result,result.hours.find(h=>h.kind===kind),date,"fi");
  assert.deepEqual(rows("2027-03-25"),[window(390,1065)]);
  assert.deepEqual(rows("2027-03-25","entry"),[window(390,1035)]);
  for(const date of ["2027-03-26","2027-03-27","2027-03-28","2027-03-29","2027-05-01","2027-05-06"]){
    assert.deepEqual(rows(date),[]);
    assert.deepEqual(rows(date,"entry"),[]);
  }
  assert.deepEqual(rows("2027-04-30"),[window(480,1065)]);
  assert.deepEqual(rows("2027-05-05","entry"),[window(480,1035)]);
  assert.equal(rows("2027-05-07"),null);
  const prior={...structuredClone(result),holidays:[],sources:{hours:source(pool),hoursSupplement:result.hoursSupplement}};
  prior.hours.forEach(h=>{h.validTo="2027-01-31";});
  prior.exceptions=prior.exceptions.filter(e=>e.from<="2027-01-31");
  assert.equal(finnishPreviousProgramme(prior),spec.previousEdition);
  assert.equal(pool.ownsPrevious(prior,result,now),true);
  prior.exceptions[0].intervals[0].end=1080;
  assert.equal(pool.ownsPrevious(prior,result,now),false);
  assert.throws(()=>pool.parse(main,source(pool),pool.id,other.replace("cutoffs","changed")));
});

test("Rauma's exact shared municipal source keeps four named public sauna seasons and summer times distinct",()=>{
  const sunday={"fi-lillonkarin-rantasauna-rauma":[960,1200],"fi-noitajarven-rantasauna-rauma":[840,1080],
    "fi-pitkajarven-rantasauna-rauma":[840,1080],"fi-tenhonperan-rantasauna-rauma":[960,1110]};
  for(const [id,[start,end]] of Object.entries(sunday)){
    const review=saunaReviews.find(x=>x.id===id),html="<title>Municipal sauna seasons</title><main>Named public summer times</main>";
    const pool=saunaHours({...review,proof:saunaDocument(html).digest});
    const result=pool.parse(html,source(pool),id);
    const facility=structuredClone(seed.facilities.find(f=>f.id===id)),section=facility.sections[0];
    assert.equal(pool.matches(facility,section),true);
    assert.equal(pool.ownsPrevious(section,result,now),true);
    assert.equal(result.hours[0].validTo,"2027-05-31");
    assert.equal(result.hours[1].validFrom,"2027-06-01");
    assert.equal(result.hours[1].validTo,"2027-08-31");
    assert.deepEqual(hoursFor(result,result.hours[0],"2026-12-31","fi"),[]);
    assert.deepEqual(result.hours[1].week[6],[window(start,end)]);
    assert.equal(result.hours[2].kind,"entry");
    assert.equal(hoursFor(result,result.hours[2],"2027-06-06","fi"),null);
    Object.assign(section,{hours:structuredClone(result.hours),exceptions:structuredClone(result.exceptions),sources:{...section.sources,hours:source(pool)}});
    assert.equal(availability(facility,now,true,[section],{date:"2026-12-31",minute:1100}).kind,"closed");
    assert.equal(section.closure,undefined);
    assert.match(result.hours[0].notes.join(" "),/yksityisvaraukset erikseen/u);
    assert.equal(pool.ownsPrevious(section,result,now),true);
    section.hours[1].week[6][0].start++;
    assert.equal(pool.ownsPrevious(section,result,now),false);
  }
});
