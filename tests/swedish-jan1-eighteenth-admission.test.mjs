import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {collectJan1CurrentPublicAdmission} from "../scripts/jan1-current-public-admission.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";

const today="2027-01-01",stamp=today+"T06:58:00Z";
const page=(url,title,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+url+'"></head><body>'+body+'</body></html>';
const attempt=async(_,fn)=>{try{return await fn()}catch{return undefined;}};

const nattaro=rules["nattaro-servicehus-bastu"][0],
  sauna="https://nattaro.se/aktiviteter/basta-pa-var-o/";
const harbour=page(nattaro.url,"Gästhamn - Nåttarö - Det enkla livet",`
  <h5>Gästhamnen med el och servicehus är stängt för säsongen</h5>
  <p>Anmäl ankomsten till vårt hamnkontor, beläget precis vid hamnen. I anslutning till hamnen ligger servicebyggnaden (till vänster om Krogen och Sixtens bodega). Här finner ni toaletter, duschar och bastu.</p>
  <p>Bastu bokas separat á 400 kr / 1,5 timme. Bokas via expeditionen.</p>`);
const saunaPage=page(sauna,"Basta på Nåttarö - Nåttarö - Det enkla livet",`
  <p>Vår ena bastu ligger i servicehuset med närhet till gästhamnen och Sixtens Bodega och möjlighet för bad i havet. Här ryms 10-15 personer.</p>
  <p>Bastun vid servicehuset bokas via expeditionen:</p><p>Bastun i stugbyn kan bokas direkt via hemsidan.</p>`);
const readN=(h=harbour,s=saunaPage)=>async u=>{assert.ok([nattaro.url,sauna].includes(u));return u===nattaro.url?h:s;};

test("Nåttarö only confirms servicehus separate 1.5-hour booking, never the sibling sauna or ordinary admission",async()=>{
 const a=await collectJan1CurrentPublicAdmission(nattaro,readN(),today);
 assert.deepEqual(a.prices,["Bastu 1,5 timme – 400 kr"]);
 assert.match(a.terms.join(" "),/inte stugbyn eller badentré.*stängd för säsongen/u);
 assert.deepEqual((await collectJan1CurrentPublicAdmission(nattaro,readN(harbour.replace("400 kr","450 kr")),today)).prices,["Bastu 1,5 timme – 450 kr"]);
 for(const h of [harbour.replace("1,5 timme","1 timme"),harbour.replace("Bastu bokas separat","Dagsentré"),harbour.replace(nattaro.url,"https://other.invalid"),harbour.replace("400 kr","0 kr"),harbour.replace("<p>Bastu bokas separat","<p hidden>Bastu bokas separat")]){
   await assert.rejects(collectJan1CurrentPublicAdmission(nattaro,readN(h),today),/scope/u);
 }
 await assert.rejects(collectJan1CurrentPublicAdmission(nattaro,readN(harbour,saunaPage.replace("Bastun vid servicehuset bokas via expeditionen","Bastun i stugbyn bokas via expeditionen")),today),/scope/u);
 assert.deepEqual(await collectJan1CurrentPublicAdmission(nattaro,readN(),"2028-01-01"),{prices:[],terms:[]});
 const wrong={id:"nattaro-stugby-bastu"},right={id:"nattaro-servicehus-bastu"};
 await refreshAdmission([{id:wrong.id,sections:[wrong]},{id:right.id,sections:[right]}],{[wrong.id]:[nattaro],[right.id]:[nattaro]},new Map(),readN(),attempt,stamp,today);
 assert.ok(!wrong.admission?.length);
 assert.deepEqual(right.admission[0].prices,a.prices);
});

const svartso=rules["norra-svartso-bastu"][0],owner="https://www.svartsonorra.se/boka-var-bastu/";
const partner=page(svartso.url,"Bastu vid Norra Svartsös strand",`
 <h1>Bastu vid Norra Svartsös strand</h1>
 <p>Vid Norra Svartsös strand kan ni varva bastuvärme med ett uppfriskande dopp i skärgården. Den eluppvärmda bastun ligger cirka 100 meter från Svartsö Skärgårdshotell &amp; Vandrarhem och bara 10 meter från stranden, med utsikt över fjärden och solnedgången.</p>
 <p>Bastun rymmer upp till 10 personer. I förrummet finns en sitthörna, omklädningsdel, dusch och wc. Närheten till vattnet gör det enkelt att kombinera bastubadet med ett dopp året runt. Aktiviteten kan bokas även av er som inte övernattar på anläggningen.</p>
 <p>Bastun bokas per timme. Grupppriserna är 400 kr för 1–4 personer, 600 kr för 5–6 personer, 800 kr för 7–8 personer och 1 000 kr för 9–10 personer. För en längre vistelse bokas fler timmar.</p>
 <p>Mötesplats: Bastun vid Norra Svartsö ångbåtsbrygga, cirka 100 meter från anläggningen och 10 meter från stranden.</p>`);
const ownerPage=page(owner,"BOKA VÅR BASTU – SVARTSÖ",`
 <h1>Boka bastu</h1><h3>Bastun är eluppvärmd och rymmer max 10 personer. Du behöver inte vara gäst hos oss för att boka bastun. Bastun ligger vid Norra Svartsö ångbåtsbrygga.</h3>
 <p>Vi samarbetar med Evarto för smidig bokning av fest och konferens. Läs mer hos <a href="https://evarto.se/">Evarto</a></p>`);
const readS=(s=partner,o=ownerPage)=>async u=>{assert.ok([svartso.url,owner].includes(u));return u===svartso.url?s:o;};

test("Norra Svartsö partner listing must identify the exact sauna, external group access, hourly tiers and operator partnership",async()=>{
 const a=await collectJan1CurrentPublicAdmission(svartso,readS(),today);
 assert.deepEqual(a.prices,["1–4 personer, 1 timme – 400 kr","5–6 personer, 1 timme – 600 kr","7–8 personer, 1 timme – 800 kr","9–10 personer, 1 timme – 1 000 kr"]);
 assert.match(a.terms[0],/via operatörens samarbetspartner Evarto, inte per person eller allmän drop-in-entré/u);
 assert.equal((await collectJan1CurrentPublicAdmission(svartso,readS(partner.replace("400 kr","420 kr")),today)).prices[0],"1–4 personer, 1 timme – 420 kr");
 for(const s of [partner.replace("per timme","per person"),partner.replace("<p>Bastun bokas per timme","<p aria-hidden=true>Bastun bokas per timme"),partner.replace("9–10 personer","9–12 personer"),partner.replace("1 000 kr","1   000 krx"),partner.replace("Mötesplats: Bastun vid Norra Svartsö","Mötesplats: Bastun vid Södra Svartsö"),partner.replace(svartso.url,"https://other.invalid")]){
   await assert.rejects(collectJan1CurrentPublicAdmission(svartso,readS(s),today),/scope/u);
 }
 for(const o of [ownerPage.replace("https://evarto.se/","https://other.invalid/"),ownerPage.replace("Du behöver inte vara gäst","Du måste vara gäst"),ownerPage.replace("max 10","max 12")]){
   await assert.rejects(collectJan1CurrentPublicAdmission(svartso,readS(partner,o),today),/scope/u);
 }
 const wrong={id:svartso.currentPublicVenue};
 await refreshAdmission([{id:"another-facility",sections:[wrong]}],{[wrong.id]:[svartso]},new Map(),readS(),attempt,stamp,today);
 assert.ok(!wrong.admission?.length);
});

test("Voco explicitly retires only stale fixed-price and robe-included guidance while partial free-child and conflicting robe terms require official scope",async()=>{
 const {refreshRegisteredVisitPages,retireVocoLegacyAdmissionNotes}=await import("../scripts/registered.mjs");
 const {default:venues}=await import("../data/registered-venues.json",{with:{type:"json"}});
 const venue=venues.find(v=>v.id==="voco-stockholm-kista-spa"),id=venue.id;
 const obsolete=["Badrock, handduk och tofflor ingår för gäster med dagpass.","Dagpass kostar 395 kr för vuxna från 16 år och 175 kr för barn upp till 15 år."];
 const original={id,sections:[{id,visit:{notes:["Preserve independent note",...obsolete],links:[...venue.visit.links]}}]};
 const corrected=retireVocoLegacyAdmissionNotes(original);
 assert.deepEqual(corrected.sections[0].visit.notes,["Preserve independent note"]);
 assert.deepEqual(original.sections[0].visit.notes,["Preserve independent note",...obsolete]);
 assert.equal(retireVocoLegacyAdmissionNotes({...original,id:"other-venue"}).sections[0].visit.notes.length,3);
 assert.ok(venue.visit.notes.every(n=>!obsolete.includes(n)));
 const [terms,booking]=venue.visitPages;
 const termPage='<header><h1>SPA &amp; WELLNESS | TERMS &amp; CONDITIONS</h1></header><main class="wyciwyg"><h3>3. Children &amp; supervision</h3><p>Children aged 4–15 are charged the child admission rate; guests aged 16+ are charged the adult rate. Children under 16 may visit the spa only until 18:00. Children aged 0–3 are admitted free of charge.</p><h3>4. Towels, slippers &amp; bathrobes</h3><p>A towel and slippers are included for all spa guests. Bathrobes are not included and are available for an additional rental fee; please ask spa reception for the current price.</p></main>';
 const bookingPage='<h2>SPA Visit</h2><div class="tab-content"><p>We warmly welcome external guests to enjoy our hotel spa.</p><ul><li>Complimentary towels, bathrobes, and slippers</li></ul></div>';
 const read=(t=termPage,b=bookingPage)=>async u=>{assert.ok([terms.url,booking.url].includes(u));return u===terms.url?t:b;};
 const fresh={id,visit:structuredClone(venue.visit)};
 await refreshRegisteredVisitPages(fresh,corrected.sections[0],venue.visitPages,read(),attempt,today);
 assert.ok(fresh.visit.notes.includes(terms.rules[0].text));
 assert.ok(fresh.visit.notes.includes(terms.rules[1].text));
 assert.ok(fresh.visit.notes.includes(booking.rules[0].text));
 assert.ok(!fresh.admission?.length);
 assert.ok(fresh.visit.notes.every(n=>!obsolete.includes(n)));
 assert.deepEqual(fresh.visit.links,venue.visit.links);
 const changed={id,visit:structuredClone(venue.visit)};
 await refreshRegisteredVisitPages(changed,corrected.sections[0],venue.visitPages,read(termPage.replace("admitted free of charge","charged"),bookingPage.replace("external guests","hotel guests")),attempt,today);
 assert.ok(!changed.visit.notes.includes(terms.rules[0].text));
 assert.ok(!changed.visit.notes.includes(booking.rules[0].text));
 assert.ok(changed.visit.notes.includes(terms.rules[1].text));
 assert.deepEqual(changed.visit.links,venue.visit.links);
 const offline={id,visit:structuredClone(corrected.sections[0].visit)};
 await refreshRegisteredVisitPages(offline,corrected.sections[0],venue.visitPages,async()=>{throw Error("offline");},attempt,today);
 assert.deepEqual(offline.visit.notes,["Preserve independent note"]);
 assert.deepEqual(offline.visit.links,venue.visit.links);
});
