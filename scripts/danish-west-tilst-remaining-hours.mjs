import {createHash} from "node:crypto";
import {load} from "cheerio";
import {fetchSourceResponse, readSourceResponse} from "./source-response.mjs";

const urls={
  brande:"https://www.brande-hallerne.dk/aabningstider/",
  poster:"https://www.brande-hallerne.dk/wp-content/uploads/2019/02/SvoemAabenNy25-scaled.jpg",
  sportspark:"https://sportspark.dk/svoemmehal-badeland/",
  theme:"https://sportspark.dk/wp-content/themes/sportspark-2026/assets/js/main.js",
  tilst:"https://tstsvomning.klub-modul.dk/cms/TeamEnrollmentAlt.aspx?TeamNameID=1420",
  clubhouse:"https://tstsvomning.klub-modul.dk/default.aspx",
  calendar:"https://tstsvomning.klub-modul.dk/cms/visluk.aspx",
  closure:"https://tstsvomning.klub-modul.dk/cms/include/api/json/closingdaysjson.aspx?year=2026",
};
export const westTilstSources=Object.freeze(urls);
export const westTilstThrough="2026-12-20";
const reviewedFrom="2026-12-11";
const homeZone=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const digest=value=>createHash("sha256").update(value).digest("hex");
const clean=value=>String(value??"").replace(/\s+/gu," ").trim().normalize("NFC");
const supported={brande:"dk-brande-svoemmecenter",sportspark:"dk-sportspark-blaavandshuk",tilst:"dk-tilst-skole-svoemmehal"};
const reason=value=>new Error("West DK / Tilst: "+value);
const exactly=(set,name)=>{if(set.length!==1)throw reason(name+" missing or ambiguous");return set;};
function official(url,options={},fetchImpl) {
  return fetchSourceResponse(url,options,async(destination,init)=>{
    if(destination.href!==url) throw reason("unreviewed official supplement redirect");
    const result=await fetchImpl(destination.href,init);
    if(!result.ok||result.headers?.has("refresh")) {
      await result.body?.cancel();
      throw reason("supplement unavailable or redirected: "+url);
    }
    return result;
  });
}
async function extraRead(url,format,fetchImpl) {
  return readSourceResponse(await official(url,{signal:AbortSignal.timeout(12_000)},fetchImpl),format);
}
function proofRoot(html) {
  const page=load(String(html??""));
  if(page('meta[http-equiv]').toArray().some(n=>/^(?:refresh|content-security-policy)$/iu.test(clean(n.attribs["http-equiv"])))||page("base").length) {
    throw reason("unreviewed rendering redirect or base");
  }
  return page;
}
// Bind the scoped published programme and potential overriding notices,
// without persisting the full HTML, cookie widgets or external tracking.
export function westTilstEvidence(html) {
  const $=proofRoot(html);
  const css=$("style,link[rel~=stylesheet i]").toArray().map(n=>[
    n.name,n.parent.name,(n.attribs.href??"").replace(
      /^(https:\/\/sportspark\.dk\/wp-content\/themes\/sportspark-2026\/assets\/css\/main\.css)\?ver=\d+$/u,"$1"),
    n.attribs.media??"",clean($(n).text()),
  ]);
  $("script,style,noscript,template,svg,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_,n)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test(n.attribs.style)).remove();
  const body=$("body");
  const layout=body.find("main,article,aside,footer,section,h1,h2,h3,h4,[role=alert],details,img,iframe,embed,object")
    .toArray().map(n=>[n.name,n.attribs.id??"",n.attribs.open!==undefined,n.attribs.src??"",n.attribs.srcset??"",n.attribs.alt??"",
      n.attribs.style??"",clean($(n).contents().filter((_,t)=>t.type==="text").text())]);
  return digest(JSON.stringify([clean($("title").text()),$("head link[rel=canonical i]").attr("href")??"",css,clean(body.text()),layout]));
}
const reviewed={
  brande:"9ff824267c93a418e4b21360cbfa2827258f4bc50e65de9e1a0eb31e85953611",
  sportspark:"608fe0ea729a5653759a2cf3c7775f537900fa38e0aaccaa99b87fb5ff94aa0f",
  tilst:"ebdc309e08615d59444afeac273cae8cb14c852443720af50987b77c12a49be0",
  clubhouse:"0712c352c061b2306874f63dc4f631470dccf62d88c4f2335245026c7ce7d57b",
  calendar:"d436fde41971e975a437fff92762babc15e5a56050b50141bedd2a396fbf353e",
};
function inspect(html,key) {
  if(westTilstEvidence(html)!==reviewed[key]) throw reason("reviewed visible edition changed: "+key);
  return proofRoot(html);
}
function schedule(source,groups,exceptions=[]) {
  const base={source,validFrom:reviewedFrom,validTo:westTilstThrough,notes:[]};
  const hours=groups.map(group=>({...base,kind:"swim",facilityOnly:true,...group}));
  hours.push({...base,kind:"entry",label:"Sidste indgang ikke oplyst",week:Array(7).fill(null)});
  return {hours,exceptions,preserveExistingExceptions:exceptions.length===0};
}
const sites={
  brande:{name:"Brande Svømmecenter",operator:"Brande Hallerne",municipality:"Ikast-Brande",point:[55.9417338,9.1240425],
    address:"Ole Bendix Vej 1, 7330 Brande",website:"https://www.brande-hallerne.dk/idraetsfaciliteter/svoemmecenter/",supplement:urls.poster},
  sportspark:{name:"Sportspark Blåvandshuk",operator:"",municipality:"Varde",point:[55.6269905,8.2747328],
    address:"Strandvejen 2, 6840 Oksbøl",website:urls.sportspark,supplement:urls.theme+"?ver="},
  tilst:{name:"Tilst Skole Svømmehal",operator:"TST Svømning",municipality:"Aarhus",point:[56.188295,10.110577],
    address:"Tilst Skolevej 13A, 8381 Tilst",website:urls.tilst,supplement:urls.closure},
};
function guardDestination(key,{facility,section,source}) {
  if(source) scopedSource(key,source,supported[key]);
  if(!facility&&!section) return; // Direct parser and transport tests.
  const selected=sites[key];
  if(facility?.id!==supported[key]||section?.id!==supported[key]||facility.sections?.length!==1||
    facility.name!==selected.name||section.name!==selected.name||facility.operator!==selected.operator||
    facility.municipality!==selected.municipality||section.address!==selected.address||section.website!==selected.website||
    section.location?.length!==2||section.location.some((value,i)=>value!==selected.point[i])) throw reason("catalogue venue identity changed");
  const prior=section.sources?.hours, supplemental=section.sources?.hoursSupplement;
  if(!section.hours.length&&prior?.checkedAt===""&&prior.url===selected.website&&!supplemental) return;
  if(prior?.url!==urls[key]||!Number.isFinite(Date.parse(prior.checkedAt))||Date.parse(prior.checkedAt)>=Date.parse(source?.checkedAt)||
    supplemental?.checkedAt!==prior.checkedAt||(key==="sportspark"?!supplemental?.url?.startsWith(selected.supplement):supplemental?.url!==selected.supplement)||
    !section.hours.length||section.hours.some(g=>g.source?.url!==prior.url||g.source?.checkedAt!==prior.checkedAt||
      g.validFrom!==reviewedFrom||g.validTo!==westTilstThrough)) throw reason("independent incumbent hours retained");
}
function scopedSource(key,source,id) {
  if(source?.url!==urls[key]||id!==supported[key]||!Number.isFinite(Date.parse(source.checkedAt))) throw reason("venue provenance changed");
  const day=homeZone.format(new Date(source.checkedAt));
  if(day<reviewedFrom||day>westTilstThrough) throw reason("preholiday evidence expired or not yet valid");
  return day;
}
const minute=value=>{
  const parts=/^([01]\d|2[0-3]):([0-5]\d)$/u.exec(value);
  if(!parts) throw reason("unsupported local timetable time");
  return Number(parts[1])*60+Number(parts[2]);
};
const window=(start,end)=>({start:minute(start),end:minute(end)});
const publicWindow=(start,end,note)=>({...window(start,end),...(note&&{note})});
const publicLabel="Offentlig svømning";

function brandeProjection(source) {
  // The posted swim-bath chart calls swimmers out 20 minutes before a
  // closing. Wednesday's 18:00 is a transition to a restricted programme,
  // not a hall closure. No separate ticket/entry cutoff is stated.
  const week=[null,[publicWindow("15:00","18:00","Helsebassinet er optaget 15.00–16.00.")],
    [window("15:00","18:00")],null,[window("10:00","11:40"),window("15:00","17:40")],
    [window("10:00","12:40")],[window("10:00","12:40")]];
  const adults=[null,null,[{...window("18:00","19:40"),restricted:true}],null,null,null,null];
  const seniors=[null,null,null,null,[{...window("09:00","10:00"),restricted:true}],null,null];
  return schedule(source,[{label:publicLabel,week},{label:"Pensionister og voksne",week:adults},{label:"Pensionister",week:seniors}]);
}
const reviewedPoster="d7d56c592e6c1a834d093985f30b545781cd00ca21907e7a14a2be6fd17731e1";
function brande(html,source,id,extra) {
  scopedSource("brande",source,id);
  const $=inspect(html,"brande");
  const anchor=exactly($('div[role="main"] article.single-page-content img[src]').filter((_,n)=>n.attribs.src===urls.poster),"Brande current poster");
  if(anchor.closest("footer,aside,nav,[hidden],[aria-hidden=true i]").length) throw reason("Brande schedule moved");
  if(!(extra instanceof Uint8Array)||digest(extra)!==reviewedPoster) throw reason("Brande poster bytes changed");
  return {...brandeProjection(source),hoursSupplement:{url:urls.poster,checkedAt:source.checkedAt}};
}
function themeUrl($) {
  const nodes=$("head script[src],body script[src]").filter((_,n)=>n.attribs.src.startsWith(urls.theme+"?ver="));
  const canonical=exactly(nodes,"Sportspark theme witness").attr("src");
  if(!new RegExp("^"+urls.theme.replace(/[.*+?^${}()|[\]\\]/gu,"\\$&")+"\\?ver=\\d+$","u").test(canonical)) throw reason("Sportspark theme witness relocated");
  return canonical;
}
const themeRule="0619e873aa8fc6c954c87630fda8ec38901401c7d443c45a4072dcdef62f97d7";
function sportsparkWindow(row) {
  if(!row||typeof row!=="object"||Array.isArray(row)||Object.keys(row).some(key=>!["open","close","poolOnly"].includes(key))||
    row.poolOnly!==undefined&&typeof row.poolOnly!=="boolean") throw reason("unknown widget interval");
  const interval=publicWindow(row.open,row.close,row.poolOnly?"Kun svømmehallen.":"");
  if(interval.start>=interval.end) throw reason("widget interval crosses midnight or is invalid");
  return interval;
}
function daily(value) {
  if(value===null)return [];
  if(!Array.isArray(value)||!value.length||value.length>5) throw reason("unknown widget day");
  const converted=value.map(sportsparkWindow);
  if(converted.some((iv,i)=>i>0&&iv.start<converted[i-1].end)) throw reason("overlapping widget hours");
  return converted;
}
export function sportsparkWidgetProjection(data,source,day) {
  if(!data||data.source!=="google"||!Array.isArray(data.by_day)||data.by_day.length!==7||
    !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/u.test(data.last_sync)) throw reason("live widget not populated");
  const syncDay=data.last_sync.slice(0,10), age=Date.parse(day)-Date.parse(syncDay);
  if(!Number.isFinite(age)||age<0||age>60*86400000) throw reason("old or inconsistent widget sync");
  const override=data.overrides;
  // No Christmas override was published in the reviewed widget. A
  // changed operator override is reviewed before replacing last-good.
  if(!override||typeof override!=="object"||Object.keys(override).length!==0) throw reason("dated widget notice needs review");
  const days=data.by_day.map(daily);
  if(!days.some(ivs=>ivs.length)) throw reason("empty widget");
  return schedule(source,[{label:"Offentlig svømning i svømmehallen",week:days.slice(1).concat(days.slice(0,1))}]);
}
function sportspark(html,source,id,extra) {
  const day=scopedSource("sportspark",source,id);
  const $=inspect(html,"sportspark");
  exactly($('#oh-widget[aria-label="Åbningstider Svømmehal"][data-state="full"]'),"Sportspark live pool widget");
  exactly($("#oh-modal"),"Sportspark weeks modal");
  const scripts=$("script:not([src])").toArray().map(n=>$(n).text()).filter(t=>/^\s*window\.SP_OH\s*=/u.test(t));
  if(scripts.length!==1) throw reason("Sportspark live data witness missing or ambiguous");
  const capture=/^\s*window\.SP_OH\s*=\s*(\{[\s\S]*\})\s*;\s*$/u.exec(scripts[0]);
  if(!capture) throw reason("Sportspark live data is not a JSON literal");
  if(extra?.url!==themeUrl($)||typeof extra.text!=="string") throw reason("Sportspark season rules unavailable");
  const themeProof=extra.text.match(/const OH_DATA = \{[\s\S]*?\n\};|function ohDayHours\(date\)\{[\s\S]*?\n\}/gu);
  if(!themeProof||themeProof.length!==2||digest(JSON.stringify(themeProof.map(clean)))!==themeRule) {
    throw reason("Sportspark alternate-week priority changed");
  }
  return {...sportsparkWidgetProjection(JSON.parse(capture[1]),source,day),hoursSupplement:{url:extra.url,checkedAt:source.checkedAt}};
}
function localDate(value) {
  if(typeof value!=="string") throw reason("Tilst closure date missing");
  const fits=/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/u.exec(value.trim());
  if(!fits) throw reason("Tilst closure date malformed");
  const d=fits[3]+"-"+fits[2].padStart(2,"0")+"-"+fits[1].padStart(2,"0");
  if(!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d) throw reason("Tilst closure date invalid");
  return d;
}
export function tilstClosureEvidence(value) {
  if(!value||typeof value!=="object"||!Array.isArray(value.closingdays)||value.closingdays.length>500) {
    throw reason("Tilst authoritative closing calendar missing or incomplete");
  }
  const overlays=[];
  for(const item of value.closingdays) {
    if(!item||typeof item.desc!=="string"||!item.desc.trim()) throw reason("Tilst closure reason incomplete");
    const start=localDate(item.start),end=localDate(item.slut);
    if(start>end) throw reason("Tilst closure bounds invalid");
    if(start<=westTilstThrough&&end>=reviewedFrom) overlays.push({
      from:start<reviewedFrom?reviewedFrom:start,to:end>westTilstThrough?westTilstThrough:end,kind:"swim",label:publicLabel,unconfirmed:true,
    });
  }
  return overlays;
}
function tilst(html,source,id,extra) {
  scopedSource("tilst",source,id);
  inspect(html,"tilst");
  inspect(extra?.clubhouse,"clubhouse");
  const $=inspect(extra?.calendar,"calendar");
  if(!$("script").toArray().map(n=>$(n).text()).some(text=>text.includes("/cms/include/api/json/closingdaysjson.aspx?year="))) {
    throw reason("Tilst dated closing witness detached");
  }
  const exceptions=tilstClosureEvidence(extra?.closures);
  const week=[null,null,[window("19:00","21:00")],null,null,null,null];
  const result=schedule(source,[{label:publicLabel,week}],exceptions);
  result.hours.at(-1).notes.push("Køb billet hos livredderen; 50 minutters svømning. Under 18 år kun med forælder.");
  return {...result,hoursSupplement:{url:urls.closure,checkedAt:source.checkedAt}};
}
export const westAndTilstRemainingPools=[
  {id:supported.brande,url:urls.brande,parse:brande,extraUrl:urls.poster,extra:args=>{
    guardDestination("brande",args);
    return extraRead(urls.poster,"bytes",args.fetchImpl??globalThis.fetch);
  }},
  {id:supported.sportspark,url:urls.sportspark,parse:sportspark,extra:async args=>{
    guardDestination("sportspark",args);
    const {fetchImpl=globalThis.fetch,html}=args;
    const url=themeUrl(inspect(html,"sportspark"));
    return {url,text:await extraRead(url,"text",fetchImpl)};
  }},
  {id:supported.tilst,url:urls.tilst,parse:tilst,extraUrl:urls.closure,extra:async args=>{
    guardDestination("tilst",args);
    const {fetchImpl=globalThis.fetch}=args;
    // The operator's homepage is the actual walk-up authority; the GÆS1
    // signup page alone would otherwise wrongly imply online registration.
    const clubhouse=await extraRead(urls.clubhouse,"text",fetchImpl);
    const calendar=await extraRead(urls.calendar,"text",fetchImpl);
    const closureText=await extraRead(urls.closure,"text",fetchImpl);
    if(!closureText.trim()) throw reason("Tilst authoritative closing calendar returned an empty body");
    const closures=JSON.parse(closureText);
    return {clubhouse,calendar,closures};
  }},
];
