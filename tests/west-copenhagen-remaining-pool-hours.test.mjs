import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { load } from "cheerio";
import { fetchWestCopenhagenBrowser,matchesWestCopenhagenEdition,westCopenhagenEvidence,westCopenhagenRemainingPools,westCopenhagenWeek } from "../scripts/west-copenhagen-remaining-pool-hours.mjs";
import { preserveVerifiedClosures } from "../scripts/nordic-reviewed-sections.mjs";
import { adapterVenueIdentityMatches } from "../scripts/danish-42-identity.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { hoursFor,plannedSwimWindows } from "../src/availability.ts";
const seed=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const at="2026-12-11T13:50:00.000Z", next="2026-12-11T13:54:00.000Z";
const get=(c,a)=>c.facilities.find(f=>f.id===a.id);
const urls=a=>[a.url,a.url.replace(/hallens-aabningstider$/u,"ferie-og-lukkedage"),
  a.url.replace(/hallens-aabningstider$/u,"ferieaabningstider"),...(a.id.startsWith("dk-taastrup")?[new URL("/aktiviteter/stilleaften",a.url).href]:[])];
const fetchRecord=(a,facility,stamp=at,options={})=>a.collect({
  facility,section:facility.sections[0],source:{url:a.url,checkedAt:stamp},fetchImpl:fetch,...options,
});
const update=(input,a,parsed,checkedAt)=>{
  const f=structuredClone(input),s=f.sections[0];
  Object.assign(s,{hours:parsed.hours,exceptions:parsed.exceptions,
    sources:{...s.sources,hours:{url:a.url,checkedAt},hoursSupplement:parsed.hoursSupplement}});
  return f;
};

test("synthetic minimal weekday structure parses splits and refuses ambiguous times",()=>{
  const text=["Mandag","Tirsdag","Onsdag","Torsdag","Fredag","Lørdag","Søndag"].map(d=>
    `<p><strong>${d}:</strong> 06:30-09:00*, 12:00–21:00</p>`).join("");
  const $=load(text);
  assert.deepEqual(westCopenhagenWeek($,$("p"))[0],[{start:390,end:540},{start:720,end:1260}]);
  $("body").append("<p><strong>Mandag</strong> 12:00–14:00</p>");
  assert.throws(()=>westCopenhagenWeek($,$("p")),/duplicate/u);
  const a=westCopenhagenRemainingPools[0];
  const base=`<html><head><title>Hallens åbningstider</title><link rel="canonical" href="${a.url}"></head><body><main id="hovedindhold" role="main"><h1>Hallens åbningstider</h1></main></body></html>`;
  for(const changed of [base.replace("<body>","<body hidden>"),base.replace("<html>","<html inert>"),
    base.replace("</head>",'<meta http-equiv="refresh" content="0; URL=/flyttet"></head>')]){
    assert.throws(()=>westCopenhagenEvidence(changed,a.url,"Hallens åbningstider"),/identity or visibility/u);
  }
  assert.notEqual(westCopenhagenEvidence(base,a.url,"Hallens åbningstider").digest,
    westCopenhagenEvidence(base.replace("</head>","<style>main{display:none}</style></head>"),a.url,"Hallens åbningstider").digest);
});

test("identity mismatch, future proof and exhausted local edition fail before a fetch",async()=>{
  for(const a of westCopenhagenRemainingPools){
    const base=structuredClone(get(seed,a)),reject=()=>assert.fail("unexpected fetch");
    const moved=structuredClone(base);moved.sections[0].address="another hall";
    await assert.rejects(fetchRecord(a,moved,at,{fetchImpl:reject}),/catalogue identity/u);
    await assert.rejects(fetchRecord(a,base,"2027-01-03T23:15:00Z",{fetchImpl:reject}),/horizon/u);
    await assert.rejects(fetchRecord(a,base,"2026-12-11T08:30:00Z",{fetchImpl:reject}),/horizon/u);
    await assert.rejects(fetchRecord(a,base,at,{fetchImpl:async url=>Object.defineProperty(new Response("",{status:403}),"url",{value:url}),
      browserRead:async()=>new Map()}),/document identity/u);
  }
});

test("Høje-Taastrup accepts successive published closures without discarding independent changes",()=>{
  const closure={from:"2026-12-24",to:"2026-12-26",intervals:[]};
  const open={from:"2026-12-21",to:"2026-12-21",kind:"swim",intervals:[{start:660,end:1050}]};
  const edition={hours:[{kind:"swim",label:"Ferie"}],exceptions:[closure,open],hoursSupplement:{url:"https://floengsv.dk/"}};
  const section={hours:edition.hours,sources:{hoursSupplement:edition.hoursSupplement},exceptions:[]};
  for(let i=0;i<4;i++){
    section.exceptions=preserveVerifiedClosures(section.exceptions,edition.exceptions,edition.hours);
    assert.ok(matchesWestCopenhagenEdition(edition,section));
  }
  assert.deepEqual(section.exceptions,[open,closure]);
  for(const exceptions of [[open],[closure,open,closure],[open,{...closure,to:"2026-12-27"}]]){
    assert.equal(matchesWestCopenhagenEdition(edition,{...section,exceptions}),false);
  }
});

