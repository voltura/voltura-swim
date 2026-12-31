import test from "node:test";
import assert from "node:assert/strict";
import {refreshAdmission} from "../scripts/admission.mjs";
import {parseSturebadetMembership} from "../scripts/sturebadet-membership-admission.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
const sture=rules.sturebadet[1];
const wrap=component=>({props:{component}});
const fragment=html=>({props:{html}});
const cols=(...nodes)=>({props:{columns:nodes.map(wrap)}});
const stack=(...rows)=>({props:{rows}});
const plan=(title,fee)=>cols(fragment("<h3>"+title+"</h3>"),fragment("<p>Tillgång till gym, gruppträning och spa:Vardagar: 06:15 – 22:00 Helger: 08:30 – 20:30</p><p>Pris "+fee+" kr/mån (12 mån bindningstid)</p>"));
const make=(title="Heldagsklubben", fee="2.666", initiation="1 800", path="/traning/medlemskap")=>{
  const blocks=Array.from({length:10},()=>cols());
  blocks[2]=cols(plan("Sturebadet Exklusiv","4.125"),plan(title,fee));
  blocks[9]=cols(fragment(""),stack(cols(fragment("<h2>Villkor och förmåner</h2>"),fragment("<p>En inträdesavgift på "+initiation+" kronor tillkommer. Avgiften inkluderar Sturebadets exklusiva introduktionsprogram.</p><p>Ingen inträdesavgift tillkommer på obundna medlemskap.</p>"))));
  const config={config:{routes:[{props:{path,name:"Våra medlemskap",config:stack(stack(...blocks))}}]}};
  return "<script>window.HOMEPAGE_CONFIG = "+JSON.stringify(config)+";</script>";
};
test("Sturebadet includes mandatory initiation cost and only named non-waitlisted spa memberships",()=>{
 const out=parseSturebadetMembership(make(),sture);
 assert.deepEqual(out.prices,["Sturebadet Exklusiv (12 mån bindningstid) – 4 125 kr/månad","Heldagsklubben (12 mån bindningstid) – 2 666 kr/månad"]);
 assert.match(out.terms[0],/1 800 kr/);
 assert.throws(()=>parseSturebadetMembership(make("Heldagsklubben (Fulltecknat – väntelista)"),sture),/available membership/);
 assert.throws(()=>parseSturebadetMembership(make("Heldagsklubben","2.666","okänd"),sture),/initiation fee/);
 assert.throws(()=>parseSturebadetMembership(make("Heldagsklubben","2.666","1 800","/else"),sture),/named membership route/);
});
test("Strand membership offers and exact one-night event cannot become ordinary admission",async()=>{
 const id="strand-oland-the-treat-club", [day,member,event]=rules[id];
 const pages={
 [day.url]:"<main><p>Dagspa</p></main>",
 [member.url]:"<main><h1>THE TREAT MEMBERSHIP</h1><p>Välj medlemskap för en månad i taget</p><p>Medlemskapet ger tillgång till The Treat Club & Garden och Move Studio söndag–torsdag, i mån av plats och med undantag för abonnerade dagar.</p><p>1 500 KR/MÅNAD</p><p>Säkra din medlemsplats för ett helt år och betala endast 1 350 kr/månad.</p></main>",
 [event.url]:"<h1>Sound Healing med Fincha Carter</h1><p>Den 20 januari 2027 bjuder vi in till en alldeles särskild kväll på The Treat Club & Garden på Strand Öland i Borgholm</p><p>Sound Healing kl. 18.00–19.30</p><p>Entré till The Treat Club & Garden fram till kl. 23.00</p><p>20 JANUARI 2027 · 695 KR/PERSON</p><a href='https://boka.strandoland.se/extras/8d910307-f4ab-426a-9f6b-9a0a162ede26'>Boka</a>"
 };
 async function run(today) {
    const section={id};
    await refreshAdmission([{name:id,sections:[section]}],rules,new Map(),async url=>pages[url],async (_source,fn)=>fn(),today+"T12:00:00Z",today);
    return section.admission;
 }
 const current=await run("2026-12-31");
 assert.deepEqual(current[0].prices,[]);
 assert.equal(current[1].prices.length,2);
 assert.deepEqual(current[2].prices,["20 JANUARI 2027 · 695 KR/PERSON"]);
 assert.deepEqual((await run("2027-01-21"))[2].prices,[]);
});
