import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {refreshAdmission} from "../scripts/admission.mjs";
import {collectSenseSpaPublicAdmission,collectSkistarPublicDayAdmission} from "../scripts/swedish-resort-public-products.mjs";
import {collectSimrishamn2027Admission} from "../scripts/simrishamn-adopted-2027-admission.mjs";
import {collectJan1ApprovedMunicipalAdmission} from "../scripts/jan1-approved-municipal-admission.mjs";
const today="2027-01-01",stamp=today+"T03:00:00Z";
const page=(url,title,body,extra="")=>'<html><head><link rel="canonical" href="'+url+'"><title>'+title+'</title>'+extra+'</head><body>'+body+'</body></html>';
const attempt=async(_,fn)=>{try{return await fn()}catch{return undefined}};
const refresh=async(id,r,html)=>{
  const s={id};await refreshAdmission([{id,name:id,sections:[s]}],{[id]:[r]},new Map(),async()=>html,attempt,stamp,today);
  return s.admission?.[0]?.prices??[];
};

test("Newly published Framnäs and Holjebadet rates require their own current 2027 markers and exact entrance rows",async()=>{
 const fram=rules.framnasbadet.at(-1),fr='<div id="svid12_991a3e31808d91d909c532"><p>Kontantfritt</p><p>Pris 2027</p><p>Entré<br>Vuxna från 20 år 75:-</p><p>Ungdomar 10-19 år 39:-</p><p>Barn 3-9 år 26:-</p><p>Barn 0–2 år Gratis</p><p>Årskort</p><p>Vuxna från 20 år 2331:-</p></div>';
 assert.deepEqual(await refresh("framnasbadet",fram,fr),["Vuxna från 20 år 75:-","Ungdomar 10-19 år 39:-","Barn 3-9 år 26:-","Barn 0–2 år Gratis"]);
 assert.deepEqual(await refresh("framnasbadet",fram,fr.replace("Pris 2027","Pris 2026")),[]);
 const holje=rules.holjebadet.at(-1),ho='<main><p>Här hittar ni Holjebadets taxor för 2027.</p><h3>Entrépriser för bad</h3><ul><li>Vuxen 18 år - 80 kr</li><li>Pensionär 65 år - 45 kr</li><li>Ungdom 10–17 år - 55 kr</li><li>Barn 1–9 år - 45 kr</li><li>Barn 0-1 år - 0 kr</li></ul><h3>Entrépriser för bad och gym</h3><li>Vuxen 18 år - 110 kr</li></main>';
 assert.deepEqual(await refresh("holjebadet",holje,ho),["Vuxen 18 år - 80 kr","Pensionär 65 år - 45 kr","Ungdom 10–17 år - 55 kr","Barn 1–9 år - 45 kr","Barn 0-1 år - 0 kr"]);
 assert.deepEqual(await refresh("holjebadet",holje,ho.replace("2027","2026")),[]);
});
test("Källan public external day-guest price requires the exact official rendered page and prebooking",async()=>{
 const r=rules["kallan-hotell-spa"].at(-1),h=page(r.url,"Spa i Norsjö - Källan Hotell | Källan Hotell",'<h1>AVKOPPLING &amp; VÄLBEFINNANDE</h1><section><p>Daggäster är välkomna med förbokning via vår hemsida. Pris från 145 kr/person, barn upp till 6 år halva priset. Öppettider för daggäster: 13:00-18:00</p></section>');
 assert.deepEqual(await refresh("kallan-hotell-spa",r,h),["Pris från 145 kr/person, barn upp till 6 år halva priset. Öppettider för daggäster: 13:00-18:00"]);
 assert.deepEqual(await refresh("kallan-hotell-spa",r,h.replace("Daggäster är välkomna","Hotellgäster är välkomna")),[]);
 assert.deepEqual(await refresh("kallan-hotell-spa",r,h.replace(r.url,"https://other.invalid/")),[]);
});

