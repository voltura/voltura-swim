import {isDeepStrictEqual as same} from "node:util";
import {createHash} from "node:crypto";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const from="2026-12-31",through="2027-01-31",local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const viking="https://hotelviking.dk/vare/";
const manonVisit="https://guldsmedenhotels.com/facilities/spa-hotel-copenhagen/";
const manonProduct="https://guldsmedenhotels.com/spa-day-pass-at-manon-les-suites/";
const bookingNote="Book et ledigt besøg; de publicerede tider er ikke en bekræftelse af ledige pladser.";
const weekday=(start,end,note=bookingNote,off=[])=>Array.from({length:7},(_,i)=>off.includes(i)?[]:[{start,end,restricted:true,note}]);
const venues=[
 {id:"dk-manon",site:manonProduct,url:manonVisit,reviewedAt:"2026-12-31T15:25:58.685Z",
  pin:["Manon Les Suites JungleFish Pool & Spa","Guldsmeden Hotels","101","Manon Les Suites JungleFish Pool & Spa","Gyldenløvesgade 19, 1600 København","indoor",false],
  pages:[
   [manonVisit,"7f30280cd3101c86d0b18c8c9113e766bd6c47b47d363b78420970deee0f56bd",["Four hours of spa and wellness in the middle of Copenhagen - no overnight stay needed.","Open daily 08:00–22:00"]],
   [manonProduct,"b18c6d9f69f5945172ea52a058ed09d50acdd694d3af125ea278e5a2d333f337",["Enjoy 4 hours of relaxation in the Jungle Fish Pool & Lounge Area, sauna and steam room."]],
  ]},
 {id:"dk-viking",site:viking+"dagsoplevelse-vaelg-selv/",url:viking+"dagsoplevelse-vaelg-selv/",reviewedAt:"2026-12-31T15:23:27.305Z",
  pin:["Hotel Viking Spa & Wellness","Hotel Viking","813","Hotel Viking Spa & Wellness","Vikingvej 2, 9300 Sæby","mixed",false],
  pages:[
   [viking+"dagsoplevelse-vaelg-selv/","9f0bc133bd3c803b601a53b90b62613519a66c803c34d316cc1fbedceb354a2e",["Alle oplevelser skal bookes på forhånd.","Spa & Tapas (15:30 – 21:00 / kan ikke indløses lørdage)"]],
   [viking+"spa-morgenbuffet/","bcb62cdb0aa85de599c3c53dc87f6859f6c504476d07196cf1f38d41fcc215ef",["Du har adgang til morgenbuffet fra kl. 07.30 – 09.00, og du kan nyde spaområdet fra kl. 08.00 – 14.00.","Spa & morgenbuffet skal bookes på forhånd."]],
   [viking+"spa-brunch/","a0a5a01fd006f43760bd23d668995aa8d3a729f195d1e58a475326923a1f789f",["Fri adgang til vores spa og wellnessområde fra kl. 10.00 – 15.00","Alle dage i ugen kan du benytte dig af Spa & brunch.","Spa & brunch skal bookes på forhånd."]],
   [viking+"spa-burger/","2323ce7f0c1ec76767c286d6a56931670695611de83615f3b799f6dcbcbb1297",["Fri adgang til vores spa og wellnessområde fra kl. 10.00 – 15.00","Spa og burger skal bookes på forhånd."]],
   [viking+"spa-tapas/","6cad54b5de8361df6e1aae1ee739a7fbbdbcca92444c299bf9936eebee75f47b",["Fri adgang til vores spa og wellnessområde fra kl. 15.30 – 21.00","Kan ikke bookes lørdage.","Spa og Tapas skal bookes på forhånd."]],
  ]},
];
// WooCommerce appends unrelated cart and cross-sell widgets to every
// offer. The exact product article ends at its "Vi har mange..." marker.
// Changes in the product's own public terms or time claims remain fatal.
export function vikingProductIdentity(a,url){
 const end=a.text.indexOf("Vi har mange forskellige spaoplevelser");
 if(end<0||a.text.indexOf("Vi har mange forskellige spaoplevelser",end+1)>=0)throw Error("Viking product boundary changed");
 return createHash("sha256").update(JSON.stringify([url,a.canonical,a.title,a.text.slice(0,end).trim()])).digest("hex");
}
export function extraSpaProgramme(id,source){
 const v=venues.find(x=>x.id===id);
 if(!v||source.url!==v.url||!(Date.parse(source.checkedAt)>=Date.parse(v.reviewedAt))||
   local.format(new Date(source.checkedAt))>through)throw Error("Unreviewed day-spa edition");
 const group=(label,week,url,notes=[])=>({kind:"swim",label,facilityOnly:true,week,
   source:{url,checkedAt:source.checkedAt},validFrom:from,validTo:through,notes:[bookingNote,...notes]});
 const hours=id==="dk-manon"?[
   group("Spa Day Pass – 4 timer",weekday(480,1320,bookingNote+" Vælg fire timer inden for åbningstiden."),manonVisit,
    ["Den annoncerede åbningstid er ikke en bekræftelse på bookbar starttid. Private arrangementer kan ændre åbningstiden."]),
 ]:[
   group("Spa & Morgenbuffet",weekday(480,840),viking+"spa-morgenbuffet/",["Morgenbuffet starter 07.30; adgang til spaen er først kl. 08.00."]),
   group("Spa & Brunch",weekday(600,900),viking+"spa-brunch/"),
   group("Spa & Burger",weekday(600,900),viking+"spa-burger/"),
   group("Spa & Tapas",weekday(930,1260,bookingNote,[5]),viking+"spa-tapas/",["Kan ikke bookes lørdag."]),
 ];
 return {hours,exceptions:[{kind:"swim",from,to:"2027-01-01",unconfirmed:true}],
   ...(id==="dk-manon"&&{hoursSupplement:{url:manonProduct,checkedAt:source.checkedAt}})};
}
export function extraDaySpaRoute(f,now){
 const v=venues.find(x=>x.id===f.id);if(!v||+now<Date.parse(v.reviewedAt)||local.format(now)>through)return;
 const matches=(f,s)=>{
  const old=s.sources?.hours;
  if(f.id!==v.id||f.sections.length!==1||f.sections[0]!==s||s.id!==v.id||s.website!==v.site||
    !matchesNordicReviewPin(f,s,v.pin)||s.closure||s.memberSwimming||s.nonPublicAccess||s.holidays?.length||s.notices?.length||s.sources?.specialHours)return false;
  if(same(old,{url:v.site,checkedAt:""})&&!s.hours.length&&!s.exceptions.length&&!s.sources.hoursSupplement)return true;
  if(old?.url!==v.url||!(Date.parse(old.checkedAt)>=Date.parse(v.reviewedAt))||Date.parse(old.checkedAt)>+now)return false;
  const p=extraSpaProgramme(v.id,old);
  return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions)&&same(s.sources.hoursSupplement,p.hoursSupplement);
 };
 return {id:v.id,url:v.url,through,matches,async collect({facility,section,source,fetchImpl}){
  if(!matches(facility,section)||source.url!==v.url)throw Error("Day-spa programme ownership changed");
  await Promise.all(v.pages.map(async([target,digest,proof])=>{
   const a=reviewedArticleFingerprint(await fetchNordicSource(target,{fetchImpl}),target);
   if((v.id==="dk-viking"?vikingProductIdentity(a,target):a.digest)!==digest||proof.some(p=>!a.text.includes(p)))
     throw Error("Day-spa evidence changed: "+target);
  }));
  return extraSpaProgramme(v.id,source);
 }};
}
