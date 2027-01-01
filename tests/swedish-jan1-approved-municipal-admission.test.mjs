import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  mariestad2027Protocol, mariestad2027Tariff, hultsfred2027Tariff, arjeplog2027Tariff,
  collectJan1ApprovedMunicipalAdmission, cachedJan1ApprovedMunicipalAdmission,
} from "../scripts/jan1-approved-municipal-admission.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const rules = JSON.parse(await readFile(new URL("../data/admission-sources.json", import.meta.url), "utf8"));
const rule = id => rules[id].find(r=>r.format==="jan1ApprovedMunicipal2027");
const vislandaPdf = "https://www.alvesta.se/wp-content/uploads/2026/10/Avgifter-och-priser-inom-kultur-och-fritidsforvaltningen-2027.pdf";
const reviewed = new Map([
  ["https://laholm.se/download/18.b6011261a29863017c3d4cc/1798558019199/LFS%202.17%20Hyror%20och%20avgifter%20inom%20kultur-%20och%20folkh%C3%A4lson%C3%A4mnden%202027%20-%20KF%20%C2%A7%20119,%202026-11-24.pdf", "67813e4e8eed309400274a685fc97679d440441513c3c5d4ea2dcc2ae436dba2"],
  ["https://www.asele.se/media/3lobnnc0/taxor-och-avgifter-2027-1.pdf", "223ede7d8cc940284ed17068a148d1a21e43cd557877a14ffae520298c257be4"],
  [mariestad2027Protocol, "87cef2cea738eccff7ff2c38e922a5bc0683e6c7c6685a11a7abe657f50842a5"],
  [mariestad2027Tariff, "7ab13d05b5b34c5247b02bae27bcd1831be4031286a28343b292fb7a5fb1bd2b"],
  [hultsfred2027Tariff, "4e985e409d968865c541d1ee9f3de3a1c109adb0a2a0e533506645b810389968"],
  [arjeplog2027Tariff, "509ecde89af687f92b1000df03ee42ebd9c1e4b3736d4791f690f3d93a957465"],
  [vislandaPdf, "6cf8a8f8b512726964b1f81dd976ffe6834088b533fab07255a8909c485be793"],
]);
const listing = url => '<a href="'+url+'">Taxor och avgifter 2027</a>';
const read = async (url,format) => {
  if (format==="bytes") return reviewed.get(url);
  assert.equal(url, "https://arjeplog.se/kommun-och-politik/ekonomi-och-budget/taxor-och-avgifter/");
  return listing(arjeplog2027Tariff);
};
const collect = (id, today="2027-01-01", reader=read) => collectJan1ApprovedMunicipalAdmission(rule(id),reader,today,x=>x);
test("Adopted Mariestad public single visit is shared only by the two exact named municipal venues", async()=>{
  const a=await collect("mariestads-badhus"), b=await collect("ekuddens-utebassanger");
  assert.deepEqual(a.prices,["Vuxen – 70 kr","Barn (6–17 år) – 35 kr","Barn (3–5 år) – 20 kr"]);
  assert.deepEqual(a.prices,b.prices);
  assert.match(a.terms[0],/gym och bastu/);
  assert.match(b.terms[0],/Heldagsbiljett/);
  assert.doesNotMatch(b.terms[0],/gym/);
  await assert.rejects(collect("mariestads-badhus","2027-01-01",async url=>url===mariestad2027Protocol?"changed":reviewed.get(url)),/changed/);
  assert.deepEqual(await collect("ekuddens-utebassanger","2026-12-31",async()=>assert.fail("out of period read")), {prices:[],terms:[]});
});
test("Virserum and Vislanda use the exact adopted venue-specific ordinary rows, not their neighboring municipal pools",async()=>{
  assert.deepEqual((await collect("virserums-badhus")).prices,["Vuxen – 64 kr","Ungdom – 33 kr","Familjebad (1 vuxen + 2 barn) – 105 kr","Familjebad (2 vuxna + 2 barn) – 159 kr"]);
  const v=await collect("vislandabadet");
  assert.equal(v.prices.length,5);
  assert.equal(v.prices[0],"Vuxen (18+) – 50 kr");
  assert.match(v.prices[4],/under 4 år med vuxen – gratis/);
  await assert.rejects(collectJan1ApprovedMunicipalAdmission({...rule("vislandabadet"),approvedMunicipalVenue:"virda-bad-och-sportcenter"},read,"2027-01-01",x=>x),/owner/);
  assert.deepEqual(await collect("virserums-badhus","2028-01-01"),{prices:[],terms:[]});
});
test("Arjeplog requires the replacement 2027 tariff still be advertised and exact, never stale document", async()=>{
  assert.deepEqual((await collect("arjeplogs-simhall")).prices,["Vuxna, per gång – 56 kr","Barn, per gång – 19 kr","Pensionärer, studerande - per gång – 35 kr"]);
  await assert.rejects(collect("arjeplogs-simhall","2027-01-01", async (url,format)=>format==="bytes"?reviewed.get(url):listing(arjeplog2027Tariff.replace("ver1","ver2"))),/withdrawn/);
  await assert.rejects(collect("arjeplogs-simhall","2027-01-01", async (url,format)=>format==="bytes"?"changed":listing(arjeplog2027Tariff)),/changed/);
});
test("Verified last-good cache keeps original timestamp and exact prices and expires after 23 hours and year rollover", async()=>{
  const id="virserums-badhus", r=rule(id),x=await collect(id);
  const old={title:r.title,url:r.url,scope:r.heading,checkedAt:"2027-01-01T00:00:00Z",...x};
  assert.equal(cachedJan1ApprovedMunicipalAdmission(id,r,old,"2027-01-01T22:59:00Z","2027-01-01"),old);
  assert.equal(cachedJan1ApprovedMunicipalAdmission(id,r,old,"2027-01-01T23:00:00Z","2027-01-02"),undefined);
  assert.equal(cachedJan1ApprovedMunicipalAdmission(id,r,{...old,prices:["Vuxen – 1 kr"]},"2027-01-01T01:00:00Z","2027-01-01"),undefined);
  assert.equal(cachedJan1ApprovedMunicipalAdmission("unrelated",r,old,"2027-01-01T01:00:00Z","2027-01-01"),undefined);
  assert.equal(cachedJan1ApprovedMunicipalAdmission(id,r,old,"2028-01-01T00:00:00Z","2028-01-01"),undefined);
  let sources=0;
  let f={id,name:"Virserum",sections:[{id}]};
  await refreshAdmission([f],{[id]:[r]},new Map([[id,{admission:[old]}]]),async()=>{sources++;throw Error("unexpected network");},async(_,run)=>run(),"2027-01-01T01:00:00Z","2027-01-01");
  assert.equal(sources,0);
  assert.equal(f.sections[0].admission[0].checkedAt,old.checkedAt);
  let errors=[];
  await refreshAdmission([{id:"wrong",name:"Wrong",sections:[{id}]}],{[id]:[r]},new Map(),async()=>assert.fail("wrong venue read"),async(_,run)=>{try{return await run()}catch(e){errors.push(e.message)}},"2027-01-01T01:00:00Z","2027-01-01");
  assert.match(errors[0],/Incorrect municipal/);
});

