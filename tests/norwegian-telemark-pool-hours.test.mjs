import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { get } from "node:https";
import test from "node:test";
import { telemarkSources as src, telemarkVisibleEvidence } from "../scripts/norwegian-telemark-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { hoursFor, plannedSwimWindows, timetableHoursFor } from "../src/availability.ts";
import { statusTimetables } from "../src/status-timetable.ts";

const [kragero,gulset,sibling] = ["no-kragero-svommehall","no-gulset-svommehall","no-kragero-resort-spa"];
const seed = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const fixtures = JSON.parse(await readFile(new URL("./fixtures/telemark-pool-hours.json",import.meta.url),"utf8"));
test("Gulset evidence ignores a map key but not its destination", () => {
  const clean = fixtures.g;
  const rotated = clean.replace("REDACTED_GOOGLE_API_KEY", "ANOTHER_UNUSED_MAP_KEY");
  const relocated = clean.replace("q=Gulsetringen 165", "q=Gulsetringen 17");
  assert.notEqual(rotated, clean);
  assert.notEqual(relocated, clean);
  assert.equal(telemarkVisibleEvidence(clean,"g"), telemarkVisibleEvidence(rotated,"g"));
  assert.notEqual(telemarkVisibleEvidence(clean,"g"), telemarkVisibleEvidence(relocated,"g"));
});
const scope = cat => ({...cat,cardThumbnails:undefined,facilities:cat.facilities.filter(f=>[kragero,gulset,sibling].includes(f.id))});
const current = new Date("2026-12-11T12:15:00Z");
const nextCheck = new Date("2026-12-11T12:20:00Z");
const venue = (cat,id) => cat.facilities.find(f=>f.id===id);
const section = (cat,id) => venue(cat,id).sections[0];
const fetchFixture = async url => {
  const key=Object.keys(src).find(k=>src[k]===url);
  return new Response(fixtures[key],{status:key?200:404,headers:{"content-type":"text/html"}});
};
const replay = (source,fetchImpl=fetchFixture,now=current,report=()=>{}) =>
  refreshNordicCatalogue(scope(source),{now,fetchImpl,report});
const ranges = intervals => intervals?.map(r=>[r.start,r.end,!!r.restricted]) ?? null;
const hours = (s,d) => ranges(hoursFor(s,s.hours[0],d));
const gate = (s,d) => ranges(hoursFor(s,s.hours[1],d));

