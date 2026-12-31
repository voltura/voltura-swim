import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { CHRISTMAS_DATES, dateIn, ICELAND_TZ, normalized, interval } from "./iceland-pool-hours-shared.mjs";

const end = "2027-01-01";
export const bolungarvikHolidayUrl = "https://www.bolungarvik.is/stjornsysla/upplysingar-og-midlun/frettir-og-tilkynningar/opnunartimi-i-sundlaug-bolungarvikur-yfir-hatidirnar-2";
export const vogarHolidayUrl = "https://www.vogar.is/is/stjornsysla/vogar/frettir/opnunartimi-ithrottamidstodvar-um-jol-og-aramot";
const vogarTitle = "Opnunartími Íþróttamiðstöðvar um jól og áramót";
const vogarText = "23. desember 2026 Opnunartími Íþróttamiðstöðvarinnar um jól og áramót 2026 verður með þessum hætti: Þorláksmessa 23. desember opið frá kl. 06-21 Aðfangadagur jóla 24. desember opið frá kl. 10-12 Jóladagur 25. desember lokað Annar jóladagur 26. desember lokað Gamlársdagur 31. desember opið frá kl. 10-12 Nýársdagur 1. janúar lokað Til baka";
const notices = {
  bolungarvik: { from:"2026-12-17", url:bolungarvikHolidayUrl, values:["06:00-21:00","10:00-12:00",null,"10:00-18:00","10:00-12:00",null] },
  // The Vogar article is for the sports centre as a whole, not the pool.
  // Normal pool and building hours differ, so only actual closures prove
  // that the pool is unavailable. An open building does not prove swim hours.
  vogar: { from:"2026-12-23", url:vogarHolidayUrl, values:[undefined,undefined,null,null,undefined,null] },
};
function validatedVogarNotice(html) {
  const $ = load(html);
  const heading = $("h1").filter((_,e)=>normalized($(e).text())===vogarTitle);
  const body = heading.parent(".boxTitle").siblings(".boxText");
  const canonical = $('head link[rel=canonical]');
  if (canonical.length!==1 || new URL(canonical.attr("href"),vogarHolidayUrl).href!==vogarHolidayUrl ||
      heading.length!==1 || !isVisibleIcelandEvidence($,heading[0]) ||
      body.length!==1 || !isVisibleIcelandEvidence($,body[0]) ||
      [heading[0],body[0],...body.parents().toArray(),...body.find("*").toArray()].some(e=>!isVisibleIcelandEvidence($,e)||$(e).is("s,del,strike")||/line-through/iu.test($(e).attr("style")??"")) ||
      normalized(body.text())!==vogarText) throw Error("Changed Vogar dated sports centre notice");
}
export function datedPoolNotice(slug, html, source, unknown) {
  const notice = notices[slug], today = dateIn(source,ICELAND_TZ);
  if (today<notice.from || today>end) return { exceptions:unknown };
  if (!html) throw Error("Missing dated municipal pool notice");
  if (slug==="vogar") validatedVogarNotice(html);
  else if (reviewedArticleFingerprint(html,notice.url).digest!=="2422d280796a37f97ce57448d9b2327f134500abd3bfd61cb3a28f0022fa7dce")
    throw Error("Changed Bolungarvík dated pool notice");
  const specialHours={url:notice.url,checkedAt:source.checkedAt};
  const confirmed = CHRISTMAS_DATES.flatMap((date,i)=>date<today||notice.values[i]===undefined?[]:[{
    from:date,to:date,kind:"swim",intervals:notice.values[i]?[interval(notice.values[i])]:[],source:specialHours,
  }]);
  return { specialHours, exceptions:[...unknown.filter(row=>!confirmed.some(e=>e.from===row.from)),...confirmed].sort((a,b)=>a.from.localeCompare(b.from)) };
}
export function municipalHolidaySource(slug) {
  const notice = notices[slug];
  return async ({source,fetchImpl})=>{
    const today=dateIn(source,ICELAND_TZ);
    if(today>=notice.from&&today<=end) return fetchNordicSource(notice.url,{fetchImpl});
  };
}
const destinations = {
  bolungarvik:["is-sundlaug-bolungarvikur","Sundlaug Bolungarvíkur","4100","Höfðastíg 1, 415 Bolungarvík","mixed",[66.1554769,-23.2532297]],
  vogar:["is-sundlaugin-i-vogum","Sundlaugin í Vogum","2506","Hafnargötu 17, 190 Vogum","indoor",[63.9844435,-22.3826515]],
};
export function municipalPoolDestination(slug,url) {
  const [id,name,code,address,environment,point]=destinations[slug];
  const sameUrl=value=>typeof value==="string"&&value.replace("://www.","://")===url.replace("://www.","://");
  return (f,s)=>f.id===id&&s.id===id&&f.sections.length===1&&sameUrl(s.website)&&sameUrl(s.sources?.hours?.url)&&
    matchesNordicReviewPin(f,s,[name,"",code,name,address,environment,false])&&
    Array.isArray(s.location)&&s.location.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-point[i])<0.0001);
}
export function ownsMunicipalPoolProgramme(slug,url) {
  return (s,source,parsed)=>{
    const old=s.sources?.hours, group=s.hours[0], stamp=Date.parse(source.checkedAt);
    const sameUrl=value=>typeof value==="string"&&value.replace("://www.","://")===url.replace("://www.","://");
    if(!old||!sameUrl(old.url)||!Number.isFinite(stamp)||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>stamp||
        s.closure||s.nonPublicAccess||s.memberSwimming||s.reservationOnly||s.holidays?.length||s.notices?.length||
        s.sources?.hoursSupplement||s.sources?.specialHours&&s.sources.specialHours.url!==notices[slug].url||
        s.hours.length!==1||group.kind!=="swim"||group.notes?.length||!same(group.source,old))return false;
    // Precisely the existing adapter's one ordinary swim programme, or
    // the older catalogue seed with that venue's pre-adapter timetable.
    if(group.label===parsed.hours[0].label&&same(group.week,parsed.hours[0].week)) {
      if(slug==="vogar")return group.validFrom===parsed.hours[0].validFrom&&group.validTo===parsed.hours[0].validTo;
      const previousDay=dateIn(old,ICELAND_TZ);
      return group.validFrom===previousDay&&group.validTo===new Date(Date.parse(previousDay+"T00:00:00Z")+45*86400000).toISOString().slice(0,10);
    }
    const legacy=slug==="bolungarvik"? "2026-12-07T23:45:16.183Z":"2026-12-07T23:31:42.982Z";
    const legacyWeek=slug==="bolungarvik"?parsed.hours[0].week:[null,null,null,null,null,[{start:600,end:945}],[{start:600,end:945}]];
    return group.label==="Sundlaug"&&!group.validFrom&&!group.validTo&&old.checkedAt===legacy&&same(group.week,legacyWeek);
  };
}

// Old seed placeholders had no kind. The generic preservation layer keeps
// different scope keys, so explicitly retire exact prior unknown dates only
// when the independently validated notice actually answers those dates.
// Unrelated, multi-day or named programmes and verified closures survive.
export function retainMunicipalExceptions(slug) {
  const notice=notices[slug];
  return (section,source)=>{
    const today=dateIn(source,ICELAND_TZ);
    if(today<notice.from||today>end)return section.exceptions;
    return section.exceptions.filter(row=>!(row.unconfirmed===true&&row.from===row.to&&!row.label&&
      (!row.kind||row.kind==="swim")&&row.from>=today&&
      CHRISTMAS_DATES.some((day,i)=>day===row.from&&notice.values[i]!==undefined)));
  };
}
