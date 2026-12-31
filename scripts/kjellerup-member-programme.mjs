import {isDeepStrictEqual as same} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
import {kjellerupMultikortArticle,kjellerupEnrolmentUrl as url} from "./kjellerup-multikort-source.mjs";
const id="dk-kjellerup-svoemmehal",site="https://kjellerupsvommeklub.dk/motionssvoemning";
const pin=["Kjellerup Svømmehal","Kjellerup Svømmeklub","740","Kjellerup Svømmehal","Skolevangen 8, 8620 Kjellerup","indoor",false];
const checkedAt="2026-12-31T11:17:56.257Z",from="2027-01-04",through="2027-01-31";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
export const kjellerupBookingCorrection=new Map([
  ["Motionssvømning kræver sæsonkort og booking af den enkelte tid.",
   "Motionssvømning kræver MULTIKORT for sæsonen; booking kræves kun til holdtræning."],
  ["Du kan ikke købe enkeltbillet ved ankomst. Til motionssvømning skal du have et MULTIKORT til 499 kr. for sæsonen fra september til april og booke den enkelte tid. Familiesvømning kræver sæsonmedlemskab.",
   "Du kan ikke købe enkeltbillet ved ankomst. MULTIKORT til 499 kr. giver adgang til motionssvømning i sæsonen fra september til april uden at booke den enkelte motionssvømningstid. Holdtræning skal bookes. Familiesvømning kræver sæsonmedlemskab."]
]);
function slot(start,end){return {start,end,restricted:true,note:"Kun voksne med MULTIKORT."};}
export function kjellerupProgramme(source){
  const base={source,validFrom:from,validTo:through};
  return {hours:[{...base,kind:"swim",facilityOnly:true,label:"Motionssvømning – MULTIKORT",
    week:[[slot(360,420)],[slot(1140,1260)],[slot(360,420)],[slot(1080,1260)],[],[],[]],
    notes:["Sæsonen 14. september 2026–26. april 2027. Mandag kl. 18–20 er holdtræning, ikke motionssvømning.",
      "Book ikke den enkelte motionssvømningstid; for instruktørhold skal der bookes plads. Tjek ferieændringer og aktuelle tilmeldingsmuligheder."]},
    {...base,kind:"entry",label:"Ingen offentlig drop-in",week:Array(7).fill(null),notes:["Kun sæsonmedlemmer med MULTIKORT."]}],
    exceptions:[{kind:"swim",from:"2026-12-31",to:"2027-01-03",unconfirmed:true}],
    hoursSupplement:{url:site,checkedAt:source.checkedAt}};
}
export function kjellerupMemberRoute(f,now){
  if(f.id!==id||+now<Date.parse(checkedAt)||local.format(now)>through)return;
  const matches=(f,s)=>{
    const old=s.sources?.hours;
    if(f.id!==id||f.sections.length!==1||f.sections[0]!==s||s.id!==id||s.website!==site||
      !matchesNordicReviewPin(f,s,pin)||!s.memberSwimming||s.nonPublicAccess||s.closure||s.holidays?.length||
      s.notices?.length||s.sources?.specialHours)return false;
    if(same(old,{url:site,checkedAt:""})&&!s.hours.length&&!s.exceptions.length&&!s.sources.hoursSupplement)return true;
    if(old?.url!==url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>+now)return false;
    const p=kjellerupProgramme(old);
    return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions)&&same(s.sources.hoursSupplement,p.hoursSupplement);
  };
  return {id,url,through,matches,async collect({facility,section,source,fetchImpl}){
    if(!matches(facility,section)||source.url!==url||Date.parse(source.checkedAt)<Date.parse(checkedAt))
      throw Error("Kjellerup member programme ownership changed");
    const [one,two]=await Promise.all([fetchNordicSource(site,{fetchImpl}),fetchNordicSource(url,{fetchImpl})]);
    const a=reviewedArticleFingerprint(one,site),b=kjellerupMultikortArticle(two,url);
    if(a.digest!=="be40d98ef95063144d851210be28636ff47ee1893a9a57b17719f612e69c7bcc"||
      b.digest!=="71a814ebdd8c9a780820917a08b3c63a5cdd410b80c121318194625eaccef642"||
      !b.text.includes("Sted: Kjellerup svømmehal, Hele bassinet")||!b.text.includes("Skolevangen 8 - 8620 Kjellerup"))
      throw Error("Kjellerup season schedule or access wording changed");
    return {...kjellerupProgramme(source),identity:{name:"Kjellerup Svømmehal",address:"Skolevangen 8, 8620 Kjellerup"}};
  },
    applyDetails(_facility,s){
      if(s.visit?.notes)s.visit.notes=s.visit.notes.map(n=>kjellerupBookingCorrection.get(n)??n);
    }};
}
