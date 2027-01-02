import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Current independent destination states the complete named swimming hall is
// one ordinary pool; its 2027 holiday page repeats the physical inventory.
// Municipal operator's December 17 notice reopens ordinary public swimming
// January 9. The 2022 independent report documents the council's explicit
// rejection of a separate warm-water pool proposal for the 2023 budget.
const row={
 sectionId:"dk-aeroe-svoemmehal",
 website:"https://www.aeroekommune.dk/mit-liv/kultur-og-fritidsliv/svoemmehal",
 destination:["Ærø Svømmehal","Ærø Kommune","492","Ærø Svømmehal","Markgade 1, 5960 Marstal","indoor",false],
 poolNames:["25 m bassin"],
 url:"https://www.visitaeroe.dk/aeroe/explore/svoemmehallen-gdk1089296",
 checkedAt:"2027-01-02T03:59:00Z",
 validTo:"2027-04-30",
 pages:[
 ["https://www.visitaeroe.dk/aeroe/explore/svoemmehallen-gdk1089296","a8f8a6ac8945b1ec5fe46c7b5e61414e92ad6345813dc96f63206f363bceb8c4"],
 ["https://www.visitaeroe.dk/aeroe/explore/ferieaabent-i-aeroe-svoemmehal-gdk1140605","1f5552a7837f60a82c5ebd7c307ad6e2e40b8077048100f51804d92a6dc53f98"],
 ["https://www.aeroekommune.dk/mit-liv/kultur-og-fritidsliv/svoemmehal","9342eec89eadc331201d768b266c2300b88183161cefffd593094cb2f77356e0"],
 ["https://www.aeroedagblad.dk/article/25-opgaver-skaaret-vaek-og-1-godkendt-32377","df299bcd4c664607a53141abc351b08282991d431e16c6d8f3af478242829992"]
 ],
 amenities:{hotTub:"Ærø Turist og Erhvervs aktuelle beskrivelse af hallen og ferieåbent 2027 identificerer begge ét stort bassin på Markgade 1. Kommunens aktuelle besøgsregler beskriver banebassinet og genåbning 9. januar. Ærø Dagblad dokumenterede i november 2022, at kommunalbestyrelsen afviste ønsket om særskilt varmtvandsbassin for budget 2023."},
 amenityGuidance:{hotTub:"I den dokumenterede almindelige indendørs svømmehal på Markgade 1 i Marstal er der ét svømmebassin, ikke et særskilt varmt spabad. Den tidligere foreslåede udvidelse er ikke et bekræftet nuværende tilbud. Dette gælder kun svømmehallens beskrevne bassiner, ikke andre faciliteter på Ærø; kommunens aktuelle åbningstider gælder fortsat."},
 absent:["hotTub"]
};
export const scopedAeroe138Tuples={[row.sectionId]:row.pages.map(p=>p[1])};
export const danishAeroe138Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedAeroe138Tuples[row.sectionId])),danishAeroe138ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishAeroe138(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 return Buffer.from(JSON.stringify(d));
}
export const danishAeroe138Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishAeroe138(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedAeroe138(section,review,source){
 const r=danishAeroe138Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishAeroe138ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
