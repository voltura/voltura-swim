import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
const hash=x=>createHash("sha256").update(x).digest("hex");
const website="https://haraldslund.com/";
const url="https://www.aalborgbibliotekerne.dk/haraldslund/planlaeg-dit-besog-pa-servicepunkt-haraldslund";
const sales="https://haraldslund.com/salgs-og-leveringsbetingelser/";
const destination=["Haraldslund Vand- og Kulturhus","Aalborg Kommune","851","Haraldslund Vand- og Kulturhus","Kastetvej 83, 9000 Aalborg","indoor",false];
const pages=[
 [url,"34219ac34e795dd97bddb17f12bea2341ed2e7a5aec371e418c2a294e5b699b3"],
 [sales,"2222ea766be9fccd6a925f4944a9f6bb1c9859e6a3df2efb31025b1f1553252e"]
];
export const haraldslundAccess136Tuple=pages.map(x=>x[1]);
export const haraldslundAccess136Review={
 sectionId:"dk-haraldslund-vand-og-kulturhus",website,destination,url,checkedAt:"2027-01-02T03:12:00Z",
 digest:hash(JSON.stringify(haraldslundAccess136Tuple)),haraldslundAccess136:true,
 until:"2027-06-30T22:00:00Z",validTo:"2027-06-30",
 visitProof:"Aalborg Bibliotekerne beskriver niveaufri adgang og automatiske skydedøre for enden af Haraldslunds bygning på Kastetvej 83, samt lift ved niveauforskellen ned til informationen. Operatørens aktuelle salgsbetingelser angiver at almindelige svømmebilletter sælges i denne information på samme adresse.",
 note:"Aalborg Bibliotekerne beskrev ved opslag 2. januar 2027 niveaufri indgang med automatiske skydedøre ved bygningens ende og lift ved niveauforskellen til Haraldslunds fælles information, hvor svømmebilletter sælges. Bibliotekerne oplyser også om et handicapvenligt gæstetoilet nær servicepunktet; lån nøgle i informationen. Dette gælder den fælles ankomst, ikke dokumentation for handicapomklædning, adgang til bassinkant eller hjælp til at komme i vandet. Kontakt svømmehallen om den nødvendige adgang og hjælp.",
 visitLinks:[{url,title:"Fælles ankomst og handicaptoilet – Aalborg Bibliotekerne"},{url:sales,title:"Svømmebilletter i informationen – Haraldslund"}]
};
export async function readHaraldslundAccess136(requested,fetchImpl=fetch){
 if(requested!==url)throw Error("Wrong Haraldslund access scope");
 const values=[];
 for(const [address,digest] of pages){
  const html=await fetchNordicSource(address,{fetchImpl,retries:0});
  if(reviewedArticleFingerprint(html,address).digest!==digest)throw Error("Changed exact Haraldslund access proof");
  values.push(digest);
 }
 return Buffer.from(JSON.stringify(values));
}
export function recordHaraldslundAccess136(section,review,source,evaluatedAt=source.checkedAt){
 const r=haraldslundAccess136Review;
 if(!isDeepStrictEqual(r,review)||source.url!==r.url||section.id!==r.sectionId||section.name!==destination[3]||
    section.address!==destination[4]||section.website!==website||section.environment!==destination[5]||Boolean(section.reservationOnly)!==destination[6]||
    !(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until))||
    !(Date.parse(evaluatedAt)>=Date.parse(r.checkedAt))||!(Date.parse(evaluatedAt)<Date.parse(r.until))||
    !Array.isArray(section.visit?.notes)||!Array.isArray(section.visit?.links))return false;
 let changed=false;
 if(!section.visit.notes.includes(r.note)){section.visit.notes.push(r.note);changed=true;}
 for(const link of r.visitLinks)if(!section.visit.links.some(x=>x.url===link.url)){section.visit.links.push({...link});changed=true;}
 return changed;
}
