import {saunaDocument,saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
import {isDeepStrictEqual as same} from "node:util";
const from="2026-12-31",through="2027-03-29";
const specs={
 "fi-malmin-uimahalli":{slug:"malmi",name:"Malmin uimahalli",address:"Pekanraitti 14, 00700 Helsinki",facts:"513918",proof:"bcaf2cf15208f0e662cbe172cdce27014dabaa5b6cb00eb349d92594a7db19a4",previous:"698ca98465f40c3ec6b171798e2f1f7987ebd3afb76f19f46d391487b2ce0c34"},
 "fi-kontulan-uimahalli":{slug:"kontula",name:"Kontulan uimahalli",address:"Ostostie 4, 00940 Helsinki",facts:"505856",proof:"ae8c8fde38b3c4bde0c44abcae034da688c24ec07d0182abe303df78ffd96c4c",previous:"2ae31f045fe8170f10105da8f8947fde8a80dc29c076c0f0524c8aa446b96de8"},
 "fi-makelanrinteen-uintikeskus":{slug:"makelanrinne",name:"Mäkelänrinteen uintikeskus",address:"Mäkelänkatu 49, 00550 Helsinki",facts:"505911",proof:"6a5e5c4aac0879d19625c16bfdbd19852b7eeac79e77f896408a96a9cf8a60cf",previous:"b414f8bbb1f26f55dbf8255dc69df455021bd4ee9fe44b2d2aaf088599760612",easterSunday:true},
 "fi-toolon-uimahalli":{slug:"toolo",name:"Töölön uimahalli",address:"Topeliuksenkatu 41a, 00250 Helsinki",facts:"505987",proof:"10ed1b46a2db53c05bd4b29ec73cbfd2628fd2c8a04ebdc2144d18da1dff575a",previous:"3c391620bdab3bf7f77cb2f6960d0ec7386eac06c6bdc382899fbaaa7ef3c07f",easterSunday:true},
 "fi-urheiluhallit-kallio":{slug:"kallio",name:"Urheiluhallit Kallio",address:"Helsinginkatu 25, 00510 Helsinki",facts:"505803",proof:"771f0b5ee4dc11773919dbdcab97a3632e48532a5a4c86b0438697f6fd9c7867",previous:"9692396ff2f9bc0e6c140ea0a086f23daa04787cffd009d28083e0aadc7f4bf7"},
};
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
export function urheiluhallitSpringRoute(legacy,now,proof){
  const id=legacy?.id,spec=specs[id];if(!spec||dateIn({checkedAt:now})<from)return legacy;
  const url=legacy.url;
  return {...legacy,reviewedFrom:from,through,
    matches(f,s){return f.id===id&&f.name===spec.name&&f.operator==="Helsinki"&&f.municipalityCode==="091"&&f.sections[0]===s&&
      s.id===id&&s.name===spec.name&&s.address===spec.address&&s.environment==="indoor"&&s.website==="https://www.urheiluhallit.fi/hallit/"+spec.slug+"/"&&s.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/"+spec.facts;},
    parse(html,source,key){
      if(key!==id||source.url!==url||dateIn(source)<from||dateIn(source)>through||saunaDocument(html).digest!==(proof??spec.proof))throw Error("Urheiluhallit current hall/Easter calendar needs review");
      const p=legacy.parse(html,source,key,through),swim=p.hours.find(h=>h.kind==="swim");
      const [sat,sun]=swim.week.slice(5);
      const add=(date,intervals)=>p.exceptions.push({from:date,to:date,kind:"swim",intervals});
      add("2027-03-26",[]);add("2027-03-27",sat);add("2027-03-28",spec.easterSunday?sun:[]);add("2027-03-29",sun);
      // The named operator published Easter now; no speculative summer
      // hours. Generic opening hours do not prove any specific lane is free.
      p.hours=p.hours.map(h=>({...h,validTo:through}));
      return p;
    },
    ownsPrevious(s,p,now){
      const h=s.sources?.hours;
      if(h?.url!==url||!checked(h,now)||s.closure||s.holidays?.length||s.sources.specialHours||s.sources.hoursSupplement||s.hours.some(e=>e.source?.url!==url||!checked(e.source,now)))return false;
      const key=saunaTimetableKey(s);return key===spec.previous||key===saunaTimetableKey(p);
    },
    applyDetails(_f,s){
      if(id==="fi-makelanrinteen-uintikeskus")for(const [date,event] of [["2027-05-29","Märsky-uinnit"],["2027-11-21","Hössö-uinnit"]]){
        const n={from:date,to:date,text:event+": allasalue suljettu koko päivän. Muun toiminnan tai muiden päivien aukioloa ei ole vahvistettu tällä ilmoituksella.",url};
        if(!s.notices.some(e=>same(e,n)))s.notices.push(n);
      }
    },
  };
}
