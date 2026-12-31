import {test} from "node:test";
import assert from "node:assert/strict";
import {vestbadBabyCourses,vestbadBabyswimFingerprint,vestbadWellnessDetails} from "../scripts/danish-vestbad-event-source.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const place="Svømmehal: Stort varmtvands bassin",price="DKK 872,00",date="12-01-2027 - 16-03-2027",period="(Samlet tilmelding til 8 dage)";
function row(id,name,time){
 const desc=name+date+period+"Tirsdage"+time;
 return '<tr class="infinite-item" id="item'+id+'"><td class="liste_wide min992"><span class="strong">'+name+'</span>'+date+period+'Tirsdage'+time+'</td><td class="liste_wide min992 holdinfo">'+place+time+'3 ledige pladser<span class="strong">'+price+'</span></td><td><div class="holdinfo">'+desc+place+'3 ledige pladser<span class="strong">'+price+'</span></div></td></tr>';
}
const baby='<html><head><title>Vestbad</title></head><body><table>'+row("44495","Muslinger 2-5 mdr","10:00 - 10:30")+row("44567","Krabber 6-12 mdr","11:10 - 11:40")+'</table></body></html>';
test("Vestbad baby courses pin two actual public large-pool cohorts, not availability or other classes",()=>{
 const out=vestbadBabyswimFingerprint(baby);
 assert.equal(out.digest,"dc59914638298fdde4bc6396d24a330107560301bf965972d2503790937c45c7");
 assert.equal(reviewedArticleFingerprint(baby.replaceAll("3 ledige pladser","Optaget - 0 på venteliste"),vestbadBabyCourses).digest,out.digest);
 for(const bad of [baby.replace("12-01-2027","11-01-2027"),baby.replace('id="item44495"','id="item44495" hidden'),
   baby.replace(place,"Wellness: Lille varmtvands - bassin"),baby.replace(price,"DKK 875,00"),baby.replace("3 ledige pladser","Aflyst")]){
   assert.throws(()=>vestbadBabyswimFingerprint(bad),/reviewed baby course changed/);
 }
});
test("Vestbad venue filters and booked wellness evidence stay in their named sections",()=>{
 const rules=nordicVisitorReviews.get("dk-vestbad").filter(r=>r.amenities?.accessible||r.amenities?.babysim);
 const s={id:"dk-vestbad",amenities:{},sources:{},visit:{notes:structuredClone(rules.find(r=>r.amenities.accessible).supplementalVisit.priorNotes),links:[]}};
 for(const r of rules) assert.ok(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:r.checkedAt},true));
 assert.equal(s.amenities.accessible.available,true);assert.equal(s.amenities.babysim.available,true);
 assert.match(s.visit.notes.at(-1),/Spørg Vestbad om adgang til øvrige bassiner/);
 assert.equal(s.amenities.cafe,undefined);
 const w=nordicVisitorReviews.get("dk-vestbad-wellness").find(r=>r.url===vestbadWellnessDetails),sw={id:w.sectionId,amenities:{},sources:{},visit:{notes:structuredClone(w.supplementalVisit.priorNotes),links:[]}};
 assert.ok(recordNordicVisitorFacts(sw,w,{url:w.url,checkedAt:w.checkedAt},true));
 assert.equal(sw.amenities.cafe.available,true);assert.equal(sw.amenities.relaxArea.available,true);
 assert.equal(sw.amenities.accessible,undefined);assert.equal(sw.amenities.babysim,undefined);
 assert.match(sw.visit.notes.at(-1),/Andre arrangementer kan have andre regler/);
});
