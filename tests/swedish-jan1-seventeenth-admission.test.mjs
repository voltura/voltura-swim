import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {collectCommonSeasonalOutdoorAdmission,isCommonSeasonalOutdoorOwner} from "../scripts/common-seasonal-outdoor-admission.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";

const id="storsjobadet-sommarbad", facilityId="storsjobadet";
const rule=rules[id][0];
const venue="https://www.storsjobadet.se/upplev/sommarbadet/";
const town="https://www.ostersund.se/uppleva-och-gora/idrott-fritid-och-friluftsliv/badhus.html";
const page=(url,body)=>'<html><head><link rel="canonical" href="'+url+'"></head><body>'+body+'</body></html>';
const table=rows=>'<figure><table>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join("")+'</tr>').join("")+'</table></figure>';
const common=page(venue,'<h1>Solbad och fika med vännerna</h1><p>Umgås hela dagen med kompisarna eller familjen på vårt sommarbad. Klart snorklingsvatten.</p><p>Utomhusbadet öppnar när sommarlovet börjar och stänger när det är slut.</p><a href="'+rule.url+'">Priser & öppettider</a>');
const municipal=page(town,'<h1>Badhus</h1><div class="lp-collapsable-container"><h2>Storsjöbadet</h2><p>På Storsjöbadet finns bland annat bassänger, utomhusbad, bubbelpooler, relaxavdelning och gym.</p><a href="https://www.storsjobadet.se/">Storsjöbadet</a></div>');
const tariff=page(rule.url,'<h1>Priser & öppettider</h1><h3>Priser</h3>'+table([
  ["Engångentré","Pris"],["Barn 0 – 2 år (inkl.badblöja)","10:-"],["Barn 3 – 11 år","60:-"],["Ungdom 12 – 17 år","60:-"],["Röd avgång mån-fre 10:00-15:00","80:-"],["Vuxen","120:-"],["Vuxen+relax (18 år)","190:-"],["Familj 1+1","150:-"],["Familj 2+1","260:-"]
])+table([["Värdekort 12 ggr","Pris"],["Vuxen","1200:-"]])+table([["Abonnemang","Pris"],["Vuxen","2500:-"]])+'<p>Alla som går in i anläggningen betalar entré.</p>');
const read=(a=tariff,b=common,c=municipal)=>async url=>url===rule.url?a:url===venue?b:url===town?c:assert.fail("Unexpected source");
test("Storsjöbadet whole-facility current admission is scoped to the summer pool, not discounted or package prices",async()=>{
 const expected=["Barn 0 – 2 år (inkl.badblöja) – 10:-","Barn 3 – 11 år – 60:-","Ungdom 12 – 17 år – 60:-","Vuxen – 120:-","Familj 1+1 – 150:-","Familj 2+1 – 260:-"];
 const answer=await collectCommonSeasonalOutdoorAdmission(rule,read());
 assert.deepEqual(answer.prices,expected);
 assert.match(answer.terms[0],/kontrollera pris och öppettider inför sommarsäsongen/);
 assert(isCommonSeasonalOutdoorOwner(facilityId,id,rule));
 assert(!isCommonSeasonalOutdoorOwner("other",id,rule));
 assert(!isCommonSeasonalOutdoorOwner(facilityId,facilityId,rule));
 const section={id}, wrong={id};
 const attempt=async(_,fn)=>{try{return await fn()}catch{return undefined}};
 await refreshAdmission([{id:facilityId,sections:[section]},{id:"other",sections:[wrong]}],{[id]:[rule]},new Map(),read(),attempt,"2027-01-01T06:42:00Z","2027-01-01");
 assert.deepEqual(section.admission[0].prices,expected);
 assert(!wrong.admission?.length);
 await assert.rejects(collectCommonSeasonalOutdoorAdmission(rule,read(tariff.replace("Alla som går in i anläggningen betalar entré.","Inomhusbadet har egen entré."))),/scope/);
 await assert.rejects(collectCommonSeasonalOutdoorAdmission(rule,read(tariff,common,municipal.replace("utomhusbad","inomhusbad"))),/scope/);
 await assert.rejects(collectCommonSeasonalOutdoorAdmission(rule,read(tariff.replace("Barn 3 – 11 år","Barn"))),/fare/);
 await assert.rejects(collectCommonSeasonalOutdoorAdmission(rule,read(tariff.replace("</body>",table([["Sommarbad","Pris"],["Vuxen","100:-"]])+"</body>"))),/seasonal/);
});
