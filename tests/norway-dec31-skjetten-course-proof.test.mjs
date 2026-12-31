import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "cheerio";
import { swimOrganiserArticle } from "../scripts/swim-organisers-source.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { refreshNordicSwimOrganisers } from "../scripts/swim-organisers.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { readSourceResponse } from "../scripts/source-response.mjs";
const id="no-skjetten-svommehall",rule=swimOrganiserReviews.find(r=>r.sectionId===id);
const url=rule.url;
const form=label=>`<title>Svømmekurs - Skjetten svømming</title><link rel="canonical" href="${url}"><main><h1>Kurs i vanntilvenning</h1><p>Training on Wednesdays. Booking fee 55 kr.</p><form id="wpforms-form-660" method="post" action="/svommekurs/"><div id="wpforms-660-field_5-container"><label class="wpforms-field-label">${label}</label><input id="wpforms-660-field_5" type="text" name="wpforms[fields][5]"></div><label>Real course choice</label><select><option>Level 1</option></select></form></main>`;
test("Skjetten optional registration label variation cannot alter the course fingerprint",()=>{
  const a=form("Fornavn Sted Mobilnummer"),b=form("svømmekurs/nivå? Postnummer Sted");
  const first=swimOrganiserArticle(a,url);
  assert.deepEqual(swimOrganiserArticle(b,url),first);
  assert.notEqual(swimOrganiserArticle(a.replace("Wednesdays","Thursdays"),url).digest,first.digest);
  assert.notEqual(swimOrganiserArticle(a.replace("Level 1","Level 2"),url).digest,first.digest);
  for(const changed of [
    a.replace("Fornavn Sted Mobilnummer","Course cancelled"),
    a.replace('type="text"','type="text" required'),
    a.replace('action="/svommekurs/"','action="/other/"'),
    a.replace('wpforms-660-field_5-container','unrelated'),
    a.replace("Kurs i vanntilvenning","Different course"),
    a.replace('name="wpforms[fields][5]"','name="other"'),
  ])assert.throws(()=>swimOrganiserArticle(changed,url),/Skjetten/u);
});
test("current Skjetten organiser still offers the exact named course and ordinary collector can renew it",{
  skip:process.env.VOLTURA_LIVE_NORWAY!=="1"
},async()=>{
  const r=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(10000),headers:{accept:"text/html"}});
  assert.equal(r.status,200);assert.equal(r.url,url);
  const html=await readSourceResponse(r,"html"),at=new Date().toISOString();
  const article=swimOrganiserArticle(html,url);
  assert.equal(article.digest,rule.digest);
  assert.ok(article.text.includes(rule.proof));
  assert.equal(rule.validTo,"2027-02-17");
  assert.ok(!article.text.includes("Etternavn Sted Mobilnummer"));
  const $=load(html);
  $("form#wpforms-form-660 #wpforms-660-field_5-container label").text("Fornavn Kjønn Mobilnummer");
  assert.equal(swimOrganiserArticle($.html(),url).digest,rule.digest);
  assert.notEqual(swimOrganiserArticle($.html().replace("06. januar 2027","13. januar 2027"),url).digest,rule.digest);
  const full=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT??new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
  const facility=structuredClone(full.facilities.find(f=>f.id===id)),section=facility.sections[0];
  const before=structuredClone(section);
  const candidate={...full,facilities:[facility],cardThumbnails:undefined};
  // This is the exact normal production recheck slot, with the already
  // fetched current article replayed within the same 30-minute interval.
  const due=at;
  let calls=0;
  await refreshNordicSwimOrganisers({candidate,checkedAt:due,reviewedSeed:candidate,
    sharedDownload:async requested=>{assert.equal(requested,url);calls++;return $.html();},
    ordinaryDownload:false,canStartSource:()=>true,report:assert.fail});
  assert.equal(calls,1);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url,checkedAt:due},validTo:rule.validTo});
  assert.deepEqual({...section,amenities:before.amenities},before);
  validateMarketCatalogue("no",candidate);
  if(process.env.VOLTURA_NORWAY_SNAPSHOT){
    const cloned=structuredClone(full);cloned.facilities[cloned.facilities.findIndex(f=>f.id===id)]=facility;
    validateMarketCatalogue("no",cloned,true);
  }
});
