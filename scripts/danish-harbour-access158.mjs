import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const dir="https://svoemkbh.kk.dk/swimming-facilities/harbour/harbour-pools",media="https://svoemkbh.kk.dk/sites/default/files/styles/hero_desktop_fallback/public/",pdf="https://www.kk.dk/sites/default/files/2026-06/Badevandsprofil%20for%20";
export const harbourAccess158=[
 {sectionId:"dk-fisketorvet",website:dir+"/fisketorvet",directory:dir,destination:["Havnebadet Fisketorvet","Københavns Kommune","101","Havnebadet Fisketorvet","Kalvebod Brygge 55, 1560 København V","outdoor",false],location:[55.6627172,12.5640505],poolShapes:[[["50 m bassin","lap",50]],[["50 m bassin","lap",50],["Springbassin","diving",12.5],["Småbørnsbassin","leisure",4]]],
 url:"https://www.kk.dk/dagsordener-og-referater/Kultur-%20og%20Fritidsudvalget/m%C3%B8de-31052022/referat/punkt-6",checkedAt:"2027-01-02T13:10:50.211Z",digest:"2261a8b2cfd74372ca06a170fe383f5b8a04dc05384da9efb044088b7fda532a",
 audit:{url:"https://godadgang.dk/faktaark/havnebadet-fisketorvet-13944/data",checkedAt:"2027-01-02T13:10:50.022Z",digest:"0a75984b641ae48710a188987a0f6bb7462aa81891bac2f9db3870f21f14a72a",edition:"2017-07-24",scope:"No alternative entry, steep ramp and thresholds; all basins ladders, no water-entry lift"},
 owner:{url:dir+"/fisketorvet",checkedAt:"2027-01-02T13:10:49.937Z",digest:"19520909cdf13dc29ebc81667b25ee5f7b5f4dbe4be9ba0ed459fdff4071a892"},
 waterProfile:{url:pdf+"Fisketorvet%20Havnebad%202026_0.pdf",checkedAt:"2027-01-02T13:11:35.882Z",sha256:"dd430844474396acd76c5197828ea2b5c2a1527d18ad1fe45e9b3d8e99f73de7",page:2,scope:"Accessible toilets and parking are inside adjacent Fisketorvet shopping centre"},
 future:{url:"https://byk.kk.dk/for-leverandoerer/kommende-udbud",checkedAt:"2027-01-02T13:10:49.959Z",digest:"7090f510821e81392dfa014a9f14aa909a599036c3c3ea02686b838706f59d23",scope:"New floating bath with pool ramps; tender planning Q4 2026, not present-day equipment"},
 image:{url:media+"2026-09/fisk1.png",sha256:"6106ccc4b92c25dec05533c2868fd3f09bb17bd48e093ad2bafe0ea90874f323",scope:"Owner's existing floating platform with ordinary ladders and diving tower"},
 guidance:"Kommunen beskrev i maj 2022 det eksisterende havnebad som uden handicapadgang. God Adgangs registrering fra 2017 beskriver niveauspring, stejl adgangsrampe og stiger ned i vandet uden lift; kommunens aktuelle foto viser samme anlæg. Badevandsprofilen 2026 henviser til handicapparkering og toilet i Fisketorvet. Niveaufri adgang til badevand er ikke dokumenteret. Et nyt havnebad med ramper er under planlægning, ikke det nuværende anlæg. Kontakt kommunen om aktuelle adgangsforhold.",
 note:"Planlægning af et nyt havnebad ved Fisketorvet omfatter fremtidige ramper til bassinerne. Det er ikke bekræftet etableret eller tilgængeligt i det eksisterende havnebad.",noteTitle:"Det nye havnebad er under planlægning",noteUrl:"https://byk.kk.dk/for-leverandoerer/kommende-udbud"},
 {sectionId:"dk-islands-brygge",website:dir+"/islands-brygge",directory:dir,destination:["Havnebadet Islands Brygge","Københavns Kommune","101","Havnebadet Islands Brygge","Islands Brygge 14, 2300 København S","outdoor",false],location:[55.6684496,12.5776135],poolShapes:[[["75 m bassin","lap",75]],[["75 m bassin","lap",75],["Springbassin","diving",17],["Legebassin","leisure",18],["Småbørnsbassin","leisure",18]]],
 url:"https://godadgang.dk/faktaark/havnebadet-islands-brygge-17227/data",checkedAt:"2027-01-02T13:11:47.004Z",digest:"d75fa06a42762d208c19af09680f6d6db98879b6f482b21a799999454fdaa8ae",auditEdition:"2023-10-02",
 owner:{url:dir+"/islands-brygge",checkedAt:"2027-01-02T13:11:47.030Z",digest:"e06ebc91fba6dac2331d6b6751093fcb1aaa6d192a058c0732a7a8cc63213e1d"},
 waterProfile:{url:pdf+"Islands%20Brygge%20Havnebad%202026_0.pdf",checkedAt:"2027-01-02T13:11:35.917Z",sha256:"0c4490025d7100d5e245ae29b57fc25c2037e3f756fa1fc418b0a13acbd6094a",page:2,scope:"Accessible parking and toilet near venue only"},
 image:{url:media+"2024-10/ib5.JPG",sha256:"ef207aeb53762793a398a793ac593d9755842cbf1af74c0fe58f145567c10864",scope:"Current municipal gallery shows same original floating deck and ordinary pool entry ladders"},
 guidance:"God Adgangs registrering fra oktober 2023 beskriver stejl rampe og niveauspring uden alternativ adgangsvej, stiger til alle bassiner og ingen lift til vandet. Kommunens aktuelle foto viser samme havnebadskonstruktion med stiger. Badevandsprofilen 2026 henviser til handicapparkering og toilet tæt ved anlægget. Niveaufri adgang til badevand er ikke dokumenteret; kontakt kommunen om aktuelle forhold, hjælp og egne behov. Dette gælder de offentlige havnebassiner, ikke klubanlæg."}
];
const verifiedAt="2027-01-02T13:12:30Z";
function pin(s,r){return same(s.location,r.location)&&s.poolCount===undefined&&s.sources?.facts?.url===r.website&&r.poolShapes.some(p=>same(s.pools?.map(q=>[q.name,q.kind??null,q.length??null]),p));}
const unknown=a=>a===undefined||same(a,{available:null});
export function applyHarbourAccess158(market,f,s,entry,time){
 const r=harbourAccess158.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="dk"||!r||!Number.isFinite(at)||at<Date.parse(verifiedAt)||at>=Date.parse("2027-04-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s,r)||!pin(entry.section,r))return false;
 let changed=false;
 if(unknown(s.amenities.accessible)&&unknown(entry.section.amenities.accessible)){s.amenities.accessible={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-03-31",guidance:r.guidance};changed=true;}
 if(r.note&&Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 if(r.note&&Array.isArray(s.visit?.links)&&!s.visit.links.some(x=>x.url===r.noteUrl&&x.title===r.noteTitle)){s.visit.links.push({url:r.noteUrl,title:r.noteTitle});changed=true;}
 return changed;
}