test("Åsele publishes its own adopted 2027 single-visit tariff without inferring an age for youth", async()=> {
  assert.deepEqual((await collect("asele-simhall")).prices, ["Vuxna – 70 kr", "Ungdomar – 45 kr", "Barn 0–5 år – gratis"]);
  assert.deepEqual(await collect("asele-simhall","2026-12-31"),{prices:[],terms:[]});
});

test("Laholm adopted new 2027 public outdoor pool tariffs only for Flammabadet and Veingebadet", async()=> {
  const a=await collect("flammabadet"), b=await collect("veingebadet");
  assert.deepEqual(a.prices, ["Barn och ungdom (2–19 år) – 30 kr", "Vuxen – 55 kr", "Pensionär – 45 kr", "Familj (max 2 vuxna och 3 barn) – 130 kr"]);
  assert.deepEqual(a,b);
  assert.deepEqual(await collect("veingebadet","2026-12-31"),{prices:[],terms:[]});
});

test("Ansia explicitly separates 2027 high and low season single visits from adjacent pass prices", async()=>{
  const {parseAnsia2027Admission}=await import("../scripts/jan1-seasonal-admission.mjs");
  const r=rules["ansia-badpark"][0];
  const html='<title>Priser</title><div class="wsite-section-elements"><h2 class="wsite-content-title">Priser 2027</h2><div class="paragraph">Alla som besöker Ansia Badpark betalar entréavgift.<br><br>Högsäsong 21 juni - 8 augusti<br>Barn 0-3 år gratis<br>Ungdom 4-17 år 80 kr<br>Vuxen från 18 år 90 kr<br><br>Lågsäsong 9 augusti - 15 augusti<br>Barn 0-3 år gratis<br>Ungdom 4-17 år 70 kr<br>Vuxen från 18 år 80 kr</div><div class="paragraph">Säsongskort 700 kr</div></div>';
  assert.deepEqual(parseAnsia2027Admission(html,r).prices, [
    "Högsäsong (21 juni–8 augusti): barn 0–3 år – gratis",
    "Högsäsong (21 juni–8 augusti): ungdom 4–17 år – 80 kr",
    "Högsäsong (21 juni–8 augusti): vuxen från 18 år – 90 kr",
    "Lågsäsong (9–15 augusti): barn 0–3 år – gratis",
    "Lågsäsong (9–15 augusti): ungdom 4–17 år – 70 kr",
    "Lågsäsong (9–15 augusti): vuxen från 18 år – 80 kr",
  ]);
  assert.throws(()=>parseAnsia2027Admission(html.replace("Priser 2027","Priser 2026"),r),/unique/);
  assert.throws(()=>parseAnsia2027Admission(html.replace("Vuxen från 18 år 90 kr","Säsongskort 90 kr"),r),/day admission/);
});

