import assert from "node:assert/strict";
import test from "node:test";
import {
  brandeSupportingIdentity,sportsparkWidgetProjection,tilstClosureEvidence,westAndTilstRemainingPools as pools,westTilstEvidence,westTilstSources as urls,
} from "../scripts/danish-west-tilst-remaining-hours.mjs";
import {hoursFor,plannedSwimWindows} from "../src/availability.ts";
import {adapterVenueIdentityMatches} from "../scripts/danish-42-identity.mjs";
import {readSourceResponse} from "../scripts/source-response.mjs";
const checkedAt="2026-12-11T13:49:00.000Z";
const now=new Date(checkedAt);
const format=(start,end)=>({start,end});
const dkSeed=JSON.parse(await (await import("node:fs/promises")).readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const destination=p=>{const facility=dkSeed.facilities.find(f=>f.id===p.id);return {facility,section:facility.sections[0]};};
const find=fragment=>pools.find(p=>p.id.includes(fragment));
const source=p=>({url:p.url,checkedAt});
const fixture=()=>({source:"google",last_sync:"2026-10-26 02:30:55",overrides:[],by_day:[
  [{open:"10:00",close:"16:00"}],null,[{open:"06:00",close:"08:00",poolOnly:true},{open:"13:00",close:"16:00"}],
  [{open:"18:00",close:"20:00"}],[{open:"06:00",close:"08:00"},{open:"13:00",close:"16:00"}],
  [{open:"16:00",close:"19:00"}],[{open:"07:00",close:"08:00"},{open:"13:00",close:"16:00"}],
]});
const section=result=>({...result,holidays:[],pools:[]});

test("strict publisher JSON is dynamic and local, facility-only, no dated Christmas or entry promise",()=>{
  const p=find("sportspark");
  const witness=fixture();
  const result=sportsparkWidgetProjection(witness,source(p),"2026-12-11"),s=section(result);
  assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-14"),[]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-15"),[{start:360,end:480,note:"Kun svømmehallen."},format(780,960)]);
  assert.equal(hoursFor(s,s.hours[0],"2026-12-24"),null);
  assert.equal(hoursFor(s,s.hours[1],"2026-12-15"),null);
  assert.deepEqual(plannedSwimWindows(s,s.hours[0],now,{date:"2026-12-15",minute:790,duration:20,length:25}),[]);
  const changed=fixture(); changed.by_day[2][1].close="17:00";
  assert.deepEqual(sportsparkWidgetProjection(changed,source(p),"2026-12-11").hours[0].week[1][1],format(780,1020));
  for(const [patch,re] of [
    [x=>x.overrides={"2026-12-16":null},/notice needs review/],
    [x=>x.overrides=null,/notice needs review/],
    [x=>x.by_day[2][1].open="07:00",/overlapping/],
    [x=>x.by_day[2][0].poolOnly="true",/unknown widget interval/],
    [x=>x.last_sync="2025-11-30 01:11:00",/old or inconsistent/],
  ]){const value=fixture();patch(value);assert.throws(()=>sportsparkWidgetProjection(value,source(p),"2026-12-11"),re);}
});

test("scoped witness retains visible additions, head redirects, new stylesheet and source href changes",()=>{
  const raw='<!doctype html><html><head><title>Pool</title><link rel="canonical" href="https://example.test/"></head><body>'+
    '<main><h1>Pool</h1><article><img src="/hours.jpg"></article></main><footer><p>City</p></footer></body></html>';
  const changed=(a,b)=>{const copy=raw.replace(a,b);assert.notEqual(copy,raw);return copy;};
  for(const h of [
    changed("<main>",'<main hidden>'),
    changed("</main>",'</main><aside role="alert">Closed today.<p>Ask at reception.</p></aside>'),
    changed("<footer>",'<footer><div role="alert">Closed 15 December.</div>'),
    changed('src="/hours.jpg"','src="/replacement.jpg"'),
    changed("</head>",'<style>main {display:none!important}</style></head>'),
  ]) assert.notEqual(westTilstEvidence(h),westTilstEvidence(raw));
  assert.throws(()=>westTilstEvidence(changed("</head>",'<meta http-equiv=" Refresh " content="0;url=/closed/"></head>')),/rendering redirect/);
});

