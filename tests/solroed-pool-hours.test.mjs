import test from "node:test";
import assert from "node:assert/strict";
import {load} from "cheerio";
import {ordinaryMounted,solroedPool,solroedSources as src,recordSolroedAdmission} from "../scripts/solroed-pool-hours.mjs";
import {danishPools} from "../scripts/danish-pool-hours-registry.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {availability,hoursFor,plannedSwimWindows} from "../src/availability.ts";
import {statusTimetables} from "../src/status-timetable.ts";

test("Solrød and Ærø each have a single independent collector",()=>{
  assert.equal(danishPools.filter(row=>row.id===solroedPool.id).length,1);
  assert.equal(danishPools.filter(row=>row.id==="dk-aeroe-svoemmehal").length,1);
});
test("Solrød admission moves from published 2026 to published 2027 price at Danish midnight, without overwriting independent prices",()=>{
  const section={id:solroedPool.id};
  const before="2026-12-31T22:59:59Z",after="2026-12-31T23:00:00Z";
  assert.equal(recordSolroedAdmission(section,"2026-12-30T12:00:00Z"),false);
  assert.ok(recordSolroedAdmission(section,before));
  assert.equal(section.admission[0].url,src.price);
  assert.deepEqual(section.admission[0].prices,["Voksen 40 kr.","Barn 25 kr.","Pensionist 25 kr.","Årskort 2.220 kr.","Halvårskort 1.180 kr.","Kvartalskort 670 kr.","Pensionistmånedskort 100 kr."]);
  // An already-published minimal offer is also owned by this collector.
  section.admission[0].prices=section.admission[0].prices.slice(0,3);
  section.admission[0].terms=section.admission[0].terms.slice(0,1);
  assert.ok(recordSolroedAdmission(section,after));
  assert.equal(section.admission[0].url,src.tariff);
  assert.deepEqual(section.admission[0].prices,["Voksen 50 kr.","Barn 30 kr.","Pensionist 30 kr.","Årskort 2.550 kr.","Halvårskort 1.360 kr.","Kvartalskort 770 kr.","10-turskort voksen 400 kr., barn eller pensionist 230 kr.","Pensionistmånedskort 115 kr."]);
  assert.equal(recordSolroedAdmission(section,before),false);
  assert.equal(recordSolroedAdmission(section,"2027-04-12T12:00:00Z"),false);
  section.admission[0].prices=["Independent price"];
  assert.equal(recordSolroedAdmission(section,"2027-01-01T12:00:00Z"),false);
});
test("Solrød exact official charts and visible editions refresh the real immutable DK catalogue",
  {skip:process.env.DK_SOLROED_LIVE!=="1"},async t=>{
  const base="https://voltura.se/swim/data/dk/";
  const p=await(await fetch(base+"current.v1.json")).json();
  const response=await fetch(base+"releases/"+p.release+"/catalog.v1.json");
  assert.equal(response.status,200);
  const input=await response.json();
  t.diagnostic("Immutable DK "+p.release);
  const rows=new Map(await Promise.all(Object.entries(src).map(async ([name,url])=>{
    const chart=name.endsWith("Chart");
    const r=await fetch(url,{headers:{accept:chart?"*/*":"text/html"}});
    assert.equal(r.status,200,url);
    assert.equal(r.url,url);
    const type=r.headers.get("content-type");
    assert.equal(type.split(";")[0],chart?"image/webp":"text/html");
    return [url,{type,payload:chart?new Uint8Array(await r.arrayBuffer()):await r.text()}];
  })));
  const mounted=await fetch(ordinaryMounted,{redirect:"manual"});
  assert.equal(mounted.status,302);
  assert.equal(mounted.url,ordinaryMounted);
  assert.equal(mounted.headers.get("location"),src.ordinaryChart);
  await mounted.body?.cancel();
  rows.set(ordinaryMounted,{status:302,location:src.ordinaryChart});
  const reports=[];
  const run=(snapshot,now,cells)=>refreshNordicCatalogue(snapshot,{now,report:m=>reports.push(m),download:async()=>undefined,fetchImpl:async url=>{
    const row=cells.get(url);
    if(!row)return new Response("",{status:404});
    const headers=new Headers(row.location?{location:row.location}:{"content-type":row.type});
    if(row.refresh)headers.set("refresh",row.refresh);
    const result=new Response(row.payload,{status:row.status??200,headers});
    Object.defineProperty(result,"url",{value:url});
    return result;
  }});
  const get=c=>c.facilities.find(f=>f.id===solroedPool.id);
  const section=c=>get(c).sections[0];
  const at=new Date("2026-12-11T12:40:00.000Z"),next=new Date("2026-12-11T12:45:00.000Z");
  const baseline=await run(input,at,new Map()), output=await run(input,at,rows);
  assert.equal(section(output).sources.hours.checkedAt,at.toISOString(),reports.filter(x=>x.startsWith("Solrød")).join("\n"));
  assert.deepEqual(output.facilities.filter((f,i)=>JSON.stringify(f)!==JSON.stringify(baseline.facilities[i])).map(f=>f.id),[solroedPool.id]);
  const s=section(output), old=section(baseline);
  const protectedFields=({hours:_hours,exceptions:_exceptions,sources:_sources,visit:_visit,...rest})=>rest;
  assert.deepEqual(protectedFields(s),protectedFields(old));
  assert.deepEqual(s.sources,{...old.sources, hours:s.sources.hours, holidayHours:s.sources.holidayHours,
    hoursSupplement:{url:src.holidayChart,checkedAt:at.toISOString()},visit:s.sources.visit});
  assert.equal(s.photos.find(p=>p.cover).url,old.photos.find(p=>p.cover).url);
  assert.ok(s.visit.notes.some(n=>n.includes("Lift til 25 m bassinet og øvebassinet")&&n.includes("med lift er ikke bekræftet")));
  assert.ok(s.visit.notes.some(n=>n.includes("2026: enkeltbillet 40 kr.")&&n.includes("50 kr.")));
  assert.ok(s.visit.links.some(l=>l.url===src.tariff));
  assert.ok(s.hours[2].notes.some(n=>n.includes("60 minutter før")&&n.includes("30 minutter efter")&&n.includes("ikke bekræftet")));
  for (const [date,expected] of [
    ["2026-12-14",[{start:360,end:480},{start:870,end:1290}]],
    ["2026-12-18",[{start:360,end:525}]],
    ["2026-12-22",[{start:360,end:870}]],
    ["2027-01-03",[{start:450,end:810}]],
    ["2027-01-04",[{start:360,end:1290}]],
  ]) {
    assert.deepEqual(statusTimetables(get(output),[s],at,true,date).map(x=>[x.windows,x.access,x.stale]),[[expected,"unconfirmed",false]],date);
    for(const group of s.hours.filter(h=>h.kind==="swim")){
      assert.deepEqual(plannedSwimWindows(s,group,at,{date,minute:expected[0].start+5,duration:20}),[]);
    }
    assert.equal(hoursFor(s,s.hours[2],date),null);
  }
  for(const date of ["2026-12-25","2027-01-01","2027-03-20","2027-03-28","2027-04-10"]){
    assert.deepEqual(statusTimetables(get(output),[s],at,true,date),[]);
    assert.equal(availability(get(output),at,true,[s],{date,minute:780,duration:20}).kind,"closed",date);
  }
  const steady=await run(output,next,rows);
  assert.equal(section(steady).sources.hours.checkedAt,next.toISOString());
  assert.deepEqual(section(steady).visit,s.visit);
  assert.deepEqual(section(steady).sources.visit,s.sources.visit);
  for(const page of [src.url,src.holiday]){
    const cell=rows.get(page);
    for(const markup of ['<aside role="alert"><h2>27. december</h2><p>Lukket.</p></aside>','<p>27. december er svømmehallen lukket.</p>']){
      const changed=cell.payload.replace(/<\/body>/iu,markup+"</body>");
      assert.notEqual(changed,cell.payload);
      const after=await run(output,next,new Map(rows).set(page,{...cell,payload:changed}));
      assert.deepEqual(get(after),get(output));
    }
    // Native markup, with no visible text node in the added warning. Cheerio
    // and browsers both reparent the post-body notice into the rendered body.
    const pictureNotice='<aside role="alert"><img src="/Media/driftsstatus.png" alt="Svømmehallen er lukket 27. december."></aside>';
    const afterBody=cell.payload.replace(/<\/body>/iu,"</body>"+pictureNotice);
    assert.notEqual(afterBody,cell.payload);
    assert.deepEqual(get(await run(output,next,new Map(rows).set(page,{...cell,payload:afterBody}))),get(output));
    const chartUrl=page===src.url?ordinaryMounted:src.holidayChart;
    for(const attributeAt of ["self","parent"]){
      const $=load(cell.payload);
      const chart=$('img[src]').filter((_,n)=>new URL($(n).attr("src"),page).href===chartUrl);
      assert.equal(chart.length,1);
      (attributeAt==="self"?chart:chart.parent()).attr("style","display:none");
      assert.deepEqual(get(await run(output,next,new Map(rows).set(page,{...cell,payload:$.html()}))),get(output));
    }
  }
  for (const chart of [src.ordinaryChart,src.holidayChart]){
    const missing=new Map(rows); missing.delete(chart);
    for(const cells of [missing,new Map(rows).set(chart,{type:"image/webp",payload:new Uint8Array([0])})]){
      assert.deepEqual(get(await run(output,next,cells)),get(output));
    }
  }
  for(const url of [src.holiday,ordinaryMounted,src.holidayChart]){
    const refresh=new Map(rows).set(url,{...rows.get(url),refresh:"0; url=/new-opening-hours"});
    assert.deepEqual((await run(output,next,refresh)).facilities,output.facilities,url);
  }
  const redirect=new Map(rows).set(ordinaryMounted,{status:302,location:src.ordinaryChart+"&new=1"});
  assert.deepEqual(get(await run(output,next,redirect)),get(output));
  const wrong=structuredClone(output); section(wrong).pools[0].length=12;
  assert.deepEqual(get(await run(wrong,next,rows)),get(wrong));
  const revised=structuredClone(output); section(revised).exceptions.push({from:"2026-12-28",to:"2026-12-28",intervals:[]});
  assert.deepEqual(get(await run(revised,next,rows)),get(revised));
  const missingTariff=new Map(rows); missingTariff.delete(src.tariffChart);
  const partial=await run(input,at,missingTariff);
  assert.equal(section(partial).sources.hours.checkedAt,at.toISOString());
  assert.ok(section(partial).visit.notes.some(n=>n.includes("Lift til 25 m")));
  assert.ok(!section(partial).visit.links.some(l=>l.url===src.tariff));
  const recovered=await run(partial,next,rows);
  assert.deepEqual(section(recovered).visit,s.visit);
  assert.deepEqual(section(recovered).sources.visit,s.sources.visit);
});
