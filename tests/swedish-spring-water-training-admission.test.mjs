import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseSpringWaterTraining } from "../scripts/swedish-spring-water-training-admission.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";
const rules=JSON.parse(await readFile(new URL("../data/admission-sources.json",import.meta.url),"utf8"));
const all=["sysslebacksbadet","amals-simhall","saffle-simhall"].flatMap(id=>rules[id].filter(r=>r.format==="springWaterTraining2027"));
const get=k=>all.find(r=>r.trainingProduct===k);
const port=(id,body)=>'<div id="'+id+'"><div class="sv-text-portlet-content">'+body+'</div></div>';
const page=(rule,body)=>'<html><head><link rel="canonical" href="'+new URL(rule.url).pathname+'"></head><body>'+body+'</body></html>';
const syssle=page(get("syssle"),port("svid12_6951d58c158d286ef2714784",
  '<h2>Vattenträning våren 2027</h2><ul><li>Onsdagar kl. 14.00.</li><li>50 kr/gång + entréavgift eller årskort.</li>'+
  '<li>Totalt 16 gånger, 490 kr/termin + entréavgift eller årskort.</li></ul><h2>Vattengympa för seniorer och daglediga</h2><p>Just nu är ingen grupp igång.</p><li>45 kr per gång.</li>'));
const amal=page(get("amal"),port("svid12_3327181f193decda692a81ea",'<h2>Aquapower</h2><p>Tisdagar vecka 3 - 11, 2027 (Ej vecka 9 pga. sportlov)</p>'+
  '<p>Tid: 18:00-18:45</p><p>Man betalar på plats vid varje tillfälle. Kostnaden är inträde + träningsavgift (50kr). Om du har säsongs- eller 10-kort betalar du endast träningsavgiften i kassan och använder ditt band/kort som inträde.</p>')+
  port("svid12_5db95c3d19c986bbd1ba9712",'<p>Anmälan till tisdagspass öppnar onsdagen veckan före passet klockan 09:00.</p>'+
  '<p>Anmäl dig senast en dag före passet. De platser som ej blir uppbokade finns tillgängliga för drop-in under dagen då passet ska hållas.</p>'));
const saffle=page(get("saffle"),port("svid12_29909caf1a2358a596fb17bd",'<p>Alla träningspass har juluppehåll vecka 52, 53, 1 och vecka 2.<br>Träningen åter till ordinarie tider från och med vecka 3.</p>')+
  port("svid12_3a383e8819ed42b2bed6324d",'<p>Endast drop in, ingen föranmälan krävs.<br>Begränsat antal platser.<br>Pris: 55:- (ordinarie inträde eller 10-kort/säsongskort tillkommer)</p>')+
  port("svid12_9ef58d31a0863827f247e3",'<h3>Aquatabata</h3>')+port("svid12_558ba1cc19540c67c682ecd7",'<p>Måndagar kl 19:00-19:45</p>')+
  port("svid12_9ef58d31a0863827f248f4",'<h3>Aquapower</h3>')+port("svid12_9ef58d31a0863827f248f5",'<p>Tisdagar kl 19:00-19:45</p>')+
  port("svid12_3a383e8819ed42b2bed63104",'<h3>Aqua Deep (Nyhet! kommer januari 2027)</h3>')+
  port("svid12_9ef58d31a0863827f24ac1",'<p>Onsdagar kl 19:00-19:45 (Uppstart 20:e januari)<br>Varav simkunnighet är ett krav för att kunna delta.</p>')+
  port("svid12_9ef58d31a0863827f24961",'<h3>Aquasoft (NYHET)</h3>')+port("svid12_9ef58d31a0863827f24962",'<p>Fredagar kl 10:30-11:15</p>')+
  port("svid12_699c75a71a1a1968aeb86e85",'<h1>TRÄNINGSEVENT<br>2027-01-16</h1>')+
  port("svid12_699c75a71a1a1968aeb86ef6",'<p>Under dagen så varvar vi träningspass med avkopplande stunder i relaxavdelningen.<br>Tilltugg och dryck ingår under hela dagen samt två bastusittningar.</p>')+
  port("svid12_699c75a71a1a1968aeb870e8",'<p>PRIS: 289:- (10-kort och årskort gäller ej vid event)<br>Anmälan krävs, 45 st platser - först till kvarn<br>Insläpp från 09:30, pass och relaxstart från 10:00.</p><table><tr><td>13:45-14:15</td></tr></table>'));
test("separately accepted spring water-training prices never become base admission; inactive senior group excluded",()=>{
 let s=parseSpringWaterTraining(syssle,get("syssle")),a=parseSpringWaterTraining(amal,get("amal"));
 assert.deepEqual(s.prices,["Vattenträning – 50 kr/gång + entréavgift eller årskort","Vattenträning, 16 tillfällen – 490 kr/termin + entréavgift eller årskort"]);
 assert.match(s.terms[0],/onsdagar kl. 14.00.*Inga exakta start- eller slutdatum/);assert.match(a.prices[0],/50 kr träningsavgift.*\+ badentré/);
 assert.match(a.terms[0],/vecka 3–11, 2027, utom vecka 9.*Drop-in endast/);
 assert.throws(()=>parseSpringWaterTraining(syssle.replace("2027","2026"),get("syssle")),/programme|terms/);
 assert.throws(()=>parseSpringWaterTraining(syssle.replace("490 kr","450 kr"),get("syssle")),/terms/);
 assert.throws(()=>parseSpringWaterTraining(amal.replace("Ej vecka 9","Ej vecka 8"),get("amal")),/terms/);
});
test("Säffle event ticket and recurring surcharge keep distinct exact eligibility and schedules",()=>{
 let s=parseSpringWaterTraining(saffle,get("saffle")),e=parseSpringWaterTraining(saffle,get("saffleEvent"));
 assert.match(s.prices[0],/55 kr per pass \+ ordinarie badentré/);assert.match(s.terms[0],/Aqua Deep.*20 januari.*simkunnighet/);
 assert.deepEqual(e.prices,["Träningsevent 16 januari – 289 kr/person"]);assert.match(e.terms[0],/45 platser.*10- och årskort gäller inte.*09.30.*13.45–14.15/);
 assert.throws(()=>parseSpringWaterTraining(saffle.replace("55:-","65:-"),get("saffle")),/terms/);
 assert.throws(()=>parseSpringWaterTraining(saffle.replace("2027-01-16","2027-01-17"),get("saffleEvent")),/terms/);
 assert.throws(()=>parseSpringWaterTraining(saffle.replace("PRIS: 289:-","PRIS: 299:-"),get("saffleEvent")),/terms/);
});
test("collector expires dated event, preserves existing hours, and refuses cross-facility attachment",async()=>{
 const id="saffle-simhall",hours=[{label:"Simhall"}],r={[id]:[get("saffle"),get("saffleEvent")]};
 const f={id,sections:[{id,hours}]},foreign={id:"wrong",sections:[{id}]};let calls=0;
 const fetch=async()=>{calls++;return saffle;},attempt=async(_,run)=>{try{return await run();}catch{}};
 const run=(fs,day)=>refreshAdmission(fs,r,new Map(),fetch,attempt,day+"T09:00:00Z",day);
 await run([f,foreign],"2027-01-16");assert.equal(f.sections[0].admission.length,2);assert.equal(foreign.sections[0].admission,undefined);assert.equal(calls,2);
 await run([f],"2027-01-17");assert.equal(f.sections[0].admission.length,1);assert.deepEqual(f.sections[0].hours,hours);assert.equal(calls,3);
});
