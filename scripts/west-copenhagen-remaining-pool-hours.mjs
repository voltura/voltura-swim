import { createHash } from "node:crypto";
import { isDeepStrictEqual as equal } from "node:util";
import { load } from "cheerio";
import { readSourceResponse } from "./source-response.mjs";
import { preserveVerifiedClosures } from "./nordic-reviewed-sections.mjs";

const suffix=["aabningstider-og-priser/hallens-aabningstider","aabningstider-og-priser/ferie-og-lukkedage","aabningstider-og-priser/ferieaabningstider"];
const authority=(host,quiet=false)=>[...suffix,...(quiet?["aktiviteter/stilleaften"]:[])].map(page=>"https://"+host+"/"+page);
const specs=[
  {id:"dk-floeng-svoemmehal",name:"Fløng Svømmehal",urls:authority("floengsv.dk"),address:"Fløng Byvej 24, 2640 Hedehusene",printedAddress:"Fløng Byvej 24, 2640 Hedehusene",
    point:[55.6621916,12.1775293],pools:[["25 m","25 m bassin","lap",25],["Baby- og terapibassin","Baby- og terapibassin","leisure"]],
    closures:[["2026-12-23","2026-12-26"],["2026-12-31","2027-01-01"]],dates:[21,22,27,28,29,30]},
  {id:"dk-taastrup-svoemmehal",name:"Taastrup Svømmehal",urls:authority("taastrupsv.dk",true),address:"Parkvej 78, 2630 Taastrup",printedAddress:"Parkvej 78A, 2630 Taastrup",
    point:[55.6510668,12.3165751],pools:[["25 m","25 m bassin hal1","lap",25],["50 m","50 m bassin hal2","lap",50],
      ["Børnebassin","Børnebassin hal1","leisure"],["Baby- og terapibassin","Baby- og terapibassin hal1","leisure"]],
    closures:[["2026-12-24","2026-12-26"],["2027-01-01","2027-01-01"]],dates:[21,22,23,27,28,29,30,31]},
];
const titles=["Hallens åbningstider","Ferie og lukkedage","Ferieåbningstider","Stilleaften"];
const proofs=[["6b52386bd1570bc9a44d6d60d1ad7b63bd7a17c68a04c77bb68344a01034aec7","b0ab7bcbcbaae6af121812c7ed9e9eb931b30d8522699e9daaa7eed29c8ba74d","0b91f9df4a7cb742b793181aa30e0fd0f127e5f155cc0cf80caa8c17c750cc43"],["049d1bdb8f49e9a8147d7fe83a2a1d6a6b3ce3d01c5aa87adfd4a1e22c500e1f","7349aec8f1eedf3ef4b4ca221dead3870ef3d5ab66d1adfbc83de1d357b384e3","26b10b204548a27936be39c1a9a1b8b5ede1fe136ba577c9e5304991099c771e","9502a7338a4d0e4c83f5a619c03b229ad73d01e1bc1fa57e867d872225c99f6b"]];
const from="2026-12-11", holidayFrom="2026-12-21", through="2027-01-03";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const days=["Mandag","Tirsdag","Onsdag","Torsdag","Fredag","Lørdag","Søndag"];
const norm=x=>x.replace(/\s+/gu," ").trim();
const fail=what=>{throw Error("Høje-Taastrup: "+what);};
const htmlMime=/^text\/html\b/iu;

function hidden($e) {
  return $e.is("[inert],[hidden],[aria-hidden=true i],.hidden,.d-none")||
    /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($e.attr("style")??"");
}
export function westCopenhagenEvidence(html,url,title) {
  if(typeof html!=="string"||!html.trim())fail("missing official document identity evidence");
  const $=load(html), root=$("main#hovedindhold[role=main]"), h=$("head");
  if(root.length!==1||$("main").length!==1||root.parents().add(root).toArray().some(n=>hidden($(n)))||
    root.find("h1").length!==1||norm(root.find("h1").text())!==title||
    h.find("title").length!==1||norm(h.find("title").text())!==title||
    h.find("link[rel~=canonical i]").length!==1||h.find("link[rel~=canonical i]").attr("href")!==url||
    h.find("meta[http-equiv=refresh i]").length)fail("exact official document identity or visibility changed");
  // The operator uses a same-site base URL for all four document types.
  const base=h.find("base");
  if(base.length>1||base.length===1&&new URL(base.attr("href"),url).origin!==new URL(url).origin)fail("official base moved");
  const styles=$("style").toArray().map(e=>norm($(e).text()));
  const styleLinks=h.find("link[rel~=stylesheet i]").toArray().map(e=>e.attribs.href);
  $("script,style,noscript,template,svg").remove();
  $("br").replaceWith(" ");
  const a=["href","src","url","srcset","style","class","aria-hidden","role","alt"];
  const structure=$("html,body,body *").toArray().map(e=>[e.name,...a.map(k=>e.attribs[k]??""),
    Object.hasOwn(e.attribs,"hidden"),Object.hasOwn(e.attribs,"inert")]);
  const digest=createHash("sha256").update(JSON.stringify([norm($("body").text()),structure,styles,styleLinks,base.attr("href")])).digest("hex");
  return {$,root,digest};
}

