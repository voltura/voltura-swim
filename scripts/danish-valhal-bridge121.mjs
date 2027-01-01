import {createHash} from "node:crypto";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {load} from "cheerio";
const hash=x=>createHash("sha256").update(x).digest("hex");
const faq="https://www.badeforeninghavet.dk/faq-2/";
const article="https://www.vallensbaek.dk/nyheder/2025/jun/valhal-havnebad-lukket-paa-tirsdag";
const photo="https://cdn.vallensbaek.dk/vallensbaekkommune/Media/638862600480106445/Valhal%20badebro.jpg?crop=194%2c114%2c1003%2c564&width=960";
const faqDigest="031a04eed5b039e4c6a0031c9a73aa4f0ff9cf851db4dca05ffc49aff2b0be31";
const articleDigest="a415b8d025929d8ef76817497882aafeb6ea109045b5dde69f3cc66a9f9ca967";
const photoDigest="a6e02ca64f65ca098d5b49cc6d7f3970d9c97537b4aa866b943044a474d60625";
export const valhal121Tuple=[faqDigest,articleDigest,photoDigest];
const proof="Foreningens nuværende FAQ oplyser, at der ikke er planer om håndlister på adgangsbroen; kommunens foto fra juni 2025 viser den brede træbro uden håndlister.";
export const danishValhalBridge121Review={sectionId:"dk-valhal-havbad",website:"https://vandogidraetsby.vallensbaek.dk/valhal/faciliteter",destination:["Valhal havbad","Vallensbæk Kommune","187","Valhal havbad","Vallensbæk Strandpark, 2665 Vallensbæk Strand","outdoor",false],url:faq,checkedAt:"2027-01-01T20:40:00Z",until:"2027-06-30T22:00:00Z",valhalBridge121:true,digest:hash(JSON.stringify(valhal121Tuple)),visitProof:proof,visitLinkTitle:"Adgangsbro – foreningens FAQ",supplementalVisit:{prior:undefined,priorNotes:["Det udendørs havbassin er gratis og åbent hele året. Klubhusets sauna kræver medlemskab."],proof,note:"Adgangsbroen til havbadet er en lang træbro. Kommunens foto fra juni 2025 viser broen uden håndlister, og foreningens aktuelle FAQ angiver ingen planer om håndlister. Vær opmærksom på dette ved behov for støtte; broen saltes ifølge foreningen ikke om vinteren. Det gælder adgangsbroen, ikke badestigen eller øvrige adgangsforhold."}};
export async function readValhalBridge121(url,fetchImpl=fetch){
 if(url!==faq)throw Error("Wrong Valhal FAQ");
 const a=await fetchNordicSource(faq,{fetchImpl,retries:0});
 if(nordicPageFingerprint(a,faq).digest!==faqDigest)throw Error("Changed Valhal FAQ");
 const b=await fetchNordicSource(article,{fetchImpl,retries:0});
 if(nordicPageFingerprint(b,article).digest!==articleDigest)throw Error("Changed Valhal article");
 const $=load(b);let linked=false;
 $("img").each((_,e)=>{for(const attr of ["src","srcset","data-src","data-srcset"]){const v=$(e).attr(attr);if(v?.includes(photo))linked=true;}});
 if(!linked)throw Error("Changed exact Valhal photo link");
 const response=await fetchSourceResponse(photo,{headers:{accept:"image/webp"},signal:AbortSignal.timeout(16000)},fetchImpl);
 if(response.status!==200||response.url!==photo||response.headers.has("refresh")||!/^image\/webp\b/iu.test(response.headers.get("content-type")??"")){await response.body?.cancel();throw Error("Wrong Valhal photo representation");}
 const bytes=await readSourceResponse(response,"bytes");
 if(bytes.length!==100892||hash(bytes)!==photoDigest)throw Error("Changed Valhal photo");
 return Buffer.from(JSON.stringify(valhal121Tuple));
}
