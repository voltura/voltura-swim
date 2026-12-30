import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { hoursFor } from "../src/availability.ts";
import { pirkanmaaPools, pirkanmaaValkeakoski as valke } from "../scripts/pirkanmaa-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

registerHooks({resolve(specifier,context,next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z-]+$/u.test(specifier) ? specifier+".ts" : specifier,context);
}});
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const [nokia,ori] = pirkanmaaPools;
// After the seeded Christmas exceptions proof (2026-12-12T09:27Z): an
// exceptions-only seed from the same official page must bootstrap into
// the collector programme, not freeze (canReplace regression).
const now = new Date("2026-12-12T12:00:00Z");
const base = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
delete base.cardThumbnails;
base.facilities=base.facilities.filter(f=>[nokia.id,ori.id,"fi-valkeakosken-uimahalli"].includes(f.id));
const markup = await Promise.all(["nokia","nokia-holiday","orivesi","valkeakoski"].map(p=>readFile(new URL("./fixtures/pirkanmaa-"+p+".html",import.meta.url),"utf8")));
const responses=new Map([[nokia.url,markup[0]],[nokia.extraUrl,markup[1]],[ori.url,markup[2]],[valke.url,markup[3]]]);
const collect=(snapshot,stamp,changes=new Map())=>refreshNordicCatalogue(snapshot,{now:stamp,report(){},
  fetchImpl:async (url,init)=>{
    if(url===valke.url) {assert.equal(new Headers(init.headers).get("accept-language"),"fi-FI,fi;q=0.9");}
    return new Response(changes.get(url)??responses.get(url)??"",{status:responses.has(url)?200:404,headers:{"content-type":"text/html"}});
  }});
const find=(c,id)=>c.facilities.find(f=>f.id===id);
const plan=(facility,date,minute,length=0,duration=30,at=now)=>findFacilities([facility],{...initialFilters(),length,plan:{date,minute,duration,length}},
  "nearest-open",{lat:61.48,lon:23.5},at,true).map(f=>f.facility.id);

test("Pirkanmaa visits preserve cashier cutoff, water and admission scope on exact edition dates",async()=>{
  const replay=await collect(base,now), n=find(replay,nokia.id), o=find(replay,ori.id);
  const [sn, en]=n.sections[0].hours, [so,eo]=o.sections[0].hours;
  assert.equal(sn.facilityOnly,true);assert.equal(so.facilityOnly,true);
  assert.deepEqual(hoursFor(n.sections[0],sn,"2026-12-23"),[{start:420,end:930}]);
  assert.deepEqual(hoursFor(n.sections[0],en,"2026-12-23"),[{start:420,end:885}]);
  assert.deepEqual(hoursFor(n.sections[0],sn,"2026-12-24"),[]);
  assert.deepEqual(hoursFor(n.sections[0],sn,"2027-01-06"),[{start:720,end:1170}]);
  assert.equal(hoursFor(o.sections[0],so,"2026-12-23"),null);
  assert.equal(hoursFor(o.sections[0],eo,"2027-01-06"),null);
  assert.deepEqual(hoursFor(o.sections[0],so,"2026-12-24"),[]);
  assert.deepEqual(plan(n,"2026-12-23",410),[]);
  assert.deepEqual(plan(n,"2026-12-23",880),[nokia.id]);
  assert.deepEqual(plan(n,"2026-12-23",885),[]);
  assert.deepEqual(plan(n,"2026-12-23",880,25),[]);
  assert.deepEqual(plan(n,"2026-12-22",410),[]);
  assert.deepEqual(plan(o,"2026-12-22",1135),[ori.id]);
  assert.deepEqual(plan(o,"2026-12-22",1140),[]);
  assert.deepEqual(plan(o,"2026-12-23",700),[]);
  const v=find(replay,valke.id), [sv,ev]=v.sections[0].hours;
  assert.equal(sv.facilityOnly,true);
  assert.deepEqual(hoursFor(v.sections[0],sv,"2026-12-23"),[{start:480,end:1065}]);
  assert.deepEqual(hoursFor(v.sections[0],ev,"2026-12-31"),[{start:360,end:1020}]);
  assert.deepEqual(hoursFor(v.sections[0],sv,"2027-01-06"),[]);
  assert.deepEqual(plan(v,"2026-12-23",1015),[valke.id]);
  assert.deepEqual(plan(v,"2026-12-23",1020),[]);
  assert.deepEqual(plan(v,"2026-12-23",1015,25),[]);
});

