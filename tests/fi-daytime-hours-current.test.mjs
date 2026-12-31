import test from "node:test";
import assert from "node:assert/strict";
import {spaAdditions} from "../scripts/fi-spa-additions.mjs";
import {municipalAdditions} from "../scripts/fi-municipal-additions.mjs";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {winterSaunaReviews} from "../scripts/fi-more-reviewed-sauna-hours.mjs";
import {finnishYearEndEditions,finnishYearEndPool,finnishPreviousProgramme} from "../scripts/finnish-year-end-hours.mjs";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";

const stamp="2026-12-31T12:00:00Z";
const source=pool=>({url:pool.url,checkedAt:stamp});
const fixture=(title,url,body)=>'<title>'+title+'</title><link rel="canonical" href="'+url+'"><main><h1>Test</h1>'+body+'</main>';
const window=(start,end)=>({start,end});

test("Caribia's explicit daily holiday programme confirms the water times, not reception hours",()=>{
  const pool=spaAdditions.find(x=>x.id==="fi-holiday-club-caribian-kylpyla");
  const event="AJALLA 28.12.2026–6.1.2027 Joka päivä Kadonneiden tonttujen metsästys allasosastolla Tonttuovien etsintää hotellissa ja lasten rastirata klo 12–17 Omatoimista vesipeuhua allasosastolla to 31.12. klo 17–19 Savu- ja puusauna lämpiminä kylpylän piha-alueella Pidätämme oikeudet muutoksiin";
  const opening="Kylpylän huolto Musta-aukko vesiliukumäki suljettu huollon vuoksi. Kylpylän aukioloajat Aukioloajat Kylpylä on avoinna joka päivä klo 9–20. Kylpylässä uidaan ilman aikarajaa. Allasosasto suljetaan klo 19.30 Kylpylän vastaanotto 28.12.2026–10.1.2027: ma-su 11–20 8.–10.1. pe-su 12–20 Kylpylän vastaanotto 11.1.2027 alkaen: ma-to suljettu pe 14–20 la 10–20 su 12–20 Kylpylän vastaanoton ollessa suljettuna kylpylän liput ja kulku hotellin vastaanotosta.";
  const read=(part=event,times=opening,at=stamp)=>pool.parse(fixture(pool.title,pool.url,part+" "+times),{url:pool.url,checkedAt:at},pool.id);
  const result=read();
  for(const date of ["2026-12-31","2027-01-01","2027-01-06"])
    assert.deepEqual(result.exceptions.find(e=>e.from===date).intervals,[window(540,1170)]);
  assert.ok(result.exceptions.find(e=>e.from==="2026-12-25").unconfirmed);
  assert.throws(()=>read(event.replace("6.1.2027","5.1.2027")));
  assert.throws(()=>read("<p hidden>"+event+"</p>"));
  assert.throws(()=>read(event,opening.replace("19.30","16.30")));
  assert.throws(()=>read(event,opening+" Allasosasto on suljettu"));
  assert.ok(read("",opening,"2027-01-07T12:00:00Z").exceptions.every(e=>e.unconfirmed));
});

test("Vesihovi allows a missing holiday row only after it has elapsed",()=>{
  const pool=municipalAdditions.find(x=>x.id==="fi-loimaan-virkistysuimala-vesihovi");
  const normal="Aukioloajat ma 9.00-21.00 ti 6.00-21.00 ke 9.00-20.00 to 6.00-21.00 pe 9.00-21.00 la 11.00-16.30 * su 11.00-16.30** Sunnuntaiaukiolo voimassa 1.10.2026-31.3.2027 välisen ajan. Lipunmyynti sekä sisäänpääsy halliin loppuu tuntia ennen sulkemisaikaa. Virkistysuimala Vesihovi ja kuntosalit ovat suljettuina sunnuntaisin 30.9. saakka. Sunnuntaisin avoinna 4.10. alkaen.";
  const remaining="to 31.12.2026 suljetaan klo 14.00 pe 1.1.2027 suljettu ke 6.1.2027 suljettu pe 26.3.2027 suljettu ma 29.3.2027 suljettu";
  const read=(days,at=stamp)=>pool.parse(fixture("Aukioloajat ja hinnat - Vesihovi",pool.url,normal),{url:pool.url,checkedAt:at},pool.id,
    fixture("Poikkeusaukioloajat - Vesihovi",pool.extraUrl,days));
  const result=read(remaining);
  assert.equal(result.hours[0].validFrom,"2026-12-28");
  assert.deepEqual(result.exceptions.find(e=>e.from==="2026-12-31"&&e.kind==="entry").intervals,[window(360,780)]);
  assert.ok(result.exceptions.filter(e=>e.from==="2027-03-26"||e.from==="2027-03-29").every(e=>e.intervals.length===0));
  assert.throws(()=>read(remaining,"2026-12-27T12:00:00Z"));
  assert.throws(()=>read(remaining.replace("ke 6.1.2027 suljettu","")));
  assert.throws(()=>read(remaining+" ke 13.1. suljettu"));
  assert.throws(()=>read('<span style="display:none">'+remaining+'</span>'));
  const historical=read("21.12.-27.12.2026 suljettu "+remaining);
  assert.equal(historical.hours[0].validFrom,"2026-12-11");
});

