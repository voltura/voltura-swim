import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const aire="https://beaire.com/en/aire-ancient-baths-copenhagen",rox="https://roxresort.com/spa/",strand="https://www.scandichotels.com/da/hoteller/scandic-cph-strandpark/wellness";
const guide="https://files.guidedanmark.org/files/382/",roxImg="https://roxresort.com/wp-content/uploads/2026/10/";
export const spaPhysical152=[
 {sectionId:"dk-aire",website:aire,destination:["AIRE Ancient Baths København","AIRE Ancient Baths","101","AIRE Ancient Baths København","Ny Carlsberg Vej 101, 1799 København","indoor",true],location:[55.667123877407555,12.533395602140851],url:aire,checkedAt:"2027-01-02T10:22:09.516Z",digest:"59fdadd02f717143568f0fe8ee29e4fd65c6216c0ac9e1a7659f23bdaaeb390b",scope:"Operator ordinary thermal-bath visit: named baths, steam room, footbath, relaxation and massage areas; DMO photographs low cellar rooms.",
 experience:{url:aire+"/experiences/ancient-baths",checkedAt:"2027-01-02T10:22:09.370Z",digest:"3eef92ad0b4c6efd97a0b9c07a0a4b9030d8ca27efa4e9ea2332019d373751f6"},
 tourism:{url:"https://www.visitcopenhagen.com/copenhagen/planning/aire-ancient-baths-gdk1126415",checkedAt:"2027-01-02T10:22:09.516Z",digest:"c2c1ffc8aef886ffd69c517ab34b0c2ddaaec9fbc223e7a2be1cabed087cfe05"},
 gallery:[
 {url:guide+"269016_preview7.jpg",bytes:102179,sha256:"3a08a2de48eaf8401050535364a037e820329d68752e1729d06b3a8f8795c253",caption:"Actual cellar thermal bath with low stairs"},
 {url:guide+"269012_preview.jpg",bytes:118981,sha256:"fe3032d6d3ab848026817d3a1471397f53d5db55deff9baa4590d06b802007d9",caption:"Actual long low arched room and baths"},
 {url:guide+"269014_preview_6.jpg",bytes:104035,sha256:"3ba88090d52fae7dea089aa660bad8164725ca15a8e9a2b52cf8f90facbca69b",caption:"Actual cellar footbath and adjoining thermal bath"}],
 guidance:{
 gym:"AIRE København beskriver det ordinære, bookede spaområde som termiske bade, dampbad, afslapning og behandlinger. Der er ikke et særskilt motionscenter med træningsmaskiner i dette beskrevne spaområde; et tilknyttet hotels faciliteter er ikke omfattet. Ny kontrol senest 30. juni 2027.",
 divingTower:"AIRE Københavns operatør beskriver de forskellige termiske bade, og VisitCopenhagens fotos af de faktiske gamle kælderhvælvinger viser lave bassinkanter og trapper. Det bookede spaområde har ikke et fast udspringstårn. Dette beskriver ikke tilladelse til udspring. Ny kontrol senest 30. juni 2027."
 }},
 {sectionId:"dk-rox",website:rox,destination:["Rox Resort Pool Club & Wellness","Rox Resort","259","Rox Resort Pool Club & Wellness","Nordstranden 10, 4600 Køge","mixed",true],location:[55.472816861319,12.195405541199],url:rox,checkedAt:"2027-01-02T10:23:41.139Z",digest:"6092d377b7ededb423dfadb6bfc3df370a71d6601fd34680756a87b40ca2fddd",
 scope:"Day pass complete ordinary Pool Club access: three heated pools, sauna, daybed; current operator photos show full-size indoor and outdoor pools with low poolside deck.",
 activities:{url:"https://roxresort.com/activites/",checkedAt:"2027-01-02T10:23:40.692Z",digest:"d47fed1852f97b1058d86d19a9fb43cb4dc4c5d9c29468600e4864de6c5e5850"},
 about:{url:"https://roxresort.com/about/",checkedAt:"2027-01-02T10:23:41.139Z",digest:"3e117673088f600eec02163698084865141fb1cde984e9d3edf078faceba125d"},
 gallery:[
 {url:roxImg+"ROX_Winter_14_V2.webp",bytes:480480,sha256:"4d2e5de3ae740e6b91518b5221200ff64ecb5d8dd6f24a56fd56a44b7cddc711",caption:"Indoor leisure pool and loungers"},
 {url:roxImg+"ROX_Winter_10.webp",bytes:300738,sha256:"7d1095aeda1e92c9a427692696cd9be35c003b5cd2e5543a0c325b0cf463357c",caption:"Outdoor heated pool at terrace"},
 {url:roxImg+"ROX_Winter_4.webp",bytes:311118,sha256:"63cb441d1c361e5db6babbbe291722b8a0a1f9bd4bc1804028e69e4af58b0a8e",caption:"Indoor leisure pool with low stairs and railing"},
 {url:roxImg+"ROX_Winter_15.webp",bytes:299046,sha256:"351aa14d387aca2d9579ff5058d26f92af06abc48e6b2403580356a4d92c9a18",caption:"Other outdoor terrace pool"}],
 guidance:{
 divingTower:"Rox Resorts aktuelle beskrivelse af Pool Club nævner tre opvarmede pools og sauna. Fotos af de faktiske indendørs og udendørs pools viser afslapningsbassiner med lave kanter, adgangstrapper og liggeområder uden fast udspringstårn. Dette gælder Pool Club, ikke havet eller andre hotelområder. Ny kontrol senest 30. juni 2027.",
 hotTub:"Rox Resort beskriver almindelig Pool Club-adgang til tre opvarmede pools, sauna og daybed. De aktuelle poolfotos viser almindelige større afslapningsbassiner, ikke et særskilt varmt spabad. Gælder Pool Club, ikke private hotelværelser eller andre faciliteter. Ny kontrol senest 30. juni 2027."
 }},
 {sectionId:"dk-strandpark-wellness",website:strand,destination:["Strandpark Wellness","Scandic Hotels","185","Strandpark Wellness","Amager Strandvej 401, 2770 Kastrup","indoor",true],url:strand,checkedAt:"2027-01-02T10:23:40.133Z",digest:"f2d8b3003c1bd415b16c8480f6928066b02a820b58465895bb7b35a50a5be8f5",scope:"Complete operator wellness area: 12x5m pool, steam, Finnish sauna, stone bath, foot baths, showers, gym and treatment facilities.",
 english:{url:"https://www.scandichotels.com/en/hotels/scandic-cph-strandpark/wellness",checkedAt:"2027-01-02T10:22:10.254Z",digest:"4f844ec4740f0931632a0f85e347b5a75f406267ebdb01e1635c5d92d701ec09"},
 tourism:{url:"https://www.visitcopenhagen.com/copenhagen/planning/strandpark-wellness-gdk1129108",checkedAt:"2027-01-02T10:23:38.825Z",digest:"999ce7b81f5a4c5ccfafdcb42464ba5e048d98f0d580ffa4e2ce4aa9e4f1fdf7"},
 furnitureSupplier:{url:"https://www.skargaarden.com/referencesproject/scandic-cph-strandpark-in-copenhagen/",checkedAt:"2027-01-02T10:23:40.133Z",digest:"c1d1f5ba5cb7a49d86a1cee845406488a6af1e1a41c18dd2a817b68efc3eccc3"},
 gallery:[
 {url:guide+"274966_Scandic_CPH_Strandpark_Spa_Pool.png",bytes:883203,sha256:"1375267a1c3bb1755f995bd10a1083bea236f3494c67c74806afae56a7135a55",caption:"Actual lounge pool side"},
 {url:"https://www.skargaarden.com/wp-content/uploads/2022/12/Scandic-CPH-Strandpark-Spa-scaled.jpg",bytes:692788,sha256:"7d71d114ab3adf976a8dc49e7bdf3e77132bf7726313960fdb966134203fccb2",caption:"Actual wellness pool whole perimeter from furniture project"}],
 guidance:{
 divingTower:"Scandic CPH Strandparks komplette facilitetsliste beskriver poolen på 12 × 5 m, lounge og termisk wellness. Billeder fra Destination København og leverandørens udførte indretningsprojekt viser den lave, afgrænsede wellnesspool uden fast udspringstårn. Dette gælder spaen, ikke den offentlige badebro. Ny kontrol senest 30. juni 2027."
 }}
].map(r=>({...r,directory:r.website}));
function exact(s,r){return s.poolCount===undefined&&same(s.location,r.location)&&s.sources?.facts?.url===r.website&&(r.sectionId==="dk-strandpark-wellness"?same(s.pools,[{name:"Wellnesspool",length:12,kind:"leisure"}]):same(s.pools,[]));}
const unknown=a=>a===undefined||same(a,{available:null});
export function applySpaPhysical152(market,f,s,entry,time){
 const r=spaPhysical152.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="dk"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s,r)||!exact(entry.section,r))return false;
 let changed=false;
 for(const [field,guidance] of Object.entries(r.guidance))if(unknown(s.amenities[field])&&unknown(entry.section.amenities[field])){s.amenities[field]={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance};changed=true;}return changed;
}