test("Changed/missing official pages do not advance last-good proof",async()=>{
  const first=await collect(base,now), later=new Date(now.getTime()+60000);
  const extraConflict=markup[1].replace("</main>","<p>23.12. kassa suljetaan aiemmin klo 14.</p></main>");
  const primaryConflict=markup[0].replace("</main>","<p>Kassa suljetaan arkena nykyään 90 minuuttia ennen hallin sulkemista.</p></main>");
  for(const [url,html] of [[nokia.extraUrl,"<main></main>"],[nokia.extraUrl,extraConflict],[nokia.url,primaryConflict]]) {
    const next=await collect(first,later,new Map([[url,html]]));
    assert.deepEqual(find(next,nokia.id),find(first,nokia.id));
    assert.equal(find(next,ori.id).sections[0].sources.hours.checkedAt,later.toISOString());
  }
  const changed=markup[2].replace("24.12-26.12.2026 suljettu","24.12-26.12.2026 suljettu</li><li>23.12.2026 suljettu");
  const next=await collect(first,later,new Map([[ori.url,changed]]));
  assert.deepEqual(find(next,ori.id),find(first,ori.id));
  const valkeChange=markup[3].replace("</main>","<p>23.12. kassa suljetaan aiemmin klo 16.</p></main>");
  assert.deepEqual(find(await collect(first,later,new Map([[valke.url,valkeChange]])),valke.id),find(first,valke.id));
  const expired=await collect(first,new Date("2027-02-01T06:00:00Z"));
  assert.deepEqual(expired.facilities,first.facilities);
});

test("Visible nested dated notices invalidate only their own venue and protect Nokia Planner admission",async()=>{
  const first=await collect(base,now), later=new Date(now.getTime()+60000);
  const mutations=[
    "<aside><h3>23.12.</h3><div>Uimahalli on kokonaan suljettu.</div></aside>",
    "<p>23.12. suljettu.</p>",
    '<aside role="alert"><h3>22. joulukuuta</h3><div>Uimahalli on poikkeuksellisesti kiinni koko päivän.</div></aside>',
    "<aside><h3>23.12.</h3><div>Lippukassa suljetaan klo 14.</div></aside>",
    "<section><div><h3>23.12.</h3></div><div><p>Ei yleisöuintia.</p></div></section>",
    "<aside role=\"alert\"><h3>23.12.</h3><div>Uimahalli 12–16.</div></aside>",
  ];
  for(const [target,url,raw,sibling] of [
    [nokia,nokia.url,markup[0],ori], [nokia,nokia.extraUrl,markup[1],valke],
    [ori,ori.url,markup[2],valke], [valke,valke.url,markup[3],nokia],
  ]){
    for(const notice of mutations){
      for(const anchor of ["</main>", "after"]){
        const edited=anchor==="after"?raw.replace("</main>","</main>"+notice):raw.replace("</main>",notice+"</main>");
        assert.notEqual(edited,raw);
        const run=await collect(first,later,new Map([[url,edited]]));
        const expected=find(first,target.id), actual=find(run,target.id);
        assert.deepEqual(actual,expected,target.id+" "+anchor+" "+notice);
        assert.equal(find(run,sibling.id).sections[0].sources.hours.checkedAt,later.toISOString());
        if(target===nokia){
          assert.equal(actual.sections[0].sources.hours.checkedAt,now.toISOString());
          assert.deepEqual(actual.sections[0].photos,expected.sections[0].photos);
          assert.deepEqual(plan(actual,"2026-12-23",880),[nokia.id]);
          assert.deepEqual(plan(actual,"2026-12-23",885),[]);
          // One minute of false re-stamping would still admit this arrival.
          const expiryProbe=new Date(now.getTime()+3*3600000+30000);
          assert.deepEqual(plan(actual,"2026-12-23",880,0,30,expiryProbe),[]);
        }
      }
    }
    const safe="<aside><h3>Kahvio 23.12.</h3><div>Suljettu koko päivän.</div></aside>"+
      "<aside aria-hidden=\"true\"><h3>23.12.</h3><div>Lippukassa suljetaan klo 14.</div></aside>";
    const edited=raw.replace("</main>",safe+"</main>");
    const run=await collect(first,later,new Map([[url,edited]]));
    assert.equal(find(run,target.id).sections[0].sources.hours.checkedAt,later.toISOString());
  }
});

