import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const id="no-stryn-symjehall",owner="https://www.strynkulturhus.no/informasjon/om-symjehallen";
const registry="https://backoffice.anleggsregisteret.no/map-search";
const municipality="https://jobbsafari.no/jobb/badevakt-i-stryn-symjehall-496442";
const club="https://www.oppstryn.no/idrettslag";
const main={name:"Treningsbasseng",kind:"lap",length:25},child={name:"Barnebasseng",kind:"leisure"};
const location=[61.9049164,6.7191929];
// The 25m registry row is only the named training pool. The distinct child
// pool is stated by the current operator, the municipality's own Oct21 2026
// job advertisement and a current independently organised 2026–27 swim
// programme. The municipal advertisement explicitly lists the ordinary
// aquatic inventory, not merely the club's booked swimming space.
export const strynInventory138={
 sectionId:id,website:owner,url:municipality,checkedAt:"2027-01-02T03:57:26.283Z",
 digest:"a93b7339f7594285a602ae85f4e82465101c8d1f7adc7421637a7a51f5afa700",
 destination:["Stryn symjehall","Stryn symjehall","4651","Stryn symjehall","Tinggata 18","indoor",false],
 owner:{url:owner,checkedAt:"2027-01-02T03:57:25.479Z",digest:"d6483fd3401447a2c9ec5e27b0099817dab488bed52be106c33c33716650d4e9"},
 independent:{url:club,checkedAt:"2027-01-02T03:57:25.954Z",digest:"b667a11d820bfd21616531e82cdef884593ff74b0dea636e6c5e51443439bf7d"},
 proof:"Symjehallen inneheld symjebasseng, barnebasseng, stupetårn, rutsjebane og sauna.",
 note:"Stryn kulturhus, kommunen og Oppstryn IL (sesongen 2026/27) oppgir eit eige barnebasseng. Anleggsregisterets 25 m gjeld treningsbassenget; mål og temperatur i barnebassenget er ikkje oppgitt.",
 guidance:"Kommunen beskriver svømmebasseng, barnebasseng, stupetårn, vannsklie og badstue. Den nåværende operatøren og Oppstryn ILs sesong 2026/27 bekrefter dette anlegget. Eget varmt boblekar eller boblebasseng inngår ikke i dokumentert ordinært tilbud. Ingen påstand om vanlige massasjedyser eller dagens drift. Ny kontroll senest 30. juni 2027."
};
const registeredAt="2026-12-31T16:13:00.000Z";
function physicalScope(s){return s.id===id&&s.name==="Stryn symjehall"&&s.website===owner&&s.address==="Tinggata 18"&&
 s.environment==="indoor"&&!s.reservationOnly&&s.poolCount===undefined&&same(s.location,location);}
function mainReceipt(s,at){const receipt=s.sources.poolMeasurements;return receipt?.url===registry&&
 Date.parse(receipt.checkedAt)>=Date.parse(registeredAt)&&Date.parse(receipt.checkedAt)<=Date.parse(at);}
export function applyStrynInventory138(market,f,s,entry,stamp){
 const at=Date.parse(stamp),r=strynInventory138;
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,stamp)||!physicalScope(s)||!physicalScope(entry.section)||
   f.directory!=="https://svom.no/svommehaller"||entry.facility.directory!==f.directory||f.sections.length!==1||entry.facility.sections.length!==1||
   entry.section.pools.length!==0||!mainReceipt(s,stamp)||!s.visit?.notes||!s.visit?.links||
   !(same(s.pools,[main])||same(s.pools,[main,child])))return false;
 let changed=false;
 if(s.pools.length===1){s.pools.push(structuredClone(child));changed=true;}
 if(same(s.amenities.hotTub,{available:null})){
   s.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};changed=true;
 }
 if(!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 for(const l of [{title:"Stryn kommune – komplett bassengoversikt",url:municipality},{title:"Stryn kulturhus – barnebasseng",url:owner},{title:"Oppstryn IL – sesongen 2026/27",url:club}])if(!s.visit.links.some(x=>x.url===l.url)){s.visit.links.push(l);changed=true;}
 return changed;
}
// The older registry review only measured the training basin. Permit that
// exact source to refresh its existing receipt without replacing the newly
// and independently documented child pool or filling any child dimensions.
export function refreshStrynMainRegistry138(section,review,source,rechecked){
 if(!rechecked||!physicalScope(section)||!same(section.pools,[main,child])||
  review.sectionId!==id||review.url!==registry||review.registryId!=="2082"||
  review.digest!=="602863f54c8f6dbda4f9f77d1a5fc2dd9c049acf750618b9c2a8a8ea3761c6eb"||
  !same(review.inventory,[])||!same(review.pools,[{name:"Treningsbasseng",kind:"lap",add:true,measuredLength:25,proof:"Stryn symjehall, treningsbasseng · anleggsnummer 2082 · Lengde: 25 m"}])||
  source.url!==registry||!mainReceipt(section,source.checkedAt)||Date.parse(source.checkedAt)<Date.parse(strynInventory138.checkedAt))return false;
 section.sources.poolMeasurements={...source};return true;
}
