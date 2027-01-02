import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {indoorSeatingPhotoReviews158 as rows,verifyIndoorSeatingPages158 as verify,verifiedIndoorSeatingBytes158 as bytes,readIndoorSeatingPhoto158 as read} from "../scripts/swedish-indoor-seating-photo158.mjs";
const html=(u,title,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+title+'</h1>'+body+'</main></body></html>';
const first=rows[0],gimo=rows[1],photo="https://amal.se/images/18.7f451bca1a0adbd29663291a/1790153901417/_MG_6850_-_kopia.jpg",alt="Åmåls simhall";
const owner=html(first.url,"Om anläggningen | Åmål kommun",'<p>'+first.proof+'</p><img src="'+photo+'" alt="'+alt+'">');
const other=html("https://www.vastsverige.com/amal/produkter/amals-simhall/","Åmåls Simhall",'<p>'+"En liten men härlig simhall som är till för motionssim så väl som lek och avslappning."+'</p>');
const gOwner=html(gimo.url,"Gimo Simhall Fakta - Östhammars kommun",'<p>'+gimo.proof+'</p><img src="https://www.osthammar.se/globalassets/idrottshallar-och-motion/dokument/gimo-simhall-undervisningsbassangen.jpg" alt="">');
const gOther=html("https://roslagen.se/hostlov/","Höstlov i Roslagen | Hemsökt & utsökt",'<p>'+"Gimo simhall 25-metersbassäng med svikt och klättervägg samt barnbassäng. Hitta hit: Idrottsvägen 2, Gimo"+'</p>');
const gService=html("https://www.osthammar.se/uppleva-och-gora/idrott-motion-och-friluftsliv/vara-simhallar/gimo-simhall/","Gimo simhall - Östhammars kommun",'<p>'+"Förtäring intas endast sittande vid fikaborden."+'</p>');
test("Indoor seating photo binds exact visual identity and public venue proof",()=>{
 assert.ok(verify(first.url,owner,other).includes(first.proof));
 for(const [i,bad] of [owner.replace(photo,photo+"?replacement"),owner.replace('<img src=','<img hidden src='),owner.replace('<img src=','<img style="display:none" src='),owner.replace('<img src=','<img aria-hidden="true" src='),owner.replace(alt,'Unrelated image'),owner.replace(first.proof,'Unrelated basin'),owner.replace('<head>','<head><base href="https://invalid.test/">'),owner.replace("</main>",'<img src="'+photo+'" alt="'+alt+'"></main>')].entries())assert.throws(()=>verify(first.url,bad,other),"Bad case "+i);
 assert.throws(()=>verify(first.url,owner,other.replace("En liten men härlig simhall som är till för motionssim så väl som lek och avslappning.",'Another venue')));
 assert.throws(()=>bytes(first.url,new Uint8Array([255,216,255])));
 assert.throws(()=>bytes("https://invalid.test/",new Uint8Array([255,216,255])));
});
test("Gimo private-hire furniture alone cannot establish ordinary public seating",()=>{
 assert.ok(verify(gimo.url,gOwner,gOther,gService).includes("Förtäring intas endast sittande vid fikaborden."));
 assert.throws(()=>verify(gimo.url,gOwner,gOther,gService.replace("Förtäring intas endast sittande vid fikaborden.","Bord för privat bokning.")));
});
test("All exact scoped seats reach only their named destination, preserve prior evidence and expire",async()=>{
 const collector=reviewedFilterArticles(rows,x=>x,"swedishAmenities");
 for(const r of rows){
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{},hours:[],pools:[{name:"Pool"}],visit:{notes:[],links:[]},sources:{}};
 const sibling={...structuredClone(s),id:"another-pool"};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s,sibling]},prior=structuredClone(f);
 await collector.refreshSweden([f],new Map(),assert.fail,async()=>undefined,"2027-01-02T13:30:00Z","2027-01-02");
 assert.equal(s.amenities.relaxArea?.available,true);delete s.amenities.relaxArea;assert.deepEqual(f,prior);
 const old={available:false,source:{url:"https://example.test/other",checkedAt:"2027-01-02T13:30:00Z"}};
 s.amenities.relaxArea=old;await collector.refreshSweden([f],new Map(),assert.fail,async()=>undefined,"2027-01-02T13:30:00Z","2027-01-02");assert.deepEqual(s.amenities.relaxArea,old);
 delete s.amenities.relaxArea;await collector.refreshSweden([f],new Map(),assert.fail,async()=>undefined,"2027-01-02T13:30:00Z","2027-01-02");
 await collector.refreshSweden([f],new Map(),assert.fail,async()=>undefined,"2027-07-01T13:30:00Z","2027-07-01");assert.deepEqual(s.amenities.relaxArea,{available:null});
 }
});
test("Wrong or unavailable image never advances the current check",async()=>{
 await assert.rejects(read(first.url,async u=>u===first.url?owner:other,async()=>new Response(new Uint8Array([1,2]),{status:404})));
});

