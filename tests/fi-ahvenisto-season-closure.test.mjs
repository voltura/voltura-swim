import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ahvenistoSeasonClosure as pool } from "../scripts/fi-ahvenisto-season-closure.mjs";
const html=readFileSync(new URL("./fixtures/ahvenisto-winter-2026-12-31.html",import.meta.url),"utf8"),
  id=pool.id,name="Ahveniston maauimala",source={url:pool.url,checkedAt:"2026-12-31T04:50:00Z"};
test("Ahvenisto seasonal closure only applies to the exact outdoor pool, with no guessed reopening",()=>{
  const website="https://api.lipas.fi/v1/sports-places/515409";
  const s={id,name,website,environment:"outdoor",address:"Olympiakatu 18-20, 13130 Hämeenlinna",
    location:[60.9931438777761,24.4217171307943],sources:{facts:{url:website},hours:{url:website,checkedAt:""}},
    hours:[],exceptions:[],holidays:[],visit:{notes:[],links:[]}};
  const f={id,name,operator:"Hämeenlinna",municipalityCode:"109",sections:[s]};
  assert.equal(pool.matches(f,s),true);
  const r=pool.parse(html,source,id);
  assert.equal(pool.ownsPrevious(s,r,new Date(source.checkedAt)),true);
  assert.equal(r.hours[0].validTo,"2027-03-31");
  assert.ok(r.hours[0].week.every(d=>d.length===0));
  const visitor=pool.visitor(s,source);
  assert.equal(visitor.fields.closure.to,"2027-03-31");
  assert.ok(visitor.fields.closure.text.includes("tarkkaa avauspäivää ei ole ilmoitettu"));
  assert.equal(pool.matches(f,{...s,environment:"indoor"}),false);
  assert.throws(()=>pool.parse(html.replace("loppukeväästä 2027","tammikuussa 2027"),source,id),/changed/);
  assert.throws(()=>pool.parse(html,{...source,checkedAt:"2027-04-01T04:50:00Z"},id),/changed/);
});