test("USVA accepts only exact duplicated entry uncertainty from catalogue normalization",()=>{
  const review=winterSaunaReviews.find(x=>x.id==="fi-usva-spa-helsinki");
  const html="<title>Public spa</title><article>Opening Hours</article>";
  const pool=saunaHours({...review,proof:saunaDocument(html).digest});
  const result=pool.parse(html,source(pool),pool.id);
  const prior={...structuredClone(result),sources:{hours:source(pool)}};
  prior.exceptions.push(...prior.exceptions.map(({from,to})=>({from,to,kind:"entry",unconfirmed:true})));
  assert.equal(pool.ownsPrevious(prior,result,new Date(stamp)),true);
  prior.exceptions.at(-1).unconfirmed=false;
  prior.exceptions.at(-1).intervals=[window(600,900)];
  assert.equal(pool.ownsPrevious(prior,result,new Date(stamp)),false);
  assert.equal(pool.ownsPrevious({...prior,sources:{hours:{...source(pool),url:review.before}}},result,new Date(stamp)),false);
});

test("PikkuSaimaa migrates exactly its reviewed insecure legacy source and adds Epiphany",()=>{
  const spec=finnishYearEndEditions.find(x=>x.id==="fi-uimahalli-pikkusaimaa");
  const html="<title>Uimahalli - Savonlinna</title><article>Uimahalli PikkuSaimaa</article>";
  const pool=finnishYearEndPool({...spec,proof:winterDocument(html).digest});
  const result=pool.parse(html,source(pool),pool.id);
  assert.equal(result.hours[0].validFrom,"2026-12-31");
  assert.equal(result.hours[0].validTo,"2027-01-31");
  assert.deepEqual(result.exceptions.find(e=>e.from==="2027-01-06"&&e.kind==="swim").intervals,[window(660,1020)]);
  assert.deepEqual(result.exceptions.find(e=>e.from==="2027-01-06"&&e.kind==="entry").intervals,[window(660,990)]);
  assert.throws(()=>pool.parse(html, {...source(pool),url:spec.before},pool.id));
  assert.match(result.hours[0].notes.join(" "),/Lämmitysajat eivät ole altaan aukioloaikoja/u);
  assert.match(result.hours[0].notes.join(" "),/8.1. klo 8.45–11.15 varaavat ison altaan radat 5–6/u);
  const lastCurrent=structuredClone(result);lastCurrent.hours[0].notes=lastCurrent.hours[0].notes.slice(0,2);
  lastCurrent.holidays=[];lastCurrent.sources={hours:source(pool)};
  assert.equal(finnishPreviousProgramme(lastCurrent),spec.currentPrevious);
  assert.equal(pool.ownsPrevious(lastCurrent,result,new Date(stamp)),true);
  lastCurrent.hours[0].notes.push("Different current notice");
  assert.equal(pool.ownsPrevious(lastCurrent,result,new Date(stamp)),false);
  const prior={...structuredClone(result),holidays:[],sources:{hours:{url:spec.before,checkedAt:stamp}}};
  prior.hours.forEach(h=>{delete h.validFrom;delete h.validTo;h.notes=[];});
  prior.exceptions=["entry","swim"].map(kind=>({from:"2026-12-23",to:"2026-12-25",kind,intervals:[]}))
    .concat(["entry","swim"].map(kind=>({from:"2026-12-26",to:"2026-12-26",kind,unconfirmed:true})))
    .concat(["2026-12-31","2027-01-01","2027-01-06"].flatMap(from=>["entry","swim"].map(kind=>from==="2027-01-06"
      ?{from,to:from,kind,unconfirmed:true}:prior.exceptions.find(e=>e.from===from&&e.kind===kind))));
  assert.equal(finnishPreviousProgramme(prior),spec.previous);
  assert.equal(pool.ownsPrevious(prior,result,new Date(stamp)),true);
  prior.exceptions.at(-1).unconfirmed=false;
  assert.equal(pool.ownsPrevious(prior,result,new Date(stamp)),false);
});
