import test from "node:test";
import assert from "node:assert/strict";
import {registerHooks} from "node:module";
import {parseMedley} from "../scripts/medley.mjs";
import {hoursFor,availability} from "../src/availability.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";

registerHooks({resolve(specifier,context,next) {
  return context.parentURL?.includes("/src/") && /^\.[/][a-z0-9-]+$/u.test(specifier)
    ? next(specifier + ".ts",context) : next(specifier,context);
}});
const {findFacilities,initialFilters}=await import("../src/directory.ts");
const url="https://www.medley.se/sollentuna-sim-och-sporthall/";
const venue={id:"sollentuna-sim-och-sporthall",name:"Sollentuna sim- och sporthall",url,environment:"indoor"};
const today="2026-12-14", stamp=today + "T00:31:00Z";
const home='<script type="application/ld+json">{"geo":{"latitude":59.4,"longitude":17.95},"address":{"streetAddress":"Gatan 1"}}</script>';
const rows=[["06:00","15:45"],["06:00","21:30"],["06:00","15:45","20:00","21:30"],["06:00","21:30"],["06:00","20:30"],["10:00","18:00"],["08:00","15:45"]]
  .map(day=>"<td>"+day.map(time=>'<time datetime="'+time+'"></time>').join("")+"</td>").join("");
const notes=['Tisdagar 15.45 - 21.30 Motionssim (ej lek)','Onsdagar 20.00 - 21.30 Vuxensim (inga barn)',
  'Torsdagar 15.45 - 19.00 Lek (ingen motionssim)','Fredagar 15.00 - 18.00 Familjebad (inga motionsbanor) 18.00 - 20.30 Lek & Motionssim',
  'Lördagar 16.00 - 18.00 Vuxensim (Inga barn)'];
const build=(canonical, proof)=>'<link rel="canonical" href="'+canonical+'"><main><table><tbody><tr><td>Simhallen (25 m bassäng)</td>'+rows
  +'</tr></tbody></table><h4>Simhallen (25 m bassäng)</h4>'+proof.map(p=>"<p>"+p+"</p>").join("")
  +'<div class="info-box"><div><h4>Simhallen (25 m bassäng)</h4><div class="price-item"><span class="price-label">Julafton (24 Dec)</span><span class="price-value">08:00-12:30</span></div></div></div></main>';
const facts="<main><p>25-metersbassäng</p></main>";
const parse=(canonical=url+"oppettider/", proof=notes)=>parseMedley(venue,home,build(canonical,proof),facts,today,stamp);

test("Sollentuna keeps general play and excludes no-lap and adults-only windows from the Planner",()=>{
 const facility=parse(), section=facility.sections[0];
 assert.ok(isCatalogue({version:1,directories:[],generatedAt:stamp,facilities:[facility]}));
 const q=(date,minute,length,duration)=>findFacilities([facility],{...initialFilters(),length,plan:{date,minute,duration}},"name",undefined,new Date(stamp),true).length;
 for(const duration of [undefined,30]){
  assert.equal(q("2026-12-17",960,25,duration),0);
  assert.equal(q("2026-12-17",960,0,duration),1);
  assert.equal(q("2026-12-17",1170,25,duration),1);
  assert.equal(q("2026-12-18",945,25,duration),0);
  assert.equal(q("2026-12-18",945,0,duration),1);
  assert.equal(q("2026-12-18",1110,25,duration),1);
 }
 const play=section.hours.find(h=>h.facilityOnly);
 const pool=section.hours.find(h=>h.poolLength===25);
 assert.equal(play.label,"Lek och familjebad");
 assert.deepEqual(hoursFor(section,play,"2026-12-24"),[]);
 assert.deepEqual(hoursFor(section,pool,"2026-12-24"),[{start:480,end:750}]);
 assert.ok(hoursFor(section,pool,"2026-12-16").some(w=>w.start===1200&&w.end===1290&&w.restricted));
 assert.ok(hoursFor(section,pool,"2026-12-19").some(w=>w.start===960&&w.end===1080&&w.restricted));
 assert.ok(!parse(url).sections[0].hours.some(h=>h.facilityOnly));
 assert.equal(parse(undefined,notes.filter(n=>!n.startsWith("Torsdagar"))).sections[0].hours.find(h=>h.facilityOnly).week[3].length,0);
});

test("Tyresö named holiday swim overrides block only unverified adventure and play programmes", () => {
 const homeUrl="https://www.medley.se/tyreso-aquarena/";
 const tyreso={id:"tyreso-aquarena",name:"Tyresö Aquarena",url:homeUrl,environment:"indoor"};
 const labels=["Lek i 25m bassängen","Äventyrsbadet & Rutschkana","Simhall","Lek i multibassängen","Reception & Entré","Gym"];
 const days=Array(7).fill('<td><time datetime="06:15"></time><time datetime="21:30"></time></td>').join("");
 const table=labels.map(label=>"<tr><td>"+label+"</td>"+days+"</tr>").join("");
 const holiday=(label,end)=>'<div><h4>'+label+'</h4><div class="price-item"><span class="price-label">Julafton (24 Dec)</span><span class="price-value">09:00-'+end+'</span></div></div>';
 const html='<link rel="canonical" href="'+homeUrl+'oppettider/"><main><table><tbody>'+table+'</tbody></table><div class="info-box">'
    +holiday("Simhall","13:00")+holiday("Reception & Entré","12:30")+holiday("Gym","16:00")+'</div></main>';
 const parseTyreso=source=>parseMedley(tyreso,home,source,facts,today,stamp);
 const facility=parseTyreso(html), s=facility.sections[0];
 const subs=s.hours.filter(g=>labels.slice(0,4).includes(g.label)&&g.label!=="Simhall");
 assert.equal(subs.length,3);
 for(const group of subs){
  assert.equal(hoursFor(s,group,"2026-12-24"),null);
  assert.ok(hoursFor(s,group,"2026-12-17").length);
 }
 const status=availability(facility,new Date(stamp),true,facility.sections,{date:"2026-12-24",minute:720});
 assert.equal(status.kind,"open");
 assert.deepEqual(status.today,[{start:540,end:780}]);
 assert.deepEqual(hoursFor(s,s.hours.find(g=>g.kind==="entry"),"2026-12-24"),[{start:540,end:750}]);
 assert.deepEqual(hoursFor(s,s.hours.find(g=>g.kind==="gym"),"2026-12-24"),[{start:540,end:960}]);
 const scoped=parseTyreso(html.replace(holiday("Gym","16:00"),holiday("Gym","16:00")+holiday("Äventyrsbadet & Rutschkana","12:00"))).sections[0];
 assert.deepEqual(hoursFor(scoped,scoped.hours.find(g=>g.label==="Äventyrsbadet & Rutschkana"),"2026-12-24"),[{start:540,end:720}]);
 assert.ok(!parseTyreso(html.replace(homeUrl+"oppettider/",homeUrl)).sections[0].exceptions.some(e=>e.unconfirmed));
});