export async function fetchWestCopenhagenBrowser(urls) {
  if(!urls.length||urls.some(url=>!specs.some(s=>s.urls.includes(url))))fail("not an allowlisted municipal page");
  const { chromium }=await import("playwright");
  const browser=await chromium.launch({timeout:15000});
  try {
    const page=await browser.newPage({locale:"da-DK",timezoneId:"Europe/Copenhagen",serviceWorkers:"block"});
    let current;
    await page.route("**/*",route=>{
      const r=route.request();
      return r.resourceType()==="document"&&r.frame()===page.mainFrame()&&r.url()===current&&r.method()==="GET"
        ?route.continue():route.abort();
    });
    const output=new Map(), deadline=performance.now()+24000;
    for(const url of urls){
      current=url;
      const left=deadline-performance.now();
      if(left<=0)fail("browser evidence budget exhausted");
      const r=await page.goto(url,{waitUntil:"domcontentloaded",timeout:Math.min(left,10000)});
      if(r?.status()!==200||r.url()!==url||page.url()!==url||!htmlMime.test(r.headers()["content-type"]??""))fail("browser authority unavailable");
      // Schedule HTML is rendered on the server. No script, tracking asset,
      // cookies from a user session, or alternate route is required.
      const html=await r.text();
      if(Buffer.byteLength(html)>2_000_000)fail("oversized browser evidence");
      output.set(url,html);
    }
    return output;
  }finally{await browser.close();}
}

async function pages(v,fetchImpl,browserRead) {
  const map=new Map(), browser=[];
  for(const url of v.urls){
    const r=await fetchImpl(url,{headers:{accept:"text/html"},redirect:"manual",signal:AbortSignal.timeout(6000)});
    if(r.url!==url) {await r.body?.cancel();fail("untrusted response destination");}
    if(r.status===403){await r.body?.cancel();browser.push(url);continue;}
    if(r.status!==200||!htmlMime.test(r.headers.get("content-type")??"")){
      await r.body?.cancel();fail("official response unavailable");
    }
    map.set(url,await readSourceResponse(r,"text"));
  }
  if(browser.length){
    const rendered=await browserRead(browser);
    if(!(rendered instanceof Map)||[...rendered.keys()].some(url=>!browser.includes(url)))fail("unexpected browser evidence authority");
    for(const [url,html] of rendered)map.set(url,html);
  }
  return map;
}

