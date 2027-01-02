import test from "node:test";
import assert from "node:assert/strict";
import {refreshAdmission} from "../scripts/admission.mjs";
import {riksgransenRule157,isRiksgransenRule157,verifyRiksgransenMain157,verifyRiksgransenHot157,verifyRiksgransenYoga157,verifyRiksgransenWinter157,collectRiksgransen157} from "../scripts/swedish-riksgransen-admission157.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
const id="riksgransen-spa",spa=riksgransenRule157.url,hot="https://riksgransen.se/aktivitet/private-hot-tub-3615-352/",yoga="https://riksgransen.se/aktivitet/yoga-45-min/",winter="https://riksgransen.se/om-oss/oppettider-vintersasong/";
const html=(u,t,b)=>'<html><head><title>'+t+'</title><link rel="canonical" href="'+u+'"></head><body><main>'+b+'</main></body></html>';
const start=html(spa,"Spa & Wellness - Riksgränsen",'<p>Badtunnor utomhus bokas separat.</p><div><div><h2>Privat Badtunna</h2></div><p>1050:-</p><a href="'+hot+'">Läs mer</a></div><a href="'+yoga+'">Läs mer</a><p>För yoga ingår entré till Relaxen med pool, bubbelpool och bastu samt lån av badrock och handduk.</p><p>Med reservation för ändringar inför vintersäsongen 2026.</p>');
const hotPage=html(hot,"Privat Badtunna - Riksgränsen",'<h1>Privat Badtunna</h1><p>Tidsåtgång: 1 timme</p><section id="more-information"><div class="accordion"><input id="toggle1" class="accordion-toggle-field" type="checkbox"><label for="toggle1" class="accordion-toggle">Mer information</label><div class="accordion-inner"><p>Plats för 8 personer i varje tunna.</p><p>Pris: 1 050 kr per tunna och timme (entré tillkommer)</p></div></div></section>');
const yogaPage=html(yoga,"Yoga 45 min - Riksgränsen",'<h1>Yoga 45 min</h1><p>Mötesplats: Riksgränsen Spa &amp; Sauna</p>');
const winterPage=html(winter,"Öppettider vintersäsongen 2026 - Riksgränsen",'<h1>Vintersäsongen 2027, 18 feb – 23 maj.</h1><table><caption><h2>Riksgränsen Spa &amp; Sauna</h2></caption><tr><td>SPA Alla dagar 15:00 - 21:00</td></tr><tr><td>Barn-SPA Onsdag &amp; Fredag 16:00 - 18:00</td></tr></table>');
test("Riksgränsen named exact products and current winter season remain separate from ordinary admission",()=>{
 assert.ok(isRiksgransenRule157(id,id,riksgransenRule157));assert.deepEqual(rules[id],[riksgransenRule157]);
 verifyRiksgransenMain157(start);verifyRiksgransenHot157(hotPage);verifyRiksgransenYoga157(yogaPage);verifyRiksgransenWinter157(winterPage);
 for(const change of [start.replace("För yoga ingår entré","För massage ingår entré"),start.replace("Badtunnor utomhus bokas separat.","Badtunnor ingår."),start.replace('href="'+hot+'"','href="https://other.invalid"'),start.replace("1050:-","1200:-")])assert.throws(()=>verifyRiksgransenMain157(change));
 for(const change of [hotPage.replace("entré tillkommer","entré ingår"),hotPage.replace("1 050 kr","1 200 kr"),hotPage.replace('for="toggle1"','for="other"'),hotPage.replace('<p>Pris:', '<p hidden>Pris:')])assert.throws(()=>verifyRiksgransenHot157(change));
 assert.throws(()=>verifyRiksgransenYoga157(yogaPage.replace("Riksgränsen Spa &amp; Sauna","Meteorologen")));
 assert.throws(()=>verifyRiksgransenWinter157(winterPage.replace("Vintersäsongen 2027","Vintersäsongen 2026")));
});
test("partial product offers never imply regular 2027 entrance or price yoga without current quote",async()=>{
 const reads=[],map={[spa]:start,[hot]:hotPage,[yoga]:yogaPage,[winter]:winterPage},read=async u=>{reads.push(u);assert.ok(map[u]);return map[u]};
 const today="2027-01-02",stamp=today+"T12:00:00Z",value=await collectRiksgransen157(riksgransenRule157,read,today);
 assert.deepEqual(reads,[spa,hot,yoga,winter]);assert.deepEqual(value.prices,["Yoga: entré till Relaxen ingår enligt spaets erbjudande","Privat utomhusbadtunna: 1 050 kr/tunna och timme, spaentré tillkommer"]);
 assert.ok(value.terms[0].includes("inte ordinarie dagspapris för 2027"));assert.ok(value.terms[1].includes("Kontrollera aktuellt yogapris"));
 const safe=async(_,fn)=>{try{return await fn()}catch{return undefined;}};
 for(const [fId,sId,date] of [[id,"other",today],["wrong",id,today],[id,id,"2026-12-31"],[id,id,"2027-05-24"]]){
  const s={id:sId};await refreshAdmission([{id:fId,name:fId,sections:[s]}],{[sId]:[riksgransenRule157]},new Map(),assert.fail,safe,date+"T12:00:00Z",date);assert.equal(s.admission,undefined);
 }
 const s={id};await refreshAdmission([{id,name:id,sections:[s]}],rules,new Map(),read,safe,stamp,today);
 assert.deepEqual(s.admission[0].prices,value.prices);
});
