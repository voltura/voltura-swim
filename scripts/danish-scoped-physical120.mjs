import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const checkedAt="2027-01-01T20:28:00Z";
const rows=[
{"sectionId":"dk-amazing-space-angleterre","pages":[["https://www.dangleterre.com/en/wellness-1","59b94f1596e8e7a7a707bbf04bab5abf84eeb1e464a8d7b6d5615b6270ab6877"],["https://amazing-space.dk/hotel-dangleterre/","403510bb88c67a6973e6a972b446fa1aa20e16b3456b907988bbc5a8f7a3c903"],["https://www.visitcopenhagen.com/copenhagen/planning/amazing-space-at-hotel-dangleterre-gdk777066","9278059fd5cb6093f9d9d703e7ac064bf72e7cdbcef97271ab1e0fd91e22ab77"]],"destination":["Amazing Space Hotel d’Angleterre","Amazing Space","101","Amazing Space Hotel d’Angleterre","Hovedvagtsgade 3, 1103 København K","indoor",true],"website":"https://amazing-space.dk/hotel-dangleterre/","poolNames":["Indendørs pool"],"url":"https://www.dangleterre.com/en/wellness-1","validTo":"2027-06-30","amenities":{"hotTub":"Den særskilte spaoperatørs komplette facilitetsoversigt og hotellets egen oversigt dokumenterer samme ene 10 × 12 m pool, sauna, dampbad og andre særskilte spafaciliteter; Destination København bekræfter stedet."},"amenityGuidance":{"hotTub":"I Amazing Space på Hotel d’Angleterres gennemgåede, behandlingsknyttede almindelige spa er der én swimmingpool, men ikke et særskilt varmt boblebad. Dette gælder spaområdet, ikke hotelværelser eller andre private faciliteter. Tjek behandlingsbooking og adgang hos stedet."},"absent":["hotTub"]}
];
// Exact composite proofs bind the complete ordinary physical scope, and do
// not infer absence from an incomplete list. Access evidence is scoped.
export const scopedPhysical120Tuples=Object.fromEntries(rows.map(r=>[r.sectionId,r.pages.map(p=>p[1])]));
export const danishScopedPhysical120Reviews=rows.map(r=>({sectionId:r.sectionId,website:r.website,destination:r.destination,poolNames:r.poolNames,url:r.url,absent:r.absent,amenities:r.amenities,amenityGuidance:r.amenityGuidance,checkedAt,digest:hash(JSON.stringify(scopedPhysical120Tuples[r.sectionId])),danishScopedPhysical120ValidTo:r.validTo,until:r.validTo+"T22:00:00Z"}));
async function checkedPage(rule,fetchImpl){
 const [url,digest,anchors]=rule,html=await fetchNordicSource(url,{fetchImpl,retries:0}),p=nordicPageFingerprint(html,url);
 let actual=p.digest;
 if(anchors){const [a,z]=anchors,i=p.text.indexOf(a),j=p.text.indexOf(z,i);if(i<0||j<=i||p.text.lastIndexOf(a)!==i)throw Error("Changed exact physical scope "+url);actual=hash(p.text.slice(i,j+z.length));}
 if(actual!==digest)throw Error("Changed exact physical page "+url);
 return html;
}
export async function readDanishPhysical120(sectionId,url,fetchImpl=fetch){
 const r=rows.find(d=>d.sectionId===sectionId&&d.url===url);if(!r)throw Error("Wrong physical source");
 const d=[];for(const page of r.pages){await checkedPage(page,fetchImpl);d.push(page[1]);}return Buffer.from(JSON.stringify(d));
}
export const danishScopedPhysical120Readers=new Map(danishScopedPhysical120Reviews.map(r=>[r.sectionId,(url,fetchImpl)=>readDanishPhysical120(r.sectionId,url,fetchImpl)]));
export function recordDanishScopedPhysical120(section,review,source){
 const r=danishScopedPhysical120Reviews.find(x=>x.sectionId===section.id);
 if(!r||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||(section.address??null)!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 let changed=false;for(const key of Object.keys(r.amenities)){const current=section.amenities[key];if(current?.source||current?.available!=null)continue;section.amenities[key]={available:!r.absent.includes(key),source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishScopedPhysical120ValidTo,guidance:r.amenityGuidance[key]};changed=true;}return changed;
}