function verify(first,baseline) {
  const k=section(first,kragero),g=section(first,gulset);
  for(const [id,s] of [[kragero,k],[gulset,g]]) {
    assert.equal(s.sources.hours.checkedAt,current.toISOString());
    assert.equal(s.hours[0].facilityOnly,true);
    assert.deepEqual(timetableHoursFor(s,s.hours[0],"2026-12-14"),hoursFor(s,s.hours[0],"2026-12-14"));
    for(const key of ["photos","pools","booking","admission","holidays","amenities","schedules","closure"]) {
      assert.deepEqual(s[key],section(baseline,id)[key],id+" "+key);
    }
    assert.equal(hours(s,"2027-01-11"),null);
  }
  assert.equal(g.sources.hoursSupplement.url,src.op);
  assert.equal(k.sources.hoursSupplement,undefined);
  assert.deepEqual(hours(k,"2026-12-14"),[[900,960,true]]);
  assert.deepEqual(hours(k,"2026-12-16"),[[1170,1260,true]]);
  assert.match(k.hours[0].week[2][0].note,/kvinner over 18/u);
  assert.match(k.hours[0].week[3][0].note,/menn over 18/u);
  assert.deepEqual(hours(k,"2026-12-18"),[[960,1200,false]]);
  const compact = day => statusTimetables(venue(first,kragero),[k],current,true,day);
  assert.deepEqual(compact("2026-12-15").map(({windows,access})=>({windows,access})),[{windows:[{start:960,end:1200}],access:"unconfirmed"}]);
  assert.deepEqual(compact("2026-12-28"),[]);
  assert.match(k.hours[1].notes.join(" "),/siste innslipp.*ikke bekreftet/u);
  assert.match(k.visit.notes.join(" "),/Fellesbadet har også badstue/u);
  assert.deepEqual(hours(k,"2026-12-23"),[]);
  assert.deepEqual(hours(k,"2026-12-27"),[[720,1020,false]]);
  for(const d of ["2026-12-28","2026-12-29","2026-12-30"]) {
    assert.deepEqual(hours(k,d),[[840,1080,true]]);
    assert.equal(gate(k,d),null);
  }
  assert.deepEqual(hours(k,"2026-12-31"),[]);
  assert.deepEqual(hours(k,"2027-01-01"),[]);
  assert.deepEqual(hours(k,"2027-01-02"),[[600,930,false]]);
  assert.deepEqual(plannedSwimWindows(k,k.hours[0],current,{date:"2026-12-18",minute:1000,duration:20}),[]);
  assert.match(k.visit.notes.join(" "),/95 kr per time/u);

  assert.deepEqual(hours(g,"2026-12-14"),[[960,1320,false]]);
  assert.deepEqual(gate(g,"2026-12-14"),[[960,1260,false]]);
  assert.deepEqual(hours(g,"2026-12-15"),[]);
  for(const d of ["2026-12-21","2026-12-23","2026-12-24","2026-12-28","2026-12-31","2027-01-04"]) {
    assert.equal(hours(g,d),null);
    assert.equal(gate(g,d),null);
  }
  for(const d of ["2026-12-25","2026-12-26","2027-01-01"]) {
    assert.deepEqual(hours(g,d),[]);
    assert.deepEqual(gate(g,d),[]);
  }
  assert.deepEqual(hours(g,"2027-01-06"),[[960,1320,false]]);
  assert.deepEqual(gate(g,"2027-01-06"),[[960,1260,false]]);
  const plan=minute=>plannedSwimWindows(g,g.hours[0],current,{date:"2026-12-14",minute,duration:20});
  assert.equal(plan(980)[0].lastEntry,1260);
  assert.deepEqual(plan(1260),[]);
  assert.match(g.hours[0].notes.join(" "),/oppstigning.*ikke oppgitt/u);
  assert.match(g.visit.notes.join(" "),/voksen 70 kr/u);
  assert.deepEqual(venue(first,sibling),venue(baseline,sibling));
  validateMarketCatalogue("no",first);
}

