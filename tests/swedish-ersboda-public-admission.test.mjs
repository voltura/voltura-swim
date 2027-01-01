import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {parseErsbodaAdmission} from "../scripts/ersboda-public-admission.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
import {ersbodabadetHoursUrl as url} from "../scripts/ersbodabadet.mjs";
const id="ersbodabadet",stamp="2027-01-01T07:57:00Z",today="2027-01-01";
const rules=JSON.parse(await readFile(new URL("../data/admission-sources.json",import.meta.url),"utf8"));
const html=`<head><title>Boka tid hos Ersbodabadet</title></head><div><h2>Välkommen till Ersbodabadet, Umeå simsällskap.</h2>
<p>Torsdag motionssim 19–20.</p><p>Fredagar allmänbad 16–18.</p>
<p>Alla som badar bokar sig, boka antalet platser på alla som ska bada även barnen.</p>
<p><strong>Priser</strong></p><ul><li>Vuxna (18 år och uppåt): 85 kr</li><li>Barn och ungdomar (under 18 år): 45 kr</li></ul>
<p><strong>Bokning & regler</strong></p><ul><li>Alla som vill bada bokar plats i förväg för att garantera tillgång. Drop-in går bra i mån av plats.</li><li>Vuxet sällskap för barn under 12.</li><li>Max 10 i grupp.</li><li>Föreningar utanför allmänbad.</li></ul></div>`;
const parse=(body=html)=>parseErsbodaAdmission(body,stamp,today);
test("Ersboda exact public booking price list and nonoverlapping ages",()=>{
 const offer=parse();
 assert.deepEqual(offer.prices,["Vuxna 18 år och uppåt – 85 kr","Barn och ungdomar under 18 år – 45 kr"]);
 assert.equal(offer.url,url);assert.equal(offer.checkedAt,stamp);assert.match(offer.terms[0],/Drop-in/);
 for(const wrong of [
 html.replace("Umeå simsällskap","Another operator"),html.replace("bokar plats i förväg","bokar hela bassängen"),
 html.replace("Fredagar allmänbad","Fredagar föreningsbad"),html.replace("under 18 år","under 19 år"),
 html.replace("<ul><li>Vuxna","<ul hidden><li>Vuxna"),html.replace("<p><strong>Priser","<p>Priser</p><p><strong>Priser")
 ])assert.throws(()=>parse(wrong),/Ersbodabadet/);
 assert.throws(()=>parseErsbodaAdmission(html,"2028-01-01T08:00:00Z","2028-01-01"),/edition/);
});
test("admission uses only registered same-run evidence, no second web request or stale restamp",async()=>{
 const offer=parse();const facility={id,name:"Ersbodabadet",sections:[{id,sources:{hours:{url,checkedAt:stamp}},admission:[offer]}]};
 const prior=new Map([[id,structuredClone(facility.sections[0])]]);
 let fetches=0;
 const read=async()=>{fetches++;throw Error("duplicate fetch");};
 const attempt=async(_,fn)=>{try{return await fn()}catch{return undefined;}};
 await refreshAdmission([facility],{[id]:rules[id]},prior,read,attempt,stamp,today);
 assert.deepEqual(facility.sections[0].admission,[offer]);
 await refreshAdmission([facility],{[id]:rules[id]},prior,read,attempt,"2027-01-01T08:00:00Z",today);
 assert.deepEqual(facility.sections[0].admission,[{...offer,prices:[],terms:[]}]);
 assert.equal(fetches,0);
 const wrongOwner={...facility,id:"another",sections:[{...prior.get(id)}]};
 await refreshAdmission([wrongOwner],{[id]:rules[id]},new Map(),read,attempt,stamp,today);
 assert.equal(wrongOwner.sections[0].admission,undefined);
 assert.equal(fetches,0);
});
test("registered import reuses one successful bounded booking-page read for hours, visits and admission",async()=>{
 const {importRegistered}=await import("../scripts/registered.mjs");
 const venue=JSON.parse(await readFile(new URL("../data/registered-venues.json",import.meta.url),"utf8")).find(v=>v.id===id);
 // Real shape, synthetic values; weekly proof is independent of price proof.
 const opening=html.replace("<p>Torsdag motionssim 19–20.</p><p>Fredagar allmänbad 16–18.</p>",
   "<p>v 53 och v 1</p><p>3-6/1 Allmänbad 110 cm djupt 10-11:30</p><p>7/1 Babybad (upp till 5 år) 10-11,11-12</p><p>8/1 Motionssim 11:30-12:45 (OBS ny tid)</p><p>V2 ordinarie tider se:</p><p>Torsdag motionssim 19:00–20:00</p><p>Torsdag babybad 11:15–12:45</p><p>Fredagar allmänbad 16:00–18:00</p><p>Övriga dagar och tider bokade för föreningen.</p>");
 const schoolUrl="https://www.umea.se/forskolaskolaochutbildning/grundskola/lasarstiderochlov.4.27a2de8b172da059ace1ee0.html";
 const school=`<head><link rel="canonical" href="${schoolUrl}"></head><main><h1>Läsårstider och lov</h1><div><h2>Grundskola 2026/2027</h2><h3>Vårterminen 2027</h3><p>Elever: 2027-01-11–2027-06-09</p><p>Jullov: 2026-12-21–2027-01-08</p></div></main>`;
 let count=0,duplicate=0;
 const read=async input=>{
   if(input===url){duplicate++;throw Error("duplicate booking-page read");}
   if(input===schoolUrl)return school;
   if(input===venue.url)return "<main><h1>Ersbodabadet</h1></main>";
   throw Error("offline fixture");
 };
 const scoped=async(label,fn)=>{if(label.startsWith(venue.name)||label.startsWith(url)||label===venue.url||label===schoolUrl)try{return await fn()}catch{return undefined;}};
 const rows=await importRegistered(read,scoped,{facilities:[]},stamp,today,undefined,{readErsbodabadetHours:async()=>{count++;return opening;}});
 const facility=rows.find(f=>f.id===id),section=facility?.sections[0];
 assert.ok(section,"registered importer should produce Ersboda");
 assert.deepEqual(section.admission, [parse()]);
 assert.equal(section.sources.hours.checkedAt,stamp);
 assert.equal(section.hours.find(g=>g.label==="Motionssim").validFrom,"2027-01-11");
 assert.equal(section.exceptions.some(e=>e.label==="Allmänbad"&&e.from==="2027-01-03"&&e.to==="2027-01-06"),true);
 assert.equal(count,1);
 await refreshAdmission([facility],{[id]:rules[id]},new Map(),read,scoped,stamp,today);
 assert.deepEqual(section.admission,[parse()]);
 assert.equal(duplicate,0);
 assert.ok(section.visit.notes.some(note=>note.includes("Drop-in")));
});