test("No-canonical exact Ljusne booking venue and PNG pool photo routes fail closed",()=>{
 const l=rows.find(x=>x.facilityId==="ljusne-inomhusbad"),n=rows.find(x=>x.facilityId==="nybro-simhall");
 const own=html(l.url,"Söderhamns Babysim",'<p>'+l.proof+'</p><img src="https://images.svenskalag.se/b7079d71-4fed-4d20-9188-e379b5d62a07/Ljusne%20simhall.jpg?0">').replace('<link rel="canonical" href="'+l.url+'">','');
 const ind=html("https://www.soderhamn.se/sidor/uppleva-och-gora/hallar-och-idrottsanlaggningar/idrottsanlaggningar/ljusne-inomhusbad.html","Ljusne inomhusbad - Söderhamns kommun",'<p>'+"Förfrågan och tidsbokning sker via Rbok men hanteras av Söderhamns Babysim"+'</p>');
 assert.ok(verify(l.url,own,ind).includes(l.proof));
 assert.throws(()=>verify(l.url,own.replace("<head>",'<head><link rel="canonical" href="https://invalid.test/">'),ind));
 assert.equal(l.destination[6],true);
 assert.match(l.guidance,/bokningsbara/);
 assert.throws(()=>bytes(n.url,new Uint8Array([137,80,78,71,13,10,26,10])));
 const ox=rows.find(x=>x.facilityId==="oxievangsbadet");
 assert.match(ox.proof,/16 sittplatser/);assert.match(ox.guidance,/6 januari 2027/);
});

test("Exact lazy photo binding and stronger current visitor proof are mandatory",()=>{
 const t=rows.find(x=>x.facilityId==="stora-bla-tanumstrand"),s=rows.find(x=>x.facilityId==="storumans-simhall"),m=rows.find(x=>x.facilityId==="medley-solna-simhall");
 const own=html(t.url,"TanumStrand SPA & Resort - Stora Blå - för hela familjen",'<p>'+t.proof+'</p><img data-breeze="https://tanumstrand.se/wp-content/uploads/elementor/thumbs/aventyrsbad-familjebad-vastkusten-tanumstrand-grebbestad-fjallbacka-10-lowres-qvkecp33tk34ridjpyowtsiy193wodpydx30ue4ykw.jpg" alt="aventyrsbad-familjebad-vastkusten-tanumstrand-grebbestad-fjallbacka-10-lowres">');
 const ind=html("https://kikaofika.se/aktiviteter/vastra-gotalands-lan/tanum/tanumstrand-stora-bla/","Besök TanumStrand - Stora Blå, ett famliljebad i Bohuslän",'<p>'+"TanumStrand – Stora Blå är ett inomhusbad med utomhuspool."+'</p>');
 assert.ok(verify(t.url,own,ind).includes(t.proof));
 assert.throws(()=>verify(t.url,own.replace("data-breeze","src"),ind));
 assert.throws(()=>verify(t.url,own.replace("<img ","<img hidden "),ind));
 const owner=html(s.url,"Simhallen i Storuman - Storumans kommun",'<p>Norrlandgatan 1 923 32 Storuman</p><img src="https://www.storuman.se/globalassets/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallen/bilder-i-ratt-matt-462-262/motions.jpg?maxwidth=462" alt="Simhallen">').replace('<link rel="canonical" href="'+s.url+'">','');
 const other=html("https://storuman.e-serve.se/facilities/storumanssimhall","Storumans simhall",'<p>'+"Här finns möjligheter att träna både i motionsbassängen eller i terapibassängen."+'</p>').replace('<link rel="canonical" href="https://storuman.e-serve.se/facilities/storumanssimhall">','');
 const service=html("https://www.storuman.se/kommun/kultur-fritid/Idrott-friluftsliv-och-motion/Simhallen-i-Storuman/Motionsbassangen/","Våra bassänger - Storumans kommun",'<p>'+s.proof+'</p>').replace('<link rel="canonical" href="https://www.storuman.se/kommun/kultur-fritid/Idrott-friluftsliv-och-motion/Simhallen-i-Storuman/Motionsbassangen/">','');
 assert.ok(verify(s.url,owner,other,service).includes(s.proof));
 assert.throws(()=>verify(s.url,owner,other,service.replace(s.proof,"Other venue")));
 const solnaOwner=html(m.url,"Solna Simhall - Bad, gym & gruppträning – Medley",'<p>En plats för hela familjen</p><img src="https://cdn.medley.se/uploads/faf2c009-d91a-4be2-9aac-0b5a87f1f4a2__36ff3d2ec6e42fc137394a0d206c6d1b807d36e7.jpeg" alt="En liten inomhuspool med en röd rutschkana, bord och stolar i närheten samt en större simbassäng som syns i bakgrunden genom glasrutorna.">');
 const solnaInd=html("https://www.solna.se/uppleva--gora/idrott-och-anlaggningar/hallar-och-idrottsanlaggningar/solna-simhall","Solna Simhall - Solna stad",'<p>'+"I hjärtat av anläggningen, vid serveringen, finns en barnbassäng, för de allra minsta barnen."+'</p>');
 const solnaService=html("https://www.medley.se/solna-simhall/tillganglighetsinformation-solna-simhall/","Tillgänglighetsinformation Solna simhall – Medley",'<p>'+m.proof+'</p>');
 assert.ok(verify(m.url,solnaOwner,solnaInd,solnaService).includes(m.proof));
 assert.throws(()=>verify(m.url,solnaOwner,solnaInd,solnaService.replace(m.proof,"Unrelated proof")));
});