test("Säby council approved future reopening prices only from the 2027 column", async()=>{
  const {parseSaby2027Admission}=await import("../scripts/jan1-seasonal-admission.mjs");
  const r=rules["saby-sim-och-sporthall"][0];
  const html='<title>Beslut i kommunfullmäktige den 11 juni - Salems kommun</title><h2>Nya avgifter för Säby sim- och sporthall</h2><p>Kommunfullmäktige beslutade också om nya avgifter för Säby sim- och sporthall.</p><table><caption>Avgifter Säby sim- och sporthall</caption><tr><th>Avgift</th><th>år 2023</th><th>år 2027</th></tr><tr><td>Vuxen engångsentré</td><td>70 kr</td><td>80 kr</td></tr><tr><td>Barn/ungdom 4-14 år</td><td>30 kr</td><td>35 kr</td></tr><tr><td>Studerande/pensionär</td><td>--</td><td>60 kr</td></tr><tr><td>Årskort vuxen</td><td>1 800 kr</td><td>2 100 kr</td></tr><tr><td>Årskort studerande/pensionär</td><td>--</td><td>1 600 kr</td></tr></table>';
  const a=parseSaby2027Admission(html,r);
  assert.deepEqual(a.prices,["Vuxen engångsentré – 80 kr","Barn/ungdom 4-14 år – 35 kr","Studerande/pensionär – 60 kr"]);
  assert.match(a.terms[0],/åter öppnar efter renoveringen/);
  assert.throws(()=>parseSaby2027Admission(html.replace("år 2027","år 2026"),r),/year columns/);
});

