import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { finnishPreviousProgramme } from "./finnish-year-end-hours.mjs";
import { dateIn } from "./finnish-pool-hours-shared.mjs";

export const yrjonkatuPtvId="fi-yrjonkatu";
export const yrjonkatuPtvUrl="https://www.suomi.fi/palvelut/palvelupiste/yrjonkadun-uimahalli-helsingin-kaupunki-kulttuurin-ja-vapaa-ajan-toimiala/090dcc93-c0e7-4ecb-a838-a079e7f3657f";
export const yrjonkatuPtvReviewed="2027-01-01T21:42:38.916Z";
const proof="daf0e9198959b983a61f58ec16f01eb6b9e5881562bf10afa498025aa1d60311";
// The current city-authored service point removes only the elapsed Jan 1 notice.
const currentProof="78adef1c3376fea7fd14d20d256e9135780d1469a1c66f3e3bf72d81eb9af539";
const currentProofAt="2027-01-02T04:46:33.001Z";
const website="https://www.hel.fi/en/culture-and-leisure/sports/yrjonkatu-swimming-hall";
const previous=website+"/opening-hours-and-contact-info";
const through="2027-01-31";
const oldProgramme="95984622258229503f1c76fbf4f65c6dccde6886e71003f5dcfc2374dbc1e2c2";
const notes=["Naisten uintipäivät ma, ke, pe ja su; miesten ti, to ja la. Sunnuntaisin yleisöuinti klo 7–20 vuoden 2027 alusta. Toisen kerroksen erilliset vuorot ja uintiajan jatko eivät muuta yleisön sisäänpääsyä."];
const active=at=>Number.isFinite(Date.parse(at))&&Date.parse(at)>=Date.parse(yrjonkatuPtvReviewed)&&dateIn({checkedAt:at})<=through;
const interval=(start,end)=>[{start,end}];
const week=[720,390,390,390,390,420,420].map(start=>interval(start,1200));
export function yrjonkatuPtvProgramme(source){
  return {hours:[{label:"Yleisöuinti",kind:"swim",week:structuredClone(week),validFrom:"2027-01-01",validTo:through,notes:[...notes],source}],
    exceptions:[{from:"2027-01-01",to:"2027-01-01",kind:"swim",intervals:[]},
      ...["2027-01-05","2027-01-06"].map(day=>({from:day,to:day,kind:"swim",intervals:interval(390,1200)}))]};
}
function sectionIdentity(s){
 return s?.id===yrjonkatuPtvId&&s.name==="Yrjönkadun uimahalli"&&s.environment==="indoor"&&s.website===website&&
   s.address==="Yrjönkatu 21 b, 00100 Helsinki"&&!s.memberSwimming&&!s.reservationOnly&&!s.nonPublicAccess&&!s.closure&&
   !s.holidays?.length&&!s.sources?.specialHours&&!s.sources?.hoursSupplement;
}
// Independent city-authored service point, updated Dec 30. The current first-floor
// intervals are confirmed without renewing the elapsed Dec 31 exception or the
// separate second-floor programme. The old canonical route is not altered.
export function yrjonkatuPtvRoute(facility,now,reviewedProof=proof){
  if(facility.id!==yrjonkatuPtvId||!active(new Date(now).toISOString()))return;
  return {id:yrjonkatuPtvId,url:yrjonkatuPtvUrl,through,reviewedFrom:"2027-01-01",
    matches(f,s){return f.id===yrjonkatuPtvId&&f.name==="Yrjönkadun uimahalli"&&f.operator==="Helsingin kaupunki"&&f.municipalityCode==="091"&&
      f.sections.length===1&&sectionIdentity(s)&&[previous,yrjonkatuPtvUrl].includes(s.sources?.hours?.url);},
    parse(html,source,venue){
      const digest=nordicPageFingerprint(html,yrjonkatuPtvUrl).digest;
      const reviewed=digest===reviewedProof||(reviewedProof===proof&&digest===currentProof&&
        Date.parse(source.checkedAt)>=Date.parse(currentProofAt));
      if(venue!==yrjonkatuPtvId||source.url!==yrjonkatuPtvUrl||!active(source.checkedAt)||!reviewed)
        throw Error("Yrjönkatu first-floor city service-point proof changed");
      return yrjonkatuPtvProgramme(source);
    },
    ownsPrevious(s,parsed,at){
      const src=s.sources?.hours, checked=Date.parse(src?.checkedAt);
      if(!sectionIdentity(s)||![previous,yrjonkatuPtvUrl].includes(src?.url)||!Number.isFinite(checked)||checked>+new Date(at)||
        !s.hours.every(h=>h.source?.url===src.url&&h.source?.checkedAt===src.checkedAt))return false;
      const key=finnishPreviousProgramme(s);
      return src.url===previous?key===oldProgramme:key===finnishPreviousProgramme(parsed);
    }};
}
