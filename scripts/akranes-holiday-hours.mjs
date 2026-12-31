import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import { normalized, interval, regularHours, dateIn } from "./iceland-pool-hours-shared.mjs";
import { readSundlaugarWidget } from "./sundlaugar-widget-hours.mjs";

const site = "https://www.akranes.is/thjonusta/fristund/sundlaugar";
export const akranesHolidayUrl = "https://www.akranes.is/stjornsysla/moya/news/opnunartimar-yfir-jol-og-aramot-1";
export const akranesPosterUrl = "https://www.akranes.is/static/files/_blob/1r24dxgp62pkvajurs80im.png";
const gudlaugUrl = "https://sundlaugar.is/sundlaugasafn/gudlaug/";
const start = "2026-12-23";
const holidayEnd = "2027-01-01";
const dates = [...Array.from({length:9}, (_,i)=>"2026-12-"+String(23+i)), holidayEnd];
const article = "Nú styttist í hátíð ljóss og friðar með tilheyrandi jólafríi hjá mörgum. Meðfylgjandi er yfirlit yfir opnunartíma í hinum ýmsu stofnunum Akraneskaupstaðar og íþróttamannvirkjum bæjarins. Þess má geta að taflan birtist einnig í jólablaði Skessuhorns. Hér má svo finna upplýsingar um opnunartíma í Gámu. Gleðilega hátíð.";
const venues = {
  bjarnalaug: {
    url:site, through:holidayEnd, name:"Bjarnalaug Akranesi", address:"Laugarbraut 6, 300 Akranesi", environment:"mixed",
    holiday:["10-15","10-14",null,"10-15","10-15","10-15","10-15","10-15",null,null],
  },
  gudlaug: {
    url:gudlaugUrl, through:"2027-01-31", name:"Guðlaug", address:"Langasandi, 300 Akranesi", environment:"outdoor",
    holiday:["16-20","10-14","10-14","10-18","10-18","16-20","16-20","16-20","10-14",null],
  },
};
const holidayDates = slug => dates.map((day,i)=>({from:day,to:day,kind:"swim",intervals:venues[slug].holiday[i]?[interval(venues[slug].holiday[i])]:[]}));

export function verifyAkranesHolidayArticle(html) {
  if (!html) throw Error("Missing dated Akranes holiday poster");
  const $=load(html);
  const entry=$("#news .entry"), content=entry.children(".entryContent");
  const title=$("h1").filter((_,e)=>normalized($(e).text())==="Opnunartímar yfir jól og áramót");
  const date=entry.find(".entryInfo .date");
  const images=content.find("img[src]").filter((_,e)=>new URL($(e).attr("src"),akranesHolidayUrl).href===akranesPosterUrl);
  const canonical=$('link[rel="canonical"]');
  if(entry.length!==1||content.length!==1||normalized(content.text())!==article||
    $("h1").length!==1||title.length!==1||date.length!==1||normalized(date.text())!=="21.12.2026"||
    canonical.length!==1||new URL(canonical.attr("href"),akranesHolidayUrl).href!==akranesHolidayUrl||
    images.length!==1||![title[0],date[0],entry[0],content[0],images[0]].every(e=>isVisibleIcelandEvidence($,e)))
    throw Error("Changed dated Akranes holiday poster");
}

function verifyAkranesHoliday(extra) {
  verifyAkranesHolidayArticle(extra?.html);
  if(!extra?.bytes||createHash("sha256").update(extra.bytes).digest("hex")!=="b5d56d5efe81b6d30cbf19ac2968743d213b2f1b7595bfff5c6f95ea0255b421")
    throw Error("Changed dated Akranes holiday poster");
}

export async function fetchAkranesHoliday({source,fetchImpl=globalThis.fetch}) {
  if(dateIn(source)>holidayEnd)return undefined;
  const html=await fetchNordicSource(akranesHolidayUrl,{fetchImpl});
  const response=await fetchSourceResponse(akranesPosterUrl,{signal:AbortSignal.timeout(12000)},(destination,options)=>{
    if(destination.href!==akranesPosterUrl)throw Error("Akranes poster redirected");
    return fetchImpl(destination.href,options);
  });
  if(!response.ok||response.url!==akranesPosterUrl||!/^image\/png\b/iu.test(response.headers.get("content-type")??"")){
    await response.body?.cancel();throw Error("Akranes holiday poster unavailable");
  }
  return {html,bytes:await readSourceResponse(response,"bytes")};
}

