import { isDeepStrictEqual as same } from "node:util";
import { createHash } from "node:crypto";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { readNordicVisitorDocument } from "./nordic-visitor-document.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const id="dk-glamsbjerg-friluftsbad",site="https://glamsbjergfritidscenter.dk/friluftsbadet/";
const municipal="https://www.assens.dk/fritid-og-oplevelser/find-fritidstilbud/svoemmehaller-og-friluftsbad";
export const glamsbjergBudgetPdf="https://via.ritzau.dk/files/13561442/15169256/542537/da";
const digest="9cbea5bd96bd6720a0fc907be8d072719904cc4c1d8664e747c8d7228c632429";
const reviewedAt="2026-12-31T14:13:35.811Z";
const pin=["Glamsbjerg Friluftsbad","Glamsbjerg Fritidscenter","420","Glamsbjerg Friluftsbad","Mågevej 7, 5620 Glamsbjerg","outdoor",false];
const prior={text:"Friluftsbadet holdt lukket i 2026. Følg fritidscentrets opdateringer om projektet og en eventuel genåbning.",url:site,from:"2026-12-07",ongoing:true};
const status={url:site,checkedAt:"2026-12-07T16:07:08.110Z"};
export const glamsbjergUpdatedClosure={
  text:"Friluftsbadet er fortsat lukket. Byrådets underskrevne budgetaftale for 2027–2030 afsætter midler til at fjerne de tekniske anlæg og klargøre arealet til anden anvendelse. En eventuel ny vinterbadefacilitet er kun et muligt borgerprojekt; ingen genåbning er bekræftet.",
  url:glamsbjergBudgetPdf,from:prior.from,ongoing:true};
// One-time correction, not a daily download of an immutable budget annex.
// Budget agreement page 2 was visually reviewed; the exact public PDF
// digest is pinned. No assertion that removal is already complete.
export function glamsbjergBudgetRoute(f,now){
 if(f.id!==id||+now<Date.parse(reviewedAt))return;
 const matches=(f,s)=>f.id===id&&f.sections.length===1&&f.sections[0]===s&&s.id===id&&
   s.website===site&&matchesNordicReviewPin(f,s,pin)&&same(s.location,[55.2791569,10.1076868])&&
   s.outdoorStatusRequired===true&&!f.upcoming&&!s.memberSwimming&&!s.reservationOnly&&!s.nonPublicAccess&&
   !s.hours.length&&!s.exceptions.length&&!s.holidays.length&&!s.notices?.length&&
   same(s.sources.hours,{url:site,checkedAt:""})&&!s.sources.hoursSupplement&&
   same(s.closure,prior)&&same(s.sources.status,status);
 return {id,url:glamsbjergBudgetPdf,matches,async collect({facility,section,source,fetchImpl}){
   if(!matches(facility,section)||source.url!==glamsbjergBudgetPdf||!(Date.parse(source.checkedAt)>=Date.parse(reviewedAt)))
     throw Error("Glamsbjerg closure ownership changed");
   const [owner,listing,bytes]=await Promise.all([
     fetchNordicSource(site,{fetchImpl}),fetchNordicSource(municipal,{fetchImpl}),
     readNordicVisitorDocument(glamsbjergBudgetPdf,fetchImpl,{label:"Assens budget agreement"})]);
   const a=reviewedArticleFingerprint(owner,site),b=reviewedArticleFingerprint(listing,municipal);
   if(a.digest!=="da60fe7d69bd324930ae328e09b2338ef2c6133419e83d2f90aca8c72fe40910"||
      !a.text.includes("Friluftsbadet er i øjeblikket sæsonlukket og vil derfor også holde lukket i 2026.")||
      b.digest!=="3aa70e3855ac3c4e000d38dbf65a3a2672c4847f07958f9ad0a965dd2c34770b"||
      !b.text.includes("Glamsbjerg Friluftsbad (Lukket i 2024) Mågevej 7")||
      createHash("sha256").update(bytes).digest("hex")!==digest)throw Error("Glamsbjerg closure or budget evidence changed");
   return {hours:[],closure:structuredClone(glamsbjergUpdatedClosure),identity:{name:pin[0],address:pin[4]}};
 }};
}
