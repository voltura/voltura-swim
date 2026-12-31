import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFile} from "node:fs/promises";
import {load} from "cheerio";
import {saloNewSpecs,saloWinterPool} from "../scripts/fi-salo-winter-public.mjs";
import {saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import {addReviewedVenues} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const ids=new Set(saloNewSpecs.map(x=>x.id));
test("Salo four new municipal winter swim venues preserve exact LIPAS point and named event dates",()=>{
  validateMarketCatalogue("fi",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>!ids.has(f.id));
  const previous=structuredClone(old.facilities[0]);
  assert.equal(addReviewedVenues(old,seed),true);assert.equal(addReviewedVenues(old,seed),false);
  assert.deepEqual(old.facilities[0],previous);
  for(const spec of saloNewSpecs){
    const f=seed.facilities.find(f=>f.id===spec.id),s=f.sections[0],now=new Date(s.sources.hours.checkedAt),r=nordicRoute("fi",f,now,false).finnish;
    assert.deepEqual(s.location,spec.point);
    assert.ok(r.ownsPrevious(s,s,now));
    assert.equal(s.hours[0].facilityOnly,undefined);
    assert.equal(s.exceptions.filter(x=>x.source?.url==="https://salo.fi/avantoralli/").length,2);
    assert.equal(s.hours[0].validTo,"2027-02-28");
    assert.equal(s.admission[1].title,"Avantoralli 13.–14.2.2027");
  }
  const niks=seed.facilities.find(f=>f.id==="fi-niksaaren-talviuintipaikka-salo").sections[0];
  assert.match(niks.visit.notes[1],/vuoden 2024 tilapäinen sulkumerkintä on vanha/);
  assert.deepEqual(niks.admission[1].prices,["Saunalippu 5 €","Alle 16 v maksutta"]);
});
test("Salo hidden accordion event proof must match its exact heading, separate block and contents",()=>{
  const spec=saloNewSpecs[0],main="<title>Public timetable</title><main>Ordinary public hours</main>";
  const event='<title>Event</title><main><div class="l-accordion__item js-accordion-toggle"><div class="c-accordion-item"><h3 class="c-accordion-item__title" role="button" aria-expanded="false">'+spec.eventHead+'</h3><div class="c-accordion-item__content js-accordion-content" aria-hidden="true">Saturday 10–20 and Sunday 10–18</div></div></div></main>';
  const $=load(event),hidden=createHash("sha256").update($(".l-accordion__item").text().replace(/\s+/gu," ").trim()).digest("hex");
  const route=saloWinterPool(spec,{main:saunaDocument(main).digest,event:saunaDocument(event).digest,hidden});
  const source={url:route.url,checkedAt:"2026-12-31T10:00:00Z"};
  const result=route.parse(main,source,route.id,event);
  assert.deepEqual(result.exceptions.find(x=>x.from==="2027-02-13").intervals,[{start:600,end:1200}]);
  assert.deepEqual(result.exceptions.find(x=>x.from==="2027-02-14").intervals,[{start:600,end:1080}]);
  assert.throws(()=>route.parse(main,source,route.id,event.replace("10–18","10–19")));
  assert.throws(()=>route.parse(main,source,route.id,event.replace("aria-hidden=\"true\"","aria-hidden=\"false\"")));
});
