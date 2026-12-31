import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { nebelVorbassePools } from "../scripts/danish-nebel-vorbasse-hours.mjs";
import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

const [nebel,vorbasse] = nebelVorbassePools;
const stamp = "2026-12-11T13:00:00.000Z";
const source = adapter => ({url:adapter.url,checkedAt:stamp});
const header = ["Dag","Morgen","Formiddag/eftermiddag","Aften"];
const usual = [
  ["Mandag","06.45 - 08.15","13.00 - 15.00",""],
  ["Tirsdag","","","16.30 - 19.30"],["Onsdag","","14.30 - 17.00",""],
  ["Torsdag","06.45 - 08.15","","19.00 - 21.00"],["Fredag","","14.30 - 18.00",""],
  ["Lørdag","","13.00 - 16.00",""],["Søndag","","10.00 - 14.00",""],
];
const xmas = [
  ["Man. 21/12","06.45 - 08.15","13.00 - 15.00",""],["Tirs. 22/12","","","16.30-19.30"],
  ["Ons. 23/12","","14.30 - 17.00",""],["Tors. 24/12","","*10.00 - 12.00",""],["Fre. 25/12","","LUKKET",""],
  ["Lør. 26/12","","LUKKET",""],["Søn. 27/12","","10.00 - 14.00",""],
  ["Man. 28/12","06.45 - 08.15","10.00 - 14.00","17:00 - 20:00"],
  ["Tirs. 29/12","","10.00 - 14.00",""],["Ons. 30/12","","10.00 - 14.00",""],["Tors. 31/12","","LUKKET",""],["Fre. 1/1","","LUKKET",""],
];
const htmlTable = rows => "<table>"+[header,...rows].map(row=>"<tr>"+row.map(c=>"<td>"+c+"</td>").join(" ")+"</tr> ").join("")+"</table>";
// Minimal reconstructed schedule markup; no user records, tracking or full operator HTML.
function nebelFixture(holiday=false) {
  return `<html><head><title>Åbningstider</title></head><body><article class="site-main__content">
  <h1>${holiday?"Åbningstider ferie og helligdage":"Åbningstider normale"}</h1>
  <div class="hidden-xs hidden-sm hidden-md hidden-lg"><h2>1. september 2021 - 30. juni 2022</h2> ${htmlTable(usual)}</div>
  <div><h2>${holiday?"Jul og nytår: 21. december - 1. januar 2027":"1. september 2026 - 30. juni 2027"}</h2>
  ${htmlTable(holiday?xmas:usual)}
  ${holiday?"<p>* Julearrangement: Entré betales. Klippekort og diverse medlemskaber kan ikke benyttes.</p>":""}
  <p>Der fløjtes op af vandet 15 min. før lukketid. Sidste 15 min. er til omklædning!</p>
  ${holiday?"":'<p>Bemærk omkring ferier og helligdage er der særskilte åbningstider. <a href="/svoemmehal/aabningstider-ferie-og-helligdage">Klik her</a></p>'}
  </div></article><footer>Klintingvej 21 6830 Nørre Nebel</footer></body></html>`;
}

test("Nebel parses the visible Danish edition only, separating paid event, closures, cutoffs and unknown last entry",()=>{
  const parsed = nebel.parse(nebelFixture(),source(nebel),nebel.id,nebelFixture(true));
  assert.deepEqual(parsed.hours[0].week[3],[{start:405,end:480},{start:1140,end:1245}]);
  assert.deepEqual(parsed.hours[1].week,Array(7).fill(null));
  assert.equal(parsed.exceptions.length,12);
  assert.deepEqual(parsed.exceptions.filter(x=>!x.intervals.length).map(x=>x.from),
    ["2026-12-25","2026-12-26","2026-12-31","2027-01-01"]);
  const event=parsed.exceptions.find(x=>x.from==="2026-12-24").intervals[0];
  assert.deepEqual([event.start,event.end],[600,705]);
  assert.match(event.note,/klippekort og medlemskaber/);
  assert.equal(parsed.hours[0].validTo,"2027-01-17");
  for (const html of [
    nebelFixture().replace("1. september 2026 - 30. juni 2027","1. september 2021 - 30. juni 2022"),
    nebelFixture().replace("site-main__content","site-main__content\" hidden=\""),
    nebelFixture().replace("</article>","<p>Svømmehallen er lukket på alle torsdage.</p></article>"),
    nebelFixture().replace("</body>",'<p aria-live="polite">Ny åbningstid for bassinet.</p></body>'),
  ]) assert.throws(()=>nebel.parse(html,source(nebel),nebel.id,nebelFixture(true)),/last-good/);
  assert.throws(()=>nebel.parse(nebelFixture(),source(nebel),nebel.id,nebelFixture(true).replace("Ons. 23/12","Ons. 2312")),/last-good/);
  assert.throws(()=>nebel.parse(nebelFixture(),{...source(nebel),checkedAt:"2027-01-18T12:00Z"},nebel.id,nebelFixture(true)),/last-good/);
});

