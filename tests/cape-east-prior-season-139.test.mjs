import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {refreshAdmission} from "../scripts/admission.mjs";
import {collectCapeEastPriorSeason139} from "../scripts/cape-east-prior-season-139.mjs";
const rule=rules["cape-east-utomhuspool"].at(-1),hours="https://capeeast.se/sv/oppettider/",day="2027-01-02";
const published="Under sommaren öppnar vi vår utomhuspool så den är tillgänglig för alla som är sugna på att bada. Entré till vår pool inkluderar inte spa-entré. Åldersgräns 7 år.";
const articles={
 [rule.url]:{title:"Aktiviteter - Cape East",digest:"895dab7d65f02dc97f6b6b4819829caf0b0f1c6270b2491bbb208425cb18dec7",text:"Swim & sunbathe "+published+" Closed for the season! Barn & ungdom 95 SEK Inkl. lån av handduk Vuxna 195 SEK Inkl. lån av handduk"},
 [hours]:{title:"Business hours - Cape East",digest:"2354ef8384b9d23faa7999ec5a24e93f52e9d559fa79ad86fe263e14fbb5fe01",text:"Sola & bada "+published+" Vuxna (Inkl. lån av handduk): 195 SEK Vuxna (exkl. lån av handduk): 100 SEK Barn 7-14 år (inkl. lån av handduk): 95 SEK Barn 7-14 år (exkl. lån av handduk): 50 SEK"}
};
test("Cape East last seasonal rates are explicit prior-season only and keep spa separate",async()=>{
 const v=await collectCapeEastPriorSeason139(rule,async url=>url,day,u=>articles[u]);
 assert.deepEqual(v.prices,["Vuxna inklusive handduk – 195 SEK","Vuxna utan handduk – 100 SEK","Barn 7–14 år inklusive handduk – 95 SEK","Barn 7–14 år utan handduk – 50 SEK"]);
 assert.match(v.terms.join(" "),/2027 års priser och öppningsdatum är inte bekräftade.*Spaentré ingår inte/);
 assert.equal(rules["cape-east-utomhuspool"][0].validTo,"2026-12-31");
 assert.deepEqual(await collectCapeEastPriorSeason139(rule,assert.fail,"2027-06-01"),{prices:[],terms:[]});
 await assert.rejects(collectCapeEastPriorSeason139(rule,async url=>url,day,u=>({...articles[u],digest:"changed"})),/Unverified/);
 await assert.rejects(collectCapeEastPriorSeason139(rule,async url=>url,day,u=>({...articles[u],text:articles[u].text.replace("Åldersgräns 7 år","Åldersgräns 3 år")})),/Unverified/);
 await assert.rejects(collectCapeEastPriorSeason139({...rule,heading:"Ordinarie spa"},assert.fail,day),/Unexpected/);
});

test("Inactive Cape East prior-season edition cannot create an empty offer or trigger reads",async()=>{
 const id="cape-east-utomhuspool";
 for(const day of ["2026-12-31","2027-06-01"]){
  const section={id};
  await refreshAdmission([{id,name:"Cape East",sections:[section]}],{[id]:[rule]},new Map(),assert.fail,assert.fail,day+"T01:00:00Z",day);
  assert.equal(section.admission,undefined);
 }
});
