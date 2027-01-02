import test from "node:test";
import assert from "node:assert/strict";
import { balstaWhirlpoolPages, collectBalstaRehabWhirlpool, verifyBalstaWhirlpoolPage } from "../scripts/swedish-balsta-rehab-whirlpool.mjs";
const now="2027-01-02T12:00:00Z";
const site="https://www.habo.se/uppleva-och-gora/balsta-simhall.html";
const pool={name:"Bubbelpool (rehabavdelningen)",kind:"leisure",length:2.5,width:2.5};
const section=()=>({id:"medley-balsta-simhall",name:"Bålsta simhall",website:site,address:"Badhusvägen 1",environment:"indoor",pools:[
  {name:"25-metersbassängen",kind:"lap",length:25,lanes:8},{name:"Multibassängen",kind:"teaching"},
  {name:"Småbarnsbassängen",kind:"leisure"},{name:"Rehabbassängen",temperatureApproximate:34}
],amenities:{hotTub:{available:true}},visit:{notes:["Independent visit note"],links:[{title:"Independent link",url:site}]},sources:{visit:{url:site,checkedAt:"2026-12-30T00:00:00Z"}}});
const facility=()=>({id:"medley-balsta-simhall",name:"Bålsta simhall",operator:"Håbo kommun",municipalityCode:"0305",sections:[section()]});
function html(r,proof=r.proof){return '<title>'+r.title+'</title><link rel="canonical" href="'+r.url+'"><main><h1>'+r.heading+'</h1>'+proof.map(p=>'<p>'+p+'</p>').join("")+'</main>';}
const pages=new Map(balstaWhirlpoolPages.map(r=>[r.url,html(r)]));
const collect=(f,old,ps=pages)=>collectBalstaRehabWhirlpool(f,old,now,async u=>ps.get(u),async(_,read)=>read());
test("Bålsta exact installed new rehab whirlpool is separate and preserves every independent datum",async()=>{
  for(const r of balstaWhirlpoolPages)assert.equal(verifyBalstaWhirlpoolPage(html(r),r),true);
  const old=facility(),out=await collect(old);
  assert.deepEqual(out.sections[0].pools,[...old.sections[0].pools,pool]);
  assert.deepEqual(out.sections[0].sources,old.sections[0].sources);
  assert.deepEqual(out.sections[0].amenities,old.sections[0].amenities);
  assert.ok(out.sections[0].visit.notes.includes(old.sections[0].visit.notes[0]));
  assert.equal(out.sections[0].visit.links.length,3);
  assert.equal(out.sections[0].pools[4].temperature,undefined);
  assert.deepEqual(await collect(out),out);
  assert.deepEqual(await collect(old,out.sections[0],new Map()),out);
});
test("Bålsta requires exact site, independent installed dimension, and no competing pool",async()=>{
  for(const r of balstaWhirlpoolPages){
    const changed=new Map(pages);changed.set(r.url,html(r,r.proof.slice(0,-1)));
    assert.deepEqual(await collect(facility(),undefined,changed),facility());
    assert.equal(verifyBalstaWhirlpoolPage(html(r).replace(r.url,r.url+"-other"),r),false);
  }
  for(const modify of [
    f=>f.operator="Other",f=>f.sections[0].address="Other",f=>f.sections[0].pools[3].name="Other",
    f=>f.sections[0].pools.push({name:"Bubbelpool",kind:"leisure"}),
    f=>f.sections.push(section())
  ]){
    const f=facility();modify(f);assert.deepEqual(await collect(f),f);
  }
});
