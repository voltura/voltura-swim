import { isDeepStrictEqual as same } from "node:util";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const id="dk-islevbadet", site="https://islevbadets-motionister.dk/about/";
const municipality="https://rk.dk/borger/kultur-natur-og-fritid/idraet-og-bevaegelse/roedovre-idraetsanlaeg/islevbadet";
export const islevHoursUrl=municipality+"/aabningstider";
const details=municipality+"/om-islevbadet", facilities=details+"/faciliteter", club="https://islevbadets-motionister.dk/";
const reviewedAt="2026-12-31T14:06:43.156Z",from="2026-12-31",through="2027-01-31";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const pin=["Islevbadet","Islevbadets Motionister","175","Islevbadet","Nørrevangen 8, 2610 Rødovre","indoor",false];
const priorNote="Foreningen optager motionssvømmere efter ansøgning. Se vilkårene for medlemskab og ledige tider hos foreningen.";
const note="Kommunen har offentlig morgensvømning mandag–torsdag kl. 6.30–8.30 og fredag kl. 6.30–9.30. Kassen lukker én time før lukketid; adgang efter kassen lukker er ikke bekræftet. Onsdag 10–11.30 er særskilt pensionistsvømning kun for Rødovreborgere. Helligdage og mellem jul og nytår er lukket. Andre tider er foreningssvømning med medlemskab. Kontrollér aktuelle priser hos kommunen.";
const gymNote="Motionsrummet kan benyttes uden for foreningernes tider for 10 kr. pr. gang ifølge kommunens åbningstidsside; se opslag eller spørg personalet.";
const afterSale="Kassen er lukket; badet er fortsat åbent. Sidste adgang med billet eller kort er ikke bekræftet.";
const publicLabel="Offentlig morgensvømning", pensionLabel="Pensionistsvømning – kun for Rødovreborgere";
const proofs=[
 [municipality,"c3747384fc60a2e8d5aa1ee021fe4d3663718f770bf94e2c137266577b8faa95","Islevbadet har et 25 m bassin med 6 baner, samt et motionsrum."],
 [islevHoursUrl,"9ecac2c06a8f4a04d383d16fd07f1de2a292c5a12cbadbae9cb7aec8524b6d2e","Mandag - torsdag: Kl. 6.30 - 8.30 Fredag: Kl. 6.30 - 9.30 Lukket på helligdage og mellem jul og nytår Kun for Rødovreborgere - Onsdag Pensionistsvømning kl. 10.00 - 11.30 Motionsrummet kan benyttes i de tider, som ikke bliver brugt af foreningerne for kr. 10,- pr. gang."],
 [details,"835b3bfe2312a814d8b291dffc879bb4ea8e5f17108474bbb084642462823ace","Kassen lukker 1 time før lukketid Kontakt og adresse Islevbadet Nørrevangen 8 2610 Rødovre"],
 [facilities,"c632d0364787d8b6e58cf9d9800f64876f904d0bce55aecd803dcc47da25af52","25 meter bassin Undervandsrugby Dykning Svømning Desuden er der en Sauna"],
 [club,"3506d51bff1e8baa1fa6f77c762984a012205288062fe9c2bf8a65c29fc31dc3","Morgensvømning, skolernes brug og hvad der ellers foregår, har foreningen ikke noget at gøre med. Heller ikke brug af motionsrummet."]
];
// The municipal contact page also contains an independent price list.
// A change to those prices is not a change to the cashier cutoff.
export function islevCashierEvidence(article){
 return article.title==="Islevbadet | Rødovre Kommune"&&article.canonical===details&&
    same(article.headings,["Islevbadet"])&&article.text.includes("Kontakt og adresse Islevbadet Nørrevangen 8 2610 Rødovre")&&
    [...article.text.matchAll(/\bkassen\b/giu)].length===2&&
    [...article.text.matchAll(/Kassen lukker 1 time før lukketid/gu)].length===2;
}
const times=end=>[{start:390,end:end-60},{start:end-60,end,restricted:true,ticketSalesClosed:true,note:afterSale}];
export function islevProgramme(source){
 if(source.url!==islevHoursUrl||Date.parse(source.checkedAt)<Date.parse(reviewedAt)||
    !Number.isFinite(Date.parse(source.checkedAt))||local.format(new Date(source.checkedAt))>through)throw Error("Unreviewed Islevbadet timetable");
 const group={kind:"swim",source,validFrom:from,validTo:through,facilityOnly:true,notes:[]};
 const hours=[
   {...group,label:publicLabel,week:[times(510),times(510),times(510),times(510),times(570),[],[]]},
   {...group,label:pensionLabel,week:[[],[],[{start:600,end:690,restricted:true,note:"Kun pensionister bosat i Rødovre Kommune."}],[],[],[],[]]}
 ];
 // The operator expressly closes on public holidays and between Christmas
 // and New Year. Only December 31 (current reviewed day) and January 1
 // are in scope; no assumption about other Christmas closure dates.
 const exceptions=[{kind:"swim",from:"2026-12-31",to:"2027-01-01",intervals:[],source}];
 return {hours,exceptions,hoursSupplement:{url:details,checkedAt:source.checkedAt}};
}
function exactOwner(f,s){
 return f.id===id&&f.sections.length===1&&f.sections[0]===s&&s.id===id&&s.website===site&&
    matchesNordicReviewPin(f,s,pin)&&same(s.location,[55.7054559,12.4412887])&&!f.upcoming&&
    !s.reservationOnly&&!s.nonPublicAccess&&!s.statusRequired&&!s.outdoorStatusRequired&&!s.closure&&
    !s.holidays?.length&&!s.notices?.length&&!s.sources?.specialHours;
}
const oldVisit=s=>same(s.visit?.notes,[priorNote])&&same(s.visit?.links,[{title:"Ansøg om medlemskab",url:site}])&&!s.sources?.visit;
const allNotes=[note,gymNote,priorNote];
const links=[{title:"Kommunens offentlige morgensvømning og motion",url:islevHoursUrl},
  {title:"Kommunens kontakt, billetsalg og priser",url:details},{title:"Kommunens faciliteter og sauna",url:facilities},
  {title:"Ansøg om medlemskab",url:site}];