async function protect(first,baseline,fetchEvidence) {
  for(const [id,sib] of [[kragero,gulset],[gulset,kragero]]) {
    for(const patch of [
      (f,s) => { f.name="Replacement aquatics"; s.name="Other pool"; },
      (_,s) => { s.address="Replacement gate"; },
      (_,s) => { s.sources.hoursSupplement={url:"https://example.test/other",checkedAt:current.toISOString()}; },
      (_,s) => { s.exceptions.push({from:"2026-12-18",to:"2026-12-18",kind:"swim",label:s.hours[0].label,intervals:[]}); },
      (_,s) => { s.hours[0].week[0]=[]; },
    ]) {
      const bad=structuredClone(first),f=venue(bad,id);
      patch(f,f.sections[0]);
      const result=await replay(bad,fetchEvidence,nextCheck);
      assert.deepEqual(venue(result,id),f);
      assert.equal(section(result,sib).sources.hours.checkedAt,nextCheck.toISOString());
    }
    const wrong=structuredClone(baseline),s=section(wrong,id);
    s.sources.hours={url:"https://example.test/stale",checkedAt:""};
    assert.deepEqual(section(await replay(wrong,fetchEvidence),id),s);
  }
  for(const [key,id,sib] of [["k",kragero,gulset],["g",gulset,kragero],["op",gulset,kragero]]) {
    const broken = (statement, hidden=false, postMain=false, title=undefined, mixed=false) => async url => {
      if(url!==src[key]) return fetchEvidence(url);
      const html=await (await fetchEvidence(url)).text();
      const marker=postMain ? /<\/main>/iu : /<\/body>/iu;
      assert.match(html,marker);
      const heading=title ?? (key==="op"?"Gulsethallen basseng 18. desember":"18. desember");
      const [tag,attrs]=postMain?["aside",' role="alert"']:["article",""];
      const content=mixed ? statement+"<p>Ta kontakt ved spørsmål.</p>" : "<p>"+statement+"</p>";
      const block="<"+tag+attrs+(hidden?" hidden":"")+"><h3>"+heading+"</h3><div>"+content+"</div></"+tag+">";
      return new Response(html.replace(marker,match=>postMain?match+block:block+match),{headers:{"content-type":"text/html"}});
    };
    const noticeVariants=[
      broken("Svømmehallen holder stengt hele dagen."),
      broken("Svømmehallen er åpen kl. 12–16."),
      broken("Badet holder åpent mellom 12 og 16",false,true),
      broken(key==="k"?"Kragerøbadet er stengt inntil videre":"Gulsethallen er stengt inntil videre",false,true,"Driftsmelding"),
      broken("12 til 16",false,true),
      broken("Alle må opp av bassengene kl.16",false,true),
      broken("Badet holder stengt hele dagen.",false,true,undefined,true),
      broken("Badet holder <strong>stengt</strong> hele dagen.",false,true,undefined,true),
      ...(key!=="k"?[broken("Stengt inntil videre på grunn av en teknisk feil.",false,true,"Gulsethallen basseng",true)]:[]),
    ];
    for(const notice of noticeVariants) {
      const unseen=await replay(baseline,notice);
      assert.deepEqual(section(unseen,id).hours,[]);
      assert.deepEqual(section(unseen,id).sources.hours,section(baseline,id).sources.hours);
      const retained=await replay(first,notice,nextCheck);
      assert.deepEqual(venue(retained,id),venue(first,id));
      assert.equal(section(retained,sib).sources.hours.checkedAt,nextCheck.toISOString());
    }
    const benign=[
      broken("Kaféen stenger kl. 14.",false,true),
      broken("Kaféen er åpen mellom 12 og 16.",false,true),
      broken("Kaféen holder stengt hele dagen.",false,true,undefined,true),
      broken("Svømmehallen er stengt hele dagen.",true,true),
      ...(key==="op"?[broken("Mælahallen er stengt inntil videre.",false,true,"18. desember")]:[]),
    ];
    for(const fetchImpl of benign) {
      assert.equal(section(await replay(first,fetchImpl,nextCheck),id).sources.hours.checkedAt,nextCheck.toISOString());
    }
    const missing=async url => url===src[key]?new Response("gone",{status:404}):fetchEvidence(url);
    assert.deepEqual(venue(await replay(first,missing,nextCheck),id),venue(first,id));
  }
}

test("Telemark exact scoped hours, gates, special groups, rollover and guarded source ownership",async()=>{
  const first=await replay(seed);
  verify(first,seed);
  await protect(first,seed,fetchFixture);
});
const direct=url=>new Promise((resolve,reject)=>{
  const req=get(url,{headers:{"accept-encoding":"identity"}},r=>{
    const parts=[];
    r.on("data",chunk=>parts.push(chunk));
    r.on("error",reject);
    r.on("end",()=>resolve(new Response(Buffer.concat(parts),{status:r.statusCode,headers:r.headers})));
  });
  req.on("error",reject);
  req.setTimeout(12000,()=>req.destroy(new Error("Official source timed out")));
});
test("Telemark three exact official sources and immutable current Norway release",{skip:!process.env.TELEMARK_LIVE},async()=>{
  const root="https://voltura.se/swim/data/no/";
  const r=await direct(root+"current.v1.json");
  assert.equal(r.status,200);
  const {release}=await r.json();
  const immutable=await direct(root+"releases/"+release+"/catalog.v1.json");
  assert.equal(immutable.status,200);
  assert.match(immutable.headers.get("cache-control"),/immutable/u);
  const baseline=await immutable.json();
  validateMarketCatalogue("no",baseline,true);
  const docs=new Map(),reports=[];
  const official=async url=>{
    if(!docs.has(url)) docs.set(url,direct(url));
    const r=await docs.get(url);
    assert.equal(r.status,200,url);
    assert.match(r.headers.get("content-type"),/^text\/html/iu);
    return r.clone();
  };
  const first=await replay(baseline,official,current,m=>reports.push(m));
  assert.deepEqual(reports,[]);
  assert.deepEqual(new Set(docs.keys()),new Set(Object.values(src)));
  verify(first,baseline);
  await protect(first,baseline,official);
  console.log("Telemark verified immutable Norway release "+release);
});
