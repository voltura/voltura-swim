import test from "node:test";
import assert from "node:assert/strict";
import {outdoorClosureSpecs,outdoorClosurePool} from "../scripts/fi-outdoor-season-closures.mjs";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
const checkedAt="2026-12-31T15:20:00Z";
const html=(title,url,evidence)=>`<title>${title}</title><link rel="canonical" href="${url}"><main><p>${evidence}</p></main>`;
for(const spec of outdoorClosureSpecs)test(`${spec.name}: winter closure is venue-specific and does not invent a reopening date`,()=>{
  const source={url:spec.url,checkedAt};
  const page=html(spec.title,spec.url,spec.evidence),extra=spec.extraUrl?html(spec.extraTitle,spec.extraUrl,spec.extraEvidence):undefined;
  const pool=outdoorClosurePool(spec,{main:winterDocument(page).digest,...(extra&&{extra:winterDocument(extra).digest})});
  const section={id:spec.id,name:spec.name,address:spec.address,location:spec.point,website:spec.website??spec.url,environment:"outdoor",
    sources:{facts:{url:"https://api.lipas.fi/v1/sports-places/"+spec.lipas},hours:{url:spec.website??spec.url,checkedAt:""}},hours:[],exceptions:[],holidays:[]};
  const f={id:spec.id,name:spec.name,operator:spec.operator,municipalityCode:spec.code,sections:[section]};
  assert.equal(pool.matches(f,section),true);
  const result=pool.parse(page,source,spec.id,extra);
  assert.ok(result.hours[0].week.every(day=>Array.isArray(day)&&day.length===0));
  assert.equal(result.hours[0].validTo,spec.through);
  assert.equal(pool.ownsPrevious(section,result,new Date(checkedAt)),true);
  const v=pool.visitor(section,source);
  assert.equal(v.fields.closure.to,spec.through);
  assert.equal(v.sources.status.url,spec.extraUrl??spec.url);
  const current={...section,...v.fields,hours:result.hours,sources:{...section.sources,...v.sources,hours:source,...(result.hoursSupplement&&{hoursSupplement:result.hoursSupplement})}};
  assert.equal(pool.ownsPrevious(current,result,new Date(checkedAt)),true);
  assert.equal(pool.ownsPrevious({...section,closure:{from:"2026-12-01",to:"2027-06-01",text:"Other independent closure",url:spec.url}},result,new Date(checkedAt)),false);
  assert.throws(()=>pool.parse(page.replace(spec.evidence,"Reopened"),source,spec.id,extra));
  assert.throws(()=>pool.parse(page,{...source,checkedAt:"2027-05-01T10:00:00Z"},spec.id,extra));
  assert.throws(()=>pool.parse(page.replace(/<link[^>]+>/u,""),source,spec.id,extra));
  if(extra)assert.throws(()=>pool.parse(page,source,spec.id,undefined));
  const wrong={...section,environment:"indoor"};
  assert.equal(pool.matches({...f,sections:[wrong]},wrong),false);
});

test("Monninkylä current winter closure uses an exact matched municipal pair",()=>{
  const spec=outdoorClosureSpecs.find(r=>r.id==="fi-monninkylan-maauimala");
  const old=html(spec.title,spec.url,spec.evidence),oldExtra=html(spec.extraTitle,spec.extraUrl,spec.extraEvidence);
  const current=old+"<p>New reviewed article</p>", currentExtra=oldExtra+"<p>New reviewed municipal overview</p>";
  const pool=outdoorClosurePool({...spec,proof:winterDocument(old).digest,extraProof:winterDocument(oldExtra).digest,
    alternate:{...spec.alternate,main:winterDocument(current).digest,extra:winterDocument(currentExtra).digest}});
  const source={url:pool.url,checkedAt:"2027-01-02T06:05:00Z"};
  const result=pool.parse(current,source,pool.id,currentExtra);
  assert.ok(result.hours[0].week.every(day=>day.length===0));
  assert.equal(result.hours[0].validTo,"2027-01-31");
  assert.throws(()=>pool.parse(current,{...source,checkedAt},pool.id,currentExtra));
  assert.throws(()=>pool.parse(current,source,pool.id,oldExtra));
  assert.throws(()=>pool.parse(old,source,pool.id,currentExtra));
});
