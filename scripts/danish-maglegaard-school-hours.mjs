import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

const id="dk-maglegaardsbadet", name="Maglegårdsbadet", previousUrl="https://www.roskildebadene.dk/da-dk/kontakt/";
const url="https://www.roskildebadene.dk/da-dk/vores-svommehaller/maglegardsbadet/";
const closuresUrl="https://www.roskildebadene.dk/da-dk/vores-svommehaller/lukkedage-i-skolebadene/";
const from="2026-12-19",through="2027-08-08", reviewed="2026-12-31";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const label="Offentlig morgensvømning";
const note="Morgensvømning kræver klippekort eller månedsabonnement på forhånd og chiparmbånd fra Roskilde Badet før første besøg.";
const week=()=>Array.from({length:7},(_,i)=>i<5?[{start:390,end:470}]:[]);
const intervals=[["2026-12-19","2027-01-03"],["2027-02-22","2027-02-28"],["2027-03-22","2027-03-29"],
  ["2027-05-06","2027-05-09"],["2027-05-15","2027-05-17"],["2027-06-26","2027-08-08"]];
function programme(source,current) {
  return {hours:[{kind:"swim",label,week:week(),source,notes:current?[note]:[],validFrom:current?from:"2026-12-11",
    validTo:current?through:"2026-12-18"}],
    exceptions:current?intervals.map(([from,to])=>({kind:"swim",from,to,intervals:[]})):[],
    hoursSupplement:{...source,url:current?closuresUrl:url}};
}
function need(ok,reason) {if(!ok)throw Error("Maglegårdsbadet school programme needs review: "+reason);}
function verified(html,sourceUrl,digest,withoutExpiredAlertDigest,title) {
  const x=reviewedArticleFingerprint(html,sourceUrl);
  const $=load(html),alerts=$("[role=alert]");
  // The operator's shared alert is an expired December 28–30 lane booking
  // outside the school morning swim. Confirm the whole notice; any new
  // operational alert still requires review.
  const oldAlert="Læs her om evt. daglige driftsstop på diverse bassiner/faciliteterDen 28., 29. og 30. december er 25m bassinet optaget mellem kl. 8:00-9:00.";
  const knownAlert=alerts.length===0 || (alerts.length===1 && alerts.is("aside") &&
    alerts.text().replace(/\s+/gu," ").trim()===oldAlert);
  // Both articles were rechecked 2026-12-31 after the exact expired
  // lane-booking prefix disappeared from the main content. All other
  // public wording, document identities, and school dates are unchanged.
  const knownEdition=x.digest===digest || (alerts.length===0 && x.digest===withoutExpiredAlertDigest);
  need(x.title===title&&x.canonical===sourceUrl&&knownEdition&&knownAlert&&
    !$("meta[http-equiv=refresh i]").length,"changed operator article "+sourceUrl);
}
export function parseMaglegaardSchoolHours(html,source,key,closure) {
  const day=Number.isFinite(Date.parse(source?.checkedAt))?local.format(new Date(source.checkedAt)):"";
  need(key===id&&source.url===url&&day>=reviewed&&day<=through,"edition");
  verified(html,url,"a13cb1cb686062f94e45b3878aa797ca7702ecad3ae14022e552ed709567202e","1374d6c6cb031eac04084a19eb96db13dae2c1720443d94cd2b55503c3306e94","Maglegårdsbadet - Roskilde Badet");
  verified(closure,closuresUrl,"cad1d663377624e96f55ed35d49979823696a6dfff71015c30aa57a235173748","a5201292680efc37b548db77fa1c3e7edc2d57efa3ff49d7feaaa0ad71a8ba03","Lukkedage i skolebadene - Roskilde Badet");
  return programme(source,true);
}
export function maglegaardSchoolRoute(facility,now) {
  if(facility.id!==id||local.format(now)<reviewed)return;
  return {id,url,extraUrl:closuresUrl,through,shareEvidence:true,
    matches(f,s) {
      const source=s.sources?.hours;
      if(f.id!==id||f.name!==name||f.operator!=="Roskilde Badene"||f.municipalityCode!=="265"||
        f.sections.length!==1||s.id!==id||s.name!==name||s.website!==url||s.address!=="Bakkesvinget 67, 4000 Roskilde"||
        s.environment!=="indoor"||!s.memberSwimming||s.reservationOnly||s.nonPublicAccess||f.upcoming||s.closure||
        s.holidays?.length||s.sources?.specialHours||![previousUrl,url].includes(source?.url)||
        !(Date.parse(source.checkedAt)<=+now))return false;
      const expected=programme(source,source.url===url);
      return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions)&&same(s.sources.hoursSupplement,expected.hoursSupplement);
    },
    extra:({sharedPage})=>sharedPage(closuresUrl),
    parse:parseMaglegaardSchoolHours,
    applyDetails(_f,s) {
      const old="Skolebassinet er 25 m, 27 °C og 1,2–3,8 m dybt med seks fysiske baner og 1 m- og 3 m-vipper. Der er saunaer i omklædningsrummene.";
      const current="Skolebassinet er 25 m, 27 °C og 1,2–3,8 m dybt med seks fysiske baner. Operatøren angiver en 1 m-vippe og saunaer i omklædningsrummene.";
      if(s.visit?.notes?.includes(old))s.visit.notes=s.visit.notes.map(n=>n===old?current:n);
    }
  };
}
