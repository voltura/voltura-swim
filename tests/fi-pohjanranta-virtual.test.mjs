import test from "node:test";
import assert from "node:assert/strict";
import { applyFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";
import { finnishVisitorPages, applyFinnishVisitorPage } from "../scripts/fi-visitor-pages.mjs";
const at="2026-12-31T12:00:00Z";
function fixture(){
  const s={id:"fi-pohjanrannan-kylpyla",name:"Pohjanrannan kylpylä",address:"Pohjantie 23, 94400 Keminmaa",website:"https://pohjanranta.fi/palvelut/kylpyla/",environment:"indoor",
    amenities:{classes:{available:null}},sources:{},pools:[{name:"Uima-allas",kind:"leisure",length:13},{name:"Lastenallas",kind:"leisure",temperature:[32,32],temperatureSource:{url:"https://api.lipas.fi/v2/sports-sites/603087",checkedAt:"2026-12-30T04:57:19.600Z"}}]};
  return {market:"fi",facilities:[{id:s.id,municipalityCode:"241",sections:[s]}]};
}
test("Pohjanranta virtual exercise and exact 13m main pool temperature do not redate other pools",()=>{
  const c=fixture(),s=c.facilities[0].sections[0],child=structuredClone(s.pools[1]);
  assert.equal(applyFinnishVisitorFacts(c,at),true);
  assert.equal(s.amenities.classes.available,true);
  assert.match(s.amenities.classes.guidance,/omatoimisesti/);
  assert.deepEqual(s.pools[0].temperature,[27,27]);
  assert.deepEqual(s.pools[1],child);
  const edited=fixture(),e=edited.facilities[0].sections[0];
  e.pools[0].length=12;
  assert.equal(applyFinnishVisitorFacts(edited,at),true);
  assert.equal(e.pools[0].temperature,undefined);
  const f=c.facilities[0],page=finnishVisitorPages("fi",f,at,true)[0];
  assert.throws(()=>applyFinnishVisitorPage(page,s,"<main>Changed</main>",at));
  assert.equal(s.pools[0].temperatureSource.checkedAt,"2026-12-31T11:49:50.501Z");
});
