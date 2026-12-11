import { createHash } from "node:crypto";
import { isDeepStrictEqual as equal } from "node:util";
import { load } from "cheerio";
import { bornholmEdition } from "./bornholm-pool-hours.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const alhede="https://alhede-hallerne.dk/", hedensted="https://hedenstedcentret.dk/";
export const alhedeHedenstedSources={
  ah:alhede, ac:alhede+"julens-aabningstider-i-svoemmehallen/",
  ap:alhede+"wp-content/uploads/2026/11/Julens-aabningstider-i-svoemmehallen.jpg",
  hh:hedensted+"svoemmehal/", hc:hedensted+"aabningstider/",
  hp:hedensted+"wp-content/uploads/2026/12/Svommehallens_aabningstider_jul_nytaar_rettet-725x1024.png",
};
const src=alhedeHedenstedSources;
const proof={
  ah:["Forside – Alhedens Idræts- og Kulturcenter",src.ah,"f35a59f517a33581f452ffcd278f1d529b97f3ddc5ea4ed8b7104b8cee066278"],
  ac:["Julens åbningstider i svømmehallen – Alhedens Idræts- og Kulturcenter","","44cce255ba0725c6155082d221bca8d32eedda0392a34a528f73c380ed354e65"],
  ap:["image/jpeg","a5676de16545d00cc955d097bc7325b8d4ce9954fc8ac495a44d71597701e4cc"],
  hh:["Svømmehal - Hedensted Centret",src.hh,"9b4e3b5d75885300162d43185db88e57722a07a5d71bbbd61983ed98cd91d3aa"],
  hc:["Åbningstider - Hedensted Centret",src.hc,"89783ac39b462f86d7f4e948799b0da33780db51c25d7c69173f74c232d0d811"],
  hp:["image/png","a449ab11c2c72192d13ad8ed01ecbc9521ea2e94f73f3764c59eebd3100a9b8b"],
};
// Second reviewed Hedensted HTML edition (2026-12-11). Both pages still
// agree on public swim and the water-out rule; the exact corrected poster
// is mounted and verified separately. Keep the prior edition for caches.
const hedenstedEdition={
  hh:"0272d5d7ca661b05e48cc17505ab6c44e29ae86f182ef36080561d5280cfdb55",
  hc:"9f698370af7120493adf747e27cd272f5748b4fc8b3fc6af6d1074a2e7e96771",
};
const directory="https://svomning.dk/haller/";
const a={id:"dk-alhede-hallernes-svoemmehal",name:"Alhede-Hallernes Svømmehal",municipality:"Viborg",code:"791",
  website:alhede+"svoemmehal/",address:"Trehusevej 7, 7470 Karup J",location:[56.3457651,9.2556059],federation:217,keys:["ah","ac","ap"],
  legacy:"9e0a9c61df92f9ae424f95a84826b07a69452b87fa1eff7623bafa97cc9d9dd8",
  pools:[["25 m bassin","lap",25],["Lille varmtvandsbassin","leisure",undefined]]};
const h={id:"dk-hedenstedcentret",name:"Hedenstedcentret",municipality:"Hedensted",code:"766",
  website:src.hh,address:"Gesagervej 68, 8722 Hedensted",location:[55.7809482,9.6905497],federation:188,keys:["hh","hc","hp"],
  legacy:"55496d4166f959757af248613e498ba0a3f0393e695a7a6b7197c0a025776444",
  pools:[["25 m bassin","lap",25],["Øvelsesbassin","teaching",undefined],["Babybassin","leisure",undefined],["Loungepool","leisure",undefined]]};
const tz=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const from="2026-12-11", through="2027-01-03";
const fail=message=>{throw Error("Alhede / Hedensted: "+message);};
const hash=x=>createHash("sha256").update(x).digest("hex");
const sorted=x=>Array.isArray(x)?x.map(sorted):x&&typeof x==="object"?
  Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x;
