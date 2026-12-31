import {isDeepStrictEqual as same} from "node:util";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";

const id="no-volla-svommehall";
const website="https://www.lillestrom.kommune.no/kultur-fritid-og-friluftsliv/idrettsanlegg-og-baner/svommehaller-og-badeplasser/volla-folkebad/";
const operator="https://www.tritonlillestrom.no/folkebad/";
export const vollaEventUrl="https://detskjerilillestrom.no/arrangementer/7994ecb8-057e-4a89-b25d-05a99f534a2f";
const from="2026-12-31",through="2027-01-02",reviewedAt="2026-12-31T16:30:32.893Z";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const pin=["Volla svømmehall","Triton Lillestrøm svømme- og triatlonklubb","3205","Volla svømmehall","Nittedalsgata 59, 2000 Lillestrøm","indoor",false];
const label="Moro i vann med vannhinderløype",entryLabel="Siste innslipp er ikke oppgitt";
function programme(source){
  // The municipal calendar has one specific upcoming family event, not
  // a weekly schedule, and gives no separate water exit/admission times.
  const range={validFrom:from,validTo:through,source};
  const hours=[
    {label,kind:"swim",facilityOnly:true,week:Array(7).fill(null),...range,notes:["Gratis inngang. Badehette er påbudt."]},
    {label:entryLabel,kind:"entry",week:Array(7).fill(null),...range,notes:[]},
  ];
  const exceptions=[{kind:"swim",label,from:through,to:through,intervals:[{start:720,end:1080}],source}];
  return {hours,exceptions};
}
export function parseVollaEvent(html,source,key){
  const checkedAt=Date.parse(source?.checkedAt);
  const day=Number.isFinite(checkedAt)?local.format(new Date(checkedAt)):"";
  if(key!==id||source.url!==vollaEventUrl||checkedAt<Date.parse(reviewedAt)||day<from||day>through)
    throw Error("Volla holiday event edition expired or identity changed");
  const a=reviewedArticleFingerprint(html,source.url);
  if(a.title!=="MORO I VANN MED VANNHINDERLØYPE | Det skjer i Lillestrøm"||
      a.digest!=="dc0fe2eccdcbaed0de9a7a767a7523e75b427da6faa0a99fab9be93750eacbc7"||
      !a.text.includes("Lørdag 2. januar, kl. 12.00 – 18.00 Volla Svømmehall Arrangør: Triton Lillestrøm svømme- og triatlonklubb"))
    throw Error("Volla municipal event changed; review before refreshing");
  return programme(source);
}
export function vollaHolidayRoute(facility,now){
  if(facility.id!==id||+now<Date.parse(reviewedAt))return;
  return {id,url:key=>key===id?vollaEventUrl:undefined,through,filtersWhenUnmatched:true,parse:parseVollaEvent,
    matches(f,s){
      if(f.id!==id||s.id!==id||f.sections.length!==1||s.website!==website||f.directory!==website||
          !matchesNordicReviewPin(f,s,pin)||!same(s.location,[59.95850299497062,11.040807075798213])||
          f.upcoming||s.closure||s.nonPublicAccess||s.memberSwimming||s.reservationOnly||s.statusRequired||
          s.outdoorStatusRequired||s.holidays.length||s.notices.length||s.sources.hoursSupplement||s.sources.specialHours)
        return false;
      const p=s.sources.hours;
      if(!s.hours.length&&!s.exceptions.length)return p?.url===operator&&!p.checkedAt;
      if(p?.url!==vollaEventUrl||!(Date.parse(p.checkedAt)<=+now)||Date.parse(p.checkedAt)<Date.parse(reviewedAt))return false;
      const prior=programme(p);
      return same(s.hours,prior.hours)&&same(s.exceptions,prior.exceptions);
    }};
}
