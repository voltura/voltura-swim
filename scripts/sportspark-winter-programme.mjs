import {load} from "cheerio";
import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
import {sportsparkArticle,sportsparkUrl as url} from "./sportspark-article.mjs";
const id="dk-sportspark-blaavandshuk";
const pin=["Sportspark Blåvandshuk","","573","Sportspark Blåvandshuk","Strandvejen 2, 6840 Oksbøl","indoor",false];
const checkedAt="2026-12-31T11:09:29.435Z";
const from="2026-12-21",through="2027-01-31",label="Offentlig svømning i svømmehallen";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const theme="https://sportspark.dk/wp-content/themes/sportspark-2026/assets/js/main.js";
const themeUrl=u=>typeof u==="string"&&u.startsWith(theme+"?ver=")&&/^\d+$/u.test(u.slice(theme.length+5));
const hash=s=>createHash("sha256").update(s).digest("hex");
const plain=s=>s.replace(/\s+/gu," ").trim().normalize("NFC");
const sorted=x=>Array.isArray(x)?x.map(sorted):x&&typeof x==="object"?
  Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x;
const slot=(start,end)=>({start,end,note:"Kun svømmehallen; badelandet renoveres."});
const normal=[[],[slot(360,480),slot(780,960)],[slot(1080,1200)],[slot(360,480),slot(780,960)],
  [slot(960,1140)],[slot(420,480),slot(780,960)],[slot(600,960)]];
