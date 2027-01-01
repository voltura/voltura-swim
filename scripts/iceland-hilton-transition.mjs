import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

export const hiltonId="is-hilton-reykjavik-spa";
export const oldHiltonUrl="https://www.hiltonreykjavikspa.is/en/spa";
export const hiltonCurrentUrl="https://www.reykjavikspa.is/reykjavik-spa-hilton/";
export const hiltonTransitionAt="2027-01-01T03:50:24.405Z";
export const hiltonCurrentDigest="3bfa1c0098d715f4198061fac398ae9d553ee9c1943d43e5bec8ae75d9590533";
// Former operator closure (de0cbd1d...5db2f) https://www.hiltonreykjavikspa.is/
// explicitly records the new tenant/operator. Hilton's own property page
// independently names the new spa and the same street address and contacts:
// https://www.hilton.com/en-gb/hotels/kefhfhi-hilton-reykjavik/spa/
// The new provider's property-specific page is not the Askja property.
const oldPin=["Hilton Reykjavík Spa","Hilton Reykjavík Nordica","0000","Hilton Reykjavík Spa","Suðurlandsbraut 2, 108 Reykjavík","mixed",false];
export const hiltonCurrentPin=["Reykjavík Spa Hilton","Reykjavík Spa","0000","Reykjavík Spa Hilton","Suðurlandsbraut 2, 108 Reykjavík","mixed",false];
const oldHost=url=>typeof url==="string"&&url.startsWith("https://www.hiltonreykjavikspa.is/");
const due=checkedAt=>Date.parse(checkedAt)>=Date.parse(hiltonTransitionAt);
const source={url:hiltonCurrentUrl,checkedAt:hiltonTransitionAt};
const through="2027-01-31";
const normalize=s=>s.replace(/\s+/gu," ").trim();
const interval=(start,end)=>({start,end});
function groups(source) {
  const week=[...Array.from({length:5},()=>[interval(360,1200)]),[interval(540,1080)],[interval(540,1020)]];
  const hours=[{kind:"swim",label:"Heilsulind",week,source,notes:[]},
    {kind:"entry",label:"Síðasti aðgangur",week:week.map(row=>row.map(({start,end})=>interval(start,end-30))),source,notes:[]}];
  // These are the current holiday panel dates reviewed around the 2026–27
  // rollover, not a recurring annual promise. The omitted 23rd stays unknown.
  const ranges=[["2026-12-23",null],["2026-12-24",[420,840]],
    ["2026-12-25",[]],["2026-12-26",[540,990]],["2026-12-31",[390,780]],["2027-01-01",[]]];
  const exceptions=ranges.flatMap(([date,times])=>["swim","entry"].map(kind=>({
    from:date,to:date,kind,...(times===null?{unconfirmed:true}:{intervals:times.length?[interval(times[0],times[1]-(kind==="entry"?30:0))]:[]}),
  })));
  return {hours,exceptions};
}
export const hiltonCurrentOffer={title:"Aðgangseyrir",scope:"Heilsulind",prices:["Stakur aðgangur 6.900 ISK","Hótelgestir 4.590 ISK"],
  terms:["Aldurstakmark 16 ára. Síðasti aðgangur er 30 mínútum fyrir lokun. Önnur hótel- eða vildarkjör eru ekki staðfest á vef nýs rekstraraðila."]};