export function islevPublicRoute(f,now){
 if(f.id!==id||+now<Date.parse(reviewedAt)||local.format(now)>through)return;
 const matches=(f,s)=>{
   if(!exactOwner(f,s))return false;
   const stamp=s.sources.hours;
   if(s.memberSwimming===true)return same(stamp,{url:site,checkedAt:""})&&
      !s.hours.length&&!s.exceptions.length&&!s.sources.hoursSupplement&&!s.admission?.length&&oldVisit(s);
   if(stamp?.url!==islevHoursUrl||!Number.isFinite(Date.parse(stamp.checkedAt))||Date.parse(stamp.checkedAt)<Date.parse(reviewedAt)||Date.parse(stamp.checkedAt)>+now)return false;
   const old=islevProgramme(stamp);
   return same(s.hours,old.hours)&&same(s.exceptions,old.exceptions)&&same(s.sources.hoursSupplement,old.hoursSupplement)&&
     same(s.visit?.notes,allNotes)&&same(s.visit?.links,links);
 };
 return {id,url:islevHoursUrl,through,matches,
   async collect({facility,section,source,fetchImpl}){
     if(!matches(facility,section)||source.url!==islevHoursUrl||Date.parse(source.checkedAt)<Date.parse(reviewedAt))throw Error("Islevbadet public programme ownership changed");
     const pages=await Promise.all(proofs.map(async([url,digest,phrase])=>{
       const article=reviewedArticleFingerprint(await fetchNordicSource(url,{fetchImpl}),url);
       return url===details ? islevCashierEvidence(article) : article.digest===digest&&article.text.includes(phrase);
     }));
     if(!pages.every(Boolean))throw Error("Islevbadet municipal or club evidence changed");
     return {...islevProgramme(source),identity:{name:"Islevbadet",address:"Nørrevangen 8, 2610 Rødovre"}};
   },
   applyDetails(_facility,s,parsed){
     // The pool is a public morning venue as well as a member club.
     // Keep the original association identity/evidence and application
     // link, without marking public mornings as membership-required.
     if(s.memberSwimming&&oldVisit(s)){delete s.memberSwimming;s.visit={notes:structuredClone(allNotes),links:structuredClone(links)};}
     const stamp=parsed.hours[0].source;
     if(s.amenities.gym?.available==null||s.amenities.gym.available===true&&s.amenities.gym.source?.url===islevHoursUrl&&Date.parse(s.amenities.gym.source.checkedAt)<=Date.parse(stamp.checkedAt))s.amenities.gym={available:true,source:{url:islevHoursUrl,checkedAt:stamp.checkedAt}};
     if(s.amenities.sauna?.available==null||s.amenities.sauna.available===true&&s.amenities.sauna.source?.url===facilities&&Date.parse(s.amenities.sauna.source.checkedAt)<=Date.parse(stamp.checkedAt))s.amenities.sauna={available:true,source:{url:facilities,checkedAt:stamp.checkedAt}};
   }};
}
