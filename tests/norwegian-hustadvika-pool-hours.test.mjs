import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { fetchHustadvikaExact, hustadvikaProof, hustadvikaSources as src } from "../scripts/norwegian-hustadvika-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
const ids={e:"no-elnesvagen-svommehall",i:"no-eide-svommehall"};
const sibling="no-oppkok-elnesvagen";
const at=new Date("2026-12-11T12:25:00Z"),next=new Date("2026-12-11T12:35:00Z");
const get=(d,key)=>d.facilities.find(f=>f.id===(ids[key]??key));
const section=(d,key)=>get(d,key).sections[0];
const windows=(s,date,kind="swim")=>hoursFor(s,s.hours.find(h=>h.kind===kind),date);
const plan=(s,date,minute)=>plannedSwimWindows(s,s.hours.find(h=>h.kind==="swim"),at,{date,minute,duration:20});

test("Hustadvika authority requires actual municipality and programme subject",()=>{
  assert.throws(()=>hustadvikaProof("e","<html><main><h1>Elnesvågen svømmehall</h1></main></html>"),/identity/u);
  assert.throws(()=>hustadvikaProof("other",""),/authority/u);
});
test("Hustadvika current immutable and three exact official editions with independent provenance guards",
 {skip:process.env.HUSTADVIKA_LIVE!=="1"},async t=>{
  const root="https://voltura.se/swim/data/no/";
  const pointer=await (await fetch(root+"current.v1.json")).json();
  assert.match(pointer.release,/^\d{8}T\d{9}Z$/u);
  const immutable=await fetch(root+"releases/"+pointer.release+"/catalog.v1.json");
  assert.equal(immutable.status,200);
  assert.match(immutable.headers.get("cache-control"),/immutable/u);
  const original=await immutable.json();
  const actual={...original,cardThumbnails:undefined,facilities:original.facilities.filter(f=>[...Object.values(ids),sibling].includes(f.id))};
  const pages=new Map(await Promise.all(Object.values(src).map(async url=>{
    return [url,await fetchHustadvikaExact(url,fetch)];
  })));
  t.diagnostic("Immutable NO "+pointer.release+"; "+pages.size+" canonical municipal pages");
  const calls=[];
  const collect=(snapshot,now,rows=pages)=>refreshNordicCatalogue(snapshot,{now,report(){},fetchImpl:async url=>{
    calls.push(url);
    const html=rows.get(url);
    if (html?.redirect) return new Response(null,{status:302,headers:{location:html.redirect}});
    const headers=new Headers({"content-type":"text/html"});
    if(html?.refresh) headers.set("refresh","0; url=/nye-apningstider");
    return Object.defineProperty(new Response(html?.body??html??"",{status:html===undefined?404:200,headers}),"url",{value:url});
  }});
  const first=await collect(actual,at);
  const e=section(first,"e"),i=section(first,"i");
  assert.equal(calls.filter(url=>url===src.hub).length,1,"shared authority read only once");
  const steady=await collect(first,next);
  for(const key of ["e","i"]){
    const old=section(actual,key), inUse=section(steady,key);
    assert.equal(inUse.sources.hours.checkedAt,next.toISOString());
    const expected=structuredClone(old.amenities);
    if(key==="e") for(const field of ["classes","babysim"]) {
      if(expected[field]?.available==null && !expected[field]?.source) expected[field]={available:true,source:e.sources.hours};
    }
    assert.deepEqual(inUse.amenities,expected);
    for(const k of ["photos","pools","booking","location","address","website","notices","closure"]) assert.deepEqual(inUse[k],old[k],k);
    assert.ok(inUse.hours[0].facilityOnly);assert.equal(inUse.hours[0].poolLength,undefined);
    assert.equal(windows(inUse,"2026-12-12","entry"),null);
    assert.deepEqual(plan(inUse,"2026-12-12",700),[]);
  }
  assert.deepEqual(get(steady,sibling),get(actual,sibling));
  assert.deepEqual(windows(e,"2026-12-11"),[{start:1080,end:1140,note:"Fellessvømming"}]);
  assert.equal(windows(e,"2027-01-06")[0].restricted,true);
  assert.equal(windows(e,"2026-12-12")[0].restricted,true);
  assert.deepEqual(windows(e,"2026-12-14"),[]);
  assert.deepEqual(windows(e,"2026-12-27"),[]);
  assert.equal(windows(e,"2026-12-28"),null);
  assert.equal(windows(e,"2027-01-03"),null);
  assert.equal(windows(e,"2027-01-18"),null);
  assert.match(e.admission[0].prices[0],/80 kr/u);
  assert.match(e.admission[0].terms[0],/egen/u);
  assert.equal(windows(i,"2026-12-16")[0].restricted,true);
  assert.equal(windows(i,"2026-12-18"),null);
  const saturday=windows(i,"2026-12-19");
  assert.deepEqual(saturday.map(x=>[x.start,x.end,Boolean(x.restricted)]),[[600,660,true],[660,780,true],[780,840,true]]);
  assert.equal(windows(i,"2026-12-23"),null);
  assert.equal(windows(i,"2026-12-26"),null);
  assert.equal(windows(i,"2027-01-02"),null);
  assert.match(i.admission[0].prices[1],/4 eller flere.*200 kr/u);
  assert.match(i.visit.notes.join(" "),/15.15 uten sluttid/u);
  assert.match(i.visit.notes.join(" "),/ikke en bekreftelse på bassengheis/u);
  const alert='<section role="alert"><h2>19. desember</h2><p>Stengt hele dagen.</p></section>';
  for (const [key,other] of [["e","i"],["i","e"]]) {
    const html=pages.get(src[key]), $=load(html,{sourceCodeLocationInfo:true});
    const main=$("main").get(0).sourceCodeLocation, end=main.endTag.endOffset;
    const formEnd=$("form#aspnetForm").get(0).sourceCodeLocation.endTag.endOffset;
    const nav=$("nav#mainMenuContainer").get(0).sourceCodeLocation.startTag.endOffset;
    const footer=$("footer.footer").get(0).sourceCodeLocation.startTag.endOffset;
    const actualLink=$("main a[href]").toArray().find(a=>a.attribs.href?.includes("/tjenester/"));
    const href=actualLink.sourceCodeLocation.attrs.href;
    const cases=[
      html.slice(0,main.startOffset)+'<div hidden>'+html.slice(main.startOffset,end)+'</div>'+alert+html.slice(end),
      html.slice(0,end)+alert+html.slice(end),
      html.slice(0,end)+" 19. desember: stengt hele dagen. "+html.slice(end),
      html.slice(0,formEnd)+alert+html.slice(formEnd),
      html.slice(0,footer)+alert+html.slice(footer),
      html.slice(0,nav)+alert+html.slice(nav),
      html.replace("</head>",'<meta http-equiv="refresh" content="0;url=/stengt/"></head>'),
      html.replace("</head>","<style>main.main {display:none!important}</style></head>"),
      html.replace("</head>",'<link rel="canonical" href="/different-venue/"></head>'),
      html.replace(/<body\b/u,"<body hidden"),
      html.replace(/<html\b/u,"<html inert"),
      {redirect:src[key]+"?alternate=1"},{body:html,refresh:true},
      html.slice(0,href.startOffset)+'href="/different-venue/"'+html.slice(href.endOffset),
    ];
    for(const [index,changed] of cases.entries()) {
      const out=await collect(first,next,new Map(pages).set(src[key],changed));
      assert.deepEqual(section(out,key),section(first,key),key+" mutation "+index);
      assert.equal(section(out,other).sources.hours.checkedAt,next.toISOString());
    }
    const ordinaryNav=html.slice(0,nav)+'<span>Ny navigasjonstekst</span>'+html.slice(nav);
    assert.equal(section(await collect(first,next,new Map(pages).set(src[key],ordinaryNav)),key).sources.hours.checkedAt,next.toISOString());
    const hidden=html.slice(0,footer)+'<div hidden>'+alert+'</div>'+html.slice(footer);
    assert.equal(section(await collect(first,next,new Map(pages).set(src[key],hidden)),key).sources.hours.checkedAt,next.toISOString());
    const independent=structuredClone(first), raw=section(independent,key);
    raw.exceptions.push({from:"2026-12-19",to:"2026-12-19",kind:"swim",intervals:[]});
    assert.deepEqual(section(await collect(independent,next),key),raw);
    const independentFacts=structuredClone(actual), record=section(independentFacts,key);
    record.sources.visit={url:"https://hustadvika.kommune.no/",checkedAt:"2026-12-10T12:00:00Z"};
    record.visit.notes.push("Egen kontrollert besøksinformasjon.");
    record.admission=[{url:record.sources.visit.url,checkedAt:record.sources.visit.checkedAt,title:"Private tilbud",scope:"Annen ordning",prices:["100 kr"],terms:[]}];
    const changed=section(await collect(independentFacts,next),key);
    assert.deepEqual(changed.visit,record.visit);
    assert.deepEqual(changed.admission,record.admission);
    assert.deepEqual(changed.sources.visit,record.sources.visit);
    const relocated=structuredClone(actual), moved=section(relocated,key);
    moved.location=[63,8];
    assert.deepEqual(section(await collect(relocated,next),key),moved);
  }
  for(const hub of ["",{body:pages.get(src.hub),refresh:true}]){
    const deadHub=await collect(first,next,new Map(pages).set(src.hub,hub));
    for (const key of ["e","i"])assert.deepEqual(section(deadHub,key),section(first,key));
  }
});
