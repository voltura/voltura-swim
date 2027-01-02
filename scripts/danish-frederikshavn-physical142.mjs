import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Current exact four public pools and Relax inventory independently corroborated.
const row={
 "sectionId": "dk-frederikshavn-svoemmehal",
 "website": "https://svommehal.frederikshavn.dk/",
 "destination": [
  "Frederikshavn Svømmehal",
  "",
  "813",
  "Frederikshavn Svømmehal",
  "Parallelvej 8, 9900 Frederikshavn",
  "indoor",
  false
 ],
 "poolNames": [
  "25 m bassin",
  "Øvebassin",
  "Morskabsbassin",
  "Børnebassin"
 ],
 "url": "https://frederikshavn.dk/media/s3tfs412/tilgaengelighed-for-alle-pdfpdf.pdf",
 "checkedAt": "2027-01-02T05:41:12Z",
 "validTo": "2027-06-30",
 "pages": [
  [
   "https://svommehal.frederikshavn.dk/svoemmehal/",
   "d26ad135f63a08f774542d47036c566534f7dfac0218ea98e1a03f300953a0e8"
  ],
  [
   "https://svommehal.frederikshavn.dk/relax/",
   "593edc859fe961682f7a8f7b315c1c80aac74e360b4d3fd1210bf39ec5cfdede"
  ],
  [
   "https://www.visitdenmark.dk/danmark/explore/frederikshavn-svoemmehal-svoemning-wellness-og-fitness-gdk1082921",
   "17662fb3ee1cd5de9c8d3b631ea32f1a7c8be2e729b14ea978e56abec3434148"
  ]
 ],
 "pdf": [
  "https://frederikshavn.dk/media/s3tfs412/tilgaengelighed-for-alle-pdfpdf.pdf",
  979057,
  "36e8b980a0b1cc98ef3d0960c16d2400ba638eda8b8725aab1e77bd94fcdbfb8"
 ],
 "amenities": {
  "hotTub": "Den aktuelle samlede svømmehalsoversigt angiver fire bassiner; Relax-oversigten beskriver desuden saunaer, dampbad og koldtvandskar. Den uafhængige kommunale tilgængelighedsguide (s. 24) dokumenterer de samme fire bassiner med integreret vand- og luftmassage og wellnessafdeling med koldtvandskar. VisitDenmark bekræfter de fire navngivne bassiner og integreret massage."
 },
 "amenityGuidance": {
  "hotTub": "I Frederikshavn Svømmehals dokumenterede almindelige bassiner og Relax-område på Parallelvej 8 findes ikke et særskilt varmt spabad. Øvebassinet har integreret massagebænk, morskabsbassinet har massagedyser, og Relax har et koldtvandskar. Det er ikke en vurdering af dagens drift."
 },
 "absent": [
  "hotTub"
 ]
};
export const scopedFrederikshavn142Tuples={[row.sectionId]:[...row.pages.map(p=>p[1]),row.pdf[2]]};
export const danishFrederikshavn142Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedFrederikshavn142Tuples[row.sectionId])),danishFrederikshavn142ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishFrederikshavn142(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 const b=await readNordicVisitorDocument(row.pdf[0],fetchImpl);
 if(b.length!==row.pdf[1]||hash(b)!==row.pdf[2])throw Error("Changed exact physical PDF");
 d.push(row.pdf[2]);
 return Buffer.from(JSON.stringify(d));
}
export const danishFrederikshavn142Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishFrederikshavn142(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedFrederikshavn142(section,review,source){
 const r=danishFrederikshavn142Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishFrederikshavn142ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
