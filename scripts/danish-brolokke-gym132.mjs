import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const website="https://brolokke.dk/ophold/dagsspa/";
const url="https://kontekst.dk/projekter/erhverv/137-brol-kke-spoa";
const destination=["Broløkke Spa & Wellness","Broløkke Herregård","482","Broløkke Spa & Wellness","Hedevejen 33, 5932 Humble","indoor",false];
const pages=[
 [website,"c59c77b43f3fb9f20d2d537969cba230427799fda9920dfb64e083cd4d0beff4"],
 [url,"14556e2f5c3efcf6810bf1f18cb1c6bb5cf629bc7364f6c13b415f3feed43446"],
 ["https://renover.dk/projekt/broloekke-herregaard-paa-langeland/","6b9b50adf034d3506a6b21c95963609471f97ad4e900ca84fa6a68c49eba0348"],
 ["https://brolokke.dk/nyheder/hvorfor-har-vi-bygget-broloekke-spa/","18d40a853144508b4a55717f3d20c6fcee5452c095c574890af44861f7a5d59d"]
];
export const brolokkeGym132Tuple=pages.map(x=>x[1]);
export const brolokkeGym132Review={
 sectionId:"dk-brolokke",website,destination,url,checkedAt:"2027-01-02T01:36:45Z",
 digest:hash(JSON.stringify(brolokkeGym132Tuple)),brolokkeGym132:true,validTo:"2027-06-30",until:"2027-06-30T22:00:00Z",
 absent:["gym"],
 amenities:{gym:"Broløkke beskriver de indendørs og udendørs gæstefaciliteter i den åbnede spa. Arkitekten beskriver den særskilte bygning som sammenhængende pool- og wellnessrum, med lounge, behandlingsrum og yogastudie på førstesalen; det afsluttede byggeri er selvstændigt dokumenteret i Renoverprisens 2026 projektbeskrivelse. Et særskilt motionsrum med træningsmaskiner hører ikke til den dokumenterede almindelige spa."},
 amenityGuidance:{gym:"Den dokumenterede særskilte dagspa har yogasal, men ikke et særskilt motionscenter med træningsudstyr i spaens gæsteområde. Ældre omtale af fitness før spaens åbning bekræfter ikke et motionscenter her. Dette gælder ikke eventuelle faciliteter andre steder på herregården. Yoga- og spatilbud bevares som særskilt aktivitet."}
};
export async function readBrolokkeGym132(requested,fetchImpl=fetch){
 if(requested!==url)throw Error("Wrong Broløkke spa scope");
 const proofs=[];
 for(const [address,digest] of pages){
   const html=await fetchNordicSource(address,{fetchImpl,retries:0});
   if(reviewedArticleFingerprint(html,address).digest!==digest)throw Error("Changed Broløkke spa building source "+address);
   proofs.push(digest);
 }
 return Buffer.from(JSON.stringify(proofs));
}
export function recordBrolokkeGym132(section,review,source,evaluatedAt=source.checkedAt){
 const r=brolokkeGym132Review;
 if(!isDeepStrictEqual(r,review)||source.url!==r.url||section.id!==r.sectionId||section.name!==destination[3]||
    section.address!==destination[4]||section.website!==website||section.environment!==destination[5]||Boolean(section.reservationOnly)!==destination[6]||
    !(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until))||
    !(Date.parse(evaluatedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!["Indendørs pool","Udendørs saltvandspool"].includes(p.name)))return false;
 if(section.amenities.gym?.source||section.amenities.gym?.available!=null)return false;
 section.amenities.gym={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.amenityGuidance.gym};
 return true;
}
