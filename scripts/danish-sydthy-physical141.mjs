import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Exact ordinary pool inventory, independently measured after the 2016 extension.
// The public warm and grotto basins retain integrated jets; the separate Kurbad
// has its own admission and is not included in this absence.
const row={
 sectionId:"dk-sydthy-svoemmebad",
 website:"https://www.sydthy-svbad.dk/",
 destination:["Sydthy Svømmebad","Sydthy Svømmebad","787","Sydthy Svømmebad","Idrætsvej 5, 7760 Hurup","indoor",false],
 poolNames:["Det store svømme- og springbassin","Varmtvandsbassin","Babybassin","Undervisnings-/børnebassin","Grottebassin","Koldtvandsbassin","Strandbredsbassin"],
 url:"https://www.idan.dk/media/t1cpx1kn/analyse-af-svoemmeanlaeg-i-thisted-kommune.pdf",
 checkedAt:"2027-01-02T05:11:33Z",
 validTo:"2027-05-31",
 pages:[
 ["https://www.sydthy-svbad.dk/","ece390b629210de28a1e8d7cfbf16f62ee81b4dfc27e9d55b938de00e3468f16"],
 ["https://www.sydthy-svbad.dk/faciliteter-sydthy-svoemmebad","18a951e2feaf9a52c50a54583dbfd18006675e13ce664d52fd5ab0ca9d2d19ad"],
 ["https://www.sydthy-svbad.dk/abningstider","462427c70e2ed5a1924e73fdcd0467f46547ab609f19288b02dfc7c30a88251a"],
 ["https://www.visitnordvestkysten.dk/nordvestkysten/planlaeg-din-tur/sydthy-svoemmebad-gdk606245","cedf620f4488e357537ca0b3e3425b042017ff1ed3b074e488e6a14fe0241e02"]
 ],
 pdf:["https://www.idan.dk/media/t1cpx1kn/analyse-af-svoemmeanlaeg-i-thisted-kommune.pdf",3228962,"33d9b5e96f767396c573e9aeae8827dc61545c5270b812293557e721aaa7d9ff"],
 amenities:{hotTub:"Den aktuelle samlede facilitetsbeskrivelse dokumenterer 25 m bassin, varmtvandsbassin med integrerede massagedyser, baby-, undervisnings-, grotte- og strandbredsbassin samt koldtvandsbassin ved dampbadet. Idrættens Analyseinstituts uafhængige komplette bassinopmåling fra 2022 (tabel 13, s. 62) efter den gennemførte 2016-udvidelse dokumenterer de samme seks varme og almindelige bassiner. VisitNordvestkysten bekræfter funktionerne i det almindelige svømmebad. Nyt vedligehold er annonceret i uge 26 i 2027."},
 amenityGuidance:{hotTub:"Sydthy Svømmebads dokumenterede almindelige bassiner på Idrætsvej 5 har ikke et særskilt varmt spabad. Varmtvandsbassinet har integrerede luftbobler og massagedyser, og grottebassinet har massagedyser; det separate Sydthy Kurbad har egne spafaciliteter og adgangsvilkår. Gælder eksisterende svømmebad før sommerens annoncerede vedligehold."},
 absent:["hotTub"]
};
export const scopedSydthy141Tuples={[row.sectionId]:[...row.pages.map(p=>p[1]),row.pdf[2]]};
export const danishSydthy141Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedSydthy141Tuples[row.sectionId])),danishSydthy141ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishSydthy141(sectionId,url,fetchImpl=fetch){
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
export const danishSydthy141Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishSydthy141(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedSydthy141(section,review,source){
 const r=danishSydthy141Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishSydthy141ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