test("Sense public external minimum price is verified by matching operator metadata and parent/venue identity",async()=>{
 const r=rules["sense-spa-lulea"][0],parent="https://hhgroup.se/en/sense-spa",hotel="https://www.strawberry.se/spa/sverige/lulea/sense-spa/";
 const business='<script type="application/ld+json">'+JSON.stringify({"@type":"DaySpa",name:"Sense Spa",url:r.url,address:{addressLocality:"Luleå"}})+'</script>';
 const desc="2 timmars dagspa i Luleå från 195 kr för hotellgäster och 395 kr för externa gäster. 3 bastur, uppvärmd relaxpool och relaxlounge på Clarion Hotel Sense.";
 const owner=page(r.url,"Sense Spa Luleå | Dagspa med relaxpool, bastur och lounge","",business+'<meta name="description" content="'+desc+'"><meta property="og:description" content="'+desc+'">');
 const parentPage=page(parent,"Sense Spa","",business),hotelPage=page(hotel,"Sense Spa","<p>Sense Spa erbjuder spadagspaket för externa gäster. Vi har en åldersgräns på 12 år i vårt spa.</p>");
 const read=(u)=>u===r.url?owner:u===parent?parentPage:hotelPage;
 assert.deepEqual((await collectSenseSpaPublicAdmission(r,read)).prices,["Externa gäster, två timmars dagspa – från 395 kr"]);
 await assert.rejects(collectSenseSpaPublicAdmission(r,async u=>u===r.url?owner.replace("395 kr för externa","295 kr för externa"):read(u)),/proof/);
 await assert.rejects(collectSenseSpaPublicAdmission(r,async u=>u===parent?parentPage.replace("Luleå","Umeå"):read(u)),/proof/);
});

const skistarCatalogue="https://www.skistar.com/sv/boka-online/Events?r=1";
const experium="https://www.skistar.com/sv/experium/aventyrsbad-surf/aventyrsbad/";
const frost="https://www.skistar.com/sv/boende/hotel-lodge/skistar-lodge-hundfjallet/frost-pool-sauna/";
const frostAccess=frost+"frost-spa-access/";
const link=(id,text)=>'<a href="https://www.skistar.com/sv/boka-online/Events/?r=1&amp;e='+id+'">'+text+'</a>';
const item=(id,name,area,place,price,short)=>({I:id,Dn:name,Ri:1,Rn:"Sälen",Ai:area,Mp:place,A:true,Cu:"SEK",Fp:price,Short:short,Da:[{D:"2027-01-02"}]});
const exp=item("11231134_43827","Experium Äventyrsbad",1052,"Lindvallen",256,"På Experium äventyrsbad i Lindvallen väntar ett vattenäventyr");
const frostDay=item("11231134_43467","Frost Spa access",1023,"SkiStar Lodge Hundfjället",239,"Mellan 10-19 är det full aktivitet");
const frostEven=item("11231134_53412","Frost Spa access (16+ år)",1023,"SkiStar Lodge Hundfjället",239,"På kvällen lugnar vi ner tempot något, med en åldersgräns på 16 år");
const catalogue=(rows=[exp,frostDay,frostEven],start=today)=>page(skistarCatalogue,"Boka aktivitet – Sälen – SkiStar",'<div id="events-container"></div><script>events.run('+JSON.stringify({Fp:start+"T00:00:00",Lp:"2027-06-27T00:00:00",Sr:rows})+', document.getElementById(\'events-container\'));</script>');
test("SkiStar public ordinary from-price is bound to the exact active venue product and current catalogue date range",async()=>{
 const r=rules["experium-aventyrsbad"].find(x=>x.format==="skistarPublicDay"),rf=rules["frost-spa-hundfjallet"][0];
 const read=(cat=catalogue())=>async u=>u===skistarCatalogue?cat:u===experium?page(experium,"Experium Äventyrsbad i Sälen | För hela familjen",link(exp.I,"Boka äventyrsbad")):u===frostAccess?page(frostAccess,"Frost Spa Access på Frost Spa",link(frostDay.I,"Boka Frost Spa Access (Öppnas i nytt fönster)")):page(frost,"Frost Spa på SkiStar Lodge Hundfjället","<main>16+</main>");
 assert.deepEqual((await collectSkistarPublicDayAdmission(r,read(),today)).prices,["Äventyrsbad – från 256 kr"]);
 assert.deepEqual((await collectSkistarPublicDayAdmission(rf,read(),today)).prices,["Frost Spa Access, två timmar (dagtid) – från 239 kr","Frost Spa Access, två timmar (kväll, 16+) – från 239 kr"]);
 await assert.rejects(collectSkistarPublicDayAdmission(r,read(catalogue([exp],"2026-12-31")),today),/Stale/);
 await assert.rejects(collectSkistarPublicDayAdmission(r,read(catalogue([{...exp,Ai:1023}])),today),/exact/);
 await assert.rejects(collectSkistarPublicDayAdmission(rf,read(catalogue([frostDay,{...frostEven,Da:[]}])),today),/exact/);
 await assert.rejects(collectSkistarPublicDayAdmission(r,read(catalogue([{...exp,Cu:"EUR"}])),today),/exact/);
});