test("native exact municipal evidence against immutable DK and per-hall last-good",{
  skip:process.env.WEST_COPENHAGEN_LIVE!=="1",
},async t=>{
  const root="https://voltura.se/swim/data/dk/", pointer=await fetch(root+"current.v1.json").then(r=>r.json());
  const live=await fetch(root+"releases/"+pointer.release+"/catalog.v1.json").then(r=>r.json());
  t.diagnostic("Immutable DK "+pointer.release);
  const ok=[];
  for(const a of westCopenhagenRemainingPools){
    const input=get(live,a), pages=new Map();
    const first=await fetchRecord(a,input,at,{browserRead:async list=>{
      assert.deepEqual(list,urls(a));
      const raw=await fetchWestCopenhagenBrowser(list);
      for(const row of raw)pages.set(...row);
      return raw;
    }});
    assert.deepEqual(first.identity,{name:input.name,address:a.id.includes("floeng")?
      "Fløng Byvej 24, 2640 Hedehusene":"Parkvej 78A, 2630 Taastrup"});
    assert.equal(adapterVenueIdentityMatches(first.identity,input),true);
    assert.equal(adapterVenueIdentityMatches(first.identity,get(live,westCopenhagenRemainingPools.find(other=>other!==a))),false);
    const revised=update(input,a,first,at),s=revised.sections[0];
    validateMarketCatalogue("dk",{...live,cardThumbnails:undefined,facilities:[revised]});
    const ordinary=s.hours[0],holiday=s.hours.at(-2),entry=s.hours.at(-1),isFlong=a.id.includes("floeng");
    assert.equal(holiday.facilityOnly,true);
    assert.equal(hoursFor(s,ordinary,"2026-12-21"),null);
    assert.equal(hoursFor(s,holiday,"2027-01-04"),null);
    assert.deepEqual(hoursFor(s,holiday,"2026-12-24"),[]);
    assert.deepEqual(hoursFor(s,holiday,"2026-12-31"),isFlong?[]:[{start:450,end:810}]);
    assert.deepEqual(hoursFor(s,holiday,"2027-01-02"),[{start:540,end:870}]);
    assert.equal(hoursFor(s,entry,"2027-01-02"),null);
    assert.deepEqual(plannedSwimWindows(s,holiday,new Date(at),{date:"2027-01-02",minute:600,duration:20}),[]);
    assert.equal(ordinary.week[2].some(x=>x.restricted),!isFlong);
    assert.deepEqual(s.photos,input.sections[0].photos);
    assert.deepEqual(s.pools,input.sections[0].pools);
    const mocked=async url=>{
      assert.ok(pages.has(url));
      return Object.defineProperty(new Response(pages.get(url),{headers:{"content-type":"text/html"}}),"url",{value:url});
    };
    const repeated=await fetchRecord(a,JSON.parse(JSON.stringify(revised)),next,{fetchImpl:mocked});
    assert.equal(repeated.hoursSupplement.checkedAt,next);
    const [main,witness]=urls(a);
    const mutate=[
      [main,html=>html.replace(/<\/head>/iu,'<style>main {display:none!important}</style></head>')],
      [main,html=>html.replace(/<body\b/iu,"<body hidden")],
      [witness,html=>html.replace(/<main\b/iu,'<aside role="alert"><h3>28. december</h3><p>Svømmehallen er lukket.</p></aside><main')],
    ];
    for(const [target,change] of mutate){
      await assert.rejects(fetchRecord(a,revised,next,{fetchImpl:async(url)=>{
        if(url!==target)return mocked(url);
        const before=pages.get(url), after=change(before);
        assert.notEqual(after,before);
        return Object.defineProperty(new Response(after,{headers:{"content-type":"text/html"}}),"url",{value:url});
      }}),/visibility|timetable/u);
      assert.equal(s.sources.hours.checkedAt,at);
    }
    const independent=structuredClone(revised);
    independent.sections[0].exceptions.push({from:"2026-12-28",to:"2026-12-28",kind:"swim",intervals:[]});
    await assert.rejects(fetchRecord(a,independent,next,{fetchImpl:mocked}),/independent catalogue edition/u);
    ok.push(a.id);
  }
  assert.deepEqual(ok,["dk-floeng-svoemmehal","dk-taastrup-svoemmehal"]);
});