test("Only exact Pirkanmaa destinations and the owned programme may be replaced",async()=>{
  const first=await collect(base,now), later=new Date(now.getTime()+60000);
  const reopened=await collect(first,later);
  const date="2026-12-22";
  for(const [target,sibling] of [[nokia,ori],[ori,valke],[valke,nokia]]){
    assert.equal(find(reopened,target.id).sections[0].sources.hours.checkedAt,later.toISOString());
    assert.deepEqual(plan(find(reopened,target.id),date,900,0,30,later),[target.id]);

    const independentlyClosed=structuredClone(first), closed=find(independentlyClosed,target.id), s=closed.sections[0];
    const newer=new Date(now.getTime()+45000).toISOString();
    s.sources.hours.checkedAt=newer;
    if(s.sources.hoursSupplement)s.sources.hoursSupplement.checkedAt=newer;
    for(const group of s.hours){
      group.source.checkedAt=newer;
      s.exceptions.push({from:date,to:date,kind:group.kind,label:group.label,intervals:[]});
    }
    const guarded=await collect(independentlyClosed,later);
    // Filter collectors may advance amenities (Nokian classes, wired
    // 2026-12-12) and the reviewed-photo collector may append gallery
    // photos; the guarded hours programme must stay untouched.
    const stripAmenities=f=>({...f,sections:f.sections.map(({amenities:_amenities,photos:_photos,...section})=>section)});
    assert.deepEqual(stripAmenities(find(guarded,target.id)),stripAmenities(closed));
    assert.deepEqual(plan(find(guarded,target.id),date,900,0,30,later),[]);
    assert.equal(find(guarded,sibling.id).sections[0].sources.hours.checkedAt,later.toISOString());

    for(const remap of [
      (f,_s)=>{f.operator="Replacement company";},
      (_f,z)=>{z.location=[59,12];},
      (_f,z)=>{z.pools=[{name:"Pääallas",kind:"lap",length:12}];},
    ]){
      const changed=structuredClone(base), reused=find(changed,target.id);
      remap(reused,reused.sections[0]);
      const refused=await collect(changed,later);
      assert.deepEqual(stripAmenities(find(refused,target.id)),stripAmenities(reused));
      assert.deepEqual(plan(find(refused,target.id),date,900,0,30,later),[]);
      assert.equal(find(refused,sibling.id).sections[0].sources.hours.checkedAt,later.toISOString());
    }
  }
});

test("Exceptions-only seed beyond the edition still blocks Pirkanmaa replacement",async()=>{
  const changed=structuredClone(base), target=find(changed,nokia.id), s=target.sections[0];
  // The seed now carries a weekly programme; construct the
  // exceptions-only state (Christmas rows seeded standalone, proof
  // 2026-12-12T09:27Z) this guard exists for.
  s.hours=[];
  s.sources.hours={url:nokia.url,checkedAt:"2026-12-12T09:27:00.000Z"};
  delete s.sources.hoursSupplement;
  s.exceptions.push({from:"2027-03-01",to:"2027-03-01",kind:"swim",intervals:[]});
  const refused=await collect(changed,new Date(now.getTime()+60000));
  assert.deepEqual(find(refused,nokia.id).sections[0].hours,[]);
  assert.equal(find(refused,nokia.id).sections[0].sources.hours.checkedAt,s.sources.hours.checkedAt);
  // And the plain seeded state does refresh into the full programme,
  // keeping Nokia 5.1 unconfirmed in both kinds.
  const bootstrapped=await collect(base,new Date(now.getTime()+60000));
  const section=find(bootstrapped,nokia.id).sections[0];
  assert.equal(section.sources.hours.checkedAt,new Date(now.getTime()+60000).toISOString());
  assert.equal(section.hours.length,2);
  for(const kind of ["swim","entry"])
    assert.ok(section.exceptions.some(e=>e.from==="2027-01-05"&&e.kind===kind&&e.unconfirmed),kind);
  const valkeSection=find(bootstrapped,valke.id).sections[0];
  assert.equal(valkeSection.hours.length,2);
  // 5.1 eve follows normal schedules per the anchored holiday rule.
  assert.ok(!valkeSection.exceptions.some(e=>e.from==="2027-01-05"));
});