test("Valbo adopted offer is a summer pass only, requiring explicit venue corroboration",async()=>{
 const r=rules["valbobadet-utomhus"].at(-1),docs=new Map([
   ["https://meetingsplus.gavle.se/committees/kultur-och-fritidsnamnden/mote-2026-09-22/protocol/protokoll-kfn-2026-09-22pdf?downloadMode=open","dd69f696a9b441a8975757a43c7960f00359670a9de5e722600eea54f652f797"],
   [r.url.replace("#page=6",""),"9060999f082a6f90b32758f71785e616c07a63f6fee0bbf396bf6689c81870f3"],
   ["https://www.gavle.se/kultur-och-fritid/natur-och-friluftsliv/bad-i-gavle/valbobadet/valkommen-till-valbobadets-utomhusbad/","<h1>Välkommen till Valbobadets utomhusbad</h1><h2>Sommarbadkort – bada hela sommaren!</h2><p>Sommarbadkortet är giltigt mellan juni och augusti.</p>"]
 ]);
 const a=await collectJan1ApprovedMunicipalAdmission(r,async u=>docs.get(u),today,x=>x);
 assert.deepEqual(a.prices,["Vuxen – 1 020 kr","12–20 år, student och pensionär – 765 kr","7–11 år – 440 kr"]);
 assert.match(a.terms.join(" "),/inte engångsentré.*engångsentré specifikt.*inte bekräftats/);
 await assert.rejects(collectJan1ApprovedMunicipalAdmission(r,async u=>u.includes("valkommen-till")?"<h1>Other pool</h1>":docs.get(u),today,x=>x),/corroborated/);
});

test("Simrishamn's officially adopted 2027 tariff is scoped to the current accordion and municipal operation, not association fees",async()=>{
 const indoor=rules["korsavads-simhall"].at(-1),id="container-90128178-36fc-42b5-a663-8fee18ed8d85";
 const fields=(outdoor)=>[
  ["Entré vuxen över 19 år",outdoor?70:80],["Entré barn/ungdom "+(outdoor?"4–18":"4-18")+" år",50],["Entré barn "+(outdoor?"0–3":"0-3")+" år",0],
  [(outdoor?"Senior":"Entré senior")+" (från 65 år)",60],["Familjebiljett, 3 personer varav max 1 vuxen",150],
  ["Familjebiljett, 4 personer"+(outdoor?",":"")+" varav max 2 vuxna",outdoor?200:220],["Familjebiljett, 5 personer"+(outdoor?",":"")+" varav max 2 vuxna",outdoor?230:270]
 ];
 const table=(outdoor)=>'<table><tr><th></th><th>Bidragsberättigade föreningar Kostnad 2027</th><th>Privatpersoner, företag, övriga föreningar Kostnad 2027</th></tr><tr><td>'+(outdoor?"Maximalt belopp på engångsbesök på badanläggning. Entré uttages vid ett tillfälle per dag.*":"Entré uttages vid ett tillfälle per dag")+'</td><td></td><td></td></tr>'+fields(outdoor).map(([name,value])=>'<tr><td>'+name+'</td><td>-</td><td>'+value+' kronor</td></tr>').join("")+'</table>';
 const doc=page(indoor.url,"Taxor",'<h1>Taxor</h1><div class="sv-script-portlet"><h2 class="ws-collapsebox" data-containerid="'+id+'"><a href="#'+id+'" data-env-collapse="" aria-controls="'+id+'">Taxor idrotts- och fritidsanläggningar 2027</a></h2><span id="'+id+'"></span></div><div class="env-collapse"><div><h3>Korsavads simhall</h3>'+table(false)+'</div><div><h3>Friluftsbad (utomhussäsong)</h3>'+table(true)+'</div><p>*Avser verksamhet i kommunal regi. Föreningsdriven verksamhet genom avtal beslutar själv om avgiftsuttag under förutsättning at angivet maxbelopp ej överskrids.</p><p>Taxan är antagen i kultur- och fritidsnämnden 2026-09-23 samt i kommunfullmäktige 2026-11-30.</p></div>');
 const read=(html=doc)=>async u=>{assert.equal(u,indoor.url);return html;};
 const a=await collectSimrishamn2027Admission(indoor,read(),today);
 assert.equal(a.prices[0],"Vuxen över 19 år – 80 kr");
 assert.equal(rules["korsavads-simhall"][0].validTo,"2026-12-31");
 const site="https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad";
 const venues=page(site,"Friluftsbad",'<main><h1>Friluftsbad</h1><p>Tobisviksbadet är öppet under sommarsäsongen. Tobisvägen 1, Simrishamn.</p><p>Hammenhögsbadet är vanligtvis öppet under sommarsäsongen. Flisens väg 9, 276 50 Hammenhög.</p><p>Sankt Olofs IF sköter Sankt Olofsbadet.</p></main>');
 const outdoorRead=(html=doc,where=venues)=>async u=>{assert.ok([indoor.url,site].includes(u));return u===site?where:html;};
 for(const venue of ["tobisviksbadet","hammenhogsbadet"]){
   const rule=rules[venue].at(-1);
   const v=await collectSimrishamn2027Admission(rule,outdoorRead(),today);
   assert.deepEqual(v.prices,["Vuxen över 19 år – högst 70 kr","Barn/ungdom 4–18 år – högst 50 kr","Barn 0–3 år – högst 0 kr","Senior (från 65 år) – högst 60 kr","Familj (3 personer, högst 1 vuxen) – högst 150 kr","Familj (4 personer, högst 2 vuxna) – högst 200 kr","Familj (5 personer, högst 2 vuxna) – högst 230 kr"]);
   assert.match(v.terms.join(" "),/inte bekräftade kassapriser/);
   if(venue==="hammenhogsbadet")assert.match(v.terms.join(" "),/inte att öppning 2027 har bekräftats/);
   assert.deepEqual(await collectSimrishamn2027Admission(rule,()=>assert.fail("outdoor review expired"),"2027-06-01"),{prices:[],terms:[]});
   await assert.rejects(collectSimrishamn2027Admission(rule,outdoorRead(doc,venues.replace("Tobisvägen 1","Tobisvägen 2")),today),/scope/);
   await assert.rejects(collectSimrishamn2027Admission(rule,outdoorRead(doc.replace("Föreningsdriven verksamhet genom avtal beslutar själv om avgiftsuttag under förutsättning at angivet maxbelopp ej överskrids.","")),today),/scope/);
 }
 assert.ok(!(rules["sankt-olofsbadet"]??[]).some(r=>r.format==="simrishamn2027"));
 await assert.rejects(collectSimrishamn2027Admission({...rules["tobisviksbadet"].at(-1),simrishamnVenue:"sankt-olofsbadet"},outdoorRead(),today),/Unexpected/);
 await assert.rejects(collectSimrishamn2027Admission(indoor,read(doc.replace(" kommunfullmäktige 2026-11-30."," kommunfullmäktige 2025-11-30.")),today),/edition/);
 await assert.rejects(collectSimrishamn2027Admission(indoor,read(doc.replace("Entré uttages vid ett tillfälle per dag","Maximalt belopp på engångsbesök")),today),/table/);
});

