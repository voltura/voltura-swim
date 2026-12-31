import test from "node:test";
import assert from "node:assert/strict";
import { parseSkellefteaTrainingAdmission } from "../scripts/skelleftea-training-admission.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";
import rules from "../data/admission-sources.json" with { type: "json" };

const table = (caption, category, rows) => '<table><caption>'+caption+'</caption><tr><th>'+category+
  '</th><th>Ungdom och studerande</th><th>Vuxen</th></tr>'+
  rows.map(([label,young,adult])=>'<tr><td>'+label+'</td><td>'+young+' kr</td><td>'+adult+' kr</td></tr>').join("")+'</table>';
const water = table("Priser vattengympa","Vattenträning",[
  ["Engångsträning",60,75],["12-kort",600,750],["3 månader",700,850],["6 månader",1050,1250],["Årskort",1575,1850]]);
const all = table("Priser allkort","Allkort",[["Halvår",1900,2600],["Helår",2800,3900]]);
const terms = '<p>I Allkortet ingår all verksamhet som badhuset erbjuder, bad, gym, vattengymnastik och gruppträning.</p>';

test("Skellefteå local training and allkort fees require agreeing tables and named facility identity", async () => {
  for (const [id,name] of [["bolidens-badhus","Bolidens badhus"],["burtrask-badhus","Burträsk badhus"],
    ["burea-badhus","Bureå badhus"],["byske-badhus","Byske badhus"]]) {
    const [waterRule,allRule] = rules[id].slice(-2);
    const url = waterRule.url;
    const html = '<link rel="canonical" href="'+new URL(url).pathname+'"><main><h1>Välkommen till '+name+
      '</h1>'+water+all+terms+all+terms+'</main>';
    const waterRate = parseSkellefteaTrainingAdmission(html,waterRule);
    assert.equal(waterRate.prices.length,10);
    assert.match(waterRate.terms[0],/inte vanlig badentré/u);
    const allRate = parseSkellefteaTrainingAdmission(html,allRule);
    assert.equal(allRate.prices.length,4);
    assert.ok(allRate.prices.includes("Helår (Vuxen) – 3900 kr"));
    assert.throws(()=>parseSkellefteaTrainingAdmission(html.replace("Välkommen till "+name,"Välkommen till Annat badhus"),waterRule));
    assert.throws(()=>parseSkellefteaTrainingAdmission(html.replace("3900 kr","3901 kr"),allRule));
    assert.throws(()=>parseSkellefteaTrainingAdmission(html.replaceAll(terms,""),allRule));
    assert.throws(()=>parseSkellefteaTrainingAdmission(html.replace("<td>60 kr","<td hidden>60 kr"),waterRule));
    const section = {id};
    await refreshAdmission([{name:id,sections:[section]}],{[id]:[waterRule,allRule]},new Map(),async()=>html,
      async(_,read)=>read(),"2026-12-31T16:24:00Z","2026-12-31");
    assert.deepEqual(section.admission.map(a=>a.prices.length),[10,4]);
  }
});