test("Nokia renews the published Epiphany edition only with the same prior hours and verified event restrictions", () => {
  const prior = {url:nokia.url,checkedAt:"2026-12-12T08:15:17.339Z"};
  const current = {url:nokia.url,checkedAt:"2026-12-30T06:00:00.000Z"};
  const parsed = nokia.parse(markup[0],prior,nokia.id,markup[1]);
  const section = {
    id:nokia.id, sources:{hours:prior,hoursSupplement:parsed.hoursSupplement}, exceptions:parsed.exceptions,
    hours:parsed.hours.map(h=>({...h,validTo:"2027-01-06"})),
  };
  const page = markup[1]
    .replace("<p>Uimahalli on avoinna", "<strong>Maanantai 28.12. – keskiviikko 30.12.</strong><p>Uimahalli on avoinna")
    .replace("<h2>Loppiainen:", "<p>Huom! uimareille ja vesijuoksijoille vain 3 rataa käytössä klo 13-18.</p><h2>Loppiainen:")
    .replace("<h2>Sini Karsa", "<p>Huom! Kuntoaltaan matala pääty on 120cm syvä ja allas syvenee toiseen päätyyn (neljään metriin asti), joten jalat eivät suurimmaksi osin yletä pohjaan. Tämän vuoksi altaaseen menevien tulee olla uimataitoisia, tai uimataitoisen henkilön välittömässä läheisyydessä. Esimerkiksi kellukkeellinen lapsi on altaassa vanhemman vastuulla.</p><h2>Sini Karsa");
  const next = nokia.parse(markup[0],current,nokia.id,page);
  assert.equal(nokia.canReplace(section,next,current),true);
  assert.equal(next.hours[0].validTo,"2027-01-31");
  assert.match(next.hours[0].notes.join(" "),/kolme rataa/u);
  assert.match(next.hours[0].notes.join(" "),/välittömässä läheisyydessä/u);
  assert.throws(()=>nokia.parse(markup[0],current,nokia.id,page.replace("vain 3","vain 2")));
  assert.throws(()=>nokia.parse(markup[0],current,nokia.id,page.replace("välittömässä","turvallisessa")));
  assert.equal(nokia.canReplace({...section,exceptions:[]},next,current),false);
  section.hours[0].week[0][0].start++;
  assert.equal(nokia.canReplace(section,next,current),false);
});

test("Valkeakoski renews only the shorter edition with the matching unknown holiday-eve pair", () => {
  const prior = {url:valke.url,checkedAt:"2026-12-12T08:15:17.339Z"};
  const current = {url:valke.url,checkedAt:"2026-12-30T06:00:00.000Z"};
  const parsed = valke.parse(markup[3],current,valke.id);
  const section = {
    id:valke.id, sources:{hours:prior},
    hours:structuredClone(parsed.hours.map(h=>({...h,source:prior,validTo:"2027-01-06"}))),
    exceptions:[...parsed.exceptions,...parsed.hours.map(({kind,label})=>({
      from:"2027-01-05",to:"2027-01-05",kind,label,unconfirmed:true,
    }))],
  };
  assert.equal(valke.canReplace(section,parsed,current),true);
  const refreshed = {...section, ...parsed, holidays:[]};
  const get = kind => hoursFor(refreshed,refreshed.hours.find(h=>h.kind===kind),"2027-01-05","fi");
  assert.deepEqual(get("swim"),[{start:360,end:1215}]);
  assert.deepEqual(get("entry"),[{start:360,end:1170}]);
  assert.equal(valke.canReplace({...section,exceptions:section.exceptions.slice(0,-1)},parsed,current),false);
  assert.equal(valke.canReplace({...section,hours:section.hours.slice(1)},parsed,current),false);
  section.hours[1].week[1][0].start++;
  assert.equal(valke.canReplace(section,parsed,current),false);
});
