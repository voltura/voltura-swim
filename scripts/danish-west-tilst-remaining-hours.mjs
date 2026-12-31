import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {fetchSourceResponse, readSourceResponse} from "./source-response.mjs";

const urls={
  brande:"https://www.brande-hallerne.dk/aabningstider/",
  poster:"https://www.brande-hallerne.dk/wp-content/uploads/2019/02/SvoemAabenNy25-scaled.jpg",
  brandeContact:"https://www.brande-hallerne.dk/kontakt/",
  brandeSwim:"https://www.brande-hallerne.dk/idraetsfaciliteter/svoemmecenter/",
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
  const base={source,validFrom:reviewedFrom,validTo:westTilstThrough};
  const hours=groups.map(group=>({...base,kind:"swim",facilityOnly:true,notes:[],...group}));
  hours.push({...base,kind:"entry",label:"Sidste indgang ikke oplyst",week:Array(7).fill(null),notes:[]});
  return {hours,exceptions,preserveExistingExceptions:exceptions.length===0};
}
const knownPools={
  brande:[{name:"25 m bassin",kind:"lap",length:25,lanes:6},{name:"Børnebassin/baby-plaskebassin",kind:"leisure",temperature:[32,32]},
    {name:"Varmtvandsbassin",kind:"leisure",temperature:[34,34]}],
  sportspark:[{name:"25m bassin",kind:"lap",length:25,lanes:5,temperature:[27,27]},{name:"Varmtvandsbassin",kind:"leisure",temperature:[32,32]},
    {name:"Soppebassin",kind:"leisure",temperature:[32,32]}],
  tilst:[{name:"25 meter bassin",kind:"lap",length:25,lanes:6}],
};
const sportsParkProgramme="Offentlig svømning i svømmehallen";
const tilstEntryNote="Køb billet hos livredderen; 50 minutters svømning. Under 18 år kun med forælder.";
function ownedSportsWeek(week) {
  return Array.isArray(week)&&week.length===7&&week.every(day=>Array.isArray(day)&&day.length<=5&&day.every((iv,i)=>
    iv&&Number.isInteger(iv.start)&&Number.isInteger(iv.end)&&iv.start>=0&&iv.end<1440&&iv.start<iv.end&&
    (!i||iv.start>=day[i-1].end)&&Object.keys(iv).every(key=>["start","end","note"].includes(key))&&
    (iv.note===undefined||iv.note==="Kun svømmehallen.")));
}
function ownedHours(key,prior,hours) {
  if(key==="brande") return same(hours,brandeProjection(prior).hours);
  if(key==="sportspark") return hours.length===2&&ownedSportsWeek(hours[0].week)&&
    same(hours,schedule(prior,[{label:sportsParkProgramme,week:hours[0].week}]).hours);
  return same(hours,tilstProjection(prior,[]).hours);
}
const sites={
  brande:{name:"Brande Svømmecenter",operator:"Brande Hallerne",municipality:"Ikast-Brande",point:[55.9417338,9.1240425],
    address:"Ole Bendix Vej 1, 7330 Brande",website:urls.brandeSwim,supplement:urls.poster},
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
    facility.upcoming||facility.hotel||section.environment!=="indoor"||section.reservationOnly||section.memberSwimming||
    section.statusRequired||section.outdoorStatusRequired||
    facility.municipality!==selected.municipality||section.address!==selected.address||section.website!==selected.website||
    section.location?.length!==2||section.location.some((value,i)=>value!==selected.point[i])||
    !same(section.pools,knownPools[key])) throw reason("catalogue venue or basin identity changed");
  const prior=section.sources?.hours, supplemental=section.sources?.hoursSupplement;
  if(!section.hours.length&&same(prior,{url:selected.website,checkedAt:""})&&!supplemental) return;
  if(prior?.url!==urls[key]||!Number.isFinite(Date.parse(prior.checkedAt))||Date.parse(prior.checkedAt)>=Date.parse(source?.checkedAt)||
    !same(prior,{url:urls[key],checkedAt:prior.checkedAt})||!same(supplemental,{url:supplemental?.url,checkedAt:prior.checkedAt})||
    (key==="sportspark"?!(supplemental?.url?.startsWith(selected.supplement)&&/^\d+$/u.test(supplemental.url.slice(selected.supplement.length))):
      supplemental?.url!==selected.supplement)||!ownedHours(key,prior,section.hours)) throw reason("independent incumbent hours retained");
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
function visible($,n) {
  const match=$(n);
  return !match.closest("[hidden],[aria-hidden=true i],[inert],template,noscript").length &&
    !match.add(match.parents()).toArray().some(node=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test(node.attribs?.style??""));
}
function canonical(html,url) {
  const $=proofRoot(html);
  if(exactly($('head link[rel="canonical" i]'),"Brande canonical route").attr("href")!==url) throw reason("Brande canonical route changed");
  return $;
}
export function brandeSupportingIdentity(contact,swim) {
  const addressPage=canonical(contact,urls.brandeContact), swimPage=canonical(swim,urls.brandeSwim);
  const a=addressPage, w=swimPage;
  const heading=exactly(a("article.single-page-content h2").filter((_,n)=>visible(a,n)&&clean(a(n).text())==="Brande Hallerne"),"Brande contact name");
  const addresses=a("article.single-page-content p").filter((_,n)=>{
    const text=clean(a(n).clone().find("br").replaceWith(" ").end().text());
    return visible(a,n)&&text==="Ole Bendix Vej 1 7330 Brande";
  });
  const addressNode=exactly(addresses,"Brande signed contact address").clone();
  addressNode.find("br").replaceWith(", ");
  exactly(w("div.page-heading h1").filter((_,n)=>visible(w,n)&&clean(w(n).text())==="Svømmehal"),"Brande pool headline");
  const links=w("a[href]").filter((_,n)=>visible(w,n)&&clean(w(n).text())==="Åbningstider");
  if(!links.length||links.toArray().some(node=>node.attribs.href!==urls.brande)) throw reason("Brande pool timetable is no longer linked");
  return {name:clean(heading.text()),address:clean(addressNode.text())};
}
const brandeHolidayPoster="https://www.brande-hallerne.dk/wp-content/uploads/2026/12/Svoem-juleaabent-26.png";
const brandeWinterReview=Date.parse("2026-12-31T17:34:38.685Z");
const brandeWinterThrough="2027-01-31";
const christmasPublic="Offentlig svømning – jul og nytår";
const christmasMorning="Morgensvømning – jul og nytår";
const hDate=n=>n<=3?`2027-01-0${n}`:`2026-12-${n}`;
const hSpan=(start,end,note)=>({start,end:end-20,...(note&&{note})});
// Current posted ordinary rule calls bathers out 20 minutes before closing.
// Holiday morning sessions expressly say +17 years. Do not copy that age
// to the separate, unqualified morning rows in the normal poster.
export function brandeWinterProgramme(source){
  const holidaySource={url:brandeHolidayPoster,checkedAt:source.checkedAt};
  const holidayPeriod={validFrom:"2026-12-21",validTo:"2027-01-03",source:holidaySource};
  const exceptions=[];
  for(const n of [21,22,23,24,25,26,27,28,29,30,31,1,2,3]){
    const closed=[25,26,31,1].includes(n);
    const morning=closed||[27,3].includes(n)?[]:[{...hSpan(n===2?390:360,n===2?510:480,"Kun personer over 17 år (+17 år)."),restricted:true}];
    const publicRows=closed||n===24?[]:[([22,23,29,30].includes(n)?hSpan(840,1080,[22,29].includes(n)?"Helsebassinet er optaget 14.30–16.00.":undefined):hSpan(600,900))];
    for(const [label,intervals] of [[christmasPublic,publicRows],[christmasMorning,morning]])exceptions.push({from:hDate(n),to:hDate(n),kind:"swim",label,intervals});
  }
  const ordinary=brandeProjection(source).hours.map(group=>({...group,validFrom:"2027-01-04",validTo:brandeWinterThrough}));
  return {hours:[
    ...[christmasPublic,christmasMorning].map(label=>({...holidayPeriod,kind:"swim",label,facilityOnly:true,week:Array(7).fill(null),notes:[]})),
    {...holidayPeriod,kind:"entry",label:"Sidste indgang ikke oplyst",week:Array(7).fill(null),notes:["Den almindelige plakat angiver opkald 20 minutter før lukketid."]},
    ...ordinary,
  ],exceptions,hoursSupplement:{url:urls.poster,checkedAt:source.checkedAt}};
}
function brandeWinterOwned(section,source){
  const old=section.sources?.hours,supplement=section.sources?.hoursSupplement;
  if(old?.url===sites.brande.website&&old.checkedAt===""&&!supplement&&!section.hours.length&&!section.exceptions.length)return true;
  if(old?.url!==urls.brande||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>Date.parse(source.checkedAt)||
    supplement?.url!==urls.poster||supplement.checkedAt!==old.checkedAt)return false;
  const previous=Date.parse(old.checkedAt)>=brandeWinterReview?brandeWinterProgramme(old):brandeProjection(old);
  // The Danish cohort publisher preserves verified closed programme rows
  // at the tail. Accept exactly that stable partition of our owned winter
  // edition; do not accept arbitrary or changed/extra closures.
  const publishedExceptions=[
    ...previous.exceptions.filter(row=>row.intervals.length!==0),
    ...previous.exceptions.filter(row=>row.intervals.length===0),
  ];
  return same(previous.hours,section.hours)&&(same(previous.exceptions,section.exceptions)||
    Date.parse(old.checkedAt)>=brandeWinterReview&&same(publishedExceptions,section.exceptions));
}
async function collectBrandeWinter({facility,section,source,fetchImpl=globalThis.fetch}){
  const day=homeZone.format(new Date(source.checkedAt)),v=sites.brande;
  if(facility.id!==supported.brande||facility.name!==v.name||facility.operator!==v.operator||facility.municipality!==v.municipality||
    facility.municipalityCode!=="756"||facility.sections.length!==1||facility.sections[0]!==section||section.id!==supported.brande||section.name!==v.name||
    section.website!==v.website||section.address!==v.address||!same(section.location,v.point)||section.environment!=="indoor"||section.reservationOnly||
    section.memberSwimming||section.closure||section.nonPublicAccess||section.notices?.length||section.holidays?.length||section.sources.specialHours||
    source.url!==urls.brande||Date.parse(source.checkedAt)<brandeWinterReview||day>brandeWinterThrough||!brandeWinterOwned(section,source))throw reason("unowned Brande winter programme");
  const [html,normal,holiday,contact,swim]=await Promise.all([
    extraRead(urls.brande,"text",fetchImpl),extraRead(urls.poster,"bytes",fetchImpl),extraRead(brandeHolidayPoster,"bytes",fetchImpl),
    extraRead(urls.brandeContact,"text",fetchImpl),extraRead(urls.brandeSwim,"text",fetchImpl),
  ]);
  const $=canonical(html,urls.brande);
  if(westTilstEvidence(html)!=="374c6b2f2afbff9e95329487cc6d0aef99a0d1cc6c6cae25115a35cca2319a10"||
    digest(normal)!==reviewedPoster||digest(holiday)!=="deac73cea54fa5c6076776568973038012b976408be357d54f1659a24db130e2")throw reason("Brande winter poster or visible edition changed");
  for(const url of [urls.poster,brandeHolidayPoster]){
    const mounted=$("article.single-page-content img[data-src]").filter((_,e)=>$(e).attr("data-src")===url&&visible($,e)&&$(e).hasClass("lazyload"));
    if(mounted.length!==1)throw reason("Brande winter poster no longer mounted");
  }
  return {...brandeWinterProgramme(source),identity:brandeSupportingIdentity(contact,swim)};
}
async function collectBrande(args) {
  if(Date.parse(args.source?.checkedAt)>=brandeWinterReview)return collectBrandeWinter(args);
  guardDestination("brande",args);
  const {source,facility,fetchImpl=globalThis.fetch}=args;
  const html=await extraRead(urls.brande,"text",fetchImpl);
  inspect(html,"brande");
  const poster=await extraRead(urls.poster,"bytes",fetchImpl);
  const contact=await extraRead(urls.brandeContact,"text",fetchImpl);
  const swim=await extraRead(urls.brandeSwim,"text",fetchImpl);
  const identity=brandeSupportingIdentity(contact,swim);
  return {...brande(html,source,facility.id,poster),identity};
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
  return schedule(source,[{label:sportsParkProgramme,week:days.slice(1).concat(days.slice(0,1))}]);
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
  return {...tilstProjection(source,tilstClosureEvidence(extra?.closures)),hoursSupplement:{url:urls.closure,checkedAt:source.checkedAt}};
}
function tilstProjection(source,exceptions) {
  const week=[null,null,[window("19:00","21:00")],null,null,null,null];
  const result=schedule(source,[{label:publicLabel,week}],exceptions);
  result.hours.at(-1).notes.push(tilstEntryNote);
  return result;
}
export const westAndTilstRemainingPools=[
  {id:supported.brande,url:urls.brande,parse:brande,collect:collectBrande,extraUrl:urls.poster,extra:args=>{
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
