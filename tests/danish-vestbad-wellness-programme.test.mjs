import test from "node:test";
import assert from "node:assert/strict";
import {vestbadWellnessBaby,vestbadWellnessClasses,vestbadWellnessProgrammeArticle} from "../scripts/danish-vestbad-wellness-programme.mjs";
import {swimOrganiserReviews} from "../scripts/swim-organisers-reviewed.mjs";
import {swimOrganiserCollector} from "../scripts/swim-organisers.mjs";

const rules=swimOrganiserReviews.filter(r=>r.sectionId==="dk-vestbad-wellness");
const row=(name,term,place="Wellness: Lille varmtvands - bassin",extra="",other="")=>`<tr class="infinite-item" ${extra}>
<td class="liste_wide min992"><span class="strong">${name}<br>${term}<br>(Samlet tilmelding til 8 dage)</span></td>
<td class="liste_wide min992 holdinfo"><i class="fa-map-marker"></i>${place}<span class="max640"></span><br>${other}</td></tr>`;
const wrap=rows=>`<title>Vestbad</title><h1>Forløb</h1><table class="table liste table-striped"><tbody class="infinite-container waypoint">${rows}</tbody></table>`;
const first="13-01-2027 - 17-03-2027",second="15-01-2027 - 19-03-2027";
const baby=wrap(["Muslinger 2-5 mdr","Krabber 6-12 mdr"].flatMap(n=>[first,second].map(t=>row(n,t))).join(""));
const classes=wrap(row("Blæksprutter 2-3 år",first));
test("Vestbad wellness exact public category projects only scoped course/date/place",()=>{
 assert.equal(rules.length,2);
 for(const [url,html] of [[vestbadWellnessBaby,baby],[vestbadWellnessClasses,classes]]){
  const review=rules.find(r=>r.url===url),article=vestbadWellnessProgrammeArticle(html,url);
  assert.equal(article.digest,review.digest);
  assert.ok(article.text.includes(review.proof));
  assert.equal(vestbadWellnessProgrammeArticle(html.replace("</span><br>","</span><br> unrelated availability 2"),url).digest,review.digest);
  for(const changed of [html.replace("Wellness: Lille varmtvands - bassin","Svømmehal: Stort varmtvands bassin"),
    html.replace(first,"20-01-2027 - 24-03-2027"),html.replace('class="infinite-item"','class="infinite-item" hidden'),
    html.replace("<br>(Samlet","<br>Aflyst (Samlet"),html.replace("<title>Vestbad","<title>Different bath"),
    html.replace("<h1>Forløb","<h1>Other"),html.replace('<span class="strong">','<span class="strong" style="display:none">')]){
    assert.throws(()=>vestbadWellnessProgrammeArticle(changed,url));
  }
 }
 assert.throws(()=>vestbadWellnessProgrammeArticle(baby,vestbadWellnessClasses));
 assert.throws(()=>vestbadWellnessProgrammeArticle(classes,vestbadWellnessBaby));
});
test("Vestbad wellness course terms do not project early, transfer or outlast their dates",async()=>{
 const section={id:"dk-vestbad-wellness",name:"Vestbad Wellness",website:rules[0].website,address:"Nykær 26, 2605 Brøndby",environment:"indoor",reservationOnly:true,amenities:{babysim:{available:null},classes:{available:null}},notices:[]};
 const main={...structuredClone(section),id:"dk-vestbad",name:"Vestbad",reservationOnly:false};
 const facility={id:"dk-vestbad",name:"Vestbad",operator:"Vestbad",municipalityCode:"153",sections:[main,section]};
 const api=swimOrganiserCollector(rules);
 assert.deepEqual(api.swimOrganiserPages(facility,section,"2027-01-12"),[]);
 assert.deepEqual(api.swimOrganiserPages(facility,main,"2027-01-13"),[]);
 assert.deepEqual(api.swimOrganiserPages(facility,section,"2027-01-13").flatMap(p=>p.keys).sort(),["babysim","classes"]);
 assert.deepEqual(api.swimOrganiserPages(facility,section,"2027-03-18").flatMap(p=>p.keys),["babysim"]);
 assert.deepEqual(api.swimOrganiserPages(facility,section,"2027-03-20"),[]);
 const candidate={market:"dk",facilities:[facility]},reviewedSeed=structuredClone(candidate);
 const run=day=>api.refreshNordicSwimOrganisers({candidate,reviewedSeed,checkedAt:day+"T17:14:00Z",sharedDownload:async()=>assert.fail("Unexpected download"),canStartSource:()=>false,report:assert.fail});
 await run("2027-01-12");
 assert.equal(section.amenities.babysim.available,null);assert.equal(section.amenities.classes.available,null);
 await run("2027-01-13");
 assert.equal(section.amenities.babysim.available,true);assert.equal(section.amenities.classes.available,true);
 assert.equal(main.amenities.babysim.available,null);assert.equal(main.amenities.classes.available,null);
 await run("2027-03-18");
 assert.equal(section.amenities.babysim.available,true);assert.equal(section.amenities.classes.available,null);
 await run("2027-03-20");
 assert.equal(section.amenities.babysim.available,null);
});