test("Tilst closing JSON is mandatory; a date suppresses only the bounded public programme, never the whole hall",()=>{
  assert.deepEqual(tilstClosureEvidence({closingdays:[]}),[]);
  assert.deepEqual(tilstClosureEvidence({closingdays:[{start:"16.12.2026",slut:"18.12.2026",desc:"Julearrangement"}]}),[
    {from:"2026-12-16",to:"2026-12-18",kind:"swim",label:"Offentlig svømning",unconfirmed:true},
  ]);
  assert.throws(()=>tilstClosureEvidence(undefined),/calendar missing/);
  assert.throws(()=>tilstClosureEvidence({closingdays:[{start:"30.2.2026",slut:"3.3.2026",desc:"Uklart"}]}),/date invalid/);
  assert.deepEqual(tilstClosureEvidence({closingdays:[{start:"24.12.2026",slut:"31.12.2026",desc:"Jul"}]}),[]);
});

test("official supplementary transport refuses replacement destinations and blank Tilst operational API",async()=>{
  const p=find("brande");
  await assert.rejects(p.extra({fetchImpl:async()=>new Response("",{status:302,headers:{location:"/other.jpg"}})}),/redirected|unreviewed/);
  await assert.rejects(p.extra({fetchImpl:async()=>new Response("",{status:200,headers:{refresh:"0; url=/other.jpg"}})}),/redirected/);
  const t=find("tilst");
  await assert.rejects(t.extra({fetchImpl:async url=>new Response(url===urls.closure?"":"sample",{status:200})}),/empty body/);
});

test("catalogue identity and incumbent provenance guard reject before supplemental transport",async()=>{
  const p=find("brande");
  const {facility,section}=destination(p);
  const fetchImpl=async()=>{throw Error("transport reached");};
  const args={facility,section,source:source(p),fetchImpl};
  await assert.rejects(async()=>p.extra(args),/transport reached/);
  const mismatch=structuredClone(section);mismatch.location=[55,9];
  await assert.rejects(async()=>p.extra({...args,section:mismatch}),/venue or basin identity changed/);
  const foreign=structuredClone(section);foreign.sources.hours.url="https://example.test/other/";
  await assert.rejects(async()=>p.extra({...args,section:foreign}),/incumbent hours retained/);
});

test("Brande supporting authority binds same pool and address to exact current timetable",()=>{
  const header=url=>'<html><head><link rel="canonical" href="'+url+'"></head><body>';
  const contact=header(urls.brandeContact)+'<article class="single-page-content"><h2>Brande Hallerne</h2><p>Ole Bendix Vej 1<br>7330 Brande</p></article></body></html>';
  const swim=header(urls.brandeSwim)+'<div class="page-heading"><h1>Svømmehal</h1></div><a href="'+urls.brande+'">Åbningstider</a></body></html>';
  const {facility}=destination(find("brande"));
  const proof=brandeSupportingIdentity(contact,swim);
  assert.deepEqual(proof,{name:"Brande Hallerne",address:"Ole Bendix Vej 1, 7330 Brande"});
  assert.equal(adapterVenueIdentityMatches(proof,facility),true);
  assert.throws(()=>brandeSupportingIdentity(contact.replace("Bendix Vej 1","Bendix Vej 2"),swim),/address/);
  assert.throws(()=>brandeSupportingIdentity(contact.replace("<article ",'<article hidden '),swim),/contact name/);
  assert.throws(()=>brandeSupportingIdentity(contact,swim.replace(urls.brandeSwim,urls.brande)),/canonical route changed/);
  assert.throws(()=>brandeSupportingIdentity(contact,swim.replace(urls.brande+'"',urls.brande+'wrong/"')),/timetable is no longer linked/);
});

test("rotating owned Sportspark programme renews, independent hours and exact basin remaps do not",async()=>{
  for(const name of ["brande","sportspark"]){
    const p=find(name),{facility,section}=destination(p);
    const remap=structuredClone(section);
    remap.pools=[{name:"Replacement aquatics",kind:"lap",length:12}];
    const args={source:source(p),facility,section:remap,fetchImpl:async()=>{throw Error("transport reached");}};
    await assert.rejects(async()=>p.extra(args),/venue or basin identity changed/);
    for(const key of ["reservationOnly","memberSwimming","statusRequired","outdoorStatusRequired"]){
      const changed={...section,[key]:true};
      await assert.rejects(async()=>p.extra({...args,section:changed}),/venue or basin identity changed/);
    }
  }
  const p=find("sportspark"),{facility,section}=destination(p),earlier={...source(p),checkedAt:"2026-12-11T13:42:00.000Z"};
  const live=fixture();live.by_day[2][1].close="17:00";
  const old=sportsparkWidgetProjection(live,earlier,"2026-12-11");
  const owned={...section,hours:old.hours,sources:{...section.sources,hours:earlier,hoursSupplement:{url:urls.theme+"?ver=1",checkedAt:earlier.checkedAt}}};
  const args={source:source(p),facility,section:owned,html:"<p>unavailable for demonstration</p>"};
  await assert.rejects(p.extra(args),/reviewed visible edition changed/);
  const gate=structuredClone(owned);gate.hours.at(-1).week[1]=[{start:360,end:480}];
  await assert.rejects(p.extra({...args,section:gate}),/independent incumbent hours retained/);
  const programme=structuredClone(owned);programme.hours[0].label="12 m";
  await assert.rejects(p.extra({...args,section:programme}),/independent incumbent hours retained/);
});

