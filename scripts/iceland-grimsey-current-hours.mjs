import {isDeepStrictEqual} from "node:util";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {parseAkureyriPool} from "./akureyri-pool-hours.mjs";
import {regularHours,unconfirmedExceptions} from "./iceland-pool-hours-shared.mjs";
import {assertVisibleIcelandHoursDocument} from "./iceland-operating-notices.mjs";
const id="is-sundlaugin-i-grimsey",slug="sundlaugin-i-grimsey",name="Sundlaugin í Grímsey";
const old="https://www.akureyri.is/grimsey/afthreying/sundlaug";
export const grimseyCurrentUrl="https://www.akureyri.is/ithrottir/sundlaugar/sundlaugin-i-grimsey";
export const grimseyInventoryUrl="https://www.akureyri.is/ithrottir/ithrottastarf/ithrottamannvirki";
// The legacy island source has a dated October 2025 temporary closure.
// A newer municipal official timetable (updated September 2026) and
// December 2026 public sports inventory independently corroborate operation.
// Island English dated September2025 also independently corroborates
// winter weekdays17–18:15, but summer differs from the newer municipal
// generic page; only the currently corroborated winter edition is used.
export const grimseyCurrentProof={
 main:"91095e769112333151e7184e9c7e21137c9ec34441f88bcb9f4ff40e5c68f6a9",
 inventory:"b0f1642d77f47c2667234f38aa4b49d707c10f9128cc9544565fa42cc9167f63",
 checkedAt:"2027-01-01T12:50:50.050Z",
};
// Actual primary observed 12:50:49.486Z, inventory12:50:49.808Z;
// https://www.akureyri.is/grimsey-en/activities/swimming-pool observed
// 12:50:50.050Z digest08b5df9978322fbbbe94bfba8fe16a348826397a5762299be60d8a467a2631ed.
const from="2027-01-01",through="2027-01-31";
const week=Array.from({length:7},(_,i)=>i<5?[{start:1020,end:1095}]:[]);
const notes=["Vetraropnun samkvæmt núverandi vef Akureyrarbæjar. Annar opnunartími kann að gilda á hátíðum og almennum frídögum; sjá auglýsingar í búðinni í Grímsey."];
const programme=source=>({hours:[{...regularHours("Vetraropnun","swim",structuredClone(week),from,through,source),notes:[...notes]}],exceptions:unconfirmedExceptions(["2027-01-01"])});
const exactIdentity=(f,s)=>f?.id===id&&f.name===name&&f.operator===""&&f.municipalityCode==="6000"&&f.sections.length===1&&f.sections[0]===s&&
 s.id===id&&s.name===name&&s.website===old&&s.environment==="indoor"&&s.address==="Vallargötu, 611 Grímsey"&&
 isDeepStrictEqual(s.location,[66.5374414,-18.00951])&&
 !f.upcoming&&!s.reservationOnly&&!s.memberSwimming&&!s.nonPublicAccess&&!s.closure;
const identity=(f,s)=>exactIdentity(f,s)&&s.sources?.facts?.url==="https://laug.is/laug/sundlaugin-i-grimsey";
// The historical reviewed pilot names the same precise municipal page in
// facts. Permit that exact seed in the reviewed overlay only, not the live
// programme route; no broader alias or location tolerance.
const reviewedDestination=(f,s)=>exactIdentity(f,s)&&
 (s.sources?.facts?.url==="https://laug.is/laug/sundlaugin-i-grimsey"||
  (s.sources?.facts?.url===grimseyCurrentUrl&&s.sources.facts.checkedAt==="2026-12-08T00:00:00.000Z"));
function ownPrevious(s,source){
 const prior=s.sources?.hours;
 if(!prior||s.closure||s.holidays?.length||s.sources?.hoursSupplement||s.sources?.specialHours||s.sources?.hoursExceptions)return false;
 if(prior.url===old&&!prior.checkedAt&&!s.hours.length&&!s.exceptions.length)return true;
 if(prior.url!==grimseyCurrentUrl||!Number.isFinite(Date.parse(prior.checkedAt))||Date.parse(prior.checkedAt)>Date.parse(source.checkedAt))return false;
 const expected=programme(prior);return isDeepStrictEqual(s.hours,expected.hours)&&isDeepStrictEqual(s.exceptions,expected.exceptions);
}
export function grimseyCurrentRoute(proofs=grimseyCurrentProof){return {
 slug,url:grimseyCurrentUrl,extraUrl:grimseyInventoryUrl,through,destination:identity,reviewedDestination,owns:ownPrevious,
 parse(html,source,requested,inventory){
  if(requested!==slug||source.url!==grimseyCurrentUrl||Date.parse(source.checkedAt)<Date.parse(grimseyCurrentProof.checkedAt))throw Error("Unreviewed Grímsey destination or date");
  const a=nordicPageFingerprint(assertVisibleIcelandHoursDocument(html),grimseyCurrentUrl),b=nordicPageFingerprint(inventory,grimseyInventoryUrl);
  if(a.digest!==proofs.main||b.digest!==proofs.inventory||a.title!=="Sundlaugin í Grímsey - Akureyrarbær"||
    !a.text.includes("Vallargötu 611 Grímsey")||!a.text.includes("Opnunartími: Alla virka daga 17.00-18.15 Lokað um helgar")||
    !b.text.includes("Sundlaug Grímseyjar (1989) Sundlaugin er 12,5x6 metrar innanhús laug, með heitum potti. Notkun: Skólasund og almenningur.")||!b.text.includes("Síðast uppfært 15. desember 2026"))throw Error("Grímsey municipal operating evidence changed");
  parseAkureyriPool(html,source,slug); // same strict original visible timetable layout
  return programme(source);
 },
};}
// First publication is from the actual current independently reviewed proof,
// never the build time. Live renewal must re-read exact current pages.
export function applyReviewedGrimseyProgramme(c,checkedAt){
 if(c.market!=="is"||Date.parse(checkedAt)<Date.parse(grimseyCurrentProof.checkedAt)||Date.parse(checkedAt)-Date.parse(grimseyCurrentProof.checkedAt)>86_400_000)return false;
 const f=c.facilities.find(i=>i.id===id),s=f?.sections[0],source={url:grimseyCurrentUrl,checkedAt:grimseyCurrentProof.checkedAt};
 if(!identity(f,s)||s.sources.hours?.url!==old||!ownPrevious(s,source))return false;
 const next=programme(source);Object.assign(s,{...next,sources:{...s.sources,hours:source}});return true;
}
