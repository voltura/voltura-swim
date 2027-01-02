// Named public swim sessions and exact facility inventories supported by owner/organizer receipts.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const dir="https://svom.no/svommehaller";
const gulset="https://skienfritidspark.no/aktiviteter/haller-og-utleie/kommunale-haller";
const gulsetOwner="https://www.skien.kommune.no/kultur-idrett-og-frivillighet/idrett/idrettsanlegg/gulsethallen/";
const gulsetPhoto="https://skienfritidspark.no/img/asset/YXNzZXRzL2hhbGxlci9ndWxzZXRoYWxsZW4tKDEpLmpwZw/gulsethallen-%281%29.jpg?fit=crop&fm=webp&w=1600&h=900&s=2d9ddd684dfd91609f0f2794f064f8bd";
const gulsetMeet="https://www.medley.no/dokumenter/innbydelser/2026/November/20261107SkienSKIbsenrekrutten2026I.pdf";
const rand="https://randaberghallen.no/";
const randPublic=rand+"publikumsbading/";
const rjukan="https://rjukanbadet.no/";
const checkedAt="2027-01-02T11:47:32.000Z",validTo="2027-03-31";
export const poolProgrammes155=[
 {sectionId:"no-gulset-svommehall",website:gulset,directory:dir,checkedAt,
 destination:["Gulset svømmehall","Gulset svømmehall","4003","Gulset svømmehall","Gulsetringen 165, 3727 Skien, Norge","indoor",false],location:[59.2136762,9.5531308],seedPools:[],pools:[["Svømmebasseng","lap",25]],
 witnesses:[
 {url:gulset,checkedAt:"2027-01-02T11:44:41.837Z",digest:"9864f30cf0f1f35fc5569c400f85355d8141d958050f6bcb082e3594bcc37cbd",proof:"Exact current owner booking and photos for public Gulsethallen pool, distinct from Skien Fritidspark waterpark."},
 {url:gulsetOwner,checkedAt:"2027-01-02T11:45:37.508Z",digest:"2f481fbbd6d665b5d1f10e78066ed2f2344e781ba44074bc84cf225023ccc86e",proof:"Municipal inventory explicitly identifies single pool for ordinary public three days per week and training."},
 {url:gulsetPhoto,checkedAt:"2027-01-02T11:45:16.438Z",bytes:273638,digest:"f8db298440005f7540060676d46f5d033731bb34417e638ad20504cae100baff",proof:"Owner pool photograph from starting blocks toward far wall; single rectangular lane pool, no separate whirlpool basin or raised diving tower."},
 {url:gulsetMeet,checkedAt:"2027-01-02T11:45:47.014Z",digest:"d2723ea9fb9958b4a195375981805b183d55fa492a128edcbd259fa2d066a275",proof:"November 2026 local Skien club event at exact address; photo from opposite end toward starting blocks, no tower or separate basin. Event uses cafe room and kiosk with food."},
 {url:"https://www.medley.no/dokumenter/innbydelser/2025/Mars/20250308SkienSKSkiensrekrutten2025I.pdf",checkedAt:"2027-01-02T11:45:38.093Z",digest:"42e2c35d9478284a971feb8e963d22ccacb63e5e4718751f19dd6a444d7937c8",proof:"Separate March 2025 same exact swimming venue event identifies established cafe room and food kiosk during activity."}
 ],note:"Skien Svømmeklubbs stevner i Gulsethallen i 2025 og november 2026 benyttet et kaférom og en kiosk med enkel matservering. Ordinær åpning ved folkebad er ikke bekreftet; spør hallen før besøk.",link:{title:"Skien Svømmeklubb – kafé ved novemberstevnet 2026",url:gulsetMeet},facts:{
 hotTub:{available:false,url:gulsetOwner,guidance:"Kommunens anleggsbeskrivelse og bassengbilder fra arrangør og svømmeklubb dokumenterer ett ordinært 25-metersbasseng i Gulsethallen uten eget varmt boblekar. Opplysningen gjelder ikke massasjedyser eller badelandet i Skien fritidspark."},
 divingTower:{available:false,url:gulset,guidance:"Bilder fra begge ender av Gulsethallens eneste svømmebasseng viser lave startpaller, baner og vanlig bassengkant, uten eget fast hevet stupetårn. Gjelder ikke om det er tillatt eller trygt å stupe fra kanten."}
 }},
 {sectionId:"no-randaberghallen",website:rand,directory:dir,checkedAt,
 destination:["Randaberghallen","Randaberghallen","1127","Randaberghallen","Torvmyrveien 13, 4096 Randaberg","indoor",false],location:[59.0019147,5.6307721],seedPools:[],pools:[["Hovedbasseng","lap",25],["Barnebasseng","leisure",undefined]],
 witnesses:[{url:randPublic,checkedAt:"2027-01-02T11:46:42.366Z",digest:"1e4f68d979d0f087be9170c95ebbdf4d799acce9d00c89956d13de574c9fe099",proof:"Official public bath programme ordinary from week 1 has Wednesdays 09:30–10:30 reserved for parents with babies/small children in child pool without instructor, simultaneously seniors in 25m pool. Separate activity section describes exact same format."}],
 facts:{babysim:{available:true,url:randPublic,guidance:"Ordinært program fra uke 1 i 2027 oppgir baby- og småbarnsbading med foresatt i barnebassenget onsdag kl. 09.30–10.30. Egen bading uten instruktør, ikke et svømmekurs. Sjekk aktuell uke og adgang hos Randaberghallen."}}
 },
 {sectionId:"no-rjukanbadet",website:rjukan,directory:rjukan,checkedAt,
 destination:["Rjukanbadet","Rjukanbadet","4026","Rjukanbadet","Svaddevegen 6, 3660 Rjukan","mixed",false],location:[59.8773964,8.6073118],seedPools:[["25 m basseng","lap",25]],pools:[["25 m basseng","lap",25],["Varmtvannsbasseng","leisure",undefined]],
 witnesses:[
 {url:rjukan+"aktiviteter",checkedAt:"2027-01-02T11:47:19.579Z",digest:"a926019e0640570408da4fc1475a323c742ba8a0cf453723a0169002f1c31fbf",proof:"Owner current activity overview lists instructed baby swimming. Client-side rendered site has shared shell."},
 {url:rjukan+"assets/index-fcPY16tm.js",checkedAt:"2027-01-02T11:47:31.574Z",digest:"5b0a3fabee0a0b9c3f677c1d6f1da3160a49b504744dd6976696ebc03cd9d00d",proof:"Native public site application contains venue-specific baby course and provider's recurring activity content; latest dated course March 2026, no 2027 class date in published source."}
 ],
 facts:{babysim:{available:true,url:rjukan+"aktiviteter",guidance:"Rjukanbadet oppgir babysvømming med erfarne instruktører som eget aktivitetstilbud for babyer og foresatte. Sist publiserte kursstart var mars 2026; neste kursdato og ledige plasser er ikke bekreftet. Kontakt aktivitetsleder for nytt kurs."}}
 }
];
const unknown=v=>v===undefined||same(v,{available:null});
function geom(s,r,seed){const p=s.pools?.map(p=>[p.name,p.kind,p.length]);
 return same(s.location,r.location)&&Array.isArray(p)&&(s.poolCount==null||s.poolCount===p.length)&&
 (same(p,seed?r.seedPools:r.pools)||!seed&&same(p,r.seedPools));}
export function applyPoolProgrammes155(market,f,s,entry,time){
 const r=poolProgrammes155.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||at>=Date.parse("2027-04-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,r,false)||!geom(entry.section,r,true))return false;
 let changed=false;
 if(r.note&&!s.visit?.notes?.includes(r.note)){s.visit={...s.visit,notes:[...(s.visit?.notes??[]),r.note],links:[...(s.visit?.links??[]),...((s.visit?.links??[]).some(x=>x.url===r.link.url)?[]:[r.link])]};changed=true;}
 for(const [field,g] of Object.entries(r.facts)){if(!unknown(s.amenities[field])||!unknown(entry.section.amenities[field]))continue;
  s.amenities[field]={available:g.available,source:{url:g.url,checkedAt},validTo,guidance:g.guidance+" Ny kontroll senest 31. mars 2027."};changed=true;}
 return changed;
}
