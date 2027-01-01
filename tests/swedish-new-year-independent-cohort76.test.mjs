import test from "node:test";
import assert from "node:assert/strict";
import admissions from "../data/admission-sources.json" with {type:"json"};
import {refreshAdmission} from "../scripts/admission.mjs";
import {collectVerifiedSwedishFilters} from "../scripts/swedish-verified-visitor-filters.mjs";
import {parseTosselilla2027Admission} from "../scripts/tosselilla-2027-admission.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";

const stamp="2027-01-02T00:00:00Z",today="2027-01-02";
const soft=async(_,fn)=>{try{return await fn()}catch{return undefined}};
const fixture=id=>({id,sections:[{id,amenities:{gym:{available:null}},visit:{notes:[],links:[]}}]});
const html=(url,title,content,canonical=true)=>'<title>'+title+'</title>'+(canonical?'<link rel="canonical" href="'+url+'">':'')+'<main>'+content+'</main>';
const k="https://kallan.kub.se/serviceutbud/",l="https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/utomhusidrott";
const lund=(url)=>html(url,"Utomhusidrott",'<h1>Utomhusidrott</h1><div class="sv-text-portlet-content"><h3>Utegym i Lund</h3><h3>Södra Sandby</h3><p>Utegym vid friluftsbadet.</p><h3>Veberöd</h3><p>Utegym som ligger intill det upplysta motionsspåret vid scoutgården och friluftsbadet. Gymmet har armhävningsstänger, sit up-ramp i tre höjder, låg barr och redskap för marklyft.</p></div>');
const gymCases=[
 ["kallan-hotell-spa",k,u=>html(u,"Serviceutbud | Källan Hotel Spa & Konferens",'<div class="elementor-widget-container"><p><strong>GYM</strong></p><p>Träna under din vistelse. Använd vårt mini gym med bland annat fria vikter, löpband och yogamattor. Öppet dygnet runt för boende gäster.</p></div>'),"Öppet dygnet runt för boende gäster"],
 ["amals-simhall","https://www.motionscentercd.se/text1_13.html",u=>html(u,"Välkommen! - MCD Motionscenter",'<p>Välkommen till Motionscenter CD AB där du hittar allt under samma tak!</p><p>Med ett nätverk profesionella och erfarna instruktörer möter vi dagens behov och trender för att vara ett företag ledande inom träning och friskvård. Vi finns här för råd och stöd, gällande personliga program, genomgångar i vattnet, gymmet, kondition samt stretch program.</p><p>Efter träningen kan det vara skönt med dusch och bastu och till det använder du simhallens omklädning, om det inte står någon annan hänvisning i receptionen gällande ombyte. Dina värdesaker och kläder förvarar du i skåpen i omklädningsrummen, som du låser med hänglås. Man kan köpa detta i simhallen eller medtag eget.</p>'),"simhallens omklädning"],
 ["strandangsbadet","https://www.kalix.se/Uppleva/Strandangsbadet/utegym",u=>html(u,"Utegym | Kalix Kommun",'<h1>Utegym</h1><p>Utegymmet på baksidan om Strandängsbadet, alldeles intill Kalix älv.</p><p>Utegymmet består av ett antal olika stationer och maskinerna är tillgänglighetsanpassade för att så många som möjligt ska kunna nyttja gymmet.</p>'),"baksidan om Strandängsbadet"],
 ["ljungbyheds-friluftsbad","https://www.klippan.se/uppleva--gora/idrott--fritid/fritidsanlaggningar/utomhusanlaggningar",u=>html(u,"Utomhusanläggningar | Klippans kommun",'<h1>Utomhusanläggningar</h1><ul><li>I Ljungbyhed finns ett utegym på Ljungbyheds friluftsbad som kan användas året runt.</li></ul>'),"på Ljungbyheds friluftsbad"],
 ["sandbybadet",l,lund,"Utegym vid friluftsbadet."],
 ["veberodsbadet",l,lund,"vid scoutgården och friluftsbadet."],
 ["sydpoolen-saxnas","https://kcsaxnas.se/traning/utegymmet",u=>html(u,"Utegymmet",'<h1>Utegymmet</h1><p>På norra fältet, vid fotbollsplanen, hittar du vårt utegym – en perfekt plats för dig som vill hålla igång under semestern.</p><p>Oavsett om du vill starta dagen med ett pass i solen eller avsluta med styrka i kvällsluften är vårt utegym öppet för dig – när du vill, helt kostnadsfritt för alla våra gäster.</p>'),"kostnadsfritt för alla våra gäster"],
 ["vita-sandars-poolbad","https://vitasandarscamping.se/aktiviteter/utegym-och-lekplatser/",u=>html(u,"Utegym och lekplatser I Aktiviteter I Vita Sandars Camping",'<h1>Utegym och lekplatser</h1><p>För dig som vill träna även under semestern finns möjligheten att röra på sig utomhus. Ett utegym gör det enkelt att träna styrka och rörlighet i den friska luften, samtidigt som du har naturen och Vänern nära.</p><p>Vita Sandars Camping är en familjecamping där det alltid finns något att göra. Förutom lekplatser och utegym finns flera andra aktiviteter på området, till exempel äventyrsgolf, trampbilar och bad vid Vänern eller i poolen.</p>'),"bad vid Vänern eller i poolen"],
 ["dafto-resort-poolomrade","https://www.dafto.se/gora/semester-med-aktiviteter",u=>html(u,"Semester på Västkusten med barn | Aktiviteter | Daftö",'<h1>Semester full av aktiviteter på Västkusten</h1><p>Vi har ett härligt utegym som passar dem flesta. Kicka igång dagen med att träna och önskar du en gruppträningsinstruktör så fixar vi en instruktör som genomför passet.</p>'),"ett härligt utegym"]
];
test("Named municipal and local operator gym evidence is exact, scoped and never transfers to another bath",async()=>{
 for(const [id,url,make,proof] of gymCases){
   const input=fixture(id),read=body=>async(u)=>{if(u!==url)throw Error("offline");return body;};
   const result=await collectVerifiedSwedishFilters(input,undefined,stamp,read(make(url)),soft,today);
   assert.deepEqual(result.sections[0].amenities.gym,{available:true,source:{url,checkedAt:stamp}},id);
   for(const bad of [make(url).replace(proof,"something else"),make("https://foreign.test/")]){
     assert.equal((await collectVerifiedSwedishFilters(input,undefined,stamp,read(bad),soft,today)).sections[0].amenities.gym.available,null,id);
   }
   assert.deepEqual(await collectVerifiedSwedishFilters(fixture("unrelated"),undefined,stamp,read(make(url)),soft,today),fixture("unrelated"));
 }
 const swapped=lund(l).replace("<h3>Södra Sandby</h3>","<h3>Dalby</h3>");
 assert.equal((await collectVerifiedSwedishFilters(fixture("sandbybadet"),undefined,stamp,async()=>swapped,soft,today)).sections[0].amenities.gym.available,null);
});
test("Pite Havsbad's indoor gym evidence does not mark the separate outdoor pool",async()=>{
 const u="https://pitehavsbad.se/en/vinter/",body=html(u,"Vinter - Pite Havsbad",'<h2>Facility</h2><p>At our facility you&#39;ll find a tropical water park, activity center, indoor- and outdoor gym, padel courts, playgrounds, restaurants, spa, conference rooms and a wide range of activities.</p>');
 const f=fixture("pite-havsbad");f.sections.push(fixture("pite-havsbad-utomhuspool").sections[0]);
 const result=await collectVerifiedSwedishFilters(f,undefined,stamp,async()=>body,soft,today);
 assert.equal(result.sections[0].amenities.gym.available,true);
 assert.deepEqual(result.sections[1],f.sections[1]);
});
test("Gustavsvik camping gym is an independently reviewed outdoor sibling, never the indoor gym",async()=>{
 const r=swedishAmenityReviews.find(r=>r.sectionId==="gustavsvik-sommarbadet"&&r.key==="gym"),body=html(r.url,"Campsite activities in Örebro | First Camp Gustavsvik",'<h1>Activities</h1><p>'+r.proof+'</p>');
 const reviewed={...r,digest:swedishAmenityArticle(body,r.url).digest};
 const section={id:r.sectionId,name:r.destination[3],address:r.destination[4],environment:r.destination[5],reservationOnly:r.destination[6],website:r.website,amenities:{gym:{available:null}}};
 const sibling={...section,id:"gustavsvik",environment:"indoor",amenities:{gym:{available:true}}};
 const f={id:r.facilityId,name:r.destination[0],operator:r.destination[1],municipalityCode:r.destination[2],sections:[sibling,section]};
 await reviewedFilterArticles([reviewed],swedishAmenityArticle,"swedishAmenities").refreshSweden([f],new Map(),async()=>body,soft,stamp,today);
 assert.deepEqual(f.sections[0],sibling);
 assert.equal(f.sections[1].amenities.gym.available,true);
 assert.equal(f.sections[1].amenities.gym.source.url,r.url);
});

