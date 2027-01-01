import test from "node:test";
import assert from "node:assert/strict";
import { readToerringConventus,toerringConventusArticle,toerringConventusScript,toerringVenueWitness,toerringConventusPage } from "../scripts/danish-conventus-swim.mjs";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { weeklyReviewSlots,reviewSlot } from "../scripts/nordic-review-slots.mjs";
import { readFileSync } from "node:fs";

const parent=toerringConventusPage.split("#")[0];
const escapeHtml=s=>s.replace(/&/gu,"&amp;");
const landing='<title>Svømning - Tørring if</title><link rel="canonical" href="'+parent+'"><main>'+
 '<p>Svømme Sæson 2026/2027</p><p>Uge 1: Opstart af undervisning igen</p>'+
 '<section class="et_pb_section"><div id="tilmeld">Tilmelding</div><script src="'+escapeHtml(toerringConventusScript)+'"></script></section></main>';
const witness='<title>Tørring | Kommune</title><link rel="canonical" href="'+toerringVenueWitness+'"><main><p>'+
 'Tørring Idrætsforening er byens største forening og tilbyder et bredt udvalg af aktiviteter som fodbold, håndbold, triatlon, gymnastik, badminton, svømning, cykling, triatlon og padel. Træningen foregår i og omkring Gudenåcenteret, der rummer hal, svømmehal, fitness og udendørs padelcenter, multibaneanlæg og boldbaner, som benyttes flittigt året rundt.</p></main>';
