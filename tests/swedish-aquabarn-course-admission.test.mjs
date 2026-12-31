import test from "node:test";
import assert from "node:assert/strict";
import { refreshAdmission } from "../scripts/admission.mjs";
import { collectAquaBarnCourseAdmission } from "../scripts/aquabarn-course-admission.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
const id="askims-simhall",rule=rules[id].find(r=>r.format==="aquaBarnCourse"),spec=rule.aquaBarnPool;
const owner="https://aquabarn.se/babysim/",level="https://boka.aquabarn.se/bokning/nivaer/1";
const ownerPage='<link rel="canonical" href="'+owner+'"><div><div><div><h2>Krabban – Steg 1</h2></div></div><p>För barn från cirka 3 månader upp till 1 år.</p></div><a href="'+level+'">BOKA KRABBAN</a>';
const levelPage='<h1>Välj kurstyp</h1><a href="'+rule.url+'">Gå vidare</a>';
const card=(date="22 januari–19 mars 2027",price="1 999 kr",count=8,seats="7 kvar")=>'<li><div><div>'+date+'</div><div>Fredag 10:30 - 11:00</div><span title="Pris">'+price+'</span></div><dl><dt>Antal lektioner</dt><dd>'+count+'</dd><dt>Platser kvar</dt><dd>'+seats+'</dd></dl></li>';
const page=cards=>'<div><h1>Välj bassäng</h1> Krabban - Babysim Steg 1</div><div><div><h3>'+spec.name+'</h3><p>'+spec.address+'</p></div><ul>'+cards+'</ul></div><div><div><h3>Other pool</h3></div><ul>'+card("22 januari–19 mars 2027","1 kr")+'</ul></div>';
const read=(html=page(card()),primary=ownerPage)=>async url=>url===owner?primary:url===level?levelPage:html;
test("Aqua Barn fees remain exact named basin, date and lesson count; other pools and waitlisted courses excluded",async()=>{
 const section={id};await refreshAdmission([{name:id,sections:[section]}],{[id]:[rule]},new Map(),read(page(card()+card("9 april–21 maj 2027","1 799 kr",7)+card("9 april–21 maj 2027","1 799 kr",7)+card("10 april–22 maj 2027","1 799 kr",7,"Väntelista"))),(_l,fn)=>fn(),"2026-12-31T13:34:00Z","2026-12-31");
 assert.deepEqual(section.admission[0].prices,["Krabban - Babysim Steg 1 – 2027-01-22 – 2027-03-19 – 8 lektioner – 1 999 kr per kurs","Krabban - Babysim Steg 1 – 2027-04-09 – 2027-05-21 – 7 lektioner – 1 799 kr per kurs"]);
 assert.deepEqual((await collectAquaBarnCourseAdmission(rule,read(),"2027-01-23")).prices,[]);
 await assert.rejects(collectAquaBarnCourseAdmission(rule,read(page(card()).replace(spec.address,"other")),"2026-12-31"),/pool identity/);
 await assert.rejects(collectAquaBarnCourseAdmission(rule,read(page(card()),ownerPage.replace("3 månader","2 månader")),"2026-12-31"),/course age/);
});
test("Aqua Barn courses follow rather than replace ordinary visitor price rules",()=>{
 for(const id of ["angered-arena","askims-simhall","abybadet-molndal","oasen-sim-och-ishall","valhallabadet-varmbadet","vattenkompaniet-goteborg"]){
   const rows=rules[id];
   assert.notEqual(rows[0].format,"aquaBarnCourse",id);
   let seen=false;
   for(const rule of rows){if(rule.format==="aquaBarnCourse")seen=true;else assert(!seen,id);}
   assert(seen,id);
 }
});
