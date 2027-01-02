import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.holstebro.dk/friluftsbad";
export const holstebroPhysical151={
 sectionId:"dk-holstebro-friluftsbad",website,directory:website,destination:["Holstebro Friluftsbad","Holstebro Kommune","661","Holstebro Friluftsbad","Boldhusgade 1, 7500 Holstebro","outdoor",false],url:website,checkedAt:"2027-01-02T10:04:47.328Z",digest:"4ea6168ebbb0ad6244d898632b2669ed903b4b003e52f77f365932c8d0bc9feb",ownerCheckedAt:"2027-01-02T10:03:47.521Z",
 scope:"Municipality facility list: pool with deep and shallow basin, paddling pool, mini-football pitches, kiosk. DMO gallery explicitly credited Holstebro Kommune.",
 tourism:{url:"https://www.visitdenmark.dk/danmark/explore/friluftsbadet-i-holstebro-gdk607287",checkedAt:"2027-01-02T10:04:46.888Z",digest:"fc081acabb7de9514f8e621b251e26d44346a4cd473ad58d0cd3129eccafed6b"},
 detail:{url:"https://www.opdagdanmark.dk/en/place/friluftsbadet/",checkedAt:"2027-01-02T10:04:47.328Z",digest:"b4dc8dc3cd55aaf687684fd343bd963748e48ec3d8c893ff7bd30d87efa46c35"},
 gallery:[
 {url:"https://files.guidedanmark.org/files/428/28462_Holstebro_Friluftsbad.jpg",bytes:114744,sha256:"7b0792cb8133b579b825067b0b34df8ad15022f587f1bde092052132829ad8e4",caption:"Whole outdoor pool site with grass lawn and resting visitors"},
 {url:"https://files.guidedanmark.org/files/428/28463_Holstebro_Friluftsbad.jpg",bytes:176372,sha256:"5ff867a66c79c8b90d888cba31d3d413597fbebf24f94bde404c34ed205a3bb7",caption:"Deep basin deck and slide"},
 {url:"https://files.guidedanmark.org/files/428/28464_Holstebro_Friluftsbad.jpg",bytes:194627,sha256:"be4a8bd4be2c6658f385cf6c09276175438274ba7a94193d1e7baea362812461",caption:"Other end and changing building"},
 {url:"https://partners.opdagdanmark.dk/media/tomme/s135/rutsjebane.jpg",bytes:516155,sha256:"0e9bf23b66e76f8d65f2887a42bc1fa9c8d72a3ba962bc16d3997b57d5e3063b",caption:"Larger same-author deck photo"},
 {url:"https://partners.opdagdanmark.dk/media/tomme/s135/bassin-og-bygning.jpg",bytes:555434,sha256:"85975126138dc55b1070b442b71f6f6093923b1409136ad416ea5b5d3a885963",caption:"Larger same-author pool and changing building"}],
 guidance:{
  hotTub:"Holstebro Kommune oplyser, at friluftsbadet har pool med dybt og lavt bassin samt soppebassin, minifodboldbaner og kiosk. Kommunens billeder af det afgrænsede udendørsanlæg viser almindelige svømme- og soppebassiner, ikke et separat varmt spabad. Ny kontrol inden 30. juni 2027; sommerens åbning er ikke bekræftet.",
  gym:"Kommunen beskriver friluftsbadets sportsfaciliteter som svømmebassiner og baner til minifodbold, og VisitDenmark nævner beachvolley. Billederne af anlægget stemmer med dette; det beskrevne almindelige friluftsbad omfatter ikke et udstyret motionscenter. Dette gælder ikke andre idrætsanlæg i Holstebro. Ny kontrol inden 30. juni 2027.",
  divingTower:"Kommunens komplette udendørs bassinbeskrivelse og kommunens egne fotos på VisitDenmark viser svømmebassiner, rutsjebane og lave bassinkanter uden et fast hævet udspringstårn. Rutsjebanen er ikke et udspringstårn. Dette er ikke en regel om udspring, tilladelse eller sikkerhed. Ny kontrol inden 30. juni 2027.",
  relaxArea:"Kommunens fotos af Holstebro Friluftsbad viser den store græsplæne ved bassinerne med plads til at ligge og slappe af i solen. Dette er udendørs hvileplads, ikke et særskilt indendørs wellnessområde eller en garanti for solstole eller 2027-åbningstider. Ny kontrol inden 30. juni 2027."
 }
};
const r=holstebroPhysical151,unknown=a=>a===undefined||same(a,{available:null});
function exact(s){if(s.poolCount!==undefined||s.location!==undefined||s.sources?.facts?.url!==website)return false;
 return same(s.pools,[])||s.pools?.length===2&&s.pools.filter(a=>a.name==="Dybt og lavt bassin"&&a.temperatureApproximate===27&&a.temperatureSource?.url===website).length===1&&s.pools.filter(a=>a.name==="Soppebassin"&&a.kind==="leisure"&&a.temperatureApproximate===25&&a.temperatureSource?.url===website).length===1;}
export function applyHolstebroPhysical151(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="dk"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s)||!exact(entry.section))return false;
 let changed=false;
 for(const field of Object.keys(r.guidance))if(unknown(s.amenities[field])&&unknown(entry.section.amenities[field])){s.amenities[field]={available:field==="relaxArea",source:{url:website,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance[field]};changed=true;}return changed;
}
