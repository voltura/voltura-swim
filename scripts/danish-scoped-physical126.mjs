import {load} from "cheerio";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const checkedAt="2027-01-01T22:38:00Z";
const rows=[
 {
  "sectionId": "dk-haderslev-svoemmehal",
  "website": "https://www.haderslevic.dk/faciliteter/haderslev-svoemmehal",
  "destination": [
   "Haderslev Svømmehal",
   "Haderslev Idrætscenter",
   "510",
   "Haderslev Svømmehal",
   "Clausensvej 1, 6100 Haderslev",
   "indoor",
   false
  ],
  "poolNames": [
   "25 m bassin"
  ],
  "url": "https://vojens.dk/wp-content/uploads/2022/06/Baggrundsrapport_behovs-og-potentialeanalyse_Haderslev-Kommune_marts2022.pdf",
  "validTo": "2027-06-30",
  "pages": [
   [
    "https://www.haderslevic.dk/faciliteter/haderslev-svoemmehal",
    "ac8a48ce58ad9fdf20bbab41e4ebdc89e7b127ca9a87f27b06dc498a4e4b25af"
   ],
   [
    "https://www.haderslevic.dk/media/d1cnnojj/svoemmehal.jpg?width=800&height=530&v=1dad6ac3f8e72b0",
    "a8f586c13674fb81c802965338229405f60e3a3e0f2ed8b60a14bb4f9603fb0d",
    null,
    "image/jpeg",
    211149,
    "https://www.haderslevic.dk/faciliteter/haderslev-svoemmehal"
   ],
   [
    "https://vojens.dk/wp-content/uploads/2022/06/Baggrundsrapport_behovs-og-potentialeanalyse_Haderslev-Kommune_marts2022.pdf",
    "ba61790fc4bc717bd1a940555cfe310c00e38c1fd98a9aaa9c72274c4fbcef2c",
    null,
    "pdf",
    3138424
   ]
  ],
  "amenities": {
   "sauna": "Den kommunalt bestilte tekniske gennemgang af det konkrete eksisterende bad fra marts 2022 dokumenterer en lille renoveret finsk sauna i hvert omklædningsrum (s. 72). Operatørens aktuelle side bekræfter samme svømmehal, fire 25-meterbaner og indgang fra sydsiden.",
   "hotTub": "Den tekniske gennemgang af den eksisterende svømmehal (s. 42, 71–72) dokumenterer et enkelt 25 × 10 m bassin og samtlige tilknyttede faciliteter. Den aktuelle operatørs beskrivelse og billede bekræfter det samme almindelige bassin. Rapportens forslag om yderligere spa er ikke et eksisterende anlæg.",
   "divingTower": "Kommunens tekniske gennemgang af det eksisterende bassin (s. 71) angiver en 1-meter vippe, ikke et fast udspringstårn. Operatørens aktuelle billede af det samme enkeltbassin bekræfter den fysiske svømmehal og vippen."
  },
  "amenityGuidance": {
   "sauna": "I den dokumenterede svømmehal på Clausensvej 1 var der ifølge den kommunale tekniske gennemgang fra 2022 en finsk sauna i hvert omklædningsrum. Spørg operatøren om saunaernes aktuelle drift, adgang og eventuelt tillæg; oplysningerne om saunaer på idrætscentrets andre adresser gælder ikke her.",
   "hotTub": "Den almindelige eksisterende svømmehal på Clausensvej 1 har i den dokumenterede enkeltbassinsindretning ikke et særskilt varmt boblebad. Den kommunale rapport beskriver et muligt spa-tilbyggeri som et forslag; ikke et eksisterende anlæg. Ingen påstand om andre adresser eller fremtidige projekter.",
   "divingTower": "I den dokumenterede enkeltbassin-svømmehal på Clausensvej 1 er der en vippe, men ikke et særskilt fast udspringstårn. Spørg personalet om aktuelle regler og drift af vippen; der er ikke taget stilling til sikkerhed ved udspring."
  },
  "absent": [
   "hotTub",
   "divingTower"
  ]
 }
];
// Exact composite proofs bind the complete ordinary physical scope, and do
// not infer absence from an incomplete list. Access evidence is scoped.
export const scopedPhysical126Tuples=Object.fromEntries(rows.map(r=>[r.sectionId,r.pages.map(p=>p[1])]));
export const danishScopedPhysical126Reviews=rows.map(r=>({sectionId:r.sectionId,...(r.facilityId&&{facilityId:r.facilityId}),website:r.website,destination:r.destination,poolNames:r.poolNames,url:r.url,absent:r.absent,amenities:r.amenities,amenityGuidance:r.amenityGuidance,checkedAt:r.checkedAt??checkedAt,digest:hash(JSON.stringify(scopedPhysical126Tuples[r.sectionId])),danishScopedPhysical126ValidTo:r.validTo,until:r.validTo+"T22:00:00Z"}));
export function exactPhysical126PhotoLink(html,owner,url){
 const $=load(html);let linked=false;
 $("img,source").each((_,e)=>{for(const attr of ["src","srcset","data-src","data-srcset"]){const v=$(e).attr(attr);if(!v)continue;const candidate=v.split(/\s+/)[0].replace(/\)$/,"");try{if(new URL(candidate,owner).href===url)linked=true;}catch{}}});
 return linked;
}
async function checkedPage(rule,fetchImpl,prior){
 const [url,digest,anchors,type,size,owner]=rule;
 if(type?.startsWith("image/")){const html=prior.get(owner);if(typeof html!=="string")throw Error("Missing exact image owner");if(!exactPhysical126PhotoLink(html,owner,url))throw Error("Changed exact linked photo");const response=await fetchSourceResponse(url,{headers:{accept:type},signal:AbortSignal.timeout(16000)},fetchImpl);if(response.status!==200||response.url!==url||response.headers.has("refresh")||(response.headers.get("content-type")??"").split(";")[0]!==type){await response.body?.cancel();throw Error("Wrong exact photo representation");}const bytes=await readSourceResponse(response,"bytes");if(bytes.length!==size||hash(bytes)!==digest)throw Error("Changed exact photo");return bytes;}
 if(type==="pdf"){const bytes=await readNordicVisitorDocument(url,fetchImpl);if(bytes.length!==size||hash(bytes)!==digest)throw Error("Changed exact physical document "+url);return bytes;}
 const html=await fetchNordicSource(url,{fetchImpl,retries:0});
 const p=nordicPageFingerprint(html,url);
 let actual=p.digest;
 if(anchors){const [a,z]=anchors,i=p.text.indexOf(a),j=p.text.indexOf(z,i);if(i<0||j<=i||p.text.lastIndexOf(a)!==i)throw Error("Changed exact physical scope "+url);actual=hash(p.text.slice(i,j+z.length));}
 if(actual!==digest)throw Error("Changed exact physical page "+url);
 return html;
}
export async function readDanishPhysical126(sectionId,url,fetchImpl=fetch){
 const r=rows.find(d=>d.sectionId===sectionId&&d.url===url);if(!r)throw Error("Wrong physical source");
 const d=[],prior=new Map();for(const page of r.pages){prior.set(page[0],await checkedPage(page,fetchImpl,prior));d.push(page[1]);}return Buffer.from(JSON.stringify(d));
}
export const danishScopedPhysical126Readers=new Map(danishScopedPhysical126Reviews.map(r=>[r.sectionId,(url,fetchImpl)=>readDanishPhysical126(r.sectionId,url,fetchImpl)]));
export function recordDanishScopedPhysical126(section,review,source){
 const r=danishScopedPhysical126Reviews.find(x=>x.sectionId===section.id);
 const exactAddress=section.address===r?.destination[4];
 if(!r||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||!exactAddress||!(section.website===r.website)||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 let changed=false;for(const key of Object.keys(r.amenities)){const current=section.amenities[key];if(current?.source||current?.available!=null)continue;section.amenities[key]={available:!r.absent.includes(key),source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishScopedPhysical126ValidTo,guidance:r.amenityGuidance[key]};changed=true;}return changed;
}
