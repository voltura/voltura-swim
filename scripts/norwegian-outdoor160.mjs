import {isDeepStrictEqual as same} from "node:util";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const from="2027-01-02";
export const dyrepark160={
 id:"no-badelandet-i-dyreparken",website:"https://www.dyreparken.no/badelandet/",directory:"https://svom.no/svommehaller",
 url:"https://www.dyreparken.no/opplevelser/inngang-badelandet/",through:"2027-04-30",checkedAt:"2027-01-02T13:45:22.126Z",
 destination:["Badelandet i Dyreparken","Badelandet i Dyreparken","4204","Badelandet i Dyreparken","Badelandet, Kardemomme By, Kristiansand, Norge","mixed",false],
 location:[58.1871986,8.146193],
 article:{title:"Hovedinngang Badelandet - ved Lagunen Beach Club | Dyreparken",digest:"a1f7b5907cfbe0791316bc6cb929beace2b95afb6920b81a5b2eafebab4cc3ce",rawDigest:"b89f0a56012657864fe517a922de858f0a942d338af269140e3d33ea15cb6028",
 proof:["I 2027 holder Badelandet åpent fra 1. mai til 31. august.","Det vil alltid være badeaktiviteter både inne og ute når Badelandet har åpent.","I denne perioden vil innendørsanlegget være åpent","Utendørsbassengene kan bli stengt dersom det er kraftig lyn og torden."]},
 corroboration:{url:"https://www.dyreparken.no/apningstider-og-priser/",checkedAt:"2027-01-02T13:46:03.000Z",rawDigest:"7b46d2f3cb58b029fdfc34009bab480e8635b93f1f650c59b816a4fcd9b0fc23",renderedDigest:"9614265e2b7a4a4315ecdeed9f3bbbb73305a7d3483c100a2808af524784f7e1",proof:["Badelandet: Åpner 1. mai","Lørdag 2.1 Dyreparken 10:00 - 16:00 Badelandet Stengt"]}
};
export const sorenga160={
 id:"no-sorenga-sjobad",website:"https://www.oslo.kommune.no/natur-kultur-og-fritid/tur-og-friluftsliv/badeplasser/sorenga-sjobad",directory:"https://www.oslo.kommune.no/english/leisure-activities-and-nature/swimming-pools/",
 url:"https://www.oslo.kommune.no/natur-kultur-og-fritid/tur-og-friluftsliv/badeplasser/sorenga-sjobad/",through:"2027-01-31",checkedAt:"2027-01-02T13:46:45.457Z",
 destination:["Sørenga sjøbad","Oslo kommune","0301","Sørenga sjøbad","Sørengkaia, Oslo","outdoor",false],location:null,
 article:{title:"Sørenga sjøbad - Badeplasser - Oslo kommune",digest:"3b8130a260c593da03aa9bc5520dc7c8714772061867f6bdc3f3926c91aa6603",rawDigest:"a8c28eed6053adc727ea3ac46819070e756a96cd789b648da97de2c4bb980e88",
 proof:["Sørenga er populært for oppfriskende vinterbad også.","Fasiliteter Åpningstider, klokken 07:00–22:00 Toaletter","åpent kl. 07:00-16:00 i vintersesongen (15. oktober–31. mars)","Bading frarådes i ett døgn etter kraftig regnvær.","Fem badevakter til stede klokken 12:00–20:00 hver dag (gjelder i skolens sommerferie)."]}
};
function active(r,at){return Number.isFinite(at)&&at>=Date.parse(r.checkedAt)&&local.format(at)<=r.through;}
function prove(r,html,source,id){
 const at=Date.parse(source?.checkedAt),f=reviewedArticleFingerprint(html,r.url);
 if(id!==r.id||source?.url!==r.url||!active(r,at)||f.title!==r.article.title||f.digest!==r.article.digest||r.article.proof.some(x=>!f.text.includes(x)))throw Error("Outdoor venue published access edition changed");
}
export function dyrepark160Closure(){return {from,to:dyrepark160.through,url:dyrepark160.url,text:"Badelandet er sesongstengt fram til 1. mai 2027. Operatøren oppgir sesongen 1. mai–31. august 2027 for både inne- og utendørs badeland; Dyreparken har egne åpningstider. Sjekk aktuell dagskalender før besøk."};}
export function parseDyrepark160(html,source,id){prove(dyrepark160,html,source,id);return {hours:[],closure:dyrepark160Closure()};}
export function sorenga160Programme(source){
 const note="Kommunen oppgir åpningstid for sjøbadets anlegg kl. 07–22, også vinterbading er omtalt. Dette er tilgang til området, ikkje oppdatert badevannskontroll, isstatus eller stadfesting av at det er trygt å bade.";
 const notes=[note,"Toalettene har kortere vinteråpning kl. 07–16. Badevakter er kun oppgitt i skolens sommerferie kl. 12–20. Kommunen fraråder bading i minst ett døgn etter kraftig regn og ved overskridelser av badevannskriterier. Sjekk gjeldende råd; vannkvaliteten er klassifisert som dårlig over de siste fire årene."];
 return {hours:[{kind:"swim",label:"Sørenga sjøbad – tilgang til området",facilityOnly:true,source,validFrom:from,validTo:sorenga160.through,notes,
 week:Array.from({length:7},()=>[{start:420,end:1320,note}])}],exceptions:[]};
}
export function parseSorenga160(html,source,id){prove(sorenga160,html,source,id);return sorenga160Programme(source);}
function site(r,f,s){
 return f?.id===r.id&&f.directory===r.directory&&f.sections.length===1&&f.sections[0]===s&&s.id===r.id&&s.website===r.website&&s.outdoorStatusRequired===true&&!s.reservationOnly&&!s.nonPublicAccess&&!s.statusRequired&&
 matchesNordicReviewPin(f,s,r.destination)&&same(s.location??null,r.location)&&!s.notices?.length&&!s.holidays?.length&&!s.sources.specialHours;
}
function dyreMatches(f,s,at){
 const r=dyrepark160;
 return active(r,at)&&site(r,f,s)&&(!s.closure&&!s.sources.status||
 same(s.closure,dyrepark160Closure())&&s.sources.status?.url===r.url&&Number.isFinite(Date.parse(s.sources.status.checkedAt))&&Date.parse(s.sources.status.checkedAt)<=at);
}
function sorengaMatches(f,s,at){
 const r=sorenga160,source=s.sources?.hours;
 if(!active(r,at)||!site(r,f,s)||s.closure||s.exceptions?.length||s.sources.hoursSupplement||s.sources.status)return false;
 if(!source?.checkedAt&&source?.url===r.website&&!s.hours.length)return true;
 return source?.url===r.url&&Number.isFinite(Date.parse(source.checkedAt))&&Date.parse(source.checkedAt)<=at&&same(s.hours,sorenga160Programme(source).hours);
}
export function norwegianOutdoor160Route(f,now){
 const at=now.getTime(),s=f.sections[0];
 if(f.id===dyrepark160.id&&dyreMatches(f,s,at))return {id:f.id,url:()=>dyrepark160.url,through:dyrepark160.through,statusOnly:true,parse:parseDyrepark160,matches:(f,s)=>dyreMatches(f,s,at)};
 if(f.id===sorenga160.id&&sorengaMatches(f,s,at))return {id:f.id,url:()=>sorenga160.url,through:sorenga160.through,parse:parseSorenga160,matches:(f,s)=>sorengaMatches(f,s,at)};
}
export function applyOutdoor160Receipt(candidate,reviewedSeed,at){
 const t=Date.parse(at);
 if(candidate.market!=="no"||reviewedSeed?.market!=="no"||!Number.isFinite(t))return false;
 let changed=false;
 for(const r of [dyrepark160,sorenga160]){
  const age=t-Date.parse(r.checkedAt);if(age<0||age>3*3600000||!active(r,t))continue;
  const f=candidate.facilities.find(x=>x.id===r.id),seed=reviewedSeed.facilities.find(x=>x.id===r.id);if(!f||!seed)continue;
  const s=f.sections[0],source={url:r.url,checkedAt:r.checkedAt};
  if(r===dyrepark160){
   if(!dyreMatches(f,s,t)||!dyreMatches(seed,seed.sections[0],t)||s.closure||s.sources.status)continue;
   s.closure=dyrepark160Closure();s.sources.status=source;changed=true;
  }else{
   if(!sorengaMatches(f,s,t)||!sorengaMatches(seed,seed.sections[0],t)||s.hours.length||s.sources.hours.checkedAt)continue;
   s.hours=sorenga160Programme(source).hours;s.sources.hours=source;changed=true;
  }
 }
 return changed;
}