test("Alléhallen common published bath admission is attached to the seasonal outdoor pool without inventing a separate summer price",async()=>{
 const {collectAllehallenOutdoorDay}=await import("../scripts/allehallen-outdoor-admission.mjs");
 const r=rules["allehallen-utomhuspool"].at(-1),bathUrl="https://www.hallsberg.se/kultur-och-fritid/allehallens-simhall-och-gym/badet.html";
 const bath=page(bathUrl,"Badet",'<h1>Badet</h1><a href="'+r.url+'">Se öppettider och priser</a><h2>Badets bassänger</h2><h3>Utomhuspoolen</h3><p>Vår utomhuspool är öppen under sommaren.</p><p>Alla som besöker badet, oavsett om du ska bada eller inte, ska betala inträde samt vara omklädd till badkläder.</p>');
 const price=page(r.url,"Öppettider och priser",'<h1>Öppettider och priser</h1><p>Barn 0-6 år badar gratis.</p><table><caption>Priser, badet</caption><tr><th>Typ</th><th>Vuxen</th><th>Barn 7 - 17 år</th><th>Pensionär</th></tr><tr><td>Bad</td><td>80 kr</td><td>65 kr</td><td>65 kr</td></tr><tr><td>Bad för 1 vuxen och högst 3 barn</td><td>195 kr</td><td>-</td><td>-</td></tr><tr><td>Bad för 2 vuxna och högst 3 barn</td><td>275 kr</td><td>-</td><td>-</td></tr></table>');
 const read=(b=bath,p=price)=>async u=>u===r.url?p:b;
 const a=await collectAllehallenOutdoorDay(r,read());
 assert.deepEqual(a.prices,["Vuxen – 80 kr","Barn 7–17 år – 65 kr","Pensionär – 65 kr","Barn 0–6 år – gratis","1 vuxen och högst 3 barn – 195 kr","2 vuxna och högst 3 barn – 275 kr"]);
 assert.match(a.terms[0],/ingen separat utebadstaxa/);
 await assert.rejects(collectAllehallenOutdoorDay(r,read(bath.replace("Utomhuspoolen","Inomhuspoolen"))),/scope/);
 await assert.rejects(collectAllehallenOutdoorDay(r,read(bath,price.replace("Barn 0-6 år badar gratis.","Barn 0–6 år får ej bada."))),/child/);
});
