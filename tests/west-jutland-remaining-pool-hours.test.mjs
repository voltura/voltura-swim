import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor,plannedSwimWindows} from "../src/availability.ts";
import {readSourceResponse} from "../scripts/source-response.mjs";
import {assertPageVenueIdentity} from "../scripts/danish-42-identity.mjs";
import {reviewedWestJutlandEdition,westJutlandEdition,westJutlandRemainingPools as pools} from "../scripts/west-jutland-remaining-pool-hours.mjs";

const stamp="2026-12-11T13:55:00.000Z";
const lemvig=pools[2];
const source=(p,checkedAt=stamp)=>({url:p.url,checkedAt});
const fixture='<html><head><title>Lemvig Idræts- &amp; Kulturcenter</title><link rel="stylesheet" href="css/datepicker.css?14:32:19"></head><body><h2>December 2026</h2><p>Offentlig svømning</p></body></html>';

test("West Jutland: three exact authorities; obvious identity-only, expiry, and hidden editions never refresh",()=>{
  assert.deepEqual(pools.map(p=>p.id),["dk-vildbjerg-sports-og-kulturcenter","dk-ribe-fritidscenter","dk-lemvig-idraets-kulturcenter"]);
  for(const p of pools){
    assert.throws(()=>p.parse(fixture,source(p),p.id),/destination has not been verified/u);
    assert.throws(()=>p.parse(fixture,source(p,"2027-02-01T10:00:00Z"),p.id),/destination has not been verified/u);
    assert.throws(()=>p.parse(fixture,source(p),"dk-wrong-venue"),/destination has not been verified/u);
  }
  assert.equal(westJutlandEdition(fixture,lemvig.url).digest,
    westJutlandEdition(fixture.replace("14:32:19","07:02:52"),lemvig.url).digest);
  assert.notEqual(westJutlandEdition(fixture,lemvig.url).digest,
    westJutlandEdition(fixture.replace("datepicker.css","unexpected.css"),lemvig.url).digest);
  assert.equal(westJutlandEdition(fixture.replace("</head>",'<meta http-equiv="refresh" content="0;url=/closed/"></head>'),lemvig.url).redirectsPage,true);
});

test("Ribe and Lemvig current reviewed markup editions are exact, venue-scoped and never allow redirects",()=>{
  const current=[
    [pools[1].url,"554503fb1a8a20b3299d564c2a15de7cfe373ad946d33b76ae29c177402ef9ab"],
    ["https://ribefritidscenter.dk/svoemmebad/","9e7bde20ebe12390737ea0ddb2b49ea5631a2add5bf947055e7a75d1b4a69aef"],
    [lemvig.url,"4aa2a305b5f79da4a9f3da22bbfcb4ac625b9446944249bf6f94845ccb9c5855"],
  ];
  for(const [url,digest] of current){
    assert.equal(digest.length,64);
    assert.equal(reviewedWestJutlandEdition({digest,redirectsPage:false},url),true);
    assert.equal(reviewedWestJutlandEdition({digest,redirectsPage:true},url),false);
    assert.equal(reviewedWestJutlandEdition({digest:"0"+digest.slice(1),redirectsPage:false},url),false);
    assert.equal(reviewedWestJutlandEdition({digest,redirectsPage:false},pools[0].url),false);
  }
});

const add = (html,notice) => html.replace(/<\/body>/iu,notice+"</body>");
const read = async url=>{
  const response=await fetch(url,{redirect:"manual",cache:"no-cache",signal:AbortSignal.timeout(12000)});
  assert.equal(response.status,200,url);
  assert.equal(response.url,url);
  assert.equal(response.headers.get("refresh"),null);
  return readSourceResponse(response,"text");
};
const ordinary = "Offentlig svømning";
const asSection = out=>({...out,holidays:[]});
function forDate(out,label,date){
  const section=asSection(out);
  const group=section.hours.find(row=>row.label===label);
  assert.ok(group,label);
  return hoursFor(section,group,date);
}
const times=(...pairs)=>pairs.map(([start,end])=>({start,end}));