test("Nebel ownership survives independent temperature-source stamps without accepting changed physical pools",async()=>{
  const f=JSON.parse(await readFile(new URL("./fixtures/nebel-vorbasse-temperature-2026-12-31/dk-noerre-nebel-svoemmehal.json",import.meta.url),"utf8"));
  const s=f.sections[0], current={url:nebel.url,checkedAt:"2026-12-31T09:30:00.000Z"};
  assert.ok(s.pools[0].temperatureSource);
  const makeContext=()=>({facility:f,section:s,source:current,html:nebelFixture(),
    fetchImpl:async()=>new Response(nebelFixture(true),{headers:{"content-type":"text/html"}})});
  const supplement=await nebel.extra(makeContext());
  const result=nebel.parse(nebelFixture(),current,nebel.id,supplement);
  assert.equal(result.hours[0].source.checkedAt,current.checkedAt);
  assert.deepEqual(result.exceptions.toSorted((a,b)=>a.from.localeCompare(b.from)),s.exceptions.toSorted((a,b)=>a.from.localeCompare(b.from)));
  assert.ok(s.pools[0].temperatureSource);
  s.pools[0].length=12;
  await assert.rejects(nebel.extra(makeContext()),/Venue no longer matches/);
});

test("actual immutable DK + both raw official producers; first, steady, affected-source failure and remapped identity",{
  skip:process.env.NEBEL_VORBASSE_LIVE!=="1",
},async()=>{
  for (const adapter of nebelVorbassePools) {
    assert.equal(danishPools.find(entry=>entry.id===adapter.id),adapter);
  }
  const base="https://voltura.se/swim/data/dk/";
  const p=await fetch(base+"current.v1.json");
  assert.equal(p.status,200);
  const {release}=await p.json();
  const response=await fetch(base+"releases/"+release+"/catalog.v1.json");
  assert.equal(response.status,200);
  const full=await response.json();
  const sibling="dk-vig-svoemmehal";
  const initial={...full,cardThumbnails:undefined,facilities:full.facilities.filter(f=>[nebel.id,vorbasse.id,sibling].includes(f.id))};
  assert.equal(initial.facilities.length,3);
  const fetchImpl=(url,options)=>fetch(url,options);
  const run=(snapshot,checkedAt,request=fetchImpl,report=()=>{})=>refreshNordicCatalogue(snapshot,{now:new Date(checkedAt),fetchImpl:request,report});
  const t2="2026-12-11T13:30:00.000Z", t3="2026-12-11T14:00:00.000Z";
  const first=await run(initial,stamp), steady=await run(first,t2);
  const find=(data,id)=>data.facilities.find(f=>f.id===id);
  const s=(data,id)=>find(data,id).sections[0];
  const windows=(data,id,day)=>hoursFor(s(data,id),s(data,id).hours[0],day);
  for (const a of nebelVorbassePools) {
    assert.equal(s(first,a.id).sources.hours.checkedAt,stamp);
    assert.equal(s(steady,a.id).sources.hours.checkedAt,t2);
    assert.deepEqual(s(steady,a.id).photos,s(initial,a.id).photos);
    assert.deepEqual(s(steady,a.id).pools,s(initial,a.id).pools);
    assert.deepEqual(s(steady,a.id).admission,s(initial,a.id).admission);
    assert.deepEqual(plannedSwimWindows(s(steady,a.id),s(steady,a.id).hours[0],new Date(t2),{
      date:"2026-12-28",minute:670,duration:20,
    }),[]);
  }
  assert.deepEqual(find(steady,sibling),find(initial,sibling));
  assert.deepEqual(windows(steady,vorbasse.id,"2026-12-19"),[{start:600,end:825}]);
  assert.deepEqual(windows(steady,vorbasse.id,"2026-12-20"),[{start:750,end:975}]);
  assert.deepEqual(windows(steady,vorbasse.id,"2026-12-23"),[]);
  assert.deepEqual(windows(steady,vorbasse.id,"2027-01-04"),[{start:960,end:1185}]);
  assert.deepEqual(windows(steady,nebel.id,"2026-12-31"),[]);
  assert.deepEqual(windows(steady,nebel.id,"2026-12-28"),[{start:405,end:480},{start:600,end:825},{start:1020,end:1185}]);
  const failure=await run(steady,t3,(url,options)=>{
    if (url.toString().includes("aabningstider-ferie-og-helligdage")) return new Response(null,{status:404});
    if (url.toString().includes("csm_aaben23_db52f9e5e1")) return new Response("changed",{headers:{"content-type":"image/jpeg"}});
    return fetchImpl(url,options);
  });
  const remap=structuredClone(steady);
  for (const a of nebelVorbassePools) s(remap,a.id).location=[51,12];
  const remapped=await run(remap,t3);
  const imageNotice='<aside role="alert"><img src="/Media/driftsstatus.png" alt="Svømmehallen er lukket 27. december."></aside>';
  const publicPages = new Set([nebel.url,nebel.url+"-ferie-og-helligdage",vorbasse.url]);
  for (const changedPage of [...publicPages,null]) {
    const hidden=changedPage===null;
    const reports=[];
    const mutation=await run(steady,t3,async (url,options)=>{
      assert.ok(!url.toString().includes("driftsstatus.png"),"external alert image was fetched");
      const original=await fetchImpl(url,options);
      if (hidden ? !publicPages.has(url.toString()) : changedPage!==url.toString()) return original;
      const notice = hidden ? imageNotice.replace("<aside", "<aside hidden") : imageNotice;
      const body=(await original.text()).replace("</body>",notice+"</body>");
      return new Response(body,{status:original.status,headers:{"content-type":"text/html; charset=utf-8"}});
    }, value=>reports.push(value));
    for (const a of nebelVorbassePools) {
      if (hidden || !(changedPage===a.url || (a===nebel && changedPage===nebel.url+"-ferie-og-helligdage"))) {
        assert.equal(s(mutation,a.id).sources.hours.checkedAt,t3,a.id+" "+reports.join(" "));
      }
      else assert.deepEqual(s(mutation,a.id),s(steady,a.id));
    }
  }
  const independent = [
    section => { section.pools[0].length=12; },
    section => { section.pools[0].swimLength=12; },
    section => { section.reservationOnly=true; },
    section => { section.memberSwimming=true; },
    section => { section.statusRequired=true; },
    section => { section.exceptions.push({from:"2027-01-11",to:"2027-01-11",intervals:[]}); },
    section => { section.hours[0].week[1]=[{start:600,end:660}]; },
    section => { section.sources.hoursSupplement.url="https://example.org/independent"; },
    section => { section.sources.hours.checkedAt="2026-12-11T14:15:00.000Z"; },
    section => { section.sources.hours.url="https://example.org/independent"; },
  ];
  for (const change of independent) {
    const current=structuredClone(steady);
    for (const a of nebelVorbassePools) change(s(current,a.id));
    const retained=await run(current,t3);
    for (const a of nebelVorbassePools) assert.deepEqual(s(retained,a.id),s(current,a.id));
  }
  for (const a of nebelVorbassePools) {
    assert.deepEqual(s(failure,a.id),s(steady,a.id));
    assert.deepEqual(s(remapped,a.id),s(remap,a.id));
  }
});
