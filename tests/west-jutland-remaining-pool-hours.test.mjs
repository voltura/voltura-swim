import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor,plannedSwimWindows} from "../src/availability.ts";
import {readSourceResponse} from "../scripts/source-response.mjs";
import {westJutlandEdition,westJutlandRemainingPools as pools} from "../scripts/west-jutland-remaining-pool-hours.mjs";

const stamp="2026-12-11T13:55:00.000Z";
const lemvig=pools[2];
const source=(p,checkedAt=stamp)=>({url:p.url,checkedAt});
const fixture='<html><head><title>Lemvig Idræts- &amp; Kulturcenter</title><link rel="stylesheet" href="css/datepicker.css?14:32:19"></head><body><h2>December 2026</h2><p>Offentlig svømning</p></body></html>';

test("West Jutland: three exact authorities; obvious identity-only, expiry, and hidden editions never refresh",()=>{
  assert.deepEqual(pools.map(p=>p.id),["dk-vildbjerg-sports-og-kulturcenter","dk-ribe-fritidscenter","dk-lemvig-idraets-kulturcenter"]);
  for(const p of pools){
    assert.throws(()=>p.parse(fixture,source(p),p.id),/source edition/u);
    assert.throws(()=>p.parse(fixture,source(p,"2027-02-01T10:00:00Z"),p.id),/active edition/u);
    assert.throws(()=>p.parse(fixture,source(p),"dk-wrong-venue"),/active edition/u);
  }
  assert.equal(westJutlandEdition(fixture,lemvig.url).digest,
    westJutlandEdition(fixture.replace("14:32:19","07:02:52"),lemvig.url).digest);
  assert.notEqual(westJutlandEdition(fixture,lemvig.url).digest,
    westJutlandEdition(fixture.replace("datepicker.css","unexpected.css"),lemvig.url).digest);
  assert.equal(westJutlandEdition(fixture.replace("</head>",'<meta http-equiv="refresh" content="0;url=/closed/"></head>'),lemvig.url).redirectsPage,true);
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
  const result=[];
  for(const pool of pools){
    const html=await read(pool.url),another=await read(pool.url);
    assert.equal(westJutlandEdition(html,pool.url).digest,westJutlandEdition(another,pool.url).digest,pool.id);
    const witness=await pool.extra?.({html});
    const out=pool.parse(html,source(pool),pool.id,witness);
    for(const notice of [
      "<article><h3>22. december</h3><div>Ingen offentlig svømning.<p>Kontakt centret.</p></div></article>",
      '<aside role="alert"><img src="/synthetic-notice.png" alt="Svømmehallen lukket"></aside>',
      '<meta http-equiv="Refresh" content="0;url=/closed/">',
    ])assert.throws(()=>pool.parse(add(html,notice),source(pool),pool.id,witness),/source edition/u,pool.id);
    if(witness){
      assert.throws(()=>pool.parse(html,source(pool),pool.id),/chart bytes changed/u);
      assert.throws(()=>pool.parse(html,source(pool),pool.id,{...witness,hashes:witness.hashes.map(()=>"?")}),/chart bytes changed/u);
      await assert.rejects(pool.extra({html,fetchImpl:async url=>{
        const original=await fetch(url,{redirect:"manual"});
        await original.body?.cancel();
        return new Response(null,{status:302,headers:{Location:"/unapproved-redirect"}});
      }}),/unapproved source redirect/u);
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
