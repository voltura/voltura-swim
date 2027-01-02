import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Municipal facility and its independent camping guest-access partner both
// explicitly describe all three ordinary pool basins. The current DMO
// identifies the same three, not a separately offered warm whirlpool.
const row={
 sectionId:"dk-vorbasse-svoemmehal",
 website:"https://vorbasse.dk/sport-fritid/fritidscenter/svoemmehal.html",
 destination:["Vorbasse Svømmehal","Vorbasse Fritidscenter","530","Vorbasse Svømmehal","Drivvejen 1, 6623 Vorbasse","indoor",false],
 poolNames:["Svømmebassin 25x12","Børnebassin 9x7","Soppebassin 2x7"],
 url:"https://vorbassecamping.dk/svoemmehallen/",
 checkedAt:"2027-01-02T04:05:00Z",
 validTo:"2027-06-30",
 pages:[
 ["https://vorbasse.dk/sport-fritid/fritidscenter/svoemmehal.html","756d0a26175efbd09abe31156774075a349986598bde62a6a0a77e5509673489"],
 ["https://vorbassecamping.dk/svoemmehallen/","6c406f6e4f16e0253f423a94919d702599e909489ed4420159a76938206c7c92"],
 ["https://www.visitdenmark.dk/danmark/explore/vorbasse-svoemmehal-hyggelig-svoemmehal-med-plads-til-alle-naer-billund-gdk611679","045da8b9e96e77722c8a3107903c9c69419070be55319be90eac51b069e07901"]
 ],
 amenities:{hotTub:"Fritidscentrets egen aktuelle beskrivelse angiver tre bassiner; den selvstændige campingpartner, der tilbyder sine gæster adgang, beskriver alle tre og saunaen. Destination Trekantområdet bekræfter de samme tre bassiner på Drivvejen 1."},
 amenityGuidance:{hotTub:"De tre dokumenterede almindelige bassiner i Vorbasse Svømmehal er svømmebassin, børnebassin og soppebassin, ikke et særskilt varmt spabad. De varme børne- og soppebassiner samt saunaen er separate eksisterende tilbud. Dette gælder de beskrevne bassiner i svømmehallen, ikke øvrige faciliteter i området."},
 absent:["hotTub"]
};
export const scopedVorbasse138Tuples={[row.sectionId]:row.pages.map(p=>p[1])};
export const danishVorbasse138Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedVorbasse138Tuples[row.sectionId])),danishVorbasse138ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishVorbasse138(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 return Buffer.from(JSON.stringify(d));
}
export const danishVorbasse138Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishVorbasse138(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedVorbasse138(section,review,source){
 const r=danishVorbasse138Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishVorbasse138ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