const poolShape=p=>p.map(x=>[x.name,x.kind,x.length]);
function identity(v,f,s) {
  const federation=directory+"haller_info.php?id="+v.federation+"&tilf=111";
  return f.id===v.id&&f.name===v.name&&f.operator===""&&f.directory===directory&&f.municipality===v.municipality&&
    f.municipalityCode===v.code&&!f.hotel&&!f.upcoming&&f.sections.length===1&&f.sections[0]===s&&
    s.id===v.id&&s.name===v.name&&s.address===v.address&&equal(s.location,v.location)&&s.website===v.website&&
    s.environment==="indoor"&&!s.reservationOnly&&!s.memberSwimming&&!s.statusRequired&&!s.outdoorStatusRequired&&
    !s.closure&&!s.holidays.length&&!s.notices.length&&!s.sources.specialHours&&s.sources.facts?.url===federation&&
    equal(poolShape(s.pools),v.pools)&&s.pools[0].lanes===6&&s.pools[0].lanesSource?.url===(v===a?federation:src.hh)&&
    !s.pools.some(p=>p.restricted||p.swimLength!==undefined||(p.quantity??1)!==1);
}
async function fetchExact(key,mime,fetchImpl) {
  const url=src[key];
  const r=await fetchSourceResponse(url,{headers:{accept:mime},signal:AbortSignal.timeout(9000)},(u,o)=>{
    if(u.href!==url)fail("official evidence redirected");
    return fetchImpl(u.href,o);
  });
  if(r.status!==200||r.url!==url||r.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!==mime) {
    await r.body?.cancel();
    fail("official evidence unavailable");
  }
  return readSourceResponse(r,mime==="text/html"?"text":"bytes");
}
async function verify(key,fetchImpl) {
  const p=proof[key];
  if(p.length===2){
    if(hash(await fetchExact(key,p[0],fetchImpl))!==p[1]) fail("poster bytes changed: "+key);
    return;
  }
  const html=await fetchExact(key,"text/html",fetchImpl);
  const x=bornholmEdition(html);
  if(x.title!==p[0]||x.canonical!==p[1]||(x.digest!==p[2]&&x.digest!==hedenstedEdition[key])||x.malformed) fail("official visible edition or notice changed: "+key);
  const $=load(html);
  if(key==="ah"&&!$("a[href]").toArray().some(n=>$(n).text().trim()==="Se julens åbningstider"&&
      $(n).attr("href")?.replace(/^http:/u,"https:")===src.ap))fail("Alhede poster not linked");
  if(key==="ac"&&!$("img").toArray().some(n=>
      $(n).attr("src")?.replace(/^http:/u,"https:")===src.ap))fail("Alhede holiday article not mounted");
  if(key==="hh"&&!$("img").toArray().some(n=>$(n).attr("src")===src.hp))fail("Hedensted pool poster not mounted");
  if(key==="hc"&&!$("img").toArray().some(n=>$(n).attr("alt")==="Svommehallens_aabningstider_jul_nytaar_rettet"&&
      $(n).attr("src")?.startsWith(hedensted+"wp-content/uploads/elementor/thumbs/Svommehallens_aabningstider_jul_nytaar_rettet-")))fail("Hedensted corrected poster not mounted");
}
const clock=t=>Math.floor(t/100)*60+t%100;
const row=(s,e,note,restricted=false)=>({start:clock(s),end:clock(e),...(note&&{note}),...(restricted&&{restricted:true})});
const label="Offentlig svømning", holiday="Juleprogram – offentlig svømning", entry="Sidste indgang ikke bekræftet";
const lane="Baneopdelt morgensvømning uden brug af vipper.";
const adults="Voksenaften fra 18 år.";
const wellness="Wellness for voksne og børn over 13 år ledsaget af en voksen.";
const normal={
  a:[
    [row(700,845)], [row(600,745),row(2000,2145)], [row(800,945),row(1900,2045,adults,true)],
    [row(900,945),row(1430,1615),row(2000,2145)], [row(600,745),row(1900,2045,"På børnenes præmisser.")],
    [row(900,1245)],[row(900,1245)],
  ],
  h:[
    [row(600,800,lane)],
    [row(600,800,lane),row(1400,1600,"Banesvømning uden leg eller brug af vipper."),row(1600,1745)],
    [row(600,800,lane),row(1805,2045,wellness,true)],
    [row(600,800,lane),row(1600,1745,"Kun det store bassin til banesvømning; ingen spring fra vipper.")],
    [row(600,800,lane),row(1805,2045,wellness,true)], [row(1200,1545)],[row(1000,1345)],
  ],
};
const m=d=>"2026-12-"+d, j=d=>"2027-01-"+d;
const closed=(from,to=from)=>({from,to,intervals:[]});
const day=(day,...intervals)=>({from:day,to:day,kind:"swim",label:holiday,intervals});
const announced="Annonceret åbningstid; særskilt sluttid i vandet er ikke bekræftet i juleprogrammet.";
const alMon=[row(700,900),row(1500,1800)], alTue=[row(600,800),row(1500,1800)], alWeekend=[row(900,1300)];
const hWed=[row(600,800,lane),row(1100,1400),row(1800,2100,wellness,true)];
const christmas={
  a:[day(m(21),...alMon),day(m(22),...alTue),day(m(23),row(800,1000)),closed(m(24),m(25)),
    day(m(26),...alWeekend),day(m(27),...alWeekend),day(m(28),...alMon),day(m(29),...alTue),
    day(m(30),row(800,1000),row(1500,1800)),day(m(31),row(800,1100)),closed(j("01")),day(j("02"),...alWeekend),day(j("03"),...alWeekend)],
  h:[{from:m(21),to:m(21),unconfirmed:true},day(m(22),row(1400,1800)),day(m(23),...hWed),closed(m(24),m(26)),
    day(m(27),row(1000,1400)),day(m(28),row(600,800,lane),row(1100,1400)),day(m(29),row(1400,1800)),day(m(30),...hWed),
    closed(m(31),j("01")),day(j("02"),row(1200,1600)),day(j("03"),row(1000,1400))],
};
const unknown=()=>Array(7).fill(null);
function schedule(v,source) {
  const key=v===a?"a":"h";
  const common={validFrom:from,validTo:m(20),source};
  const fixed={validFrom:m(21),validTo:through,source};
  return {hours:[
    // Group notes classify public rows as detail-only on the compact card.
    // Scope caveats belong on the detailed entry group; leave structured
    // session restrictions and their own notes attached to the intervals.
    {kind:"swim",label,week:normal[key],...common,facilityOnly:true,notes:[]},
    {kind:"swim",label:holiday,week:unknown(),...fixed,facilityOnly:true,notes:[]},
    {kind:"entry",label:entry,week:unknown(),validFrom:from,validTo:through,source,notes:[
      v===a?"Ordinære bassintider: opkald 15 minutter før de offentliggjorte sluttider.":
        "Ordinære tider: opkald 15 minutter før dagens lukketid; derefter 15 minutter til omklædning. Torsdagens særskilt angivne banesvømning slutter senest 17.45.",
      announced,
    ]},
  ],exceptions:christmas[key],hoursSupplement:{url:src[key+"p"],checkedAt:source.checkedAt}};
}
function previousOK(v,s,source){
  const old=s.sources.hours;
  if(Date.parse(old.checkedAt)>Date.parse(source.checkedAt))return false;
  const legacy=hash(JSON.stringify(sorted([old,s.hours,s.exceptions,s.sources.hoursSupplement])));
  // Exact known deployed edition, including the obsolete Dec 26 Hedensted
  // row. No generic same-URL adoption and no dropping independent overrides.
  if(legacy===v.legacy)return true;
  if(old.url!==source.url||!Number.isFinite(Date.parse(old.checkedAt)))return false;
  const p=schedule(v,old);
  return equal(p.hours,s.hours)&&equal(p.exceptions,s.exceptions)&&equal(p.hoursSupplement,s.sources.hoursSupplement);
}
export const alhedeHedenstedPools=[a,h].map(v=>({id:v.id,url:src[v.keys[0]],async collect({facility,section,source,fetchImpl}){
  const n=Date.parse(source.checkedAt),day=Number.isFinite(n)?tz.format(n):"";
  if(!identity(v,facility,section)||source.url!==src[v.keys[0]]||day<from||day>through||!previousOK(v,section,source)){
    fail("venue or independently verified edition changed");
  }
  await Promise.all(v.keys.map(k=>verify(k,fetchImpl)));
  return schedule(v,source);
}}));