test("West Jutland real charts/current calendar: known water windows, unknown gate, guards and scopes",{
  skip:process.env.DK_WEST_JUTLAND_LIVE!=="1",timeout:60000,
},async t=>{
  const catalogUrl="https://voltura.se/swim/data/dk/releases/20261211T134734727Z/catalog.v1.json";
  const dc=await fetch(catalogUrl,{signal:AbortSignal.timeout(12000)});
  assert.equal(dc.status,200);
  const immutable=await dc.json();
  const result=[];
  for(const pool of pools){
    const html=await read(pool.url),another=await read(pool.url);
    assert.equal(westJutlandEdition(html,pool.url).digest,westJutlandEdition(another,pool.url).digest,pool.id);
    const original=immutable.facilities.find(facility=>facility.id===pool.id);
    assert.ok(original,pool.id);
    assert.doesNotThrow(()=>assertPageVenueIdentity(html,original,pool.url));
    const collect = (facility=original,fetchImpl,stampSource=source(pool)) =>
      pool.extra({html,facility,section:facility.sections[0],fetchImpl,source:stampSource});
    const witness=await collect();
    const out=pool.parse(html,source(pool),pool.id,witness);
    const nextSource=source(pool,"2026-12-11T14:00:00.000Z");
    const prior=structuredClone(original);
    Object.assign(prior.sections[0],{hours:out.hours,exceptions:[...out.exceptions].reverse(),
      sources:{...prior.sections[0].sources,hours:source(pool)}});
    const repeated=pool.parse(html,nextSource,pool.id,await collect(prior));
    assert.deepEqual(repeated.exceptions,out.exceptions,pool.id);
    assert.ok(repeated.hours.every(group=>group.source.checkedAt===nextSource.checkedAt));
    for (const mutate of [
      facility=>{facility.name="Replacement Aquatics";},
      facility=>{facility.operator="Replacement Aquatics";},
      facility=>{facility.sections[0].address="Another Road 15, 1234 Denmark";},
      facility=>{facility.sections[0].location[0]+=0.1;},
      facility=>{facility.sections[0].website="https://example.test/";},
      facility=>{facility.sections[0].pools[0].length=50;},
      facility=>{facility.sections[0].pools[0].swimLength=12;},
      facility=>{facility.sections[0].pools[0].restricted=true;},
      facility=>{facility.sections[0].reservationOnly=true;},
      facility=>{facility.sections[0].memberSwimming=true;},
      facility=>{facility.sections[0].statusRequired=true;},
      facility=>{facility.hotel=true;},
    ]) {
      const wrong=structuredClone(original);
      mutate(wrong);
      await assert.rejects(collect(wrong,()=>{throw new Error("unexpected request");}),/destination identity changed/u);
    }
    await assert.rejects(collect(prior,()=>{throw new Error("unexpected request");},source(pool,"2026-12-11T12:00:00.000Z")),
      /independent previous hours/u);
    const remap=structuredClone(original);
    remap.sections[0].address="Another Road 15, 1234 Denmark";
    remap.sections[0].hours=out.hours;
    remap.sections[0].sources.hours={url:"https://another.test/",checkedAt:stamp};
    const remapBefore=structuredClone(remap);
    await assert.rejects(collect(remap,()=>{throw new Error("unexpected request");}),/destination identity changed/u);
    assert.deepEqual(remap,remapBefore);
    const foreign=structuredClone(prior);
    foreign.sections[0].sources.hours={url:"https://another.test/",checkedAt:stamp};
    await assert.rejects(collect(foreign,()=>{throw new Error("unexpected request");}),/independent previous hours/u);
    const changedSchedule=structuredClone(prior);
    changedSchedule.sections[0].hours[0].notes.push("Preserve independent schedule note");
    await assert.rejects(collect(changedSchedule),/independent previous hours/u);
    const independentClosure=structuredClone(prior);
    independentClosure.sections[0].exceptions.push({from:"2026-12-14",to:"2026-12-14",kind:"swim",intervals:[]});
    const closureBefore=structuredClone(independentClosure);
    await assert.rejects(collect(independentClosure),/independent previous hours or exceptions differ/u);
    assert.deepEqual(independentClosure,closureBefore);
    const independentBooking=structuredClone(prior);
    independentBooking.sections[0].schedules.push({url:"https://another.test/",title:"Independent lane schedule"});
    await assert.rejects(collect(independentBooking,()=>{throw new Error("unexpected request");}),/independently scoped schedule/u);
    assert.throws(()=>pool.parse(html,source(pool,"2027-02-01T10:00:00Z"),pool.id,witness),/active edition/u);
    for(const notice of [
      "<article><h3>22. december</h3><div>Ingen offentlig svømning.<p>Kontakt centret.</p></div></article>",
      '<aside role="alert"><img src="/synthetic-notice.png" alt="Svømmehallen lukket"></aside>',
      '<meta http-equiv="Refresh" content="0;url=/closed/">',
    ])assert.throws(()=>pool.parse(add(html,notice),source(pool),pool.id,witness),/source edition/u,pool.id);
    if(witness.proof){
      assert.throws(()=>pool.parse(html,source(pool),pool.id),/destination has not been verified/u);
      assert.throws(()=>pool.parse(html,source(pool),pool.id,{...witness,proof:{...witness.proof,hashes:witness.proof.hashes.map(()=>"?")}}),/chart bytes changed/u);
      await assert.rejects(collect(original,async url=>{
        const original=await fetch(url,{redirect:"manual"});
        await original.body?.cancel();
        return new Response(null,{status:302,headers:{Location:"/unapproved-redirect"}});
      }),/unapproved source redirect/u);
      const changed=html.replace(/(<img\b[^>]*(?:svommehal-2026|aabningstider_jul2026)[^>]*)(>)/iu,'$1 style="display:none"$2');
      assert.notEqual(changed,html);
      assert.throws(()=>pool.parse(changed,source(pool),pool.id,witness),/source edition/u);
    }
    const gate=out.hours.find(row=>row.kind==="entry");
    assert.deepEqual(gate.week,Array(7).fill(null),pool.id);
    assert.equal(out.hours.some(row=>!Array.isArray(row.notes)),false);
    for(const date of ["2026-12-12","2026-12-22","2026-12-28"]){
      const section=asSection(out);
      for(const row of out.hours.filter(group=>group.kind==="swim")){
        const session=hoursFor(section,row,date)?.[0];
        if(session&&!session.restricted)
          assert.deepEqual(plannedSwimWindows(section,row,new Date(stamp),{date,minute:session.start+5,duration:30}),[],pool.id);
      }
    }
    result.push(out);
    t.diagnostic(pool.id);
  }
  const [v,r,l]=result;
  assert.deepEqual(forDate(v,"Åben for alle","2026-12-16"),times([1080,1200]));
  assert.deepEqual(forDate(v,"Motionssvømning aften","2026-12-22"),[]);
  assert.deepEqual(forDate(v,"Åben for alle","2026-12-22"),times([840,1020]));
  assert.deepEqual(forDate(v,"Åben for alle","2026-12-24"),[]);
  assert.deepEqual(forDate(v,"Motionssvømning","2026-12-28"),times([600,660]));
  assert.deepEqual(forDate(v,"Åben for alle","2026-12-28"),times([600,750]));
  assert.deepEqual(forDate(r,ordinary,"2026-12-16"),times([360,480],[870,1020],[1140,1290]));
  assert.deepEqual(forDate(r,ordinary,"2026-12-17"),times([360,480],[870,1020]));
  assert.deepEqual(forDate(r,ordinary,"2026-12-23"),times([600,960],[1140,1290]));
  assert.deepEqual(forDate(r,ordinary,"2026-12-26"),times([600,960]));
  assert.deepEqual(forDate(r,ordinary,"2026-12-28"),times([600,960]));
  assert.deepEqual(forDate(r,"Rolig svømning for voksne","2026-12-28"),[{start:1140,end:1290,restricted:true}]);
  assert.deepEqual(forDate(r,ordinary,"2027-01-01"),[]);
  assert.deepEqual(forDate(l,ordinary,"2026-12-15"),times([360,540]));
  assert.deepEqual(forDate(l,ordinary,"2026-12-22"),times([600,1020]));
  assert.equal(forDate(l,ordinary,"2026-12-24"),null);
  assert.deepEqual(forDate(l,ordinary,"2027-01-02"),times([600,1020]));
  assert.equal(forDate(l,ordinary,"2027-01-04"),null);
});
