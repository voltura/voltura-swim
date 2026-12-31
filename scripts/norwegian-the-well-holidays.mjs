import { isDeepStrictEqual as same } from "node:util";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

const id="no-the-well",url="https://thewell.no/en/spa/your-spa-visit/prices-and-opening-hours/";
const christmas="https://thewell.no/aktiviteter/romjul/",newYear="https://thewell.no/aktiviteter/nyttaarsaften/";
const from="2026-12-31",through="2027-01-03",regularFrom="2027-01-01",regularTo="2027-01-31";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const notes=["Tidene gjelder dagspass til spaet. Andre pakker kan ha kortere adgang."];
const ordinary=source=>({kind:"swim",label:"The Well",facilityOnly:true,week:Array.from({length:7},()=>[{start:600,end:1320}]),source,notes,
  validFrom:"2026-12-12",validTo:regularTo});
const previous=source=>({hours:[ordinary(source)],exceptions:[{from:"2026-12-21",to:through,unconfirmed:true}]});
const booked=(label,end,details,source)=>({
  kind:"swim",label,facilityOnly:true,validFrom:from,validTo:from,source,
  week:[[],[],[],[{start:600,end,restricted:true,publicBookable:true,note:details}],[],[],[]],
  notes:[details],
});
function programme(source){
  const special={url:newYear,checkedAt:source.checkedAt},supplement={url:christmas,checkedAt:source.checkedAt};
  return {hours:[
    {...ordinary(source),validFrom:regularFrom},
    booked("Dagspass nyttårsaften kl. 10–18",1080,"Dagspass 10–18 fra 795 NOK; sjekk tilgjengelighet og bestill.",special),
    booked("Nyttårspass kl. 10–00.30",1440,"Nyttårspass fra 1 095 NOK. Gjelder til kl. 00.30 natt til 1. januar. Ingen separat ny adgang etter midnatt er oppgitt.",special),
  ],exceptions:[],hoursSupplement:supplement};
}
export function parseTheWellHoliday(html,source,key,holiday,newYearHtml){
  const today=local.format(new Date(source.checkedAt));
  if(key!==id||source.url!==url||today<from||today>through||
    reviewedArticleFingerprint(html,url).digest!=="3ac548ace58070c6700a97c9555daa17850f32c969782b6d7701b75f8d7c023e"||
    reviewedArticleFingerprint(holiday,christmas).digest!=="98d5f12baa50b0f6904ae863a8ebf4bb5d5276bd222b1d93700fd7d0ac0a4364"||
    reviewedArticleFingerprint(newYearHtml,newYear).digest!=="6a1f3764b94c15a808549bb8637ab5becd180c837e97598bbee84c1943bd7758")
    throw Error("The Well holiday programme or admission terms changed");
  return programme(source);
}
export function theWellHolidayRoute(facility,now){
  if(facility.id!==id||local.format(now)<from||local.format(now)>through)return;
  return {id,url:key=>key===id?url:undefined,extraUrl:christmas,through,
    matches(f,s){
      if(f.name!=="The Well"||f.operator!==f.name||f.municipalityCode!=="3207"||f.sections.length!==1||
        s.id!==id||s.name!==f.name||s.website!==url||s.address!=="Kongeveien 65, 1412 Sofiemyr"||s.environment!=="mixed"||
        f.upcoming||s.closure||s.nonPublicAccess||s.memberSwimming||s.reservationOnly||s.holidays.length||s.sources.specialHours)return false;
      const prior=s.sources.hours;
      if(prior?.url!==url||!(Date.parse(prior.checkedAt)<=+now))return false;
      const expected=s.sources.hoursSupplement?programme(prior):previous(prior);
      return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions)&&same(s.sources.hoursSupplement,expected.hoursSupplement);
    },
    async collectTimetable(source,fetchImpl){
      const read=address=>fetchNordicSource(address,{fetchImpl:async(destination,options)=>{
        if(destination!==address)throw Error("The Well source redirected");
        const response=await fetchImpl(destination,options);
        if(response.headers.has("refresh")||response.url&&response.url!==address){
          await response.body?.cancel();throw Error("The Well source redirected");
        }
        return response;
      }});
      const [html,holiday,newYearHtml]=await Promise.all([url,christmas,newYear].map(read));
      return parseTheWellHoliday(html,source,id,holiday,newYearHtml);
    },
  };
}
