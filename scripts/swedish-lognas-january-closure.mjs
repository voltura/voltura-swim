import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export const lognasJanuaryClosureRule={
 id:"lognas-gard-spa",name:"Lögnäs Gård Spa",operator:"Lögnäs Gård",code:"1381",address:"Lögnäsvägen 62",
 website:"https://www.lognasgard.se/spa/dagspa",url:"https://www.lognasgard.se/",
 canonical:"https://lognasgard.se/",title:"Hotell & spa i Halland | Lögnäs Gård",
 heading:"Hotell & spa i Halland mellan Laholm & Båstad",noticeHeading:"Öppettider under januari",
 proof:["Vi stänger den 10 januari 2027 kl. 14.00 för underhåll och uppfräschning av vår fina gård.",
  "Den 29 januari slår vi åter upp dörrarna och ser fram emot att välkomna er till ett nytt härligt år på Lögnäs Gård!"],
 // Direct public owner announcement verified 2027-01-01. The verbatim
 // operating cutoff is a cap, not a new arrival or spa booking interval.
 checkedAt:"2027-01-01T19:03:34.899Z",
 from:"2027-01-11",to:"2027-01-28",shortDay:"2027-01-10",cap:840,
 closureText:"Hela gården, inklusive spa, stängs för underhåll från 10 januari 2027 kl. 14.00. Stängt 11–28 januari; planerad återöppning 29 januari utan angiven öppningstid.",
 shortText:"Hela gården stänger kl. 14.00 den 10 januari för underhåll. Kontrollera tillgång till ett bokat spapass före besöket."
};
const r=lognasJanuaryClosureRule;
const canonText=value=>value.normalize("NFC").replace(/\s+/gu," ").trim();
export function verifyLognasJanuaryClosure(html){
 let article;
 try{article=nordicPageFingerprint(html,r.url);}catch{return false;}
 if(article.canonical!==r.canonical||article.title!==r.title||article.headings.length!==1||
    article.headings[0]!==r.heading||!r.proof.every(p=>article.text.includes(p)))return false;
 const $=load(html);
 $("script,style,noscript,template,nav,footer,header,[hidden],[inert],[aria-hidden=true i]").remove();
 $("[style]").filter((_,n)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(n).attr("style"))).remove();
 const h=$("h2,h3,h4").filter((_,n)=>canonText($(n).text())===r.noticeHeading);
 if(h.length!==1)return false;
 const scope=h.parents("div,section,article").filter((_,n)=>r.proof.every(p=>$(n).find("p").toArray().filter(row=>canonText($(row).text())===p).length===1)).first();
 return scope.length===1;
}
const fits=(f,s)=>f?.id===r.id&&f.name===r.name&&f.operator===r.operator&&f.municipalityCode===r.code&&f.sections.length===1&&
 s?.id===r.id&&s.name===r.name&&s.address===r.address&&s.environment==="mixed"&&s.reservationOnly===true&&s.website===r.website;
const closure={from:r.from,to:r.to,url:r.url,text:r.closureText};
const shortNotice={from:r.shortDay,to:r.shortDay,url:r.url,text:r.shortText};
const shortException={from:r.shortDay,to:r.shortDay,cap:r.cap};
const ownClosure=c=>c?.url===closure.url&&c.from===closure.from&&c.to===closure.to&&c.text===closure.text;
const ownNotice=n=>n?.url===shortNotice.url&&n.from===shortNotice.from&&n.to===shortNotice.to&&n.text===shortNotice.text;
const ownException=e=>e?.from===shortException.from&&e.to===shortException.to&&e.cap===shortException.cap&&
 Object.keys(e).length===3;
const timestamp=at=>Number.isFinite(Date.parse(at))&&Date.parse(at)>=Date.parse(r.checkedAt);
function conflicting(s){
 return s&&(s.closure&&!ownClosure(s.closure)||s.sources?.status&&s.sources.status.url!==r.url||
  (s.exceptions??[]).some(e=>e.from<=r.to&&e.to>=r.from&&e.intervals?.length)||
  (s.holidays??[]).some(e=>e.date>=r.from&&e.date<=r.to&&e.intervals?.length)||
  (s.hours??[]).some(h=>h.bookingSlots&&h.validFrom>=r.from&&h.validTo<=r.to&&h.week.some(d=>d?.length)));
}
export async function refreshLognasJanuaryClosure(facilities,previous,fetchOfficial,trySource,stamp,today){
 if(!timestamp(stamp)||today<r.checkedAt.slice(0,10))return false;
 const f=facilities.find(f=>f.id===r.id),s=f?.sections[0];
 if(!fits(f,s))return false;
 const prior=previous?.get(s.id);
 const remove=()=>{
  let changed=false;
  if(ownClosure(s.closure)){
   delete s.closure;
   changed=true;
  }
  if((ownedHere||ownClosure(prior?.closure))&&s.sources?.status?.url===r.url){delete s.sources.status;changed=true;}
  if(s.notices?.some(ownNotice)){s.notices=s.notices.filter(n=>!ownNotice(n));changed=true;}
  // Only recognize the cap as ours when its accompanying sourced notice
  // or prior finite closure establishes ownership. An independent cap
  // with the same time and date must not be deleted on its own.
  if((ownClosure(prior?.closure)||ownedHere)&&s.exceptions?.some(ownException)){
   s.exceptions=s.exceptions.filter(e=>!ownException(e));changed=true;
  }
  return changed;
 };
 const ownedHere=ownClosure(s.closure)||s.notices?.some(ownNotice);
 if(today>r.to||conflicting(s)||fits(f,prior)&&conflicting(prior))return remove();
 const previousStamp=[s,prior].filter(item=>fits(f,item)&&ownClosure(item.closure)&&item.sources?.status?.url===r.url)
  .map(item=>item.sources.status.checkedAt).filter(at=>timestamp(at)&&Date.parse(at)<=Date.parse(stamp)).sort().at(-1);
 let at=previousStamp??r.checkedAt;
 // Refresh at most daily in a normal collector. A transport outage keeps
 // the exact previously observed date, never a new timestamp. A readable
 // changed announcement is not treated as an unchanged operating plan.
 if(!previousStamp||Date.parse(stamp)-Date.parse(at)>=23*60*60_000){
  let mismatch=false;
  const confirmed=await trySource(r.url,async()=>{
   if(verifyLognasJanuaryClosure(await fetchOfficial(r.url)))return true;
   mismatch=true;throw Error("Changed Lögnäs Gård January maintenance notice; review the new announcement");
  });
  if(mismatch)return remove();
  if(confirmed===true)at=stamp;
 }
 s.closure={...closure};
 s.sources??={};s.sources.status={url:r.url,checkedAt:at};
 if(today<=r.shortDay){
  s.notices=[...(s.notices??[]).filter(n=>!ownNotice(n)),{...shortNotice}];
  if(!s.exceptions?.some(ownException))s.exceptions=[...(s.exceptions??[]),{...shortException}];
 }else{
  s.notices=(s.notices??[]).filter(n=>!ownNotice(n));
  if(ownedHere||ownClosure(prior?.closure))s.exceptions=(s.exceptions??[]).filter(e=>!ownException(e));
 }
 return true;
}