test("opt-in exact native Brande and Sportspark, primary mutations; Tilst blank closure witness held",{
  skip:!process.env.DK_WEST_TILST_NATIVE,
},async t=>{
  const fetchImpl=(url,options)=>fetch(url,{...options,headers:{"user-agent":"VolturaSwim/1.0 (+https://swim.voltura.se)",...options?.headers}});
  for(const p of pools){
    const r=await fetchImpl(p.url,{redirect:"manual"});assert.equal(r.status,200,p.id);assert.equal(r.url,p.url);
    const html=await readSourceResponse(r,"text");
    if(p.id.includes("tilst")){
      await assert.rejects(p.extra({html,fetchImpl}),/empty body/);
      t.diagnostic("Tilst official calendar returned empty HTTP200, so no publication.");
      continue;
    }
    const d=destination(p);
    const extra=await p.extra({html,fetchImpl,...d,source:source(p)});
    const result=p.parse(html,source(p),p.id,extra),s=section(result);
    if(p.collect) {
      const completed=await p.collect({...d,fetchImpl,source:source(p)});
      assert.equal(adapterVenueIdentityMatches(completed.identity,d.facility),true);
      assert.deepEqual(completed.hours,result.hours);
    }
    assert.deepEqual(s.exceptions,[]);
    assert.equal(s.preserveExistingExceptions,true);
    assert.equal(s.hours[0].validTo,"2026-12-20");
    assert.equal(hoursFor(s,s.hours[0],"2026-12-24"),null);
    assert.equal(hoursFor(s,s.hours.find(g=>g.kind==="entry"),"2026-12-19"),null);
    assert.deepEqual(plannedSwimWindows(s,s.hours[0],now,{date:"2026-12-19",minute:830,duration:20,length:25}),[]);
    for(const htmlEdit of [
      h=>h.replace(/<\/head>/iu,'<meta http-equiv="refresh" content="0;url=/elsewhere/"></head>'),
      h=>h.replace(/<footer\b[^>]*>/iu,m=>m+'<aside role="alert">Svømmehallen holder lukket 16. december.<p>Spørg receptionen.</p></aside>'),
      h=>h.replace(/<\/body>/iu,'<aside role="alert">Ingen offentlig svømning 16. december.</aside></body>'),
    ]){const changed=htmlEdit(html);assert.notEqual(changed,html);assert.throws(()=>p.parse(changed,source(p),p.id,extra));}
    if(p.id.includes("brande")){
      assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-16"),[format(900,1080)]);
      assert.deepEqual(hoursFor(s,s.hours[1],"2026-12-16"),[{...format(1080,1180),restricted:true}]);
      assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-18"),[format(600,700),format(900,1060)]);
      assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-19"),[format(600,760)]);
      assert.throws(()=>p.parse(html,source(p),p.id,Buffer.from("other image")),/poster bytes changed/);
      assert.throws(()=>p.parse(html.replace(urls.poster,"https://www.brande-hallerne.dk/other.jpg"),source(p),p.id,extra),/edition changed/);
    }else{
      assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-19"),[format(420,480),format(780,960)]);
      const changed=html.replace('"13:00","close":"16:00"','"13:00","close":"17:00"');
      assert.notEqual(changed,html);
      const holidayShift=section(p.parse(changed,source(p),p.id,extra));
      assert.deepEqual(hoursFor(holidayShift,holidayShift.hours[0],"2026-12-15"),[format(360,480),format(780,1020)]);
      assert.throws(()=>p.parse(html,source(p),p.id,{...extra,text:extra.text.replace("Priority 1", "Other priority")}),/alternate-week priority/);
    }
    t.diagnostic(p.id+" native approval through 20 Dec only.");
  }
});