test("Current Skurup and Värnamobadet day prices need exact public ownership and season caveat",async()=>{
  const {collectJan1CurrentPublicAdmission}=await import("../scripts/jan1-current-public-admission.mjs");
  const skurup=rules["skurups-friluftsbad"].at(-1), varnamo=rules.varnamobadet.at(-1);
  const documents=new Map([
    [skurup.url,'<title>Priser | Vattnets Hus Skurup</title><h1>Våra priser och säsongskort</h1><h1>Entrépriser</h1><div><h3>Dagsentré barn 0-2år</h3><h3>15kr</h3></div><div><h3>Dagsentré barn 3-17år</h3><h3>35kr</h3></div><div><h3>Dagsentré vuxen</h3><h3>55kr</h3></div><div><h3>Dagsentré bastu</h3><h3>35kr</h3></div>'],
    ["https://vattnetshusskurup.se/",'<p>Badet öppnar åter våren 2027</p><a href="/services/priser">Priser</a>'],
    ["https://www.skurup.se/uppleva-och-gora/idrott-motion-och-friluftsliv/friluftsbadet",'<p>Med start sommaren 2026 kommer Kunskapsporten driva Friluftsbadet. <a href="https://www.vattnetshusskurup.se/">Operatör</a></p>'],
    [varnamo.url,'<title>Priser – Värnamobadet</title><link rel="canonical" href="'+varnamo.url+'"><main><div><h2>Entrépriser</h2><h3>30 kr</h3><h3>Barn/ungdom 6-17 år</h3><p>Gratis för barn upp till 6 år.</p><h3>60 kr</h3><h3>Vuxen</h3><h3>40 kr</h3><h3>Pensionär</h3><p>Vi går på ålder +65 år gäller</p></div><div><h2>Säsongskort</h2><h3>600 kr</h3></div></main>'],
    ["https://varnamoss.web.sportadmin.se/sida/?ID=209494",'<p><a href="https://varnamobadet.se/oppettider/">Värnamobadet</a></p>'],
    ["https://varnamobadet.se/oppettider/",'<p>Värnamobadet drivs av Vidösternsimmets Ideella Förening och Värnamo Simsällskap.</p>'],
    ["https://varnamobadet.se/",'<p>Här hittar du aktuella öppettider, entrépriser och driftinformation.</p><a href="/priser/">Priser</a>'],
  ]);
  const read=async u=>documents.get(u);
  const a=await collectJan1CurrentPublicAdmission(skurup,read,"2027-01-01"),b=await collectJan1CurrentPublicAdmission(varnamo,read,"2027-01-01");
  assert.deepEqual(a.prices,["Barn 0–2 år – 15 kr","Barn 3–17 år – 35 kr","Vuxen – 55 kr"]);
  assert.deepEqual(b.prices,["Barn/ungdom 6–17 år – 30 kr","Vuxen – 60 kr","Pensionär – 40 kr"]);
  assert.match(a.terms[0],/kontrollera.*sommarsäsongen 2027/);
  assert.match(b.terms[0],/kontrollera.*sommarsäsongen 2027/);
  documents.set("https://vattnetshusskurup.se/","<p>Badet öppnar åter våren 2026</p>");
  await assert.rejects(collectJan1CurrentPublicAdmission(skurup,read,"2027-01-01"),/operator or current seasonal scope/);
  assert.deepEqual(await collectJan1CurrentPublicAdmission(varnamo,async()=>assert.fail("out of period"),"2028-01-01"),{prices:[],terms:[]});
});

test("Mark destination free admission remains exact two municipal venue identities with historical corroboration",async()=>{
  const {collectJan1CurrentPublicAdmission}=await import("../scripts/jan1-current-public-admission.mjs");
  const a=rules.backagardsbadet.at(-1),b=rules.kungabergsbadet.at(-1);
  const tariff="https://www.mark.se/download/18.cf923d919b86322bd5f38aa/1767777278137/Taxor%20och%20avgifter%20inom%20kultur-%20och%20fritidsomr%C3%A5det%202026.pdf";
  const docs=new Map([
    [a.url,'<title>Backagårdsbadet</title><h1>Backagårdsbadet Kinna</h1><div class="html-editor"><p>Fri entré.</p></div><a href="https://www.mark.se/">Marks kommun</a>'],
    [b.url,'<title>Kungabergsbadet</title><h1>Kungabergsbadet Fritsla</h1><div class="html-editor"><p>Fri entré.</p></div><a href="https://www.mark.se/">Marks kommun</a>'],
    ["https://www.mark.se/uppleva-och-gora/bad-idrott-och-friluftsliv/badplatser-och-utomhusbassanger",'<p>Backagårdsbadet i Kinna och Kungabergsbadet i Fritsla. Baden är alltid obemannade.</p><h2>Backagårdsbadet</h2><h2>Kungabergsbadet</h2>'],
    ["https://www.mark.se/uppleva-och-gora/bad-idrott-och-friluftsliv/taxor-och-avgifter-for-idrottsanlaggningar",'<a href="'+tariff+'">Taxor och avgifter</a>'],
    [tariff+"#page=13","b31b175600c54e0e8e5a7639bc5925380412ef636e9c28496cdbba638a009d4f"],
  ]);
  const collect=rule=>collectJan1CurrentPublicAdmission(rule,async u=>docs.get(u),"2027-01-01",x=>x);
  assert.deepEqual((await collect(a)).prices,["Fri entré"]);
  assert.deepEqual((await collect(b)).prices,["Fri entré"]);
  docs.set(b.url,docs.get(a.url));
  await assert.rejects(collect(b),/exact Mark/);
  docs.set(tariff+"#page=13","changed");
  await assert.rejects(collect(a),/corroborating tariff changed/);
});