const dates={
 "2026-12-21":[slot(600,960)],"2026-12-22":[slot(360,480),slot(600,960)],"2026-12-23":[slot(600,960),slot(1080,1200)],
 "2026-12-24":[],"2026-12-25":[],"2026-12-26":[slot(780,960)],"2026-12-27":[slot(600,960)],
 "2026-12-28":[slot(600,960)],"2026-12-29":[slot(360,480),slot(600,960)],"2026-12-30":[slot(600,960)],
 "2026-12-31":[],"2027-01-01":[],"2027-01-02":[slot(420,480),slot(780,960)],"2027-01-03":[slot(600,960)],
};
export function sportsparkWinterProgramme(source,supplementUrl){
  const base={source,validFrom:from,validTo:through};
  return {hours:[{...base,kind:"swim",facilityOnly:true,label,week:structuredClone(normal),
    notes:["Badelandet med store rutsjebaner er under renovering frem til maj 2027. De offentliggjorte tider gælder svømmehallen."]},
    {...base,kind:"entry",label:"Sidste indgang ikke oplyst",week:Array(7).fill(null),notes:[]}],
    exceptions:Object.entries(dates).map(([day,intervals])=>({kind:"swim",label,from:day,to:day,intervals:structuredClone(intervals)})),
    hoursSupplement:{url:supplementUrl,checkedAt:source.checkedAt}};
}
function exactPrior(s,now){
  const old=s.sources?.hours,supplement=s.sources?.hoursSupplement;
  if(old?.url!==url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>+now||
      !themeUrl(supplement?.url)||supplement.checkedAt!==old.checkedAt||!s.hours.every(g=>same(g.source,old)))return false;
  const oldDigest=hash(JSON.stringify(sorted([s.hours.map(g=>({...g,source:{...g.source,checkedAt:""}})),
    s.exceptions,{...supplement,checkedAt:""}])));
  if(oldDigest==="bfcee870c6f0383b4a38fe7d394f406093b25c2390a3dfb6ce39f13d4c078970")return true;
  const p=sportsparkWinterProgramme(old,supplement.url);
  return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions);
}
function pageWitness(html){
  const article=sportsparkArticle(html,url);
  if(article.digest!=="26d0bd149ea59c70b02ff3115e4a37855c57b4965b095abec62440e43902271e"||
      !article.text.includes("Sportspark Blåvandshuk's svømmehal og badeland")||
      !article.text.includes("Strandvejen 2, 6840 Oksbøl"))throw Error("Sportspark opening article or venue identity changed");
  const $=load(html);
  if($('#oh-widget[aria-label="Åbningstider Svømmehal"][data-state="full"]').length!==1||$("#oh-modal").length!==1)
    throw Error("Sportspark widget not publicly enabled");
  const scripts=$("script:not([src])").toArray().map(n=>$(n).text()).filter(s=>/^\s*window\.SP_OH\s*=/u.test(s));
  const capture=scripts.length===1&&/^\s*window\.SP_OH\s*=\s*(\{[\s\S]*\})\s*;\s*$/u.exec(scripts[0]);
  if(!capture)throw Error("Sportspark widget hours missing");
  // Project only the public opening fields, never persist script payloads.
  const d=JSON.parse(capture[1]),projection={source:d.source,last_sync:d.last_sync,by_day:d.by_day,overrides:d.overrides};
  if(hash(JSON.stringify(projection))!=="97fd8a6c08ec6bd084d1a410c8a13b02d4ec2d78f7d9c664266733c4e610a79c")
    throw Error("Sportspark live override or normal timetable changed");
  const urls=$("script[src]").toArray().map(n=>$(n).attr("src")).filter(s=>s.startsWith(theme));
  if(urls.length!==1||!themeUrl(urls[0]))throw Error("Sportspark theme identity changed");
  return {href:urls[0],identity:{name:"Sportspark Blåvandshuk",address:"Strandvejen 2, 6840 Oksbøl"}};
}
export function assertSportsparkTheme(text){
  const rules=text.match(/const OH_DATA = \{[\s\S]*?\n\};|function ohDayHours\(date\)\{[\s\S]*?\n\}/gu);
  const weeks=text.match(/function ohWeek\([^)]*\)\s*\{[\s\S]*?\n\}/gu);
  // The current operator's published theme has its own hardcoded ordinary
  // week and dated Christmas calendar, and matches the older Google sync.
  // Both declarations, priority function and ISO week calculation must
  // agree. Never treat the old sync timestamp alone as fresh evidence.
  if(rules?.length!==2||hash(JSON.stringify(rules.map(plain)))!=="c97c3cec0693e08bc58edd5ecdf362e624013ddb96a206a2dbe439ddb25f0af7"||
      weeks?.length!==1||hash(JSON.stringify(weeks.map(plain)))!=="45415ebca8d9e9961db19a35bd20c25c77353dce6874425b3dc9da42e036e195")
    throw Error("Sportspark dated theme calendar changed");
}
export function sportsparkWinterRoute(f,now){
  if(f.id!==id||+now<Date.parse(checkedAt)||local.format(now)>through)return;
  const matches=(f,s)=>f.id===id&&f.sections.length===1&&f.sections[0]===s&&s.id===id&&s.website===url&&
    matchesNordicReviewPin(f,s,pin)&&!s.closure&&!s.memberSwimming&&!s.nonPublicAccess&&!s.holidays?.length&&
    !s.notices?.length&&!s.sources?.specialHours&&exactPrior(s,now);
  return {id,url,through,matches,async collect({facility,section,source,fetchImpl}){
    if(source.url!==url||Date.parse(source.checkedAt)<Date.parse(checkedAt)||!matches(facility,section))throw Error("Sportspark programme ownership changed");
    const {href,identity}=pageWitness(await fetchNordicSource(url,{fetchImpl}));
    const response=await fetchSourceResponse(href,{signal:AbortSignal.timeout(12000)},(u,o)=>{
      if(u.href!==href)throw Error("Sportspark theme redirect");return fetchImpl(u.href,o);
    });
    if(!response.ok||response.headers.has("refresh")){await response.body?.cancel();throw Error("Sportspark theme not available");}
    assertSportsparkTheme(await readSourceResponse(response,"text"));
    return {...sportsparkWinterProgramme(source,href),identity};
  }};
}
