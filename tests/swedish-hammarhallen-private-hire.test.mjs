import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshAdmission } from "../scripts/admission.mjs";
const rules=JSON.parse(await readFile(new URL("../data/admission-sources.json",import.meta.url),"utf8"));
const id="hammarhallens-simhall", rule=rules[id].at(-1);
const page='<head><link rel="canonical" href="'+new URL(rule.url).pathname+'"></head><body><main><div id="svid12_1790cb4617be6cdec0d2274">'+
 '<h2>Avgifter uthyrning Hammarhallen</h2><h3>Simhall</h3><table><tr><th>Typ av hyra</th><th>Avgift</th></tr>'+
 '<tr><td>Hyra simhall utan personal (badvakter)</td><td>534 kr/timme</td></tr>'+
 '<tr><td>Hyra simhall med personal (badvakter) &lt; 2 tim</td><td>855 kr/timme</td></tr>'+
 '<tr><td>Hyra simhall med personal (badvakter), &gt; 2 tim</td><td>748 kr/timme</td></tr>'+
 '<tr><td>Övernattning lag</td><td>563 kr/natt</td></tr><tr><td>Uthyrning kafeteria</td><td>64 kr/timme</td></tr></table></div></main></body>';
async function collect(html) {
 const f={id,sections:[{id}]};
 const failures=[];
 await refreshAdmission([f],{[id]:[rule]},new Map(),async()=>html,async(_,fn)=>{try{return await fn()}catch(e){failures.push(e.message)}},"2027-01-01T10:06:00Z","2027-01-01");
 return [f.sections[0].admission,failures];
}
test("Hammarhallen current undated dedicated private hire tariff is separate from ordinary admission, exact 2h undefined",async()=>{
 const [offers,errors]=await collect(page);
 assert.equal(offers.length,1);assert.deepEqual(errors,[]);
 assert.match(offers[0].title,/Hyra Hammarhallens simhall/);
 assert.deepEqual(offers[0].prices,["Hyra utan badvakter – 534 kr/timme","Hyra med badvakter, kortare än 2 timmar – 855 kr/timme","Hyra med badvakter, längre än 2 timmar – 748 kr/timme"]);
 for(const html of [page.replace("534 kr/timme","535 kr/timme"),page.replace("Avgifter uthyrning Hammarhallen","Avgifter uthyrning annan hall"),page.replace("&lt; 2 tim","2 tim"),page.replace('<table>','<table hidden>')]){
   const [bad,err]=await collect(html);assert.equal(bad,undefined);assert.ok(err.length);
 }
});
