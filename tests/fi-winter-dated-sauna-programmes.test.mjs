import test from "node:test";
import assert from "node:assert/strict";
import {saunaHours,saunaDocument,saunaTimetableKey} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {satamakonttoriCurrentPool} from "../scripts/fi-satamakonttori-current-hours.mjs";
const now="2026-12-31T10:00:00Z";
const doc=copy=>`<html><head><title>Winter sauna</title></head><body><main>${copy}</main></body></html>`;
const main=doc("<p>Reviewed public sauna</p>"),extra=doc("<p>Reviewed timetable</p>");
const route=id=>{const r=saunaReviews.find(r=>r.id===id);assert.ok(r);return saunaHours({...r,proof:saunaDocument(main).digest,...(r.supplement&&{supplement:{...r.supplement,proof:saunaDocument(extra).digest}})});};
const read=r=>r.parse(main,{url:r.url,checkedAt:now},r.id,extra);
test("Sinetän winter break and residence/work restrictions remain separate from private hire",()=>{
  const result=read(route("fi-sinetan-saunahuone-rovaniemi"));
  assert.equal(result.hours[0].validTo,"2027-01-10");
  assert.deepEqual(result.hours[0].week,Array.from({length:7},()=>[]));
  assert.deepEqual(result.hours[1].week[0],[{start:1170,end:1260,restricted:true,note:"Rovaniemellä tai lähikunnissa asuville tai työskenteleville"}]);
  assert.match(result.hours[1].label,/Miesten/);
  assert.match(result.hours[2].label,/Naisten/);
  assert.equal(result.hours[2].validTo,"2027-04-27");
});
test("Kiulu's public principal sauna is not falsely open during restaurant winter closure",()=>{
  const result=read(route("fi-paasauna-ahtari"));
  assert.deepEqual(result.hours[0].week,Array.from({length:7},()=>[]));
  assert.equal(result.hours[0].validTo,"2027-02-28");
  assert.match(result.hours[0].notes[0],/yksityistilaisuuksia voi tiedustella/);
});
test("Lempeä new winter hours and ski-holiday extension are sauna-specific and bounded",()=>{
  const result=read(route("fi-saunakeskus-lempea-sulkava"));
  assert.deepEqual(result.exceptions.find(e=>e.from==="2026-12-31").intervals,[{start:900,end:1140}]);
  assert.equal(result.hours[1].validFrom,"2027-01-07");
  assert.deepEqual(result.hours[1].week[3],[{start:900,end:1200}]);
  assert.deepEqual(result.hours[1].week[1],[]);
  assert.equal(result.hours[1].validTo,"2027-02-21");
  assert.equal(result.hours[2].validFrom,"2027-02-22");
  assert.deepEqual(result.hours[2].week[1],[{start:900,end:1200}]);
  assert.equal(result.hours[2].validTo,"2027-03-14");
});
test("Kinkamon exact next monthly session is not an unverified repeating schedule",()=>{
  const result=read(route("fi-kinkamon-pirtin-savusauna-keuruu"));
  assert.deepEqual(result.hours[0].week,Array(7).fill(null));
  assert.equal(result.hours[0].validTo,"2027-01-16");
  assert.deepEqual(result.exceptions,[{from:"2027-01-16",to:"2027-01-16",kind:"swim",intervals:[{start:960,end:1200}]}]);
});
test("Satamakonttori's exact municipal dates require linked hidden rows and independent holiday proofs",()=>{
  const home=doc('<aside class="single-event-page__infobox--upcoming-events"><ul><li class="is-extra" hidden>16.01.2027 kello 12:00 – 17:00</li><li class="is-extra" hidden>17.01.2027 kello 16:00 – 20:00</li></ul><button class="single-event-page__infobox-show-more" aria-expanded="false">Näytä lisää</button></aside>');
  const candle=doc("Candle sauna"),epiphany=doc("Epiphany sauna");
  const p={main:saunaDocument(home).digest,dec:saunaDocument(extra).digest,candle:saunaDocument(candle).digest,epiphany:saunaDocument(epiphany).digest};
  const r=satamakonttoriCurrentPool(p),source={url:r.url,checkedAt:now};
  const result=r.parse(home,source,r.id,{dec:extra,candle,epiphany});
  assert.equal(result.exceptions.length,10);
  assert.equal(result.exceptions.find(e=>e.from==="2026-12-31"),undefined);
  assert.equal(result.hoursSupplement.url,r.extraUrl);
  assert.match(r.extraUrl,/kynttilasauna/);
  const dec="https://www.kemi.fi/tapahtumat/satamakonttorin-saunan-yleinen-vuoro-joulukuu-2026/";
  const oldSection={...structuredClone(result),id:r.id,name:"Satamakonttorin sauna",
    environment:"mixed",website:"https://satamakonttori.com/in-english/",
    sources:{hours:source,hoursSupplement:{url:dec,checkedAt:now}}};
  oldSection.exceptions.unshift({from:"2026-12-31",to:"2026-12-31",kind:"swim",intervals:[{start:780,end:1020}],source:{url:dec,checkedAt:now}});
  const facility={id:r.id,municipalityCode:"240",sections:[oldSection]};
  assert.equal(saunaTimetableKey(oldSection),"d5e8c92d57c0d66b682d22cf7e1b10c42c767e13eccca4f5e48cd72431d3709b");
  assert.ok(r.matches(facility,oldSection));
  assert.ok(r.ownsPrevious(oldSection,result,now));
  oldSection.exceptions[0].intervals[0].end=1080;
  assert.equal(r.matches(facility,oldSection),false);
  assert.deepEqual(result.exceptions.find(e=>e.from==="2027-01-16").intervals,[{start:720,end:1020}]);
  assert.ok(result.exceptions.find(e=>e.from==="2027-01-03").source.url.includes("kynttilasauna"));
  assert.throws(()=>r.parse(home.replace("17.01.2027 kello 16:00","17.01.2027 kello 15:00"),source,r.id,{dec:extra,candle,epiphany}));
  assert.throws(()=>r.parse(home,source,r.id,{dec:extra,candle,epiphany:doc("Changed")}));
});
test("Rusutjärvi publishes changing-room hours, not unrestricted water access or adjacent rental sauna hours",()=>{
  const result=read(route("fi-rusutjarven-talviuintipaikka-tuusula"));
  assert.deepEqual(result.hours[0].week,Array.from({length:7},()=>[{start:480,end:1260}]));
  assert.equal(result.hours[0].facilityOnly,true);
  assert.equal(result.hours[0].validTo,"2027-04-30");
  assert.match(result.hours[0].notes[0],/ei suihkua eikä saunaa/);
  assert.deepEqual(result.exceptions,[]);
});
test("Ykslammi operator confirms a holiday break and one new-year organised event, not every subsequent Thursday",()=>{
  const result=read(route("fi-ykslammin-talviuimapaikka-hausjarvi"));
  assert.deepEqual(result.hours[0].week,Array.from({length:7},()=>[]));
  assert.equal(result.hours[0].facilityOnly,true);
  assert.equal(result.hours[0].validTo,"2027-01-06");
  assert.equal(result.hours[1].validTo,"2027-01-07");
  assert.deepEqual(result.exceptions,[{from:"2027-01-07",to:"2027-01-07",kind:"swim",intervals:[{start:1020,end:1200}]}]);
});
test("Hollola public winter water entry is twenty-four-hour, not a walk-in sauna timetable",()=>{
  const result=read(route("fi-rantasaunan-talviuintipaikka-hollola"));
  assert.deepEqual(result.hours[0].week,Array.from({length:7},()=>[{start:0,end:1440}]));
  assert.equal(result.hours[0].facilityOnly,undefined);
  assert.match(result.hours[0].notes[0],/sauna vain erillisellä varauksella/);
  assert.deepEqual(result.exceptions,[]);
});
test("Sahanlampi all-day paid changing access is not a water opening programme",()=>{
  const result=read(route("fi-sahanlammen-talviuintipaikka"));
  assert.deepEqual(result.hours[0].week,Array.from({length:7},()=>[{start:0,end:1440}]));
  assert.equal(result.hours[0].facilityOnly,true);
  assert.match(result.hours[0].label,/kausikoodilla/);
  assert.deepEqual(result.exceptions,[]);
});
test("Palaisten explicit New Year closure only affects the named public sauna programme",()=>{
  const result=read(route("fi-palaisten-sauna-marttila"));
  assert.deepEqual(result.hours[0].week[1],[{start:900,end:1200}]);
  assert.deepEqual(result.hours[0].week[4],[{start:900,end:1200}]);
  assert.equal(result.hours[0].facilityOnly,undefined);
  assert.deepEqual(result.hours[1].week,Array(7).fill(null));
  assert.deepEqual(result.exceptions,[{from:"2027-01-01",to:"2027-01-01",kind:"swim",label:"Yleiset saunavuorot",intervals:[]}]);
});
test("Kairosmaja winter public lake sauna and dip extends to April, not smoke sauna or guessed holidays",()=>{
  const result=read(route("fi-kairosmaja-sauna-pelkosenniemi"));
  assert.equal(result.hours[0].validTo,"2027-04-18");
  assert.deepEqual(result.hours[0].week,[[],[{start:1020,end:1140}],[{start:1020,end:1140}],[{start:1020,end:1140}],[],[{start:1020,end:1140}],[]]);
  assert.equal(result.hours[0].facilityOnly,undefined);
  assert.match(result.hours[0].notes[0],/Savusaunan yleisövuorot talvitauolla/);
  assert.ok(result.exceptions.some(x=>x.from==="2026-12-31"&&x.unconfirmed));
});
test("Niemi-Kapee public bookable sessions use six exact dates and never invent a weekly opening",()=>{
  const result=read(route("fi-niemi-kapeen-savusauna-tampere"));
  assert.deepEqual(result.hours[0].week,Array(7).fill(null));
  assert.equal(result.hours[0].validTo,"2027-02-14");
  assert.deepEqual(result.exceptions.map(x=>x.from),["2027-01-03","2027-01-06","2027-01-10","2027-01-17","2027-01-31","2027-02-14"]);
  for(const x of result.exceptions)assert.deepEqual(x.intervals,[{start:960,end:1170,restricted:true,note:"Varaus vaaditaan",publicBookable:true}]);
});
test("Nummilampi has no current organised winter swim but private rental remains available",()=>{
  const result=read(route("fi-nummilammen-sauna-rusko"));
  assert.deepEqual(result.hours[0].week,Array.from({length:7},()=>[]));
  assert.equal(result.hours[0].facilityOnly,true);
  assert.match(result.hours[0].notes[0],/normaalisti vuokrattavissa omaan käyttöön/);
});
test("Veeranranta New Year's Eve remains separate from the nine published spring sessions",()=>{
  const result=read(route("fi-veeranrannan-avantouintisauna"));
  assert.deepEqual(result.hours[0].week,Array(7).fill(null));
  assert.equal(result.hours[0].validTo,"2026-12-31");
  assert.deepEqual(result.exceptions[0],{from:"2026-12-31",to:"2026-12-31",kind:"swim",intervals:[{start:1200,end:1320}]});
  const spring=result.hours[1];
  assert.equal(spring.validFrom,"2027-01-14");
  assert.equal(spring.validTo,"2027-04-30");
  assert.deepEqual(spring.week,Array(7).fill(null));
  assert.match(spring.source.url,/luontoretkeilijat\.sporttisaitti\.com/u);
  assert.match(spring.notes[0],/hintoa ei ole vahvistettu|hintoja ei ole vahvistettu/u);
  const dated=result.exceptions.slice(1);
  assert.deepEqual(dated.map(x=>x.from),["2027-01-14","2027-01-28","2027-02-11","2027-02-25","2027-03-11","2027-03-25","2027-04-08","2027-04-22","2027-04-30"]);
  assert(dated.every(x=>x.label===spring.label && x.kind==="swim" &&
    x.intervals[0].start===1020 && x.intervals[0].end===1200));
  assert(result.hours.find(x=>x.kind==="entry").week.every(x=>x===null));
  assert.throws(()=>route("fi-veeranrannan-avantouintisauna").parse(main,{url:route("fi-veeranrannan-avantouintisauna").url,checkedAt:now},
    "fi-veeranrannan-avantouintisauna",doc("Different programme")));
});