const intervals=/^(\d\d):(\d\d)\s*[-–]\s*(\d\d):(\d\d)\**$/u;
export function westCopenhagenWeek($,paragraphs) {
  return days.map(day=>{
    const row=paragraphs.filter((_,el)=>$(el).children("strong").toArray()
      .some(child=>norm($(child).text()).replace(/:$/u,"")===day));
    if(row.length!==1)fail("duplicate or missing weekday");
    const txt=norm(row.text()).replace(new RegExp("^"+day+":?\\s*","u"),"");
    return txt.split(",").map(value=>{
      const m=value.trim().match(intervals);
      if(!m)fail("unsupported weekday interval");
      const [h1,m1,h2,m2]=m.slice(1).map(Number), start=h1*60+m1, end=h2*60+m2;
      if(h1>=24||h2>=24||m1>=60||m2>=60||start>=end)fail("invalid weekday interval");
      return {start,end};
    });
  });
}
function schedule(v,documents,source) {
  const i=specs.indexOf(v), ordinary=documents[0], exception=documents[1], holiday=documents[2];
  const extract=e=>e.root.find("table").toArray().map(t=>norm(e.$(t).text()));
  if(extract(ordinary).length!==2||!equal(extract(ordinary),extract(exception)))fail("dated calendar disagrees with hours page");
  const hours=v.pools.map(([heading,poolName,,poolLength])=>{
    const a=ordinary.root.find("bui-accordion-item").filter((_,e)=>norm(ordinary.$(e).children("h3").text())===heading);
    if(a.length!==1)fail("basin schedule scope changed");
    const week=westCopenhagenWeek(ordinary.$,a.find("p"));
    if(i===1&&heading!=="50 m"){
      // Hal 1 only: Wednesday quiet session is for over-18s.
      week[2]=week[2].flatMap(slot=>slot.end<=1140?[slot]:[
        ...(slot.start<1140?[{start:slot.start,end:1140}]:[]),
        {start:Math.max(slot.start,1140),end:slot.end,restricted:true,note:"Stilleaften i Hal 1; kun for gæster over 18 år."},
      ]);
    }
    return {kind:"swim",label:poolName,poolName,...(poolLength&&{poolLength}),week,notes:[],source,validFrom:from,validTo:"2026-12-20"};
  });
  const holidayWeek=westCopenhagenWeek(holiday.$,holiday.root.find("p").filter((_,e)=>!holiday.$(e).closest("bui-accordion").length));
  const unknown=()=>Array(7).fill(null), label="Ferieåbningstider – offentlig svømning";
  hours.push({kind:"swim",label,facilityOnly:true,week:unknown(),notes:[],source,validFrom:holidayFrom,validTo:through},
    {kind:"entry",label:"Sidste indgang ikke bekræftet",week:unknown(),source,validFrom:from,validTo:through,notes:[
      "Billetsalget lukker en time før lukketid; sidste indgang med en allerede gyldig billet er ikke bekræftet.",
      "Ferietiderne er hallens offentlige program, ikke et løfte om adgang til et bestemt bassin eller en bane. Opkald fra vand og sauna sker 30 minutter før hallens lukketid; omklædning skal forlades ved lukketid.",
      ...(i===0?["Legetid på fire baner lørdag og søndag kl. 11–14 i den almindelige plan."]:[]),
    ]});
  const positive=[...v.dates.map(n=>"2026-12-"+n),"2027-01-02","2027-01-03"];
  const exceptions=[...v.closures.map(([from,to])=>({from,to,intervals:[]})),...positive.map(date=>{
    const weekday=(new Date(date+"T12:00:00Z").getUTCDay()+6)%7;
    // The operator explicitly overrides the holiday Thursday row on New Year's Eve.
    const windows=i===1&&date==="2026-12-31"?[{start:450,end:840}]:holidayWeek[weekday];
    return {from:date,to:date,kind:"swim",label,intervals:windows.map(({start,end})=>({start,end:end-30}))};
  })];
  return {hours,exceptions,hoursSupplement:{url:v.urls[1],checkedAt:source.checkedAt}};
}
function isVenue(v,f,s) {
  const site=v.urls[0];
  return f?.id===v.id&&f.name===v.name&&f.operator==="Høje-Taastrup Kommune"&&f.municipality==="Høje-Taastrup"&&f.municipalityCode==="169"&&
    f.directory==="https://www.htk.dk/fritid-og-udeliv/svoemme-og-idraetshaller/svoemmehaller"&&!f.hotel&&!f.upcoming&&
    f.sections.length===1&&f.sections[0]===s&&s.id===v.id&&s.name===v.name&&s.address===v.address&&equal(s.location,v.point)&&s.environment==="indoor"&&
    (s.website===site||(v===specs[0]&&s.website===site.replace("/hallens-aabningstider","")))&&
    !s.reservationOnly&&!s.memberSwimming&&!s.statusRequired&&!s.outdoorStatusRequired&&!s.closure&&!s.holidays.length&&!s.notices.length&&
    equal(s.pools.map(p=>[p.name,p.kind,p.length]),v.pools.map(([,name,kind,length])=>[name,kind,length]))&&
    !s.pools.some(p=>p.restricted||p.swimLength!==undefined||(p.quantity??1)!==1);
}

// A repeat refresh moves retained closures to the end. Derive both valid
// layouts from the verified schedule, never from untrusted previous rows.
export function matchesWestCopenhagenEdition(previous,section) {
  const {hours,exceptions,hoursSupplement}=previous;
  return equal(hours,section.hours)&&equal(hoursSupplement,section.sources.hoursSupplement)&&
    (equal(exceptions,section.exceptions)||equal(preserveVerifiedClosures(exceptions,exceptions,hours),section.exceptions));
}

export const westCopenhagenRemainingPools=specs.map((v,i)=>({id:v.id,url:v.urls[0],
  async collect({source,facility,section,fetchImpl,browserRead=fetchWestCopenhagenBrowser}) {
    const time=Date.parse(source.checkedAt),day=Number.isFinite(time)?local.format(time):"";
    const old=section?.sources?.hours;
    if(source.url!==v.urls[0]||day<from||day>through||!isVenue(v,facility,section)||!old||
      ![v.urls[0],section.website].includes(old.url)||(old.checkedAt&&!(Date.parse(old.checkedAt)<=time)))fail("catalogue identity or verification horizon changed");
    const blank=!section.hours.length&&!section.exceptions.length&&!section.sources.hoursSupplement&&
      (!old.checkedAt||old.checkedAt==="2026-12-11T09:00:00.000Z");
    if(!blank&&(!section.hours.length||old.url!==source.url||!old.checkedAt))fail("independent catalogue edition exists");
    const raw=await pages(v,fetchImpl,browserRead);
    const documents=v.urls.map((url,n)=>{
      const x=westCopenhagenEvidence(raw.get(url),url,titles[n]);
      if(x.digest!==proofs[i][n])fail("reviewed visible timetable, notices or presentation changed");
      return x;
    });
    if(!blank){
      const previous=schedule(v,documents,old);
      if(!matchesWestCopenhagenEdition(previous,section))fail("independent catalogue edition exists");
    }
    const { $ }=documents[0];
    const expectedAddressLine=v.name+" "+v.printedAddress.replace(", "," ");
    const venueContact=$("body p").filter((_,e)=>norm($(e).text())===expectedAddressLine &&
      !$(e).parents().add(e).toArray().some(node=>hidden($(node))));
    if(venueContact.length!==1)fail("official venue name or address changed");
    return {...schedule(v,documents,source),identity:{name:v.name,address:v.printedAddress}};
  },
}));