function verifyBjarnalaug(html) {
  const $=load(html);
  const heading=$("h1").filter((_,e)=>normalized($(e).text())==="Sundlaugar");
  const proof=$("p").filter((_,e)=>normalized($(e).text()).includes("Bjarnalaug er opin almenningi yfir vetrartímann"));
  const text=normalized($("body").text());
  // The municipality's own regular pages disagree about the weekend hours.
  // This page establishes public admission and location, not a recurring week.
  if(heading.length!==1||proof.length!==1||![heading[0],proof[0]].every(e=>isVisibleIcelandEvidence($,e))||
    !text.includes("Bjarnalaug er staðsett að Laugarbraut 6.")||
    !text.includes("Bjarnalaug er opin almenningi yfir vetrartímann"))
    throw Error("Bjarnalaug venue identity changed");
}

export function parseAkranesHoliday(html,source,slug,extra) {
  const v=venues[slug], day=dateIn(source);
  if(!v||source.url!==v.url||day<"2026-12-31"||day>v.through)throw Error("Wrong Akranes holiday edition");
  if(day<=holidayEnd)verifyAkranesHoliday(extra);
  let week=Array(7).fill(null);
  if(slug==="gudlaug"){
    const widget=readSundlaugarWidget(html,source,slug);
    if(!widget)throw Error("Missing Guðlaug public winter timetable");
    week=widget.week;
    // The independent municipal poster and directory agree on the named
    // special dates; only the dated poster establishes the 2026–27 year.
    if(day<=holidayEnd && holidayDates(slug).some(row=>{
      const actual=widget.special(row.from);
      return actual!==undefined&&!same(actual,row.intervals);
    }))throw Error("Guðlaug municipal and directory holiday hours conflict");
  }else verifyBjarnalaug(html);
  return akranesHolidayProgramme(source,slug,week);
}

// Pure transcription used only after the actual dated poster and ordinary
// source pass the checks above. Keeping it separate allows regression tests
// without redistributing the municipality's original image.
export function akranesHolidayProgramme(source,slug,week){
  const group={...regularHours(slug==="gudlaug"?"Vetraropnun":"Opnun yfir hátíðarnar","swim",week,start,venues[slug].through,source),facilityOnly:true,
    notes:[slug==="gudlaug"?"Opnun á baðstað; tímar einstakra lauga eru ekki tilgreindir.":"Aðeins dagsettir hátíðartímar staðfestir; venjulegur opnunartími óstaðfestur."]};
  if(dateIn(source)>holidayEnd)return {hours:[group],exceptions:[],preserveExistingExceptions:true};
  const specialHours={url:akranesHolidayUrl,checkedAt:source.checkedAt};
  return {hours:[group],exceptions:holidayDates(slug).map(row=>({...row,source:specialHours})),specialHours};
}

function sameExceptions(actual,slug,checkedAt){
  const expected=holidayDates(slug);
  return actual.length===expected.length&&actual.every(a=>{
    const {source,...row}=a;
    return source?.url===akranesHolidayUrl&&Date.parse(source.checkedAt)<=Date.parse(checkedAt)&&expected.some(e=>same(e,row));
  })&&expected.every(e=>actual.some(a=>{const {source:_source,...row}=a;return same(e,row);}));
}

export function akranesHolidayVenues(){
  return Object.entries(venues).map(([slug,v])=>({
    slug,url:v.url,through:v.through,extraUrl:akranesHolidayUrl,extra:fetchAkranesHoliday,
    destination(f,s){
      return f.id==="is-"+slug&&s.id===f.id&&f.sections.length===1&&s.website===site&&
        matchesNordicReviewPin(f,s,[v.name,"","3000",v.name,v.address,v.environment,false]);
    },
    owns(s,source){
      const old=s.sources.hours;
      if(s.closure||s.nonPublicAccess||s.memberSwimming||s.reservationOnly||s.holidays?.length||s.notices?.length||s.sources.hoursSupplement)return false;
      if(old.url===site&&!old.checkedAt&&!s.sources.specialHours)return !s.hours.length&&!s.exceptions.length;
      if(old.url!==v.url||!old.checkedAt||Date.parse(old.checkedAt)>Date.parse(source.checkedAt)||
        s.sources.specialHours?.url!==akranesHolidayUrl||Date.parse(s.sources.specialHours.checkedAt)>Date.parse(old.checkedAt))return false;
      const ordinary=slug==="gudlaug"?[...Array(5).fill([interval("16-20")]),...Array(2).fill([interval("10-18")])]:Array(7).fill(null);
      const expected={...regularHours(slug==="gudlaug"?"Vetraropnun":"Opnun yfir hátíðarnar","swim",ordinary,start,v.through,old),facilityOnly:true,
        notes:[slug==="gudlaug"?"Opnun á baðstað; tímar einstakra lauga eru ekki tilgreindir.":"Aðeins dagsettir hátíðartímar staðfestir; venjulegur opnunartími óstaðfestur."]};
      return same(s.hours,[expected])&&sameExceptions(s.exceptions,slug,old.checkedAt);
    },
    parse:parseAkranesHoliday,
  }));
}
