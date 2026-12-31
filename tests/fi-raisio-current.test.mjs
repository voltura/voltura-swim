import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { municipalAdditions } from "../scripts/fi-municipal-additions.mjs";
const id="fi-raision-uintikeskus-ulpukka";
const route=municipalAdditions.find(p=>p.id===id);
const checkedAt="2026-12-31T04:50:00Z",source={url:route.url,checkedAt};
const html=readFileSync(new URL("./fixtures/raisio-current-2026-12-31.html",import.meta.url),"utf8");
test("Raisio current article restores the exact blank LIPAS seed and preserves holiday entry/water distinction",()=>{
  const facts="https://api.lipas.fi/v1/sports-places/505951";
  const s={id,name:"Raision uintikeskus Ulpukka",environment:"indoor",address:"Eeronkuja 5, 21200 RAISIO",
    location:[60.477835246358,22.1614136028816],website:facts,sources:{facts:{url:facts},hours:{url:facts,checkedAt:""}},
    hours:[],exceptions:[],holidays:[]};
  const f={id,name:s.name,operator:"Raisio",municipalityCode:"680",sections:[s]};
  assert.equal(route.matches(f,s),true);
  const r=route.parse(html,source,id);
  assert.equal(route.ownsPrevious(s,r,new Date(checkedAt)),true);
  assert.equal(r.hours.length,2);
  assert.ok(r.hours.every(g=>g.validFrom==="2026-12-31"&&g.validTo==="2027-01-31"));
  const at=(d,k)=>r.exceptions.find(e=>e.from===d&&e.kind===k).intervals;
  assert.deepEqual(at("2026-12-31","swim"),[{start:360,end:1050}]);
  assert.deepEqual(at("2026-12-31","entry"),[{start:360,end:1020}]);
  assert.deepEqual(at("2027-01-01","swim"),[]);
  assert.deepEqual(at("2027-01-05","swim"),[{start:360,end:1050}]);
  assert.deepEqual(at("2027-01-06","entry"),[{start:660,end:1020}]);
  assert.equal(r.exceptions.length,8);
  assert.throws(()=>route.parse(html.replace("31.12. suljetaan klo 18","31.12. suljetaan klo 17"),source,id),/changed/);
  assert.throws(()=>route.parse(html.replace("</main>","<p>Suljettu huollon vuoksi</p></main>"),source,id),/changed/);
});