const card=(season,date,rows)=>'<div class="ticket"><div class="ticket-header clearfix"><p class="ticket-title">'+season+'<span class="date">'+date+'</span></p></div>'+rows.map(([label,price,info])=>'<div class="list-row"><span class="label">'+label+'</span>'+(info?'<span class="info">'+info+'</span>':'')+'<span class="list-content">'+price+'</span></div>').join('')+'</div>';
const common=[["Barn &lt; 100 cm","Gratis","?Mätning sker med skor på"],["Seniorbiljett &gt; 60 år","235 kr","?60 år eller äldre"],["Rullstolsburen","235 kr","?Ledsagare med giltigt ledsagarintyg går in gratis."]];
const two="?Andra besöket inom 3 dagar. Biljett köps samtidigt med första besöket.";
const toss=(year="2027")=>'<head><title>Biljetter & priser - Tosselilla</title><link rel="canonical" href="https://tosselilla.se/biljetter-priser/"></head><body><div class="ticket-container gap">'+card("Premiärhelg på Tosselilla","5–6 juni "+year,[["Entré (1 dag)","315 kr"],["Entré (2 dagar)","—",two],...common])+card("Lågsäsong","8–23 juni "+year,[["Entré vardag (1 dag)","315 kr"],["Entré helg (1 dag)","365 kr"],["Entré (2 dagar)","415 kr",two],...common])+card("Högsäsong","29 juni–22 augusti "+year,[["Entré (1 dag)","415 kr"],["Entré (2 dagar)","515 kr",two],...common])+'</div><p>Köp biljett online Vid biljettköp på plats i parken tillkommer en administrativ avgift på 100 kr utöver biljettpriset. Det finns endast ett ytterst begränsat antal att köpa på plats. Vill du vara säker på att få biljett så boka online.</p><p>Fria åk i attraktionerna I entrébiljetten till Tosselilla ingår alla attraktioner och aktiviteter, utom Gokart som har en avgift på 50 kr per åk. Allt annat är helt fritt och du kan bada, åka och leka så mycket du vill.</p></body>';
test("Tosselilla has separate complete annual seasonal tariffs, exact conditions and no old-date or mixed-tier inference",()=>{
 const rule=admissions["tosselilla-vattenlandet"][0],actual=parseTosselilla2027Admission(toss(),rule);
 assert.equal(actual.prices.length,9);
 assert(actual.prices.includes("Högsäsong (29 juni–22 augusti 2027) – Entré (1 dag) – 415 kr"));
 assert(actual.prices.includes("Lågsäsong (8–23 juni 2027) – Entré helg (1 dag) – 365 kr"));
 assert(actual.prices.includes("Barn under 100 cm (med skor) – Gratis"));
 assert(actual.terms.some(line=>line.includes("avgift på 100 kr")));
 for(const bad of [toss("2026"),toss().replace("365 kr","—"),toss().replace("60 år eller äldre","65 år eller äldre"),toss().replace('https://tosselilla.se/biljetter-priser/','https://foreign.test/'),toss().replace("Högsäsong","Lågsäsong"),toss().replace("315 kr","315 kr/månad"),toss().replace('class="ticket"','class="ticket" hidden')]){
  assert.throws(()=>parseTosselilla2027Admission(bad,rule));
 }
});

