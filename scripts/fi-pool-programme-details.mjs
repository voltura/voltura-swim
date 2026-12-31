import {saunaDocument} from "./fi-sauna-hours.mjs";
import {finnishPreviousProgramme} from "./finnish-year-end-hours.mjs";
import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";
import {isDeepStrictEqual as same} from "node:util";
const from="2026-12-31";
const specs={
  "fi-runnin-kylpyla":{name:"Runnin kylpylä",operator:"",code:"140",address:"Runnintie 407, 74595 Runni",website:"https://spahotelrunni.fi/",facts:"https://api.lipas.fi/v1/sports-places/516724",
    proof:"5543ca21d29c26c3dab80e349594182d6634244b327c3f7ee75e744f35e934e8",previous:"b98357714ac0445cfa2d3272adb36da6cb5d4a0bcd9f3b9f195ad52fc4f77116"},
  "fi-lauritsalan-uimahalli":{name:"Lauritsalan uimahalli",operator:"Lappeenranta",code:"405",address:"Luukkaankatu 51, 53300 Lappeenranta",website:"https://www.lappeenranta.fi/fi/palvelupaikat/lauritsalan-uimahalli",facts:"https://api.lipas.fi/v1/sports-places/505885",
    proof:"eba35d918641846e7c7b68ec3ada0f137b4b590eb574c20c71268c4c6a8e4380",previous:"d56cb906c9ed66f2d8839ef09b97f2d1726179f7ff47c969d537e96d557a5bef",extraProof:"8e6f866da1965efdcc413b362f60f5608ddf4b73d12d6ac752eb098061c54248"},
  "fi-suonenjoen-uimahalli":{name:"Suonenjoen uimahalli",operator:"Suonenjoki",code:"778",address:"Kaatronkatu 1, 77600 SUONENJOKI",website:"https://suonenjoki.fi/vapaa-aika/liikunta/lintharjun-liikuntakeskus/uimahalli/",facts:"https://api.lipas.fi/v1/sports-places/608046",
    proof:"60960895ddee42a8306fea155f1a6c9d8b8edb62203181b7d1f88d106182306a",previous:"8cf1645fedc452cbf18d8e6dadca510e77913f5956f73402d45809b0a3592932"},
};
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const partialSauna={from:"2027-01-04",to:"2027-01-04",text:"Miesten puolen iso sauna ei ole käytössä 4.1.2027 huoltotöiden vuoksi. Uimahallin aukioloaikoihin ei ole ilmoitettu muutosta.",url:specs["fi-suonenjoen-uimahalli"].website};
export function poolProgrammeDetailRoute(legacy,now,proofs){
  const id=legacy?.id,spec=specs[id];if(!spec||dateIn({checkedAt:now})<from)return legacy;
  return {...legacy,reviewedFrom:from,
    matches(f,s){return (!legacy.matches||legacy.matches(f,s))&&f.id===id&&f.name===spec.name&&f.operator===spec.operator&&f.municipalityCode===spec.code&&f.sections.length===1&&f.sections[0]===s&&
      s.id===id&&s.name===spec.name&&s.address===spec.address&&s.website===spec.website&&s.environment==="indoor"&&s.sources?.facts?.url===spec.facts;},
    parse(html,source,key,extra){
      if(source.url!==legacy.url||key!==id||dateIn(source)<from||saunaDocument(html).digest!==(proofs?.main??spec.proof)||
        spec.extraProof&&(!extra||saunaDocument(extra).digest!==(proofs?.extra??spec.extraProof)))throw Error("Finnish pool visitor programme details need review");
      const p=legacy.parse(html,source,key,extra);
      if(id==="fi-runnin-kylpyla"){
        const base=p.hours[0];
        const closed={...hoursEntry(base.label,"swim",Array.from({length:7},()=>[]),from,"2027-01-13",source),notes:["Spa Hotel Runni on vuodenvaihteen tauolla; hotelli avaa ovensa 14.1.2027."]};
        return {...p,hours:[closed,{...base,validFrom:"2027-01-14"}]};
      }
      if(id==="fi-lauritsalan-uimahalli"){
        // Ticket gate applies only to the separately published women's swim,
        // not to ordinary entry or all other programmes.
        const group=hoursEntry("Naisten uintivuoro","swim",[[],[],[],[],[],[],[{start:1080,end:1170,restricted:true,note:"Vain naiset"}]],"2027-01-17","2027-05-02",source);
        group.notes=["Sisäänpääsy klo 18–18.30, vain korttimaksu. Ei uimataidottomia lapsia turvallisuussyistä; vuorolla on yksi valvoja."];
        return {...p,hours:[...p.hours,group]};
      }
      const note="Hiljaiset uinti-illat klo 17–19.30: 7.1., 4.2., 4.3. ja 1.4.2027. Lasten Touhu-torstai (lastenaltaan lelut ja välineet) klo 17–19.30: 28.1., 25.2., 25.3. ja 29.4.2027.";
      return {...p,hours:p.hours.map(h=>h.kind==="swim"?{...h,notes:[...(h.notes??[]),note]}:h)};
    },
    ownsPrevious(s,p,now){
      const h=s.sources?.hours;
      if(h?.url!==legacy.url||!checked(h,now)||s.closure||s.holidays?.length||s.sources?.specialHours||s.sources?.hoursSupplement||
        s.hours.some(e=>e.source?.url!==legacy.url||!checked(e.source,now)))return false;
      const key=finnishPreviousProgramme(s);return key===spec.previous||key===finnishPreviousProgramme(p);
    },
    applyDetails(f,s,p){
      legacy.applyDetails?.(f,s,p);
      if(id==="fi-suonenjoen-uimahalli"&&!s.notices.some(n=>same(n,partialSauna)))s.notices.push(partialSauna);
    },
  };
}