const title="Svøm. 26/27 Babysvøm 0 - 24 mdr Mandag 16.00-16.30";
function sheet(vacant=4,random="1234567890abcd"){
  const id="fields_info_1234567_"+random+"_12345678";
  const body='<div class="conventus"><div class="panel panel-default"><div class="panel-heading"><h3 class="panel-title">'+
    '<span class="pull-left">'+title+'</span><span class="pull-right">400 DKK</span></h3></div>'+
    '<div class="panel-body"><div class="fields_start fields"><div class="field">24-08-2026 - 30-04-2027</div>'+
    '<div class="field">Available spots: '+vacant+' out of 10</div></div><div class="knapper">'+
    '<button type="button" class="info-knap" onclick="inv_dis(\''+id+'\')">Info</button><button type="button" class="tilmeld-knap">Join</button></div></div>'+
    '<div class="panel-body" id="'+id+'" style="display: none; background-color: rgb(243, 243, 243);"><div class="fields_info fields">'+
    ["Mondays at 16:00 - 16:30","Age: 0 - 24 måneder","Payment: Payment card","Registration: through April",
      "Instructor", "Assistant", "Babysvømning:<br>Undervisning foregår i ca. 31 graders varmt vand sammen med mor/far eller bedsteforældre.",
      "Bring the right swimwear."].map(t=>'<div class="field">'+t+'</div>').join("")+'</div></div></div></div>';
  return "document.write('"+body.replace(/'/gu,"\\'")+"');\n";
}
test("static Conventus proof ignores changing vacancy and transient panel id, but binds course, dates and terms",()=>{
  const a=toerringConventusArticle(landing,sheet(),witness);
  assert.match(a.text,/24-08-2026 - 30-04-2027/u);
  assert.equal(toerringConventusArticle(landing,sheet(2,"abcdef12345678"),witness).digest,a.digest);
  assert.notEqual(toerringConventusArticle(landing,sheet().replace("400 DKK","450 DKK"),witness).digest,a.digest);
  assert.notEqual(toerringConventusArticle(landing,sheet().replace("30-04-2027","29-04-2027"),witness).digest,a.digest);
  assert.notEqual(toerringConventusArticle(landing,sheet().replace("Bring the right swimwear.","Cancelled; contact club."),witness).digest,a.digest);
});
test("rejects wrong club, route, municipality, hidden or malformed course, and multiple writes; never evaluates script",()=>{
  for(const [a,b,c] of [
    [landing.replace("foreningsid=2438","foreningsid=2439"),sheet(),witness],
    [landing.replace('id="tilmeld"','id="changed"'),sheet(),witness],
    [landing,sheet(),witness.replace("Gudenåcenteret","Other pool")],
    [landing,sheet().replace("panel panel-default","panel panel-default hidden").replace('<div class="panel panel-default hidden">','<div class="panel panel-default" hidden>'),witness],
    [landing,sheet().replace('<div class="panel panel-default">', '<div class="panel panel-default" style="opacity:0">'),witness],
    [landing,sheet().replace("Babysvøm 0 - 24","Babysvøm 2 - 4"),witness],
    [landing,sheet(11),witness],
    [landing,sheet().replace("inv_dis","wrong_element"),witness],
    [landing,sheet()+sheet(),witness],
    [landing,"document.write(unknownFunction());",witness],
  ]) assert.throws(()=>toerringConventusArticle(a,b,c),/changed/u);
  // Executing the suffix would throw. It is not a trusted data source.
  assert.equal(toerringConventusArticle(landing,sheet()+"throw new Error('not executed');",witness).digest,
    toerringConventusArticle(landing,sheet(),witness).digest);
});
test("the public bundle checks budget and exact parent before additional requests",async()=>{
  const sequence=[];const map=new Map([[parent,landing],[toerringConventusScript,sheet()],[toerringVenueWitness,witness]]);
  const fetch=async url=>{sequence.push(url);assert.ok(map.has(url));return map.get(url);};
  assert.ok(await readToerringConventus(fetch,()=>true));
  assert.deepEqual(sequence,[parent,toerringConventusScript,toerringVenueWitness]);
  sequence.length=0;
  await assert.rejects(readToerringConventus(fetch,()=>false),/budget/u);
  assert.deepEqual(sequence,[parent]);
  sequence.length=0;
  let checks=0;
  await assert.rejects(readToerringConventus(fetch,()=>++checks===1),/budget/u);
  assert.deepEqual(sequence,[parent,toerringConventusScript]);
});
test("the real Nordic programme collector keeps the old classes rule independent of the baby anchor",async()=>{
  const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
  const c=structuredClone(seed), id="dk-svoemmehallen-i-gudenaacenteret";
  const f=c.facilities.find(f=>f.id===id),s=f.sections[0];
  const baby=swimOrganiserReviews.find(r=>r.url===toerringConventusPage),
    classes=swimOrganiserReviews.find(r=>r.sectionId===id&&r.key==="classes");
  assert.ok(baby&&classes);
  assert.equal(classes.url,parent);
  const api=swimOrganiserCollector([classes,baby]);
  const firstAt="2027-01-01T00:03:00Z";
  const noDownload=()=>assert.fail("Unexpected download");
  await api.refreshNordicSwimOrganisers({candidate:c,reviewedSeed:seed,checkedAt:firstAt,canStartSource:()=>false,sharedDownload:noDownload,report:noDownload});
  assert.equal(s.amenities.babysim.source.url,toerringConventusPage);
  assert.equal(s.amenities.classes.source.url,parent);
  const prior=structuredClone(s.amenities.babysim);
  const goal=weeklyReviewSlots([parent,toerringConventusPage]).get(toerringConventusPage);
  let millis=Date.parse(firstAt);while(reviewSlot(new Date(millis).toISOString())!==goal)millis+=1_800_000;
  const stamp=new Date(millis).toISOString(),errors=[];
  const request=async url=>new Map([[parent,landing],[toerringConventusScript,sheet()],[toerringVenueWitness,witness]]).get(url);
  // The synthetic text deliberately differs from the observed receipt.
  // Therefore a real weekly invocation must not falsely renew it.
  await api.refreshNordicSwimOrganisers({candidate:c,reviewedSeed:seed,checkedAt:stamp,canStartSource:()=>true,sharedDownload:request,report:e=>errors.push(e)});
  assert.equal(errors.length,1);assert.deepEqual(s.amenities.babysim,prior);
});