test("Tervanokka no longer publishes a sauna clock: exact changing time requires winter swimming pass",()=>{
  const result=read(route("fi-tervanokan-sauna"));
  assert.deepEqual(result.hours[0].week,Array(7).fill(null));
  assert.equal(result.hours[0].facilityOnly,undefined);
  assert.deepEqual(result.hours[1].week,Array.from({length:7},()=>[{start:360,end:1290}]));
  assert.equal(result.hours[1].facilityOnly,true);
  assert.equal(result.hours[1].validTo,"2027-04-30");
  assert.match(result.hours[1].notes[0],/ei saunan vuoroja/);
});
test("Arctic Forest public spa booking window preserves winter minimum age and day-visitor scope",()=>{
  const result=read(route("fi-arctic-forest-spa-rovaniemi"));
  assert.deepEqual(result.hours[0].week[0],[{start:720,end:1200,restricted:true,note:"Varaus vaaditaan; vähintään 14 v.",publicBookable:true}]);
  assert.match(result.hours[0].notes[0],/ilman majoitusta/);
  assert.match(result.hours[0].notes[0],/tarkista vapaa aloitusaika/);
});
test("Linnakallio preserves exact holiday public sauna dates, approximate normal end and one explicit closure",()=>{
  const result=read(route("fi-savusauna-alavieska"));
  assert.deepEqual(result.hours[0].week[2],[{start:1050,end:1230}]);
  assert.match(result.hours[0].notes[0],/noin klo 20.30/);
  assert.deepEqual(result.exceptions.find(x=>x.from==="2026-12-31").intervals,[{start:960,end:1140}]);
  assert.deepEqual(result.exceptions.find(x=>x.from==="2027-01-04").intervals,[]);
  assert.deepEqual(result.exceptions.find(x=>x.from==="2027-01-05").intervals,[{start:1050,end:1230}]);
  assert.ok(result.exceptions.find(x=>x.from==="2027-01-05").source.url.includes("joulunajan-yleisosavusaunavuorot"));
});
test("Olkkola separates ordinary women's, mixed and men's sessions from the multi-sauna New Year event",()=>{
  const result=read(route("fi-olkkolan-rantasauna-savitaipale"));
  assert.deepEqual(result.hours[0].week[2],[{start:990,end:1080,restricted:true,note:"Naisten vuoro"},{start:1080,end:1170},{start:1170,end:1260,restricted:true,note:"Miesten vuoro"}]);
  assert.equal(result.hours[1].validTo,"2026-12-31");
  assert.deepEqual(result.exceptions.find(x=>x.from==="2026-12-31"),{from:"2026-12-31",to:"2026-12-31",kind:"swim",label:"Uudenvuodenaaton saunamaailma",intervals:[{start:900,end:1080}]});
  assert.ok(result.exceptions.some(x=>x.from==="2027-01-06"&&x.unconfirmed));
});
test("BASE public daily spa separates family and adult-only booking windows",()=>{
  const result=read(route("fi-base-eat-heat-kuusamo"));
  assert.deepEqual(result.hours[0].week[0],[{start:720,end:1080,restricted:true,note:"Varaus vaaditaan; yli 6-v. alaikäiset huoltajan seurassa",publicBookable:true},{start:1080,end:1320,restricted:true,note:"Varaus vaaditaan; vain aikuisille",publicBookable:true}]);
  assert.match(result.hours[0].notes[0],/viimeinen varattava aloitusaika klo 16/);
  assert.ok(result.exceptions.every(e=>e.unconfirmed));
  const adapter=route("fi-base-eat-heat-kuusamo");
  assert.throws(()=>adapter.parse(main+"<p>Closed</p>",{url:adapter.url,checkedAt:now},adapter.id));

});
test("Vitören always accessible sauna is not a staffed or safe-water opening promise",()=>{
  const result=read(route("fi-sauna-vitoren-parainen"));
  assert.deepEqual(result.hours[0].week,Array.from({length:7},()=>[{start:0,end:1440}]));
  assert.equal(result.hours[0].facilityOnly,true);
  assert.match(result.hours[0].notes[0],/ei takaa saunan lämpöä/);
});
test("Solvalla Lux event has exact bookable days without guessed weekly times",()=>{
  const result=read(route("fi-solvallan-rantasaunat"));
  assert.deepEqual(result.hours[0].week,Array(7).fill(null));
  assert.deepEqual(result.exceptions.map(e=>e.from),["2027-02-05","2027-02-06"]);
  assert.deepEqual(result.exceptions[0].intervals,[{start:900,end:1260,restricted:true,note:"Varaus vaaditaan",publicBookable:true}]);
  assert.deepEqual(result.exceptions[1].intervals,[{start:720,end:1260,restricted:true,note:"Varaus vaaditaan",publicBookable:true}]);
});
test("Muukonsaari operator confirms winter rental sauna closure, no inferred swimming or ferry reopening",()=>{
  const result=read(route("fi-muukonsaaren-sauna-lappeenranta"));
  assert.deepEqual(result.hours[0].week,Array.from({length:7},()=>[]));
  assert.equal(result.hours[0].facilityOnly,true);
  assert.equal(result.hours[0].validTo,"2027-04-30");
  assert.match(result.hours[0].notes[0],/uintilaituri on rikkoutunut/);
  assert.match(result.hours[0].notes[0],/tarkka avauspäivä vahvistamatta/);
});
test("FLOU winter public sauna and swimming have explicit New Year windows, independent of meals",()=>{
  const result=read(route("fi-saunaravintola-flou-tampere"));
  assert.deepEqual(result.hours[0].week[1],[{start:480,end:720},{start:960,end:1320}]);
  assert.deepEqual(result.hours[0].week[6],[{start:480,end:1320}]);
  assert.deepEqual(result.exceptions.find(x=>x.from==="2027-01-01").intervals,[{start:480,end:720},{start:960,end:1320}]);
  assert.ok(result.exceptions.some(x=>x.from==="2027-01-06"&&x.unconfirmed));
});
test("Mukkula exact seasonal closure ends Jan10 without guessing public reopening or ordinary hours",()=>{
  const result=read(route("fi-mukkulan-kartanon-rantasaunat"));
  assert.equal(result.hours[0].validTo,"2027-01-10");
  assert.deepEqual(result.hours[0].week,Array.from({length:7},()=>[]));
  assert.equal(result.hours[1].validFrom,"2027-01-11");
  assert.deepEqual(result.hours[1].week,Array(7).fill(null));
  assert.match(result.hours[1].notes[0],/Yksityisvuoroja voi tiedustella erikseen/);
});
test("Saunatemppeli current operator week retains Jan12 closure, confirmed New Year eve and Wed morning",()=>{
  const adapter=route("fi-saunatemppeli-tampere"),result=read(adapter);
  assert.deepEqual(result.hours[0].week[0],[{start:1020,end:1260}]);
  assert.deepEqual(result.hours[0].week[6],[{start:900,end:1260}]);
  assert.deepEqual(result.hours[1].week[2],[{start:480,end:600}]);
  assert.deepEqual(result.exceptions.find(x=>x.from==="2026-12-31").intervals,[{start:1020,end:1260}]);
  assert.deepEqual(result.exceptions.find(x=>x.from==="2027-01-12").intervals,[]);
  assert.ok(result.exceptions.some(x=>x.from==="2027-01-01"&&x.unconfirmed));
  assert.throws(()=>adapter.parse(main+"<p>Closed</p>",{url:adapter.url,checkedAt:now},adapter.id));
});