const parkCard=(label,amount,description)=>'<div class="my-2 flex flex-col items-center justify-center gap-1"><span>'+amount+' kr</span> <span>'+label+'</span> <span>'+description+'</span></div>';
const leksand=year=>html("https://leksandsommarland.se/biljetter/","Biljetter & priser "+year+" | Leksand Sommarland",'<h1>Biljetter & Priser</h1><p>Biljettförsäljningen inför sommaren '+year+' öppnar i maj.</p>'+[
 ["Årskort","1 850","Besök oss så många gånger du vill under sommaren."],["Dagsbiljett","495","För dig som vill tillbringa en hel dag hos oss på Sommarland."],["2-dagarsbiljett","875","För dig som vill ha lite mer tid på Sommarland."],["Seniorbiljett 65+","345","Dagsbiljett för dig som fyllt 65 år."],["2-dagarsbiljett senior 65+","495","Två dagar på Sommarland för dig som fyllt 65 år."],["Duokort","1 225","Ta med en vän till Sommarland under våra öppetdagar i juni och augusti."]
 ].map(c=>parkCard(...c)).join(''));
const product=(url,title,heading,year,details,information,amount)=>html(url,title,'<h1>'+heading+'</h1><p>'+year+'</p><ul><li>'+details+'</li></ul><p>'+information+'</p><label>'+title+'<p>'+amount+' kr/st</p></label>');
test("Current Leksand tariff and Furuvik/Skara annual products remain season-scoped without unsupported general day fees",async()=>{
 const items=[
  ["leksand-sommarland",admissions["leksand-sommarland"][0],leksand("2027"),6],
  ["furuviks-aventyrspool",admissions["furuviks-aventyrspool"].at(-1),product("https://www.furuvik.se/furuvikskortet","Furuvikskortet","Furuvikskortet 2027 ✨","Furuvikskortet gäller från 3 år och uppåt.","Fri tillgång till vårt plaskande vattenland 💦","Fri entré till parken varje öppetdag under sommarsäsongen 2027 🎟️","1 195"),1],
  ["skara-sommarland-vattenpark",admissions["skara-sommarland-vattenpark"][0],product("https://www.sommarland.se/biljetter/sommarlandskortet","Sommarlandskortet","Sommarlandskortet ☀️","Beställ Sommarlandskortet idag och gör dig redo för gränslöst med bad och många åk i alla våra attraktioner under säsongen 2027!","Obegränsad tillgång till Skandinaviens största vattenpark 💦","Obs! Barn under 1 meter går in gratis i parken.","1 399"),1]
 ];
 for(const [id,rule,body,count] of items){
   const f=fixture(id);
   await refreshAdmission([f],{[id]:[rule]},new Map(),async()=>body,soft,stamp,today);
   assert.equal(f.sections[0].admission?.[0]?.prices.length,count,id);
   const older=fixture(id);
   await refreshAdmission([older],{[id]:[rule]},new Map(),async()=>body.replaceAll("2027","2026"),soft,stamp,today);
   assert.equal(older.sections[0].admission?.[0]?.prices.length??0,0,id);
   const expired=fixture(id);
   await refreshAdmission([expired],{[id]:[rule]},new Map(),async()=>body,soft,"2028-01-01T00:00:00Z","2028-01-01");
   assert.equal(expired.sections[0].admission?.[0]?.prices.length??0,0,id);
 }
});
