// Exact ordinary pool ticket scope, separately let dry-sports halls.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const mel="https://www.melhus.kommune.no/tjenester/kultur-og-fritidsaktiviteter/haller-og-samfunnshus/";
const school="https://www.melhus.kommune.no/tjenester/barn-og-opplaering/skole/alle-vare-skoler/";
const allot=mel+"idrettshaller/tildeling-av-treningstid-i-idrettshaller-og-gymsaler";
const stad="https://www.stad.kommune.no/tenester/kultur-idrett-og-fritid/svommehall/";
const stadPlan="https://www.stad.kommune.no/_f/p1/id6e86510-603b-4bbb-ac68-6defc8053c91/nordfjordeid_skule-og-idrettsarena_konseptval.pdf#page=11";
const stadFee="https://pub.framsikt.net/2026/stad/bm-2026-gebyr-_og_betalingssatsar_2026_ks";
const checkedAt="2027-01-02T10:59:15.094Z",validTo="2027-06-30";
const common={url:allot,checkedAt:"2027-01-02T10:57:32.523Z",digest:"b14c88f8b57992ee8c366f2a0d4021d9ba9faa47cfe96ee639f4e934f16c5072",proof:"Current school year 2026–27 municipal hall and gym floor allocation is a separate booking/assignment for schools and organised sports, not public pool admission."};
export const gymScope153=[
 {checkedAt,sectionId:"no-gimse-svommehall",website:mel+"svommehaller/gimse-svommehall",directory:"https://svom.no/svommehaller",
 destination:["Gimse svømmehall","Melhus kommune","5028","Gimse svømmehall","Gammelbakkan 17","indoor",false],location:[63.2855619,10.2629518],pools:[["Svømmebasseng","leisure",12.5]],depth:undefined,
 witnesses:[{url:mel+"svommehaller/gimse-svommehall",checkedAt:"2027-01-02T10:57:32.503Z",digest:"cfd22deb99c70a173502d73dc8b97cce18e986bec7f08df3d5b9131f4b250363",proof:"Current complete 60-minute public pool access includes changing, shower, sauna and swimming, with mandatory exit."},
 {url:school+"gimse-skole",checkedAt:"2027-01-02T10:57:32.473Z",digest:"a0847bdfada5f491d68c3a9327505bb49522dd253432a72861a8db5481cd1a50",proof:"School inventory distinguishes sports hall and swimming hall."},common,
 {url:mel+"idrettshaller/melhushallen",checkedAt:"2027-01-02T10:57:32.507Z",digest:"0720d5e0960771bb598722cd953292cd5120fb1198e7d70e8f21b70eed0ff673",proof:"Two sports floors accessed through separate letting."}],
 guidance:"Melhus kommune avgrenser det ordinære 60-minutters badebesøket til garderobe, dusj, badstue og svømming. Skolens idrettshall og kommunens separate halltilbud har egen tildeling/leie. Eget treningsrom med treningsutstyr inngår ikke i ordinært bassengbesøk; gjelder ikke andre idrettstilbud. Ny kontroll senest 30. juni 2027."},
 {checkedAt,sectionId:"no-eid-melhus-svommehall",website:mel+"svommehaller/eid-svommehall",directory:mel+"svommehaller/eid-svommehall",
 destination:["Eid svømmehall","Melhus kommune","5028","Eid svømmehall","Hølondvegen 1920, 7212 Korsvegen","indoor",false],location:[63.169601713639324,10.113280230587494],pools:[["Svømmebasseng","teaching",16.6]],depth:[1.05,1.9],
 witnesses:[{url:mel+"svommehaller/eid-svommehall",checkedAt:"2027-01-02T10:57:32.513Z",digest:"e5513bc762737dac134e92dc1a67276883f2c0899774fc8573d849e94b44e607",proof:"Current complete 60-minute public pool access includes changing, shower, sauna and swimming, with mandatory exit."},
 {url:school+"eid-skole",checkedAt:"2027-01-02T10:57:32.463Z",digest:"4b3a2b6b6b8c9c171c022bb6cfa756e6a7bd30dd0bdb7da21eb515518cc60402",proof:"School site identifies pool and other outdoor sport areas."},
 {url:mel+"samfunnshus/holonda-samfunnshus",checkedAt:"2027-01-02T10:57:32.533Z",digest:"11f9d412393d7154d1b0e6436a05092152bca3cade1dde7c3eadc538e45b9469",proof:"Neighbouring Hølonda community hall is individually rented via operations manager."},common],
 guidance:"Melhus kommune avgrenser ordinær badetid til garderobe, dusj, badstue og svømming. Hølonda samfunnshus og eventuelle skoleidrettslokaler er separate tilbud med annen adgang. Et eget utstyrt treningsrom inngår ikke i ordinær bassengbillett. Gjelder ikke skolens øvrige fasiliteter eller særskilt leie. Ny kontroll senest 30. juni 2027."},
 {checkedAt,sectionId:"no-lundamo-svommehall",website:mel+"svommehaller/lundamo-svommehall",directory:mel+"svommehaller/lundamo-svommehall",
 destination:["Lundamo svømmehall","Melhus kommune","5028","Lundamo svømmehall","Horghallvegen 10, 7232 Lundamo","indoor",false],location:[63.15079342854047,10.284798384723679],pools:[["Svømmebasseng","teaching",16.7]],depth:[0.95,3.5],
 witnesses:[{url:mel+"svommehaller/lundamo-svommehall",checkedAt:"2027-01-02T10:57:32.518Z",digest:"0162e0ea2e2febd5b3ba83bded7d109eff5f0a17c012acdaba76339bfc4f1044",proof:"Current complete 60-minute public pool access includes changing, shower, sauna and swimming; water exercise is a pool programme."},
 {url:school+"lundamo-skole",checkedAt:"2027-01-02T10:57:32.455Z",digest:"c7f6b41e5cdd6af35595b4cb8f19549b5fa8ae8b312a07ea361f2a62a20dd29e",proof:"School inventory separately identifies the swimming pool and Lundahallen."},
 {url:mel+"idrettshaller/lundahallen",checkedAt:"2027-01-02T10:57:32.498Z",digest:"3a238a129d3ad0b86b0db394c990be2830771a0412a859c51f71df73d60aa283",proof:"Lundahallen is offered by separate allocated sports hall booking."},common],
 guidance:"Melhus kommune avgrenser ordinær badetid til garderobe, dusj, badstue og svømming. Lundahallen, tilknyttet skolen, har egen leie/tildeling. Et eget utstyrt treningsrom inngår ikke i ordinær bassengbillett; dette gjelder ikke vanntrim eller separat halltrening. Ny kontroll senest 30. juni 2027."},
 {checkedAt,sectionId:"no-eid-svommehall",website:stad,directory:"https://svom.no/svommehaller",
 destination:["Eid Svømmehall","Stad kommune","4649","Eid Svømmehall","Skulevegen 89, 6770 Nordfjordeid, Norge","indoor",false],location:[61.9125068,5.9874558],pools:[["Hovedbasseng","lap",25]],emptySeed:true,depth:undefined,
 witnesses:[{url:stad,checkedAt:"2027-01-02T10:59:07.163Z",digest:"fe506316df16d8e877b1f1f3b989be6cea40b55e0eb412d950a0c3067ed0d621",proof:"Current exact public swimming schedule and separate public bathing ticket."},
 {url:stadPlan,checkedAt:"2027-01-02T10:59:09.163Z",digest:"8d3bb0f35c3c844e9b529fc2a32ca957aecd6ff35bed0699b71d4968c09755d9",proof:"2024 Norconsult inventory of existing Eid Idrettshus: swim hall with one 25m pool and separate handball sports hall."},
 {url:stadFee+"/content/data/summary/feesmanagemant/feemangementcitylevel-6863-20128.json",checkedAt:"2027-01-02T10:59:15.094Z",digest:"b2a1bc438ad2ff232d4e2766e561a6fe3f07149895b1a8cb2a1322305dd2c0ee",proof:"Adopted 2026 municipal tariff separately lists hourly letting of dry sports hall, foaje and changing rooms."},
 {url:stadFee+"/content/data/summary/feesmanagemant/feemangementcitylevel-6863-20130.json",checkedAt:"2027-01-02T10:59:15.087Z",digest:"bc395b22f411c0cae4783893106d41f0f651227752bb2c8db8682759ebafd048",proof:"Adopted 2026 municipal single public-swimming tickets are a distinct fee table."},
 {url:"https://www.handball.no/system/anlegg/?venueUnitId=4411",checkedAt:"2027-01-02T10:59:07.021Z",digest:"4f57ecc712cb1ed42e98a879a7995f8a7c8bd4916b44bf31c0d5509cd7d389a2",proof:"Current national federation separate handball court venue at identical address."}],
 guidance:"Norconsult kartlegg det eksisterande Eid Idrettshus som eitt symjebasseng og ei separat handball/idrettshall. Kommunen har separate ordningar for offentleg bading og leige av idrettshallen. Eige utstyrt treningsrom er ikkje del av ordinært offentleg badebesøk. Gjeld ikkje særskild hallleige eller andre treningssenter. Ny kontroll seinast 30. juni 2027."}
];
const unknown=v=>v===undefined||same(v,{available:null});
const geom=(s,r,seed)=>same(s.location,r.location)&&(s.poolCount==null||s.poolCount===r.pools.length)&&((seed&&r.emptySeed&&s.pools?.length===0)||(s.pools?.length===r.pools.length&&same(s.pools.map(p=>[p.name,p.kind,p.length]),r.pools)&&same(s.pools[0]?.depth,r.depth)&&s.pools[0]?.depthMaximum===undefined));
export function applyGymScope153(market,f,s,entry,time){
 const r=gymScope153.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,r,true)||!geom(entry.section,r,true)||!unknown(s.amenities.gym)||!unknown(entry.section.amenities.gym))return false;
 s.amenities.gym={available:false,source:{url:r.website,checkedAt},validTo,guidance:r.guidance};return true;
}
