import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { dateIn } from "./finnish-pool-hours-shared.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

const id="fi-kemijarven-uimahalli-poukama";
const name="Kemijärven uimahalli Poukama";
const website="https://api.lipas.fi/v1/sports-places/505874";
const url="https://kemijarvi.fi/vapaa-aika-ja-matkailu/kemijarven-liikuntapalvelut/kylpyla-uimahalli-poukama/";
const extraUrl="https://kemijarvi.fi/2026/kylpyla-uimahalli-poukama-avaa-jalleen-ovensa/";
const from="2026-12-31",through="2027-06-27";
const waterDay=(start,end)=>[{start,end}];
const week=[waterDay(600,1050),waterDay(420,1170),waterDay(420,1170),waterDay(420,1170),
  waterDay(600,1050),waterDay(600,1050),waterDay(600,1050)];
function programme(source,legacy=false) {
  const end=legacy?"2027-01-31":through;
  const hours=[
    {kind:"swim",label:"Yleisöuinti",facilityOnly:true,week,validFrom:from,validTo:end,source,notes:[
      "Uimahalli avattiin remontin jälkeen 21.12.2026. Allasosastot suljetaan puoli tuntia ennen hallin sulkemista.",
      "Altaiden varatut vuorot ja erityisryhmien aikataulut löytyvät varauskalenterista. Päiväkohtaisia poikkeustunteja 31.12. ja 6.1. ei ole vahvistettu."
    ]},
    {kind:"entry",label:"Sisäänpääsy",week:Array(7).fill(null),validFrom:from,validTo:end,source,notes:[
      "Yleistä viimeistä sisäänpääsyaikaa ei ole ilmoitettu."
    ]}
  ];
  const exceptions=["swim","entry"].flatMap(kind=>[
    {from:"2026-12-31",to:"2026-12-31",kind,unconfirmed:true},
    {from:"2027-01-01",to:"2027-01-01",kind,intervals:[]},
    {from:"2027-01-06",to:"2027-01-06",kind,unconfirmed:true},
  ]);
  if(!legacy) {
    const dates=[["2027-03-26","2027-03-28",waterDay(660,1050)],["2027-03-29","2027-03-29",[]],
      ["2027-04-30","2027-04-30",null],["2027-05-01","2027-05-01",[]],["2027-05-06","2027-05-06",[]],
      ["2027-05-16","2027-05-16",null],["2027-06-24","2027-06-24",null],["2027-06-25","2027-06-27",[]]];
    for (const [first,last,intervals] of dates)for(const kind of ["swim","entry"]) {
      const row={from:first,to:last,kind};
      exceptions.push(intervals===null||kind==="entry"&&intervals.length?{...row,unconfirmed:true}:{...row,intervals});
    }
  }
  return {hours,exceptions,hoursSupplement:{url:extraUrl,checkedAt:source.checkedAt}};
}
function verify(html,sourceUrl,digest,title) {
  const proof=reviewedArticleFingerprint(html,sourceUrl);
  if(proof.canonical!==sourceUrl||proof.title!==title||proof.digest!==digest||
    load(html)("[role=alert],meta[http-equiv=refresh i]").length)
    throw Error("Poukama reopening or timetable changed");
}
export function parsePoukamaReopened(html,source,key,extra) {
  const day=dateIn(source);
  if(key!==id||source?.url!==url||day<from||day>through)throw Error("Wrong Poukama reopening edition");
  verify(html,url,"64dd13d2352f8fc5248d2bd9cb72ace52b66c323fdec24136e122bfc3092a1ec","Kylpylä-uimahalli Poukama - Kemijärvi");
  verify(extra,extraUrl,"91553416d3d78d15461aa0747b034cbd5adfd78c5a2070985414dbe26fcfe109","Kylpylä-uimahalli Poukama avaa jälleen ovensa! - Kemijärvi");
  return programme(source);
}
export const poukamaReopened={
  id,url,extraUrl,through,
  matches(f,s) {
    return f.id===id&&f.name===name&&f.operator==="Kemijärvi"&&f.municipalityCode==="320"&&f.sections.length===1&&
      s.id===id&&s.name===name&&s.website===website&&s.sources?.facts?.url===website&&
      s.address==="Värjärintie 6, 98100 KEMIJÄRVI"&&s.environment==="indoor"&&Array.isArray(s.location)&&
      s.location.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-[66.7093191037713,27.4277042275979][i])<0.0001)&&
      !f.upcoming&&!s.memberSwimming&&!s.reservationOnly&&!s.nonPublicAccess&&!s.closure&&
      [website,url].includes(s.sources?.hours?.url);
  },
  parse:parsePoukamaReopened,
  ownsPrevious(s,_result,now) {
    const source=s.sources?.hours;
    if(s.closure||s.holidays.length||s.sources.specialHours)return false;
    if(source?.url===website&&source.checkedAt===""&&!s.hours.length&&!s.exceptions.length&&!s.sources.hoursSupplement)return true;
    if(source?.url!==url||!(Date.parse(source.checkedAt)<=+new Date(now)))return false;
    return [programme(source),programme(source,true)].some(old=>same(s.hours,old.hours)&&same(s.exceptions,old.exceptions)&&same(s.sources.hoursSupplement,old.hoursSupplement));
  },
  visitor(s,source) {
    const old="Tarkista aukiolo ja yleisövuorot kunnalta tai ylläpitäjältä.";
    const note="Uimahalli avattiin remontin jälkeen 21.12.2026. Tarkista altaiden varaukset ja yleinen sisäänpääsy kaupungin sivuilta.";
    if(!s.visit?.notes?.includes(old))return;
    return {fields:{visit:{...s.visit,notes:s.visit.notes.map(n=>n===old?note:n),
      links:(s.visit.links??[]).map(l=>l.url===website&&l.title==="Aukiolo ja sisäänpääsy"?{...l,url}:l)}},sources:{visit:source}};
  }
};
