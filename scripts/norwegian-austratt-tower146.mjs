import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

// Current municipal article (updated 21 Dec 2026) visibly links a photo
// showing the actual elevated fixed platform at the main pool. The legacy
// venue booking portal names a 3 m diving tower but marks it closed and has
// differing hours; it is not evidence for the current reopening/status.
export const austrattTower146={
 sectionId:"no-austratt-svommehall",website:"https://austratt.actorsmartbook.no/",
 destination:["Austrått svømmehall","Sandnes kommune","1108","Austrått svømmehall","Kjervastadveien 2, 4325 Sandnes, Norge","indoor",false],
 location:[58.842245,5.754382],
 url:"https://www.sandnes.kommune.no/artikkel/austraatt-svoemmehall",
 checkedAt:"2027-01-02T07:46:21.696Z",articleCheckedAt:"2027-01-02T07:45:47.395Z",
 digest:"a2937e0407412eb51078ff1434cc97ee726768a99180f5706a607c24f5bad836",
 photo:{url:"https://res.cloudinary.com/ssp/image/fetch/c_fill,w_1200,ar_16:9,g_auto:subject/c_limit,w_1200/https://aimblob.blob.core.windows.net/aimfiles/2cd1620f-f37d-4788-93fb-d64e8782f1e2.heic",bytes:264764,sha256:"b867ba6c0704c9de25b62da1cfa0913edaf00a6d2f012e64e5202a99a0f1233d"},
 legacy:{url:"https://austratt.actorsmartbook.no/",checkedAt:"2027-01-02T07:45:49.802Z",digest:"c1bce3198a0f5c1f70ceb21fe1c5239b6b10c2e7c3c3ef231a49157553221513",proof:"Stupebrett og 3m stupetårn (Stengt)."},
 guidance:"Kommunens aktuelle anleggsbilde viser et fast hevet stupetårn ved hovedbassenget. Eldre bookingside omtaler 3 m stupetårn som stengt, mens den aktuelle kommunesiden ikke bekrefter dagens tilgjengelighet. Sjekk med hallen før besøk. Dette er fysisk inventar, ikke bekreftet adgang til stupetårnet; ny kontroll senest 31. mars 2027."
};
const r=austrattTower146;
// A bounded review window prevents the currently unconfirmed tower being
// advertised operationally, without claiming it is closed for that duration.
export const austrattTowerNotice146={url:r.legacy.url,from:"2027-01-02",to:"2027-03-31",
 text:"Bruk av stupetårnet er ikke bekreftet. Den eldre bookingsiden oppgir stengt, mens den aktuelle kommunesiden ikke opplyser om dagens status. Kontakt svømmehallen før besøket. Datoene gjelder kontroll av opplysningen, ikke en bekreftet stengeperiode; øvrige basseng har egen status.",
 unavailableAmenities:["divingTower"]};
function exactPools(s){return s.poolCount===undefined&&s.pools?.length===3&&s.pools.some(p=>p.name==="25 m basseng"&&p.kind==="lap"&&p.length===25&&p.lanes===8)&&s.pools.some(p=>p.name==="Hev og senk-basseng"&&p.kind==="teaching")&&s.pools.some(p=>p.name==="Terapibasseng"&&p.kind==="leisure");}
export function applyAustrattTower146(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-04-01T00:00:00+02:00")||
    !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
    f.directory!==r.website||entry.facility.directory!==r.website||!same(s.location,r.location)||!same(entry.section.location,r.location)||
    !exactPools(s)||!exactPools(entry.section)||s.sources.poolMeasurements?.url!==r.url||
    s.amenities.divingTower!==undefined&&!same(s.amenities.divingTower,{available:null})||
    entry.section.amenities.divingTower!==undefined&&!same(entry.section.amenities.divingTower,{available:null})||
    !Array.isArray(s.notices)||s.notices.some(n=>n.unavailableAmenities?.includes("divingTower"))||
    !Array.isArray(s.visit?.links))return false;
 s.amenities.divingTower={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-03-31",guidance:r.guidance};
 s.notices=[...s.notices,structuredClone(austrattTowerNotice146)];
 if(!s.visit.links.some(x=>x.url===r.url))s.visit.links.push({title:"Sandnes kommune – Austrått svømmehall og aktuell informasjon",url:r.url});
 return true;
}