test("Mustan Sauna separates 24-hour changing access from public sauna and uncertain holiday water",()=>{
  const result=read(route("fi-mustan-sauna-raahe"));
  assert.deepEqual(result.hours[0].week[0],[{start:960,end:1320}]);
  assert.equal(result.hours[0].facilityOnly,undefined);
  assert.deepEqual(result.hours[1].week,Array(7).fill([{start:0,end:1440}]));
  assert.equal(result.hours[1].facilityOnly,true);
  assert.ok(result.exceptions.every(e=>e.label==="Talvikauden yleinen saunavuoro"&&e.unconfirmed));
  assert.equal(result.exceptions.length,3);
});
test("Laguuni separates mandatory public sauna reservation from season-pass swim and unknown one-off access",()=>{
  const result=read(route("fi-laguuni-keilaniemi"));
  assert.deepEqual(result.hours[0].week[0],[{start:900,end:1320,restricted:true,note:"Varaus vaaditaan",publicBookable:true}]);
  assert.deepEqual(result.hours[1].week[0],[{start:360,end:1320,restricted:true,note:"Kausikortilla"}]);
  assert.deepEqual(result.hours[2].week,Array(7).fill(null));
  assert.equal(result.hours[0].validTo,"2027-04-11");
  const dec31=result.exceptions.filter(e=>e.from==="2026-12-31");
  assert.deepEqual(dec31[0].intervals,[{start:630,end:1140,restricted:true,note:"Varaus vaaditaan",publicBookable:true}]);
  assert.equal(dec31[1].unconfirmed,true);
  assert.match(dec31[1].label,/kausikortilla/);
});

