import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { finnishTicketDocumentReviews as docs } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketDocuments, finnishTicketDocumentActivationAge } from "../scripts/fi-ticket-documents.mjs";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages, finnishTicketActivationAge } from "../scripts/fi-ticket-pages.mjs";
import { tampereChildPass } from "../scripts/fi-tampere-child-pass.mjs";
import { finnishAdmissionRecoveryGroups,boundedDocumentActivationFetch,boundedPageActivationFetch,FI_ADMISSION_RECOVERY_LIMIT } from "../scripts/fi-admission-recovery.mjs";
import { fetchFinnishAdmissionRecoveryPage,finnishDirectMunicipalAdmissionSource } from "../scripts/fi-browser-source.mjs";
import { finnishTicketArticle } from "../scripts/fi-ticket-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
const seed=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2026-12-31T22:00:00.000Z",before="2026-12-31T21:59:59Z",oldAt="2026-12-30T00:00:00Z";
const espooIds=["fi-espoonlahden-uimahalli","fi-keski-espoon-uimahalli","fi-matinkylan-uimahalli","fi-leppavaaran-uimahalli"];
const espooUrl="https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit";
const turkuUrls=[
  "https://www.turku.fi/liikunta/liikuntapalveluiden-hinnasto",
  "https://www.turku.fi/liikunta/liikuntarannekkeet-ja-kausituotteet/liikuntaranneke",
];
function previewFacility(item,admission){
  const facility=structuredClone(seed.facilities.find(f=>f.id===(item.facility??item.section)));
  const section=facility.sections.find(s=>s.id===item.section);
  Object.assign(facility,{id:item.facility??item.section,name:item.owner??facility.name,municipalityCode:item.code});
  if(item.operator!==undefined)facility.operator=item.operator;
  Object.assign(section,{id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
    reservationOnly:item.reservationOnly,admission:structuredClone(admission)});
  delete section.closure;delete section.nonPublicAccess;delete facility.upcoming;
  return facility;
}
function catalogue(facilities){
  const c=structuredClone(seed);c.facilities=facilities;delete c.cardThumbnails;return c;
}
function espoo(){
  return espooIds.map(id=>{
    const [old,next]=docs.filter(x=>x.section===id);
    return previewFacility(next,[{...old.offer,url:old.url,checkedAt:oldAt}]);
  });
}
function pieksamaki(){
  const old=docs.find(x=>x.section==="fi-pieksamaen-uimahalli"&&!x.from),next=docs.find(x=>x.section==="fi-pieksamaen-uimahalli"&&x.from);
  return {next,f:previewFacility(next,[{...old.offer,url:old.url,checkedAt:"2026-12-31T10:46:05.058Z"}])};
}
function tampere(){
  return tampereChildPass.map(item=>previewFacility(item,item.supplementalAdmission.offers.map(row=>({...row,url:item.supplementalAdmission.url,checkedAt:"2026-12-31T21:50:00Z"}))));
}
test("New Year exact unchanged Espoo rate activates once, grouped across five sections and never early",()=>{
  const candidate=catalogue(espoo());
  assert.equal(finnishAdmissionRecoveryGroups(candidate,before).filter(g=>g.effective).length,0);
  const groups=finnishAdmissionRecoveryGroups(candidate,at),group=groups.find(g=>g.url===espooUrl);
  assert.ok(group?.effective);assert.equal(group.entries.length,5);assert.equal(group.bundle,undefined);
  for(const f of candidate.facilities){
    for(const p of finnishTicketDocuments("fi",f,at,true).filter(x=>x.item.from==="2027-01-01")){
      const s=f.sections.find(s=>s.id===p.sectionId);
      assert.ok(finnishTicketDocumentActivationAge(p.item,s,at)!==undefined);
      assert.equal(finnishTicketDocumentActivationAge(p.item,s,before),undefined);
      s.admission[0].prices=["Independent correction"];
      assert.equal(finnishTicketDocumentActivationAge(p.item,s,at),undefined);
    }
  }
  assert.equal(finnishAdmissionRecoveryGroups(candidate,at).filter(g=>g.effective).length,0);
  const renewed=catalogue(espoo());
  for(const f of renewed.facilities){
    for(const p of finnishTicketDocuments("fi",f,at,true).filter(x=>x.item.from==="2027-01-01")){
      const s=f.sections.find(s=>s.id===p.sectionId);
      s.admission=[{...p.item.offer,url:p.url,checkedAt:at}];
      assert.equal(finnishTicketDocumentActivationAge(p.item,s,"2026-12-31T22:30:00Z"),undefined);
    }
  }
});
test("Explicit new-year supplemental products activate against exact fresh ordinary ownership without re-dating it",()=>{
  const c=catalogue(tampere());
  const group=finnishAdmissionRecoveryGroups(c,at).find(g=>g.effective);
  assert.equal(group.entries.length,4);
  for(const f of c.facilities){
    const p=finnishTicketPages("fi",f,at,true).find(x=>x.item.from==="2027-01-01"&&x.item.supplementalAdmission),s=f.sections.find(x=>x.id===p.sectionId);
    assert.ok(finnishTicketActivationAge(p.item,s,at)!==undefined);
    assert.equal(finnishTicketActivationAge(p.item,s,before),undefined);
    s.admission[0].prices=["Independent price"];
    assert.equal(finnishTicketActivationAge(p.item,s,at),undefined);
  }
});
test("Effective bundle uses fixed listing+PDF, counts two units, rejects nonreviewed sources and duplicate GETs",async()=>{
  const {next,f}=pieksamaki(),c=catalogue([f]);
  assert.equal(finnishAdmissionRecoveryGroups(c,before).filter(g=>g.effective).length,0);
  const [g]=finnishAdmissionRecoveryGroups(c,at);
  assert.ok(g.effective&&g.bundle);assert.equal(g.url,next.url);assert.equal(g.listing,next.listing);
  const calls=[];
  const request=boundedDocumentActivationFetch(async (url,options)=>{
    calls.push(url);assert.ok(options.signal);return new Response("OK");
  },g.url,g.listing,performance.now()+1000,()=>true);
  assert.throws(()=>request("https://example.org/other"),/budget/);
  assert.throws(()=>request(g.listing,{method:"POST"}),/budget/);
  await request(g.listing);await request(g.url);
  assert.throws(()=>request(g.url),/budget/);
  assert.deepEqual(calls,[g.listing,g.url]);
  assert.throws(()=>boundedDocumentActivationFetch(()=>{},"https://example.org/file",g.listing,performance.now()+100,()=>true));
  const once=boundedPageActivationFetch(async (url,options)=>{assert.equal(url,espooUrl);assert.ok(options.signal);return new Response("OK");},espooUrl,performance.now()+1000,()=>true);
  await once(espooUrl);assert.throws(()=>once(espooUrl),/budget/);
  const keepAlive=setTimeout(()=>{},100);
  try{
    const late=boundedDocumentActivationFetch((_u,o)=>new Promise((resolve,reject)=>o.signal.addEventListener("abort",()=>reject(o.signal.reason),{once:true})),
      g.url,g.listing,performance.now()+25,()=>true);
    await assert.rejects(late(g.listing),{name:"TimeoutError"});
    assert.throws(()=>late(g.url),e=>e.name==="TimeoutError"||/budget/u.test(e.message));
  }finally{clearTimeout(keepAlive);}
});
test("Activation priority still reserves ordinary fair recovery within eight source units",()=>{
  const normal=[],urls=new Set();
  for(const item of finnishTicketTables){
    if(item.from||item.read||item.reservationOnly||urls.has(item.url))continue;
    const f=previewFacility(item,(item.updated??item.offers).map(row=>({...row,url:item.url,checkedAt:oldAt})));
    if(!finnishAdmissionRecoveryGroups(catalogue([f]),at).length)continue;
    normal.push(f);urls.add(item.url);if(normal.length===16)break;
  }
  const c=catalogue([...espoo(),...tampere(),pieksamaki().f,...normal]);
  for(let i=0;i<48;i++){
    const when=new Date(Date.parse(at)+i*1800000).toISOString(),groups=finnishAdmissionRecoveryGroups(c,when);
    assert.ok(groups.reduce((n,g)=>n+(g.bundle?2:1),0)<=FI_ADMISSION_RECOVERY_LIMIT);
    assert.ok(groups.filter(g=>g.effective).reduce((n,g)=>n+(g.bundle?2:1),0)<=3);
    assert.ok(groups.filter(g=>!g.effective&&!g.custom).length>=4);
    if(i%2===1)assert.equal(groups[0].effective,undefined);
    assert.equal(groups.length,new Set(groups.map(g=>g.url)).size);
  }
});
test("Turku exact reviewed tariff URLs use one Finnish-header GET without timeout/browser detour",async()=>{
  for(const url of turkuUrls){
    assert.ok(finnishDirectMunicipalAdmissionSource(url));
    for(const readPage of [fetchFinnishAdmissionRecoveryPage]){
      let calls=0;
      const html=await readPage(url,{fetchImpl:async(target,options)=>{
        assert.equal(target,url);calls++;assert.match(new Headers(options.headers).get("accept-language"),/^fi-FI/u);
        const r=new Response("<main>Official</main>",{headers:{"content-type":"text/html"}});Object.defineProperty(r,"url",{value:url});return r;
      }});
      assert.equal(calls,1);assert.match(html,/Official/u);
    }
  }
  assert.equal(finnishDirectMunicipalAdmissionSource(turkuUrls[0]+"/other"),false);
});
test("Opt-in live source verification: Turku directly reachable current series-pass proof, no future publication",{
  skip:process.env.VOLTURA_LIVE_FI_TURKU_DIRECT!=="1",
},async()=>{
  // The main city tariff endpoint is intermittently slow even with the
  // Finnish representation. Deterministic tests above enforce one direct
  // attempt, and the ordinary path retains the reviewed timeout fallback.
  const url=turkuUrls[1],html=await fetchFinnishAdmissionRecoveryPage(url,{retries:0,timeoutMs:4000,fetchImpl:globalThis.fetch});
  const digest=finnishTicketArticle(html,url).digest;
  assert.ok(finnishTicketTables.some(i=>i.url===url&&i.from==="2027-01-01"&&i.digest===digest));
});
test("Opt-in simulation at effective local midnight: shared Espoo edition verifies five exact old rows in one download",{
  skip:process.env.VOLTURA_LIVE_FI_EFFECTIVE_ACTIVATION!=="1",
},async()=>{
  const c=catalogue(espoo()),html=await fetchNordicSource(espooUrl,{retries:0});
  let calls=0;
  const after=await refreshNordicCatalogue(c,{now:new Date(at),reviewedSeed:structuredClone(c),enableAdmissionRecovery:true,
    download:async url=>{if(url===espooUrl){calls++;return html;}throw Error("Unavailable independent source");},
    fetchImpl:async()=>new Response(null,{status:404}),report:()=>{}});
  assert.equal(calls,1);
  let fields=0;
  for(const f of after.facilities){
    const prior=c.facilities.find(x=>x.id===f.id);
    for(const p of finnishTicketDocuments("fi",prior,at,true).filter(x=>x.item.from==="2027-01-01")){
      const s=f.sections.find(s=>s.id===p.sectionId);
      assert.equal(s.admission[0].checkedAt,at);assert.deepEqual(s.admission[0].prices,p.item.offer.prices);fields++;
    }
  }
  assert.equal(fields,5);
});
test("Opt-in simulation at effective midnight: direct document bundle renews exact old rate from two public GETs",{
  skip:process.env.VOLTURA_LIVE_FI_EFFECTIVE_ACTIVATION!=="1",
},async()=>{
  const {next,f}=pieksamaki(),c=catalogue([f]),calls=[];
  const after=await refreshNordicCatalogue(c,{now:new Date(at),reviewedSeed:structuredClone(c),enableAdmissionRecovery:true,
    fetchImpl:async(url,options)=>{assert.ok([next.url,next.listing].includes(String(url)));calls.push(String(url));return fetch(url,options);},
    canStartSource:()=>calls.length<2,report:()=>{}});
  assert.deepEqual(calls,[next.listing,next.url]);
  assert.equal(after.facilities[0].sections[0].admission[0].checkedAt,at);
  assert.deepEqual(after.facilities[0].sections[0].admission[0].prices,next.offer.prices);
});