export const hiltonCurrentAmenityProofs={
  sauna:"On the outdoor terrace, you will also find a hot tub, a cold plunge, a sauna and a sunbathing area.",
  hotTub:"The spa features two hot tubs, a steam room and a warm relaxation pool.",
  gym:"Reykjavík Spa Hilton offers excellent fitness facilities",
  classes:"Reykjavík Spa Hilton offers a varied schedule of group fitness classes throughout the day",
  relaxArea:"The spa features two hot tubs, a steam room and a warm relaxation pool.",
  babysim:"The minimum age for access to Reykjavík Spa Hilton and massage treatments is 16 years.",
};
const photo={url:"https://www.reykjavikspa.is/media/wxrdeeln/woman-in-sauna-1.jpg",source:hiltonCurrentUrl,publisher:"Reykjavík Spa",caption:"Bastu",cover:true};
const newProofs=[
  "Weekdays 06:00–20:00* Saturdays 09:00–18:00* Sundays 09:00–17:00*",
  "Please note that the last admission to the spa area is 30 minutes before closing.",
  "Holiday opening hours December 24th: 7 am - 2 pm December 26th: 9 am - 4:30 pm December 31st: 6:30 am -1:00 pm December 25th and January 1st: Closed",
  "Reykjavík Spa Hilton - Admission Spa admission: ISK 6.900 Hotel guest rate: ISK 4.590",
  ...Object.values(hiltonCurrentAmenityProofs),
];
export function matchesFormerHilton(f,s) {
  return f?.id===hiltonId&&s?.id===hiltonId&&f.sections.length===1&&s.website===oldHiltonUrl&&
    f.directory===oldHiltonUrl&&matchesNordicReviewPin(f,s,oldPin);
}
export function matchesCurrentHilton(f,s){
  return f?.id===hiltonId&&s?.id===hiltonId&&f.sections.length===1&&s.website===hiltonCurrentUrl&&
    f.directory===hiltonCurrentUrl&&matchesNordicReviewPin(f,s,hiltonCurrentPin);
}
// Don't clobber an independently attributed observation, separate closure,
// measurement, or booking record. The reviewed old seed and published
// last-good both consist entirely of the former operator's own records.
function exclusivelyFormerEvidence(s) {
  const attributed=[
    ...Object.values(s.sources??{}),...(s.hours??[]).map(g=>g.source),
    ...Object.values(s.amenities??{}).map(a=>a.source),...(s.admission??[]),
    ...(s.visit?.links??[]),...(s.photos??[]).map(p=>({url:p.source})),
  ];
  const knownFields=new Set(["id","name","website","address","environment","spaName","spaSource","hours","holidays","exceptions","notices","pools","amenities","schedules","booking","sources","visit","photos","contact","admission","location"]);
  return Object.keys(s).every(key=>knownFields.has(key))&&
    attributed.every(a=>a&&oldHost(a.url))&&
    (s.exceptions??[]).every(row=>row.unconfirmed===true&&Object.keys(row).every(key=>["from","to","kind","unconfirmed"].includes(key)))&&
    (!s.contact||Object.entries(s.contact).filter(([k])=>k==="source"||k.endsWith("Source")).every(([,v])=>oldHost(v)))&&
    !s.closure&&!s.nonPublicAccess&&!s.memberSwimming&&!s.statusRequired&&
    !s.pools?.length&&!s.holidays?.length&&!s.notices?.length&&!s.schedules?.length&&!s.booking?.length&&
    !s.sources?.hoursSupplement&&!s.sources?.specialHours;
}
export function migrateHiltonSpaOperator(catalogue,checkedAt) {
  if(catalogue.market!=="is"||!due(checkedAt))return false;
  const f=catalogue.facilities.find(f=>f.id===hiltonId),s=f?.sections?.[0];
  if(!matchesFormerHilton(f,s)||!exclusivelyFormerEvidence(s))return false;
  const candidate={
    id:s.id,name:hiltonCurrentPin[3],website:hiltonCurrentUrl,address:s.address,environment:s.environment,
    ...(s.location?{location:s.location}:{}),spaName:hiltonCurrentPin[3],spaSource:hiltonCurrentUrl,
    ...groups(source),holidays:[],notices:[],pools:[],
    amenities:{...Object.fromEntries(Object.keys(hiltonCurrentAmenityProofs).map(key=>[key,{available:key!=="babysim",source}])),cafe:{available:null}},
    schedules:[],booking:[],sources:{hours:source,facts:source,visit:source,contact:source},
    visit:{notes:["Stakur aðgangur að heilsulind stendur til boða. Aldurstakmark er 16 ára.","Síðasti aðgangur er 30 mínútum fyrir lokun. Nudd og aðrar meðferðir eru sérstök þjónusta.","Nýr rekstraraðili birtir sérstakan drykkjaseðil (Health Drinks); kaffihús er ekki staðfest."],links:[{title:"Aðgangur, opnun og upplýsingar",url:hiltonCurrentUrl}]},
    contact:{source:hiltonCurrentUrl,phone:"510 5190",phoneSource:hiltonCurrentUrl,email:"hilton@reykjavikspa.is",emailSource:hiltonCurrentUrl},
    admission:[{url:hiltonCurrentUrl,checkedAt:hiltonTransitionAt,...hiltonCurrentOffer}],photos:[photo],
  };
  Object.assign(f,{name:hiltonCurrentPin[0],operator:hiltonCurrentPin[1],directory:hiltonCurrentUrl,sections:[structuredClone(candidate)]});
  for(const coverage of catalogue.coverage??[]) {
    if(coverage.municipalityCode===f.municipalityCode&&coverage.sources?.includes(oldHiltonUrl))
      coverage.sources=[...new Set(coverage.sources.map(url=>url===oldHiltonUrl?hiltonCurrentUrl:url))];
  }
  // Old operator images are not automatically authorized or confirmed by
  // the new provider. Do not retain orphan card references.
  for(const photo of s.photos??[])if(catalogue.cardThumbnails&&
      !catalogue.facilities.some(f=>f.sections.some(s=>(s.photos??[]).some(p=>p.url===photo.url))))
    delete catalogue.cardThumbnails[photo.url];
  return true;
}
export function hiltonDrinksMenuIsPublic(html) {
  const $=load(html);
  // Health Drinks is a public user-toggle tab, not a menu visible by
  // default. Require the exact accessible tab-to-panel linkage and menu.
  const tabs=$("#fitness-center button[role=tab]").filter((_,e)=>normalize($(e).text())==="Health Drinks");
  if(tabs.length!==1||tabs.closest("[hidden],[inert],[disabled],[aria-hidden=true i]").length)return false;
  const tab=tabs.attr("id"),panel=tabs.attr("aria-controls");
  const targets=$("#fitness-center [role=tabpanel]").filter((_,e)=>$(e).attr("id")===panel);
  return Boolean(tab&&panel&&targets.length===1&&targets.attr("aria-labelledby")===tab&&
    targets.find("h3").filter((_,e)=>normalize($(e).text())==="Health Drinks").length===1&&
    normalize(targets.text()).includes("GREEN DRAGONmango, ginger, banana, spinach, protein, water, almond milk1.690"));
}
export function parseHiltonCurrentHours(html,source) {
  if(source.url!==hiltonCurrentUrl||!due(source.checkedAt)||source.checkedAt.slice(0,10)>through)
    throw Error("Hilton current operator needs timetable review");
  const fp=reviewedArticleFingerprint(html,source.url),$=load(html);
  if(fp.digest!==hiltonCurrentDigest||newProofs.some(p=>!fp.text.includes(p))||
    normalize($("title").text())!=="Reykjavik Spa Hilton - Reykjavík Spa"||
    $("link[rel=canonical]").length!==1||$("link[rel=canonical]").attr("href")!==hiltonCurrentUrl||
    $("footer").length!==1||!normalize($("footer").text()).includes("Reykjavik Spa Hilton Suðurlandsbraut 2 108 Reykjavík +354 510 5190 hilton@reykjavikspa.is"))
    throw Error("Changed Hilton Spa provider or timetable");
  return groups(source);
}
export function hiltonCurrentRoute(f,s,now) {
  if(!due(now.toISOString())||now.toISOString().slice(0,10)>through||!matchesCurrentHilton(f,s))return undefined;
  return {id:hiltonId,slug:"hilton-current-spa",url:hiltonCurrentUrl,through,
    destination:matchesCurrentHilton,parse:parseHiltonCurrentHours,
    owns(s,source){
      const old=s.sources?.hours;
      if(s.closure||s.nonPublicAccess||s.memberSwimming||s.reservationOnly||s.holidays?.length||s.notices?.length||
        s.sources?.hoursSupplement||s.sources?.specialHours||old?.url!==hiltonCurrentUrl||
        !due(old.checkedAt)||Date.parse(old.checkedAt)>Date.parse(source.checkedAt))return false;
      const expected=groups(old);
      return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions);
    },
  };
}