test("Satamakonttori January 2 edition retires only elapsed New Year appointment and preserves all nine remaining dates",()=>{
  const texts=["07.01.2027 kello 17:00 – 19:00","09.01.2027 kello 12:00 – 17:00","10.01.2027 kello 16:00 – 20:00","15.01.2027 kello 17:00 – 21:00","16.01.2027 kello 12:00 – 17:00","17.01.2027 kello 16:00 – 20:00"];
  const button='<button class="single-event-page__infobox-show-more" aria-expanded="false">Näytä lisää</button>';
  const list=rows=>doc('<aside class="single-event-page__infobox--upcoming-events"><ul>'+rows+'</ul>'+button+'</aside>');
  const home=list(texts.map((text,i)=>i===5?'<li class="is-extra" hidden>'+text+'</li>':'<li>'+text+'</li>').join(""));
  const old=list('<li class="is-extra" hidden>'+texts[4]+'</li><li class="is-extra" hidden>'+texts[5]+'</li>');
  const candle=doc("Candle sauna"),epiphany=doc("Epiphany sauna");
  const p={main:saunaDocument(old).digest,currentMain:saunaDocument(home).digest,candle:saunaDocument(candle).digest,epiphany:saunaDocument(epiphany).digest};
  const r=satamakonttoriCurrentPool(p), previousSource={url:r.url,checkedAt:"2027-01-01T10:00:00Z"},source={url:r.url,checkedAt:"2027-01-02T10:00:00Z"};
  const previous=r.parse(old,previousSource,r.id,{candle,epiphany}),result=r.parse(home,source,r.id,{candle,epiphany});
  assert.equal(saunaTimetableKey(previous),"d8cbdd0f7796f62577eaefcbb7ee1a712c6ba196fa54da29ae8d10e7ea1a41d9");
  assert.deepEqual(result.exceptions.map(({source:_source,...rest})=>rest),previous.exceptions.filter(row=>row.from!=="2027-01-01").map(({source:_source,...rest})=>rest));
  assert.equal(result.exceptions.length,9);
  const oldSection={...previous,sources:{hours:previousSource,hoursSupplement:previous.hoursSupplement}};
  assert.ok(r.ownsPrevious(oldSection,result,source.checkedAt));
  assert.throws(()=>r.parse(home.replace("17.01.2027 kello 16:00","17.01.2027 kello 15:00"),source,r.id,{candle,epiphany}));
  assert.throws(()=>r.parse(old,source,r.id,{candle,epiphany}));
});