test("Örkelljunga holiday combo is child bath, bowling and treat only, expires January 10",async()=>{
  const {parseOrkelljungaHolidayOffer}=await import("../scripts/jan1-seasonal-admission.mjs");
  const rule=rules["orkelljunga-simhall"].at(-1);
  const html='<title>Öppettider jul och nyår | simmotionbowling.se</title><link rel="canonical" href="'+rule.url+'"><h1>Öppettider Jul & Nyår 2026/2027</h1><p>Lovbiljetten</p><p>Köp vår lovbiljett där det ingår entré bad barn, 1 serie bowling och en valfri smoothie/milkshake eller mjukglass från ordinarie meny. Du kan göra allt samma dag eller dela upp det på olika dagar under lovet. Gäller 28 december - 10 januari. Pris 80 kr.</p>';
  const a=parseOrkelljungaHolidayOffer(html,rule);
  assert.match(a.prices[0],/Lovbiljett barn.*bowling.*80 kr/);
  assert.match(a.terms[0],/Inte ordinarie badentré/);
  assert.throws(()=>parseOrkelljungaHolidayOffer(html.replace("2026/2027","2025/2026"),rule),/edition/);
  let sources=0;
  let f={id:"orkelljunga-simhall",name:"Örkelljunga",sections:[{id:"orkelljunga-simhall"}]};
  await refreshAdmission([f],{[f.id]:[rule]},new Map(),async()=>{sources++;throw Error("unexpected network");},async(_,run)=>run(),"2027-01-11T00:01:00Z","2027-01-11");
  assert.equal(sources,0);
  assert.deepEqual(f.sections[0].admission[0].prices,[]);
});

test("Skepparholmen breakfast package validates exact advertised booking calendar, not ordinary spa price",async()=>{
  const {collectSkepparholmenBreakfastOffer}=await import("../scripts/jan1-seasonal-admission.mjs");
  const r=rules["skepparholmen-nacka-spa"].at(-1);
  const html='<title>Breakfast & spa – Skepparholmen Nacka</title><link rel="canonical" href="'+r.url+'"><p>januari 2027</p><div><h1>Breakfast & spa</h1><div>tre timmars ljuvlig avkoppling i vårt spa mellan kl. 09:00 och 12:00. Badrock, tofflor och handduk? Självklart ingår det. Generös frukostbuffé. Vardagar kl. 07:00-10:00. Helger eller röda dagar kl. 08:00-11:00 - Spa entré kl 9-12:00 Pris: från 430kr per person.</div></div><div>Välj datum</div>';
  const listing='<title>Dag- & Kvällsspa – Skepparholmen Nacka</title><a href="'+r.url+'"><h2>Breakfast & spa</h2></a>';
  const read=async u=>u===r.url?html:listing;
  const result=await collectSkepparholmenBreakfastOffer(r,read,"2027-01-01");
  assert.match(result.prices[0],/frukostbuffé.*från 430 kr\/person/);
  assert.match(result.terms[0],/Inte pris för enbart spaentré/);
  await assert.rejects(collectSkepparholmenBreakfastOffer(r,async u=>u===r.url?html.replace("januari 2027","januari 2026"):listing,"2027-01-01"),/bookable package/);
  await assert.rejects(collectSkepparholmenBreakfastOffer(r,async u=>u===r.url?html:listing.replace(r.url,"https://other.invalid"),"2027-01-01"),/bookable package/);
});
