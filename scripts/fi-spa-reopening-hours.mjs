import {urheiluhallitSpringRoute} from "./fi-urheiluhallit-spring-programme.mjs";
import {vesaniemiSeasonRoute} from "./fi-vesaniemi-season-programme.mjs";
import {poolProgrammeDetailRoute} from "./fi-pool-programme-details.mjs";
import {poolSeasonChangeRoute} from "./fi-pool-season-changes.mjs";
import {jarvisydanEveningRoute} from "./fi-jarvisydan-evening-hours.mjs";
import {municipalSpring2027Route} from "./fi-municipal-spring-2027.mjs";
import {allasCurrentRoute} from "./fi-current-public-water-hours.mjs";
import {linnoitusJanuaryRoute} from "./fi-linnoitus-current-hours.mjs";
import {missingSpaProgrammeRoute} from "./fi-missing-spa-programmes.mjs";
import {isDeepStrictEqual as same} from "node:util";
import {winterDocument} from "./nordic-winter-document.mjs";
import {dateIn,hoursEntry,parseInterval} from "./finnish-pool-hours-shared.mjs";
import {finnishPreviousProgramme} from "./finnish-year-end-hours.mjs";
const from="2026-12-31",through="2027-01-31";
const majvik={
  id:"fi-majvik-pools-sauna",name:"Majvik Pools & Sauna",operator:"Majvik",code:"257",address:"Majvikintie 1, 02440 Luoma",
  website:"https://majvik.fi/en/spa/",url:"https://majvik.fi/en/open-hours/",extraUrl:"https://majvik.fi/kylpyla/",
  proof:"b985b262bd59023834072721de1dba281a6ca07e19efbf1d4a43b05b7825cc72",extraProof:"ff22e3403031a8463420970a4303fd3456e006bf7ca672f7d9cfadde328b5554",
  previous:"8713191b47b782e49282af251eeb832cdb6ea7ab45c3f0974d074efa11a249a2",
  closure:{from:"2026-12-13",to:"2027-01-10",text:"Allasosasto on suljettu 13.12.–10.1. ja avautuu 11.1.2027.",url:"https://majvik.fi/en/open-hours/"},
  closedUntil:"2027-01-10",opens:"2027-01-11",
  week:["16-21","16-21","16-21","16-21","16-21","15-21",""],
  notes:["Kylpylän tavallinen ikäraja on 18 vuotta. Perhepäivänä 16.1. klo 13–17 myös alaikäiset huoltajan seurassa; aikuisten kylpylä jatkuu klo 21 asti."],
  dated:[{from:"2027-01-16",to:"2027-01-16",kind:"swim",intervals:[{start:780,end:1260}]}],
};
const korpilampi={
  id:"fi-hotelli-korpilampi",name:"Hotelli Korpilampi",operator:"Hotelli Korpilampi",code:"049",address:"Korpilammentie 5, 02970 Espoo",
  website:"https://www.korpilampi.fi/palvelut/",url:"https://www.korpilampi.fi/palvelut/",extraUrl:"https://www.korpilampi.fi/en/amenities/",
  proof:"d7627095082efc4a012da494d6edd47d7a993d82f8f481d218832b00cfe1f734",extraProof:"9165e484b03c0aaa02131f45f5b7c817aa75afbdbbeecf6e659207f271f1434d",
  previous:"2fd10e2fde9df72c0ad4bc93e2762009f39a2d0db2c94dd72525dd430d8f72c7",
  closure:{from:"2026-12-15",to:"2027-01-20",text:"Sauna- ja allasosasto on suljettu remontin vuoksi.",url:"https://www.korpilampi.fi/en/amenities/"},
  closedUntil:"2027-01-20",opens:"2027-01-21",
  week:["15-22","15-22","15-22","15-22","15-22","7-11+15-22","7-11+15-22"],
  notes:["Saunat avautuvat 4.1.2027, allasosasto ja ulkouimapaikka 21.1.2027. Sauna ma–pe 15–22, la–su 7–11 ja 15–22; uimista ei ole ennen allasosaston avautumista.","Päiväkäynti saatavuuden mukaan; kertalippu 1,5 h, vastaanotosta."],
  dated:[],
};
const adjusted=spec=>spec===korpilampi?{...spec.closure,text:"Allasosasto ja ulkouimapaikka on suljettu 20.1.2027 asti. Saunat ovat käytössä 4.1.2027 alkaen."}:spec.closure;
function project(spec,source) {
  // Pool hours, not hotel access or a sauna-only opening.
  const label=spec===korpilampi?"Yleisöuinti":"Uinti ja sauna";
  const hours=[
    hoursEntry(label,"swim",Array.from({length:7},()=>[]),from,spec.closedUntil,source),
    hoursEntry(label,"swim",spec.week.map(row=>row?row.split("+").map(parseInterval):[]),spec.opens,through,source),
  ];
  for(const h of hours)h.notes=spec.notes;
  return {hours,exceptions:[{from,to:spec.closedUntil,kind:"swim",intervals:[]},...spec.dated],
    hoursSupplement:{url:spec.extraUrl,checkedAt:source.checkedAt}};
}
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
export function spaReopeningRoute(legacy,now,proofs) {
  const spec=[majvik,korpilampi].find(row=>row.id===legacy?.id);
  if(!spec||dateIn({checkedAt:now})<from)return urheiluhallitSpringRoute(vesaniemiSeasonRoute(poolProgrammeDetailRoute(poolSeasonChangeRoute(jarvisydanEveningRoute(municipalSpring2027Route(allasCurrentRoute(linnoitusJanuaryRoute(missingSpaProgrammeRoute(legacy,now,proofs),now,proofs),now,proofs),now,proofs),now),now),now),now),now);
  return {...legacy,through,extraUrl:spec.extraUrl,reviewedFrom:from,
    matches(f,s) {
      return f.id===spec.id&&f.name===spec.name&&f.operator===spec.operator&&f.municipalityCode===spec.code&&
        f.sections.length===1&&f.sections[0]===s&&s.id===spec.id&&s.name===spec.name&&s.address===spec.address&&
        s.website===spec.website&&s.environment==="indoor"&&s.sources?.facts?.url===spec.website&&
        !s.reservationOnly&&!s.memberSwimming&&!s.nonPublicAccess&&!f.upcoming;
    },
    parse(html,source,key,extra) {
      if(key!==spec.id||source.url!==spec.url||dateIn(source)<from||dateIn(source)>through||
        winterDocument(html).digest!==(proofs?.main??spec.proof)||
        winterDocument(extra??"").digest!==(proofs?.extra??spec.extraProof))throw Error("Finnish spa reopening, access or timetable needs review");
      return project(spec,source);
    },
    ownsPrevious(s,result,now) {
      const source=s.sources?.hours,supp=s.sources?.hoursSupplement;
      if(source?.url!==spec.url||!checked(source,now)||s.holidays?.length||s.sources?.specialHours||
        s.hours.some(h=>h.source?.url!==spec.url||!checked(h.source,now)))return false;
      const key=finnishPreviousProgramme(s);
      return key===spec.previous&&same(s.closure,spec.closure)&&!supp||
        key===finnishPreviousProgramme(result)&&same(s.closure,adjusted(spec))&&supp?.url===spec.extraUrl&&checked(supp,now);
    },
    applyDetails(_facility,s,parsed) {
      // Preserve the public swimming closure, but don't claim saunas stay
      // closed after their separately announced reopening.
      if(same(s.closure,spec.closure))s.closure=adjusted(spec);
      if(spec===korpilampi){
        const note=spec.notes[0];
        s.visit={...s.visit,notes:[note,...(s.visit?.notes??[]).filter(n=>n!==note)],links:[
          ...(s.visit?.links??[]).filter(l=>l.url!==spec.extraUrl),
          {title:"Remontin aukioloajat",url:spec.extraUrl}
        ]};
        // The visit note is sourced by the bilingual checked schedule.
        if(!s.sources.visit)s.sources.visit=parsed.hoursSupplement;
      }
    },
  };
}