test("Nummilammen current exact recheck preserves private hire and no ordinary shifts",()=>{
  const review=saunaReviews.find(r=>r.id==="fi-nummilammen-sauna-rusko");
  const next=doc("<p>Reviewed no public programme; private hire remains available</p>");
  const pool=saunaHours({...review,proof:saunaDocument(main).digest,january2Proof:saunaDocument(next).digest});
  const old=pool.parse(main,{url:pool.url,checkedAt:now},pool.id);
  const source={url:pool.url,checkedAt:"2027-01-02T05:52:00Z"};
  const result=pool.parse(next,source,pool.id);
  assert.equal(saunaTimetableKey(old),saunaTimetableKey(result));
  assert.ok(result.hours[0].week.every(day=>day.length===0));
  assert.throws(()=>pool.parse(next,{...source,checkedAt:now},pool.id));
  assert.throws(()=>pool.parse(next.replace("no public","daily public"),source,pool.id));
});

test("Sahanlampi current changing access review is exact and not a water schedule",()=>{
  const review=saunaReviews.find(r=>r.id==="fi-sahanlammen-talviuintipaikka");
  const next=doc("<p>Reviewed current changing access, code required</p>");
  const pool=saunaHours({...review,proof:saunaDocument(main).digest,january2Proof:saunaDocument(next).digest});
  const old=pool.parse(main,{url:pool.url,checkedAt:now},pool.id);
  const source={url:pool.url,checkedAt:"2027-01-02T06:12:00Z"};
  const result=pool.parse(next,source,pool.id);
  assert.equal(saunaTimetableKey(old),saunaTimetableKey(result));
  assert.equal(result.hours[0].facilityOnly,true);
  assert.throws(()=>pool.parse(next,{...source,checkedAt:now},pool.id));
  assert.throws(()=>pool.parse(next.replace("code required","no code"),source,pool.id));
});
