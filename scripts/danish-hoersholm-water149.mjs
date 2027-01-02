import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
// The municipality confirms the physical lap pool and weekday 50 m period.
// The resident swim club describes its regular 50 m training pool as 27 C.
// This is a rounded advertised value, not today's measurement or a claim
// that the separate warm baby basin has the same temperature.
export const hoersholmWater149={
 sectionId:"dk-hoersholm-svoemmehal",website:"https://idraetsparken.horsholm.dk/svoemmehallen",
 destination:["Hørsholm Svømmehal","Hørsholm Kommune","223","Hørsholm Svømmehal","Stadionalle 11, 2960 Rungsted Kyst","indoor",false],
 location:[55.8965455,12.5167644],
 url:"https://www.hsvoem.dk/page/voksen_morgensvoem",checkedAt:"2027-01-02T09:16:08.188Z",
 digest:"32a8ea7ab5e5295581136d82902108538f406e2c4914f1f82208ce8c642c2e82",
 proof:"Holdet har vandtid to gange om ugen af 60 minutters varighed, i 50m bassinet som er 27 grader i Hørsholm svømmehal.",
 municipal:{url:"https://idraetsparken.horsholm.dk/svoemmehallen/svoemmebaneoversigt",checkedAt:"2027-01-02T09:15:49.635Z",digest:"82c8ae04c0c45bbd3bc9b621193826420473c84e2088ca85433b32b5aa9fe732",proof:"50-meterbassin: Alle hverdage fra åbningstid til kl. 8.50."},
 season:{url:"https://hsvoem.dk/team/231",checkedAt:"2027-01-02T09:16:08.511Z",digest:"018003a5224d046591f76e16ad5339cd9a1d7bc8be925e26cadf2182c971c541",proof:"25 meter bassinet som er 27 grader i Hørsholm svømmehal."},
 until:"2027-03-31T22:00:00Z",
 note:"Hørsholm Svømmeforenings morgensvømning beskriver hallens 50 m-bassin som ca. 27 °C. Kommunen oplyser fortsat 50 m-banetider og 26,8 °C i de øvrige konkurrence-/undervisningsafsnit. Dette er klubbens afrundede temperatur, ikke en aktuel måling. Ny temperaturkontrol senest 31. marts 2027."
};
const r=hoersholmWater149;
const source={url:r.url,checkedAt:r.checkedAt};
const waterKeys=["temperature","temperatureSource","temperatureMinimum","temperatureMinimumSource","temperatureRangeApproximate","temperatureApproximate"];
function official(src,at){return src?.url===r.municipal.url&&Date.parse(src.checkedAt)>=Date.parse("2026-12-11T17:03:10.608Z")&&Date.parse(src.checkedAt)<=at;}
export function applyHoersholmWater149(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.season.checkedAt)||!isNordicReviewDestination(market,f,s,entry,r,time)||
   f.sections.length!==1||f.sections[0]!==s||f.directory!==r.website||entry.facility.directory!==r.website||
   !same(s.location,r.location)||!same(entry.section.location,r.location)||!Array.isArray(s.visit?.notes)||!Array.isArray(s.visit?.links))return false;
 const matches=s.pools.filter(p=>p.name==="50-meterbassin"&&p.kind==="lap"&&p.length===50);
 if(matches.length!==1)return false;
 const [p]=matches;
 if(at>=Date.parse(r.until)){
   if(p.temperatureApproximate!==27||!same(p.temperatureSource,source)||waterKeys.filter(k=>k!=="temperatureApproximate"&&k!=="temperatureSource").some(k=>p[k]!==undefined))return false;
   delete p.temperatureApproximate;delete p.temperatureSource;
   s.visit.notes=s.visit.notes.filter(n=>n!==r.note);
   return true;
 }
 if(waterKeys.some(k=>p[k]!==undefined)||s.pools.length!==5||!official(s.sources?.poolMeasurements,at))return false;
 for(const [name,kind,length,t] of [["25-meterbassin","lap",25,26.8],["Udspringsbassin","diving",undefined,26.8],["Børnebassin","leisure",undefined,26.8],["Babybassin","leisure",undefined,33]]){
  const found=s.pools.filter(x=>x.name===name&&x.kind===kind&&x.length===length&&same(x.temperature,[t,t])&&official(x.temperatureSource,at));
  if(found.length!==1)return false;
 }
 p.temperatureApproximate=27;p.temperatureSource={...source};
 if(!s.visit.notes.includes(r.note))s.visit.notes.push(r.note);
 if(!s.visit.links.some(x=>x.url===r.url))s.visit.links.push({title:"Svømmeklubbens temperatur for morgensvømning i 50 m-bassin",url:r.url});
 return true;
}
